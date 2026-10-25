'use client';
import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { FOODS_DATA } from '@/content/foods';
import { FoodPixelSprite } from '@/components/pixel/FoodPixelSprite';
import { SectionHeading } from '@/components/ui/SectionHeading';
// ==========================================
// 13. SECTION E — SỔ TAY KÝ ỨC (MEMORY COLLECTION)
// ==========================================
const MemoryCollectionSection = () => {
  const {
    isNightMode,
    collectedLandmarks,
    collectedFoods,
resetAllProgress,
    completionPct,
  } = useContext(QuestContext);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <section id="memories" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText="HÀNH TRANG KÝ ỨC"
        badgeBg="#F4C95D"
        badgeTextColor="#252B36"
        title="SỔ TAY KÝ ỨC HÀ NỘI"
        subtitle="Bộ sưu tập các địa danh, món ăn và kỷ vật phố cổ bạn đã mở khóa (lưu tự động trên trình duyệt)."
        align="left"
        isNightMode={isNightMode}
        rightSlot={
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-4 py-2 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[22px] leading-none uppercase">
              HOÀN THÀNH: {completionPct}%
            </span>
            <button
              onClick={() => {
                if (confirmReset) {
                  resetAllProgress();
                  setConfirmReset(false);
                } else {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 3500);
                }
              }}
              className={`px-4 py-2 rounded-2xl border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase transition-colors ${
                confirmReset
                  ? 'bg-[#C94C3A] text-[#FFF1D0]'
                  : 'bg-[#FFFDF7] text-[#252B36] hover:bg-gray-200'
              }`}
            >
              {confirmReset ? 'NHẤN LẦN NỮA ĐỂ XÁC NHẬN XÓA!' : 'ĐẶT LẠI TIẾN TRÌNH'}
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
          1. BỘ SƯU TẬP KÝ ỨC ĐỊA DANH ({collectedLandmarks.length}/{LANDMARKS_DATA.length})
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
          2. BỘ SƯU TẬP ẨM THỰC HÀ NỘI ({collectedFoods.length}/{FOODS_DATA.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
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
                    {unlocked ? '✓ ĐÃ THƯỞNG THỨC' : 'CHƯA LƯU'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};


export { MemoryCollectionSection };
