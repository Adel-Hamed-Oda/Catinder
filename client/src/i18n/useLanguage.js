import { createContext, useContext } from 'react';
import catLocale from './locales/cat.json';
import enLocale from './locales/en.json';
import globalLocale from './locales/global.json';

export const STORAGE_KEY = 'catinder_lang';

export const LANGUAGES = [
  { code: 'en', labelKey: 'lang.en' },
  { code: 'cat', labelKey: 'lang.cat' },
];

const LOCALES = {
  en: enLocale,
  cat: catLocale,
};

function getByPath(obj, path) {
  if (!obj || typeof path !== 'string') return undefined;
  return path.split('.').reduce((acc, part) => {
    if (acc !== null && typeof acc === 'object' && part in acc) {
      return acc[part];
    }
    return undefined;
  }, obj);
}

function interpolate(template, params) {
  if (!params || typeof template !== 'string') return template;
  return template.replace(/\{(\w+)\}/g, (_, token) =>
    params[token] !== undefined ? String(params[token]) : `{${token}}`
  );
}

// Resolves from the active locale JSON first; global.json holds all base defaults
export function translateForLang(langCode, key, params) {
  const activeLocale = LOCALES[langCode];
  const raw = getByPath(activeLocale, key) ?? getByPath(globalLocale, key);
  if (typeof raw !== 'string') return key;
  return interpolate(raw, params);
}

export function getSavedLanguage() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved && saved in LOCALES ? saved : 'en';
}

export function translateCurrent(key, params) {
  return translateForLang(getSavedLanguage(), key, params);
}

export const LanguageContext = createContext(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside a LanguageProvider');
  }
  return context;
}
