import { useCallback, useEffect, useState } from 'react';
import {
  LANGUAGES,
  LanguageContext,
  STORAGE_KEY,
  getSavedLanguage,
  translateForLang,
} from './useLanguage';

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => getSavedLanguage());

  const setLang = useCallback((nextLang) => {
    localStorage.setItem(STORAGE_KEY, nextLang);
    setLangState(nextLang);
  }, []);

  const t = useCallback(
    (key, params) => translateForLang(lang, key, params),
    [lang]
  );

  useEffect(() => {
    document.documentElement.lang = lang === 'cat' ? 'x-cat' : lang;
    document.title = translateForLang(lang, 'app.documentTitle');
  }, [lang]);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t,
        languages: LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
