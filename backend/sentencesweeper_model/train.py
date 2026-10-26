import pandas as pd
from os.path import isfile
import joblib

from .train_test_constants import FEATURE_COLS
from .add_features import add_features
from .construct_model_pipelines import construct_model_pipelines

# read the cleaned data from its JSONL file
cleaned = pd.read_json("sentencesweeper_model/cleaned_datasets/cleaned_dataset.json.zip")

# compute each feature using the feature functions provided by each feature extraction module
print("===== Computing features =====")
feature_added = add_features(cleaned)

print("Features have now been added to the cleaned dataset.")

feature_added

# extract only the feature values and labels from the dataset
X = feature_added[FEATURE_COLS]
print(X)

y = feature_added["label"]
print(y)

# train the models on this dataset
for name, pipe in construct_model_pipelines():
    print(f"Training {name}...")

    pipe.fit(X, y)

    # save the model via joblib
    joblib.dump(pipe, f"sentencesweeper_model/production_model_data/{name}.pkl")