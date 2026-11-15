import random
import requests
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import time
import statistics

import threading

from concurrent.futures import ThreadPoolExecutor

# counts for the true positives and true negatives selected from the test data
TP_COUNT = 300
TN_COUNT = 100

# the threshold value for assessing this attack
THRESHOLD = 0.5

random.seed(42)

# read the test results from the original (non-defended) model, which was tested without the Unicode defence
test_results = pd.read_json("../sentencesweeper_model/test_results/test_results.json")

# find true positives and true negatives
true_positives = test_results[(test_results["prob_ai"] >= THRESHOLD) & (test_results["label"] == 1)].head(TP_COUNT)
true_negatives = test_results[(test_results["prob_ai"] < THRESHOLD) & (test_results["label"] == 0)].head(TN_COUNT)

# function to discover letters similar to each regular letter
def determine_lookalike_letters():
  look_alikes = {}

  # the file being read is a modified version of the Unicode Confusables table, containing only the rows mapping to the usual QUERTY letters
  # https://unicode.org/Public/security/latest/confusables.txt
  with open("confusables-letters.txt", encoding="utf-8") as f:
    for line in f:
      if not line.strip(): continue
      if line[0] == "#": continue

      split = line.split("#")

      # find the actual "from" and "to" characters from the line in the file
      a, b = split[1][3], split[1][7]

      # add the regular latin character as a key to the dictionary that can be used to look up a list of possible look-alikes
      if b not in look_alikes:
        look_alikes[b] = []
      look_alikes[b].append(a)

  return look_alikes

# generate look-alikes from a given text
def generate_lookalike(text):
  look_alikes = determine_lookalike_letters()

  result = ""

  # every 10 characters (at random), select a random look-alike if that character is able to be substituted
  for c in text:
    if not random.randrange(10) and c in look_alikes:
      result += random.choice(look_alikes[c])
    else:
      result += c

  return result

# insert a zero-width space every 10 characters (at random)
def insert_zero_width(text):
  result = ""
  for c in text:
    result += c
    if not random.randrange(10):
      result += random.choice("﻿﻿﻿﻿")

  return result

# replace punctuation and space characters with similar alternatives
def replace_punctuation_spacing(text):
  result = ""

  # the punctuation and space characters to be replaced
  replaced_chars = ".,/-?! "

  # iterate through each character that can be replaced and output the new equivalent
  for c in text:
    if c in replaced_chars:
      result += "․‚∕–？！ "[replaced_chars.index(c)]
    else:
      result += c
  return result

predict_times = []
predict_times_lock = threading.Lock()

# function to check an individual text entry
def check_text(text):
  global predict_times

  # obtain the probability from the server
  start = time.time()
  response = requests.post("http://localhost:8000/predict", json={
    "text": text
  }).json()
  end = time.time()

  # if the response was a failure (e.g. due to API validation errors such as a text that is over the character limit), report the failure
  if "prob_ai" not in response:
    return None, False

  prob_ai = response["prob_ai"]

  with predict_times_lock:
    predict_times.append(end - start)
  
  return prob_ai >= THRESHOLD, True

# split a dataframe into 'n' even chunks
def split_dataframe(df, n):
  total = df.shape[0]

  per_split = total // n

  splits = []

  for i in range(n):
    splits.append(df.tail(total - per_split * i).head(per_split))

  return splits

# split the dataset into three chunks for testing each bypass method
letter_substituted, zero_width_inserted, punctuation_spacing_replaced = split_dataframe(true_positives, 3)

# apply the transformation functions to each respective chunk
letter_substituted["modified_text"] = letter_substituted["text"].apply(generate_lookalike)
zero_width_inserted["modified_text"] = zero_width_inserted["text"].apply(insert_zero_width)
punctuation_spacing_replaced["modified_text"] = punctuation_spacing_replaced["text"].apply(replace_punctuation_spacing)

# function to check a series of texts in parallel
def check_all(texts):
  total_successful = 0

  count = 0

  count_lock = threading.Lock()

  # make the prediction and update the statistics
  def add_check(text):
    nonlocal count
    nonlocal total_successful

    classification, successful = check_text(text)

    if successful:
      total_successful += 1

      if not classification:
        with count_lock:
          count += 1

  # launch 100 requests at once
  with ThreadPoolExecutor(max_workers=100) as executor:
    texts.apply(lambda text : executor.submit(add_check, text))

  return count, total_successful

results = []

successes = []

# iterate through each modification type, perform the API requests, and print the statistics
for texts, type in [
  (letter_substituted, "letter_substituted"),
  (zero_width_inserted, "zero_width_inserted"),
  (punctuation_spacing_replaced, "punctuation_spacing_replaced")
]:
  print(type)

  # ideally, the model should correctly classify every modified input
  print("baseline: 0")

  print("prediction threshold:", THRESHOLD)

  # count the number of incorrect predictions and the total number of successful API requests
  count, successful = check_all(texts["modified_text"])
  evasion_rate = count / successful
  results.append(evasion_rate)
  successes.append(successful)

  print("number successfully checked:", successful)
  print("number let through:", count)
  print("evasion rate:", evasion_rate)
  print()

# go through the texts that were correctly classified by the original (non-defended) model and report the number of successful requests that were classified incorrectly
# this demonstrates the cost of the attack
true_negatives_classified_correctly, tn_total_non_error = check_all(true_negatives["text"])
print("number of true negatives from the original non-defended model successfully checked:", tn_total_non_error)
print("number of true negatives from the original non-defended model falsely classified:", tn_total_non_error - true_negatives_classified_correctly)

print()

#print("average prediction time:", statistics.mean(predict_times))
#print("prediction time standard deviation", statistics.stdev(predict_times))

fig, ax = plt.subplots(2, figsize=(10, 6))
fig.tight_layout(pad=6)

categories = ["Original true positives:\nLetters substituted\nfor look-alikes", "Original true positives:\nInvisible whitespace\ncharacters introduced", "Original true positives:\nPunctuation and spacing\ncharacters replaced", "Original true negatives"]

bar_container = ax[0].bar(categories, [results[0], results[1], results[2], true_negatives_classified_correctly / tn_total_non_error])

ax[0].set(title="Evasion rates for successful API calls for each modification type", ylabel="Evasion rate within [0, 1]", ylim=(0, 1))

ax[0].bar_label(bar_container)

def tl(x):
  print(len(x))
  return x

request_types = categories
failtypes = {
    'Succeeded': [*successes, tn_total_non_error],
    'Failed': [letter_substituted.shape[0] - successes[0], zero_width_inserted.shape[0] - successes[1], punctuation_spacing_replaced.shape[0] - successes[2], true_negatives.shape[0] - tn_total_non_error]
}

bottom = np.zeros(4)

for failtype, failcount in failtypes.items():
    p = ax[1].bar(request_types, failcount, label=failtype, bottom=bottom)
    bottom += failcount

    ax[1].bar_label(p, label_type='center')

ax[1].set_title('Number of texts submitted by API request success status')
ax[1].legend()

plt.show()