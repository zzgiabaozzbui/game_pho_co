'use client';

import { GAME_URL, HERO, PALETTE, SITE } from '@/content/tour';
import { PixelCotCoHaNoi, PixelThapRua } from '@/components/pixel/LandmarkSprites';
import { BackpackerAndCatSprite } from '@/components/pixel/BackpackerAndCatSprite';
import { SECTION_MEDIA } from '@/content/media';
import { AudioButton } from '@/components/ui/AudioButton';

// S1 — Hero: mở đầu hành trình (tài liệu 23GT2, mục 1B).
export function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen pt-28 sm:pt-32 flex flex-col justify-between overflow-hidden"
      style={{ background: `linear-gradient(180deg, ${PALETTE.paper} 0%, #F6E7C1 60%, #EBD9AE 100%)` }}
    >
      {/* Dashed route + numbered markers drift in behind the copy (Concept S1: "đường hành trình xuất hiện tinh tế"). */}
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline
          points="4,82 18,64 34,70 50,48 66,56 82,34 96,22"
          fill="none"
          stroke={PALETTE.red}
          strokeWidth="0.5"
          strokeDasharray="1.6 1.2"
          vectorEffect="non-scaling-stroke"
          opacity="0.45"
          className="hero-route"
        />
      </svg>

      <div className="relative z-30 max-w-4xl mx-auto px-4 pt-3 sm:pt-6 text-center flex flex-col items-center">
        <div
          className="inline-flex items-center gap-2 mb-3 px-4 py-1.5 rounded-full border-3 shadow-[3px_3px_0px_#273746] font-pixel text-[17px] sm:text-[20px] leading-none tracking-[0.04em] uppercase"
          style={{ backgroundColor: PALETTE.gold, color: PALETTE.moss, borderColor: PALETTE.moss }}
        >
          ✦ {SITE.name} · {SITE.tagline}
        </div>

        <h1
          className="font-pixel text-[38px] sm:text-[56px] md:text-[70px] leading-[1.02] tracking-[0.03em] font-normal uppercase mb-3"
          style={{
            color: PALETTE.paper,
            textShadow: `4px 4px 0px ${PALETTE.moss}, -2px -2px 0px ${PALETTE.moss}, 2px -2px 0px ${PALETTE.moss}, -2px 2px 0px ${PALETTE.moss}, 0px 6px 0px ${PALETTE.red}`,
          }}
        >
          {HERO.title}
        </h1>

        <p className="font-pixel text-[24px] sm:text-[32px] leading-[1.15] mb-4" style={{ color: PALETTE.red }}>
          {HERO.subtitle}
        </p>

        <div
          className="w-full max-w-2xl mb-6 rounded-3xl border-4 shadow-[6px_6px_0px_#273746] p-4 flex flex-col sm:flex-row items-center gap-3 text-left"
          style={{ backgroundColor: PALETTE.paper, borderColor: PALETTE.moss, color: PALETTE.moss }}
        >
          <div className="shrink-0">
            <BackpackerAndCatSprite size={56} />
          </div>
          <div className="space-y-2">
            {HERO.lead.map((line) => (
              <p key={line} className="font-pixel text-xl sm:text-2xl leading-snug">
                {line}
              </p>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
          <a
            href={GAME_URL}
            className="min-h-12 px-6 py-3 rounded-2xl border-3 shadow-[5px_5px_0px_#273746] font-pixel text-2xl sm:text-3xl leading-none uppercase transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-[#D4AC0D] inline-flex items-center"
            style={{ backgroundColor: PALETTE.red, color: PALETTE.paper, borderColor: PALETTE.moss }}
          >
            ▶ {HERO.primaryCta}
          </a>
          <a
            href="#tour"
            className="min-h-12 px-5 py-3 rounded-2xl border-3 shadow-[4px_4px_0px_#273746] font-pixel text-xl sm:text-2xl leading-none uppercase transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-[#D4AC0D] inline-flex items-center gap-2"
            style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss, borderColor: PALETTE.moss }}
          >
            {HERO.secondaryCta} <span aria-hidden="true" className="motion-safe:animate-bounce">▼</span>
          </a>
        </div>
        <AudioButton mediaKey={SECTION_MEDIA.heroAudio} />
      </div>

      {/* Skyline: Cột Cờ (Hoàng Thành, điểm 1) và Tháp Rùa (Hồ Gươm, điểm 12) — đầu và cuối tuyến. */}
      <div className="relative z-20 w-full mt-auto pt-4" aria-hidden="true">
        <div className="max-w-5xl mx-auto px-2 flex items-end justify-between">
          <div className="w-[30%] max-w-[200px]">
            <PixelCotCoHaNoi isNightMode={false} />
          </div>
          <div className="w-[34%] max-w-[260px]">
            <PixelThapRua isNightMode={false} />
          </div>
        </div>
        <div className="absolute bottom-6 left-0 w-full h-24 overflow-hidden pointer-events-none">
          <div className="hero-walker-track absolute bottom-0">
            <BackpackerAndCatSprite size={54} />
          </div>
        </div>
        <div className="relative w-full h-12 border-t-4 overflow-hidden" style={{ backgroundColor: PALETTE.moss, borderColor: PALETTE.moss }}>
          <div className="h-full flex items-center justify-around opacity-60">
            {Array.from({ length: 16 }).map((_, i) => (
              <div key={i} className="w-3 sm:w-4 h-1.5" style={{ backgroundColor: PALETTE.gold }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
