import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const MENU_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'All Jersey', to: '/shop' },
] as const;

export function Navbar() {
  const {
    cartCount,
    wishlistIds,
    user,
    setCartDrawerOpen,
    setSearchOverlayOpen,
    splashStage,
    hasPlayedEntrance,
  } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  const canReveal = splashStage !== 'active';
  const animateEntrance = !hasPlayedEntrance && !prefersReducedMotion;
  const headerTransition = {
    duration: animateEntrance ? 0.45 : prefersReducedMotion ? 0.12 : 0,
    delay: animateEntrance && canReveal ? 0.12 : 0,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-light-primary text-light-on-primary px-4 md:px-6 lg:px-12 py-2">
        <motion.div
          initial={animateEntrance ? { opacity: 0, y: 6 } : false}
          animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          transition={headerTransition}
          className="max-w-7xl mx-auto flex items-center justify-center md:justify-between"
        >
          <p className="hidden md:block font-label text-[11px] leading-[14px] tracking-[0.5px] font-medium">
            Free Shipping Demo Threshold on orders over ₹1,999
          </p>
          <p className="hidden md:block font-mono text-[12px] lg:text-[13px] leading-[18px] tracking-[0.1px] font-medium">
            Club, National &amp; Retro Jersey Showcase · INR (₹)
          </p>
          <p className="md:hidden font-label text-[11px] leading-[14px] tracking-[0.5px] font-medium text-center">
            Free Shipping Demo over ₹1,999 · Jersey Showcase
          </p>
        </motion.div>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 md:px-6 lg:px-12 h-14 md:h-20 flex items-center">
        <motion.div
          initial={animateEntrance ? { opacity: 0, y: 8 } : false}
          animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={headerTransition}
          className="max-w-7xl w-full mx-auto flex items-center justify-between gap-3 md:gap-8"
        >
          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="site-navigation-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              {menuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="font-headline text-[17px] md:text-[22px] leading-[22px] md:leading-[26px] tracking-tight md:tracking-[-0.1px] text-light-on-surface uppercase font-bold shrink-0 whitespace-nowrap"
            >
              Football Verse
            </Link>
          </div>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
            {MENU_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`font-label text-[14px] leading-[18px] tracking-[0.2px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive(item.to)
                    ? 'text-light-primary underline underline-offset-4'
                    : 'text-light-on-surface hover:text-light-primary'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOverlayOpen(true)}
              aria-label="Search jerseys"
              className="inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            <Link
              to="/wishlist"
              aria-label={`Saved kits (${wishlistIds.length})`}
              className="hidden md:inline-flex relative items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" aria-hidden="true" />
              {wishlistIds.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary"
                />
              )}
            </Link>
            <Link
              to="/account"
              aria-label={user ? `Account (${user.name})` : 'Sign in or create account'}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <User className="w-[18px] h-[18px]" aria-hidden="true" />
              {user && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary"
                />
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Shopping Cart with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded md:bg-light-surface-container-low md:border md:border-light-outline-variant text-light-on-surface hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute top-1 right-1 md:-top-1.5 md:-right-1.5 inline-flex items-center justify-center min-w-4 md:min-w-5 h-4 md:h-5 px-1 rounded-full bg-light-primary text-light-on-primary tabular-nums font-label text-[10px] md:text-[11px] leading-[14px] font-medium"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </motion.div>
      </header>

      {/* Slide-Over Navigation Menu (Mobile, Tablet & Desktop) */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50">
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-light-scrim/45"
            />
            <motion.nav
              id="site-navigation-menu"
              aria-label="Site Navigation Menu"
              initial={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.26,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 h-full w-[80%] max-w-[300px] bg-light-surface-container-lowest border-r border-light-outline-variant shadow-xl flex flex-col"
            >
              <div className="h-14 md:h-20 px-4 md:px-6 border-b border-light-outline-variant flex items-center justify-between shrink-0">
                <span className="font-headline text-[17px] md:text-[20px] uppercase font-bold text-light-on-surface">
                  Football Verse
                </span>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMenuOpen(false)}
                  className="w-10 h-10 inline-flex items-center justify-center rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 flex flex-col">
                {MENU_ITEMS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className={`py-3.5 font-title text-[15px] font-semibold border-b border-light-outline-variant transition-colors ${
                      isActive(item.to)
                        ? 'text-light-primary'
                        : 'text-light-on-surface hover:text-light-primary'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
