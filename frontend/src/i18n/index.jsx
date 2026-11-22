import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import fr from './fr.js';
import en from './en.js';

const DICT = { fr, en };
const I18nContext = createContext(null);

function initialLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    /* stockage indisponible */
  }
  return 'fr';
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    try {
      localStorage.setItem('lang', lang);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      let text = DICT[lang][key] ?? DICT.fr[key] ?? key;
      if (vars) {
        for (const [name, value] of Object.entries(vars)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

/** Libellé d'un indicateur dans la langue courante (retombe sur le texte de la base si inconnu). */
export function indicatorLabel(t, code, fallback) {
  const key = `ind.${code}`;
  const text = t(key);
  return text === key ? fallback ?? code : text;
}

export function indicatorUnit(t, code, fallback) {
  const key = `indu.${code}`;
  const text = t(key);
  return text === key ? fallback ?? '' : text;
}
