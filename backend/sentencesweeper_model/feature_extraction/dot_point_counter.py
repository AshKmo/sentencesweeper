# Computing Tech Project Assignment 2 - Dot Point Counter
# This script reads in the clean dataset and produces a new one where dot points from the input are counted

# import the necessary libraries
# nltk is a natural language processing library that will handle the conversion of each text segment into a token tag array
# re is Python's built-in module for Regular Expressions (Regex)
import pandas as pd
import re

def add_dot_point_counts(data):
  total_rows = data.shape[0]

  # maintain a count for tracking the program's progress over time
  i = 0

  # function that takes in a row of data from the dataset and calculates the number of dot points
  def count_dot_points(row):
    nonlocal i
    i += 1
    if i % 100 == 0:
      print(f"{100 * i / total_rows} percent dot-point-counted")

    # Target the column containing the text
    text_content = str(row['text']) 

    # Tokenize the text into distinct lines/sentences
    sentences = row["sent_tokenize"]

    # Use regex to match common bullet symbols (*, -, •, or numbers like 1.) at the start of a sentence
    bullet_pattern = re.compile(r'^\s*([•\-\*]|\d+\.)')
    
    # Note each dot point in the rows by filtering the tokens
    dot_points = [sent for sent in sentences if bullet_pattern.match(sent)]

    # Return a Series containing the total count for this specific row
    return pd.Series({'dot_point_count': len(dot_points)})

  # Apply the function across rows and merge it back to the original DataFrame
  analysis_results = data.apply(count_dot_points, axis=1)
  data = pd.concat([data, analysis_results], axis=1)

  return data