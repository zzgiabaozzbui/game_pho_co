'use client';

import { useEffect, useRef, useState } from 'react';
import { MUSIC } from '@/content/story';

// Nhạc nền bằng thẻ <audio> (MP3): iOS Safari chỉ cho phát có tiếng khi play() được gọi ngay trong một cú chạm,
// nên lần chạm/phím đầu tiên trên trang sẽ bật nhạc (iframe YouTube ẩn không bao giờ phát được trên iPhone).
export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(true);
  const onRef = useRef(on);
  useEffect(() => {
    onRef.current = on;
  }, [on]);

  useEffect(() => {
    const events = ['click', 'touchend', 'keydown'] as const;
    const stop = () => events.forEach((e) => window.removeEventListener(e, start));
    // Vuốt cuộn trên iOS không tính là cú chạm: play() bị từ chối thì giữ listener để thử lại ở lần chạm sau.
    const start = () => {
      if (!onRef.current) return stop();
      audioRef.current?.play().then(stop).catch(() => {});
    };
    const mute = () => {
      audioRef.current?.pause();
      setOn(false);
    };
    events.forEach((e) => window.addEventListener(e, start));
    window.addEventListener('story-video-play', mute);
    return () => {
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener('story-video-play', mute);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    // Dựa vào trạng thái thật của audio: lần bấm đầu (chưa phát) luôn là bật.
    if (audio.paused) {
      audio.play().catch(() => {});
      setOn(true);
    } else {
      audio.pause();
      setOn(false);
    }
  };

  return (
    <>
      <audio ref={audioRef} src={MUSIC.src} loop preload="none" />
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? MUSIC.off : MUSIC.on}
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
        onTouchEnd={(e) => e.stopPropagation()}
        className="fixed bottom-3 sm:bottom-6 left-3 sm:left-6 z-50 w-11 sm:w-auto h-11 sm:h-auto min-h-11 px-0 sm:px-4 py-0 sm:py-2 rounded-full sm:rounded-2xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-lg uppercase hover:bg-[#F4C95D]"
      >
        <span aria-hidden="true" className="sm:hidden">{on ? '♪' : '🔇'}</span>
        <span className="hidden sm:inline">{on ? MUSIC.off : MUSIC.on}</span>
      </button>
    </>
  );
}
