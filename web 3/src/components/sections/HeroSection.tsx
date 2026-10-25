'use client';
import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { PixelCotCoHaNoi, PixelLangBac, PixelThapRua, PixelNhaThoLon, PixelTrangTienPlaza } from '@/components/pixel/LandmarkSprites';
import { BackpackerAndCatSprite } from '@/components/pixel/BackpackerAndCatSprite';
// 8. SECTION A — HERO: PIXEL OLD QUARTER SKYLINE
// ==========================================
const HeroSection = ({ onSelectLandmark }) => {
  const { isNightMode, toggleLandmark } = useContext(QuestContext);
  const [dialogueIdx, setDialogueIdx] = useState(0);

  const dialogues = [
    'Đợi xí Phượt thủ mí Mèo dẫn đi dạo Hà Nội nha ♥',
    'Chạm vào Cột Cờ, Lăng Bác, Tháp Rùa hay Nhà Thờ Lớn để mở khóa ký ức!',
    'Cuộn xuống dưới để ngắm bầu trời hoa sen và thưởng thức Phở bò, Bún chả nhé!',
  ];

  const heroLandmarks = [
    {
      id: 'cot_co',
      name: 'Cột Cờ Hà Nội',
      widthClass: 'w-[17%] min-w-[95px] max-w-[195px]',
      Component: PixelCotCoHaNoi,
    },
    {
      id: 'lang_bac',
      name: 'Lăng Chủ Tịch Hồ Chí Minh',
      widthClass: 'w-[22%] min-w-[125px] max-w-[260px]',
      Component: PixelLangBac,
    },
    {
      id: 'hoan_kiem',
      name: 'Tháp Rùa Hồ Gươm',
      widthClass: 'w-[24%] min-w-[135px] max-w-[280px] z-20',
      Component: PixelThapRua,
    },
    {
      id: 'nha_tho_lon',
      name: 'Nhà Thờ Lớn Hà Nội',
      widthClass: 'w-[19%] min-w-[110px] max-w-[230px]',
      Component: PixelNhaThoLon,
    },
    {
      id: 'trang_tien',
      name: 'Tràng Tiền Plaza',
      widthClass: 'w-[19%] min-w-[110px] max-w-[230px]',
      Component: PixelTrangTienPlaza,
    },
  ];

  const handleHeroBuildingClick = (id) => {
    const found = LANDMARKS_DATA.find((l) => l.id === id);
    if (found) {
      toggleLandmark(found.id, found.viName);
      onSelectLandmark(found);
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen pt-20 flex flex-col justify-between overflow-hidden transition-colors duration-700 select-none"
      style={{
        backgroundColor: isNightMode ? '#212946' : '#D5D0C5',
      }}
    >
      {/* Sky Twinkles & Pixel Clouds + Moon/Sun */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
{[
          { top: '14%', left: '8%' },
          { top: '22%', left: '22%' },
          { top: '12%', left: '45%' },
          { top: '26%', left: '72%' },
          { top: '16%', left: '88%' },
          { top: '38%', left: '12%' },
          { top: '36%', left: '84%' },
        ].map((pos, idx) => (
          <div
            key={idx}
            className="absolute font-pixel text-2xl animate-pulse"
            style={{
              top: pos.top,
              left: pos.left,
              color: isNightMode ? '#F4C95D' : '#8C857B',
            }}
          >
            +
          </div>
        ))}

        {/* Golden Pixel Moon / Sun with Clouds */}
        <div className="absolute top-16 right-[8%] md:right-[12%]">
          <svg
            viewBox="0 0 48 48"
            width="110"
            height="110"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect x="14" y="6" width="20" height="4" fill="#F4C95D" />
            <rect x="10" y="10" width="28" height="6" fill="#F4C95D" />
            <rect x="8" y="16" width="32" height="16" fill="#F4C95D" />
            <rect x="10" y="32" width="28" height="6" fill="#E5A93C" />
            <rect x="14" y="38" width="20" height="4" fill="#E5A93C" />
            <rect x="16" y="14" width="6" height="4" fill="#E5A93C" />
            <rect x="26" y="22" width="8" height="6" fill="#E5A93C" />
            <rect x="2" y="26" width="26" height="8" fill={isNightMode ? '#17213B' : '#FFF1D0'} />
            <rect x="6" y="22" width="16" height="4" fill={isNightMode ? '#17213B' : '#FFF1D0'} />
          </svg>
        </div>

        {/* Floating Pixel Lantern Mascot above title */}
        <div className="absolute top-20 left-[44%] animate-bounce">
          <svg
            viewBox="0 0 16 16"
            width="38"
            height="38"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect x="5" y="2" width="6" height="2" fill="#252B36" />
            <rect x="4" y="4" width="8" height="8" fill="#C94C3A" />
            <rect x="6" y="5" width="4" height="6" fill="#F4C95D" />
            <rect x="6" y="12" width="4" height="2" fill="#252B36" />
          </svg>
        </div>
      </div>

      {/* HERO CENTER HEADING */}
      <div className="relative z-30 max-w-5xl mx-auto px-4 pt-6 md:pt-10 text-center flex flex-col items-center">
        <div className="inline-block -rotate-2 mb-3 px-5 py-1.5 rounded-full bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[18px] sm:text-[22px] leading-none tracking-[0.04em] font-normal uppercase">
          ★ HANOI OLD QUARTER INTERACTIVE HUB ★
        </div>

        <h1
          className="font-pixel text-[44px] sm:text-[60px] md:text-[76px] leading-[1.05] tracking-[0.04em] font-normal uppercase mb-4"
          style={{
            color: '#FFF1D0',
textShadow:
              '4px 4px 0px #252B36, -2px -2px 0px #252B36, 2px -2px 0px #252B36, -2px 2px 0px #252B36, 0px 7px 0px #C94C3A',
          }}
        >
          HANOI PIXEL QUEST
        </h1>

        <p
          className="font-pixel text-[20px] sm:text-[26px] leading-[1.2] font-normal max-w-3xl mx-auto mb-6 px-5 py-2 rounded-2xl border-2 border-[#252B36] shadow-[4px_4px_0px_#252B36]"
          style={{
            backgroundColor: isNightMode ? '#17213B' : '#FFF1D0',
            color: isNightMode ? '#FFF1D0' : '#252B36',
          }}
        >
          Chạm vào từng góc phố, khám phá ngàn câu chuyện văn hóa & ẩm thực Hà Nội
        </p>

        <div className="flex flex-wrap justify-center gap-4 mb-4">
          <a
            href="#deck"
            className="px-7 py-2.5 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-4 border-[#252B36] shadow-[5px_5px_0px_#252B36] font-pixel text-[22px] sm:text-[26px] leading-none tracking-[0.02em] font-normal uppercase hover:-translate-y-1 active:translate-y-0.5 transition-all"
          >
            BẮT ĐẦU KHÁM PHÁ ►
          </a>
          <a
            href="#map"
            className="px-7 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-4 border-[#252B36] shadow-[5px_5px_0px_#252B36] font-pixel text-[22px] sm:text-[26px] leading-none tracking-[0.02em] font-normal uppercase hover:-translate-y-1 active:translate-y-0.5 transition-all"
          >
            KHÁM PHÁ BẢN ĐỒ
          </a>
        </div>
      </div>

      {/* HERO SKYLINE: 5 ULTRA-DETAILED PIXEL LANDMARKS SIDE-BY-SIDE */}
      <div className="relative z-20 w-full mt-auto pt-6">
        <div className="max-w-7xl mx-auto px-2 flex items-end justify-center gap-0">
          {heroLandmarks.map((item) => {
            const BuildingSvg = item.Component;
            return (
              <div
                key={item.id}
                onClick={() => handleHeroBuildingClick(item.id)}
                className={`${item.widthClass} -mx-1 sm:-mx-1.5 relative group cursor-pointer transition-transform duration-200 hover:-translate-y-2`}
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-11 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap px-3.5 py-1 rounded-xl bg-[#FFF1D0] text-[#252B36] border-2 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[18px] sm:text-[20px] leading-none font-normal uppercase pointer-events-none">
                  🔍 {item.name}
                </div>
                <BuildingSvg isNightMode={isNightMode} />
              </div>
            );
          })}
        </div>

        {/* Grass Strip */}
        <div className="relative w-full h-14 bg-[#4F8A62] border-t-4 border-[#252B36] overflow-hidden flex items-center">
          <div className="w-full flex justify-around opacity-50 pointer-events-none">
            {Array.from({ length: 18 }).map((_, i) => (
<div key={i} className="w-4 h-1.5 bg-[#FFF1D0]" />
            ))}
          </div>
        </div>

        {/* Animated Backpacker & Chubby Cat with Speech Bubble */}
        <div className="absolute bottom-4 left-0 w-full pointer-events-none overflow-hidden h-36 z-30">
          <div className="hero-walker-track pointer-events-auto inline-flex flex-col items-center">
            <div
              onClick={() => setDialogueIdx((prev) => (prev + 1) % dialogues.length)}
              className="mb-1 px-3.5 py-1 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-lg md:text-xl whitespace-nowrap cursor-pointer hover:bg-[#F4C95D]"
            >
              {dialogues[dialogueIdx]}
            </div>
            <BackpackerAndCatSprite
              size={54}
              onClick={() => setDialogueIdx((prev) => (prev + 1) % dialogues.length)}
            />
          </div>
        </div>
      </div>
    </section>
  );
};


export { HeroSection };
