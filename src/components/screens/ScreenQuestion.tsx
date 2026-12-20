import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CelestialThree } from '../CelestialThree';

interface ScreenQuestionProps {
  onNext: () => void;
  onPrev: () => void;
}

export function ScreenQuestion({ onNext, onPrev }: ScreenQuestionProps) {
  const [revealed, setRevealed] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  const handleTouchHeart = () => {
    setPulseKey((k) => k + 1);
    setRevealed(true);
  };

  return (
    <section
      aria-label="The Little Secret"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 pt-24 pb-28 text-center"
    >
      <div className="relative z-10 mx-auto max-w-2xl">
        <p className="mb-2 text-xs tracking-[0.2em] text-[#E9C98D]">
          The Little Secret
        </p>

        {/* Interactive Sculpted 3D Crystal-Rose Heart */}
        <div className="relative mx-auto my-2 flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-56 w-56 rounded-full bg-[#FF8FB8]/25 blur-[70px]"
          />
          <button
            type="button"
            onClick={handleTouchHeart}
            aria-label="Touch the glowing heart to reveal a secret"
            className="group relative flex h-[220px] w-[220px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9C98D] sm:h-[250px] sm:w-[250px]"
          >
            <CelestialThree mode="heart" size={235} pulseKey={pulseKey} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {!revealed ? (
            <motion.div
              key="secret-prompt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
            >
              <h2 className="font-serif text-[clamp(2rem,4.8vw,3.3rem)] font-medium text-[#FFF8F5]">
                Touch the heart...
              </h2>
              <p className="mt-2.5 text-sm text-[#C8B5FF]">
                There&apos;s one little thing I want to share with you.
              </p>
              <button
                type="button"
                onClick={handleTouchHeart}
                className="btn-cinema-primary mt-7 min-h-[48px] rounded-full px-8 py-3 text-sm font-medium whitespace-nowrap"
              >
                Reveal it
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="secret-revealed"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="hud-surface mx-auto max-w-xl rounded-3xl px-7 py-8 sm:px-10 sm:py-9"
            >
              <h2 className="font-serif text-3xl font-medium text-[#E9C98D] sm:text-4xl">
                Can I tell you something?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#FFF8F5]/95 sm:text-lg">
                You have a way of making ordinary moments feel special.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#C8B5FF] sm:text-base">
                I hope this year gives you as many reasons to smile as you give to the people
                around you.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onPrev}
            className="btn-cinema-quiet min-h-[46px] rounded-full px-6 py-2.5 text-sm whitespace-nowrap"
          >
            Back
          </button>
          <button
            type="button"
            onClick={onNext}
            className={`${
              revealed ? 'btn-cinema-primary' : 'btn-cinema-quiet'
            } inline-flex min-h-[46px] items-center gap-2 rounded-full px-7 py-2.5 text-sm font-medium whitespace-nowrap`}
          >
            See the ending
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
