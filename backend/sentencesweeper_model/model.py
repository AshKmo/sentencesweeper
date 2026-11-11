import joblib
import pandas as pd
import math
import json

from .add_features import add_features
from .train_test_constants import FEATURE_COLS

MODEL_PATH = "sentencesweeper_model/production_model_data/"

class MLPModel:
    def __init__(self):
        # load the model when the MLPModel object is initialised
        model_bundle = joblib.load(MODEL_PATH + "mlp.pkl")

        explainer_bundle = joblib.load(MODEL_PATH + "mlp-explainer.pkl")

        metrics_bundle = None
        with open(MODEL_PATH + "mlp-metrics.json") as f:
            metrics_bundle = json.loads(f.read())

        if model_bundle["model_metadata"]["model_version"] != explainer_bundle["model_metadata"]["model_version"] or model_bundle["model_metadata"]["model_version"] != metrics_bundle["model_metadata"]["model_version"]:
            raise Exception("Model, explainer or metrics versions do not match")

        self.model = model_bundle["pipeline"]
        self.metadata = model_bundle["model_metadata"]

        self.explainer = explainer_bundle["explainer"]

        self.metrics = metrics_bundle["metrics"]

        self.version = self.metadata["model_version"]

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

        explainer_results = self.explainer(frame)[..., 1][0]

        results["explainer_base"] = explainer_results.base_values

        explainer_data = frame.copy()

        explainer_data.loc[len(frame)] = explainer_results.values.tolist()

        results["explainer_values"] = explainer_data.to_dict(orient="list")

        print(results)

        return results