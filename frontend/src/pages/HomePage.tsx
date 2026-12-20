import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PredictionForm from "../components/PredictionForm";
import { ApiRequestError, predictPrice } from "../api/predictionClient";
import type { PredictionRequest } from "../types/prediction";

export default function HomePage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function handleSubmit(payload: PredictionRequest) {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await predictPrice(payload);
      navigate("/result", { state: { payload, result } });
    } catch (err) {
      const message =
        err instanceof ApiRequestError ? err.message : "Unexpected error. Please try again.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page">
      <div className="header">
        <h1>House Price Predictor</h1>
        <p>Enter the property details below to get an estimated price.</p>
      </div>
      <PredictionForm onSubmit={handleSubmit} isSubmitting={isSubmitting} submitError={submitError} />
    </div>
  );
}
