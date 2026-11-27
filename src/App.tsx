import React, { useState, useEffect } from 'react';
import { WishParams } from './types';
import { UI_STRINGS, LANG_MESSAGES } from './utils/constants';
import { HomeView } from './components/HomeView';
import { WishView } from './components/WishView';

export default function App() {
  const [params, setParams] = useState<WishParams>(() => {
    const sp = new URLSearchParams(window.location.search);
    const n = sp.get('n') || '';
    const a = sp.get('a');
    const w = sp.get('w');
    const lang = sp.get('lang') || localStorage.getItem('wx_lang') || 'en';

    return {
      name: n,
      animationIndex: a !== null ? parseInt(a, 10) || 0 : 0,
      messageIndex: w !== null ? parseInt(w, 10) || 0 : (LANG_MESSAGES[lang] ?? 0),
      lang: UI_STRINGS[lang] ? lang : 'en'
    };
  });

  const t = UI_STRINGS[params.lang] || UI_STRINGS.en;

  useEffect(() => {
    if (t.dir) {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [params.lang]);

  const handleLanguageChange = (newLang: string) => {
    localStorage.setItem('wx_lang', newLang);
    const sp = new URLSearchParams(window.location.search);
    sp.set('lang', newLang);
    window.history.replaceState({}, '', `${window.location.pathname}?${sp.toString()}`);
    setParams((prev) => ({
      ...prev,
      lang: newLang,
      messageIndex: LANG_MESSAGES[newLang] ?? prev.messageIndex
    }));
  };

  const handleGo = (newParams: WishParams) => {
    const sp = new URLSearchParams();
    sp.set('n', newParams.name);
    sp.set('a', String(newParams.animationIndex));
    sp.set('w', String(newParams.messageIndex));
    sp.set('lang', newParams.lang);
    window.location.href = `${window.location.pathname}?${sp.toString()}`;
  };

  return (
    <div>
      {params.name ? (
        <WishView t={t} params={params} onGo={handleGo} />
      ) : (
        <HomeView t={t} lang={params.lang} onLanguageChange={handleLanguageChange} onGo={handleGo} />
      )}
    </div>
  );
}
