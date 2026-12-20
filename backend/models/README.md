# models/

Put the two files exported by the notebook (Phase 2.6) here:

- `house_price.pkl` — the fitted sklearn Pipeline (preprocessing + regressor).
- `locations.json` — sorted list of the top-N `location_grouped` values seen
  during training, used to map unknown locations to `"other"` at inference
  time and to populate the frontend's location dropdown.

Both are produced by the last cells of `notebooks/house_price_model.ipynb`.
Neither is committed to this template — copy your own after running the
notebook, and keep the `.pkl` under 50 MB before committing it to git.
