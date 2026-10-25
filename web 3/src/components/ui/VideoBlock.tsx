'use client';

import { useRef, useState } from 'react';
import { getAssetById } from './AssetPlaceholder';
import { SOURCE_PLACEHOLDER } from '@/content/sources';

type VideoBlockProps = {
  assetId?: string;
  title?: string;
  subtitle?: string;
};

export function VideoBlock({
  assetId = 'VID_S5_01',
  title = 'Phố đêm Tạ Hiện — Nhịp sống giao thoa',
  subtitle = 'Tư liệu hiện trường (30–45 giây, kèm phụ đề)',
}: VideoBlockProps) {
  const asset = getAssetById(assetId);
  const isReady = asset?.status === 'ready';
  const [isPlaying, setIsPlaying] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleTogglePlay = () => {
    if (isReady && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  return (
    <div className="rounded-3xl bg-[#17213B] text-[#FFF1D0] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <span className="inline-block px-3 py-0.5 rounded-full bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-base uppercase mb-1">
            🎬 VIDEO HIỆN TRƯỜNG · {assetId}
          </span>
          <h3 className="font-pixel text-2xl sm:text-3xl leading-tight uppercase text-[#F4C95D]">
            {title}
          </h3>
          <p className="font-pixel text-lg opacity-85">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-pressed={isPlaying}
            className="min-h-11 px-5 py-2 rounded-2xl bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-xl leading-none uppercase hover:bg-[#FFF1D0] cursor-pointer"
          >
            {isPlaying ? '⏸ TẠM DỪNG VIDEO' : '▶ PHÁT VIDEO PHỐ ĐÊM'}
          </button>

          <button
            type="button"
            onClick={() => setShowCaptions((prev) => !prev)}
            aria-pressed={showCaptions}
            className="min-h-11 px-4 py-2 rounded-2xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-lg leading-none uppercase hover:bg-[#F4C95D] cursor-pointer"
          >
            {showCaptions ? 'CC: BẬT PHỤ ĐỀ' : 'CC: TẮT PHỤ ĐỀ'}
          </button>
        </div>
      </div>

      {/* Video / Poster Frame */}
      <div className="relative w-full min-h-64 sm:min-h-80 rounded-2xl border-3 border-[#252B36] bg-[#0F172A] overflow-hidden flex flex-col justify-between p-4 sm:p-6">
        {isReady && asset?.path ? (
          <video
            ref={videoRef}
            src={asset.path}
            playsInline
            controls
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-cover rounded-xl"
          />
        ) : (
          /* Illustrated Night Street Poster + Clear Placeholder Label */
          <>
            {/* Hanging glowing lanterns inside poster */}
            <div
              aria-hidden="true"
              className="flex items-center justify-around py-2 pointer-events-none"
            >
              {[0, 1, 2, 3, 4].map((idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className="w-0.5 h-4 bg-[#F4C95D]/60" />
                  <div
                    className={`w-6 h-7 rounded-md border-2 border-[#252B36] ${
                      idx % 2 === 0 ? 'bg-[#C94C3A]' : 'bg-[#F4C95D]'
                    } shadow-[0_0_12px_#F4C95D]`}
                  />
                </div>
              ))}
            </div>

            {/* Center Play Button + Placeholder Notice */}
            <div className="my-auto flex flex-col items-center text-center z-10 py-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Tạm dừng video phố đêm' : 'Phát video phố đêm'}
                className="min-w-16 min-h-16 px-6 py-3 rounded-2xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#FFF1D0] shadow-[4px_4px_0px_#252B36] font-pixel text-2xl uppercase hover:bg-[#F4C95D] hover:text-[#252B36] transition-colors cursor-pointer mb-3"
              >
                {isPlaying ? '⏸ ĐANG MÔ PHỎNG KHUNG HÌNH' : '▶ BẤM PHÁT VIDEO (30–45S)'}
              </button>

              <div className="px-4 py-2.5 rounded-2xl bg-[#FFF1D0] text-[#252B36] border-2 border-dashed border-[#252B36] max-w-lg">
                <p className="font-pixel text-xl sm:text-2xl font-bold text-[#C94C3A] leading-tight">
                  VIDEO S5_01 — chờ nhóm tự quay (30–45s + phụ đề)
                </p>
                <p className="font-pixel text-base sm:text-lg leading-snug mt-0.5">
                  Cảnh phố đêm Tạ Hiện: ánh đèn vàng trên mái ngói cổ, фасаde Á–Âu và nhịp sống hôm nay
                </p>
                {asset?.path && (
                  <code className="block mt-1 font-mono text-xs opacity-75">
                    {asset.path}
                  </code>
                )}
              </div>
            </div>

            {/* Subtitle Track Bar */}
            {showCaptions && (
              <div
                role="region"
                aria-label="Phụ đề video"
                className="relative z-10 mx-auto w-full max-w-2xl px-4 py-2 rounded-xl bg-black/80 text-[#FFF1D0] border border-[#F4C95D]/60 text-center font-pixel text-lg sm:text-xl"
              >
                <span className="text-[#F4C95D] mr-2">[Phụ đề]:</span>
                <span>
                  “Cả ba lớp thời gian cùng thức giấc trong một đêm phố cổ hôm nay.” ({SOURCE_PLACEHOLDER})
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
