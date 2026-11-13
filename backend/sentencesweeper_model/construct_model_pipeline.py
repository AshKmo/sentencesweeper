# small helper script to construct the model pipelines used in this project

import sklearn

from . import train_test_constants

def construct_model_pipeline():
    # create the MLP model and a pipeline for standardising the model values
    pipe = sklearn.pipeline.Pipeline([
        ("scaler", sklearn.preprocessing.StandardScaler()),
        ("model", sklearn.neural_network.MLPClassifier(
            hidden_layer_sizes = (16, 16, 8),
            max_iter = 2000,
            random_state = 17
        ))
    ])

    return "mlp", pipe