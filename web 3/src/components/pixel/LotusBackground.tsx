'use client';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
// ==========================================
// 5. FLOATING LOTUS STARRY BACKGROUND
//    (Hidden on Hero section, fades in on scroll)
// ==========================================
const LotusBackground = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.62;
      setVisible(window.scrollY > threshold);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const lotuses = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${(i * 2.5 + (i % 5) * 3) % 98}%`,
      delay: `${(i * 0.7) % 14}s`,
      duration: `${13 + (i % 7) * 2.5}s`,
      twinkleDelay: `${(i * 0.4) % 4}s`,
      scale: 0.65 + (i % 4) * 0.25,
      variant: i % 3,
    }));
  }, []);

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
          style={{
            left: l.left,
            animationDelay: `${l.delay}, ${l.twinkleDelay}`,
            animationDuration: `${l.duration}, 3.2s`,
            '--lotus-scale': l.scale,
          } as CSSProperties}
        >
          <svg
            viewBox="0 0 16 16"
width="22"
            height="22"
            style={{ imageRendering: 'pixelated', shapeRendering: 'crispEdges' }}
          >
            <rect x="7" y="2" width="2" height="8" fill={l.variant === 0 ? '#F472B6' : '#F4C95D'} />
            <rect x="6" y="4" width="4" height="6" fill={l.variant === 0 ? '#F9A8D4' : '#FDE047'} />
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
