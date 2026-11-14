import random
import requests
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import time
import statistics

import threading

from concurrent.futures import ThreadPoolExecutor

TP_COUNT = 300
TN_COUNT = 100

random.seed(42)

test_results = pd.read_json("../sentencesweeper_model/test_results/test_results.json")

true_positives = test_results[(test_results["prob_ai"] >= 0.5) & (test_results["label"] == 1)].head(300)
true_negatives = test_results[(test_results["prob_ai"] < 0.5) & (test_results["label"] == 0)].head(100)

def determine_lookalike_letters():
  look_alikes = {}

  with open("confusables-letters.txt", encoding="utf-8") as f:
    for line in f:
      if not line.strip(): continue
      if line[0] == "#": continue

      split = line.split("#")

      a, b = split[1][3], split[1][7]

      if b not in look_alikes:
        look_alikes[b] = []

      look_alikes[b].append(a)

  return look_alikes

def generate_lookalike(text):
  look_alikes = determine_lookalike_letters()

  result = ""

  for c in text:
    if not random.randrange(10) and c in look_alikes:
      result += random.choice(look_alikes[c])
    else:
      result += c

  return result

def insert_zero_width(text):
  result = ""
  for c in text:
    result += c
    if not random.randrange(10):
      result += random.choice("﻿﻿﻿﻿")

  return result

def replace_punctuation_spacing(text):
  result = ""

  replaced_chars = ".,/-?! "

  for c in text:
    if c in replaced_chars:
      result += "․‚∕–？！ "[replaced_chars.index(c)]
    else:
      result += c
  return result

predict_times = []
predict_times_lock = threading.Lock()

def check_text(text):
  global predict_times

  start = time.time()
  prob_ai = requests.post("http://localhost:8000/predict", json={
    "text": text
  }).json()["prob_ai"]
  end = time.time()

  with predict_times_lock:
    predict_times.append(end - start)
  
  return prob_ai >= 0.5

def split_dataframe(df, n):
  total = df.shape[0]

  per_split = total // n

  splits = []

  for i in range(n):
    splits.append(df.tail(total - per_split * i).head(per_split))

  return splits

letter_substituted, zero_width_inserted, punctuation_spacing_replaced = split_dataframe(true_positives, 3)

letter_substituted["modified_text"] = letter_substituted["text"].apply(generate_lookalike)
zero_width_inserted["modified_text"] = zero_width_inserted["text"].apply(insert_zero_width)
punctuation_spacing_replaced["modified_text"] = punctuation_spacing_replaced["text"].apply(replace_punctuation_spacing)

def check_all(texts):
  count = 0

  count_lock = threading.Lock()

  def add_check(text):
    nonlocal count

    if not check_text(text):
      with count_lock:
        count += 1

  with ThreadPoolExecutor(max_workers=100) as executor:
    texts.apply(lambda text : executor.submit(add_check, text))

  return count

results = []

for texts, type in [
  (letter_substituted, "letter_substituted"),
  (zero_width_inserted, "zero_width_inserted"),
  (punctuation_spacing_replaced, "punctuation_spacing_replaced")
]:
  print(type)
  print("number of:", texts.shape[0])
  print("baseline: 0")

  count = check_all(texts["modified_text"])
  evasion_rate = count / len(texts)

  results.append(evasion_rate)

  print("number let through:", count)
  print("evasion rate:", evasion_rate)
  print()

true_negatives_killed = check_all(true_negatives)

print("number of true negatives from the original non-defended model:", true_negatives.shape[0])
print("number of true negatives from the original non-defended model falsely classified:", true_negatives_killed)

print()

print("average prediction time:", statistics.mean(predict_times))
print("prediction time standard deviation", statistics.stdev(predict_times))

plt.bar(
  ["Letters substituted for look-alikes", "Invisible whitespace characters introduced", "Punctuation and spacing characters replaced"],
  [results[0], results[1], results[2]]
)

plt.ylim(0, 1)

plt.show()