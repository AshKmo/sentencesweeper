# this script reads in the cleaned dataset, computes the feature values, concatenates them to the dataset, and then returns the result

# import the NLTK library for tokenisation
import nltk

import pandas as pd

# import the feature calculation scripts from the feature_analysis folder
from .feature_extraction.various import add_various_features
from .feature_extraction.spell_check import add_spell_scores
from .feature_extraction.pos_tags import add_token_counts
from .feature_extraction.dot_point_counter import add_dot_point_counts

from .unicode_normalise import unicode_normalise

# ensure NLTK has the necessary data downloaded for tokenisation
nltk.download('punkt_tab')
nltk.download('averaged_perceptron_tagger_eng')

FEATURE_FUNCTIONS = [
    add_token_counts,
    add_various_features,
    add_spell_scores,
    add_dot_point_counts
]

# additional columns for non-feature statistics that will be used to calculate multiple real features
# this reduces computational overhead in training
PRE_COMPUTED_COLS = ["word_tokenize", "sent_tokenize"]

# function to add columns for the model's features to a DataFrame containing training data
def add_features(data, unicode_defend):
    total_rows = data.shape[0]

    if unicode_defend:
        print("==== Applying Unicode defences ===")
        data["text"] = data["text"].apply(unicode_normalise)
        print("==== Unicode defences complete ===")

    i = 0

    # add word and sentence tokenization columns ahead-of-time for efficiency of computation
    def tokenize(row):
        nonlocal i
        i += 1
        if i % 100 == 0:
            print(f"{100 * i / total_rows} percent tokenized")

        text = row["text"]
        return pd.Series([nltk.word_tokenize(text), nltk.sent_tokenize(text)], index = PRE_COMPUTED_COLS)

    print("Tokenizing...")

    # add the tokenization values to the dataframe so we don't have to compute them per feature
    data = pd.concat([data, data.apply(tokenize, axis=1)], axis=1)

    print("Adding features...")

    # apply each feature extraction function to the data
    for f in FEATURE_FUNCTIONS:
        print(f"Calling {f.__name__}...")
        data = f(data)

    # drop the columns that were added purely for efficiency of computation
    data = data.drop(PRE_COMPUTED_COLS, axis=1)

    return data