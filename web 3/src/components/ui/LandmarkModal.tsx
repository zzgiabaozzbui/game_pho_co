'use client';
import { useContext } from 'react';
import { QuestContext } from '@/lib/quest-store';
// ==========================================
// 14. LANDMARK DETAIL MODAL
// ==========================================
const LandmarkModal = ({ landmark, onClose }) => {
  const { collectedLandmarks, toggleLandmark } = useContext(QuestContext);
  if (!landmark) return null;

  const isSaved = collectedLandmarks.includes(landmark.id);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
className="max-w-xl w-full rounded-3xl bg-[#FFF1D0] text-[#252B36] border-4 border-[#252B36] shadow-[10px_10px_0px_#252B36] p-6 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[24px] leading-none"
        >
          ✕
        </button>

        <div className="flex items-center gap-3 mb-3 pr-10">
          <span
            className="px-3.5 py-1.5 rounded-xl border-2 border-[#252B36] text-white font-pixel text-[22px] leading-none font-normal"
            style={{ backgroundColor: landmark.cardColor }}
          >
            #{landmark.code}
          </span>
          <div className="min-w-0">
            <h3 className="font-pixel text-[28px] sm:text-[34px] leading-[1.15] tracking-[0.02em] font-normal uppercase">
              {landmark.viName}
            </h3>
            <div className="font-pixel text-[20px] leading-tight text-[#C94C3A]">
              {landmark.enName}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border-2 border-[#252B36] font-pixel text-[20px] leading-[1.3] mb-4">
          <p className="mb-2 text-[#252B36]">{landmark.shortDesc}</p>
          <p className="opacity-90">{landmark.history}</p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => toggleLandmark(landmark.id, landmark.viName)}
            className="flex-1 py-2.5 rounded-2xl bg-[#4F8A62] text-[#FFF1D0] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase"
          >
            {isSaved ? '✓ ĐÃ LƯU TRONG SỔ TAY' : '+ THU THẬP KÝ ỨC NÀY'}
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[22px] leading-none font-normal uppercase"
          >
            ĐÓNG
          </button>
        </div>
      </div>
    </div>
  );
};


export { LandmarkModal };
