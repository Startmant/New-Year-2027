import { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { CREATOR_CREDIT, CREATOR_SIGNATURE } from '../../config/surpriseConfig';
import { CelestialThree } from '../CelestialThree';

interface ScreenFinalProps {
  recipientName: string;
  senderName: string;
  revealSenderOnFinal: boolean;
  onRestart: () => void;
}

export function ScreenFinal({
  recipientName,
  senderName,
  revealSenderOnFinal,
  onRestart,
}: ScreenFinalProps) {
  const [pulseKey, setPulseKey] = useState(0);
  const displayName = recipientName.trim() || 'Special One';

  return (
    <section
      aria-label="The Surprise Ending"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 pt-24 pb-32 text-center"
    >
      <div className="relative z-10 mx-auto max-w-2xl">
        {/* Softly glowing interactive 3D Heart over golden horizon */}
        <motion.div
          initial={{ opacity: 0, scale: 0.78 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto mb-3 flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-52 w-52 rounded-full bg-[#FF8FB8]/26 blur-[75px]"
          />
          <button
            type="button"
            onClick={() => setPulseKey((k) => k + 1)}
            aria-label="Pulse the glowing heart"
            className="cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E9C98D]"
          >
            <CelestialThree mode="heart" size={196} pulseKey={pulseKey} />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2.5 text-base font-light leading-relaxed text-[#FFF8F5]/95 drop-shadow-[0_2px_16px_rgba(12,6,22,0.85)] sm:text-xl"
        >
          <p>Some surprises are small.</p>
          <p>Some feelings are difficult to explain.</p>
          <p className="italic text-[#E9C98D]">
            But this little moment was made just for you.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.9 }}
          className="mt-9"
        >
          <h2 className="text-balance font-serif text-[clamp(2.2rem,5.5vw,3.9rem)] font-semibold leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFF8F5] via-[#FFD1E3] to-[#E9C98D] drop-shadow-[0_4px_24px_rgba(12,6,22,0.65)]">
            Happy New Year, {displayName}. ❤️
          </h2>

          {revealSenderOnFinal && senderName.trim() && (
            <p className="mt-3 font-hand text-3xl text-[#FF9EC2]">
              — {senderName.trim()}
            </p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.85, duration: 0.75 }}
          className="mt-11 flex flex-col items-center gap-7"
        >
          <button
            type="button"
            onClick={onRestart}
            className="btn-cinema-primary inline-flex min-h-[50px] items-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium whitespace-nowrap sm:text-base"
          >
            <RotateCcw className="h-4 w-4" />
            Replay the surprise
          </button>

          <footer className="border-t border-[#FFF8F5]/16 pt-5">
            <p className="font-serif text-lg font-medium tracking-wide text-[#FFF8F5]/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)] sm:text-xl">
              {CREATOR_SIGNATURE}
            </p>
            <p className="mt-1 text-[11px] tracking-[0.08em] text-[#E9C98D]/85 sm:text-xs">
              {CREATOR_CREDIT}
            </p>
          </footer>
        </motion.div>
      </div>
    </section>
  );
}
