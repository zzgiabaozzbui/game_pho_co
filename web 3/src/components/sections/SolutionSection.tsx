'use client';
import { useState } from 'react';
import { PALETTE, SOLUTION, TOUR_STOPS } from '@/content/tour';
import { IMAGES, SECTION_MEDIA } from '@/content/media';
import { MediaImage } from '@/components/ui/MediaImage';

// S3 — Giải pháp: lịch trình trọn gói + game giải đố; 3 câu hỏi thực tế mở/đóng được.
export function SolutionSection() {
  const [open, setOpen] = useState(0);
  return (
    <section id="solution" className="relative z-10 py-20 px-4" style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss }}>
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="font-pixel text-[36px] sm:text-[52px] leading-[1.05] uppercase mb-3" style={{ color: PALETTE.red }}>
          {SOLUTION.title}
        </h2>
        <p className="font-pixel text-2xl sm:text-3xl leading-tight mb-4">{SOLUTION.subtitle}</p>
        <p className="font-pixel text-xl sm:text-2xl leading-snug max-w-3xl mx-auto opacity-90">{SOLUTION.body}</p>

        {/* Route strip: the 12 stops as stamps, a glance at what "trọn gói" means. */}
        <ol className="mt-8 flex flex-wrap justify-center gap-2" aria-label="12 điểm dừng trên tuyến">
          {TOUR_STOPS.map((s) => (
            <li
              key={s.n}
              className="font-pixel text-lg leading-none px-2.5 py-1.5 rounded-lg border-2 shadow-[2px_2px_0px_#273746]"
              style={{ borderColor: PALETTE.moss, backgroundColor: s.n === 1 || s.n === 12 ? PALETTE.gold : PALETTE.paper }}
            >
              {s.n}. {s.name.split(' (')[0]}
            </li>
          ))}
        </ol>

        {SECTION_MEDIA.passport.some((key) => IMAGES[key]) && (
          <div className="mt-10 text-left">
            <p className="mb-3 font-pixel text-xl">Ảnh mô phỏng trải nghiệm</p>
            <div className="grid gap-4 md:grid-cols-2">
              {SECTION_MEDIA.passport.map((key) => <MediaImage key={key} mediaKey={key} />)}
            </div>
          </div>
        )}
        <div className="mt-10 grid gap-4 md:grid-cols-3 text-left">
          {SOLUTION.facts.map((f, i) => (
            <div key={f.q} className="rounded-2xl border-3 shadow-[4px_4px_0px_#273746]" style={{ borderColor: PALETTE.moss }}>
              <button
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
                className="w-full min-h-12 px-4 py-3 flex items-center justify-between gap-2 font-pixel text-2xl leading-tight text-left rounded-t-2xl focus-visible:outline-4 focus-visible:outline-[#D4AC0D]"
                style={{ backgroundColor: open === i ? PALETTE.red : PALETTE.paper, color: open === i ? PALETTE.paper : PALETTE.moss }}
              >
                {f.q}
                <span aria-hidden="true">{open === i ? '−' : '+'}</span>
              </button>
              {open === i && <p className="px-4 py-3 font-pixel text-xl leading-snug">{f.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
