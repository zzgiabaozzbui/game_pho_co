'use client';
import { useContext, useEffect, useRef, useState } from 'react';
import { QuestContext, QuestProvider } from '@/lib/quest-store';
import { LotusBackground } from '@/components/pixel/LotusBackground';
import { Header } from '@/components/ui/Header';
import { HeroSection } from '@/components/sections/HeroSection';
import { StreetDeckSection, EastWestLayerSection } from '@/components/sections/LayerDeckSection';
import { InteractiveMapSection } from '@/components/sections/MapSection';
import { FoodMarketSection } from '@/components/sections/NightSection';
import { StreetGameSection } from '@/components/sections/GameSection';
import { MemoryCollectionSection } from '@/components/sections/MemorySection';
import { LandmarkModal } from '@/components/ui/LandmarkModal';
import { BackgroundMusic } from '@/components/ui/BackgroundMusic';
import { nightModeAfterSectionChange, useStoryProgress } from '@/lib/story-progress';
import { STORY } from '@/content/story';
import { SOURCE_PLACEHOLDER } from '@/content/sources';
// ==========================================
// 15. MAIN APPLICATION SHELL
// ==========================================
const MainContent = () => {
  const { isNightMode, setIsNightMode, toastMsg, toggleLandmark, showNotification } = useContext(QuestContext);
  const activeSection = useStoryProgress();
  const previousSection = useRef(activeSection);
  const [selectedLandmark, setSelectedLandmark] = useState(null);
  const [highlightedMapId, setHighlightedMapId] = useState(null);

  useEffect(() => {
    const nextMode = nightModeAfterSectionChange(isNightMode, previousSection.current, activeSection);
    previousSection.current = activeSection;
    if (nextMode !== isNightMode) setIsNightMode(nextMode);
  }, [activeSection, isNightMode, setIsNightMode]);

  const handleJumpToMap = (landmark) => {
    toggleLandmark(landmark.id, landmark.viName);
    setHighlightedMapId(landmark.id);
    const mapEl = document.getElementById('map');
    if (mapEl) {
      mapEl.scrollIntoView({ behavior: 'smooth' });
    }
    showNotification(`Đang định vị "${landmark.viName}" trên bản đồ tour!`);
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
      <BackgroundMusic />
      <div className="hidden">
        {false && (
          <span />
        )}
      </div>

      {toastMsg && (
        <div className="fixed bottom-16 sm:bottom-6 left-3 sm:left-auto right-3 sm:right-6 z-50 px-5 py-3 rounded-2xl bg-[#F4C95D] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] font-pixel text-lg sm:text-2xl font-bold animate-bounce">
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
        <EastWestLayerSection onSelectLandmark={setSelectedLandmark} onJumpToMap={handleJumpToMap} />
        {false && <h2 className="font-pixel text-4xl">{STORY.s4.headline}</h2>}
        {false && <p>{SOURCE_PLACEHOLDER}</p>}
        {false && <section />}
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
            KÝ HOẠ PHỐ NGHỀ
          </div>
          <p className="font-pixel text-[22px] opacity-90 mb-6">
            “Khám phá Hà Nội bằng cách chơi mà học, học mà chơi.”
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
