import { useEffect, type ReactNode } from 'react';
import { CheckCircle2, Heart, Home, LayoutGrid, Search, User } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CartDrawer } from './CartDrawer';
import { Navbar } from './Navbar';
import { SearchOverlay } from './SearchOverlay';
import { SizeGuideModal } from './SizeGuideModal';

export function Layout({ children }: { children: ReactNode }) {
  const {
    toastMsg,
    setCartDrawerOpen,
    setSearchOverlayOpen,
    setSizeGuideOpen,
    splashStage,
    hasPlayedEntrance,
    markEntrancePlayed,
  } = useStore();
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    if (splashStage !== 'active' && !hasPlayedEntrance && location.pathname !== '/') {
      markEntrancePlayed();
    }
  }, [location.pathname, splashStage, hasPlayedEntrance, markEntrancePlayed]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartDrawerOpen(false);
        setSearchOverlayOpen(false);
        setSizeGuideOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCartDrawerOpen, setSearchOverlayOpen, setSizeGuideOpen]);

  const navClass = (path: string) =>
    location.pathname === path
      ? 'text-light-primary'
      : 'text-light-on-surface-variant hover:text-light-on-surface';

  const surfaceVisible = splashStage !== 'active';
  const animateSurfaceEntrance = !hasPlayedEntrance && !prefersReducedMotion;

  return (
    <div
      className={`min-h-screen overflow-x-clip transition-colors duration-500 ${
        splashStage === 'complete' ? 'bg-light-surface' : 'bg-light-primary'
      }`}
    >
      <motion.div
        initial={animateSurfaceEntrance ? { opacity: 0 } : false}
        animate={{ opacity: surfaceVisible ? 1 : 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.14 : 0.6,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="bg-light-surface text-light-on-surface font-body min-h-screen flex flex-col pb-20 md:pb-0"
      >
        <Navbar />

        <div className="flex-1 flex flex-col">{children}</div>

      {/* Desktop Footer */}
      <footer className="hidden md:block mt-16 border-t border-light-outline-variant bg-light-surface-container-low px-12 py-10">
        <div className="max-w-7xl mx-auto grid grid-cols-12 gap-8 pb-8 border-b border-light-outline-variant">
          <div className="col-span-4 flex flex-col gap-2">
            <span className="font-headline text-[22px] leading-[26px] text-light-on-surface uppercase font-bold">
              Football Verse
            </span>
            <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant max-w-xs">
              Wear Your Football Passion. A curated portfolio showcase of club, national team, and
              heritage retro football jerseys.
            </p>
          </div>
          <div className="col-span-2 flex flex-col gap-2">
            <h3 className="font-label text-[12px] font-semibold text-light-on-surface uppercase tracking-wider">
              Shop
            </h3>
            <Link
              to="/shop"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              Shop All Jerseys
            </Link>
            <Link
              to="/collections/club-kits"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              Club Kits
            </Link>
            <Link
              to="/collections/limited-edition"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              Limited Edition
            </Link>
            <Link
              to="/wishlist"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              Saved Kits
            </Link>
          </div>
          <div className="col-span-3 flex flex-col gap-2">
            <h3 className="font-label text-[12px] font-semibold text-light-on-surface uppercase tracking-wider">
              Collections
            </h3>
            <Link
              to="/collections/club-kits"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              European Club Kits
            </Link>
            <Link
              to="/collections/national-teams"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              National Team Jerseys
            </Link>
            <Link
              to="/collections/retro-classics"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary"
            >
              1990–2008 Retro Archive
            </Link>
          </div>
          <div className="col-span-3 flex flex-col gap-2 items-start">
            <h3 className="font-label text-[12px] font-semibold text-light-on-surface uppercase tracking-wider">
              Customer Care
            </h3>
            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary text-left"
            >
              Player vs. Fan Fit Guide
            </button>
            <Link
              to="/cart"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary text-left"
            >
              Shopping Bag &amp; Coupons
            </Link>
            <Link
              to="/account"
              className="font-body text-[12px] text-light-on-surface-variant hover:text-light-primary text-left"
            >
              Account &amp; Demo Orders
            </Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex items-center justify-between">
          <p className="font-body text-[12px] text-light-on-surface-variant">
            © 2026 Football Verse. Portfolio storefront demonstration.
          </p>
          <p className="font-mono text-[13px] text-light-on-surface-variant">
            Currency: INR (₹) · English
          </p>
        </div>
      </footer>

      {/* Compact Mobile Footer */}
      <footer className="md:hidden mt-10 border-t border-light-outline-variant bg-light-surface-container-low px-4 py-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="font-headline text-[15px] text-light-on-surface uppercase font-bold">
            Football Verse
          </span>
          <span className="font-mono text-[13px] text-light-on-surface-variant">INR (₹)</span>
        </div>
        <p className="font-body text-[12px] text-light-on-surface-variant">
          Wear Your Football Passion. Curated club, national team, and archive football jersey
          showcase.
        </p>
        <div className="flex flex-wrap gap-4 font-label text-[12px] font-semibold text-light-on-surface">
          <Link to="/shop">Shop All</Link>
          <Link to="/collections/club-kits">Clubs</Link>
          <Link to="/collections/national-teams">National</Link>
          <Link to="/collections/retro-classics">Retro</Link>
          <button type="button" onClick={() => setSizeGuideOpen(true)}>
            Size Guide
          </button>
        </div>
        <p className="font-body text-[12px] text-light-on-surface-variant">
          © 2026 Football Verse. Portfolio storefront demonstration.
        </p>
      </footer>

      {/* Fixed Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest border-t border-light-outline-variant h-16 px-2 grid grid-cols-5 items-center"
      >
        <Link to="/" className={`flex flex-col items-center justify-center gap-0.5 ${navClass('/')}`}>
          <Home className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-medium">Home</span>
        </Link>
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 ${navClass('/shop')}`}
        >
          <LayoutGrid className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-medium">Shop</span>
        </Link>
        <button
          type="button"
          onClick={() => setSearchOverlayOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant hover:text-light-on-surface"
        >
          <Search className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-medium">Search</span>
        </button>
        <Link
          to="/wishlist"
          className={`flex flex-col items-center justify-center gap-0.5 ${navClass('/wishlist')}`}
        >
          <Heart className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-medium">Saved</span>
        </Link>
        <Link
          to="/account"
          className={`flex flex-col items-center justify-center gap-0.5 ${navClass('/account')}`}
        >
          <User className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-[11px] font-medium">Account</span>
        </Link>
      </nav>

      <CartDrawer />
      <SearchOverlay />
      <SizeGuideModal />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-4 md:px-6 py-3 rounded flex items-center justify-between md:gap-4 border border-light-outline-variant shadow-sm"
          >
            <span className="font-label text-[12px] font-semibold">{toastMsg}</span>
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>
      </motion.div>
    </div>
  );
}
