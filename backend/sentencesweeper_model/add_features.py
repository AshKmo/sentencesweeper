# this script reads in the cleaned dataset, computes the feature values, concatenates them to the dataset, and then returns the result

# import the NLTK library for tokenisation
import pandas as pd
import nltk

# import the feature extraction functions
from sentencesweeper_model.various import calculate_various_features
from sentencesweeper_model.spell_check import add_spell_score
from sentencesweeper_model.pos_tags import add_token_counts
from sentencesweeper_model.dot_point_counter import count_dot_points

# ensure NLTK has the necessary data downloaded for tokenisation
nltk.download('punkt_tab')
nltk.download('averaged_perceptron_tagger_eng')

PRE_COMPUTED_COLS = ["word_tokenize", "sent_tokenize"]

def add_features(text):
    feature_functions = [
        add_token_counts,
        add_spell_score,
        count_dot_points,
        calculate_various_features,
    ]

    data = {
        "word_tokenize": nltk.word_tokenize(text),
        "sent_tokenize": nltk.sent_tokenize(text),
        "text": text
    }

    feature_cols = pd.Series()

    # apply each feature extraction function to the data
    for f in feature_functions:
        feature_cols = pd.concat([feature_cols, f(data)])

    return feature_cols