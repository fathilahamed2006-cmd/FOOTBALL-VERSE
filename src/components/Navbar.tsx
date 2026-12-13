import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
    setMobileMenuOpen(false);
  }, [location.pathname]);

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
        {/* Desktop & Tablet Header */}
        <motion.div
          initial={animateEntrance ? { opacity: 0, y: 8 } : false}
          animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={headerTransition}
          className="hidden md:flex max-w-7xl w-full mx-auto items-center justify-between gap-4 lg:gap-8"
        >
          <Link
            to="/"
            className="font-headline text-[20px] lg:text-[22px] leading-[26px] tracking-[-0.1px] text-light-on-surface uppercase font-bold shrink-0 whitespace-nowrap"
          >
            Football Verse
          </Link>

          <nav aria-label="Primary Desktop Navigation" className="flex items-center gap-3.5 lg:gap-6">
            <Link
              to="/shop"
              className={`font-label text-[13px] lg:text-[14px] leading-[18px] tracking-[0.2px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive('/shop')
                  ? 'text-light-primary underline underline-offset-4'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              Shop All
            </Link>
            <Link
              to="/collections/club-kits"
              className={`font-label text-[13px] lg:text-[14px] leading-[18px] tracking-[0.2px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive('/collections/club-kits')
                  ? 'text-light-primary underline underline-offset-4'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              Club Kits
            </Link>
            <Link
              to="/collections/national-teams"
              className={`font-label text-[13px] lg:text-[14px] leading-[18px] tracking-[0.2px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive('/collections/national-teams')
                  ? 'text-light-primary underline underline-offset-4'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              National Teams
            </Link>
            <Link
              to="/collections/retro-classics"
              className={`font-label text-[13px] lg:text-[14px] leading-[18px] tracking-[0.2px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive('/collections/retro-classics')
                  ? 'text-light-primary underline underline-offset-4'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              Retro Classics
            </Link>
            <Link
              to="/collections/limited-edition"
              className={`font-label text-[13px] lg:text-[14px] leading-[18px] tracking-[0.2px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive('/collections/limited-edition')
                  ? 'text-light-primary underline underline-offset-4'
                  : 'text-light-on-surface hover:text-light-primary'
              }`}
            >
              Limited Edition
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOverlayOpen(true)}
              aria-label="Search catalog"
              className="inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            <Link
              to="/wishlist"
              aria-label={`Saved kits (${wishlistIds.length})`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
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
              className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-light-primary text-light-on-primary tabular-nums font-label text-[11px] leading-[14px] font-medium"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Mobile Header */}
        <motion.div
          initial={animateEntrance ? { opacity: 0, y: 8 } : false}
          animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={headerTransition}
          className="flex md:hidden w-full items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="font-headline text-[16px] leading-[22px] text-light-on-surface tracking-tight uppercase font-bold whitespace-nowrap"
            >
              Football Verse
            </Link>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOverlayOpen(true)}
              aria-label="Search kits"
              className="inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            <Link
              to="/account"
              aria-label="Account"
              className="inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <User className="w-[18px] h-[18px]" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`Shopping Cart with ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute top-1 right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-light-primary text-light-on-primary tabular-nums font-label text-[10px] leading-[14px] font-medium"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </motion.div>
      </header>

      {/* Mobile Slide-Down Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-drawer"
          aria-label="Primary Mobile Navigation"
          className="md:hidden bg-light-surface-container-lowest border-b border-light-outline-variant px-4 py-4 flex flex-col gap-2"
        >
          <Link
            to="/shop"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 font-title text-[14px] font-medium text-light-on-surface border-b border-light-outline-variant"
          >
            Shop All 2025/26 Jerseys
          </Link>
          <Link
            to="/collections/club-kits"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 font-title text-[14px] font-medium text-light-on-surface border-b border-light-outline-variant"
          >
            Club Jerseys
          </Link>
          <Link
            to="/collections/national-teams"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 font-title text-[14px] font-medium text-light-on-surface border-b border-light-outline-variant"
          >
            National Teams
          </Link>
          <Link
            to="/collections/retro-classics"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 font-title text-[14px] font-medium text-light-on-surface border-b border-light-outline-variant"
          >
            Retro Classics
          </Link>
          <Link
            to="/collections/limited-edition"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 font-title text-[14px] font-medium text-light-on-surface"
          >
            Limited Edition Drops
          </Link>
        </nav>
      )}
    </>
  );
}
