'use client';

import { useEffect } from 'react';
import { STORY_SECTION_IDS } from '@/lib/story-progress';

export function SectionRevealController() {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const elements = STORY_SECTION_IDS.map((id) =>
      document.getElementById(id)
    ).filter((el): el is HTMLElement => el !== null);

    if (prefersReduced) {
      elements.forEach((el) => {
        el.classList.add('story-section-reveal');
        el.setAttribute('data-revealed', 'true');
      });
      return;
    }

    elements.forEach((el, idx) => {
      el.classList.add('story-section-reveal');
      // Keep hero immediately revealed on first paint
      if (idx === 0) {
        el.setAttribute('data-revealed', 'true');
      } else {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.88;
        el.setAttribute('data-revealed', inView ? 'true' : 'false');
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-revealed', 'true');
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -8% 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return null;
}
