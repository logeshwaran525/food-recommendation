export function formatCurrency(value: number) {
  return `\u20b9${Math.max(value, 0).toLocaleString("en-IN")}`;
}

export function formatDistance(meters: number) {
  if (meters < 1000) {
    return `${meters} m`;
  }

  return `${(meters / 1000).toFixed(1)} km`;
}
