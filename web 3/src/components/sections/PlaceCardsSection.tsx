'use client';

import { useRef, useState } from 'react';
import { CARDS_SECTION, PALETTE, PLACE_CARDS, type PlaceCard } from '@/content/tour';
import { CARD_MEDIA, IMAGES } from '@/content/media';
import { MediaImage } from '@/components/ui/MediaImage';
import { YouTubeEmbed } from '@/components/ui/YouTubeEmbed';

function CardVisual({ card, index }: { card: PlaceCard; index: number }) {
  const [selected, setSelected] = useState(0);
  const images = (CARD_MEDIA[card.id]?.images ?? []).filter((key) => IMAGES[key]);
  if (images.length === 0) return (
    <div className="mb-5 flex min-h-32 items-end border-3 p-3" style={{ borderColor: PALETTE.moss, backgroundColor: index % 2 ? PALETTE.gold : PALETTE.red }}>
      <span className="font-pixel text-6xl" style={{ color: index % 2 ? PALETTE.moss : PALETTE.paper }}>{String(index + 1).padStart(2, '0')}</span>
    </div>
  );

  return (
    <div className="mb-5">
      <div className="relative">
        <MediaImage mediaKey={images[selected] ?? images[0]} />
        <span className="absolute left-3 top-3 border-2 px-2 font-pixel text-4xl shadow-[3px_3px_0px_#273746]"
          style={{ color: PALETTE.paper, backgroundColor: PALETTE.red, borderColor: PALETTE.moss }}>{String(index + 1).padStart(2, '0')}</span>
      </div>
      {images.length > 1 && <div className="mt-2 flex gap-2 overflow-x-auto">
        {images.map((key, imageIndex) => <button key={key} type="button" onClick={() => setSelected(imageIndex)}
          aria-label={`Xem ảnh ${imageIndex + 1} của ${card.title}`} aria-pressed={selected === imageIndex}
          className="min-h-11 min-w-11 border-3 border-[#273746] focus-visible:outline-4 focus-visible:outline-[#D4AC0D] aria-pressed:border-[#C0392B]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={IMAGES[key].src} alt="" width={72} height={48} loading="lazy" decoding="async" className="h-12 w-18 object-cover" />
        </button>)}
      </div>}
    </div>
  );
}

export function PlaceCardsSection() {
  const track = useRef<HTMLOListElement>(null);
  const move = (direction: number) => {
    const card = track.current?.firstElementChild as HTMLElement | null;
    if (card && track.current) track.current.scrollBy({ left: direction * (card.offsetWidth + 16), behavior: 'smooth' });
  };

  return (
    <section id="cards" className="scroll-mt-24 px-4 py-16" style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss }}>
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="font-pixel text-4xl sm:text-5xl uppercase">{CARDS_SECTION.title}</h2><p className="mt-2 font-pixel text-2xl">{CARDS_SECTION.subtitle}</p></div>
          <div className="flex gap-2">
            <button type="button" onClick={() => move(-1)} aria-label={CARDS_SECTION.prev} className="min-h-11 min-w-11 border-3 font-pixel text-3xl shadow-[3px_3px_0px_#273746] focus-visible:outline-4" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.gold }}>←</button>
            <button type="button" onClick={() => move(1)} aria-label={CARDS_SECTION.next} className="min-h-11 min-w-11 border-3 font-pixel text-3xl shadow-[3px_3px_0px_#273746] focus-visible:outline-4" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.gold }}>→</button>
          </div>
        </div>
        <ol ref={track} aria-label={CARDS_SECTION.title} className="mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-5">
          {PLACE_CARDS.map((card, index) => (
            <li key={card.id} className="min-w-[85%] snap-start border-4 p-5 shadow-[5px_5px_0px_#273746] sm:min-w-[48%] lg:min-w-[calc((100%-2rem)/3)]" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.paper }}>
              <CardVisual card={card} index={index} />
              <p className="font-pixel text-xl uppercase" style={{ color: PALETTE.red }}>{card.kicker}</p>
              <h3 className="font-pixel text-3xl leading-tight">{card.title}</h3>
              {!card.verified && <span className="mt-3 inline-block border-2 px-2 font-pixel text-lg" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.gold }}>{CARDS_SECTION.unverified}</span>}
              <p className="mt-4 font-pixel text-xl leading-snug">{card.history}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 font-pixel text-xl leading-snug">{card.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
              <div className="mt-5 border-t-3 pt-4" style={{ borderColor: PALETTE.moss }}>
                <p className="font-pixel text-xl uppercase" style={{ color: PALETTE.red }}>{CARDS_SECTION.gameLabel}</p>
                <p className="mt-1 font-pixel text-xl leading-snug">{card.gameIdea}</p>
              </div>
              <div className="mt-5"><YouTubeEmbed mediaKey={CARD_MEDIA[card.id]?.video} /></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
