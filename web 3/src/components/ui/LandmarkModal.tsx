'use client';

import { useContext } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LAYERS, MAP_COPY } from '@/content/story';
import { AssetPlaceholder } from './AssetPlaceholder';

const LANDMARK_ASSET_MAP: Record<string, string> = {
  dinh_kim_ngan: 'IMG_S3_01',
  hang_dong: 'IMG_S3_02',
  hang_ma: 'IMG_S3_03',
};

const LandmarkModal = ({ landmark, onClose }) => {
  const { collectedLandmarks, toggleLandmark } = useContext(QuestContext);
  if (!landmark) return null;

  const isSaved = collectedLandmarks.includes(landmark.id);
  const layerObj = LAYERS.find((l) => l.id === landmark.layer);
  const assetId = LANDMARK_ASSET_MAP[landmark.id];

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={landmark.viName}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-xl w-full rounded-3xl bg-[#FFF1D0] text-[#252B36] border-4 border-[#252B36] shadow-[10px_10px_0px_#252B36] p-5 sm:p-6 relative my-auto"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hộp thoại"
          className="absolute top-4 right-4 min-w-11 min-h-11 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[24px] leading-none cursor-pointer"
        >
          ✕
        </button>

        <div className="flex items-start gap-3 mb-3 pr-12">
          <span
            className="px-3.5 py-1.5 rounded-xl border-2 border-[#252B36] text-white font-pixel text-[22px] leading-none font-normal shrink-0"
            style={{ backgroundColor: landmark.cardColor }}
          >
            #{landmark.code}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              {layerObj && (
                <span
                  className="px-2.5 py-0.5 rounded-full border border-[#252B36] font-pixel text-base leading-none text-[#252B36]"
                  style={{ backgroundColor: layerObj.color }}
                >
                  {layerObj.label}
                </span>
              )}
              {process.env.NODE_ENV === 'development' && !landmark.verified && (
                <span className="px-2 py-0.5 rounded-md bg-[#252B36] text-[#F4C95D] font-pixel text-sm leading-none">
                  {MAP_COPY.unverified}
                </span>
              )}
            </div>
            <h3 className="font-pixel text-[28px] sm:text-[34px] leading-[1.1] tracking-[0.02em] font-normal uppercase">
              {landmark.viName}
            </h3>
            <div className="font-pixel text-[20px] leading-tight text-[#C94C3A]">
              {landmark.enName}
            </div>
          </div>
        </div>

        {(landmark.photo || assetId) && (
          <div className="mb-4">
            {landmark.photo ? (
              <div className="min-h-36 rounded-2xl border-3 border-dashed border-[#252B36] bg-[#FFF1D0] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={landmark.photo} alt={landmark.viName} className="w-full h-36 object-cover" />
                {landmark.photoCredit && <p className="px-2 py-1 font-pixel text-xs">{landmark.photoCredit}</p>}
              </div>
            ) : <AssetPlaceholder
              assetId={assetId}
              label={`Ảnh thực địa: ${landmark.viName}`}
              className="min-h-36"
            />}
          </div>
        )}

        <div className="p-4 rounded-2xl bg-white border-2 border-[#252B36] font-pixel text-[20px] leading-[1.3] mb-4">
          <p className="mb-2 text-[#252B36]">{landmark.shortDesc}</p>
          <p className="opacity-90">{landmark.history}</p>
        </div>

        {landmark.videoId && (
          <a href={`https://www.youtube.com/watch?v=${landmark.videoId}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 px-6 py-2.5 mb-4 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[20px] leading-none uppercase items-center">
            ▶ XEM VIDEO: {landmark.videoTitle}
          </a>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => toggleLandmark(landmark.id, landmark.viName)}
            className="flex-1 min-h-11 py-2.5 px-4 rounded-2xl bg-[#4F8A62] text-[#FFF1D0] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[20px] sm:text-[22px] leading-none font-normal uppercase cursor-pointer"
          >
            {isSaved ? '✓ ĐÃ ĐÓNG DẤU' : '+ ĐÓNG DẤU ĐIỂM NÀY'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-6 py-2.5 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-[20px] sm:text-[22px] leading-none font-normal uppercase cursor-pointer"
          >
            ĐÓNG
          </button>
        </div>
      </div>
    </div>
  );
};

export { LandmarkModal };
