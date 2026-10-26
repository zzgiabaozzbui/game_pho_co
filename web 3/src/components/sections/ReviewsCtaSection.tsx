import { CTA, GAME_URL, PALETTE, REVIEWS, type Review } from '@/content/tour';
import { SourcesPanel } from './SourcesPanel';

function ReviewCard({ r }: { r: Review }) {
  return (
    <figure
      className="w-72 shrink-0 rounded-2xl border-3 p-4 shadow-[4px_4px_0px_#273746]"
      style={{ backgroundColor: PALETTE.paper, borderColor: PALETTE.moss, color: PALETTE.moss }}
    >
      <div className="flex items-center gap-3 mb-2">
        {r.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={r.avatar} alt="" width={48} height={48} className="w-12 h-12 rounded-full border-2 object-cover" />
        ) : (
          <div className="w-12 h-12 rounded-full border-2 border-dashed flex items-center justify-center font-pixel text-sm" style={{ borderColor: PALETTE.moss }}>
            ẢNH
          </div>
        )}
        <figcaption className="font-pixel text-xl leading-tight">
          {r.name}
          <div style={{ color: PALETTE.gold }} aria-label={r.stars ? `${r.stars} trên 5 sao` : 'Chưa có số sao'}>
            {r.stars ? '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars) : '☆☆☆☆☆'}
          </div>
        </figcaption>
      </div>
      <blockquote className="font-pixel text-lg leading-snug">“{r.text}”</blockquote>
    </figure>
  );
}

// S6 — CTA: đánh giá chạy trái → phải, thông điệp kết, hai nút hành động, nguồn tư liệu.
export function ReviewsCtaSection() {
  return (
    <section id="cta" className="relative z-10 py-20 overflow-hidden" style={{ backgroundColor: PALETTE.red, color: PALETTE.paper }}>
      <h2 className="font-pixel text-[34px] sm:text-[48px] leading-[1.05] uppercase text-center px-4 mb-8">{CTA.reviewsTitle}</h2>

      <div className="marquee overflow-hidden" tabIndex={0} aria-label={CTA.reviewsTitle}>
        <div className="marquee-track flex gap-4 w-max px-4">
          {REVIEWS.map((r) => <ReviewCard key={r.name} r={r} />)}
          <div className="marquee-dup contents" aria-hidden="true">
            {REVIEWS.map((r) => <ReviewCard key={`dup-${r.name}`} r={r} />)}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 text-center mt-14">
        <p className="font-pixel text-[28px] sm:text-[40px] leading-[1.1] mb-6">{CTA.message}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href={GAME_URL}
            className="min-h-12 px-6 py-3 rounded-2xl border-3 shadow-[5px_5px_0px_#273746] font-pixel text-2xl sm:text-3xl leading-none uppercase inline-flex items-center justify-center transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-[#273746]"
            style={{ backgroundColor: PALETTE.gold, color: PALETTE.moss, borderColor: PALETTE.moss }}
          >
            ▶ {CTA.startGame}
          </a>
          <a
            href="#tour"
            className="min-h-12 px-6 py-3 rounded-2xl border-3 shadow-[5px_5px_0px_#273746] font-pixel text-2xl sm:text-3xl leading-none uppercase inline-flex items-center justify-center transition-transform hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-[#273746]"
            style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss, borderColor: PALETTE.moss }}
          >
            {CTA.getItinerary}
          </a>
        </div>
        <SourcesPanel />
      </div>
    </section>
  );
}
