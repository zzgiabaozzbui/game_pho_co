'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';

const LotusBackground = () => {
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', onChange);

    const onScroll = () => {
      const threshold = window.innerHeight * 0.62;
      setVisible(window.scrollY > threshold);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      media.removeEventListener('change', onChange);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const lotuses = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      left: `${(i * 5.5 + (i % 4) * 3) % 96}%`,
      delay: `${(i * 0.9) % 12}s`,
      duration: `${15 + (i % 5) * 3}s`,
      twinkleDelay: `${(i * 0.5) % 4}s`,
      scale: 0.7 + (i % 3) * 0.2,
      variant: i % 3,
    }));
  }, []);

  if (reducedMotion) {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 pointer-events-none overflow-hidden z-0 transition-opacity duration-1000 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {lotuses.map((l) => (
        <div
          key={l.id}
          className="absolute bottom-[-40px] lotus-particle"
          style={
            {
              left: l.left,
              animationDelay: `${l.delay}, ${l.twinkleDelay}`,
              animationDuration: `${l.duration}, 3.2s`,
              '--lotus-scale': l.scale,
            } as CSSProperties
          }
        >
          <svg
            viewBox="0 0 16 16"
            width="22"
            height="22"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect
              x="7"
              y="2"
              width="2"
              height="8"
              fill={l.variant === 0 ? '#F472B6' : '#F4C95D'}
            />
            <rect
              x="6"
              y="4"
              width="4"
              height="6"
              fill={l.variant === 0 ? '#F9A8D4' : '#FDE047'}
            />
            <rect x="4" y="5" width="2" height="5" fill="#F472B6" />
            <rect x="10" y="5" width="2" height="5" fill="#F472B6" />
            <rect x="2" y="7" width="2" height="4" fill="#EC4899" />
            <rect x="12" y="7" width="2" height="4" fill="#EC4899" />
            <rect x="3" y="11" width="10" height="2" fill="#4F8A62" />
            <rect x="5" y="13" width="6" height="1" fill="#252B36" />
          </svg>
        </div>
      ))}
    </div>
  );
};

export { LotusBackground };
