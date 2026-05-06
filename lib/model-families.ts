export type ModelFamilyDefinition = {
  id: string
  name: string
  shortName: string
  aliases: string[]
  category: "baseline" | "tree" | "sequence" | "attention"
  summary: string
  bestFor: string[]
  architecture: string[]
  inputShape: string
  windowing: string
  output: string
  confidence: string
  preprocessing: string[]
  trainingTarget: string
  evaluationMetrics: Array<{
    name: string
    purpose: string
  }>
  datasetExample: string
  implementationNotes: string[]
  limitations: string[]
}

export const modelFamilies: ModelFamilyDefinition[] = [
  {
    id: "linear-rul-baseline",
    name: "Linear RUL Regression",
    shortName: "Linear RUL",
    aliases: ["ISO-BASELINE", "Linear RUL", "linear"],
    category: "baseline",
    summary:
      "A simple regularized linear regression baseline that predicts remaining useful life from a fixed feature vector extracted from recent sensor history.",
    bestFor: [
      "Small datasets where deep sequence models would overfit",
      "Fast baseline comparisons before trying more complex architectures",
      "Machines where degradation is roughly monotonic in rolling sensor statistics",
    ],
    architecture: [
      "Convert each sensor window into tabular features: latest value, mean, standard deviation, min, max, slope, and recent delta.",
      "Fit Ridge, Lasso, or ElasticNet regression to predict remaining useful life in hours.",
      "Optionally train quantile regressors for lower and upper RUL estimates.",
    ],
    inputShape:
      "One fixed-length feature vector per training example: [n_engineered_features]. The raw input can start as [window_size, n_sensors], but it must be summarized before fitting.",
    windowing:
      "Use a fixed lookback window such as the last 1, 10, 30, or 100 readings. For each sensor, compute summary features over that window.",
    output:
      "A scalar RUL estimate in hours. Clamp negative predictions to 0 during inference.",
    confidence:
      "Use residual calibration from validation data, prediction intervals from quantile regression, or conformal prediction. Confidence can be reported as how narrow the calibrated interval is around the predicted RUL.",
    preprocessing: [
      "Sort by timestamp per machine.",
      "Resample to a consistent interval if timestamps are irregular.",
      "Forward-fill short gaps and mark missingness if gaps are common.",
      "Standardize engineered features using statistics from the training split only.",
    ],
    trainingTarget:
      "remaining_useful_life_hours at the end of each window, usually derived from known failure or maintenance events.",
    evaluationMetrics: [
      { name: "MAE", purpose: "Average absolute error in predicted hours; easiest for operators to interpret." },
      { name: "RMSE", purpose: "Penalizes large RUL mistakes more strongly than MAE." },
      { name: "R2", purpose: "Shows how much target variance the baseline explains." },
      { name: "Interval coverage", purpose: "Checks whether calibrated confidence intervals contain the true RUL at the expected rate." },
    ],
    datasetExample: `timestamp,machine_id,temp_mean_30,vibration_slope_30,pressure_latest,downtime_7d,remaining_useful_life_hours
2026-05-01T10:00:00Z,pump-01,72.4,0.018,4.9,0.0,186
2026-05-01T10:05:00Z,pump-01,72.9,0.021,4.8,0.0,181`,
    implementationNotes: [
      "In Python, start with sklearn.linear_model.Ridge or ElasticNet inside a Pipeline with StandardScaler.",
      "Keep this model as a benchmark; more complex families should beat it on time-based validation before being used.",
      "Train/test split should be time-based, not random row shuffling, to avoid leaking future degradation patterns.",
    ],
    limitations: [
      "Cannot learn nonlinear sensor interactions unless they are manually engineered.",
      "Loses detailed sequence order after feature aggregation.",
      "Confidence is calibration-based rather than learned directly by the architecture.",
    ],
  },
  {
    id: "random-forest-rul",
    name: "Random Forest RUL Regressor",
    shortName: "Random Forest",
    aliases: ["RF-MAINT", "Random Forest", "random_forest"],
    category: "tree",
    summary:
      "An ensemble of decision trees trained on window-level features. It handles nonlinear interactions and mixed sensor scales without requiring neural-network scale data.",
    bestFor: [
      "Medium-sized datasets with nonlinear relationships",
      "Mixed numeric features from sensors, maintenance history, and operating context",
      "Cases where feature importance is useful for maintenance engineers",
    ],
    architecture: [
      "Build window-level features from each sensor: current, rolling statistics, slope, rate of change, and threshold counts.",
      "Train a RandomForestRegressor to predict RUL.",
      "Use the distribution of individual tree predictions as a practical uncertainty estimate.",
    ],
    inputShape:
      "One tabular feature vector per window: [n_sensors * features_per_sensor + context_features].",
    windowing:
      "Requires a fixed feature window. Typical window sizes are 10 to 200 readings depending on sampling frequency and machine dynamics.",
    output:
      "A scalar RUL estimate in hours, usually averaged across trees.",
    confidence:
      "Estimate uncertainty from tree prediction variance, conformalized residuals, or validation residual buckets by predicted RUL range.",
    preprocessing: [
      "Impute missing values; tree models tolerate unscaled features but not NaN values in standard sklearn RandomForestRegressor.",
      "Create lag and rolling features per sensor.",
      "Encode categorical operating modes if available.",
      "Use time-based validation by machine or by later date ranges.",
    ],
    trainingTarget:
      "remaining_useful_life_hours at the prediction timestamp or end of the sensor window.",
    evaluationMetrics: [
      { name: "MAE", purpose: "Primary operator-facing error in hours." },
      { name: "RMSE", purpose: "Highlights rare but severe misses." },
      { name: "Pinball loss", purpose: "Useful if quantile forests or interval estimates are produced." },
      { name: "Early-warning recall", purpose: "Measures whether low-RUL windows are caught before maintenance is due." },
    ],
    datasetExample: `timestamp,machine_id,temp_latest,temp_std_50,vibration_max_50,vibration_slope_50,pressure_min_50,remaining_useful_life_hours
2026-05-02T08:00:00Z,compressor-03,88.1,2.7,0.82,0.006,4.1,72`,
    implementationNotes: [
      "In Python, use sklearn.ensemble.RandomForestRegressor with n_estimators around 200-500.",
      "Tune max_depth, min_samples_leaf, and max_features to reduce overfitting.",
      "Export feature importance and permutation importance for model review.",
    ],
    limitations: [
      "Does not consume raw variable-length sequences directly.",
      "Large forests can be slower at inference than linear models.",
      "Extrapolates poorly outside the feature ranges seen in training.",
    ],
  },
  {
    id: "gradient-boosted-rul",
    name: "Gradient Boosted RUL Trees",
    shortName: "Boosted Trees",
    aliases: ["XGB-FAILURE", "XGBoost", "LightGBM", "Gradient Boosted Trees"],
    category: "tree",
    summary:
      "A gradient-boosted tree regressor, such as XGBoost, LightGBM, CatBoost, or sklearn HistGradientBoosting, trained on engineered window features for strong tabular performance.",
    bestFor: [
      "Tabular predictive maintenance datasets with many engineered sensor features",
      "Nonlinear degradation patterns where random forests are too blunt",
      "Production systems that need strong accuracy without a deep learning stack",
    ],
    architecture: [
      "Transform raw sensor windows into fixed tabular features.",
      "Train boosted decision trees sequentially, where each tree corrects residual errors from previous trees.",
      "Optionally train separate lower/median/upper quantile models for uncertainty.",
    ],
    inputShape:
      "One fixed-length tabular vector per window: [n_features]. Features may include sensor rolling stats, lag values, slopes, threshold crossings, and maintenance counters.",
    windowing:
      "Uses fixed windows for feature extraction. The model itself sees only the engineered vector, not the raw sequence.",
    output:
      "A scalar RUL prediction in hours. For quantile variants, output lower, median, and upper RUL estimates.",
    confidence:
      "Use quantile regression objectives, conformal prediction on validation residuals, or ensemble variance across multiple boosted models.",
    preprocessing: [
      "Time-align sensor readings before feature extraction.",
      "Handle missingness with model-supported missing values or explicit imputation.",
      "Avoid random splits when multiple rows from the same degradation run exist.",
      "Clip extreme outliers only if they are data errors, not true pre-failure behavior.",
    ],
    trainingTarget:
      "remaining_useful_life_hours. If exact failure time is unavailable, derive target from next corrective maintenance or confirmed failure event.",
    evaluationMetrics: [
      { name: "MAE", purpose: "Primary accuracy metric in hours." },
      { name: "RMSE", purpose: "Catches dangerous large misses." },
      { name: "Asymmetric RUL score", purpose: "Penalizes late predictions more than early warnings when late maintenance is more costly." },
      { name: "Calibration error", purpose: "Checks whether reported confidence matches actual validation errors." },
    ],
    datasetExample: `timestamp,machine_id,temp_mean_100,temp_slope_100,vibration_p95_100,current_delta_10,last_maintenance_hours,remaining_useful_life_hours
2026-05-03T13:00:00Z,line-07,64.2,0.011,1.42,0.18,238,44`,
    implementationNotes: [
      "In Python, XGBoost and LightGBM are strong choices; sklearn HistGradientBoostingRegressor is a dependency-light starting point.",
      "Use early stopping on a time-based validation set.",
      "For confidence, train quantile models at 0.1, 0.5, and 0.9 or apply conformal intervals to the median model.",
    ],
    limitations: [
      "Requires careful feature engineering.",
      "Can overfit leakage-heavy features like future maintenance labels.",
      "Does not naturally model long raw temporal dependencies.",
    ],
  },
  {
    id: "temporal-cnn-rul",
    name: "Temporal CNN RUL Model",
    shortName: "Temporal CNN",
    aliases: ["TCN-RUL", "CNN-RUL", "Temporal CNN"],
    category: "sequence",
    summary:
      "A one-dimensional convolutional neural network that reads a fixed window of multivariate sensor history and learns local temporal patterns linked to degradation.",
    bestFor: [
      "High-frequency sensors where short-term patterns matter",
      "Machines with enough historical windows for neural-network training",
      "Deployments that need faster inference than recurrent models",
    ],
    architecture: [
      "Input tensor has shape [batch, window_size, n_sensors].",
      "Apply stacked 1D convolution blocks across time, usually Conv1D + normalization + ReLU + dropout.",
      "Pool across time, then pass through dense layers to predict RUL.",
      "Use Monte Carlo dropout or an ensemble head for uncertainty.",
    ],
    inputShape:
      "[batch_size, window_size, n_sensors]. The number of sensors changes by machine, so each machine-specific model must be built with that machine's input dimension.",
    windowing:
      "Requires a fixed window size, such as 32, 64, 128, or 256 readings. Pad or drop short windows depending on training policy.",
    output:
      "A scalar RUL estimate. Optionally output mean and log variance for a Gaussian negative log likelihood objective.",
    confidence:
      "Use Monte Carlo dropout, deep ensembles, or a probabilistic output head that predicts both mean RUL and variance.",
    preprocessing: [
      "Resample sensor streams to a consistent cadence.",
      "Normalize each sensor using training-set mean and standard deviation.",
      "Create sliding windows and align each window with the target RUL at the final timestamp.",
      "Mask or impute missing sensor values before tensor creation.",
    ],
    trainingTarget:
      "remaining_useful_life_hours at the final timestamp of each input window.",
    evaluationMetrics: [
      { name: "MAE", purpose: "Readable hour-level error." },
      { name: "RMSE", purpose: "Large error sensitivity." },
      { name: "Negative log likelihood", purpose: "Use when the model predicts uncertainty directly." },
      { name: "Coverage at 80/90 percent interval", purpose: "Verifies confidence intervals are reliable." },
    ],
    datasetExample: `{
  "machine_id": "compressor-03",
  "window_size": 64,
  "sensor_columns": ["temperature", "vibration", "pressure"],
  "x": [[72.1, 0.31, 4.8], [72.4, 0.33, 4.8], "... 62 more rows"],
  "y_remaining_useful_life_hours": 96
}`,
    implementationNotes: [
      "In Python, implement with PyTorch nn.Conv1d or Keras Conv1D. Remember PyTorch Conv1d expects [batch, channels, time].",
      "Start with 2-4 convolution blocks and small kernels such as 3, 5, or 7.",
      "Use early stopping and compare against boosted trees before increasing depth.",
    ],
    limitations: [
      "Needs more data than tree baselines.",
      "Fixed window size must be selected before training.",
      "Can miss very long-term dependencies unless receptive field is large enough.",
    ],
  },
  {
    id: "lstm-rul-sequence",
    name: "LSTM RUL Sequence Model",
    shortName: "LSTM",
    aliases: ["RUL-LSTM", "GRU-RUL", "LSTM"],
    category: "sequence",
    summary:
      "A recurrent neural network that processes ordered sensor readings and keeps a hidden state for temporal degradation dynamics.",
    bestFor: [
      "Machines where degradation depends on the order of readings, not just summary statistics",
      "Moderate-length sequences with irregular but meaningful temporal evolution",
      "Use cases where a standard sequence baseline is needed before transformers",
    ],
    architecture: [
      "Input tensor has shape [batch, window_size, n_sensors].",
      "One or two LSTM or GRU layers read the sequence in time order.",
      "Use the final hidden state, or attention pooling over hidden states, then dense layers for RUL.",
      "Add dropout and layer normalization for stability.",
    ],
    inputShape:
      "[batch_size, window_size, n_sensors]. Window size may vary conceptually, but batching usually requires padding and masks or fixed windows.",
    windowing:
      "Works with fixed windows most simply. Variable-length windows require padding and a sequence mask or packed sequences.",
    output:
      "A scalar RUL estimate, optionally paired with predicted uncertainty.",
    confidence:
      "Use Monte Carlo dropout, deep ensembles, or a mean-plus-variance head trained with Gaussian negative log likelihood.",
    preprocessing: [
      "Time-sort and resample sensor readings.",
      "Normalize sensors based on training split only.",
      "Create sliding windows ending at each prediction timestamp.",
      "Keep a mask if padded variable-length windows are used.",
    ],
    trainingTarget:
      "remaining_useful_life_hours at the end of the sequence window.",
    evaluationMetrics: [
      { name: "MAE", purpose: "Main hour-level regression metric." },
      { name: "RMSE", purpose: "Large miss penalty." },
      { name: "Asymmetric RUL score", purpose: "Reflects that predicting failure too late is often worse than early warning." },
      { name: "Calibration curve", purpose: "Checks whether confidence estimates match observed errors." },
    ],
    datasetExample: `{
  "window_start": "2026-05-04T08:00:00Z",
  "window_end": "2026-05-04T13:20:00Z",
  "x_shape": [64, 4],
  "sensors": ["temperature", "vibration", "pressure", "current"],
  "target_remaining_useful_life_hours": 120
}`,
    implementationNotes: [
      "In Python, PyTorch nn.LSTM with batch_first=True matches [batch, time, sensors].",
      "Start with hidden_size 32-128 and one recurrent layer before adding complexity.",
      "Use gradient clipping to stabilize training.",
    ],
    limitations: [
      "Training can be slower than temporal CNNs.",
      "Long sequences may still forget early information.",
      "Needs enough failure or maintenance cycles to generalize.",
    ],
  },
  {
    id: "transformer-rul-encoder",
    name: "Transformer RUL Encoder",
    shortName: "Transformer",
    aliases: ["TRANSFORMER-RUL", "Attention RUL", "Transformer"],
    category: "attention",
    summary:
      "A transformer encoder for multivariate sensor windows. Self-attention lets the model compare distant timestamps inside the same window.",
    bestFor: [
      "Longer windows where distant readings matter",
      "Large datasets with many machines or repeated degradation runs",
      "Cases where attention weights or temporal attribution are useful for analysis",
    ],
    architecture: [
      "Project each timestamp's sensor vector into an embedding dimension.",
      "Add positional encoding so the model knows time order.",
      "Run several transformer encoder blocks with multi-head self-attention.",
      "Pool the sequence representation and predict RUL with a regression head.",
    ],
    inputShape:
      "[batch_size, window_size, n_sensors], then projected to [batch_size, window_size, embedding_dim].",
    windowing:
      "Typically fixed windows, often 64-512 readings. Variable-length windows require masks.",
    output:
      "A scalar RUL prediction. A second head can predict uncertainty or quantiles.",
    confidence:
      "Use ensemble transformers, Monte Carlo dropout, quantile heads, or conformal calibration on validation residuals.",
    preprocessing: [
      "Normalize each sensor.",
      "Resample to a consistent interval or encode time gaps explicitly.",
      "Create attention masks for padded windows.",
      "Use strict time-based validation to avoid leakage.",
    ],
    trainingTarget:
      "remaining_useful_life_hours at the final timestamp of the window.",
    evaluationMetrics: [
      { name: "MAE", purpose: "Readable hour-level error." },
      { name: "RMSE", purpose: "Penalizes large misses." },
      { name: "CRPS or pinball loss", purpose: "Useful for probabilistic or quantile outputs." },
      { name: "Early-warning precision/recall", purpose: "Measures usefulness around low-RUL thresholds." },
    ],
    datasetExample: `{
  "x": "float tensor shaped [batch, window_size, n_sensors]",
  "time_delta_minutes": "optional tensor shaped [batch, window_size]",
  "sensor_mask": "optional tensor shaped [batch, window_size]",
  "y": "remaining_useful_life_hours"
}`,
    implementationNotes: [
      "In Python, start with torch.nn.TransformerEncoderLayer rather than a custom attention implementation.",
      "Use small models first: embedding_dim 32-128, 2-4 heads, 2-4 layers.",
      "Transformers need more data and regularization than LSTM or CNN families.",
    ],
    limitations: [
      "Usually excessive for small datasets.",
      "More memory-intensive than CNN and LSTM models.",
      "Needs careful masking and validation to avoid misleading performance.",
    ],
  },
]

export const modelFamilyNames = modelFamilies.map((family) => family.name)

export function getModelFamily(id: string) {
  return modelFamilies.find((family) => family.id === id)
}

export function getModelFamilyByName(name: string) {
  return modelFamilies.find(
    (family) => family.name === name || family.shortName === name || family.aliases.includes(name)
  )
}
