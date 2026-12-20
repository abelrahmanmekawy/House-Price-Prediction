import { FormEvent, useEffect, useState } from "react";
import { fetchLocations } from "../api/predictionClient";
import type { PredictionRequest } from "../types/prediction";

const FURNISHING_OPTIONS = ["Furnished", "Semi-Furnished", "Unfurnished"];
const TRANSACTION_OPTIONS = ["New Property", "Resale"];
const OWNERSHIP_OPTIONS = ["Freehold", "Leasehold", "Co-operative Society", "Power Of Attorney"];
const FACING_OPTIONS = ["East", "West", "North", "South", "North-East", "North-West", "South-East", "South-West"];

const FALLBACK_LOCATIONS = [
  "Bandra West, Mumbai",
  "Whitefield, Bangalore",
  "Koramangala, Bangalore",
  "Gachibowli, Hyderabad",
  "Sector 62, Noida",
];

type FormState = {
  location: string;
  carpet_area_sqft: string;
  floor_num: string;
  bathroom: string;
  balcony: string;
  furnishing: string;
  transaction: string;
  ownership: string;
  facing: string;
};

const INITIAL_STATE: FormState = {
  location: "",
  carpet_area_sqft: "",
  floor_num: "",
  bathroom: "",
  balcony: "",
  furnishing: FURNISHING_OPTIONS[0],
  transaction: TRANSACTION_OPTIONS[0],
  ownership: OWNERSHIP_OPTIONS[0],
  facing: FACING_OPTIONS[0],
};

interface PredictionFormProps {
  onSubmit: (payload: PredictionRequest) => Promise<void> | void;
  isSubmitting: boolean;
  submitError: string | null;
}

export default function PredictionForm({ onSubmit, isSubmitting, submitError }: PredictionFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [locations, setLocations] = useState<string[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    // Prefer the notebook-exported static file (committed to the repo);
    // fall back to the backend's /locations endpoint, then a short list.
    fetch("/locations.json")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: string[]) => setLocations(data))
      .catch(async () => {
        const remote = await fetchLocations();
        setLocations(remote.length > 0 ? remote : FALLBACK_LOCATIONS);
      });
  }, []);

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (!form.location) next.location = "Please choose a location.";
    const area = Number(form.carpet_area_sqft);
    if (!form.carpet_area_sqft || Number.isNaN(area) || area <= 0) {
      next.carpet_area_sqft = "Carpet area must be a number greater than 0.";
    }
    if (form.floor_num === "" || Number.isNaN(Number(form.floor_num))) {
      next.floor_num = "Enter a floor number (0 for ground, -1 for basement).";
    }
    const bathroom = Number(form.bathroom);
    if (form.bathroom === "" || Number.isNaN(bathroom) || bathroom < 0) {
      next.bathroom = "Enter the number of bathrooms.";
    }
    const balcony = Number(form.balcony);
    if (form.balcony === "" || Number.isNaN(balcony) || balcony < 0) {
      next.balcony = "Enter the number of balconies.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    await onSubmit({
      location: form.location,
      carpet_area_sqft: Number(form.carpet_area_sqft),
      floor_num: Number(form.floor_num),
      bathroom: Number(form.bathroom),
      balcony: Number(form.balcony),
      furnishing: form.furnishing,
      transaction: form.transaction,
      ownership: form.ownership,
      facing: form.facing,
    });
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="field span-2">
          <label htmlFor="location">Location</label>
          <select
            id="location"
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
          >
            <option value="" disabled>
              Select a location
            </option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
          {errors.location && <span className="field-error">{errors.location}</span>}
        </div>

        <div className="field">
          <label htmlFor="carpet_area_sqft">Carpet area (sqft)</label>
          <input
            id="carpet_area_sqft"
            type="number"
            min="1"
            step="any"
            value={form.carpet_area_sqft}
            onChange={(e) => update("carpet_area_sqft", e.target.value)}
          />
          {errors.carpet_area_sqft && <span className="field-error">{errors.carpet_area_sqft}</span>}
        </div>

        <div className="field">
          <label htmlFor="floor_num">Floor</label>
          <input
            id="floor_num"
            type="number"
            step="1"
            placeholder="0 = ground, -1 = basement"
            value={form.floor_num}
            onChange={(e) => update("floor_num", e.target.value)}
          />
          {errors.floor_num && <span className="field-error">{errors.floor_num}</span>}
        </div>

        <div className="field">
          <label htmlFor="bathroom">Bathrooms</label>
          <input
            id="bathroom"
            type="number"
            min="0"
            step="1"
            value={form.bathroom}
            onChange={(e) => update("bathroom", e.target.value)}
          />
          {errors.bathroom && <span className="field-error">{errors.bathroom}</span>}
        </div>

        <div className="field">
          <label htmlFor="balcony">Balconies</label>
          <input
            id="balcony"
            type="number"
            min="0"
            step="1"
            value={form.balcony}
            onChange={(e) => update("balcony", e.target.value)}
          />
          {errors.balcony && <span className="field-error">{errors.balcony}</span>}
        </div>

        <div className="field">
          <label htmlFor="furnishing">Furnishing</label>
          <select
            id="furnishing"
            value={form.furnishing}
            onChange={(e) => update("furnishing", e.target.value)}
          >
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="transaction">Transaction</label>
          <select
            id="transaction"
            value={form.transaction}
            onChange={(e) => update("transaction", e.target.value)}
          >
            {TRANSACTION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="ownership">Ownership</label>
          <select
            id="ownership"
            value={form.ownership}
            onChange={(e) => update("ownership", e.target.value)}
          >
            {OWNERSHIP_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="facing">Facing</label>
          <select
            id="facing"
            value={form.facing}
            onChange={(e) => update("facing", e.target.value)}
          >
            {FACING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="actions">
        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? "Predicting…" : "Predict price"}
        </button>
      </div>

      {submitError && <div className="banner-error">{submitError}</div>}
    </form>
  );
}
