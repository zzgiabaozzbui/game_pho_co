'use client';

import { useState } from 'react';
import { VIDEOS } from '@/content/media';

export function YouTubeEmbed({ mediaKey }: { mediaKey?: string }) {
  const [playing, setPlaying] = useState(false);
  const video = mediaKey && VIDEOS[mediaKey];
  if (!video) return null;

  return (
    <figure>
      <div className="relative aspect-video w-full overflow-hidden border-4 border-[#273746] bg-[#273746]">
        {playing ? (
          <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : (
          <button type="button" onClick={() => setPlaying(true)}
            aria-label={`XEM VIDEO: ${video.title}`}
            className="relative flex h-full min-h-11 w-full min-w-11 items-center justify-center focus-visible:outline-4 focus-visible:outline-[#D4AC0D]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" decoding="async"
              className="absolute inset-0 h-full w-full object-cover" />
            <span className="relative z-10 border-3 border-[#273746] bg-[#C0392B] px-4 py-3 font-pixel text-xl text-white shadow-[4px_4px_0px_#273746]">▶ XEM VIDEO: {video.title}</span>
          </button>
        )}
      </div>
      <figcaption className="mt-1 font-pixel text-base">Video: {video.channel} (YouTube)</figcaption>
    </figure>
  );
}
