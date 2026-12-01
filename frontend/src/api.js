import axios from 'axios';

// Adresse du backend Spring Boot. Si tu changes le port du serveur, modifie-la ici.
export const api = axios.create({ baseURL: 'http://localhost:8080/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Les messages de validation du serveur sont renvoyés dans la langue choisie.
  config.headers['Accept-Language'] = localStorage.getItem('lang') || 'fr';
  return config;
});

// Jeton expiré ou invalide : on se déconnecte (sauf pour les routes /auth/).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error?.config?.url || '';
    if (error?.response?.status === 401 && !url.includes('/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

/**
 * Message lisible, traduit, à partir d'une erreur axios.
 * Le backend renvoie un "code" (ex. EMAIL_TAKEN) que l'on traduit avec le dictionnaire.
 */
export function errorMessage(err, t) {
  const data = err?.response?.data;

  if (data?.code === 'VALIDATION' && data.fields) {
    const list = Object.entries(data.fields).map(([field, msg]) => `${field} : ${msg}`).join(' · ');
    return `${t('err.VALIDATION')} — ${list}`;
  }

  if (data?.code) {
    const key = `err.${data.code}`;
    let details = data.details ?? '';
    if (data.code === 'MISSING_INDICATORS' || data.code === 'UNKNOWN_INDICATOR' || String(data.code).startsWith('VALUE_')) {
      details = String(details)
        .split(',')
        .map((code) => {
          const k = `ind.${code}`;
          const label = t(k);
          return label === k ? code : label;
        })
        .join(', ');
    }
    if (data.code === 'PILLAR_NEEDS_INDICATOR') {
      details = t(`pillar.${details}`);
    }
    const text = t(key, { details });
    if (text !== key) return text;
    if (data.error) return data.error;
  }

  if (err?.response?.status === 403) return t('err.forbidden');
  if (err?.response) return t('err.generic', { status: err.response.status });
  return t('err.network');
}

/** Code d'erreur renvoyé par le backend (ou null). */
export function errorCode(err) {
  return err?.response?.data?.code ?? null;
}
