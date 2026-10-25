'use client';
import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { LandmarkCardSprite } from '@/components/pixel/LandmarkSprites';
import { SectionHeading } from '@/components/ui/SectionHeading';
// ==========================================
// 9. STREET DECK CARDS SECTION
// ==========================================
const StreetDeckSection = ({ onSelectLandmark, onJumpToMap }) => {
  const { isNightMode, collectedLandmarks } = useContext(QuestContext);
  const [selectedNumber, setSelectedNumber] = useState(0);
  const [pageStart, setPageStart] = useState(0);

  const visibleLandmarks =
    selectedNumber === 0
      ? LANDMARKS_DATA.slice(pageStart, pageStart + 4)
      : [LANDMARKS_DATA[selectedNumber - 1]];

  const handlePrevDeck = () => {
    setSelectedNumber(0);
    setPageStart((prev) => (prev - 4 < 0 ? Math.max(0, LANDMARKS_DATA.length - 4) : prev - 4));
  };

  const handleNextDeck = () => {
    setSelectedNumber(0);
    setPageStart((prev) => (prev + 4 >= LANDMARKS_DATA.length ? 0 : prev + 4));
  };

  return (
    <section id="deck" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText="HÀNH TRÌNH 36 PHỐ PHƯỜNG"
        badgeBg="#4F8A62"
        badgeTextColor="#FFF1D0"
        title="KHÁM PHÁ PHỐ PHƯỜNG HÀ NỘI"
        subtitle="Chạm vào từng thẻ bài địa danh để xem câu chuyện lịch sử và lưu dấu vào Sổ Tay Ký Ức."
        align="center"
        isNightMode={isNightMode}
      />

      {/* 3 Horizontal Quick Action Pills */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
        {[
          {
            badge: '►',
            badgeBg: '#E05368',
            title: 'KHÁM PHÁ 10 ĐỊA DANH BIỂU TƯỢNG',
            href: '#map',
          },
          {
            badge: '★',
            badgeBg: '#F4C95D',
            title: 'THƯỞNG THỨC HƯƠNG VỊ PHỐ CỔ',
            href: '#food',
          },
          {
            badge: '♦',
            badgeBg: '#75C9C3',
            title: 'CHƠI MINIGAME DẠO BƯỚC PHỐ CỔ',
            href: '#game',
          },
        ].map((btn, idx) => (
          <a
            key={idx}
href={btn.href}
            className="flex items-center justify-between px-5 py-4 rounded-2xl bg-[#FFFDF7] text-[#252B36] border-3 border-[#252B36] shadow-[5px_5px_0px_#252B36] hover:-translate-y-1 transition-all group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 shrink-0 rounded-xl border-2 border-[#252B36] flex items-center justify-center font-pixel text-[22px] leading-none font-normal text-[#252B36]"
                style={{ backgroundColor: btn.badgeBg }}
              >
                {btn.badge}
              </span>
              <span className="font-pixel text-[22px] sm:text-[24px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate">
                {btn.title}
              </span>
            </div>
            <span className="font-pixel text-[26px] leading-none group-hover:translate-x-1 transition-transform ml-2">
              →
            </span>
          </a>
        ))}
      </div>

      {/* Number Selector Bar */}
      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-6 mb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <h3 className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase">
              THẺ BÀI PHỐ PHƯỜNG
            </h3>
            <span className="px-3.5 py-1 rounded-full bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-none font-normal uppercase">
              10 ĐỊA ĐIỂM
            </span>
          </div>
          <span className="font-pixel text-[20px] text-[#4F8A62] underline">
            Đã mở khóa {collectedLandmarks.length}/10 địa danh →
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-pixel text-[20px] opacity-80 mr-2 uppercase">Chọn phố:</span>
          <button
            onClick={() => setSelectedNumber(0)}
            className={`px-4 py-1.5 rounded-xl border-2 border-[#252B36] font-pixel text-[20px] leading-none font-normal uppercase transition-all ${
              selectedNumber === 0
                ? 'bg-[#F4C95D] shadow-[2px_2px_0px_#252B36]'
                : 'bg-white hover:bg-gray-100'
            }`}
          >
            THEO NHÓM (4 THẺ)
          </button>
          {LANDMARKS_DATA.map((lm, index) => (
            <button
              key={lm.id}
              onClick={() => setSelectedNumber(index + 1)}
              className={`w-11 h-10 rounded-xl border-2 border-[#252B36] font-pixel text-[20px] leading-none font-normal transition-all ${
                selectedNumber === index + 1
                  ? 'bg-[#F4C95D] shadow-[3px_3px_0px_#252B36] -translate-y-0.5'
: collectedLandmarks.includes(lm.id)
                  ? 'bg-[#D1FAE5] text-[#065F46]'
                  : 'bg-white hover:bg-gray-100'
              }`}
            >
              {lm.code}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-banner & Carousel Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3
            className="font-pixel text-[26px] sm:text-[32px] leading-[1.15] tracking-[0.03em] font-normal uppercase"
            style={{ color: isNightMode ? '#F4C95D' : '#252B36' }}
          >
            BỘ THẺ ĐỊA DANH NỔI BẬT
          </h3>
          <span className="px-4 py-1 rounded-full bg-[#4F8A62] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-none uppercase shadow-[3px_3px_0px_#252B36]">
            GIAO DIỆN THẺ PIXEL
          </span>
        </div>

        {selectedNumber === 0 && (
          <div className="flex items-center gap-2.5">
            <button
              onClick={handlePrevDeck}
              className="px-4 py-1.5 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              ◄ TRƯỚC
            </button>
            <span className="font-pixel text-[20px] px-2">
              {pageStart + 1}–{Math.min(pageStart + 4, LANDMARKS_DATA.length)} / {LANDMARKS_DATA.length}
            </span>
            <button
              onClick={handleNextDeck}
              className="px-4 py-1.5 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              TIẾP ►
            </button>
          </div>
        )}
      </div>

      {/* Colorful Rounded Pixel Cards (Without visitor count, featuring pixel illustration & cultural tag) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleLandmarks.map((lm) => {
          const isSaved = collectedLandmarks.includes(lm.id);
          return (
            <div
              key={lm.id}
              style={{ backgroundColor: lm.cardColor }}
              className="rounded-3xl border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-5 text-[#FFF1D0] flex flex-col justify-between relative overflow-hidden group hover:-translate-y-2 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-3 relative z-10">
                <span className="w-10 h-10 rounded-full bg-white/25 border-2 border-white/60 flex items-center justify-center font-pixel text-[22px] leading-none font-normal">
                  {lm.code}
                </span>
                <span
className={`px-3 py-1 rounded-full border-2 border-[#252B36] font-pixel text-[18px] leading-none font-normal uppercase flex items-center gap-1 ${
                    isSaved
                      ? 'bg-[#4F8A62] text-[#FFF1D0]'
                      : 'bg-[#FFF1D0] text-[#252B36]'
                  }`}
                >
                  <span>{isSaved ? '✓ ĐÃ LƯU' : '★ MỚI'}</span>
                </span>
              </div>

              <div className="relative z-10 mb-2">
                <h3
                  className="font-pixel text-[24px] sm:text-[28px] leading-[1.15] tracking-[0.02em] font-normal uppercase truncate mb-0.5"
                  style={{ textShadow: '2px 2px 0px #252B36' }}
                  title={lm.viName}
                >
                  {lm.viName}
                </h3>
                <div className="font-pixel text-[18px] leading-tight opacity-90 truncate">
                  {lm.enName}
                </div>
              </div>

              <div
                onClick={() => onSelectLandmark(lm)}
                className="my-2 h-32 rounded-2xl bg-black/20 border-2 border-white/25 flex items-center justify-center p-2 cursor-pointer group-hover:scale-[1.03] transition-transform relative z-10 overflow-hidden"
              >
                <LandmarkCardSprite id={lm.id} isNightMode={isNightMode} />
              </div>

              <div className="my-2.5 py-1.5 px-3 rounded-xl bg-black/25 border border-white/20 font-pixel text-[18px] leading-none flex items-center justify-between gap-2 relative z-10">
                <span className="truncate">🏛 {lm.culturalTag}</span>
                <span className="px-2 py-0.5 rounded-md bg-white/20 text-[#FFF1D0] shrink-0">
                  {lm.areaTag}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 relative z-10 mt-1">
                <button
                  onClick={() => onSelectLandmark(lm)}
                  className="py-2 px-3 rounded-full bg-[#FFF1D0] text-[#252B36] border-2 border-[#252B36] font-pixel text-[19px] leading-none font-normal uppercase hover:bg-[#F4C95D] transition-all"
                >
                  CHI TIẾT
                </button>
                <button
                  onClick={() => onJumpToMap(lm)}
                  className="py-2 px-3 rounded-full bg-[#252B36] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[19px] leading-none font-normal uppercase hover:bg-black transition-all"
                >
                  BẢN ĐỒ →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};


export { StreetDeckSection };
