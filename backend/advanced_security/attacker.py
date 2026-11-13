import random
import requests
import pandas as pd
import numpy as np

import threading

from concurrent.futures import ThreadPoolExecutor

random.seed(42)

test_results = pd.read_json("../sentencesweeper_model/test_results/test_results.json")

true_positives = test_results[(test_results["prob_ai"] >= 0.5) & (test_results["label"] == 1)]
true_negatives = test_results[(test_results["prob_ai"] < 0.5) & (test_results["label"] == 0)]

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
  for c in text:
    result += c
    if not random.randrange(3) and c in ".,/-?!":
      result += "․‚∕–？！"[".,/-?!".index(c)]
  return text

def check_text(text):
  prob_ai = requests.post("http://localhost:8000/predict", json={
    "text": text
  }).json()["prob_ai"]

  print(prob_ai)
  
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

for texts, type in [
  (letter_substituted, "letter_substituted"),
  (zero_width_inserted, "zero_width_inserted"),
  (punctuation_spacing_replaced, "punctuation_spacing_replaced")
]:
  print(type)
  print("number of:", len(texts))

  count = 0

  count_lock = threading.Lock()

  def add_check(text):
    nonlocal count

    if not check_text(text):
      with count_lock:
        count += 1

  with ThreadPoolExecutor(max_workers=100) as executor:
    texts["modified_text"].apply(lambda text : executor.submit(add_check, text))

  print("number let through:", count)
  print("evasion rate:", count / len(texts))
  print()