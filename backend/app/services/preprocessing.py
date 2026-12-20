import pandas as pd

from app.schemas.prediction import PredictionRequest
from app.services.inference import model_service

# Must match numeric_features + categorical_features from the training
# notebook (Phase 2.4), in any order -- ColumnTransformer selects by name.
NUMERIC_FEATURES = ["carpet_area_sqft", "floor_num", "bathroom", "balcony"]
CATEGORICAL_FEATURES = ["location_grouped", "Furnishing", "Transaction", "Ownership", "facing"]
ALL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES


def request_to_dataframe(payload: PredictionRequest) -> pd.DataFrame:
    """Build the single-row DataFrame the exported Pipeline was trained on.

    Because the notebook exported a full sklearn Pipeline (ColumnTransformer
    + model), no manual scaling/encoding happens here -- the pipeline does
    imputation, scaling and one-hot encoding internally. We only need to
    supply a DataFrame with exactly the right column names, and map any
    location the model has never seen to "other" (the OneHotEncoder was
    fit with handle_unknown="ignore", so unseen categories elsewhere are
    also handled safely, but location is grouped explicitly to match the
    training-time semantics).
    """
    row = {
        "carpet_area_sqft": payload.carpet_area_sqft,
        "floor_num": payload.floor_num,
        "bathroom": payload.bathroom,
        "balcony": payload.balcony,
        "location_grouped": model_service.normalize_location(payload.location),
        "Furnishing": payload.furnishing,
        "Transaction": payload.transaction,
        "Ownership": payload.ownership,
        "facing": payload.facing,
    }
    return pd.DataFrame([row], columns=ALL_FEATURES)
