import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useStore } from '../context/StoreContext';

const MINIMUM_SPLASH_DURATION_MS = 5000;

export function SplashScreen() {
  const { splashStage, setSplashStage } = useStore();
  const prefersReducedMotion = useReducedMotion();
  const visibleAtRef = useRef<number | null>(null);
  const exitStartedRef = useRef(false);

  const active = splashStage !== 'complete';
  const exiting = splashStage === 'exiting';

  const finishSplash = useCallback(() => {
    setSplashStage('complete');
  }, [setSplashStage]);

  useEffect(() => {
    if (!active) return;

    if (visibleAtRef.current === null) {
      visibleAtRef.current = performance.now();
    }

    let minDurationElapsed = false;
    let appReady = document.readyState === 'complete';
    let minTimer: number | null = null;

    const tryStartExit = () => {
      if (exitStartedRef.current || !minDurationElapsed || !appReady) return;
      exitStartedRef.current = true;
      setSplashStage('exiting');
    };

    const scheduleCheck = (delayMs: number) => {
      if (minTimer !== null) {
        window.clearTimeout(minTimer);
      }
      minTimer = window.setTimeout(() => {
        const elapsed = performance.now() - (visibleAtRef.current ?? performance.now());
        if (elapsed < MINIMUM_SPLASH_DURATION_MS) {
          scheduleCheck(Math.ceil(MINIMUM_SPLASH_DURATION_MS - elapsed) + 1);
          return;
        }
        minDurationElapsed = true;
        tryStartExit();
      }, delayMs);
    };

    const elapsedSoFar = performance.now() - visibleAtRef.current;
    const remainingMs = Math.max(0, Math.ceil(MINIMUM_SPLASH_DURATION_MS - elapsedSoFar));
    scheduleCheck(remainingMs);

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
      window.removeEventListener('load', handleLoad);
    };
  }, [active, setSplashStage]);

  useEffect(() => {
    if (!active || !exiting) return;

    const fallbackDelay = prefersReducedMotion ? 200 : 640;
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
              : { opacity: 0, scale: 1.02, pointerEvents: 'none' }
          }
          transition={{
            duration: prefersReducedMotion ? 0.14 : 0.58,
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
                'radial-gradient(ellipse 80% 50% at 50% 18%, rgba(165, 208, 183, 0.16), rgba(20, 61, 43, 0.32) 52%, rgba(0, 39, 23, 0.98) 85%)',
            }}
          />

          {/* Subtle architectural pitch centerline horizon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center opacity-[0.07]"
          >
            <div className="w-full h-px bg-light-inverse-primary" />
            <div className="absolute w-40 h-40 md:w-56 md:h-56 rounded-full border border-light-inverse-primary" />
          </div>

          {/* Center Brand Lockup */}
          <motion.div
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.985 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 flex flex-col items-center text-center max-w-md w-full"
          >
            <motion.span
              aria-hidden="true"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scaleX: 0.4 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.4,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="w-8 h-px bg-light-inverse-primary/70 mb-4"
            />

            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.48,
                delay: prefersReducedMotion ? 0 : 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-headline text-[42px] sm:text-[54px] md:text-[66px] leading-none tracking-[0.06em] font-bold text-light-on-primary uppercase"
            >
              Football Verse
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.42,
                delay: prefersReducedMotion ? 0 : 0.24,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="font-label text-[11px] sm:text-[12px] leading-[16px] tracking-[0.26em] font-medium text-light-inverse-primary uppercase mt-3"
            >
              Wear Your Football Passion.
            </motion.p>

            {/* Thin Precision Loading Indicator */}
            <div
              aria-hidden="true"
              className="w-36 sm:w-44 h-[2px] bg-light-on-primary/15 rounded-full overflow-hidden mt-6"
            >
              <motion.div
                initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 1.0,
                  delay: prefersReducedMotion ? 0 : 0.22,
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
