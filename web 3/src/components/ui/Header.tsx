import { PALETTE, SITE } from '@/content/tour';

const links = [
  { href: '#problem', label: 'Vấn đề' },
  { href: '#solution', label: 'Giải pháp' },
  { href: '#tour', label: 'Bản đồ' },
  { href: '#cards', label: 'Địa danh' },
  { href: '#cta', label: 'Tham gia' },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b-4" style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss, borderColor: PALETTE.moss }}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
        <a href="#hero" className="flex min-h-11 min-w-0 items-center gap-2 font-pixel">
          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center border-3 text-2xl shadow-[3px_3px_0px_#273746]" style={{ backgroundColor: PALETTE.gold, borderColor: PALETTE.moss }}>✦</span>
          <span className="min-w-0"><span className="block text-2xl leading-none">{SITE.name}</span><span className="block text-lg leading-none">{SITE.tagline}</span></span>
        </a>
        <nav aria-label="Điều hướng" className="flex w-full gap-2 overflow-x-auto pb-1 lg:w-auto">
          {links.map(({ href, label }) => (
            <a key={href} href={href} className="inline-flex min-h-11 shrink-0 items-center border-2 px-3 font-pixel text-xl shadow-[2px_2px_0px_#273746] focus-visible:outline-4" style={{ borderColor: PALETTE.moss, backgroundColor: PALETTE.paper }}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
