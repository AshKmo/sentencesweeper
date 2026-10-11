# spell checker ratio calculation tool
# This script reads in the cleaned dataset and produces a new dataset in which columns have been appended indicating the ratio of misspelled words to total words in the text

# import the necessary libraries
# autocorrect is a spellchecking library that will handle the detection of misspellings
from autocorrect import Speller
import statistics
import pandas as pd

spell = Speller(fast=True)

def add_spell_score(data):
    # tag each word in the text segment with its category
    spell_error_rate = statistics.mean([1 if spell(word) != word else 0 for word in data["word_tokenize"]])

    return pd.Series(spell_error_rate, index=["spelling_rate"])