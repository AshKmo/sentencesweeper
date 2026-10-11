# various features evaluation tool
# This script reads in the cleaned dataset and produces a new dataset in which columns have been appended for various features

# import the necessary libraries
import statistics
import string
import pandas as pd

# Number of words per character of text
def word_density(data):
    return len(data["word_tokenize"]) / len(data["text"]) if len(data["text"]) > 0 else 0

# The mean length of a word
def mean_word_length(data):
    return statistics.mean(len(w) for w in data["word_tokenize"])

# Number of whitespace characters per character
def whitespace_rate(data):
    return sum(1 for c in data["text"] if c in string.whitespace) / len(data["text"]) if len(data["text"]) > 0 else 0

# calculate each of the above features and return them as an array
def calculate_various_features(data):
    feature_functions = [
        mean_word_length,
        whitespace_rate,
        word_density,
    ]

    # apply each feature function to the data
    return pd.Series([f(data) for f in feature_functions], index=["various_" + f.__name__ for f in feature_functions])