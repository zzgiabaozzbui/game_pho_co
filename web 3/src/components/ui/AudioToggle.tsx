'use client';

import { useEffect, useRef, useState } from 'react';
import { getAssetById } from './AssetPlaceholder';

type AudioToggleProps = {
  assetId?: string;
  isNightMode?: boolean;
};

export function AudioToggle({
  assetId = 'AUD_S1_01',
  isNightMode = false,
}: AudioToggleProps) {
  const asset = getAssetById(assetId);
  const isReady = asset?.status === 'ready';
  const [isPlaying, setIsPlaying] = useState(false);
  const [showStatusNote, setShowStatusNote] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopMorningSynth = () => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  // Gentle WebAudio chime fallback when real field recording is still status: 'missing'
  const startMorningSynth = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const playChime = () => {
        if (ctx.state === 'closed') return;
        const now = ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99];
        const freq = freqs[Math.floor(Math.random() * freqs.length)];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.15);
      };

      playChime();
      synthTimerRef.current = window.setInterval(playChime, 2200);
    } catch {
      // Ignore WebAudio restriction errors
    }
  };

  useEffect(() => {
    return () => {
      stopMorningSynth();
    };
  }, []);

  const handleToggle = () => {
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      stopMorningSynth();
      setIsPlaying(false);
      return;
    }

    setShowStatusNote(true);
    if (isReady && audioRef.current) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          startMorningSynth();
          setIsPlaying(true);
        });
    } else {
      startMorningSynth();
      setIsPlaying(true);
    }
  };

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      {isReady && asset?.path && (
        <audio
          ref={audioRef}
          src={asset.path}
          preload="none"
          onEnded={() => setIsPlaying(false)}
        />
      )}

      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isPlaying}
        className="min-h-11 px-4 py-2 rounded-2xl border-3 border-[#252B36] shadow-[4px_4px_0px_#252B36] font-pixel text-lg sm:text-xl leading-none uppercase inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-4 focus-visible:outline-[#F4C95D] cursor-pointer"
        style={{
          backgroundColor: isPlaying
            ? '#4F8A62'
            : isNightMode
            ? '#17213B'
            : '#FFF1D0',
          color: isPlaying || isNightMode ? '#FFF1D0' : '#252B36',
        }}
      >
        <span aria-hidden="true" className="text-xl leading-none">
          {isPlaying ? '🔊' : '🔈'}
        </span>
        <span>
          {isPlaying
            ? 'TẮT ÂM THANH PHỐ CỔ'
            : 'NGHE ÂM THANH PHỐ CỔ'}
        </span>
      </button>

      {(!isReady || (showStatusNote && isPlaying)) && (
        <span
          role="status"
          className="px-3 py-0.5 rounded-lg border border-[#252B36]/40 bg-[#FFF1D0]/90 text-[#252B36] font-pixel text-sm sm:text-base leading-tight"
        >
          {isReady
            ? `Đang phát: ${asset?.credit ?? assetId}`
            : `AUDIO ${assetId} — đang cập nhật`}
        </span>
      )}
      {isReady && asset?.credit && asset.license && (
        <span className="font-pixel text-xs text-[#252B36] bg-[#FFF1D0]/90 px-2 rounded">
          Âm thanh: {asset.credit} · {asset.license}
        </span>
      )}
    </div>
  );
}
