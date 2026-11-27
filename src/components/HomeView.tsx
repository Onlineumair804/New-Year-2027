import React, { useState, useEffect } from 'react';
import { Localization, WishParams } from '../types';
import { ANIMATION_IDS, MESSAGES } from '../utils/constants';
import { Picker } from './Picker';
import { WishCanvas } from './WishCanvas';
import { AdBanner } from './AdBanner';

interface HomeViewProps {
  t: Localization;
  lang: string;
  onLanguageChange: (newLang: string) => void;
  onGo: (params: WishParams) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ t, lang, onLanguageChange, onGo }) => {
  const [name, setName] = useState<string>(localStorage.getItem('wx_name') || '');
  const [animIndex, setAnimIndex] = useState<number>(0);
  const [msgIndex, setMsgIndex] = useState<number>(0);
  const [error, setError] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number }>({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = new Date(2027, 0, 1, 0, 0, 0).getTime() - new Date().getTime();
      if (diff <= 0) {
        setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }
      const s = Math.floor(diff / 1000);
      setTimeLeft({
        d: Math.floor(s / 86400),
        h: Math.floor((s % 86400) / 3600),
        m: Math.floor((s % 3600) / 60),
        s: s % 60
      });
    };
    calc();
    const interval = setInterval(calc, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = () => {
    const clean = name.trim();
    if (!clean) {
      setError(true);
      return;
    }
    localStorage.setItem('wx_name', clean);
    onGo({ name: clean, animationIndex: animIndex, messageIndex: msgIndex, lang });
  };

  return (
    <div className="min-h-screen bg-[#07051a] text-[#f4efff] pb-24">
      {/* Top Header */}
      <header className="relative z-10 py-3">
        <div className="max-w-[980px] mx-auto px-4 flex items-center justify-between flex-wrap gap-2">
          <a href="#" className="flex items-center gap-2.5 font-extrabold text-[19px] no-underline">
            <span className="w-[38px] h-[38px] rounded-xl grid place-items-center text-xl bg-gradient-to-br from-[#ffe38f] to-[#d89a18] shadow-[0_4px_0_#8a5a0a,0_8px_22px_rgba(255,190,60,0.35)]">
              🎆
            </span>
            <span>
              New Year <b className="text-[#ffd76a]">2027</b>
            </span>
          </a>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline font-bold text-xs text-[#1b1030] bg-[#ffd76a] px-3 py-1.5 rounded-full">
              {t.tag}
            </span>
            <select
              value={lang}
              onChange={(e) => onLanguageChange(e.target.value)}
              aria-label="Language"
              className="font-bold text-xs text-white bg-white/10 border border-[#ffd76a]/35 rounded-full px-3 py-1.5 outline-none cursor-pointer"
            >
              <option value="en" className="text-black">🌐 English</option>
              <option value="ur" className="text-black">🌐 اردو</option>
              <option value="hi" className="text-black">🌐 हिंदी</option>
              <option value="bn" className="text-black">🌐 বাংলা</option>
              <option value="ar" className="text-black">🌐 العربية</option>
              <option value="es" className="text-black">🌐 Español</option>
            </select>
          </div>
        </div>
      </header>

      {/* Ad top */}
      <AdBanner id="wx-ad-top" name="Top Banner" />

      <main className="max-w-[980px] mx-auto px-4">
        {/* First Box: Create Form */}
        <div className="bg-gradient-to-b from-[rgba(32,22,82,0.92)] to-[rgba(18,12,48,0.94)] border border-[rgba(255,215,120,0.22)] rounded-[22px] p-5 sm:p-7 my-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
          <h1 className="font-extrabold text-[clamp(24px,6.4vw,32px)] text-center">{t.make}</h1>
          <p className="text-[#b9b0dd] text-center text-sm mt-1 mb-5">{t.sub}</p>

          <div className="flex items-center gap-2.5 font-bold text-base mt-5 mb-2.5">
            <span className="w-7 h-7 rounded-full grid place-items-center text-sm text-[#2a1600] bg-gradient-to-b from-[#fff2b0] to-[#ffc93a] shadow-[0_3px_0_#9a6206]">
              1
            </span>
            {t.s1}
          </div>
          <div className="relative">
            <input
              type="text"
              maxLength={24}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(false);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder={t.ph}
              className={`w-full font-bold text-xl px-4 py-4 rounded-2xl border-2 bg-[#05030f]/60 text-white outline-none transition-all ${
                error ? 'border-[#ff8a9b] animate-[wxNo_0.45s]' : 'border-[rgba(255,215,120,0.35)] focus:border-[#ffd76a]'
              }`}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl">✍️</span>
          </div>
          {error && <p className="text-[#ff8a9b] font-bold text-sm mt-2">{t.err}</p>}

          <div className="flex items-center gap-2.5 font-bold text-base mt-6 mb-2.5">
            <span className="w-7 h-7 rounded-full grid place-items-center text-sm text-[#2a1600] bg-gradient-to-b from-[#fff2b0] to-[#ffc93a] shadow-[0_3px_0_#9a6206]">
              2
            </span>
            {t.s2}
          </div>
          <Picker selected={animIndex} onSelect={setAnimIndex} />

          <div className="flex items-center gap-2.5 font-bold text-base mt-6 mb-2.5">
            <span className="w-7 h-7 rounded-full grid place-items-center text-sm text-[#2a1600] bg-gradient-to-b from-[#fff2b0] to-[#ffc93a] shadow-[0_3px_0_#9a6206]">
              3
            </span>
            {t.s3}
          </div>
          <div className="flex flex-wrap gap-2">
            {MESSAGES.map((m, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setMsgIndex(i)}
                dir={m.dir || 'ltr'}
                className={`font-bold text-sm px-4 py-3 rounded-full border-2 transition-all ${
                  msgIndex === i
                    ? 'border-[#ffd76a] bg-[rgba(255,215,120,0.16)] text-[#ffd76a]'
                    : 'border-white/14 bg-white/5 text-[#f4efff]'
                }`}
              >
                {m.lang}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCreate}
            className="w-full mt-7 py-4.5 rounded-[18px] font-black text-xl text-[#2a1600] bg-gradient-to-b from-[#fff2b0] via-[#ffd04a] to-[#e8a21b] shadow-[0_6px_0_#9a6206,0_16px_40px_rgba(255,180,40,0.35)] relative overflow-hidden transition-transform active:translate-y-1"
          >
            <span>{t.go}</span>
          </button>
        </div>

        <AdBanner id="wx-ad-mid" name="Middle Banner" />

        {/* Intro & Countdown */}
        <div className="text-center py-4">
          <h2 className="font-black text-[clamp(28px,7vw,52px)] leading-tight tracking-tight">
            {t.h1.replace('{Y}', '2027')} <span className="block bg-gradient-to-b from-[#fff6cf] via-[#ffd76a] to-[#e0a020] bg-clip-text text-transparent">{t.h1b}</span>
          </h2>
          <p className="text-[#b9b0dd] text-[15px] mt-2 max-w-[620px] mx-auto">{t.sub}</p>

          <div className="my-5">
            <div className="font-bold text-xs uppercase tracking-[1.5px] text-[#ffd76a] mb-2.5">
              ⏳ {t.cd.replace('{Y}', '2027')}
            </div>
            <div className="flex justify-center gap-2.5">
              {[
                { v: timeLeft.d, l: t.units[0] },
                { v: timeLeft.h, l: t.units[1] },
                { v: timeLeft.m, l: t.units[2] },
                { v: timeLeft.s, l: t.units[3] }
              ].map((b, i) => (
                <div key={i} className="min-w-[72px] p-2.5 pb-2 rounded-2xl bg-gradient-to-b from-white/10 to-white/[0.03] border border-[rgba(255,215,120,0.22)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_30px_rgba(0,0,0,0.35)]">
                  <b className="block font-black text-[30px] leading-none font-['Cinzel',serif] bg-gradient-to-b from-[#fff6cf] via-[#ffd76a] to-[#d6961a] bg-clip-text text-transparent">
                    {String(b.v).padStart(i > 0 ? 2 : 1, '0')}
                  </b>
                  <span className="text-[11px] text-[#b9b0dd] uppercase tracking-wider">{b.l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Stage Preview */}
        <div className="my-4 max-w-[560px] mx-auto">
          <WishCanvas
            name={name || 'Your Name'}
            animationIndex={animIndex}
            messageIndex={msgIndex}
            year={2027}
            mode="home"
          />
        </div>

        <AdBanner id="wx-ad-mid2" name="Lower Banner" />

        {/* How It Works */}
        <div className="bg-gradient-to-b from-[rgba(32,22,82,0.92)] to-[rgba(18,12,48,0.94)] border border-[rgba(255,215,120,0.22)] rounded-[22px] p-6 my-6">
          <h2 className="font-extrabold text-2xl text-center mb-5">{t.how}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {t.h.map((step, i) => (
              <div key={i} className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                <i className="text-3xl block mb-1.5">{i === 0 ? '✍️' : i === 1 ? '🎆' : '📲'}</i>
                <b className="block text-base">{i + 1}. {step[0]}</b>
                <span className="text-sm text-[#b9b0dd]">{step[1]}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <AdBanner id="wx-ad-bottom" name="Bottom Banner" />

      <footer className="mt-8 pt-6 pb-28 border-t border-white/[0.07] text-[#b9b0dd] text-[13px] text-center">
        <div className="max-w-[980px] mx-auto px-4">
          <p>© New Year 2027 Wishes · Free wishes with your name</p>
        </div>
      </footer>

      {/* Sticky Bottom CTA Bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 p-3 bg-gradient-to-t from-[#07051a] via-[#07051a]/90 to-transparent">
        <div className="max-w-[560px] mx-auto">
          <button
            type="button"
            onClick={handleCreate}
            className="w-full py-4.5 rounded-[18px] font-black text-xl text-[#2a1600] bg-gradient-to-b from-[#fff2b0] via-[#ffd04a] to-[#e8a21b] shadow-[0_6px_0_#9a6206,0_16px_40px_rgba(255,180,40,0.35)]"
          >
            <span>{t.go}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
