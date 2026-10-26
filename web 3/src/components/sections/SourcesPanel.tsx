'use client';
import { useState } from 'react';
import { SOURCES, SOURCE_PLACEHOLDER } from '@/content/sources';
import { SOURCES_COPY } from '@/content/tour';
import { AUDIO, IMAGES, VIDEOS, youtubeUrl } from '@/content/media';

const mediaSources = [
  ...Object.entries(IMAGES).map(([key, item]) => ({ key: `image-${key}`, title: item.alt, credit: item.credit, license: item.license, url: item.sourceUrl, team: !!item.team })),
  ...Object.entries(VIDEOS).map(([key, item]) => ({ key: `video-${key}`, title: item.title, credit: item.channel, license: 'Chưa xác định', url: youtubeUrl(item.youtubeId), team: false })),
  ...Object.entries(AUDIO).map(([key, item]) => ({ key: `audio-${key}`, title: item.title, credit: item.credit, license: item.license, url: item.sourceUrl, team: item.credit.includes('23GT2') })),
];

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
            <ul className="space-y-4">
              {SOURCES.map((source) => <li key={source.id} className="font-pixel text-xl">
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline break-all">{source.title}</a>
                <p>{SOURCES_COPY.author}: {source.author || SOURCE_PLACEHOLDER}</p>
                <p>{SOURCES_COPY.license}: {source.license || SOURCE_PLACEHOLDER}</p>
                <p>{SOURCES_COPY.usedIn}: {source.usedIn.join(', ') || SOURCE_PLACEHOLDER}</p>
              </li>)}
            </ul>
          )}
          <h4 className="mt-8 mb-3 font-pixel text-2xl">Tư liệu ảnh, video, âm thanh</h4>
          {mediaSources.filter((item) => !item.team).length > 0 && <ul className="space-y-3">
            {mediaSources.filter((item) => !item.team).map((item) => <li key={item.key} className="font-pixel text-lg">
              <p>{item.title} — {item.credit} · {item.license}</p>
              {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className="underline break-all">Nguồn tư liệu</a>}
            </li>)}
          </ul>}
          {mediaSources.some((item) => item.team) && <>
            <h5 className="mt-5 mb-2 font-pixel text-xl">Nhóm 23GT2 tự làm</h5>
            <ul className="space-y-3">
              {mediaSources.filter((item) => item.team).map((item) => <li key={item.key} className="font-pixel text-lg">
                <p>{item.title} — {item.credit} · {item.license}</p>
                {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className="underline break-all">Nguồn tư liệu</a>}
              </li>)}
            </ul>
          </>}
        </div>
      )}
    </div>
  );
}
