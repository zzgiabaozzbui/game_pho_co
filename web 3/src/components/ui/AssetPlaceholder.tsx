'use client';

import { ASSETS, type StoryAsset } from '@/content/assets';

type AssetPlaceholderProps = {
  assetId: string;
  label?: string;
  sublabel?: string;
  className?: string;
};

const KIND_BADGE: Record<StoryAsset['kind'], string> = {
  image: 'ẢNH TƯ LIỆU',
  video: 'VIDEO HIỆN TRƯỜNG',
  audio: 'ÂM THANH HIỆN TRƯỜNG',
};

const KIND_WAIT: Record<StoryAsset['kind'], string> = {
  image: 'chờ nhóm chụp / sưu tầm',
  video: 'chờ nhóm tự quay (30–45s + phụ đề)',
  audio: 'chờ nhóm tự thu (10–15s)',
};

export function getAssetById(assetId: string): StoryAsset | undefined {
  return ASSETS.find((item) => item.id === assetId);
}

export function AssetPlaceholder({
  assetId,
  label,
  sublabel,
  className = '',
}: AssetPlaceholderProps) {
  const asset = getAssetById(assetId);
  const kind = asset?.kind ?? 'image';
  const shortId = assetId.replace(/^(IMG|VID|AUD)_/, '');
  const prefix = kind === 'video' ? 'VIDEO' : kind === 'audio' ? 'AUDIO' : 'ẢNH';

  return (
    <div
      role="img"
      aria-label={`${prefix} ${shortId} — ${label ?? KIND_WAIT[kind]}`}
      className={`relative overflow-hidden rounded-2xl border-3 border-dashed border-[#252B36] bg-[#FFF1D0] text-[#252B36] p-4 flex flex-col items-center justify-center text-center select-none ${className}`}
    >
      {/* Subtle pixel grid pattern */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(#252B36 1.5px, transparent 1.5px)',
          backgroundSize: '12px 12px',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-1.5 max-w-md">
        <span className="px-2.5 py-0.5 rounded-md bg-[#252B36] text-[#F4C95D] font-pixel text-base uppercase tracking-wider">
          {KIND_BADGE[kind]} · {assetId}
        </span>

        <p className="font-pixel text-xl sm:text-2xl font-bold leading-snug text-[#C94C3A]">
          {prefix} {shortId} — {KIND_WAIT[kind]}
        </p>

        {label && (
          <p className="font-pixel text-lg sm:text-xl leading-snug text-[#252B36]">
            {label}
          </p>
        )}

        {sublabel && (
          <p className="font-pixel text-base opacity-75 leading-tight">
            {sublabel}
          </p>
        )}

        {asset?.path && (
          <code className="mt-1 px-2 py-0.5 rounded bg-black/10 font-mono text-xs text-[#252B36]/80 break-all">
            {asset.path}
          </code>
        )}
      </div>
    </div>
  );
}
