# Computing Tech Project Assignment 2 - Dot Point Counter
# This script reads in the clean dataset and produces a new one where dot points from the input are counted

# import the necessary libraries
# re is Python's built-in module for Regular Expressions (Regex)
import re
import pandas as pd

# function that takes in a row of data from the dataset and calculates the number of dot points
def count_dot_points(data):
  # Tokenize the text into distinct lines/sentences
  sentences = data["sent_tokenize"]

  # Use regex to match common bullet symbols (*, -, •, or numbers like 1.) at the start of a sentence
  bullet_pattern = re.compile(r'^\s*([•\-\*]|\d+\.)')
  
  # Note each dot point in the rows by filtering the tokens
  dot_points = [sent for sent in sentences if bullet_pattern.match(sent)]

  # Return the total count for this specific row
  return pd.Series([len(dot_points)], index=["dot_point_count"])