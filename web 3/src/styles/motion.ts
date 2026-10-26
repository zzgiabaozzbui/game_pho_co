export const MOTION_TOKENS = {
  duration: {
    instant: '120ms',
    fast: '220ms',
    normal: '420ms',
    slow: '680ms',
    atmosphere: '900ms',
  },
  easing: {
    outQuart: 'cubic-bezier(0.22, 1, 0.36, 1)',
    inOutCubic: 'cubic-bezier(0.65, 0, 0.35, 1)',
    pixelStep: 'steps(2)',
  },
} as const;
