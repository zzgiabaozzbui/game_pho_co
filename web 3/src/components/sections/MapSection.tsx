'use client';
import { useContext, useEffect, useRef, useState } from 'react';
import { QuestContext } from '@/lib/quest-store';
import { LANDMARKS_DATA, type StoryLayer } from '@/content/landmarks';
import { LAYERS, MAP_COPY, STORY } from '@/content/story';
import { TIMELINE } from '@/content/timeline';
import { filterLandmarksByLayer } from '@/lib/layers';
import { SectionHeading } from '@/components/ui/SectionHeading';
// ==========================================
// 10. SECTION B — INTERACTIVE ILLUSTRATED PIXEL MAP
// ==========================================
const InteractiveMapSection = ({ onSelectLandmark, highlightedMapId }) => {
const { isNightMode, collectedLandmarks, toggleLandmark } = useContext(QuestContext);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [activeLayer, setActiveLayer] = useState<StoryLayer>('co');
  const [activeMoment, setActiveMoment] = useState<string>(TIMELINE[0].id);
  const pinchDistance = useRef<number | null>(null);

  useEffect(() => {
    const highlighted = LANDMARKS_DATA.find((landmark) => landmark.id === highlightedMapId);
    if (highlighted) {
      setActiveLayer(highlighted.layer);
      setActiveMoment(TIMELINE.find((moment) => moment.layer === highlighted.layer)?.id ?? TIMELINE[0].id);
    }
  }, [highlightedMapId]);

  const handleMouseDown = (e) => {
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;
    setPan({
      x: Math.max(-220, Math.min(220, e.clientX - dragStart.x)),
      y: Math.max(-160, Math.min(160, e.clientY - dragStart.y)),
    });
  };

  const handleMouseUp = () => setDragging(false);

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchDistance.current = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      setDragging(false);
    } else if (e.touches.length === 1) {
      pinchDistance.current = null;
      const t = e.touches[0];
      setDragging(true);
      setDragStart({ x: t.clientX - pan.x, y: t.clientY - pan.y });
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchDistance.current !== null) {
      const distance = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      setZoom((value) => Math.max(0.8, Math.min(1.6, value * distance / pinchDistance.current!)));
      pinchDistance.current = distance;
      return;
    }
    if (!dragging || e.touches.length !== 1) return;
    const t = e.touches[0];
    setPan({
      x: Math.max(-220, Math.min(220, t.clientX - dragStart.x)),
      y: Math.max(-160, Math.min(160, t.clientY - dragStart.y)),
    });
  };

  const resetMap = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const selectLayer = (layer: StoryLayer) => {
    setActiveLayer(layer);
    setActiveMoment(TIMELINE.find((moment) => moment.layer === layer)?.id ?? TIMELINE[0].id);
  };

  return (
    <section id="map" className="relative z-10 py-16 max-w-7xl mx-auto px-4">
      <SectionHeading
        badgeText={MAP_COPY.badge}
        badgeBg="#C94C3A"
        badgeTextColor="#FFF1D0"
        title={MAP_COPY.title}
        subtitle={MAP_COPY.subtitle}
        align="left"
        isNightMode={isNightMode}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.2).toFixed(1)))}
              className="min-h-11 px-4 py-2 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              + {MAP_COPY.zoomIn}
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.2).toFixed(1)))}
              className="min-h-11 px-4 py-2 rounded-xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase hover:bg-[#F4C95D]"
            >
              - {MAP_COPY.zoomOut}
            </button>
            <button
              onClick={resetMap}
              className="min-h-11 px-4 py-2 rounded-xl bg-[#C94C3A] text-[#FFF1D0] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-[20px] leading-none uppercase"
            >
              {MAP_COPY.resetView}
            </button>
          </div>
        }
      />

      <p className="mb-3 font-pixel text-xl">{STORY.s2.instruction}</p>
      <div role="group" aria-label={MAP_COPY.layersLabel} className="flex flex-wrap gap-3 mb-4">
        {LAYERS.map((layer) => (
          <button key={layer.id} type="button" aria-pressed={activeLayer === layer.id}
            onClick={() => selectLayer(layer.id)}
            className={`min-h-11 px-4 py-2 rounded-xl border-3 border-[#252B36] font-pixel text-xl focus-visible:outline-4 focus-visible:outline-[#252B36] ${activeLayer === layer.id ? 'ring-4 ring-[#252B36] font-bold' : ''}`}
            style={{ backgroundColor: layer.color, color: '#252B36' }}>
            {layer.label}
          </button>
        ))}
      </div>
      <div aria-label={MAP_COPY.legendLabel} className="flex flex-wrap gap-4 mb-5 font-pixel text-lg">
        {LAYERS.map((layer) => <span key={layer.id} className="flex items-center gap-2"><span aria-hidden="true" className="w-5 h-5 rounded-full border-2 border-[#252B36]" style={{ backgroundColor: layer.color }} />{layer.label}</span>)}
      </div>
      <div role="group" aria-label={MAP_COPY.timelineLabel} className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
        {TIMELINE.map((moment) => (
          <button key={moment.id} type="button" aria-pressed={activeMoment === moment.id}
            onClick={() => { setActiveMoment(moment.id); setActiveLayer(moment.layer); }}
            className={`min-h-11 p-2 rounded-xl border-2 border-[#252B36] font-pixel text-xl focus-visible:outline-4 focus-visible:outline-[#252B36] ${activeMoment === moment.id ? 'ring-2 ring-[#252B36]' : ''}`}
            style={{ backgroundColor: LAYERS.find((layer) => layer.id === moment.layer)?.color }}>
            {moment.label}{process.env.NODE_ENV === 'development' && !moment.verified && <span className="block text-sm">{MAP_COPY.unverified}</span>}
          </button>
        ))}
      </div>

      {/* Illustrated Map Viewport */}
      <div
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={() => { pinchDistance.current = null; handleMouseUp(); }}
        className="relative w-full h-[540px] rounded-3xl border-4 border-[#252B36] shadow-[8px_8px_0px_#252B36] overflow-hidden cursor-grab active:cursor-grabbing select-none"
        style={{
          backgroundColor: isNightMode ? '#1E2D3D' : '#E9DEC5', touchAction: 'none',
        }}
      >
        <div
          className="w-full h-full relative transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <svg
            viewBox="0 0 1000 540"
            className="w-full h-full"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            {/* Grid Lines */}
            {Array.from({ length: 20 }).map((_, i) => (
              <line
                key={`v-${i}`}
                x1={i * 50}
                y1="0"
                x2={i * 50}
                y2="540"
                stroke="#252B36"
                strokeOpacity="0.08"
                strokeWidth="2"
              />
            ))}
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={`h-${i}`}
                x1="0"
                y1={i * 50}
                x2="1000"
                y2={i * 50}
                stroke="#252B36"
                strokeOpacity="0.08"
                strokeWidth="2"
              />
            ))}

            {/* Historic Street Roads */}
            <rect x="80" y="130" width="820" height="24" fill="#D5C7AA" />
            <rect x="80" y="270" width="820" height="26" fill="#D5C7AA" />
            <rect x="80" y="420" width="820" height="26" fill="#D5C7AA" />
            <rect x="160" y="40" width="28" height="460" fill="#D5C7AA" />
            <rect x="450" y="40" width="28" height="460" fill="#D5C7AA" />
            <rect x="680" y="40" width="28" height="460" fill="#D5C7AA" />

            {/* Hoan Kiem Lake Emerald Water */}
            <rect x="450" y="250" width="230" height="190" rx="24" fill="#252B36" />
            <rect x="456" y="256" width="218" height="178" rx="20" fill="#4F8A62" />
            <rect x="470" y="270" width="190" height="150" rx="14" fill="#75C9C3" />
            <rect x="595" y="290" width="52" height="12" fill="#C94C3A" />
            <rect x="520" y="340" width="50" height="32" rx="10" fill="#4F8A62" />
          </svg>

          {/* Interactive Landmark Hotspots */}
          {filterLandmarksByLayer(LANDMARKS_DATA, activeLayer).map((lm) => {
            const isVisited = collectedLandmarks.includes(lm.id);
            const isHighlighted = highlightedMapId === lm.id;
            return (
              <button
                key={lm.id}
                onClick={(e) => {
                  e.stopPropagation();
toggleLandmark(lm.id, lm.viName);
                  onSelectLandmark(lm);
                }}
                style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                className={`absolute min-h-11 min-w-11 -translate-y-1/2 group focus-visible:outline-4 focus-visible:outline-[#252B36] ${lm.x < 35 ? '' : lm.x > 60 ? '-translate-x-full' : '-translate-x-1/2'} ${
                  isHighlighted ? 'z-30 animate-bounce' : 'z-20'
                }`}
              >
                <div
                  className={`w-max max-w-[140px] sm:max-w-[280px] min-h-11 px-2 sm:px-3 py-1.5 rounded-2xl border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] flex items-start gap-1 sm:gap-2 transition-transform group-hover:scale-110 ${
                    isHighlighted ? 'ring-4 ring-[#F4C95D] scale-110' : ''
                  }`}
                  style={{
                    backgroundColor: LAYERS.find((layer) => layer.id === lm.layer)?.color,
                    color: '#252B36',
                  }}
                >
                  <span className="shrink-0 px-1.5 py-0.5 rounded-md bg-black/30 font-pixel text-[17px] leading-none">
                    {lm.code}
                  </span>
                  <span className="min-w-0 font-pixel text-[16px] sm:text-[19px] md:text-[21px] leading-none uppercase whitespace-normal break-words text-left">
                    {lm.viName}
                  </span>
                  {isVisited && <span>✓</span>}
                  {process.env.NODE_ENV === 'development' && !lm.verified && <span className="text-sm">{MAP_COPY.unverified}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};


export { InteractiveMapSection };
