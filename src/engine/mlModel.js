/**
 * Future ML Model Integration Adapter (Stub)
 * ------------------------------------------
 * This module defines the pluggable interface so a genuine trained Random Forest
 * model (exported from Python/scikit-learn as ONNX, TensorFlow.js, or served via
 * a future FastAPI endpoint) can replace or complement the rule-based engine.
 *
 * Status: TRAINING PENDING — no fabricated metrics or synthetic accuracy claims.
 */

export const ML_MODEL_STATUS = {
  state: 'training_pending',
  label: 'Training Pending',
  plannedAlgorithm: 'Random Forest Regressor / Classifier (scikit-learn)',
  message:
    'Training pending – requires a genuine labelled agricultural dataset (e.g., data.gov.in, Kaggle, NASA POWER, Open-Meteo historical, FAO).',
  accuracy: null, // Intentionally null until genuine evaluation is performed
  trainingSamples: null,
  lastTrained: null,
  pipelineStages: [
    {
      step: '1. Data Collection',
      title: 'Curate genuine labelled dataset',
      description:
        'Combine historical weather (Open-Meteo archive, NASA POWER) with soil records and documented crop stress/yield logs from sources such as data.gov.in, Kaggle, or FAO.'
    },
    {
      step: '2. Preprocessing',
      title: 'Clean, align & handle missingness',
      description:
        'Remove duplicates, align timestamps to crop growth windows, impute missing sensor values transparently, and document outliers without leaking future targets.'
    },
    {
      step: '3. Feature Engineering',
      title: 'Domain-meaningful predictors',
      description:
        'Derive rolling rainfall sums, vapor-pressure deficit approximations, soil-adjusted moisture availability, growing degree days, and one-hot encoded crop/soil/stage features.'
    },
    {
      step: '4. Model Training',
      title: 'Random Forest baseline + cross-validation',
      description:
        'Split chronologically or by region/farm to prevent leakage. Train a Random Forest model (e.g. 200 trees) alongside a simple baseline comparator.'
    },
    {
      step: '5. Evaluation',
      title: 'Honest out-of-sample metrics',
      description:
        'Report MAE, RMSE, and R² (regression) or macro-F1 / confusion matrix (classification) on held-out seasons and regions, plus feature importances.'
    },
    {
      step: '6. Model Saving & Integration',
      title: 'Export & plug into predict()',
      description:
        'Persist the trained model artifact (joblib/ONNX/API) and wire it into the predict() function below while keeping the rule-based engine as a transparent fallback.'
    }
  ],
  candidateSources: [
    { name: 'data.gov.in', note: 'Official Indian open government agricultural & district crop statistics' },
    { name: 'NASA POWER', note: 'Global agroclimatology solar, temperature, precipitation & humidity archives' },
    { name: 'Open-Meteo Historical API', note: 'Free historical weather reanalysis time series by lat/long' },
    { name: 'FAOSTAT', note: 'Food and Agriculture Organization global crop & land datasets' },
    { name: 'Kaggle Agri Datasets', note: 'Community datasets (verify provenance, licensing & real-world labels)' }
  ]
};

/**
 * Pluggable predict() interface.
 * Currently returns an explicit "not_trained" status so callers never mistake
 * prototype rule-based scores for ML inference.
 */
export async function predict(/* features */) {
  return {
    available: false,
    status: ML_MODEL_STATUS.state,
    engine: 'none',
    message: ML_MODEL_STATUS.message,
    predictions: null
  };
}
