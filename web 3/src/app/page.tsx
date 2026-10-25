'use client';
import { useContext, useEffect, useState } from 'react';
import { QuestContext, QuestProvider } from '@/lib/quest-store';
import { LotusBackground } from '@/components/pixel/LotusBackground';
import { Header } from '@/components/ui/Header';
import { HeroSection } from '@/components/sections/HeroSection';
import { StreetDeckSection } from '@/components/sections/LayerDeckSection';
import { InteractiveMapSection } from '@/components/sections/MapSection';
import { FoodMarketSection } from '@/components/sections/NightSection';
import { StreetGameSection } from '@/components/sections/GameSection';
import { MemoryCollectionSection } from '@/components/sections/MemorySection';
import { LandmarkModal } from '@/components/ui/LandmarkModal';
import { isNightSection, useStoryProgress } from '@/lib/story-progress';
import { DAY_PHASES, PROGRESS_LABEL, STORY } from '@/content/story';
import { SOURCE_PLACEHOLDER } from '@/content/sources';
// ==========================================
// 15. MAIN APPLICATION SHELL
// ==========================================
const MainContent = () => {
  const { isNightMode, setIsNightMode, toastMsg, toggleLandmark, showNotification } = useContext(QuestContext);
  const activeSection = useStoryProgress();
  const [selectedLandmark, setSelectedLandmark] = useState(null);
  const [highlightedMapId, setHighlightedMapId] = useState(null);

  useEffect(() => {
    setIsNightMode(isNightSection(activeSection));
  }, [activeSection, setIsNightMode]);

  const handleJumpToMap = (landmark) => {
    toggleLandmark(landmark.id, landmark.viName);
    setHighlightedMapId(landmark.id);
    const mapEl = document.getElementById('map');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth' });
    }
    showNotification(`Đang định vị "${landmark.viName}" trên Bản đồ Phố cổ!`);
  };

  return (
    <div
className="min-h-screen font-pixel transition-colors duration-700 relative overflow-x-hidden"
      style={{
        backgroundColor: isNightMode ? '#17213B' : '#FFF1D0',
        color: isNightMode ? '#FFF1D0' : '#252B36',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=VT323&subset=vietnamese&display=swap');
            .font-pixel,
            .font-pixel-title {
              font-family: 'VT323', monospace !important;
              font-variant-ligatures: none;
              -webkit-font-smoothing: none;
              text-rendering: geometricPrecision;
            }
            html {
              scroll-behavior: smooth;
            }
            @keyframes lotusFloatUp {
              0% {
                transform: translateY(105vh) scale(var(--lotus-scale, 1)) rotate(-8deg);
              }
              50% {
                transform: translateY(45vh) scale(var(--lotus-scale, 1)) rotate(8deg);
              }
              100% {
                transform: translateY(-15vh) scale(var(--lotus-scale, 1)) rotate(-8deg);
              }
            }
            @keyframes lotusTwinkleStar {
              0%, 100% {
                opacity: 0.25;
                filter: brightness(0.95);
              }
              50% {
                opacity: 0.85;
                filter: brightness(1.35) drop-shadow(0 0 6px #F472B6);
              }
            }
            .lotus-particle {
              animation-name: lotusFloatUp, lotusTwinkleStar;
              animation-timing-function: linear, ease-in-out;
              animation-iteration-count: infinite, infinite;
            }
            @keyframes heroWalkAcross {
              0% { transform: translateX(-180px); }
              100% { transform: translateX(calc(100vw + 180px)); }
            }
            .hero-walker-track {
              animation: heroWalkAcross 28s linear infinite;
            }
            .hero-walker-track:hover {
              animation-play-state: paused;
            }
            @keyframes walkerBob {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-2px); }
            }
            .walker-bob {
              animation: walkerBob 0.45s steps(2) infinite;
            }
            @keyframes stepLegA {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-3px); }
            }
            @keyframes stepLegB {
              0%, 100% { transform: translateY(-3px); }
              50% { transform: translateY(0px); }
            }
            .step-leg-a { animation: stepLegA 0.45s steps(2) infinite; }
            .step-leg-b { animation: stepLegB 0.45s steps(2) infinite; }
            @keyframes catTailWag {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(18deg); }
            }
            .cat-tail-anim {
transform-origin: right center;
              animation: catTailWag 0.35s steps(2) infinite;
            }
          `,
        }}
      />

      <LotusBackground />
      <Header />
      <div className="fixed top-[68px] left-0 right-0 z-50 bg-[#FFF1D0] text-[#252B36] border-b-2 border-[#252B36] px-4 py-1 flex justify-center gap-4 font-pixel text-base" aria-label={PROGRESS_LABEL}>
        {DAY_PHASES.map((label, index) => (
          <span key={label} className={activeSection >= [0, 1, 3, 4][index] ? 'font-bold' : 'opacity-50'}>{label}</span>
        ))}
      </div>

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#F4C95D] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] font-pixel text-2xl font-bold animate-bounce">
          {toastMsg}
        </div>
      )}

      <main>
        <HeroSection onSelectLandmark={setSelectedLandmark} />
        <InteractiveMapSection
          onSelectLandmark={setSelectedLandmark}
          highlightedMapId={highlightedMapId}
        />
        <StreetDeckSection
          onSelectLandmark={setSelectedLandmark}
          onJumpToMap={handleJumpToMap}
        />
        <section id="s4" className="relative z-10 py-16 max-w-7xl mx-auto px-4 text-center">
          <h2 className="font-pixel text-4xl">{STORY.s4.headline}</h2>
          <p>{SOURCE_PLACEHOLDER}</p>
        </section>
        <div id="s5">
          <FoodMarketSection />
          <StreetGameSection />
        </div>
        <MemoryCollectionSection />
      </main>

      <LandmarkModal
        landmark={selectedLandmark}
        onClose={() => setSelectedLandmark(null)}
      />

      <footer className="relative z-10 py-12 bg-[#17213B] text-[#FFF1D0] border-t-4 border-[#252B36] text-center px-4">
        <div className="max-w-4xl mx-auto">
          <div className="font-pixel text-[30px] sm:text-[36px] leading-none tracking-[0.04em] font-normal uppercase text-[#F4C95D] mb-2">
            HANOI PIXEL QUEST
          </div>
          <p className="font-pixel text-[22px] opacity-90 mb-6">
            “Được tạo nên từ tình yêu dành cho Hà Nội — Một Hà Nội, Ngàn ô ký ức.”
          </p>
          <a
            href="#hero"
            className="inline-block px-6 py-2.5 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#FFF1D0] font-pixel text-[22px] leading-none font-normal uppercase hover:bg-[#F4C95D] hover:text-[#252B36] transition-colors"
          >
            ▲ LÊN ĐẦU TRANG
          </a>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <QuestProvider>
      <MainContent />
    </QuestProvider>
  );
}
