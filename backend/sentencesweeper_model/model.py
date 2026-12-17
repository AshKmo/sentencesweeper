import joblib
import pandas as pd
import math
import json
import threading
from pathlib import Path

from .add_features import add_features
from .train_test_constants import FEATURE_COLS

MODEL_PATH = "sentencesweeper_model/production_model_data/"

class MLPModel:
    def __init__(self, model_bundle: dict, explainer_bundle: dict, metrics_bundle: dict):
        # set up the model's properties so the backend can access them efficiently
        self.model = model_bundle["pipeline"]
        self.metadata = model_bundle["model_metadata"]
        self.explainer = explainer_bundle["explainer"]
        self.metrics = metrics_bundle["metrics"]
        self.version = self.metadata["model_version"]

        self.unicode_defended = "unicode_defended" in self.metadata

    # load the model from a particular assets directory
    @classmethod
    def from_artefacts(cls, folder: Path = MODEL_PATH):
        # load the model when the MLPModel object is initialised
        model_bundle = joblib.load(MODEL_PATH + "mlp.pkl")

        # load the data for the explainer from its picke file
        explainer_bundle = joblib.load(MODEL_PATH + "mlp-explainer.pkl")

        # load the metrics for the model from its JSON file
        metrics_bundle = None
        with open(MODEL_PATH + "mlp-metrics.json") as f:
            metrics_bundle = json.loads(f.read())

        # raise an exception if any of the versions of the model's resources are mismatched
        if model_bundle["model_metadata"]["model_version"] != explainer_bundle["model_metadata"]["model_version"] or model_bundle["model_metadata"]["model_version"] != metrics_bundle["model_metadata"]["model_version"]:
            raise Exception("Model, explainer or metrics versions do not match")

        return cls(model_bundle, explainer_bundle, metrics_bundle)

    def predict(self, text):
        # fill in a DataFrame to emulate a normal data entry whilst only providing values for the fields that could actually used to compute the features the model will use
        frame = pd.DataFrame({
            "label": [math.nan],
            "ai_model": [math.nan],
            "text": [text]
        })

        # compute the feature values in the same way as the training process
        # if the model was trained on unicode-filtered texts, perform unicode filtering as well
        frame = add_features(frame, self.unicode_defended)

        # add any missing feature columns, filter and rearrange the columns according to the training/testing process, and fill any missing token types with zeroes
        frame = pd.concat([pd.DataFrame(columns=FEATURE_COLS), frame])[FEATURE_COLS].fillna(0)

        results = {}

        # obtain the actual predictions from the model
        results["human"], results["ai"] = self.model.predict_proba(frame)[0]

        # obtain the SHAP values from the Explainer
        explainer_results = self.explainer(frame)[..., 1][0]

        results["explainer_base"] = explainer_results.base_values

        """
        organise the SHAP and feature data into a dictionary conforming to the following:
        {
            "feature1": [<feature value>, <SHAP contribution>]
            "feature2": ...
        }
        """
        explainer_data = frame.copy()
        explainer_data.loc[len(frame)] = explainer_results.values.tolist()
        results["explainer_values"] = explainer_data.to_dict(orient="list")

        return results

    # single warm-up prediction to tank initial setup costs
    def warm_up(self):
        self.predict("This is a test prediction performed solely to ensure that the user doesn't experience initial startup time costs.")

_model: MLPModel | None = None
_lock = threading.Lock()

def load_model():
    global _model

    # ensure _model is not modified by two threads simultaneously
    with _lock:
        if _model == None:
            _model = MLPModel.from_artefacts(MODEL_PATH)
        return _model

def get_model():
    return _model or load_model()
