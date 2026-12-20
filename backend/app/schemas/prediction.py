from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    """Matches the feature set the model was trained on in the notebook.

    numeric_features    = ["carpet_area_sqft", "floor_num", "bathroom", "balcony"]
    categorical_features = ["location_grouped", "Furnishing", "Transaction", "Ownership", "facing"]

    `location` is mapped to `location_grouped` server-side (unknown locations
    are mapped to "other" -- see services/preprocessing.py). Any category the
    pipeline's OneHotEncoder has never seen is safely ignored at inference
    time because it was fit with handle_unknown="ignore".
    """

    location: str = Field(..., min_length=1, examples=["Whitefield, Bangalore"])
    carpet_area_sqft: float = Field(..., gt=0, examples=[1200.0])
    floor_num: int = Field(..., examples=[3])
    bathroom: int = Field(..., ge=0, examples=[2])
    balcony: int = Field(..., ge=0, examples=[1])
    furnishing: str = Field(..., examples=["Semi-Furnished"])
    transaction: str = Field(..., examples=["Resale"])
    ownership: str = Field(..., examples=["Freehold"])
    facing: str = Field(..., examples=["East"])

    model_config = {
        "json_schema_extra": {
            "example": {
                "location": "Whitefield, Bangalore",
                "carpet_area_sqft": 1200.0,
                "floor_num": 3,
                "bathroom": 2,
                "balcony": 1,
                "furnishing": "Semi-Furnished",
                "transaction": "Resale",
                "ownership": "Freehold",
                "facing": "East",
            }
        }
    }


class PredictionResponse(BaseModel):
    predicted_price: float


class HealthResponse(BaseModel):
    status: str
