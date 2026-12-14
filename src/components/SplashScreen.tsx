import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { markSplashSeenInSession, useStore } from '../context/StoreContext';

const SPLASH_DISPLAY_DURATION_MS = 2550;
const SPLASH_EXIT_DURATION_MS = 450;
const MAX_SPLASH_WAIT_MS = 3200;

export function SplashScreen() {
  const { splashStage, setSplashStage, markEntrancePlayed } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const visibleAtRef = useRef<number | null>(null);
  const exitStartedRef = useRef(false);
  const completedRef = useRef(false);

  const active = splashStage !== 'complete';
  const exiting = splashStage === 'exiting';

  const finishSplash = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    markSplashSeenInSession();
    setSplashStage('complete');
    markEntrancePlayed();
  }, [setSplashStage, markEntrancePlayed]);

  useEffect(() => {
    if (!active) return;

    // Record session view immediately after initial render so refreshes in the same tab skip the splash
    markSplashSeenInSession();

    if (visibleAtRef.current === null) {
      visibleAtRef.current = performance.now();
    }

    let minDurationElapsed = false;
    let appReady = document.readyState === 'complete';
    let minTimer: number | null = null;

    const startExit = () => {
      if (exitStartedRef.current) return;
      exitStartedRef.current = true;
      setSplashStage('exiting');
    };

    const tryStartExit = () => {
      if (!minDurationElapsed || !appReady) return;
      startExit();
    };

    const scheduleCheck = (delayMs: number) => {
      if (minTimer !== null) {
        window.clearTimeout(minTimer);
      }
      minTimer = window.setTimeout(() => {
        const elapsed = performance.now() - (visibleAtRef.current ?? performance.now());
        if (elapsed < SPLASH_DISPLAY_DURATION_MS) {
          scheduleCheck(Math.ceil(SPLASH_DISPLAY_DURATION_MS - elapsed) + 1);
          return;
        }
        minDurationElapsed = true;
        tryStartExit();
      }, delayMs);
    };

    const elapsedSoFar = performance.now() - visibleAtRef.current;
    const remainingMs = Math.max(0, Math.ceil(SPLASH_DISPLAY_DURATION_MS - elapsedSoFar));
    scheduleCheck(remainingMs);

    // Hard safety cap guarantees users are never stuck even if window.load is delayed
    const maxWaitTimer = window.setTimeout(() => {
      minDurationElapsed = true;
      appReady = true;
      startExit();
    }, MAX_SPLASH_WAIT_MS);

    const handleLoad = () => {
      appReady = true;
      tryStartExit();
    };

    if (!appReady) {
      window.addEventListener('load', handleLoad, { once: true });
    }

    return () => {
      if (minTimer !== null) {
        window.clearTimeout(minTimer);
      }
      window.clearTimeout(maxWaitTimer);
      window.removeEventListener('load', handleLoad);
    };
  }, [active, setSplashStage]);

  useEffect(() => {
    if (!active || !exiting) return;

    const fallbackDelay = prefersReducedMotion ? 180 : SPLASH_EXIT_DURATION_MS + 80;
    const doneTimer = window.setTimeout(finishSplash, fallbackDelay);

    return () => {
      window.clearTimeout(doneTimer);
    };
  }, [active, exiting, prefersReducedMotion, finishSplash]);

  if (!active) return null;

  return (
    <AnimatePresence onExitComplete={finishSplash}>
      {!exiting && (
        <motion.div
          key="football-verse-splash"
          role="status"
          aria-live="polite"
          aria-label="Football Verse loading"
          initial={{ opacity: 1, scale: 1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, pointerEvents: 'none' }
              : { opacity: 0, scale: 1.015, pointerEvents: 'none' }
          }
          transition={{
            duration: prefersReducedMotion ? 0.14 : SPLASH_EXIT_DURATION_MS / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-light-primary text-light-on-primary px-6 select-none overflow-hidden will-change-transform"
        >
          {/* Stadium floodlight atmospheric illumination */}
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 80% 50% at 50% 18%, rgba(165, 208, 183, 0.15), rgba(20, 61, 43, 0.34) 52%, rgba(0, 39, 23, 0.98) 86%)',
            }}
          />

          {/* Subtle architectural pitch centerline horizon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center opacity-[0.06]"
          >
            <div className="w-full h-px bg-light-inverse-primary" />
            <div className="absolute w-36 h-36 sm:w-44 sm:h-44 md:w-56 md:h-56 rounded-full border border-light-inverse-primary" />
          </div>

          {/* Center Brand Lockup */}
          <motion.div
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.99 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.36,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 flex flex-col items-center text-center max-w-md w-full"
          >
            {/* Existing FV Brand Monogram */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mb-5 w-12 h-12 sm:w-14 sm:h-14 rounded-lg border border-light-inverse-primary/35 bg-light-primary-container/50 flex items-center justify-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                className="w-8 h-8 sm:w-9 sm:h-9"
                aria-hidden="true"
              >
                <path
                  d="M15 20h14.5v5.2H20.8v4.5h7.6v5h-7.6V44H15V20zm17.5 0h6.1l4.4 16.5L47.4 20h6L46 44h-6.1l-7.4-24z"
                  fill="currentColor"
                />
              </svg>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.48,
                delay: prefersReducedMotion ? 0 : 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-headline text-[38px] sm:text-[52px] md:text-[64px] leading-none tracking-[0.07em] font-bold text-light-on-primary uppercase"
            >
              Football Verse
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.42,
                delay: prefersReducedMotion ? 0 : 0.24,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-label text-[10px] sm:text-[12px] leading-[16px] tracking-[0.26em] font-medium text-light-inverse-primary uppercase mt-3"
            >
              Wear Your Football Passion.
            </motion.p>

            {/* Thin Precision Loading Indicator synced to splash duration */}
            <div
              aria-hidden="true"
              className="w-32 sm:w-44 h-[2px] bg-light-on-primary/15 rounded-full overflow-hidden mt-7"
            >
              <motion.div
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 2.25,
                  delay: prefersReducedMotion ? 0 : 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="w-full h-full origin-left bg-light-inverse-primary"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
