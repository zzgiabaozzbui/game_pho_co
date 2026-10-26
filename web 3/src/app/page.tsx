import { SITE, PALETTE } from '@/content/tour';
import { Header } from '@/components/ui/Header';
import { HeroSection } from '@/components/sections/HeroSection';
import { ProblemSection } from '@/components/sections/ProblemSection';
import { SolutionSection } from '@/components/sections/SolutionSection';
import { TourMapSection } from '@/components/sections/TourMapSection';
import { PlaceCardsSection } from '@/components/sections/PlaceCardsSection';
import { ReviewsCtaSection } from '@/components/sections/ReviewsCtaSection';

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden font-pixel" style={{ backgroundColor: PALETTE.paper, color: PALETTE.moss }}>
      <Header />
      <main>
        <HeroSection />
        <ProblemSection />
        <SolutionSection />
        <TourMapSection />
        <PlaceCardsSection />
        <ReviewsCtaSection />
      </main>
      <footer className="border-t-4 px-4 py-10 text-center" style={{ backgroundColor: PALETTE.moss, borderColor: PALETTE.gold, color: PALETTE.paper }}>
        <p className="font-pixel text-3xl">{SITE.name} · {SITE.tagline}</p>
        <p className="mt-2 font-pixel text-xl">{SITE.message}</p>
        <a href="#hero" className="mt-5 inline-flex min-h-11 items-center border-3 px-5 py-2 font-pixel text-xl focus-visible:outline-4" style={{ borderColor: PALETTE.paper, backgroundColor: PALETTE.red }}>▲ Lên đầu trang</a>
      </footer>
    </div>
  );
}
