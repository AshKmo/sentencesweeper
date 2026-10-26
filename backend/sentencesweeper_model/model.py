import joblib
import pandas as pd
import math

from .add_features import add_features
from .train_test_constants import FEATURE_COLS

MODEL_PATH = "sentencesweeper_model/production_model_data/mlp.pkl"

class MLPModel:
    def __init__(self):
        # load the model when the MLPModel object is initialised
        self.model = joblib.load(MODEL_PATH)

    def predict(self, text):
        # fill in a DataFrame to emulate a normal data entry whilst only providing values for the fields that could actually used to compute the features the model will use
        frame = pd.DataFrame({
            "label": [math.nan],
            "ai_model": [math.nan],
            "text": [text]
        })
    
        # compute the feature values in the same way as the training process
        frame = add_features(frame)
    
        # add any missing feature columns, filter and rearrange the columns according to the training/testing process, and fill any missing token types with zeroes
        frame = pd.concat([pd.DataFrame(columns=FEATURE_COLS), frame])[FEATURE_COLS].fillna(0)
    
        results = {}

        results["human"], results["ai"] = self.model.predict_proba(frame)[0]

        return results