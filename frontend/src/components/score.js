export function scoreClass(value) {
  const n = Number(value);
  if (n >= 70) return 'good';
  if (n >= 40) return 'mid';
  return 'low';
}

export function ratingKey(value) {
  const c = scoreClass(value);
  return c === 'good' ? 'rating.high' : c === 'mid' ? 'rating.mid' : 'rating.low';
}
