import os
from pathlib import Path
import pandas as pd
from os.path import isfile
import joblib
from shap import Explainer
import json
from datetime import datetime, timezone
import sklearn
from hashlib import sha256

from .train_test_constants import FEATURE_COLS
from .add_features import add_features
from .construct_model_pipeline import construct_model_pipeline

# whether the train and test data for this model should be filtered for Unicode characters
# if this is True, unicode characters will be filtered before feature extraction
# the model's metadata will also have a flag added to it that indicates to model.py that the same transformation should be applied when using the model for real predictions
# the model's predictions on the test split will also be saved as test_results/test_results-defended.json instead of test_results/test_results.json so that the Unicode defence test can still be compared against the ORIGINAL false positives
UNICODE_DEFEND = True

RANDOM_STATE = 18

TEST_SIZE = 2000
#TEST_SIZE = 50

print("==== Reading data file ====")

# read the cleaned data from its JSONL file
cleaned = pd.read_json("sentencesweeper_model/cleaned_datasets/cleaned_dataset.json.zip")

# reduce the sample size during testing of the training script
#cleaned = cleaned.sample(n=100, random_state=RANDOM_STATE)

# compute each feature using the feature functions provided by each feature extraction module
# also defend against unicode characters if that parameter was set
print("===== Computing features =====")
feature_added = add_features(cleaned, UNICODE_DEFEND)

print("Features have now been added to the cleaned dataset.")

y = feature_added["label"]

X_train, X_test, y_train, y_test = sklearn.model_selection.train_test_split(feature_added, y, test_size=TEST_SIZE, stratify=y, random_state=RANDOM_STATE)

# _replace_atomically algorithm from the Week 8 React showcase
# TODO: credit
# ensures that the model data is replaced atomically; a crash while writing the file will not create a partial or corrupt model or metrics file
def _replace_atomically(path: Path, write) -> None:
    tmp = path.with_name(f".{path.name}.{os.getpid()}.tmp")  # one temp name per process
    write(tmp)
    os.replace(tmp, path)  # atomic on macOS, Linux and Windows

# pipeline_config algorithm from the Week 8 React showcase
# TODO: credit
# this retrieves the hyperparameters and configuration of the pipeline so that it can be added to the model metadata
def pipeline_config(pipeline) -> str:
    params = pipeline.get_params(deep=True)
    return " ".join(
        f"{key}={type(value).__name__ if hasattr(value, 'get_params') else repr(value)}"
        for key, value in sorted(params.items())
        if key != "steps"  # the steps appear one by one as "clip=…", "scaler=…", "clf=…"
    )

# train the models on this dataset
name, pipe = construct_model_pipeline()

print(f"Training {name}...")

X_train_features = X_train[FEATURE_COLS]
X_test_features = X_test[FEATURE_COLS]

pipe.fit(X_train_features, y_train)

explainer = Explainer(pipe.predict_proba, X_train_features)
with open(f"sentencesweeper_model/production_model_data/{name}-explainer.pkl", "wb") as f:
    explainer.save(f)

y_test_pred = pipe.predict_proba(X_test_features)[..., 1]

test_results = X_test.copy()
test_results["prob_ai"] = y_test_pred

test_results.to_json(f"sentencesweeper_model/test_results/test_results{"-defended" if UNICODE_DEFEND else ""}.json")

trained_at = datetime.now(timezone.utc).isoformat(timespec="seconds")

# when testing the consistency of the fingerprint, pretend the time of training is the same
#trained_at = "2026-11-10T05:21:59+00:00"

model_details = {
    "trained_at": trained_at,
    "algorithm": " -> ".join([type(step[1]).__name__ for step in pipe.steps]),
    "pipeline_config": pipeline_config(pipe),
    "sklearn_version": sklearn.__version__,
    "feature_values": FEATURE_COLS,
    "data_hash": int(pd.util.hash_pandas_object(cleaned).sum()),
    "random_state": RANDOM_STATE,
}

if UNICODE_DEFEND:
    model_details["unicode_defended"] = True

# obtain a truncated hash of the model's details so that we can have a unique version based on the model parameters, etc.
details_fingerprint = sha256(json.dumps(model_details, sort_keys=True).encode()).hexdigest()[:8]

# create a version string from the model name, its time of training, and the details fingerprint
model_version = f"sentencesweeper-{name}-{trained_at}-{details_fingerprint}{"-unicode_defended" if UNICODE_DEFEND else ""}"

model_metadata = {
    "model_version": model_version
}
model_metadata.update(model_details)

print(model_metadata)

model_bundle = {
    "model_metadata": model_metadata,
    "pipeline": pipe
}

_replace_atomically(Path(f"sentencesweeper_model/production_model_data/{name}.pkl"), lambda path : joblib.dump(model_bundle, path))

explainer_bundle = {
    "model_metadata": model_metadata,
    "explainer": explainer
}

_replace_atomically(Path(f"sentencesweeper_model/production_model_data/{name}-explainer.pkl"), lambda path : joblib.dump(explainer_bundle, path))

metrics_bundle = {
    "model_metadata": model_metadata,
    "metrics": {
        "test_results": test_results[["label", "prob_ai"]].to_dict(orient="records")
    }
}

_replace_atomically(Path(f"sentencesweeper_model/production_model_data/{name}-metrics.json"), lambda path : path.write_text(json.dumps(metrics_bundle)))