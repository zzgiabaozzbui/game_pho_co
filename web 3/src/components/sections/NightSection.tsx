'use client';

import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { FOODS_DATA } from '@/content/foods';
import { LAYERS, STORY } from '@/content/story';
import { FoodPixelSprite } from '@/components/pixel/FoodPixelSprite';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { VideoBlock } from '@/components/ui/VideoBlock';

const FoodMarketSection = () => {
  const { isNightMode, collectedFoods, toggleFood } = useContext(QuestContext);
  const [selectedDish, setSelectedDish] = useState<(typeof FOODS_DATA)[number] | null>(null);

  return (
    <section
      id="food"
      className="relative z-10 pt-16 pb-10 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, rgba(229,169,60,0.22) 0%, rgba(201,76,58,0.18) 18%, rgba(23,33,59,0.95) 45%, #17213B 100%)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4">
        {/* Layer Transition Band: Layer 2 (East-West) → Layer 3 (Today's Night Street) */}
        <div className="layer-transition-band mb-8 rounded-2xl border-3 border-[#252B36] bg-[#FFF1D0] p-3.5 sm:p-4 shadow-[4px_4px_0px_#252B36] flex flex-wrap items-center justify-center gap-2 sm:gap-4 font-pixel text-lg sm:text-xl text-[#252B36]">
          <span className="px-3 py-1 rounded-full border-2 border-[#252B36] bg-[#C94C3A] text-[#FFF1D0] uppercase">
            Phố nghề
          </span>
          <span>+</span>
          <span className="px-3 py-1 rounded-full border-2 border-[#252B36] bg-[#E5A93C] text-[#252B36] uppercase">
            Di sản
          </span>
          <span aria-hidden="true" className="text-2xl font-bold">
            ⟶
          </span>
          <span className="px-3 py-1 rounded-full border-2 border-[#252B36] bg-[#4F8A62] text-[#FFF1D0] font-bold uppercase">
            Ăn uống & dạo phố tối
          </span>
        </div>

        {/* Sunset → Night Atmospheric Header & Glowing Lanterns/Windows Strip */}
        <div className="rounded-3xl bg-[#17213B] text-[#FFF1D0] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-5 sm:p-6 mb-10 relative overflow-hidden">
          {/* Hanging Lanterns Row */}
          <div
            aria-hidden="true"
            className="flex items-center justify-around mb-4 pb-3 border-b-2 border-dashed border-[#FFF1D0]/20"
          >
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <div className="w-0.5 h-3 bg-[#F4C95D]/70" />
                <div
                  className={`w-6 h-7 rounded-lg border-2 border-[#252B36] flex items-center justify-center ${
                    idx % 2 === 0 ? 'bg-[#C94C3A]' : 'bg-[#F4C95D]'
                  }`}
                  style={{
                    boxShadow: isNightMode
                      ? '0 0 14px rgba(244, 201, 93, 0.85)'
                      : 'none',
                  }}
                >
                  <span className="w-2 h-3 rounded-sm bg-[#FFF1D0]" />
                </div>
              </div>
            ))}
          </div>

          <SectionHeading
            badgeText="S5 · CHIỀU MUỘN TỚI TỐI — 17:00 → 19:30"
            badgeBg="#F4C95D"
            badgeTextColor="#252B36"
            title={STORY.s5.headline}
            subtitle={`${STORY.s5.lead}. ${STORY.s5.instruction}.`}
            align="center"
            isNightMode={true}
          />

          {/* Illuminated Old Quarter Windows Silhouette */}
          <div
            aria-hidden="true"
            className="grid grid-cols-3 sm:grid-cols-6 gap-3 pt-2"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-xl bg-[#252B36] border-2 border-[#FFF1D0]/30 p-2 flex items-center justify-around"
              >
                <span
                  className="w-4 h-7 rounded-sm border border-[#252B36] transition-colors duration-700"
                  style={{
                    backgroundColor: isNightMode ? '#F4C95D' : '#64748B',
                    boxShadow: isNightMode ? '0 0 10px #F4C95D' : 'none',
                  }}
                />
                <span
                  className="w-4 h-7 rounded-sm border border-[#252B36] transition-colors duration-700"
                  style={{
                    backgroundColor:
                      isNightMode && i % 2 === 0 ? '#FDE047' : '#F4C95D',
                    boxShadow: isNightMode ? '0 0 10px #F4C95D' : 'none',
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* VideoBlock VID_S5_01 */}
        <div className="mb-12">
          <VideoBlock assetId="VID_S5_01" title="Đêm trên phố cổ" subtitle="Hanoi Life (YouTube)" />
        </div>

        {/* 3 Iconic Dishes Linked to Old Quarter Streets */}
        <div className="mb-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-lg uppercase mb-1">
                ☕ ĂN NGON & NGHỈ CHÂN TRÊN TUYẾN (3 ĐIỂM)
              </span>
              <h3 className="font-pixel text-3xl sm:text-4xl uppercase text-[#FFF1D0]">
                BA ĐIỂM DỪNG ĐỂ NẠP NĂNG LƯỢNG
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {LAYERS.map((layer) => (
                <span
                  key={layer.id}
                  className="px-3 py-1 rounded-full border-2 border-[#252B36] font-pixel text-base text-[#252B36]"
                  style={{ backgroundColor: layer.color }}
                >
                  {layer.label}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FOODS_DATA.map((dish) => {
              const isCollected = collectedFoods.includes(dish.id);
              return (
                <article
                  key={dish.id}
                  className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-5 flex flex-col justify-between transition-transform hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-3 py-1 rounded-full bg-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-none uppercase">
                        {dish.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedDish(dish)}
                        className="min-h-11 px-3 py-1 rounded-xl bg-[#252B36] text-[#FFF1D0] font-pixel text-base uppercase hover:bg-[#C94C3A] cursor-pointer"
                      >
                        XEM ĐIỂM DỪNG →
                      </button>
                    </div>

                    <div
                      onClick={() => setSelectedDish(dish)}
                      className="h-36 rounded-2xl bg-[#FFF1D0]/70 border-2 border-dashed border-[#252B36]/40 flex items-center justify-center mb-4 cursor-pointer"
                    >
                      <FoodPixelSprite id={dish.id} size={115} />
                    </div>

                    <h4 className="font-pixel text-[26px] sm:text-[28px] leading-[1.15] tracking-[0.02em] font-normal uppercase mb-1">
                      {dish.viName}
                    </h4>
                    <div className="font-pixel text-[18px] leading-tight text-[#C94C3A] mb-2">
                      {dish.enName}
                    </div>
                    <p className="font-pixel text-[19px] leading-[1.25] opacity-90 mb-3">
                      {dish.shortDesc}
                    </p>
                    <div className="p-3 rounded-2xl bg-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-snug mb-4">
                      {dish.cultureNote}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFood(dish.id, dish.viName)}
                    className={`min-h-11 w-full py-2.5 px-4 rounded-2xl border-3 border-[#252B36] font-pixel text-[20px] leading-none font-normal uppercase shadow-[3px_3px_0px_#252B36] transition-colors cursor-pointer ${
                      isCollected
                        ? 'bg-[#4F8A62] text-[#FFF1D0]'
                        : 'bg-[#F4C95D] text-[#252B36] hover:bg-[#C94C3A] hover:text-[#FFF1D0]'
                    }`}
                  >
                    {isCollected
                      ? '✓ ĐÃ LƯU PASSPORT (BỎ LƯU)'
                      : '+ LƯU VÀO PASSPORT'}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Food Detail Modal */}
      {selectedDish && (
        <div
          onClick={() => setSelectedDish(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedDish.viName}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-3xl bg-[#FFF1D0] text-[#252B36] border-4 border-[#252B36] shadow-[10px_10px_0px_#252B36] p-6 relative"
          >
            <button
              type="button"
              onClick={() => setSelectedDish(null)}
              aria-label="Đóng hộp thoại món ăn"
              className="absolute top-4 right-4 min-w-11 min-h-11 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[24px] leading-none cursor-pointer"
            >
              ✕
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="p-4 rounded-2xl bg-white border-3 border-[#252B36] mb-4">
                <FoodPixelSprite id={selectedDish.id} size={130} />
              </div>
              <h3 className="font-pixel text-[28px] sm:text-[34px] leading-[1.15] tracking-[0.02em] font-normal uppercase mb-1">
                {selectedDish.viName}
              </h3>
              <p className="font-pixel text-[20px] text-[#C94C3A] mb-3">
                {selectedDish.enName}
              </p>
              <p className="font-pixel text-[20px] leading-[1.3] bg-white p-4 rounded-2xl border-2 border-[#252B36] mb-5 text-left">
                {selectedDish.cultureNote}
              </p>
              <button
                type="button"
                onClick={() => {
                  toggleFood(selectedDish.id, selectedDish.viName);
                  setSelectedDish(null);
                }}
                className="min-h-11 w-full py-3 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase cursor-pointer"
              >
                {collectedFoods.includes(selectedDish.id)
                  ? 'GỠ KHỎI PASSPORT'
                  : 'LƯU VÀO PASSPORT'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export { FoodMarketSection };
