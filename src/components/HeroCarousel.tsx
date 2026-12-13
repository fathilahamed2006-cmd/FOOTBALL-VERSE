import { useCallback, useEffect, useRef, useState } from 'react';
import { Shirt } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { HERO_SLIDES } from '../data/catalog';

const AUTOPLAY_INTERVAL_MS = 5000;
const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

function getInitialIsDesktop(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches;
}

export function HeroCarousel() {
  const { splashStage, hasPlayedEntrance } = useStore();
  const total = HERO_SLIDES.length;
  const prefersReducedMotion = useReducedMotion();

  const canReveal = splashStage !== 'active';
  const isInitialEntrance = !hasPlayedEntrance;

  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [pendingIndex, setPendingIndex] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(getInitialIsDesktop);

  // Interaction & visibility pause flags
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false,
  );

  // Image loading state (tracks only URLs requested for the active viewport)
  const [loadedUrls, setLoadedUrls] = useState<Record<string, true>>({});
  const [errorUrls, setErrorUrls] = useState<Record<string, true>>({});
  const inFlightRef = useRef<Set<string>>(new Set());

  // Touch swipe tracking
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const touchDeltaX = useRef(0);
  const touchDeltaY = useRef(0);

  const getSlideSrc = useCallback(
    (idx: number) => {
      const slide = HERO_SLIDES[(idx + total) % total];
      return isDesktop ? slide.desktopImg : slide.mobileImg;
    },
    [isDesktop, total],
  );

  const markLoaded = useCallback((url: string) => {
    inFlightRef.current.delete(url);
    setLoadedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  const markError = useCallback((url: string) => {
    inFlightRef.current.delete(url);
    setErrorUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  const preloadUrl = useCallback(
    (url: string) => {
      if (!url || loadedUrls[url] || errorUrls[url] || inFlightRef.current.has(url)) {
        return;
      }
      inFlightRef.current.add(url);
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => undefined).finally(() => markLoaded(url));
        } else {
          markLoaded(url);
        }
      };
      img.onerror = () => {
        markError(url);
      };
      img.src = url;
    },
    [loadedUrls, errorUrls, markLoaded, markError],
  );

  // Keep viewport breakpoint synchronized without unnecessary downloads
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Pause autoplay cleanly when document tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      setIsPageHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Preload active slide first, then preload only the upcoming slide
  useEffect(() => {
    const activeSrc = getSlideSrc(current);
    const nextSrc = getSlideSrc(current + 1);
    preloadUrl(activeSrc);

    if (loadedUrls[activeSrc] || errorUrls[activeSrc]) {
      preloadUrl(nextSrc);
    }
  }, [current, getSlideSrc, preloadUrl, loadedUrls, errorUrls]);

  // Preload pending manual selection and complete transition once ready
  useEffect(() => {
    if (pendingIndex === null) return;
    const targetSrc = getSlideSrc(pendingIndex);
    preloadUrl(targetSrc);

    if (loadedUrls[targetSrc] || errorUrls[targetSrc]) {
      setCurrent(pendingIndex);
      setPendingIndex(null);
    }
  }, [pendingIndex, getSlideSrc, preloadUrl, loadedUrls, errorUrls]);

  const navigateToSlide = useCallback(
    (targetIdx: number, explicitDirection?: 1 | -1) => {
      const normalized = ((targetIdx % total) + total) % total;
      if (normalized === current && pendingIndex === null) return;

      const computedDirection: 1 | -1 =
        explicitDirection ??
        (normalized === (current + 1) % total
          ? 1
          : normalized === (current - 1 + total) % total
            ? -1
            : normalized > current
              ? 1
              : -1);

      setDirection(computedDirection);

      const targetSrc = getSlideSrc(normalized);
      if (loadedUrls[targetSrc] || errorUrls[targetSrc]) {
        setPendingIndex(null);
        setCurrent(normalized);
      } else {
        preloadUrl(targetSrc);
        setPendingIndex(normalized);
      }
    },
    [current, pendingIndex, total, getSlideSrc, loadedUrls, errorUrls, preloadUrl],
  );

  // Single autoplay timer; paused while splash screen is visible/exiting and on interaction
  const isPaused =
    splashStage !== 'complete' ||
    Boolean(prefersReducedMotion) ||
    isHovered ||
    isFocused ||
    isTouching ||
    isPageHidden ||
    pendingIndex !== null;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      navigateToSlide(current + 1, 1);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, current, navigateToSlide]);

  const activeSlide = HERO_SLIDES[current];
  const activeSrc = isDesktop ? activeSlide.desktopImg : activeSlide.mobileImg;
  const activeReady = Boolean(loadedUrls[activeSrc]);
  const activeError = Boolean(errorUrls[activeSrc]);

  const imageEase: [number, number, number, number] = [0.22, 1, 0.36, 1];
  const textEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

  const isFirstMountEntrance = isInitialEntrance && current === 0;
  const heroMediaRevealReady = canReveal && (activeReady || activeError);
  const eyebrowDelay = prefersReducedMotion ? 0 : isFirstMountEntrance ? 0.28 : 0.02;
  const headlineDelay = prefersReducedMotion ? 0 : isFirstMountEntrance ? 0.4 : 0.08;
  const descDelay = prefersReducedMotion ? 0 : isFirstMountEntrance ? 0.52 : 0.16;
  const ctaDelay = prefersReducedMotion ? 0 : isFirstMountEntrance ? 0.66 : 0.24;
  const textDurationFactor = isFirstMountEntrance ? 1.08 : 1;

  const renderFallbackArtwork = (playerName: string) => (
    <div
      role="img"
      aria-label={activeSlide.alt}
      className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 text-center"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 50% 25%, rgba(165, 208, 183, 0.18), rgba(20, 61, 43, 0.65) 55%, #002717 100%)',
      }}
    >
      <Shirt className="w-12 h-12 text-light-inverse-primary/80" aria-hidden="true" />
      <span className="font-headline text-[24px] tracking-[0.06em] uppercase font-bold text-light-on-primary">
        {playerName}
      </span>
      <span className="font-label text-[11px] tracking-[0.2em] uppercase text-light-inverse-primary/80">
        Football Verse Campaign
      </span>
    </div>
  );

  return (
    <section
      id="hero-carousel"
      role="region"
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Football Superstar Editorial Carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          navigateToSlide(current - 1, -1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          navigateToSlide(current + 1, 1);
        }
      }}
      onTouchStart={(e) => {
        if (e.touches.length !== 1) return;
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
        touchDeltaX.current = 0;
        touchDeltaY.current = 0;
        setIsTouching(true);
      }}
      onTouchMove={(e) => {
        if (e.touches.length !== 1) return;
        touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
        touchDeltaY.current = e.touches[0].clientY - touchStartY.current;
      }}
      onTouchEnd={() => {
        const isHorizontalIntent =
          Math.abs(touchDeltaX.current) > Math.abs(touchDeltaY.current) &&
          Math.abs(touchDeltaX.current) > 36;
        if (isHorizontalIntent) {
          if (touchDeltaX.current < 0) {
            navigateToSlide(current + 1, 1);
          } else {
            navigateToSlide(current - 1, -1);
          }
        }
        touchDeltaX.current = 0;
        touchDeltaY.current = 0;
        setIsTouching(false);
      }}
      onTouchCancel={() => {
        touchDeltaX.current = 0;
        touchDeltaY.current = 0;
        setIsTouching(false);
      }}
      className="relative bg-light-inverse-surface md:bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
    >
      {/* Desktop & Tablet Editorial Composition (768px, 1024px, 1440px) */}
      <div className="hidden md:block px-8 lg:px-12 pt-8 pb-6">
        <div className="max-w-7xl mx-auto">
          <div
            className="grid grid-cols-12 gap-6 lg:gap-10 items-center"
            aria-roledescription="slide"
            aria-label={`Slide ${current + 1} of ${total}: ${activeSlide.player}`}
          >
            {/* Left Copy Column with Fixed Minimum Height to Prevent Layout Shifts */}
            <div className="col-span-5 md:min-h-[280px] lg:min-h-[320px] flex flex-col justify-center">
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={
                    prefersReducedMotion || (hasPlayedEntrance && current === 0)
                      ? { opacity: 1 }
                      : { opacity: 0 }
                  }
                  animate={{ opacity: canReveal ? 1 : 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0, transition: { duration: 0.08 } }
                      : { opacity: 0, y: -6, transition: { duration: 0.16, ease: 'easeIn' } }
                  }
                  className="flex flex-col gap-3.5 lg:gap-4"
                >
                  <motion.div
                    initial={
                      prefersReducedMotion || (hasPlayedEntrance && current === 0)
                        ? false
                        : { opacity: 0, y: 10 }
                    }
                    animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.44 * textDurationFactor,
                      delay: canReveal ? eyebrowDelay : 0,
                      ease: textEase,
                    }}
                    className="flex items-center gap-2"
                  >
                    <span className="w-6 h-0.5 bg-light-primary" aria-hidden="true" />
                    <span className="font-label text-[12px] leading-[16px] tracking-[0.3px] font-semibold text-light-primary uppercase">
                      {activeSlide.indexLabel}
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={
                      prefersReducedMotion || (hasPlayedEntrance && current === 0)
                        ? false
                        : { opacity: 0, y: 12 }
                    }
                    animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.5 * textDurationFactor,
                      delay: canReveal ? headlineDelay : 0,
                      ease: textEase,
                    }}
                    className="font-headline md:text-[42px] md:leading-[44px] lg:text-[54px] lg:leading-[56px] xl:text-[64px] xl:leading-[64px] tracking-[-0.6px] font-bold text-light-on-surface text-balance uppercase"
                  >
                    {activeSlide.headline}
                  </motion.h1>

                  <motion.p
                    initial={
                      prefersReducedMotion || (hasPlayedEntrance && current === 0)
                        ? false
                        : { opacity: 0, y: 10 }
                    }
                    animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.48 * textDurationFactor,
                      delay: canReveal ? descDelay : 0,
                      ease: textEase,
                    }}
                    className="font-body text-[14px] lg:text-[16px] leading-[22px] lg:leading-[24px] text-light-on-surface-variant text-pretty max-w-prose"
                  >
                    {activeSlide.description}
                  </motion.p>

                  <motion.div
                    initial={
                      prefersReducedMotion || (hasPlayedEntrance && current === 0)
                        ? false
                        : { opacity: 0, y: 8 }
                    }
                    animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.44 * textDurationFactor,
                      delay: canReveal ? ctaDelay : 0,
                      ease: textEase,
                    }}
                    className="flex items-center gap-4 pt-1"
                  >
                    <Link
                      to={activeSlide.ctaHref}
                      className="inline-flex items-center justify-center gap-2 px-7 lg:px-8 py-3.5 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
                    >
                      <span className="font-label text-[13px] lg:text-[14px] leading-[18px] tracking-[0.2px] font-semibold">
                        {activeSlide.ctaLabel}
                      </span>
                    </Link>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Cinematic Superstar Stage */}
            <div className="col-span-7">
              <div className="relative aspect-[16/10] max-h-[500px] w-full rounded overflow-hidden border border-light-outline-variant bg-light-primary">
                <AnimatePresence initial={false} mode="sync" custom={direction}>
                  <motion.div
                    key={activeSlide.id}
                    custom={direction}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : isFirstMountEntrance
                          ? { opacity: 0, x: 0, scale: 1.032 }
                          : { opacity: 0, x: direction * 28, scale: 1.045 }
                    }
                    animate={
                      isFirstMountEntrance
                        ? heroMediaRevealReady
                          ? { opacity: 1, x: 0, scale: 1 }
                          : { opacity: 0, x: 0, scale: 1.032 }
                        : { opacity: 1, x: 0, scale: 1 }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: -direction * 20, scale: 1 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : isFirstMountEntrance ? 0.78 : 0.7,
                      delay: prefersReducedMotion || !isFirstMountEntrance || !heroMediaRevealReady ? 0 : 0.18,
                      ease: imageEase,
                    }}
                    className="absolute inset-0 will-change-transform"
                  >
                    {activeError ? (
                      renderFallbackArtwork(activeSlide.player)
                    ) : (
                      <>
                        {!activeReady && (
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-br from-light-primary via-light-primary-container to-light-inverse-surface"
                          />
                        )}
                        <img
                          src={activeSlide.desktopImg}
                          alt={activeSlide.alt}
                          referrerPolicy="no-referrer"
                          loading="eager"
                          fetchPriority={current === 0 ? 'high' : 'auto'}
                          decoding="async"
                          onLoad={() => markLoaded(activeSlide.desktopImg)}
                          onError={() => markError(activeSlide.desktopImg)}
                          style={{
                            objectPosition: activeSlide.desktopObjectPosition || '50% 15%',
                          }}
                          className={`w-full h-full object-cover transition-opacity duration-300 ${
                            activeReady ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-light-inverse-surface/20 via-transparent to-transparent" />
                      </>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Minimal Editorial Pagination Indicators (Desktop) */}
          <motion.div
            initial={!isInitialEntrance || prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: canReveal ? 1 : 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              delay: canReveal && isInitialEntrance && !prefersReducedMotion ? 0.56 : 0,
              ease: textEase,
            }}
            className="flex items-center justify-between pt-5 mt-5 border-t border-light-outline-variant"
          >
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose a hero slide">
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === current;
                const pending = idx === pendingIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${idx + 1}: ${slide.player}`}
                    onClick={() => navigateToSlide(idx)}
                    className="py-2 px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
                  >
                    <span
                      className={`block h-1 w-10 rounded-full transition-colors duration-200 ${
                        active
                          ? 'bg-light-primary'
                          : pending
                            ? 'bg-light-primary/50'
                            : 'bg-light-outline-variant hover:bg-light-on-surface-variant'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
              0{current + 1} / 0{total}
            </span>
          </motion.div>
        </div>
      </div>

      {/* Mobile Portrait Art-Directed Carousel (360px, 390px, 430px) */}
      <div className="md:hidden relative aspect-[3/4] min-h-[480px] max-h-[620px] w-full overflow-hidden bg-light-primary">
        <AnimatePresence initial={false} mode="sync" custom={direction}>
          <motion.div
            key={activeSlide.id}
            custom={direction}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : isFirstMountEntrance
                  ? { opacity: 0, x: 0, scale: 1.03 }
                  : { opacity: 0, x: direction * 24, scale: 1.04 }
            }
            animate={
              isFirstMountEntrance
                ? heroMediaRevealReady
                  ? { opacity: 1, x: 0, scale: 1 }
                  : { opacity: 0, x: 0, scale: 1.03 }
                : { opacity: 1, x: 0, scale: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -direction * 18, scale: 1 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : isFirstMountEntrance ? 0.78 : 0.7,
              delay: prefersReducedMotion || !isFirstMountEntrance || !heroMediaRevealReady ? 0 : 0.18,
              ease: imageEase,
            }}
            className="absolute inset-0 will-change-transform"
            aria-roledescription="slide"
            aria-label={`Slide ${current + 1} of ${total}: ${activeSlide.player}`}
          >
            {activeError ? (
              renderFallbackArtwork(activeSlide.player)
            ) : (
              <>
                {!activeReady && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-light-primary-container to-light-inverse-surface"
                  />
                )}
                <img
                  src={activeSlide.mobileImg}
                  alt={activeSlide.alt}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  fetchPriority={current === 0 ? 'high' : 'auto'}
                  decoding="async"
                  onLoad={() => markLoaded(activeSlide.mobileImg)}
                  onError={() => markError(activeSlide.mobileImg)}
                  style={{
                    objectPosition: activeSlide.mobileObjectPosition || '50% 10%',
                  }}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    activeReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Measured Scrim Keeping Face Unobstructed & Lower Copy Crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-light-inverse-surface via-light-inverse-surface/80 via-[38%] to-transparent"
        />

        {/* Mobile Staggered Copy */}
        <div className="absolute inset-x-0 bottom-0 p-4 pb-12 z-10">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={
                prefersReducedMotion || (hasPlayedEntrance && current === 0)
                  ? { opacity: 1 }
                  : { opacity: 0 }
              }
              animate={{ opacity: canReveal ? 1 : 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0, transition: { duration: 0.08 } }
                  : { opacity: 0, y: -4, transition: { duration: 0.15, ease: 'easeIn' } }
              }
              className="flex flex-col gap-2"
            >
              <motion.span
                initial={
                  prefersReducedMotion || (hasPlayedEntrance && current === 0)
                    ? false
                    : { opacity: 0, y: 8 }
                }
                animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.4 * textDurationFactor,
                  delay: canReveal ? eyebrowDelay : 0,
                  ease: textEase,
                }}
                className="font-label text-[11px] leading-[14px] font-medium text-light-inverse-primary uppercase tracking-widest"
              >
                {activeSlide.player}
              </motion.span>

              <motion.h1
                initial={
                  prefersReducedMotion || (hasPlayedEntrance && current === 0)
                    ? false
                    : { opacity: 0, y: 12 }
                }
                animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.46 * textDurationFactor,
                  delay: canReveal ? headlineDelay : 0,
                  ease: textEase,
                }}
                className="font-headline text-[36px] min-[390px]:text-[40px] leading-[38px] min-[390px]:leading-[42px] tracking-[-0.4px] font-bold text-light-inverse-on-surface text-balance uppercase"
              >
                {activeSlide.headline}
              </motion.h1>

              <motion.p
                initial={
                  prefersReducedMotion || (hasPlayedEntrance && current === 0)
                    ? false
                    : { opacity: 0, y: 10 }
                }
                animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.44 * textDurationFactor,
                  delay: canReveal ? descDelay : 0,
                  ease: textEase,
                }}
                className="font-body text-[13px] min-[390px]:text-[14px] leading-[19px] min-[390px]:leading-[20px] text-light-inverse-on-surface/90 text-pretty max-w-prose"
              >
                {activeSlide.description}
              </motion.p>

              <motion.div
                initial={
                  prefersReducedMotion || (hasPlayedEntrance && current === 0)
                    ? false
                    : { opacity: 0, y: 8 }
                }
                animate={canReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.42 * textDurationFactor,
                  delay: canReveal ? ctaDelay : 0,
                  ease: textEase,
                }}
                className="flex items-center gap-2 pt-1"
              >
                <Link
                  to={activeSlide.ctaHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-light-primary text-light-on-primary rounded hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span className="font-label text-[13px] leading-[18px] tracking-[0.2px] font-semibold">
                    {activeSlide.ctaLabel}
                  </span>
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile Pagination Indicators */}
        <motion.div
          initial={!isInitialEntrance || prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: canReveal ? 1 : 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.45,
            delay: canReveal && isInitialEntrance && !prefersReducedMotion ? 0.56 : 0,
            ease: textEase,
          }}
          className="absolute inset-x-0 bottom-2 px-4 flex items-center gap-2 z-10"
          role="tablist"
          aria-label="Choose a hero slide"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const active = idx === current;
            const pending = idx === pendingIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Slide ${idx + 1}: ${slide.player}`}
                onClick={() => navigateToSlide(idx)}
                className="py-2.5 px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-inverse-primary rounded-sm"
              >
                <span
                  className={`block h-1 w-8 rounded-full transition-colors duration-200 ${
                    active
                      ? 'bg-light-surface-container-lowest'
                      : pending
                        ? 'bg-light-surface-container-lowest/65'
                        : 'bg-light-surface-container-lowest/35'
                  }`}
                />
              </button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
