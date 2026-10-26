'use client';

import { useState } from 'react';
import { GAME_URL, HOW_TO_PLAY, MAP_SECTION, PALETTE, STOP_KIND_LABEL, TOUR_STOPS, mapsUrl } from '@/content/tour';
import { SECTION_MEDIA, STOP_MEDIA } from '@/content/media';
import { MediaImage } from '@/components/ui/MediaImage';
import { AudioButton } from '@/components/ui/AudioButton';
import { YouTubeEmbed } from '@/components/ui/YouTubeEmbed';

export function TourMapSection() {
  const [selected, setSelected] = useState(TOUR_STOPS[0]);

  return (
    <section id="tour" className="px-4 py-16 scroll-mt-24" style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss }}>
      <div className="mx-auto max-w-7xl">
        <h2 className="font-pixel text-4xl sm:text-5xl leading-tight uppercase">{MAP_SECTION.title}</h2>
        <p className="mt-2 mb-8 font-pixel text-2xl">{MAP_SECTION.subtitle}</p>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="relative h-[440px] sm:h-[560px] overflow-hidden border-4 shadow-[8px_8px_0px_#273746]"
            style={{ backgroundColor: PALETTE.paper, borderColor: PALETTE.moss }}>
            <div aria-hidden="true" className="absolute inset-0 opacity-30" style={{ backgroundImage: `linear-gradient(${PALETTE.moss} 1px, transparent 1px), linear-gradient(90deg, ${PALETTE.moss} 1px, transparent 1px)`, backgroundSize: '32px 32px' }} />
            <div aria-hidden="true" className="absolute left-[49%] top-[69%] h-[23%] w-[28%] border-4" style={{ backgroundColor: '#94C8BA', borderColor: PALETTE.moss }} />
            <div aria-hidden="true" className="absolute left-[53%] top-[74%] h-[7%] w-[7%] border-4" style={{ backgroundColor: PALETTE.gold, borderColor: PALETTE.moss }} />
            <div aria-hidden="true" className="absolute left-[12%] top-[63%] h-[10%] w-[9%] border-4" style={{ backgroundColor: PALETTE.gold, borderColor: PALETTE.moss }} />
            <div aria-hidden="true" className="absolute left-[31%] top-[22%] h-[9%] w-[12%] border-4" style={{ backgroundColor: PALETTE.red, borderColor: PALETTE.moss }} />
            <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline points={TOUR_STOPS.map((stop) => `${stop.x},${stop.y}`).join(' ')} fill="none"
                stroke={PALETTE.red} strokeWidth="1" strokeDasharray="2 1.5" vectorEffect="non-scaling-stroke" />
            </svg>
            {TOUR_STOPS.map((stop) => (
              <button key={stop.n} type="button" aria-label={`${stop.n}. ${stop.name}`} aria-pressed={selected.n === stop.n}
                onClick={() => setSelected(stop)}
                className="absolute z-10 flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-3 font-pixel text-2xl shadow-[3px_3px_0px_#273746] focus-visible:outline-4 focus-visible:outline-offset-2"
                style={{ left: `${stop.x}%`, top: `${stop.y}%`, backgroundColor: selected.n === stop.n ? PALETTE.red : PALETTE.gold, color: selected.n === stop.n ? PALETTE.paper : PALETTE.moss, borderColor: PALETTE.moss }}>
                {stop.n}
              </button>
            ))}
          </div>

          <div className="min-w-0 border-4 p-5 shadow-[6px_6px_0px_#273746]" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.paper }} aria-live="polite">
            <MediaImage mediaKey={STOP_MEDIA[selected.n]?.image} />
            <span className="inline-block border-2 px-3 py-1 font-pixel text-xl" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.gold }}>{selected.n} · {STOP_KIND_LABEL[selected.kind]}</span>
            <h3 className="mt-4 font-pixel text-3xl leading-tight">{selected.name}</h3>
            <dl className="mt-4 space-y-3 font-pixel text-xl leading-snug">
              <div><dt className="font-bold">Giờ</dt><dd>{selected.time}</dd></div>
              <div><dt className="font-bold">Địa chỉ</dt><dd>{selected.address}</dd></div>
              <div><dt className="font-bold">Ghi chú</dt><dd>{selected.note}</dd></div>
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
              <button type="button" aria-pressed={selected.n === stop.n} onClick={() => setSelected(stop)}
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
