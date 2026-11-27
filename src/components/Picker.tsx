import React, { useEffect, useRef } from 'react';
import { ANIMATION_IDS, ANIMATIONS } from '../utils/constants';
import { Engine } from '../utils/engine';

interface PickerProps {
  selected: number;
  onSelect: (index: number) => void;
}

export const Picker: React.FC<PickerProps> = ({ selected, onSelect }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {ANIMATION_IDS.map((id, index) => {
        const anim = ANIMATIONS[id];
        const isSelected = selected === index;
        return (
          <AnimCard
            key={id}
            id={id}
            anim={anim}
            isSelected={isSelected}
            onClick={() => onSelect(index)}
          />
        );
      })}
    </div>
  );
};

interface AnimCardProps {
  id: string;
  anim: any;
  isSelected: boolean;
  onClick: () => void;
}

const AnimCard: React.FC<AnimCardProps> = ({ id, anim, isSelected, onClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engRef = useRef<Engine | null>(null);
  const cardRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card) return;

    let eng: Engine | null = null;
    let observer: IntersectionObserver | null = null;

    const start = () => {
      if (!eng) {
        eng = new Engine(canvas, { id, small: true, year: 2027 });
        engRef.current = eng;
      }
      eng.start();
    };

    const stop = () => {
      if (eng) eng.stop();
    };

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) start();
          else stop();
        });
      },
      { rootMargin: '80px' }
    );
    observer.observe(card);

    return () => {
      if (observer && card) observer.unobserve(card);
      if (eng) eng.stop();
    };
  }, [id]);

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onClick}
      className={`relative aspect-square rounded-2xl overflow-hidden bg-[#0b0720] border-2 transition-all text-left group ${
        isSelected
          ? 'border-[#ffd76a] shadow-[0_0_0_3px_rgba(255,215,120,0.25),0_10px_30px_rgba(255,190,60,0.25)] -translate-y-1'
          : 'border-white/10 hover:border-white/30'
      }`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
      <span className="absolute left-0 right-0 top-[38%] text-center font-black text-2xl sm:text-3xl font-['Cinzel',serif] bg-gradient-to-b from-[#fff6cf] via-[#ffd76a] to-[#d6961a] bg-clip-text text-transparent drop-shadow-[0_2px_0_#6e4208]">
        2027
      </span>
      <div className="absolute inset-x-0 bottom-0 p-2.5 pt-6 bg-gradient-to-t from-black/90 to-transparent flex items-center gap-1.5 text-xs font-bold font-['Poppins',sans-serif]">
        <span className="text-base">{anim.icon}</span>
        <span className="truncate">{anim.name}</span>
      </div>
      <div
        className={`absolute top-2 right-2 w-6 h-6 rounded-full bg-[#ffd76a] text-[#2a1600] flex items-center justify-center font-bold text-xs transition-transform duration-300 ${
          isSelected ? 'scale-100' : 'scale-0'
        }`}
      >
        ✓
      </div>
    </button>
  );
};
