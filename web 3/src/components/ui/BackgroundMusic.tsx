'use client';

import { useEffect, useState } from 'react';
import { MUSIC } from '@/content/story';

// Nhạc nền YouTube: trình duyệt chặn tự phát có tiếng, nên chỉ bắt đầu sau lần chạm/phím đầu tiên trên trang.
// Tắt = gỡ iframe (bật lại phát từ đầu). ponytail: không dùng YouTube IFrame API, thêm khi cần tạm dừng/tiếp tục.
export function BackgroundMusic() {
  const [started, setStarted] = useState(false);
  const [on, setOn] = useState(true);

  useEffect(() => {
    const start = () => setStarted(true);
    const mute = () => setOn(false);
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
    window.addEventListener('story-video-play', mute);
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
      window.removeEventListener('story-video-play', mute);
    };
  }, []);

  const src = `https://www.youtube-nocookie.com/embed/${MUSIC.youtubeId}?autoplay=1&loop=1&playlist=${MUSIC.youtubeId}&controls=0&playsinline=1`;

  return (
    <>
      {started && on && (
        <iframe
          src={src}
          title={MUSIC.title}
          allow="autoplay; encrypted-media"
          aria-hidden="true"
          tabIndex={-1}
          className="fixed bottom-0 left-0 w-[200px] h-[113px] opacity-0 pointer-events-none -z-10"
        />
      )}
      <button
        type="button"
        aria-pressed={on}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={() => {
          setStarted(true);
          setOn((v) => !v);
        }}
        className="fixed bottom-6 left-6 z-50 min-h-11 px-4 py-2 rounded-2xl bg-[#FFF1D0] text-[#252B36] border-3 border-[#252B36] shadow-[3px_3px_0px_#252B36] font-pixel text-lg uppercase hover:bg-[#F4C95D]"
      >
        {on ? MUSIC.off : MUSIC.on}
      </button>
    </>
  );
}
