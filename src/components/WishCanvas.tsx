import React, { useEffect, useRef, useState } from 'react';
import { ANIMATION_IDS, ANIMATIONS, MESSAGES } from '../utils/constants';
import { Engine } from '../utils/engine';
import { SND } from '../utils/sound';

interface WishCanvasProps {
  name: string;
  animationIndex: number;
  messageIndex: number;
  year?: number;
  mode?: 'home' | 'wish';
  isRecipient?: boolean;
  onReveal?: () => void;
}

export const WishCanvas: React.FC<WishCanvasProps> = ({
  name,
  animationIndex,
  messageIndex,
  year = 2027,
  mode = 'home',
  isRecipient = false,
  onReveal
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nameElRef = useRef<HTMLDivElement>(null);
  const yearElRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<Engine | null>(null);

  const [soundOn, setSoundOn] = useState(SND.on);
  const [gateOpened, setGateOpened] = useState(!isRecipient);
  const [revealed, setRevealed] = useState(false);

  const animId = ANIMATION_IDS[animationIndex] || ANIMATION_IDS[0];
  const animDef = ANIMATIONS[animId] || ANIMATIONS.fireworks;
  const msg = MESSAGES[messageIndex] || MESSAGES[0];
  const displayName = name.trim() || 'Your Name';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const eng = new Engine(canvas, {
      id: animId,
      year,
      sfx: (k: string) => {
        if ((SND as any)[k]) (SND as any)[k]();
      },
      onReveal: () => {
        setRevealed(true);
        if (onReveal) onReveal();
      },
      yearRect: () => {
        const a = canvas.getBoundingClientRect();
        const b = yearElRef.current?.getBoundingClientRect();
        if (!b) return null;
        return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
      },
      nameRect: () => {
        const a = canvas.getBoundingClientRect();
        const b = nameElRef.current?.getBoundingClientRect();
        if (!b) return null;
        return { x: Math.max(8, a.width * 0.04), y: b.top - a.top, w: a.width - Math.max(16, a.width * 0.08), h: b.height };
      },
      nameText: () => displayName
    });

    engRef.current = eng;

    if (gateOpened) {
      eng.start();
    }

    const handleResize = () => {
      eng.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      eng.stop();
      window.removeEventListener('resize', handleResize);
    };
  }, [animId, year, gateOpened]);

  useEffect(() => {
    if (engRef.current) {
      engRef.current.set(animId);
      if (gateOpened) engRef.current.start();
    }
  }, [animId]);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!engRef.current || !canvasRef.current) return;
    const r = canvasRef.current.getBoundingClientRect();
    engRef.current.ptr = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const handlePointerLeave = () => {
    if (engRef.current) engRef.current.ptr = null;
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !soundOn;
    SND.set(next);
    setSoundOn(next);
  };

  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (engRef.current) {
      engRef.current.set(animId);
    }
  };

  const openGift = () => {
    setGateOpened(true);
    SND.set(true);
    setSoundOn(true);
    if (navigator.vibrate) navigator.vibrate(40);
    if (engRef.current) engRef.current.start();
  };

  const nameLen = displayName.length;
  const nameFactor = nameLen <= 8 ? 1 : nameLen <= 12 ? 0.8 : nameLen <= 16 ? 0.64 : 0.52;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative overflow-hidden isolate bg-[#05030f] select-none touch-manipulation ${
        mode === 'home'
          ? 'h-[min(76vh,640px)] min-h-[470px] rounded-[26px] border border-[rgba(255,215,120,0.22)] shadow-[0_0_0_6px_rgba(255,215,120,0.06),0_30px_80px_rgba(0,0,0,0.6),0_0_60px_rgba(140,90,255,0.25)]'
          : 'h-screen h-[100svh] min-h-[520px]'
      } th-${animDef.theme} ${animDef.ownYear ? 'own-year' : ''} ${
        animDef.ownName ? 'own-name' : ''
      } ${animDef.textTop ? 'text-top' : ''}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block z-0" />

      {/* Gift Box Opening Gate for Recipient */}
      {isRecipient && !gateOpened && (
        <div
          onClick={openGift}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 p-6 text-center cursor-pointer bg-[radial-gradient(circle_at_50%_42%,#3b1a6e_0%,#14092e_55%,#05020f_100%)] transition-all duration-700"
        >
          <div className="w-[min(46vw,200px)] aspect-square relative animate-[wxShake_1.6s_ease-in-out_infinite] filter drop-shadow-[0_18px_30px_rgba(0,0,0,0.6)]">
            <svg viewBox="0 0 120 120" className="w-full h-full">
              <defs>
                <linearGradient id="g1" x1="0" x2="1">
                  <stop offset="0" stopColor="#ff4d66" />
                  <stop offset="1" stopColor="#b3122a" />
                </linearGradient>
                <linearGradient id="g2" x1="0" x2="1">
                  <stop offset="0" stopColor="#d99a1e" />
                  <stop offset=".5" stopColor="#fff0a8" />
                  <stop offset="1" stopColor="#c98a14" />
                </linearGradient>
              </defs>
              <rect x="18" y="52" width="84" height="58" rx="6" fill="url(#g1)" />
              <rect x="12" y="36" width="96" height="20" rx="5" fill="#ff5d73" />
              <rect x="52" y="36" width="16" height="74" fill="url(#g2)" />
              <path d="M60 36c-6-14-26-22-30-12-4 9 14 12 30 12zm0 0c6-14 26-22 30-12 4 9-14 12-30 12z" fill="#ffd76a" stroke="#b8780f" strokeWidth="2.5" />
              <circle cx="60" cy="35" r="6" fill="#f5b52e" />
            </svg>
          </div>
          <div className="relative font-bold text-[clamp(18px,5vw,26px)] leading-snug max-w-[520px]">
            <b className="block text-[1.5em] bg-gradient-to-b from-[#fff6cf] via-[#ffd76a] to-[#e0a020] bg-clip-text text-transparent drop-shadow-[0_2px_0_#7a4a0a]">
              {displayName}
            </b>
            {msg.gate}
          </div>
          <button className="relative font-extrabold text-lg px-8 py-4 rounded-full text-[#2a1600] bg-gradient-to-b from-[#fff2b0] via-[#ffd04a] to-[#e8a21b] shadow-[0_6px_0_#9a6206,0_14px_34px_rgba(255,180,40,0.45)] animate-[wxPulse_1.6s_infinite]">
            <span>{msg.open} ✨</span>
          </button>
        </div>
      )}

      {/* Overlay Text & Wishes */}
      <div
        dir={msg.dir || 'ltr'}
        className={`absolute inset-0 z-20 flex flex-col items-center justify-center text-center p-[60px_18px_90px] pointer-events-none ${
          revealed ? 'in' : ''
        } ${animDef.textTop ? 'justify-start pt-[9%]' : ''}`}
      >
        <div
          ref={nameElRef}
          className="wx-name font-black text-[calc(clamp(40px,11vw,92px)*var(--nf,1))] leading-[1.08] tracking-[0.3px] max-w-full break-words text-transparent isolate relative"
          style={{ '--nf': nameFactor } as any}
          data-t={displayName}
        >
          {displayName}
        </div>
        <div className="wx-wish font-semibold text-[clamp(15px,4vw,22px)] leading-snug text-white tracking-[0.4px] mt-1.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
          {msg.wish}
        </div>
        <div
          ref={yearElRef}
          className="wx-hny font-normal text-[clamp(44px,12.5vw,96px)] leading-[1.05] font-['Great_Vibes',cursive] text-white mt-0.5 drop-shadow-[0_0_10px_rgba(255,220,140,0.9)]"
          data-t={msg.hny}
        >
          {msg.hny}
        </div>
        <div
          className="wx-year font-black text-[clamp(78px,24vw,190px)] leading-none font-['Cinzel',serif] tracking-[2px] mt-0.5 px-1 text-transparent isolate relative"
          data-t={year}
        >
          {year}
        </div>
        <p className="wx-msg max-w-[520px] mt-3 text-[clamp(14px,3.6vw,18px)] leading-[1.55] text-white font-semibold drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] bg-[rgba(10,6,30,0.35)] border border-white/12 px-4 py-2.5 rounded-2xl backdrop-blur-md">
          {msg.text.replace(/\{Y\}/g, String(year))}
        </p>
      </div>

      {/* Top Toolbar */}
      <div className="absolute top-3 right-3 z-30 flex gap-2">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? 'Sound on' : 'Sound off'}
          className={`w-[42px] h-[42px] rounded-full grid place-items-center bg-[rgba(10,6,30,0.55)] border backdrop-blur-md text-white transition-transform active:scale-90 ${
            soundOn ? 'text-[#ffd76a] border-[rgba(255,215,120,0.6)]' : 'border-white/20'
          }`}
        >
          {soundOn ? (
            <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="currentColor">
              <path d="M4 9h4l5-4v14l-5-4H4zm12.5-1.8a6.5 6.5 0 0 1 0 9.6l-1.4-1.4a4.5 4.5 0 0 0 0-6.8zM19.3 4.4a10.5 10.5 0 0 1 0 15.2l-1.4-1.4a8.5 8.5 0 0 0 0-12.4z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="currentColor">
              <path d="M4 9h4l5-4v14l-5-4H4zm11.6.4 1.4-1.4 2 2 2-2 1.4 1.4-2 2 2 2-1.4 1.4-2-2-2 2-1.4-1.4 2-2z" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={handleReplay}
          aria-label="Replay animation"
          className="w-[42px] h-[42px] rounded-full grid place-items-center bg-[rgba(10,6,30,0.55)] border border-white/20 backdrop-blur-md text-white transition-transform active:scale-90"
        >
          <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="currentColor">
            <path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" />
          </svg>
        </button>
      </div>

      {mode === 'home' && (
        <div className="absolute top-3.5 left-3.5 z-30 font-extrabold text-[11px] tracking-[1.2px] px-3 py-2 rounded-full bg-[rgba(10,6,30,0.6)] border border-white/20 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#ff3d71] shadow-[0_0_10px_#ff3d71] animate-[wxBlink_1.2s_infinite]" />
          LIVE PREVIEW
        </div>
      )}
    </div>
  );
};
