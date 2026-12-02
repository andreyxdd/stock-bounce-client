export const ATH_THRESHOLDS = [0, 5, 10, 20] as const;

export type AthThreshold = typeof ATH_THRESHOLDS[number];

export const athThresholdLabel = (
  threshold: AthThreshold,
  compact = false
): string => {
  const term = compact ? 'ATH' : 'All-time-high';
  if (threshold === 0) return `> ${term} (0%)`;
  return `Within ${threshold}% of ${term}`;
};

export const athThresholdSubtitle = (threshold: AthThreshold): string => {
  if (threshold === 0) {
    return 'Positive session movers that broke their prior all-time high after a negative lookback. Ranked independently within each universe.';
  }
  return `Positive session movers within ${threshold}% of their prior all-time high after a negative lookback. Ranked independently within each universe.`;
};
