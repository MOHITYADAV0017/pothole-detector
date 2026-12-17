/**
 * Validation metrics for the RoadSense pothole detector.
 *
 * PLACEHOLDER VALUES — replace them with the numbers from your training run
 * (Ultralytics prints these after training and stores them in
 * `runs/detect/train/results.csv`). All values are fractions in the 0–1 range.
 */
export interface ModelMetricValues {
  /** Precision: share of predicted potholes that are real. */
  precision: number
  /** Recall: share of real potholes that the model found. */
  recall: number
  /** mAP at IoU threshold 0.50. */
  map50: number
  /** mAP averaged over IoU thresholds 0.50:0.95. */
  map5095: number
  /** F1 score: harmonic mean of precision and recall. */
  f1: number
}

export const MODEL_METRICS: ModelMetricValues = {
  precision: 0.82,
  recall: 0.78,
  map50: 0.85,
  map5095: 0.55,
  f1: 0.80,
}
