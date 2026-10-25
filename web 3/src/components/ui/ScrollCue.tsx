'use client';

import { STORY } from '@/content/story';

type ScrollCueProps = {
  targetId?: string;
  label?: string;
  isNightMode?: boolean;
};

export function ScrollCue({
  targetId = 'map',
  label = STORY.s1.instruction,
  isNightMode = false,
}: ScrollCueProps) {
  const handleScroll = () => {
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleScroll}
      aria-label={label}
      className="group min-h-11 px-5 py-2.5 rounded-2xl border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-xl sm:text-2xl leading-none uppercase inline-flex items-center gap-2.5 transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-[#F4C95D] cursor-pointer"
      style={{
        backgroundColor: isNightMode ? '#F4C95D' : '#C94C3A',
        color: isNightMode ? '#252B36' : '#FFF1D0',
      }}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className="inline-block motion-safe:animate-bounce text-2xl leading-none"
      >
        ▼
      </span>
    </button>
  );
}
