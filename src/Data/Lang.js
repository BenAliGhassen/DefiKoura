import React, { createContext, useContext, useLayoutEffect, useState } from 'react';
import { TEXTS } from './Texts';

const LangContext = createContext({ lang: 'fr', t: TEXTS.fr, setLang: () => {} });

// const { lang, t, setLang } = useLang();   t.play -> "Jouer" or "العب"
export const useLang = () => useContext(LangContext);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => (localStorage.getItem('lang') === 'ar' ? 'ar' : 'fr'));
  const t = TEXTS[lang];

  useLayoutEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
  }, [lang, t]);

  return <LangContext.Provider value={{ lang, t, setLang }}>{children}</LangContext.Provider>;
}
