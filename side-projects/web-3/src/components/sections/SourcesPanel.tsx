'use client';
import { useState } from 'react';
import { SOURCES, SOURCE_PLACEHOLDER } from '@/content/sources';
import { SOURCES_COPY } from '@/content/story';

export function SourcesPanel() {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-8">
      <button type="button" aria-expanded={open} aria-controls="story-sources"
        onClick={() => setOpen((value) => !value)}
        className="min-h-11 px-5 py-2 rounded-xl bg-[#F4C95D] text-[#252B36] border-2 border-[#252B36] font-pixel text-xl focus-visible:outline-4 focus-visible:outline-[#252B36]">
        {open ? SOURCES_COPY.close : SOURCES_COPY.open}
      </button>
      {open && (
        <div id="story-sources" className="mt-4 rounded-xl border-2 border-[#252B36] bg-[#FFFDF7] text-[#252B36] p-5">
          <h3 className="font-pixel text-2xl mb-4">{SOURCES_COPY.heading}</h3>
          {SOURCES.length === 0 ? <p className="font-pixel text-xl">{SOURCE_PLACEHOLDER}</p> : (
            <ol className="space-y-4 list-decimal pl-8">
              {SOURCES.map((source) => <li key={source.id} className="font-pixel text-xl">
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline break-all">{source.title}</a>
                <p>{SOURCES_COPY.author}: {source.author || SOURCE_PLACEHOLDER}</p>
                <p>{SOURCES_COPY.license}: {source.license || SOURCE_PLACEHOLDER}</p>
                <p>{SOURCES_COPY.usedIn}: {source.usedIn.join(', ') || SOURCE_PLACEHOLDER}</p>
              </li>)}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
