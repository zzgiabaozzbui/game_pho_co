'use client';
import { useContext, useEffect, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BackpackerAndCatSprite } from '@/components/pixel/BackpackerAndCatSprite';
import { GAME_COPY, LAYERS, TOKENS } from '@/content/story';
// ==========================================
// 12. SECTION D — 2D STREET EXPLORATION GAME
// ==========================================
const StreetGameSection = () => {
  const { isNightMode, collectedTokens, unlockToken } = useContext(QuestContext);
  const [playerX, setPlayerX] = useState(14);
  const [activePrompt, setActivePrompt] = useState(null);

  const stops = TOKENS;

  const movePlayer = (delta) => {
    setPlayerX((prev) => {
const next = Math.max(5, Math.min(92, prev + delta));
      const nearby = stops.find((s) => Math.abs(s.x - next) < 8);
      setActivePrompt(nearby || null);
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') movePlayer(-4);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') movePlayer(4);
      if ((e.key === ' ' || e.key === 'Enter') && activePrompt) {
        e.preventDefault();
        unlockToken(activePrompt.id, activePrompt.title);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <section id="game" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText={GAME_COPY.badge}
        badgeBg="#75C9C3"
        badgeTextColor="#252B36"
        title={GAME_COPY.title}
        subtitle={GAME_COPY.subtitle}
        align="left"
        isNightMode={isNightMode}
        rightSlot={
          <div className="px-5 py-2.5 rounded-2xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none uppercase">
            {GAME_COPY.count}: {collectedTokens.length} / {TOKENS.length}
          </div>
        }
      />

      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-6">
        <div className="relative h-64 rounded-2xl bg-[#17213B] border-4 border-[#252B36] overflow-hidden">
          <div className="absolute bottom-12 inset-x-0 flex items-end justify-around opacity-85 pointer-events-none">
            <div className="w-24 h-36 bg-[#C94C3A] border-2 border-[#252B36]" />
            <div className="w-28 h-44 bg-[#E5A93C] border-2 border-[#252B36]" />
            <div className="w-24 h-32 bg-[#4F8A62] border-2 border-[#252B36]" />
            <div className="w-32 h-40 bg-[#5B63B7] border-2 border-[#252B36]" />
            <div className="w-28 h-36 bg-[#D96B43] border-2 border-[#252B36]" />
          </div>

          {stops.map((st) => {
            const unlocked = collectedTokens.includes(st.id);
            return (
              <div
                key={st.id}
                style={{ left: `${st.x}%` }}
                className="absolute bottom-14 -translate-x-1/2 flex flex-col items-center"
              >
                <div
                  className={`px-1 md:px-3 py-1 rounded-xl border-2 border-[#252B36] font-pixel text-[16px] md:text-[18px] leading-none uppercase mb-1 whitespace-nowrap ${
                    unlocked ? 'bg-[#4F8A62] text-white' : 'bg-[#F4C95D] text-[#252B36] animate-bounce'
                  }`}
                >
                  <span className="md:hidden">{unlocked ? '✓' : '★'} {st.shortLabel}</span>
                  <span className="hidden md:inline">{unlocked ? `✓ ${st.title}` : `★ ${st.title}`}</span>
                </div>
<div className="w-5 h-5 rounded-full border-2 border-[#252B36]" style={{ backgroundColor: LAYERS.find((layer) => layer.id === st.layer)?.color }} />
              </div>
            );
          })}

          <div
            style={{ left: `${playerX}%` }}
            className="absolute bottom-11 -translate-x-1/2 transition-all duration-100"
          >
            <BackpackerAndCatSprite size={48} />
          </div>

          <div className="absolute bottom-0 inset-x-0 h-12 bg-[#475569] border-t-4 border-[#252B36] flex items-center justify-around">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="w-8 h-1 bg-[#F4C95D]" />
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => movePlayer(-6)}
              className="min-h-11 px-6 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase active:translate-y-0.5"
            >
              ◄ {GAME_COPY.left}
            </button>
            <button
              onClick={() => movePlayer(6)}
              className="min-h-11 px-6 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase active:translate-y-0.5"
            >
              {GAME_COPY.right} ►
            </button>
          </div>

          {activePrompt ? (
            <div className="flex-1 flex flex-wrap items-center justify-between gap-3 bg-[#FFF1D0] p-3.5 rounded-2xl border-2 border-[#252B36]">
              <div>
                <h3 className="font-pixel text-[24px] sm:text-[28px] leading-[1.15] font-normal uppercase text-[#C94C3A]">
                  {activePrompt.title}
                </h3>
                <div className="font-pixel text-[19px] leading-snug">{activePrompt.fact}</div>
              </div>
              <button
                onClick={() => unlockToken(activePrompt.id, activePrompt.title)}
                className="min-h-11 px-5 py-2.5 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[20px] leading-none font-normal uppercase"
              >
                {collectedTokens.includes(activePrompt.id)
                  ? GAME_COPY.collected
                  : GAME_COPY.collect}
              </button>
            </div>
          ) : (
            <div className="font-pixel text-[20px] opacity-80">
              {GAME_COPY.moveHint}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};


export { StreetGameSection };
