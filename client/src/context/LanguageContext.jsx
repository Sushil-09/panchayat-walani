import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import mr from '../locales/mr.json';
import en from '../locales/en.json';

const TRANSLATIONS = { mr, en };
const STORAGE_KEY = 'gp_walani_lang';

const LanguageContext = createContext(null);

function resolveKey(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'en' ? 'en' : 'mr';
    } catch {
      return 'mr';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'en'
        ? 'Gram Panchayat Walani | Government of Maharashtra'
        : 'ग्रामपंचायत वलनी | महाराष्ट्र शासन';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === 'mr' ? 'en' : 'mr'));
  }, []);

  const t = useCallback(
    (key, fallback = '') => {
      const val = resolveKey(TRANSLATIONS[lang], key) ?? resolveKey(TRANSLATIONS.mr, key);
      return val !== undefined ? val : fallback || key;
    },
    [lang]
  );

  // Admin-entered content falls back to Marathi when English is blank.
  const pickLocalized = useCallback(
    (localizedObj, fallback = '') => {
      if (!localizedObj) return fallback;
      if (typeof localizedObj === 'string') return localizedObj;
      if (lang === 'en' && localizedObj.en && localizedObj.en.trim()) {
        return localizedObj.en;
      }
      return localizedObj.mr || localizedObj.en || fallback;
    },
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, toggleLanguage, t, pickLocalized }),
    [lang, toggleLanguage, t, pickLocalized]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
