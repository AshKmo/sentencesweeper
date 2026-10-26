# various features evaluation tool
# This script reads in the cleaned dataset and produces a new dataset in which columns have been appended for various features

# import the necessary libraries
# autocorrect is a spellchecking library that will handle the detection of misspellings
import pandas as pd
import nltk
from autocorrect import Speller
import statistics
import string
import math

# tell nltk to download the datasets it needs to categorise tokens
nltk.download('punkt_tab')
nltk.download('averaged_perceptron_tagger_eng')

# read the cleaned data from its CSV file
#data = pd.read_csv("../cleaned-dataset/cleaned-dataset.csv", index_col=0)

# Number of words per character of text
def word_density(data):
    return len(data["word_tokenize"]) / data["len"] if data["len"] > 0 else math.nan

# Number of sentences per character of text
def sentence_density(data):
    return len(data["sent_tokenize"]) / data["len"] if data["len"] > 0 else math.nan

# The mean length of sentences in the text
def mean_sentence_length(data):
    return statistics.mean(len(s) for s in data["sent_tokenize"])

# The mean length of a word
def mean_word_length(data):
    return statistics.mean(len(w) for w in data["word_tokenize"])

# Number of alphabetic characters per character of text
def alpha_char_density(data):
    return data["alpha_count"] / data["len"] if data["len"] > 0 else math.nan

# Standard deviation in sentence length
def sentence_len_sd(data):
    return statistics.stdev(len(s) for s in data["sent_tokenize"]) if len(data["sent_tokenize"]) > 1 else math.nan

# Standard deviation in word length
def word_len_sd(data):
    return statistics.stdev(len(w) for w in data["word_tokenize"]) if len(data["word_tokenize"]) > 1 else math.nan

# Number of capital letters per alphabetic character
def capitals_per_letter(data):
    return 0 if data["alpha_count"] == 0 else sum(1 for c in data["text"] if c.isalpha() and c.isupper()) / data["alpha_count"]

# Number of lines per character
def line_rate(data):
    return len(data["text"].split("\n")) / data["len"] if data["len"] > 0 else math.nan

# Number of whitespace characters per character
def whitespace_rate(data):
    return sum(1 for c in data["text"] if c in string.whitespace) / data["len"] if data["len"] > 0 else math.nan

# Number of characters in the text
def text_length(data):
    return data["len"]

def add_various_features(data):
    # maintain a count for tracking the program's progress over time to make sure it is not going to take forever
    i = 0

    total_rows = data.shape[0]

    # the list of all feature functions
    feature_functions = [
        word_density,
        sentence_density,
        mean_sentence_length,
        mean_word_length,
        alpha_char_density,
        sentence_len_sd,
        word_len_sd,
        capitals_per_letter,
        line_rate,
        whitespace_rate,
        text_length
    ]

    # name each feature with the prefix "_various" so that it doesn't collide with other potential feature columns
    feature_names = ["various_" + f.__name__ for f in feature_functions]

    # function that takes in a row of data from the dataset and executes each feature function
    def calculate_features(row):
        nonlocal i
        i += 1
        if i % 100 == 0:
            print(f"{100 * i / total_rows} percent of various features calculated")

        text = row["text"]

        # calculate a bunch of data ahead-of-time so that the feature functions don't have to duplicate their computations
        pre_computed_data = {
            "text": text,
            "word_tokenize": [w for w in row["word_tokenize"] if w and w[0].isalpha()],
            "sent_tokenize": row["sent_tokenize"],
            "len": len(text),
            "alpha_count": sum(1 for c in text if c.isalpha())
        }

        # apply each feature function to each row
        data = [f(pre_computed_data) for f in feature_functions]

        return data

    # apply the ratio calculation to each row of data an concatenate the resultant columns to the dataset
    various_features = data.apply(calculate_features, result_type="expand", axis=1)
    various_features = various_features.fillna(various_features.mean()).set_axis(feature_names, axis=1)
    data = pd.concat([data, various_features], axis=1)

    return data