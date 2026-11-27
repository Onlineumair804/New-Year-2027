import React, { useState } from 'react';
import { Localization, WishParams } from '../types';
import { MESSAGES } from '../utils/constants';
import { WishCanvas } from './WishCanvas';
import { AdBanner } from './AdBanner';
import { Picker } from './Picker';

interface WishViewProps {
  t: Localization;
  params: WishParams;
  onGo: (newParams: WishParams) => void;
}

export const WishView: React.FC<WishViewProps> = ({ t, params, onGo }) => {
  const [copied, setCopied] = useState(false);
  const [creatorName, setCreatorName] = useState(localStorage.getItem('wx_name') || '');
  const [animIdx, setAnimIdx] = useState(0);
  const [msgIdx, setMsgIdx] = useState(params.messageIndex);
  const [error, setError] = useState(false);

  const isCreator = sessionStorage.getItem('wx_made') === `${params.name}|${params.animationIndex}|${params.messageIndex}`;
  const msg = MESSAGES[params.messageIndex] || MESSAGES[0];
  const currentUrl = window.location.href;
  const shareText = msg.share.replace(/\{Y\}/g, '2027').replace(/\{n\}/g, params.name);

  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + '\n' + currentUrl)}`;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
  const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(shareText)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(currentUrl)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator.share({ title: 'Happy New Year 2027', text: shareText, url: currentUrl }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  const handleMakeOwn = () => {
    const clean = creatorName.trim();
    if (!clean) {
      setError(true);
      return;
    }
    localStorage.setItem('wx_name', clean);
    const madeKey = `${clean}|${animIdx}|${msgIdx}`;
    sessionStorage.setItem('wx_made', madeKey);
    onGo({ name: clean, animationIndex: animIdx, messageIndex: msgIdx, lang: params.lang });
  };

  return (
    <div className="min-h-screen bg-[#07051a] text-[#f4efff] pb-32">
      {/* Full screen canvas stage */}
      <div className="relative">
        <WishCanvas
          name={params.name}
          animationIndex={params.animationIndex}
          messageIndex={params.messageIndex}
          year={2027}
          mode="wish"
          isRecipient={!isCreator}
        />
      </div>

      <AdBanner id="wx-ad-mid" name="Mid Wish Banner" />

      <main className="max-w-[760px] mx-auto px-4 mt-6">
        {isCreator ? (
          /* Creator Share Panel */
          <div className="bg-gradient-to-b from-[rgba(32,22,82,0.92)] to-[rgba(18,12,48,0.94)] border border-[rgba(255,215,120,0.22)] rounded-[22px] p-6 text-center shadow-xl">
            <div className="text-4xl mb-2 animate-bounce">🎉</div>
            <h2 className="font-extrabold text-2xl sm:text-3xl">{t.rt}</h2>
            <p className="text-[#b9b0dd] text-sm mt-1 mb-5">
              {t.rs.replace('{n}', params.name)}
            </p>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 w-full py-4 rounded-2xl font-extrabold text-lg text-white bg-gradient-to-b from-[#3cf07f] to-[#1eb954] shadow-[0_6px_0_#0f7a35,0_16px_40px_rgba(37,211,102,0.35)] animate-[wxPulse_1.8s_infinite] no-underline mb-4"
            >
              <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
                <path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 4.8 5-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.9a8 8 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.1 8.1 0 1 1 12 20.1zm4.5-6c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
              </svg>
              <span>{t.wa}</span>
            </a>

            <div className="grid grid-cols-4 gap-2 mb-5">
              <a href={fbUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs font-bold no-underline text-white">
                <span className="text-blue-400 text-lg">📘</span> Facebook
              </a>
              <a href={tgUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs font-bold no-underline text-white">
                <span className="text-sky-400 text-lg">✈️</span> Telegram
              </a>
              <a href={xUrl} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs font-bold no-underline text-white">
                <span className="text-white text-lg">🗲</span> X (Twitter)
              </a>
              <button type="button" onClick={handleNativeShare} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white cursor-pointer">
                <span className="text-[#ffd76a] text-lg">🔗</span> {t.more}
              </button>
            </div>

            <div className="flex gap-2 items-center bg-black/35 border border-white/15 rounded-xl p-2">
              <input type="text" readOnly value={currentUrl} className="flex-1 bg-transparent text-xs text-[#b9b0dd] outline-none px-2 truncate" />
              <button type="button" onClick={handleCopy} className="px-4 py-2 rounded-lg font-extrabold text-xs text-[#2a1600] bg-[#ffd76a] cursor-pointer flex items-center gap-1">
                {copied ? '✅ ' + t.copied : t.copy}
              </button>
            </div>
            <p className="text-xs text-[#b9b0dd] mt-4">{t.tip}</p>
          </div>
        ) : (
          /* Recipient Form to make their own */
          <div className="bg-gradient-to-b from-[rgba(32,22,82,0.92)] to-[rgba(18,12,48,0.94)] border border-[rgba(255,215,120,0.22)] rounded-[22px] p-6 shadow-xl">
            <h2 className="font-extrabold text-2xl text-center mb-1">{t.own}</h2>
            <p className="text-[#b9b0dd] text-center text-sm mb-5">{t.owns}</p>

            <div className="font-bold text-sm mb-2">{t.s1}</div>
            <div className="relative mb-3">
              <input
                type="text"
                maxLength={24}
                value={creatorName}
                onChange={(e) => {
                  setCreatorName(e.target.value);
                  setError(false);
                }}
                placeholder={t.ph}
                className={`w-full font-bold text-lg px-4 py-3.5 rounded-xl border-2 bg-black/60 text-white outline-none ${
                  error ? 'border-red-400' : 'border-[#ffd76a]/35 focus:border-[#ffd76a]'
                }`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2">✍️</span>
            </div>

            <div className="font-bold text-sm mb-2">{t.s2}</div>
            <div className="mb-4">
              <Picker selected={animIdx} onSelect={setAnimIdx} />
            </div>

            <button
              type="button"
              onClick={handleMakeOwn}
              className="w-full py-4 rounded-xl font-extrabold text-lg text-[#2a1600] bg-gradient-to-b from-[#fff2b0] to-[#e8a21b] shadow-[0_5px_0_#9a6206]"
            >
              {t.go}
            </button>
          </div>
        )}
      </main>

      <AdBanner id="wx-ad-bottom" name="Bottom Wish Banner" />

      {/* Floating Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 p-3 bg-[rgba(14,8,40,0.85)] border-t border-white/15 backdrop-blur-md flex gap-2 max-w-[560px] mx-auto rounded-t-[22px]">
        {isCreator ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-extrabold text-base text-white bg-gradient-to-b from-[#3cf07f] to-[#1eb954] shadow-[0_4px_0_#0f7a35] no-underline"
          >
            <span>💬 {t.wa}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
            className="flex-1 py-3.5 rounded-xl font-extrabold text-base text-[#2a1600] bg-gradient-to-b from-[#fff2b0] to-[#e8a21b] shadow-[0_4px_0_#9a6206] cursor-pointer"
          >
            {t.barmake}
          </button>
        )}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp"
          className="w-[52px] h-[52px] rounded-xl flex items-center justify-center text-white bg-[#1eb954] shadow-[0_4px_0_#0f7a35]"
        >
          💬
        </a>
      </div>
    </div>
  );
};
