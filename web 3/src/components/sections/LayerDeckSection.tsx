'use client';

import { useContext, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { LAYERS, MAP_COPY, STORY } from '@/content/story';
import { filterLandmarksByLayer } from '@/lib/layers';
import {
  LandmarkCardSprite,
  PixelNhaThoLon,
  PixelTrangTienPlaza,
} from '@/components/pixel/LandmarkSprites';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { AssetPlaceholder } from '@/components/ui/AssetPlaceholder';
import { ImageCompare } from '@/components/ui/ImageCompare';

const S3_ASSET_MAP: Record<string, string> = {
  den_bach_ma: 'IMG_S3_01',
  cot_co: 'IMG_S3_02',
  cau_the_huc: 'IMG_S3_03',
};

type DeckProps = {
  onSelectLandmark: (landmark: (typeof LANDMARKS_DATA)[number]) => void;
  onJumpToMap: (landmark: (typeof LANDMARKS_DATA)[number]) => void;
};

// ==========================================
// S3 — LỚP 1: THĂNG LONG CỔ (3 THẺ LẬT 3D + ẢNH THẬT / PLACEHOLDER)
// ==========================================
const StreetDeckSection = ({ onSelectLandmark, onJumpToMap }: DeckProps) => {
  const { isNightMode, collectedLandmarks, toggleLandmark } = useContext(QuestContext);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);

  const ancientLandmarks = filterLandmarksByLayer(LANDMARKS_DATA, 'co');
  const layerMeta = LAYERS.find((l) => l.id === 'co')!;

  const toggleFlip = (landmark: (typeof LANDMARKS_DATA)[number]) => {
    toggleLandmark(landmark.id, landmark.viName);
    setFlippedIds((prev) =>
      prev.includes(landmark.id)
        ? prev.filter((id) => id !== landmark.id)
        : [...prev, landmark.id]
    );
  };

  return (
    <section id="deck" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText={`S3 · LỚP 1 — ${layerMeta.label.toUpperCase()}`}
        badgeBg={layerMeta.color}
        badgeTextColor="#FFF1D0"
        title={STORY.s3.headline}
        subtitle={`${STORY.s3.lead} — ${STORY.s3.instruction}.`}
        align="center"
        isNightMode={isNightMode}
      />

      {/* Instruction & Progress Bar for Layer 1 */}
      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-4 sm:p-5 mb-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="px-3.5 py-1 rounded-full border-2 border-[#252B36] text-[#FFF1D0] font-pixel text-lg leading-none uppercase"
            style={{ backgroundColor: layerMeta.color }}
          >
            3 DI TÍCH LỚP CỔ
          </span>
          <span className="font-pixel text-xl sm:text-2xl">
            {STORY.s3.instruction} (mặt trước: đồ họa pixel · mặt sau: câu chuyện & ảnh thực địa)
          </span>
        </div>

        <span className="font-pixel text-xl text-[#C94C3A] font-bold">
          Đã lật {flippedIds.length} / {ancientLandmarks.length} thẻ
        </span>
      </div>

      {/* 3 Flip Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {ancientLandmarks.map((lm) => {
          const isFlipped = flippedIds.includes(lm.id);
          const isSaved = collectedLandmarks.includes(lm.id);
          const assetId = S3_ASSET_MAP[lm.id] ?? 'IMG_S3_01';

          return (
            <article
              key={lm.id}
              className="rounded-3xl border-4 border-[#252B36] shadow-[6px_6px_0px_#252B36] p-5 flex flex-col justify-between transition-all duration-300 relative overflow-hidden"
              style={{
                backgroundColor: isFlipped ? '#FFFDF7' : lm.cardColor,
                color: isFlipped ? '#252B36' : '#FFF1D0',
              }}
            >
              {/* Top Row: Code + Layer Badge + Saved Status */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-pixel text-[22px] leading-none ${
                      isFlipped
                        ? 'bg-[#C94C3A] text-[#FFF1D0] border-[#252B36]'
                        : 'bg-white/25 text-[#FFF1D0] border-white/60'
                    }`}
                  >
                    {lm.code}
                  </span>
                  {process.env.NODE_ENV === 'development' && !lm.verified && (
                    <span className="px-2 py-0.5 rounded bg-[#252B36] text-[#F4C95D] font-pixel text-sm leading-none">
                      {MAP_COPY.unverified}
                    </span>
                  )}
                </div>

                <span
                  className={`px-3 py-1 rounded-full border-2 border-[#252B36] font-pixel text-[17px] leading-none uppercase ${
                    isSaved
                      ? 'bg-[#4F8A62] text-[#FFF1D0]'
                      : 'bg-[#FFF1D0] text-[#252B36]'
                  }`}
                >
                  {isSaved ? '✓ ĐÃ LƯU KÝ ỨC' : '★ CHƯA LẬT'}
                </span>
              </div>

              {/* Card Title */}
              <div className="mb-3">
                <h3
                  className="font-pixel text-[26px] sm:text-[30px] leading-[1.1] tracking-[0.02em] font-normal uppercase mb-0.5"
                  style={
                    isFlipped ? undefined : { textShadow: '2px 2px 0px #252B36' }
                  }
                >
                  {lm.viName}
                </h3>
                <div className="font-pixel text-[18px] leading-tight opacity-85">
                  {lm.enName} · {lm.areaTag}
                </div>
              </div>

              {/* Card Body: Front vs Back */}
              {!isFlipped ? (
                /* FRONT FACE: Pixel Sprite + Short Desc */
                <div className="my-2 flex-1 flex flex-col justify-between">
                  <div
                    onClick={() => toggleFlip(lm)}
                    className="h-44 rounded-2xl bg-black/20 border-2 border-white/30 flex items-center justify-center p-3 cursor-pointer hover:scale-[1.02] transition-transform"
                  >
                    <LandmarkCardSprite id={lm.id} isNightMode={isNightMode} />
                  </div>

                  <p className="mt-3 font-pixel text-xl leading-snug opacity-95">
                    {lm.shortDesc}
                  </p>

                  <div className="mt-3 py-1.5 px-3 rounded-xl bg-black/25 border border-white/20 font-pixel text-[18px] leading-none flex items-center justify-between gap-2">
                    <span className="truncate">🏛 {lm.culturalTag}</span>
                    <span className="px-2 py-0.5 rounded bg-white/20 text-[#FFF1D0] shrink-0">
                      Lớp 1 · Cổ
                    </span>
                  </div>
                </div>
              ) : (
                /* BACK FACE: Real Photo / Placeholder + Historical Story */
                <div className="my-2 flex-1 flex flex-col justify-between gap-3">
                  <AssetPlaceholder
                    assetId={assetId}
                    label={`Ảnh thực địa: ${lm.viName}`}
                    className="min-h-40"
                  />

                  <div className="p-3.5 rounded-2xl bg-[#FFF1D0] border-2 border-[#252B36] font-pixel text-xl leading-snug text-[#252B36]">
                    {lm.history}
                  </div>
                </div>
              )}

              {/* Action Buttons (all >= 44px tap targets) */}
              <div className="mt-4 pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleFlip(lm)}
                  aria-pressed={isFlipped}
                  className={`min-h-11 w-full py-2.5 px-4 rounded-2xl border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-xl leading-none uppercase transition-colors cursor-pointer ${
                    isFlipped
                      ? 'bg-[#C94C3A] text-[#FFF1D0] hover:bg-[#252B36]'
                      : 'bg-[#F4C95D] text-[#252B36] hover:bg-[#FFF1D0]'
                  }`}
                >
                  {isFlipped
                    ? '↺ ÚP THẺ VỀ MẶT TRƯỚC'
                    : '↻ LẬT THẺ ĐỂ ĐỌC CHUYỆN'}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectLandmark(lm)}
                    className="min-h-11 py-2 px-3 rounded-xl bg-[#FFF1D0] text-[#252B36] border-2 border-[#252B36] font-pixel text-[18px] leading-none uppercase hover:bg-[#F4C95D] cursor-pointer"
                  >
                    PHÓNG TO CHI TIẾT
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToMap(lm)}
                    className="min-h-11 py-2 px-3 rounded-xl bg-[#252B36] text-[#FFF1D0] border-2 border-[#252B36] font-pixel text-[18px] leading-none uppercase hover:bg-black cursor-pointer"
                  >
                    ĐỊNH VỊ BẢN ĐỒ →
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

// ==========================================
// S4 — LỚP 2: GIAO THOA Á–ÂU (SO SÁNH XƯA/NAY + 5 ĐỊA DANH LỚP 2)
// ==========================================
const EastWestLayerSection = ({ onSelectLandmark, onJumpToMap }: DeckProps) => {
  const { isNightMode, collectedLandmarks, toggleLandmark } = useContext(QuestContext);
  const [expandedId, setExpandedId] = useState<string>('nha_tho_lon');

  const eastWestLandmarks = filterLandmarksByLayer(LANDMARKS_DATA, 'a_au');
  const layerMeta = LAYERS.find((l) => l.id === 'a_au')!;

  return (
    <section
      id="s4"
      className="relative z-10 py-16 max-w-7xl mx-auto px-4 border-t-4 border-dashed border-[#252B36]/30"
    >
      {/* Layer Transition Band: Ancient Thang Long (Layer 1) → East-West Crossroads (Layer 2) */}
      <div className="layer-transition-band mb-10 rounded-2xl border-3 border-[#252B36] bg-[#FFFDF7] p-3.5 sm:p-4 shadow-[4px_4px_0px_#252B36] flex flex-wrap items-center justify-center gap-2 sm:gap-4 font-pixel text-lg sm:text-xl text-[#252B36]">
        <span className="px-3 py-1 rounded-full border-2 border-[#252B36] bg-[#C94C3A] text-[#FFF1D0] uppercase">
          Lớp 1 · Thăng Long cổ
        </span>
        <span aria-hidden="true" className="text-2xl font-bold">
          ⟶
        </span>
        <span className="px-3 py-1 rounded-full border-2 border-[#252B36] bg-[#E5A93C] text-[#252B36] font-bold uppercase">
          Lớp 2 · Giao thoa Á–Âu
        </span>
        <span className="opacity-80">
          (Đi dọc cùng một con phố, bước sang thế kỷ 19–20)
        </span>
      </div>

      <SectionHeading
        badgeText={`S4 · LỚP 2 — ${layerMeta.label.toUpperCase()}`}
        badgeBg={layerMeta.color}
        badgeTextColor="#252B36"
        title={STORY.s4.headline}
        subtitle={`${STORY.s4.lead} — ${STORY.s4.instruction}.`}
        align="left"
        isNightMode={isNightMode}
      />

      {/* Part 1: 2 Side-by-Side Past vs Present ImageCompare Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
        <ImageCompare
          title="Nhà Thờ Lớn Hà Nội"
          subtitle="Khánh thành 1886 · Kiến trúc Gothic Pháp giữa phố Nhà Chung"
          oldAssetId="IMG_S4_01_old"
          newAssetId="IMG_S4_01_new"
          oldEraLabel="XƯA (1886)"
          newEraLabel="NAY"
          renderOldGraphic={() => (
            <div className="w-28">
              <PixelNhaThoLon isNightMode={false} />
            </div>
          )}
          renderNewGraphic={() => (
            <div className="w-28">
              <PixelNhaThoLon isNightMode={isNightMode} />
            </div>
          )}
        />

        <ImageCompare
          title="Tràng Tiền Plaza (Nhà Godard)"
          subtitle="Từ nhà bách hóa Godard 1901 đến góc phố Hàng Khay – Tràng Tiền hôm nay"
          oldAssetId="IMG_S4_02_old"
          newAssetId="IMG_S4_02_new"
          oldEraLabel="XƯA (1901)"
          newEraLabel="NAY"
          renderOldGraphic={() => (
            <div className="w-28">
              <PixelTrangTienPlaza isNightMode={false} />
            </div>
          )}
          renderNewGraphic={() => (
            <div className="w-28">
              <PixelTrangTienPlaza isNightMode={isNightMode} />
            </div>
          )}
        />
      </div>

      {/* Part 2: Editorial Dossier Layout for the 5 East-West Landmarks (Distinct layout from S3) */}
      <div className="rounded-3xl bg-[#FFFDF7] text-[#252B36] border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b-2 border-[#252B36]">
          <div>
            <h3 className="font-pixel text-2xl sm:text-3xl uppercase">
              5 CÔNG TRÌNH GIAO THOA Á–ÂU TRÊN CÙNG PHỐ CỔ
            </h3>
            <p className="font-pixel text-lg opacity-80">
              Chạm vào từng địa danh để mở hồ sơ kiến trúc và lưu vào Sổ tay ký ức
            </p>
          </div>
          <span
            className="px-3.5 py-1 rounded-full border-2 border-[#252B36] font-pixel text-lg uppercase text-[#252B36]"
            style={{ backgroundColor: layerMeta.color }}
          >
            Lớp 2 · 5 địa danh
          </span>
        </div>

        <div className="space-y-4">
          {eastWestLandmarks.map((lm) => {
            const isExpanded = expandedId === lm.id;
            const isSaved = collectedLandmarks.includes(lm.id);

            return (
              <div
                key={lm.id}
                className={`rounded-2xl border-3 border-[#252B36] transition-all overflow-hidden ${
                  isExpanded
                    ? 'bg-[#FFF1D0] shadow-[4px_4px_0px_#252B36]'
                    : 'bg-white hover:bg-[#FFF1D0]/60'
                }`}
              >
                {/* Horizontal Summary Bar */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => {
                    toggleLandmark(lm.id, lm.viName);
                    setExpandedId(isExpanded ? '' : lm.id);
                  }}
                  className="w-full min-h-14 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-10 h-10 shrink-0 rounded-xl border-2 border-[#252B36] flex items-center justify-center font-pixel text-xl text-white"
                      style={{ backgroundColor: lm.cardColor }}
                    >
                      {lm.code}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-pixel text-2xl sm:text-3xl leading-none uppercase">
                          {lm.viName}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#252B36] font-pixel text-base leading-none">
                          {lm.culturalTag} · {lm.areaTag}
                        </span>
                        {process.env.NODE_ENV === 'development' && !lm.verified && (
                          <span className="px-2 py-0.5 rounded bg-[#252B36] text-[#F4C95D] font-pixel text-sm leading-none">
                            {MAP_COPY.unverified}
                          </span>
                        )}
                      </div>
                      <p className="font-pixel text-lg opacity-85 truncate mt-0.5">
                        {lm.shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full border-2 border-[#252B36] font-pixel text-base uppercase ${
                        isSaved
                          ? 'bg-[#4F8A62] text-[#FFF1D0]'
                          : 'bg-[#F4C95D] text-[#252B36]'
                      }`}
                    >
                      {isSaved ? '✓ ĐÃ LƯU' : '+ MỞ HỒ SƠ'}
                    </span>
                    <span className="font-pixel text-2xl px-1">
                      {isExpanded ? '▲' : '▼'}
                    </span>
                  </div>
                </button>

                {/* Expanded Dossier Content */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-2 border-t-2 border-dashed border-[#252B36]/40 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <div className="h-36 rounded-2xl bg-[#252B36]/10 border-2 border-[#252B36] flex items-center justify-center p-3">
                      <LandmarkCardSprite id={lm.id} isNightMode={isNightMode} />
                    </div>

                    <div className="md:col-span-2 flex flex-col justify-between gap-3">
                      <p className="font-pixel text-xl leading-snug">
                        {lm.history}
                      </p>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectLandmark(lm)}
                          className="min-h-11 px-4 py-2 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-2 border-[#252B36] shadow-[2px_2px_0px_#252B36] font-pixel text-lg uppercase cursor-pointer"
                        >
                          XEM THẺ KÝ ỨC CHI TIẾT
                        </button>
                        <button
                          type="button"
                          onClick={() => onJumpToMap(lm)}
                          className="min-h-11 px-4 py-2 rounded-xl bg-[#252B36] text-[#FFF1D0] border-2 border-[#252B36] shadow-[2px_2px_0px_#252B36] font-pixel text-lg uppercase cursor-pointer"
                        >
                          ĐỊNH VỊ TRÊN BẢN ĐỒ →
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export { StreetDeckSection, EastWestLayerSection };
