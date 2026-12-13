import { useState, type FormEvent, type ReactNode } from 'react';
import { ArrowRight, RefreshCw, ShieldCheck, Tag, Truck } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { HeroCarousel } from '../components/HeroCarousel';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { TeamLogo } from '../components/TeamLogo';
import { useStore } from '../context/StoreContext';
import {
  ALL_CLUBS,
  CLUBS,
  EDITORIAL_BANNERS,
  PRODUCTS,
  REVIEWS,
} from '../data/catalog';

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
  const { showToast, applyCoupon } = useStore();
  const [showAllClubs, setShowAllClubs] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const displayedClubs = showAllClubs ? ALL_CLUBS : CLUBS;
  const newArrivalsProducts = PRODUCTS.filter((p) => p.section === 'new-arrivals');
  const desktopNationalProducts = PRODUCTS.filter(
    (p) => p.section === 'national-teams' && p.showOnDesktop,
  );
  const mobileNationalProducts = PRODUCTS.filter(
    (p) => p.section === 'national-teams' && p.showOnMobile,
  );
  const bestSellersAll = PRODUCTS.filter((p) => p.section === 'best-sellers');
  const mobileBestSellers = bestSellersAll.slice(0, 2);
  const mobileRetroLimited = bestSellersAll.slice(2, 4);

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterEmail('');
    showToast('Subscribed to Matchday Dispatch');
  };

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
                <span className="hidden md:inline">
                  2025/26 Home, Away &amp; Third Matchday Releases
                </span>
                <span className="md:hidden">2025/26 Matchday Releases</span>
              </p>
            </div>
            <Link
              to="/shop"
              className="font-label text-[12px] leading-[16px] font-semibold text-light-primary hover:underline whitespace-nowrap"
            >
              <span className="hidden md:inline">Shop All {PRODUCTS.length} Kits</span>
              <span className="md:hidden">Shop All</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 items-stretch">
            {newArrivalsProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* National Team Collection */}
      <ScrollRevealSection id="national-teams" className="px-4 md:px-12">
        {/* Desktop Split Showcase */}
        <div className="hidden md:grid max-w-7xl mx-auto grid-cols-12 gap-6 items-stretch">
          <div className="col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col justify-between h-full">
            <div className="aspect-[16/10] w-full bg-light-surface-container overflow-hidden">
              <SafeImage
                src={EDITORIAL_BANNERS.national}
                alt="International football jerseys on minimalist steel rack"
                fallbackLabel="National Team Collection"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-2 flex-1 justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-label text-[11px] leading-[14px] font-medium text-light-primary uppercase tracking-widest">
                  National Team Collection
                </span>
                <h2 className="font-headline text-[28px] leading-[32px] font-bold text-light-on-surface">
                  Colors of the World Stage
                </h2>
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant max-w-prose">
                  Inspired national team kits from Argentina, Brazil, France, Portugal, and
                  Germany—available in Stadium Fan and Player Match silhouettes.
                </p>
              </div>
              <div>
                <Link
                  to="/collections/national-teams"
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-light-surface-container-low text-light-on-surface border border-light-outline-variant rounded hover:border-light-primary transition-colors font-label text-[12px] font-semibold"
                >
                  Explore National Kits
                </Link>
              </div>
            </div>
          </div>

          <div className="col-span-6 grid grid-cols-2 gap-6 items-stretch">
            {desktopNationalProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

        {/* Mobile Stacked Showcase */}
        <div className="flex md:hidden flex-col gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
            <div className="aspect-[16/9] w-full bg-light-surface-container overflow-hidden">
              <SafeImage
                src={EDITORIAL_BANNERS.national}
                alt="International football jerseys on minimalist steel rack"
                fallbackLabel="National Team Collection"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex flex-col gap-1">
              <span className="font-label text-[11px] leading-[14px] font-medium text-light-primary uppercase tracking-wider">
                National Team Collection
              </span>
              <h2 className="font-headline text-[22px] leading-[26px] font-bold text-light-on-surface">
                Colors of the World Stage
              </h2>
              <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant text-pretty">
                Inspired national team kits from Argentina, Brazil, France, Portugal, and Germany.
              </p>
              <div className="pt-1">
                <Link
                  to="/collections/national-teams"
                  className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-light-primary"
                >
                  <span>Explore National Kits</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 items-stretch">
            {mobileNationalProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* Best Sellers & Archive */}
      <ScrollRevealSection id="best-sellers" className="px-4 md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col gap-4 md:gap-6">
          <div className="flex items-center justify-between md:border-b md:border-light-outline-variant md:pb-2">
            <h2 className="font-headline text-[22px] md:text-[28px] leading-[26px] md:leading-[32px] font-bold text-light-on-surface">
              <span className="hidden md:inline">Best Sellers &amp; Archive</span>
              <span className="md:hidden">Best Sellers</span>
            </h2>
            <Link
              to="/shop?sort=featured"
              className="font-label text-[12px] font-semibold text-light-primary hover:underline"
            >
              <span className="hidden md:inline">Supporter Favorites</span>
              <span className="md:hidden">Most Requested</span>
            </Link>
          </div>

          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {bestSellersAll.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="grid md:hidden grid-cols-2 gap-2 items-stretch">
            {mobileBestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* Retro Collection & Promotional Campaign */}
      <ScrollRevealSection id="retro-limited" className="px-4 md:px-12">
        {/* Desktop Retro Editorial Banner */}
        <div className="hidden md:grid max-w-7xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden grid-cols-12 items-center">
          <div className="col-span-7 aspect-[16/9] bg-light-surface-container overflow-hidden">
            <SafeImage
              src={EDITORIAL_BANNERS.retro}
              alt="Folded vintage 1990s retro football shirts with classic polo collars"
              fallbackLabel="1990-2008 Retro Edit"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="col-span-5 p-8 flex flex-col gap-4">
            <span className="font-label text-[11px] leading-[14px] font-medium text-light-primary uppercase tracking-widest">
              Heritage Archive
            </span>
            <h2 className="font-headline text-[44px] leading-[46px] tracking-[-0.4px] font-bold text-light-on-surface text-balance">
              The 1990–2008 Retro Edit
            </h2>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty">
              Heavyweight jacquard weaves, fold-over collars, and iconic tournament silhouettes
              re-issued for modern wardrobes.
            </p>
            <div className="flex items-center gap-4">
              <Link
                to="/collections/retro-classics"
                className="inline-flex items-center justify-center px-6 py-3 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container transition-colors font-label text-[14px] font-semibold"
              >
                Explore Retro
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Retro & Limited Drops */}
        <div className="flex md:hidden flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[22px] leading-[26px] font-bold text-light-on-surface">
              Retro &amp; Limited Drops
            </h2>
            <Link
              to="/collections/retro-classics"
              className="font-label text-[12px] font-semibold text-light-primary"
            >
              View Retro
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2 items-stretch">
            {mobileRetroLimited.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </ScrollRevealSection>

      {/* Promotional Campaign Banner */}
      <ScrollRevealSection className="px-4 md:px-12">
        <div className="max-w-7xl mx-auto bg-light-primary text-light-on-primary rounded p-5 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-[11px] uppercase tracking-widest text-light-inverse-primary font-semibold">
              Matchday Offer
            </span>
            <h2 className="font-headline text-[24px] md:text-[32px] leading-[28px] md:leading-[36px] font-bold">
              10% Off Club &amp; National Kits with FOOTBALL10
            </h2>
            <p className="font-body text-[13px] md:text-[14px] text-light-on-primary/85">
              Apply at checkout or click below to activate your matchday discount in your bag.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                applyCoupon('FOOTBALL10');
                showToast('Coupon FOOTBALL10 activated in your bag');
              }}
              className="px-5 py-3 bg-light-surface-container-lowest text-light-primary rounded font-label text-[13px] font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap"
            >
              Apply FOOTBALL10
            </button>
            <Link
              to="/shop"
              className="px-5 py-3 border border-light-on-primary/40 text-light-on-primary rounded font-label text-[13px] font-semibold hover:border-light-on-primary transition-colors whitespace-nowrap"
            >
              Browse Kits
            </Link>
          </div>
        </div>
      </ScrollRevealSection>

      {/* Brand Benefits & Supporter Reviews */}
      <ScrollRevealSection className="md:px-12">
        <div className="max-w-7xl mx-auto flex flex-col gap-8">
          <div className="px-4 md:px-0">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-light-surface-container-low border border-light-outline-variant rounded p-4 md:p-6">
              <div className="flex flex-col gap-1">
                <ShieldCheck className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-[14px] md:text-[15px] font-semibold text-light-on-surface">
                  <span className="hidden md:inline">Detailed Kit Craft</span>
                  <span className="md:hidden">Kit Craft</span>
                </h3>
                <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                  <span className="hidden md:inline">
                    Curated Fan, Player, Retro, and Two-Piece Set silhouettes in one catalog.
                  </span>
                  <span className="md:hidden">Fan, Player, Retro &amp; Set editions.</span>
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <Truck className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-[14px] md:text-[15px] font-semibold text-light-on-surface">
                  <span className="hidden md:inline">INR Size Pricing</span>
                  <span className="md:hidden">INR Pricing</span>
                </h3>
                <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                  <span className="hidden md:inline">
                    Transparent size-based pricing from ₹899 with ₹1,999 free-shipping threshold.
                  </span>
                  <span className="md:hidden">Demo shipping waived over ₹1,999.</span>
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <RefreshCw className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-[14px] md:text-[15px] font-semibold text-light-on-surface">
                  <span className="hidden md:inline">Live Bag Sizing</span>
                  <span className="md:hidden">Easy Sizing</span>
                </h3>
                <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                  <span className="hidden md:inline">
                    Change jersey sizes anytime in your bag with instant price recalculation.
                  </span>
                  <span className="md:hidden">Instant bag size &amp; price updates.</span>
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <Tag className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <h3 className="font-title text-[14px] md:text-[15px] font-semibold text-light-on-surface">
                  <span className="hidden md:inline">Shirt Personalization</span>
                  <span className="md:hidden">Custom Print</span>
                </h3>
                <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                  <span className="hidden md:inline">
                    Add custom player names and squad numbers directly on product pages.
                  </span>
                  <span className="md:hidden">Optional back name &amp; number.</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 md:gap-4">
            <div className="px-4 md:px-0 flex items-center justify-between md:border-b md:border-light-outline-variant md:pb-2">
              <h2 className="font-headline text-[22px] md:text-[28px] leading-[26px] md:leading-[32px] font-bold text-light-on-surface">
                Sample Supporter Reviews
              </h2>
              <span className="font-mono text-[13px] font-medium text-light-on-surface-variant tabular-nums">
                <span className="hidden md:inline">Demo Showcase · Sample Ratings</span>
                <span className="md:hidden">Sample Data</span>
              </span>
            </div>

            <div className="hidden md:grid grid-cols-3 gap-6">
              {REVIEWS.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[12px] font-semibold text-light-primary tabular-nums">
                      ★★★★★ {rev.rating}
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant">
                      Sample
                    </span>
                  </div>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface text-pretty">
                    {rev.desktopQuote}
                  </p>
                  <p className="font-label text-[11px] font-medium text-light-on-surface-variant mt-auto">
                    {rev.author}
                  </p>
                </article>
              ))}
            </div>

            <div className="flex md:hidden items-stretch gap-2 overflow-x-auto no-scrollbar px-4">
              {REVIEWS.map((rev) => (
                <article
                  key={rev.id}
                  className="shrink-0 w-72 bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-label text-[12px] font-semibold text-light-primary tabular-nums">
                      ★★★★★ {rev.rating}
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant">
                      Sample
                    </span>
                  </div>
                  <p className="font-body text-[12px] leading-[18px] text-light-on-surface text-pretty">
                    {rev.mobileQuote}
                  </p>
                  <p className="font-label text-[11px] font-medium text-light-on-surface-variant mt-auto">
                    {rev.author}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </ScrollRevealSection>

      {/* Newsletter */}
      <ScrollRevealSection className="px-4 md:px-12">
        <div className="max-w-7xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-8">
          <div className="flex flex-col gap-1 max-w-lg">
            <h2 className="font-headline text-[22px] md:text-[28px] leading-[26px] md:leading-[32px] font-bold text-light-on-surface">
              Matchday Dispatch
            </h2>
            <p className="font-body text-[12px] md:text-[14px] leading-[18px] md:leading-[20px] text-light-on-surface-variant">
              <span className="hidden md:inline">
                Receive early access to 2025/26 kit launches, limited-edition drops, and retro
                archive restocks.
              </span>
              <span className="md:hidden">
                Early access to 2025/26 kit launches and limited retro restocks.
              </span>
            </p>
          </div>
          <form
            onSubmit={handleNewsletterSubmit}
            className="flex flex-col md:flex-row md:items-center gap-2 w-full md:max-w-md"
          >
            <label className="flex-1">
              <span className="sr-only">Email address</span>
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 md:py-3 bg-light-surface-container-low text-light-on-surface placeholder:text-light-on-surface-variant border border-light-outline-variant rounded text-[14px] focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="w-full md:w-auto px-6 py-3 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container transition-colors shrink-0 font-label text-[14px] font-semibold whitespace-nowrap"
            >
              <span className="hidden md:inline">Subscribe</span>
              <span className="md:hidden">Join the Club</span>
            </button>
          </form>
        </div>
      </ScrollRevealSection>
    </main>
  );
}
