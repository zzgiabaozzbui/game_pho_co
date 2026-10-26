'use client';

import { useRef, useState } from 'react';
import { getAssetById } from './AssetPlaceholder';

type ImageCompareProps = {
  title: string;
  subtitle?: string;
  oldAssetId: string;
  newAssetId: string;
  oldEraLabel?: string;
  newEraLabel?: string;
  oldCaption?: string;
  newCaption?: string;
  renderOldGraphic?: () => React.ReactNode;
  renderNewGraphic?: () => React.ReactNode;
};

export function ImageCompare({
  title,
  subtitle,
  oldAssetId,
  newAssetId,
  oldEraLabel = 'XƯA',
  newEraLabel = 'NAY',
  oldCaption = 'chờ ảnh tư liệu (public domain / CC)',
  newCaption = 'chờ ảnh nhóm tự chụp cùng góc máy',
  renderOldGraphic,
  renderNewGraphic,
}: ImageCompareProps) {
  const [position, setPosition] = useState(50);
  const [stackFallback, setStackFallback] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const oldAsset = getAssetById(oldAssetId);
  const newAsset = getAssetById(newAssetId);
  const oldShortId = oldAssetId.replace(/^IMG_/, '');
  const newShortId = newAssetId.replace(/^IMG_/, '');

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(5, Math.min(95, Math.round(pct))));
  };

  const renderSlot = (
    asset: typeof oldAsset,
    shortId: string,
    eraLabel: string,
    caption: string,
    isOld: boolean,
    customGraphic?: () => React.ReactNode
  ) => {
    const isReady = asset?.status === 'ready';
    return (
      <div
        className={`w-full h-full relative flex flex-col items-center justify-between p-4 select-none ${
          isOld
            ? 'bg-[#D9C7A3] text-[#252B36]'
            : 'bg-[#FFF1D0] text-[#252B36]'
        }`}
        style={
          isOld
            ? {
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(37,43,54,0.06) 0px, rgba(37,43,54,0.06) 2px, transparent 2px, transparent 6px)',
              }
            : undefined
        }
      >
        {/* Top corner badge: OLD pinned left, NEW pinned right so they never collide in split mode */}
        <div
          className={`w-full flex items-center gap-2 z-10 ${
            isOld ? 'justify-start' : 'justify-end'
          }`}
        >
          <span
            className={`px-3 py-1 rounded-full border-2 border-[#252B36] font-pixel text-base sm:text-lg leading-none uppercase shadow-[2px_2px_0px_#252B36] ${
              isOld
                ? 'bg-[#252B36] text-[#F4C95D]'
                : 'bg-[#C94C3A] text-[#FFF1D0]'
            }`}
          >
            {eraLabel}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-white/90 border border-[#252B36] font-pixel text-xs sm:text-sm">
            {asset?.id ?? shortId}
          </span>
        </div>

        {/* Center visual or real image */}
        <div className="my-auto flex flex-col items-center justify-center text-center z-10 py-1">
          {isReady && asset?.path ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset.path}
              alt={`${title} — ${eraLabel}`}
              className="max-h-44 w-auto object-contain rounded-xl border-2 border-[#252B36]"
            />
          ) : (
            <>
              {customGraphic && (
                <div
                  className={`mb-1 ${
                    isOld ? 'sepia contrast-125 opacity-85' : ''
                  }`}
                >
                  {customGraphic()}
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom corner placeholder notice: OLD pinned bottom-left, NEW pinned bottom-right */}
        <div
          className={`w-full flex z-10 ${
            isOld ? 'justify-start text-left' : 'justify-end text-right'
          }`}
        >
          {isReady ? (
            (asset?.credit || asset?.license) && <div className="px-2.5 py-1 rounded-xl bg-white/95 border-2 border-dashed border-[#252B36] max-w-[46%]">
              <p className="font-pixel text-xs leading-tight">{[asset.credit, asset.license].filter(Boolean).join(' · ')}</p>
            </div>
          ) : <div className="px-2.5 py-1 rounded-xl bg-white/95 border-2 border-dashed border-[#252B36] max-w-[46%]">
            <p className="font-pixel text-sm sm:text-base font-bold text-[#C94C3A] leading-tight">ẢNH {shortId} — {caption}</p>
          </div>}
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-4 sm:p-5 flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-pixel text-2xl sm:text-3xl leading-tight uppercase text-[#252B36]">
            {title}
          </h3>
          {subtitle && (
            <p className="font-pixel text-lg opacity-85 leading-snug">
              {subtitle}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setStackFallback((prev) => !prev)}
          className="min-h-11 px-3.5 py-1.5 rounded-xl bg-[#FFF1D0] text-[#252B36] border-2 border-[#252B36] shadow-[2px_2px_0px_#252B36] hover:bg-[#F4C95D] font-pixel text-base sm:text-lg leading-none uppercase cursor-pointer"
        >
          {stackFallback ? '⇄ CHẾ ĐỘ KÉO SO SÁNH' : '⇅ XẾP DỌC 2 ẢNH'}
        </button>
      </div>

      {stackFallback ? (
        /* Vertical stacked fallback for small screens or user preference */
        <div className="grid grid-cols-1 gap-3">
          <div className="h-64 rounded-2xl border-3 border-[#252B36] overflow-hidden">
            {renderSlot(
              oldAsset,
              oldShortId,
              oldEraLabel,
              oldCaption,
              true,
              renderOldGraphic
            )}
          </div>
          <div className="h-64 rounded-2xl border-3 border-[#252B36] overflow-hidden">
            {renderSlot(
              newAsset,
              newShortId,
              newEraLabel,
              newCaption,
              false,
              renderNewGraphic
            )}
          </div>
        </div>
      ) : (
        /* Interactive Split Comparison View */
        <div>
          <div
            ref={containerRef}
            onPointerDown={(e) => {
              setIsDragging(true);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!isDragging) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            onPointerLeave={() => setIsDragging(false)}
            className="relative w-full h-72 sm:h-80 rounded-2xl border-3 border-[#252B36] overflow-hidden cursor-ew-resize select-none"
            style={{ touchAction: 'pan-y' }}
          >
            {/* Base layer: NEW (right side / full width underneath) */}
            <div className="absolute inset-0">
              {renderSlot(
                newAsset,
                newShortId,
                newEraLabel,
                newCaption,
                false,
                renderNewGraphic
              )}
            </div>

            {/* Clipped top layer: OLD (left side up to position%) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              {renderSlot(
                oldAsset,
                oldShortId,
                oldEraLabel,
                oldCaption,
                true,
                renderOldGraphic
              )}
            </div>

            {/* Vertical Divider Line + Handle */}
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-1 bg-[#252B36] pointer-events-none z-20"
              style={{ left: `${position}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#F4C95D] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] flex items-center justify-center font-pixel text-xl font-bold">
                ↔
              </div>
            </div>
          </div>

          {/* Accessible Keyboard + Touch Range Control & Quick Presets */}
          <div className="mt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <label className="flex-1 flex items-center gap-2.5 font-pixel text-lg">
              <span className="shrink-0 uppercase">Kéo xưa ↔ nay:</span>
              <input
                type="range"
                min={5}
                max={95}
                step={1}
                value={position}
                aria-label={`Kéo thanh so sánh xưa và nay: ${title}`}
                onChange={(e) => setPosition(Number(e.target.value))}
                className="w-full h-11 accent-[#C94C3A] cursor-pointer"
              />
              <span className="w-12 text-right font-bold">{position}%</span>
            </label>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setPosition(88)}
                className="min-h-11 px-3 py-1 rounded-xl border-2 border-[#252B36] bg-[#D9C7A3] text-[#252B36] font-pixel text-base uppercase cursor-pointer"
              >
                XEM XƯA
              </button>
              <button
                type="button"
                onClick={() => setPosition(50)}
                className="min-h-11 px-3 py-1 rounded-xl border-2 border-[#252B36] bg-[#F4C95D] text-[#252B36] font-pixel text-base uppercase cursor-pointer"
              >
                50 / 50
              </button>
              <button
                type="button"
                onClick={() => setPosition(12)}
                className="min-h-11 px-3 py-1 rounded-xl border-2 border-[#252B36] bg-[#C94C3A] text-[#FFF1D0] font-pixel text-base uppercase cursor-pointer"
              >
                XEM NAY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
