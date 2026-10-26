'use client';

import { useEffect, useRef, useState } from 'react';
import { AUDIO } from '@/content/media';

export function AudioButton({ mediaKey }: { mediaKey?: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const audio = mediaKey && AUDIO[mediaKey];

  useEffect(() => {
    const element = audioRef.current;
    return () => { element?.pause(); };
  }, []);

  if (!audio) return null;

  const toggle = async () => {
    const element = audioRef.current;
    if (!element) return;
    if (!element.paused) {
      element.pause();
      setPlaying(false);
    } else {
      try {
        await element.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <div>
      <button type="button" onClick={toggle} aria-pressed={playing}
        className="min-h-11 border-3 border-[#273746] bg-[#D4AC0D] px-4 py-2 font-pixel text-xl text-[#273746] shadow-[3px_3px_0px_#273746] focus-visible:outline-4 focus-visible:outline-[#C0392B]">
        {playing ? '❚❚ DỪNG' : `▶ NGHE: ${audio.title}`}
      </button>
      <audio ref={audioRef} src={audio.src} preload="none" onEnded={() => setPlaying(false)} />
      <p className="mt-1 font-pixel text-base">Âm thanh: {audio.credit} · {audio.license}</p>
    </div>
  );
}
