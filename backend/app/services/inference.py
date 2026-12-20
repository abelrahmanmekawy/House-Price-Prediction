import json
import logging
from pathlib import Path
from typing import Optional

import joblib
import pandas as pd

from app.core.config import get_settings

logger = logging.getLogger(__name__)


class ModelService:
    """Holds the loaded sklearn Pipeline + the list of known locations.

    Loaded exactly once at application startup (see app/main.py lifespan),
    never on a per-request basis.
    """

    def __init__(self) -> None:
        self._model = None
        self._known_locations: set[str] = set()

    def load(self) -> None:
        settings = get_settings()

        model_path = Path(settings.model_path)
        if not model_path.exists():
            raise FileNotFoundError(
                f"Model file not found at '{model_path}'. Copy house_price.pkl "
                "from the notebook's export step into backend/models/."
            )
        logger.info("Loading model from %s", model_path)
        self._model = joblib.load(model_path)

        locations_path = Path(settings.locations_path)
        if locations_path.exists():
            with open(locations_path, encoding="utf-8") as f:
                self._known_locations = set(json.load(f))
            logger.info("Loaded %d known locations", len(self._known_locations))
        else:
            logger.warning(
                "locations.json not found at %s -- all locations will be "
                "mapped to 'other'.",
                locations_path,
            )

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    @property
    def known_locations(self) -> set[str]:
        return self._known_locations

    def normalize_location(self, location: str) -> str:
        """Mirror the notebook's `location_grouped` logic: any location not
        seen among the training set's top-N locations becomes "other"."""
        if location in self._known_locations:
            return location
        return "other"

    def predict(self, row: pd.DataFrame) -> float:
        if self._model is None:
            raise RuntimeError("Model is not loaded yet.")
        prediction = self._model.predict(row)
        return float(prediction[0])


# Singleton instance shared across the app (populated at startup).
model_service = ModelService()
