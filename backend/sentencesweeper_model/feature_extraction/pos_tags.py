# POS tag ratio calculation tool
# This script reads in the cleaned dataset and produces a new dataset in which columns have been appended indicating the extent to which certain token tag types (e.g. nouns, adjectives, verbs) appear in each text entry

# import the necessary libraries
import pandas as pd
import nltk

nltk.download('punkt_tab')
nltk.download('averaged_perceptron_tagger_eng')

def add_token_counts(data):
    # maintain a count for tracking the program's progress over time to make sure it is not going to take forever
    i = 0

    total_rows = data.shape[0]

    # function that takes in a row of data from the dataset and calculates the relative presence of each token type
    def add_token_counts_row(row):
        nonlocal i
        i += 1
        if i % 100 == 0:
            print(f"{100 * i / total_rows} percent POS tagged")

        # tag each actual alphabetic word in the text segment with its category
        tagged_tokens = nltk.pos_tag([t for t in row["word_tokenize"] if t and t[0].isalpha()])

        # obtain a table containing the counts of each relevant token type
        token_counts = pd.DataFrame(tagged_tokens)[1].value_counts()

        # divide the token counts by the number of tokens in the text segment to obtain the ratios, so that the effect of total token count is factored out
        token_proportions = token_counts / len(tagged_tokens)

        return token_proportions

    # apply the ratio calculation to each row of data and concatenate the resultant columns to the dataset
    data = pd.concat([data, data.apply(add_token_counts_row, axis=1).fillna(0).rename(lambda tn : f"POS_{tn}", axis=1)], axis=1)

    return data