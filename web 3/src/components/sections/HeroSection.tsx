'use client';

import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { LAYERS, STORY } from '@/content/story';
import {
  PixelCotCoHaNoi,
  PixelLangBac,
  PixelThapRua,
  PixelNhaThoLon,
  PixelTrangTienPlaza,
} from '@/components/pixel/LandmarkSprites';
import { BackpackerAndCatSprite } from '@/components/pixel/BackpackerAndCatSprite';
import { AudioToggle } from '@/components/ui/AudioToggle';
import { ScrollCue } from '@/components/ui/ScrollCue';

const HeroSection = ({
  onSelectLandmark,
}: {
  onSelectLandmark: (landmark: (typeof LANDMARKS_DATA)[number]) => void;
}) => {
  const { isNightMode, toggleLandmark } = useContext(QuestContext);
  const [dialogueIdx, setDialogueIdx] = useState(0);

  const dialogues = STORY.s1.dialogues;

  const heroLandmarks = [
    {
      id: 'cot_co',
      name: 'Hoàng Thành',
      shortLabel: 'Hoàng Thành',
      widthClass: 'w-[18%] max-w-[185px]',
      Component: PixelCotCoHaNoi,
    },
    {
      id: 'lang_bac',
      name: 'Lăng Chủ Tịch Hồ Chí Minh',
      shortLabel: 'Lăng Bác',
      widthClass: 'w-[22%] max-w-[240px]',
      Component: PixelLangBac,
    },
    {
      id: 'hoan_kiem',
      name: 'Hồ Gươm',
      shortLabel: 'Hồ Gươm',
      widthClass: 'w-[24%] max-w-[260px] z-20',
      Component: PixelThapRua,
    },
    {
      id: 'nha_tho_lon',
      name: 'Nhà Thờ Lớn Hà Nội',
      shortLabel: 'Nhà Thờ',
      widthClass: 'w-[19%] max-w-[215px]',
      Component: PixelNhaThoLon,
    },
    {
      id: 'trang_tien',
      name: 'Tràng Tiền Plaza',
      shortLabel: 'Tràng Tiền',
      widthClass: 'w-[19%] max-w-[215px]',
      Component: PixelTrangTienPlaza,
    },
  ];

  const handleHeroBuildingClick = (id: string) => {
    const found = LANDMARKS_DATA.find((l) => l.id === id);
    if (found) {
      toggleLandmark(found.id, found.viName);
      onSelectLandmark(found);
    }
  };

  const nextDialogue = () => {
    setDialogueIdx((prev) => (prev + 1) % dialogues.length);
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen pt-28 sm:pt-32 flex flex-col justify-between overflow-hidden transition-colors duration-700 select-none"
      style={{
        background: isNightMode
          ? 'linear-gradient(180deg, #12192E 0%, #212946 58%, #2E3856 100%)'
          : 'linear-gradient(180deg, #FCE3A6 0%, #F7C97E 38%, #E5D6BE 78%, #D5D0C5 100%)',
      }}
    >
      {/* Morning Sun Rising & Morning Mist Clearing Intro */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @keyframes heroSunRise {
                0% {
                  transform: translateY(44px) scale(0.92);
                  opacity: 0.45;
                }
                100% {
                  transform: translateY(0px) scale(1);
                  opacity: 1;
                }
              }
              @keyframes heroMistClearLeft {
                0% {
                  transform: translateX(0px);
                  opacity: 0.78;
                }
                100% {
                  transform: translateX(-48px);
                  opacity: 0.18;
                }
              }
              @keyframes heroMistClearRight {
                0% {
                  transform: translateX(0px);
                  opacity: 0.72;
                }
                100% {
                  transform: translateX(48px);
                  opacity: 0.15;
                }
              }
              @media (prefers-reduced-motion: no-preference) {
                .hero-sun-rise {
                  animation: heroSunRise 2.4s cubic-bezier(0.22, 1, 0.36, 1) forwards;
                }
                .hero-mist-left {
                  animation: heroMistClearLeft 3.6s ease-out forwards;
                }
                .hero-mist-right {
                  animation: heroMistClearRight 3.8s ease-out forwards;
                }
              }
            `,
          }}
        />

        {/* Twinkles (hidden on compact mobile screens so they never overlap H1) */}
        {[
          { top: '18%', left: '6%' },
          { top: '26%', left: '16%' },
          { top: '28%', left: '84%' },
          { top: '18%', left: '92%' },
        ].map((pos, idx) => (
          <div
            key={idx}
            aria-hidden="true"
            className="hidden sm:block absolute font-pixel text-2xl opacity-75"
            style={{
              top: pos.top,
              left: pos.left,
              color: isNightMode ? '#F4C95D' : '#8C6239',
            }}
          >
            +
          </div>
        ))}

        {/* Rising Golden Pixel Sun / Moon */}
        <div className="hero-sun-rise absolute top-28 sm:top-24 right-[6%] sm:right-[11%]">
          <svg
            viewBox="0 0 48 48"
            width="104"
            height="104"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect x="14" y="6" width="20" height="4" fill="#F4C95D" />
            <rect x="10" y="10" width="28" height="6" fill="#F4C95D" />
            <rect x="8" y="16" width="32" height="16" fill="#F4C95D" />
            <rect x="10" y="32" width="28" height="6" fill="#E5A93C" />
            <rect x="14" y="38" width="20" height="4" fill="#C94C3A" />
            <rect x="16" y="14" width="6" height="4" fill="#FFF1D0" />
            <rect x="26" y="22" width="8" height="6" fill="#E5A93C" />
            <rect x="2" y="28" width="26" height="6" fill={isNightMode ? '#17213B' : '#FFF1D0'} opacity="0.85" />
          </svg>
        </div>

        {/* Clearing Morning Mist Bands over Hoan Kiem Lake */}
        {!isNightMode && (
          <>
            <div
              aria-hidden="true"
              className="hero-mist-left absolute top-[44%] left-[4%] w-64 sm:w-96 h-10 rounded-full bg-[#FFFDF7]/70 border-2 border-[#252B36]/20"
            />
            <div
              aria-hidden="true"
              className="hero-mist-right absolute top-[54%] right-[4%] w-72 sm:w-[420px] h-12 rounded-full bg-[#FFFDF7]/65 border-2 border-[#252B36]/20"
            />
          </>
        )}
      </div>

      {/* HERO CENTER STORYTELLING BLOCK */}
      <div className="relative z-30 max-w-4xl mx-auto px-3 sm:px-4 pt-3 sm:pt-6 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 mb-3 px-4 py-1.5 rounded-full bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[17px] sm:text-[20px] leading-none tracking-[0.04em] uppercase">
          <span>{STORY.s1.badge}</span>
        </div>

        <h1
          className="font-pixel text-[36px] sm:text-[54px] md:text-[68px] leading-[1.05] tracking-[0.03em] font-normal uppercase mb-3"
          style={{
            color: '#FFF1D0',
            textShadow:
              '4px 4px 0px #252B36, -2px -2px 0px #252B36, 2px -2px 0px #252B36, -2px 2px 0px #252B36, 0px 6px 0px #C94C3A',
          }}
        >
          {STORY.s1.headline}
        </h1>

        {/* Open Question Banner */}
        <p
          className="font-pixel text-[22px] sm:text-[30px] leading-[1.2] font-normal max-w-2xl mx-auto mb-4 px-5 py-2.5 rounded-2xl border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36]"
          style={{
            backgroundColor: isNightMode ? '#17213B' : '#FFF1D0',
            color: isNightMode ? '#F4C95D' : '#252B36',
          }}
        >
          “{STORY.s1.lead}”
        </p>

        {/* 3 Layers Preview Chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-5">
          {LAYERS.map((layer) => (
            <span
              key={layer.id}
              className="px-3 py-1 rounded-full border-2 border-[#252B36] font-pixel text-base sm:text-lg leading-none text-[#252B36] shadow-[2px_2px_0px_#252B36]"
              style={{ backgroundColor: layer.color }}
            >
              {layer.label}
            </span>
          ))}
        </div>

        {/* Interactive Narrator Card: Backpacker & Cat */}
        <div className="w-full max-w-2xl mb-5 rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-3.5 sm:p-4 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-left">
          <button
            type="button"
            onClick={nextDialogue}
            aria-label="Trò chuyện cùng Phượt thủ và Mèo dẫn chuyện"
            className="min-h-14 min-w-28 shrink-0 px-3.5 py-2 rounded-2xl bg-[#FFF1D0] border-2 border-[#252B36] hover:bg-[#F4C95D] transition-colors flex items-center justify-center cursor-pointer"
          >
            <BackpackerAndCatSprite size={56} />
          </button>

          <div className="flex-1 min-w-0 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 mb-1">
              <span className="font-pixel text-base sm:text-lg uppercase px-2.5 py-0.5 rounded-md bg-[#F4C95D] border border-[#252B36] font-bold">
                🐾 Mèo & Phượt Thủ dẫn đường ({dialogueIdx + 1}/{dialogues.length})
              </span>
              <button
                type="button"
                onClick={nextDialogue}
                className="min-h-11 px-3 py-1 rounded-xl bg-[#252B36] text-[#FFF1D0] hover:bg-[#C94C3A] font-pixel text-base sm:text-lg uppercase transition-colors cursor-pointer"
              >
                CHẠM MÈO NGHE TIẾP ►
              </button>
            </div>
            <p className="font-pixel text-xl sm:text-2xl leading-snug text-[#252B36]">
              “{dialogues[dialogueIdx]}”
            </p>
          </div>
        </div>

        {/* Actions: ScrollCue + AudioToggle */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 mb-2">
          <ScrollCue targetId="map" label={STORY.s1.instruction} isNightMode={isNightMode} />
          <AudioToggle assetId="AUD_S1_01" isNightMode={isNightMode} />
        </div>
      </div>

      {/* HERO SKYLINE: 5 PIXEL LANDMARKS SIDE-BY-SIDE (Responsive, no horizontal overflow at 360px) */}
      <div className="relative z-20 w-full mt-auto pt-4">
        <div className="max-w-7xl mx-auto px-1 sm:px-2 flex items-end justify-center gap-0">
          {heroLandmarks.map((item) => {
            const BuildingSvg = item.Component;
            const interactive = item.id === 'cot_co' || item.id === 'hoan_kiem';
            const className = `${item.widthClass} -mx-0.5 sm:-mx-1 relative group cursor-pointer transition-transform duration-200 hover:-translate-y-1.5 focus-visible:outline-4 focus-visible:outline-[#F4C95D] bg-transparent border-0 p-0 flex flex-col items-center`;
            const image = <div className="w-full"><BuildingSvg isNightMode={isNightMode} /></div>;
            return interactive ? (
              <button
                key={item.id}
                type="button"
                onClick={() => handleHeroBuildingClick(item.id)}
                aria-label={`Khám phá ${item.name}`}
                className={className}
              >
                <span className="mb-1 px-1.5 sm:px-2.5 py-0.5 rounded-lg bg-[#FFF1D0]/95 text-[#252B36] border border-[#252B36] shadow-[2px_2px_0px_#252B36] font-pixel text-[12px] sm:text-[16px] leading-none uppercase whitespace-nowrap group-hover:bg-[#F4C95D] transition-colors">
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">🔍 {item.name}</span>
                </span>
                {image}
              </button>
            ) : (
              <div key={item.id} aria-hidden="true" className={`${item.widthClass} -mx-0.5 sm:-mx-1 relative bg-transparent border-0 p-0 flex flex-col items-center`}>
                {image}
              </div>
            );
          })}
        </div>

        {/* Walking Backpacker & Cat (restored from web 2); tap to hear the next line */}
        <div className="absolute bottom-6 left-0 w-full h-32 overflow-hidden pointer-events-none z-30">
          <div className="hero-walker-track absolute bottom-0 inline-flex flex-col items-center">
            <button
              type="button"
              onClick={nextDialogue}
              aria-label="Trò chuyện cùng Phượt thủ và Mèo dẫn chuyện"
              className="pointer-events-auto flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer"
            >
              <span className="mb-1 max-w-[220px] px-3 py-1 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-base md:text-lg leading-tight text-center hover:bg-[#F4C95D]">
                {dialogues[dialogueIdx]}
              </span>
              <BackpackerAndCatSprite size={54} />
            </button>
          </div>
        </div>

        {/* Grass Strip */}
        <div className="relative w-full h-12 bg-[#4F8A62] border-t-4 border-[#252B36] overflow-hidden flex items-center">
          <div className="w-full flex justify-around opacity-50 pointer-events-none">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="w-3 sm:w-4 h-1.5 bg-[#FFF1D0]" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export { HeroSection };
