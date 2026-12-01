/** Petits utilitaires d'affichage. */

export function fmt(value, digits = 1) {
  return value === null || value === undefined ? '—' : Number(value).toFixed(digits);
}

export function signed(value, digits = 1) {
  const v = Number(value);
  return `${v > 0 ? '+' : ''}${v.toFixed(digits)}`;
}

export function formatDate(iso, lang) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB');
  } catch {
    return '—';
  }
}
