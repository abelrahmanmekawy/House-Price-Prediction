import { Link, useLocation, Navigate } from "react-router-dom";
import type { PredictionRequest, PredictionResponse } from "../types/prediction";

interface LocationState {
  payload: PredictionRequest;
  result: PredictionResponse;
}

function formatIndianPrice(value: number): string {
  if (value >= 1e7) return `₹ ${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `₹ ${(value / 1e5).toFixed(2)} Lac`;
  return `₹ ${value.toLocaleString("en-IN")}`;
}

export default function ResultPage() {
  const location = useLocation();
  const state = location.state as LocationState | null;

  if (!state) {
    // Someone navigated to /result directly without submitting the form.
    return <Navigate to="/" replace />;
  }

  const { payload, result } = state;

  return (
    <div className="page">
      <div className="header">
        <h1>Predicted price</h1>
        <p>Based on the details you provided.</p>
      </div>

      <div className="card">
        <div className="result-price">{formatIndianPrice(result.predicted_price)}</div>

        <div className="result-summary">
          <div>
            <span>Location</span>
            {payload.location}
          </div>
          <div>
            <span>Carpet area</span>
            {payload.carpet_area_sqft} sqft
          </div>
          <div>
            <span>Floor</span>
            {payload.floor_num}
          </div>
          <div>
            <span>Bathrooms</span>
            {payload.bathroom}
          </div>
          <div>
            <span>Balconies</span>
            {payload.balcony}
          </div>
          <div>
            <span>Furnishing</span>
            {payload.furnishing}
          </div>
          <div>
            <span>Transaction</span>
            {payload.transaction}
          </div>
          <div>
            <span>Facing</span>
            {payload.facing}
          </div>
        </div>

        <Link to="/">
          <button type="button" className="secondary">
            Try another property
          </button>
        </Link>
      </div>
    </div>
  );
}
