# small helper script to construct the model pipelines used in this project

import sklearn

from . import train_test_constants

def construct_model_pipelines():
    # construct the Perceptron, MLP and RandomForest classifier models
    models = [
        # old models that were rejected in Assignment 2
        # ("random_forest", sklearn.ensemble.RandomForestClassifier(
        #     random_state = train_test_constants.RANDOM_STATE
        # )),
        # ("perceptron", sklearn.linear_model.Perceptron(
        #     random_state = train_test_constants.RANDOM_STATE
        # )),

        ("mlp", sklearn.neural_network.MLPClassifier(
            hidden_layer_sizes = (16, 16, 8),
            max_iter = 2000,
            random_state = 17
        ))
    ]

    # establish a model pipeline for each model using a StandardScaler to ensure normalisation of input features
    pipes = []

    # create a pipeline for standardising the model values
    for name, model in models:
        pipe = sklearn.pipeline.Pipeline([
            ("scaler", sklearn.preprocessing.StandardScaler()),
            ("model", model)
        ])

        pipes.append((name, pipe))

    return pipes