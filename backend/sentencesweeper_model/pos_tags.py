# POS tag ratio calculation tool
# This script reads in the cleaned dataset and produces a new dataset in which columns have been appended indicating the extent to which certain token tag types (e.g. nouns, adjectives, verbs) appear in each text entry

# import the necessary libraries
import pandas as pd
import nltk

nltk.download('punkt_tab')
nltk.download('averaged_perceptron_tagger_eng')

POS_TAG_TYPES = ["PRP", "RB", "VBP", "CC", "JJ", "NNS"]

# function that takes in a row of data from the dataset and calculates the relative presence of each token type
def add_token_counts(data):
    # tag each actual alphabetic word in the text segment with its category
    tagged_tokens = nltk.pos_tag([t for t in data["word_tokenize"] if t and t[0].isalpha()])

    # obtain a Seires containing the counts of each relevant token type
    token_counts = pd.DataFrame(tagged_tokens)[1].value_counts().rename(0).reindex(POS_TAG_TYPES, fill_value=0)

    # divide the token counts by the number of tokens in the text segment to obtain the ratios, so that the effect of total token count is factored out
    token_proportions = token_counts / len(tagged_tokens)

    renamed = token_proportions.rename(lambda tn : f"POS_{tn}")

    print(renamed)

    return renamed