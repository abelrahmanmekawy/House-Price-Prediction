import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.main import app
from app.services.inference import model_service


@pytest.fixture(autouse=True)
def _fake_trained_model():
    """Fit a tiny real pipeline in-memory so tests don't depend on the
    actual house_price.pkl being present on disk."""
    numeric_features = ["carpet_area_sqft", "floor_num", "bathroom", "balcony"]
    categorical_features = ["location_grouped", "Furnishing", "Transaction", "Ownership", "facing"]

    rng = np.random.default_rng(42)
    n = 50
    df = pd.DataFrame({
        "carpet_area_sqft": rng.uniform(400, 2500, n),
        "floor_num": rng.integers(0, 15, n),
        "bathroom": rng.integers(1, 4, n),
        "balcony": rng.integers(0, 3, n),
        "location_grouped": rng.choice(["Whitefield", "Koramangala", "other"], n),
        "Furnishing": rng.choice(["Furnished", "Semi-Furnished", "Unfurnished"], n),
        "Transaction": rng.choice(["New Property", "Resale"], n),
        "Ownership": rng.choice(["Freehold", "Leasehold"], n),
        "facing": rng.choice(["East", "West", "North", "South"], n),
    })
    y = df["carpet_area_sqft"] * 5000 + rng.normal(0, 1000, n)

    preprocessor = ColumnTransformer([
        ("num", StandardScaler(), numeric_features),
        ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features),
    ])
    pipe = Pipeline([("prep", preprocessor), ("reg", LinearRegression())])
    pipe.fit(df, y)

    model_service._model = pipe
    model_service._known_locations = {"Whitefield", "Koramangala"}
    yield
    model_service._model = None
    model_service._known_locations = set()


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


VALID_PAYLOAD = {
    "location": "Whitefield",
    "carpet_area_sqft": 1200.0,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East",
}


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_predict_happy_path(client):
    response = client.post("/predict", json=VALID_PAYLOAD)
    assert response.status_code == 200
    body = response.json()
    assert "predicted_price" in body
    assert isinstance(body["predicted_price"], float)
    assert body["predicted_price"] > 0


def test_predict_unknown_location_falls_back_to_other(client):
    payload = {**VALID_PAYLOAD, "location": "Some Never Seen Place"}
    response = client.post("/predict", json=payload)
    assert response.status_code == 200


def test_predict_invalid_input_returns_422(client):
    invalid_payload = {**VALID_PAYLOAD, "carpet_area_sqft": -100}
    response = client.post("/predict", json=invalid_payload)
    assert response.status_code == 422


def test_predict_missing_field_returns_422(client):
    payload = {**VALID_PAYLOAD}
    del payload["furnishing"]
    response = client.post("/predict", json=payload)
    assert response.status_code == 422
