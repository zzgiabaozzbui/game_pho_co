'use client';

import { useEffect, useState } from 'react';

export const STORY_SECTION_IDS = ['hero', 'map', 'deck', 's4', 's5', 'memories'] as const;

export function isNightSection(index: number): boolean {
  return index >= 4;
}

export function nightModeAfterSectionChange(currentMode: boolean, previousSection: number, nextSection: number): boolean {
  return isNightSection(previousSection) === isNightSection(nextSection)
    ? currentMode
    : isNightSection(nextSection);
}

export function useStoryProgress(): number {
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const sections = STORY_SECTION_IDS.map((id) => document.getElementById(id)).filter((el) => el !== null);
    const update = () => {
      const cutoff = window.innerHeight * 0.4;
      const index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= cutoff);
      setActiveSection(Math.max(0, index));
    };
    const observer = new IntersectionObserver(update, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => observer.observe(section));
    update();
    return () => observer.disconnect();
  }, []);

  return activeSection;
}
