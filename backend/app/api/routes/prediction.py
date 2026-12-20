import logging

from fastapi import APIRouter, HTTPException

from app.schemas.prediction import HealthResponse, PredictionRequest, PredictionResponse
from app.services.inference import model_service
from app.services.preprocessing import request_to_dataframe

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["health"])
def health() -> HealthResponse:
    if not model_service.is_loaded:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return HealthResponse(status="ok")


@router.post("/predict", response_model=PredictionResponse, tags=["prediction"])
def predict(payload: PredictionRequest) -> PredictionResponse:
    try:
        row = request_to_dataframe(payload)
        predicted_price = model_service.predict(row)
    except Exception:  # noqa: BLE001
        logger.exception("Prediction failed")
        raise HTTPException(status_code=500, detail="Prediction failed")

    return PredictionResponse(predicted_price=round(predicted_price, 2))


@router.get("/locations", response_model=list[str], tags=["prediction"])
def locations() -> list[str]:
    """Bonus convenience endpoint -- the frontend can also just import the
    committed locations.json directly instead of calling this."""
    return sorted(model_service.known_locations)
