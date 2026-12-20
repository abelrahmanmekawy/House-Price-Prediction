import type { ApiError, PredictionRequest, PredictionResponse } from "../types/prediction";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export class ApiRequestError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "ApiRequestError";
  }
}

function extractErrorMessage(body: unknown): string {
  const error = body as ApiError;
  if (!error?.detail) return "Something went wrong. Please try again.";
  if (typeof error.detail === "string") return error.detail;
  return error.detail.map((e) => e.msg).join(", ");
}

export async function predictPrice(payload: PredictionRequest): Promise<PredictionResponse> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiRequestError(
      "Could not reach the prediction service. Is the backend running?"
    );
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiRequestError(extractErrorMessage(body), response.status);
  }

  return body as PredictionResponse;
}

export async function fetchLocations(): Promise<string[]> {
  try {
    const response = await fetch(`${BASE_URL}/locations`);
    if (!response.ok) return [];
    return (await response.json()) as string[];
  } catch {
    return [];
  }
}
