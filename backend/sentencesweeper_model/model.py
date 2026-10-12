import joblib
from sentencesweeper_model.add_features import add_features

# TODO: reference the Week 11 workshop as a template

class MLPModel:
    def __init__(self):
        self.model = joblib.load("sentencesweeper_model/data/mlp.pkl")

    def predict(self, text):
        feature_frame = add_features(text).to_frame().transpose()

        results = self.model.predict_proba(feature_frame)[0]

        return {
            "human": results[0],
            "ai": results[1],
            "overall": "human" if results[0] > results[1] else "ai"
        }