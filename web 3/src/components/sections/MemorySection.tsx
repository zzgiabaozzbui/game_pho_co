'use client';
import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { FOODS_DATA } from '@/content/foods';
import { FoodPixelSprite } from '@/components/pixel/FoodPixelSprite';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { CTA_COPY, GAME_URL, LAYERS, MEMORY_COPY, STORY, TOKENS } from '@/content/story';
import { SourcesPanel } from './SourcesPanel';
// ==========================================
// 13. SECTION E — SỔ TAY KÝ ỨC (MEMORY COLLECTION)
// ==========================================
const MemoryCollectionSection = () => {
  const {
    isNightMode,
    collectedLandmarks,
    collectedFoods,
    collectedTokens,
resetAllProgress,
    completionPct,
  } = useContext(QuestContext);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section id="memories" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText={MEMORY_COPY.badge}
        badgeBg="#F4C95D"
        badgeTextColor="#252B36"
        title={MEMORY_COPY.title}
        subtitle={MEMORY_COPY.subtitle}
        align="left"
        isNightMode={isNightMode}
        rightSlot={
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-4 py-2 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[22px] leading-none uppercase">
              {MEMORY_COPY.progress}: {completionPct}%
            </span>
            <button
              onClick={() => {
                if (confirmReset) {
                  resetAllProgress();
                  setConfirmReset(false);
                  document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 3500);
                }
              }}
              className={`min-h-11 px-4 py-2 rounded-2xl border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase transition-colors ${
                confirmReset
                  ? 'bg-[#C94C3A] text-[#FFF1D0]'
                  : 'bg-[#FFFDF7] text-[#252B36] hover:bg-gray-200'
              }`}
            >
              {confirmReset ? MEMORY_COPY.confirmReset : MEMORY_COPY.reset}
            </button>
          </div>
        }
      />

      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-6 md:p-8">
        <div className="w-full h-6 rounded-full bg-gray-200 border-3 border-[#252B36] overflow-hidden mb-8">
          <div
            className="h-full bg-[#4F8A62] transition-all duration-500"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <h3 className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase mb-4">
          {MEMORY_COPY.tokenTimeline} ({collectedTokens.length}/{TOKENS.length})
        </h3>
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          {TOKENS.map((token) => {
            const layer = LAYERS.find((item) => item.id === token.layer)!;
            const unlocked = collectedTokens.includes(token.id);
            return <li key={token.id} className={`rounded-2xl border-2 border-[#252B36] p-4 ${unlocked ? '' : 'opacity-55'}`}
              style={{ borderTopWidth: 8, borderTopColor: layer.color }}>
              <p className="font-pixel text-xl">{layer.label}</p>
              <h4 className="font-pixel text-2xl">{token.title}</h4>
              <p className="font-pixel text-xl">{unlocked ? MEMORY_COPY.collected : MEMORY_COPY.notCollected}</p>
            </li>;
          })}
        </ol>
        <h3 className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase mb-4">
          {MEMORY_COPY.landmarkCollection} ({collectedLandmarks.length}/{LANDMARKS_DATA.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mb-8">
          {LANDMARKS_DATA.map((lm) => {
            const unlocked = collectedLandmarks.includes(lm.id);
            return (
              <div
                key={lm.id}
                className={`p-3.5 rounded-2xl border-2 border-[#252B36] flex items-center gap-3 min-w-0 ${
                  unlocked ? 'bg-[#FFF1D0]' : 'bg-gray-100 opacity-55 grayscale'
                }`}
              >
                <span
className="w-9 h-9 shrink-0 rounded-lg border-2 border-[#252B36] flex items-center justify-center font-pixel text-[20px] leading-none text-white"
                  style={{ backgroundColor: lm.cardColor }}
                >
                  {unlocked ? '★' : '?'}
                </span>
                <div className="min-w-0 flex-1">
                  <h4
                    className="font-pixel text-[20px] sm:text-[22px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate"
                    title={lm.viName}
                  >
                    {lm.viName}
                  </h4>
                  <div className="font-pixel text-[16px] leading-none opacity-75 truncate mt-0.5">
                    {lm.memoryTitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <h3 className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase mb-4">
          {MEMORY_COPY.foodCollection} ({collectedFoods.length}/{FOODS_DATA.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {FOODS_DATA.map((f) => {
            const unlocked = collectedFoods.includes(f.id);
            return (
              <div
                key={f.id}
                className={`p-3.5 rounded-2xl border-2 border-[#252B36] flex items-center gap-3 min-w-0 ${
                  unlocked ? 'bg-[#FFF1D0]' : 'bg-gray-100 opacity-55 grayscale'
                }`}
              >
                <div className="shrink-0">
                  <FoodPixelSprite id={f.id} size={48} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4
                    className="font-pixel text-[22px] sm:text-[24px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate"
                    title={f.viName}
                  >
                    {f.viName}
                  </h4>
                  <div className="font-pixel text-[17px] leading-none opacity-75 mt-0.5">
                    {unlocked ? MEMORY_COPY.tasted : MEMORY_COPY.notSaved}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-8 font-pixel text-2xl leading-snug">{STORY.s6.closing}</p>

        <div className="mt-6 rounded-3xl bg-[#17213B] text-[#FFF1D0] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-5 sm:p-6">
          <span className="inline-block px-3 py-1 rounded-full border-2 border-[#252B36] bg-[#F4C95D] text-[#252B36] font-pixel text-lg uppercase">
            ★ {CTA_COPY.badge}
          </span>
          <h3 className="mt-3 font-pixel text-3xl sm:text-4xl uppercase">{CTA_COPY.title}</h3>
          <p className="mt-2 font-pixel text-xl opacity-85">{CTA_COPY.free}</p>
          <ul className="mt-3 space-y-1 font-pixel text-xl">
            {CTA_COPY.game.map((item) => <li key={item}>▸ {item}</li>)}
          </ul>
          <p className="mt-3 font-pixel text-xl text-[#F4C95D]">{CTA_COPY.gift}</p>
          <a
            href={GAME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-12 items-center px-6 py-3 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[4px_4px_0px_#FFF1D0] font-pixel text-2xl uppercase hover:bg-[#F4C95D] hover:text-[#252B36]"
          >
            {CTA_COPY.button}
          </a>
        </div>

        <SourcesPanel />
      </div>
    </section>
  );
};


export { MemoryCollectionSection };
