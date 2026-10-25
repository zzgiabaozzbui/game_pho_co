'use client';
import { useContext } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { useStoryProgress } from '@/lib/story-progress';
import { DAY_PHASES, PROGRESS_LABEL } from '@/content/story';
import { SectionRevealController } from './SectionRevealController';

const PHASE_SECTIONS = ['hero', 'map', 's4', 's5'] as const;
const PHASE_THRESHOLDS = [0, 1, 3, 4] as const;

const Header = () => {
  const { isNightMode, setIsNightMode, completionPct } = useContext(QuestContext);
  const activeSection = useStoryProgress();

  const jumpToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b-4 border-[#252B36] transition-colors duration-500"
      style={{
        backgroundColor: isNightMode ? '#17213B' : '#FFF1D0',
        color: isNightMode ? '#FFF1D0' : '#252B36',
      }}
    >
      <SectionRevealController />
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2">
        <a href="#hero" className="min-h-11 flex items-center gap-2.5 group min-w-0 py-0.5">
          <div className="w-11 h-11 shrink-0 rounded-xl bg-[#4F8A62] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] flex items-center justify-center text-[#FFF1D0] font-pixel text-[24px] leading-none font-normal group-hover:scale-105 transition-transform">
            H
          </div>
          <div className="min-w-0">
            <div className="font-pixel text-[20px] sm:text-[24px] md:text-[28px] leading-none tracking-[0.03em] font-normal uppercase truncate">
              HANOI PIXEL QUEST
            </div>
            <div className="font-pixel text-[14px] sm:text-[16px] opacity-80 leading-none mt-0.5 truncate">
              Một ngày, ba lớp thời gian
            </div>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-2" aria-label="Điều hướng câu chuyện">
          {[
            { href: '#map', label: 'S2 · Bản Đồ 3 Lớp' },
            { href: '#deck', label: 'S3 · Lớp Cổ' },
            { href: '#s4', label: 'S4 · Lớp Á–Âu' },
            { href: '#s5', label: 'S5 · Đêm Phố Cổ' },
            { href: '#memories', label: 'S6 · Sổ Tay' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="min-h-11 px-3.5 py-1.5 rounded-full border-2 border-[#252B36] bg-white/95 text-[#252B36] font-pixel text-[19px] leading-none font-normal hover:bg-[#F4C95D] hover:-translate-y-0.5 transition-all shadow-[2px_2px_0px_#252B36] inline-flex items-center"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <a
            href="#memories"
            className="min-h-11 px-3 py-1.5 rounded-full border-2 border-[#252B36] bg-[#F4C95D] text-[#252B36] font-pixel text-[16px] sm:text-[19px] leading-none font-normal shadow-[2px_2px_0px_#252B36] inline-flex items-center gap-1"
          >
            <span>★</span>
            <span>{completionPct}% KÝ ỨC</span>
          </a>

          <button
            type="button"
            onClick={() => setIsNightMode(!isNightMode)}
            className="min-h-11 px-3 py-1.5 rounded-full border-2 border-[#252B36] font-pixel text-[16px] sm:text-[19px] leading-none font-normal shadow-[2px_2px_0px_#252B36] hover:-translate-y-0.5 active:translate-y-0.5 transition-all inline-flex items-center gap-1 cursor-pointer"
            style={{
              backgroundColor: isNightMode ? '#F4C95D' : '#17213B',
              color: isNightMode ? '#252B36' : '#FFF1D0',
            }}
          >
            <span>{isNightMode ? '☀ NGÀY' : '☾ ĐÊM'}</span>
          </button>
        </div>
      </div>

      {/* Day-phase story progress bar inside Header */}
      <div
        role="navigation"
        aria-label={PROGRESS_LABEL}
        className="border-t-2 border-[#252B36] px-2 sm:px-4 py-1 flex items-center justify-center gap-1.5 sm:gap-4 font-pixel text-base sm:text-lg"
        style={{
          backgroundColor: isNightMode ? '#212946' : '#F6E4BA',
          color: isNightMode ? '#FFF1D0' : '#252B36',
        }}
      >
        {DAY_PHASES.map((label, index) => {
          const isReached = activeSection >= PHASE_THRESHOLDS[index];
          const isCurrent =
            index === DAY_PHASES.length - 1
              ? activeSection >= PHASE_THRESHOLDS[index]
              : activeSection >= PHASE_THRESHOLDS[index] &&
                activeSection < PHASE_THRESHOLDS[index + 1];
          const icons = ['🌅', '☀️', '🌇', '🏮'];
          return (
            <button
              key={label}
              type="button"
              onClick={() => jumpToSection(PHASE_SECTIONS[index])}
              aria-current={isCurrent ? 'step' : undefined}
              className={`min-h-11 px-3 py-1 rounded-full border transition-all inline-flex items-center gap-1 cursor-pointer ${
                isCurrent
                  ? 'border-[#252B36] bg-[#F4C95D] text-[#252B36] font-bold shadow-[2px_2px_0px_#252B36]'
                  : isReached
                  ? 'border-[#252B36]/50 font-bold opacity-95'
                  : 'border-transparent opacity-60 hover:opacity-90'
              }`}
            >
              <span aria-hidden="true" className="text-sm">
                {icons[index]}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

export { Header };
