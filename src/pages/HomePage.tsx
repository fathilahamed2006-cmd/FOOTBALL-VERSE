import { useState, type ReactNode } from 'react';
import { RefreshCw, ShieldCheck, Tag, Truck } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { HeroCarousel } from '../components/HeroCarousel';
import { HorizontalProductRail } from '../components/HorizontalProductRail';
import { TeamLogo } from '../components/TeamLogo';
import { useStore } from '../context/StoreContext';
import { ALL_CLUBS, CLUBS, PRODUCTS } from '../data/catalog';

function ScrollRevealSection({
  id,
  className = '',
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const { splashStage, hasPlayedEntrance } = useStore();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || hasPlayedEntrance) {
    return (
      <section id={id} className={className}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 14 }}
      whileInView={splashStage === 'active' ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export function HomePage() {
  const [showAllClubs, setShowAllClubs] = useState(false);

  const displayedClubs = showAllClubs ? ALL_CLUBS : CLUBS;
  const newArrivalsProducts = PRODUCTS.filter((p) => p.section === 'new-arrivals');
  const bestSellersProducts = PRODUCTS.filter((p) => p.section === 'best-sellers');
  const retroLimitedProducts = PRODUCTS.filter(
    (p) => p.category === 'retro' || p.category === 'limited',
  );

  const infoItems = [
    { icon: ShieldCheck, label: 'Kit Craft', detail: 'Fan, Player & Retro' },
    { icon: Truck, label: 'INR Pricing', detail: 'Free shipping ₹1,999+' },
    { icon: RefreshCw, label: 'Easy Sizing', detail: 'Instant bag updates' },
    { icon: Tag, label: 'Curated Kits', detail: '40 Club & Nation drops' },
  ];

  return (
    <main id="top" className="flex-1 flex flex-col gap-10 md:gap-16">
      {/* Football Superstar Editorial Carousel */}
      <HeroCarousel />

      {/* Shop by Club */}
      <ScrollRevealSection id="shop-by-club" className="md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 md:gap-6">
          <div className="px-4 md:px-0 flex items-center justify-between md:border-b md:border-light-outline-variant md:pb-2">
            <h2 className="font-headline text-[22px] md:text-[28px] leading-[26px] md:leading-[32px] font-bold text-light-on-surface">
              Shop by Club &amp; Nation
            </h2>
            <button
              type="button"
              onClick={() => setShowAllClubs((prev) => !prev)}
              className="font-label text-[12px] leading-[16px] tracking-[0.3px] font-semibold text-light-primary hover:underline whitespace-nowrap"
            >
              <span className="hidden md:inline">
                {showAllClubs ? 'Show Top 6 Clubs' : `View All ${ALL_CLUBS.length} Teams`}
              </span>
              <span className="md:hidden">{showAllClubs ? 'Show Less' : 'View All'}</span>
            </button>
          </div>

          {/* Desktop & Tablet Grid */}
          <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
            {displayedClubs.map((club) => (
              <Link
                key={club.code}
                to={`/collections/club/${club.slug}`}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 lg:p-4 flex items-center gap-3 hover:border-light-primary transition-colors text-left"
              >
                <TeamLogo club={club} size="md" />
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[14px] leading-[20px] font-medium text-light-on-surface truncate">
                    {club.name}
                  </span>
                  <span className="font-body text-[12px] leading-[18px] text-light-on-surface-variant tabular-nums">
                    {club.kitCount} {club.kitCount === 1 ? 'Kit' : 'Kits'}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Mobile Horizontal Scrollable Row */}
          <div className="flex md:hidden items-center gap-2 overflow-x-auto no-scrollbar px-4">
            {displayedClubs.map((club) => (
              <Link
                key={club.code}
                to={`/collections/club/${club.slug}`}
                className="shrink-0 w-44 bg-light-surface-container-lowest border border-light-outline-variant rounded p-2.5 flex items-center gap-2.5 hover:border-light-primary transition-colors text-left"
              >
                <TeamLogo club={club} size="sm" />
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[14px] leading-[20px] font-medium text-light-on-surface truncate">
                    {club.name}
                  </span>
                  <span className="font-body text-[12px] leading-[18px] text-light-on-surface-variant tabular-nums">
                    {club.kitCount} {club.kitCount === 1 ? 'Kit' : 'Kits'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* New Arrivals */}
      <ScrollRevealSection id="new-arrivals" className="px-4 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 md:gap-6">
          <div className="flex items-center justify-between md:border-b md:border-light-outline-variant md:pb-2">
            <div>
              <h2 className="font-headline text-[22px] md:text-[28px] leading-[26px] md:leading-[32px] font-bold text-light-on-surface">
                New Arrivals
              </h2>
              <p className="font-body text-[12px] md:text-[14px] leading-[18px] md:leading-[20px] text-light-on-surface-variant">
                2025/26 Matchday Releases
              </p>
            </div>
            <Link
              to="/shop"
              className="font-label text-[12px] leading-[16px] font-semibold text-light-primary hover:underline whitespace-nowrap"
            >
              Shop All {PRODUCTS.length} Kits
            </Link>
          </div>

          <HorizontalProductRail products={newArrivalsProducts} ariaLabel="New Arrivals" />
        </div>
      </ScrollRevealSection>

      {/* Best Sellers & Archive */}
      <ScrollRevealSection id="best-sellers" className="px-4 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 md:gap-6">
          <div className="flex items-center justify-between md:border-b md:border-light-outline-variant md:pb-2">
            <h2 className="font-headline text-[22px] md:text-[28px] leading-[26px] md:leading-[32px] font-bold text-light-on-surface">
              Best Sellers
            </h2>
            <Link
              to="/shop?sort=featured"
              className="font-label text-[12px] font-semibold text-light-primary hover:underline whitespace-nowrap"
            >
              View All
            </Link>
          </div>

          <HorizontalProductRail products={bestSellersProducts} ariaLabel="Best Sellers" />
        </div>
      </ScrollRevealSection>

      {/* Retro & Limited Drops */}
      <ScrollRevealSection id="retro-limited" className="px-4 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 md:gap-6">
          <div className="flex items-center justify-between md:border-b md:border-light-outline-variant md:pb-2">
            <h2 className="font-headline text-[22px] md:text-[28px] leading-[26px] md:leading-[32px] font-bold text-light-on-surface">
              Retro &amp; Limited Drops
            </h2>
            <Link
              to="/collections/retro-classics"
              className="font-label text-[12px] font-semibold text-light-primary hover:underline whitespace-nowrap"
            >
              Explore Retro
            </Link>
          </div>

          <HorizontalProductRail
            products={retroLimitedProducts}
            ariaLabel="Retro and Limited Drops"
          />
        </div>
      </ScrollRevealSection>

      {/* Compact Horizontal Information Strip */}
      <ScrollRevealSection className="px-4 md:px-12">
        <div className="max-w-7xl mx-auto bg-light-surface-container-low border border-light-outline-variant rounded px-3 py-3 md:px-6 md:py-3.5">
          <div className="flex md:grid md:grid-cols-4 items-center gap-4 md:gap-6 overflow-x-auto no-scrollbar">
            {infoItems.map(({ icon: Icon, label, detail }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 shrink-0 min-w-[155px] md:min-w-0"
              >
                <Icon className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-[12px] md:text-[13px] leading-[16px] font-semibold text-light-on-surface whitespace-nowrap">
                    {label}
                  </span>
                  <span className="font-body text-[11px] leading-[15px] text-light-on-surface-variant whitespace-nowrap">
                    {detail}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollRevealSection>
    </main>
  );
}
