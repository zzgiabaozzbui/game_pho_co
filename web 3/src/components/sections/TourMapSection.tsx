'use client';

import { useEffect, useRef, useState } from 'react';
import { GAME_URL, HOW_TO_PLAY, MAP_GEO, MAP_SECTION, PALETTE, STOP_KIND_LABEL, TOUR_STOPS, mapsUrl, type StopKind, type TourStop } from '@/content/tour';
import { SECTION_MEDIA, STOP_MEDIA } from '@/content/media';
import { MediaImage } from '@/components/ui/MediaImage';
import { AudioButton } from '@/components/ui/AudioButton';
import { YouTubeEmbed } from '@/components/ui/YouTubeEmbed';

// Phone camera: a portrait window centred on the stop, clamped to the base map.
function followFrame(stop: TourStop) {
  const w = 300;
  const h = 380;
  return {
    x: Math.min(Math.max(stop.x - w / 2, 0), MAP_GEO.width - w),
    y: Math.min(Math.max(stop.y - h / 2, 0), MAP_GEO.height - h),
    w,
    h,
  };
}

export function TourMapSection() {
  const [selected, setSelected] = useState(TOUR_STOPS[0]);
  const [view, setView] = useState<'all' | 'core'>('all');
  const [frame, setFrame] = useState<{ x: number; y: number; w: number; h: number }>(MAP_GEO.views.all);
  const [mapWidth, setMapWidth] = useState(600);
  const [compact, setCompact] = useState(false); // phone: portrait map, camera follows the selected stop
  const svgRef = useRef<SVGSVGElement>(null);
  const frameRef = useRef(frame);
  const kindColor: Record<StopKind, string> = {
    heritage: PALETTE.red, craft: PALETTE.gold, food: PALETTE.moss, rest: '#2E8B8B',
  };
  // Markers keep the same on-screen size (≈30px) whatever the zoom.
  const radius = 15 * (frame.w / mapWidth);
  const hitRadius = Math.max(radius * 1.42, (22 * frame.w) / mapWidth);
  const unit = frame.w / mapWidth;
  const scaleWidth = 200 / MAP_GEO.metersPerUnit;

  useEffect(() => {
    if (window.innerWidth < 640) {
      setCompact(true);
      setView('core');
    }
    const svg = svgRef.current;
    if (!svg) return;
    const observer = new ResizeObserver(() => {
      setMapWidth(svg.clientWidth || 600);
      setCompact(window.innerWidth < 640);
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const target = compact && view === 'core' ? followFrame(selected) : MAP_GEO.views[view];
    const start = frameRef.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frameRef.current = target;
      setFrame(target);
      return;
    }
    let animation = 0;
    let started = 0;
    const tick = (time: number) => {
      if (!started) started = time;
      const progress = Math.min((time - started) / 350, 1);
      const eased = progress * progress * (3 - 2 * progress);
      const next = {
        x: start.x + (target.x - start.x) * eased,
        y: start.y + (target.y - start.y) * eased,
        w: start.w + (target.w - start.w) * eased,
        h: start.h + (target.h - start.h) * eased,
      };
      frameRef.current = next;
      setFrame(next);
      if (progress < 1) animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animation);
  }, [view, compact, selected]);

  const selectStop = (stop: TourStop) => {
    setSelected(stop);
    const core = MAP_GEO.views.core;
    if (!compact && view === 'core' && (stop.x < core.x || stop.x > core.x + core.w || stop.y < core.y || stop.y > core.y + core.h)) setView('all');
  };

  return (
    <section id="tour" className="px-4 py-16 scroll-mt-24" style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss }}>
      <div className="mx-auto max-w-7xl">
        <h2 className="font-pixel text-4xl sm:text-5xl leading-tight uppercase">{MAP_SECTION.title}</h2>
        <p className="mt-2 mb-8 font-pixel text-2xl">{MAP_SECTION.subtitle}</p>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap gap-2">
              {(['all', 'core'] as const).map((mode) => (
                <button key={mode} type="button" aria-pressed={view === mode} onClick={() => {
                  if (mode === 'core' && !compact) {
                    const core = MAP_GEO.views.core;
                    if (selected.x < core.x || selected.x > core.x + core.w || selected.y < core.y || selected.y > core.y + core.h) {
                      setSelected(TOUR_STOPS.find((stop) => stop.x >= core.x && stop.x <= core.x + core.w && stop.y >= core.y && stop.y <= core.y + core.h) ?? selected);
                    }
                  }
                  setView(mode);
                }}
                  className="min-h-11 border-2 px-3 font-pixel text-lg focus-visible:outline-4"
                  style={{ borderColor: PALETTE.moss, backgroundColor: view === mode ? PALETTE.gold : PALETTE.paper }}>
                  {mode === 'all' ? MAP_SECTION.viewAll : compact ? MAP_SECTION.viewFollow : MAP_SECTION.viewCore}
                </button>
              ))}
            </div>
            <div className="overflow-hidden border-4 shadow-[8px_8px_0px_#273746]" style={{ borderColor: PALETTE.moss }}>
              <svg ref={svgRef} className="block w-full h-auto" viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`}
                role="group" aria-label={MAP_SECTION.title}>
                <defs>
                  <marker id="tour-direction" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse" markerUnits="strokeWidth">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill={PALETTE.red} />
                  </marker>
                </defs>
                <image href={MAP_GEO.src} width={MAP_GEO.width} height={MAP_GEO.height} />
                {TOUR_STOPS.slice(1).map((stop, index) => {
                  const from = TOUR_STOPS[index];
                  const dx = stop.x - from.x;
                  const dy = stop.y - from.y;
                  const bend = Math.min(Math.hypot(dx, dy) * 0.12, 35) * (index % 2 ? -1 : 1);
                  const middleX = (from.x + stop.x) / 2 - (dy / Math.hypot(dx, dy)) * bend;
                  const middleY = (from.y + stop.y) / 2 + (dx / Math.hypot(dx, dy)) * bend;
                  const endLength = Math.hypot(stop.x - middleX, stop.y - middleY);
                  const endX = stop.x - ((stop.x - middleX) / endLength) * radius * 1.55;
                  const endY = stop.y - ((stop.y - middleY) / endLength) * radius * 1.55;
                  const arriving = stop.n === selected.n;
                  const leaving = from.n === selected.n;
                  return <path key={stop.n} d={`M ${from.x} ${from.y} Q ${middleX} ${middleY} ${endX} ${endY}`}
                    fill="none" stroke={PALETTE.red} strokeWidth={arriving ? frame.w / 165 : leaving ? frame.w / 260 : frame.w / 410}
                    strokeDasharray={arriving ? undefined : leaving ? `${frame.w / 110} ${frame.w / 160}` : `${frame.w / 170} ${frame.w / 150}`}
                    opacity={arriving ? 1 : leaving ? 0.85 : 0.4} markerEnd="url(#tour-direction)" pointerEvents="none" />;
                })}
                {TOUR_STOPS.map((stop) => {
                  const active = selected.n === stop.n;
                  return <g key={stop.n} role="button" tabIndex={0} aria-label={`${stop.n}. ${stop.name}`} aria-pressed={active}
                    onClick={() => selectStop(stop)}
                    onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectStop(stop); } }}
                    className="cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2">
                    <circle cx={stop.x} cy={stop.y} r={hitRadius} fill="transparent" />
                    {active && <circle cx={stop.x} cy={stop.y} r={radius * 1.42} fill={PALETTE.paper} stroke={PALETTE.red} strokeWidth={frame.w / 275} pointerEvents="none" />}
                    <circle cx={stop.x} cy={stop.y} r={active ? radius * 1.13 : radius} fill={kindColor[stop.kind]}
                      stroke={PALETTE.paper} strokeWidth={frame.w / 410} pointerEvents="none" />
                    <text x={stop.x} y={stop.y} textAnchor="middle" dominantBaseline="central" fontSize={radius * 1.05} fontWeight="bold"
                      fill={stop.kind === 'food' || stop.kind === 'heritage' || stop.kind === 'rest' ? PALETTE.paper : PALETTE.moss} pointerEvents="none">{stop.n}</text>
                  </g>;
                })}
                <g aria-hidden="true" transform={`translate(${frame.x + 24 * unit} ${frame.y + 26 * unit})`}>
                  <path d={`M 0 ${23 * unit} L 0 0 M ${-7 * unit} ${10 * unit} L 0 0 L ${7 * unit} ${10 * unit}`}
                    fill="none" stroke={PALETTE.moss} strokeWidth={2 * unit} />
                  <text y={-5 * unit} textAnchor="middle" fontSize={16 * unit} fontWeight="bold" fill={PALETTE.moss}>B</text>
                </g>
                <g aria-hidden="true" transform={`translate(${frame.x + 16 * unit} ${frame.y + frame.h - 29 * unit})`}>
                  <path d={`M 0 0 H ${scaleWidth} M 0 ${-5 * unit} V ${5 * unit} M ${scaleWidth} ${-5 * unit} V ${5 * unit}`}
                    fill="none" stroke={PALETTE.moss} strokeWidth={2 * unit} />
                  <text x={scaleWidth / 2} y={-8 * unit} textAnchor="middle" fontSize={12 * unit} fontWeight="bold" fill={PALETTE.moss}>200 m</text>
                </g>
                <a href={MAP_GEO.creditUrl} target="_blank" rel="noopener noreferrer" aria-label={MAP_GEO.credit}>
                  <text x={frame.x + frame.w - 8 * unit} y={frame.y + frame.h - 6 * unit} textAnchor="end"
                    fontSize={10 * unit} fill={PALETTE.moss} paintOrder="stroke" stroke={PALETTE.paper} strokeWidth={3 * unit}>{MAP_GEO.credit}</text>
                </a>
              </svg>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" disabled={selected.n === TOUR_STOPS[0].n} onClick={() => selectStop(TOUR_STOPS[selected.n - 2])}
                className="min-h-11 border-2 px-3 font-pixel text-lg disabled:opacity-40 focus-visible:outline-4"
                style={{ borderColor: PALETTE.moss }}>{MAP_SECTION.prevStop}</button>
              <button type="button" disabled={selected.n === TOUR_STOPS[TOUR_STOPS.length - 1].n} onClick={() => selectStop(TOUR_STOPS[selected.n])}
                className="min-h-11 border-2 px-3 font-pixel text-lg disabled:opacity-40 focus-visible:outline-4"
                style={{ borderColor: PALETTE.moss }}>{MAP_SECTION.nextStop}</button>
            </div>
            <div className="mt-4 font-pixel text-lg" aria-label={MAP_SECTION.legend}>
              <span className="mr-3 font-bold">{MAP_SECTION.legend}</span>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {(Object.keys(kindColor) as StopKind[]).map((kind) => <span key={kind} className="inline-flex items-center gap-2"><span className="h-4 w-4 rounded-full border" style={{ backgroundColor: kindColor[kind], borderColor: PALETTE.moss }} />{STOP_KIND_LABEL[kind]}</span>)}
                <span className="inline-flex items-center gap-2"><span className="w-7 border-t-3 border-dashed" style={{ borderColor: PALETTE.red }} />{MAP_SECTION.routeLegend}</span>
              </div>
            </div>
          </div>

          <div className="min-w-0 border-4 p-5 shadow-[6px_6px_0px_#273746]" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.paper }} aria-live="polite">
            <MediaImage mediaKey={STOP_MEDIA[selected.n]?.image} />
            <span className="inline-block border-2 px-3 py-1 font-pixel text-xl" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.gold }}>{selected.n} · {STOP_KIND_LABEL[selected.kind]}</span>
            <h3 className="mt-4 font-pixel text-3xl leading-tight">{selected.name}</h3>
            <dl className="mt-4 space-y-3 font-pixel text-xl leading-snug">
              <div><dt className="font-bold">Giờ</dt><dd>{selected.time}</dd></div>
              <div><dt className="font-bold">Địa chỉ</dt><dd>{selected.address}</dd></div>
              <div><dt className="font-bold">Ghi chú</dt><dd>{selected.n > 1 ? `${MAP_SECTION.legTo} ${selected.n}: ${selected.note}` : selected.note}</dd></div>
            </dl>
            <p className="mt-5 font-pixel text-lg">{selected.rating
              ? `★ ${selected.rating.score} · ${selected.rating.count} ${MAP_SECTION.ratingReviews} · ${MAP_SECTION.ratingLabel}`
              : MAP_SECTION.ratingPending}</p>
            {selected.rating && <p className="font-pixel text-base">{MAP_SECTION.ratingNote}</p>}
            <div className="mt-4 space-y-4">
              <AudioButton key={`audio-${selected.n}`} mediaKey={STOP_MEDIA[selected.n]?.audio} />
              <YouTubeEmbed key={`video-${selected.n}`} mediaKey={STOP_MEDIA[selected.n]?.video} />
            </div>
            <a href={mapsUrl(selected)} target="_blank" rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center border-3 px-4 py-2 font-pixel text-xl shadow-[3px_3px_0px_#273746] focus-visible:outline-4"
              style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.gold }}>{MAP_SECTION.openMaps}</a>
          </div>
        </div>

        <ol className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TOUR_STOPS.map((stop) => (
            <li key={stop.n}>
              <button type="button" aria-pressed={selected.n === stop.n} onClick={() => selectStop(stop)}
                className="flex min-h-11 w-full items-center gap-3 border-2 p-2 text-left font-pixel text-xl shadow-[2px_2px_0px_#273746] focus-visible:outline-4"
                style={{ borderColor: PALETTE.moss, backgroundColor: selected.n === stop.n ? PALETTE.gold : PALETTE.paper }}>
                <span className="flex min-h-11 min-w-11 items-center justify-center border-2" style={{ borderColor: PALETTE.moss }}>{stop.n}</span>
                <span>{stop.name}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-8 max-w-3xl mx-auto"><MediaImage mediaKey={SECTION_MEDIA.map36} /></div>

        <h3 className="mt-16 mb-5 font-pixel text-3xl sm:text-4xl">{HOW_TO_PLAY.title}</h3>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_TO_PLAY.steps.map((step, index) => (
            <li key={step.title} className="border-3 p-4 shadow-[4px_4px_0px_#273746]" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.paper }}>
              <span className="font-pixel text-4xl" style={{ color: PALETTE.red }}>{index + 1}</span>
              <h4 className="font-pixel text-2xl">{step.title}</h4>
              <p className="mt-2 font-pixel text-xl leading-snug">{step.body}</p>
            </li>
          ))}
        </ol>
        <a href={GAME_URL} className="mt-8 inline-flex min-h-11 items-center border-3 px-6 py-2 font-pixel text-2xl shadow-[5px_5px_0px_#273746] focus-visible:outline-4"
          style={{ backgroundColor: PALETTE.red, borderColor: PALETTE.moss, color: PALETTE.paper }}>{MAP_SECTION.cta}</a>
      </div>
    </section>
  );
}
