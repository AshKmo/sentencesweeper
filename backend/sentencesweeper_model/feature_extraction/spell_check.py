# spell checker ratio calculation tool
# This script reads in the cleaned dataset and produces a new dataset in which columns have been appended indicating the ratio of misspelled words to total words in the text

# import the necessary libraries
# autocorrect is a spellchecking library that will handle the detection of misspellings
import pandas as pd
from autocorrect import Speller
import statistics

spell = Speller(fast=True)

# read the cleaned data from its CSV file
#data = pd.read_csv("../cleaned-dataset/cleaned-dataset.csv", index_col=0)

def add_spell_scores(data):
    # maintain a count for tracking the program's progress over time to make sure it is not going to take forever
    i = 0

    total_rows = data.shape[0]

    # function that takes in a row of data from the dataset and calculates the rate at which words are spelled incorrectly
    def add_spell_scores_row(row):
        nonlocal i
        i += 1
        if i % 100 == 0:
            print(f"{100 * i / total_rows} percent spell checked")

        # tag each word in the text segment with its category
        spell_error_rate = statistics.mean([1 if spell(word) != word else 0 for word in row["word_tokenize"]])

        return spell_error_rate

    # apply the ratio calculation to each row of data an concatenate the resultant columns to the dataset
    spelling_error = data.apply(add_spell_scores_row, axis=1).fillna(0).to_frame("spelling_rate")
    data = pd.concat([data, spelling_error], axis=1)

    return data