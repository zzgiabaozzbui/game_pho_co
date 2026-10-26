import { PALETTE, PROBLEM } from '@/content/tour';

// S2 — Vấn đề: mock nhóm chat bối rối + 3 nỗi trăn trở.
export function ProblemSection() {
  return (
    <section id="problem" className="relative z-10 py-20 px-4" style={{ backgroundColor: PALETTE.moss, color: PALETTE.paper }}>
      <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center">
        <div
          className="rounded-3xl border-4 shadow-[6px_6px_0px_#D4AC0D] p-4 max-w-md w-full mx-auto"
          style={{ backgroundColor: PALETTE.paper, borderColor: PALETTE.gold, color: PALETTE.moss }}
          aria-label="Minh họa nhóm chat lên kế hoạch đi chơi"
          role="img"
        >
          <div className="font-pixel text-xl uppercase border-b-2 pb-2 mb-3" style={{ borderColor: PALETTE.moss }}>
            💬 Hội đi chơi cuối tuần
          </div>
          <div className="space-y-2" aria-hidden="true">
            {PROBLEM.chat.map((m, i) => (
              <div key={i} className={`chat-pop flex ${m.who === 'A' ? 'justify-end' : 'justify-start'}`} style={{ animationDelay: `${i * 350}ms` }}>
                <span
                  className="font-pixel text-xl leading-tight px-3 py-1.5 rounded-xl border-2 max-w-[80%]"
                  style={{
                    borderColor: PALETTE.moss,
                    backgroundColor: m.who === 'A' ? PALETTE.gold : '#EEF0F1',
                  }}
                >
                  <b className="mr-1">{m.who}:</b>
                  {m.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="font-pixel text-xl sm:text-2xl uppercase tracking-[0.06em] mb-2" style={{ color: PALETTE.gold }}>
            {PROBLEM.eyebrow}
          </p>
          <h2 className="font-pixel text-[34px] sm:text-[46px] leading-[1.08] uppercase mb-6">{PROBLEM.title}</h2>
          <ol className="space-y-4">
            {PROBLEM.pains.map((p, i) => (
              <li key={p.title} className="flex gap-3 rounded-2xl border-3 p-4" style={{ borderColor: PALETTE.gold }}>
                <span
                  className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center font-pixel text-2xl"
                  style={{ backgroundColor: PALETTE.red, color: PALETTE.paper }}
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-pixel text-2xl leading-tight" style={{ color: PALETTE.gold }}>{p.title}</h3>
                  <p className="font-pixel text-xl leading-snug opacity-90">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
