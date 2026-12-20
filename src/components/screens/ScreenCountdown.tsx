import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

interface ScreenCountdownProps {
  onExplosionChange: (exploded: boolean) => void;
  onReplayExplosion: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export function ScreenCountdown({
  onExplosionChange,
  onReplayExplosion,
  onNext,
  onPrev,
}: ScreenCountdownProps) {
  const reducedMotion = useReducedMotionPref();
  const [count, setCount] = useState<number>(reducedMotion ? 0 : 3);
  const [runId, setRunId] = useState(0);

  const exploded = count === 0;

  useEffect(() => {
    onExplosionChange(exploded);
  }, [exploded, onExplosionChange]);

  useEffect(() => {
    if (reducedMotion) {
      setCount(0);
      return;
    }

    setCount(3);
    const t1 = window.setTimeout(() => setCount(2), 1050);
    const t2 = window.setTimeout(() => setCount(1), 2100);
    const t3 = window.setTimeout(() => setCount(0), 3150);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [runId, reducedMotion]);

  const handleReplay = () => {
    onExplosionChange(false);
    setRunId((n) => n + 1);
    onReplayExplosion();
  };

  return (
    <section
      aria-label="The New Year Explosion"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 pt-24 pb-28 text-center"
    >
      <div className="relative z-10 mx-auto max-w-4xl">
        <AnimatePresence mode="wait">
          {!exploded ? (
            <motion.div
              key="countdown-burst"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.25 }}
              transition={{ duration: 0.38 }}
              className="flex flex-col items-center"
            >
              <p className="mb-8 font-serif text-xl italic text-[#E9C98D] sm:text-2xl">
                Hold your wish...
              </p>

              <div className="relative flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56">
                <motion.div
                  key={`ring-${count}-${runId}`}
                  initial={{ scale: 0.65, opacity: 0.85 }}
                  animate={{ scale: 1.75, opacity: 0 }}
                  transition={{ duration: 1.0, ease: 'easeOut' }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border-2 border-[#E9C98D]/75"
                />
                <AnimatePresence mode="wait">
                  <motion.span
                    key={`num-${count}-${runId}`}
                    initial={{ scale: 0.45, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 1.5, opacity: 0 }}
                    transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    className="font-serif text-[5.8rem] font-semibold leading-none tabular-nums text-[#FFF8F5] drop-shadow-[0_0_32px_rgba(233,201,141,0.85)] sm:text-[7.2rem]"
                  >
                    {count}...
                  </motion.span>
                </AnimatePresence>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="explosion-reveal"
              initial={{ opacity: 0, scale: 0.82, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <p className="mb-4 text-xs tracking-[0.26em] text-[#E9C98D] sm:text-sm">
                Make it unforgettable ✨
              </p>

              <h2 className="text-balance font-serif text-[clamp(2.8rem,8.2vw,6rem)] font-semibold leading-[1.04] tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFF8F5] via-[#FFD1E3] to-[#E9C98D] drop-shadow-[0_0_34px_rgba(255,143,184,0.45)]">
                HAPPY NEW YEAR 2027!
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-base font-light text-[#FFF8F5]/92 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-xl">
                A new year, brighter skies, and everything wonderful ahead.
              </p>

              <div className="mt-11 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onPrev}
                  className="btn-cinema-quiet min-h-[46px] rounded-full px-5 py-2.5 text-sm whitespace-nowrap"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="btn-cinema-quiet inline-flex min-h-[46px] items-center gap-2 rounded-full px-5 py-2.5 text-sm whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#E9C98D]" />
                  Replay fireworks
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="btn-cinema-primary inline-flex min-h-[46px] items-center gap-2 rounded-full px-7 py-2.5 text-sm font-medium whitespace-nowrap"
                >
                  One little secret
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
