import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { CREATOR_CREDIT } from '../../config/surpriseConfig';
import { CelestialThree } from '../CelestialThree';

interface ScreenIntroProps {
  recipientName: string;
  onStart: () => void;
}

export function ScreenIntro({ recipientName, onStart }: ScreenIntroProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    // Start YouTube playback inside the user gesture before transitioning
    onStart();
  };

  return (
    <section
      aria-label="Opening Surprise"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 pt-20 pb-24 text-center"
    >
      {/* Real 3D Luminous Moon hovering above the garden horizon */}
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-2 flex items-center justify-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-52 w-52 rounded-full bg-[#D8C6FF]/22 blur-[60px] sm:h-64 sm:w-64"
        />
        <CelestialThree mode="moon" size={168} />
      </motion.div>

      {/* Mysterious 3D Floating Glowing Envelope */}
      <div className="relative z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={handleOpen}
          aria-label="Open your surprise"
          className="perspective-1400 group relative mb-8 h-[168px] w-[270px] cursor-pointer sm:h-[188px] sm:w-[306px]"
        >
          {/* Ambient rose-gold glow beneath envelope */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 -bottom-4 h-10 rounded-full bg-[#FF8FB8]/35 blur-2xl transition-opacity duration-500 group-hover:bg-[#FF8FB8]/55"
          />

          {/* Emerging Glowing Heart on click */}
          <motion.div
            initial={false}
            animate={
              opening
                ? { opacity: [0, 1, 1], y: [8, -76, -98], scale: [0.4, 1.25, 1.15] }
                : { opacity: 0, y: 12, scale: 0.35 }
            }
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
          >
            <Heart className="h-14 w-14 fill-[#FF8FB8] text-[#FFE5EF] drop-shadow-[0_0_24px_rgba(255,143,184,0.95)]" />
          </motion.div>

          {/* Envelope Shell */}
          <div className="preserve-3d relative h-full w-full rounded-2xl border border-[#FFE5CE]/55 bg-gradient-to-br from-[#F9DCE7] via-[#ECC0D2] to-[#DCA2BC] shadow-[0_24px_55px_rgba(8,3,18,0.68),0_0_32px_rgba(255,143,184,0.25),inset_0_1px_0_rgba(255,255,255,0.65)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2">
            {/* Inner letter card */}
            <motion.div
              aria-hidden="true"
              animate={opening ? { y: -38 } : { y: 0 }}
              transition={{ duration: 0.75, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-4 top-3 bottom-3 rounded-xl bg-[#FFF9F2] shadow-inner"
            />

            {/* Diagonal front folds */}
            <svg
              viewBox="0 0 306 188"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl"
            >
              <polygon points="0,0 153,102 0,188" fill="rgba(229, 162, 190, 0.75)" />
              <polygon points="306,0 153,102 306,188" fill="rgba(218, 148, 178, 0.75)" />
              <polygon points="0,188 153,90 306,188" fill="rgba(246, 200, 218, 0.96)" />
            </svg>

            {/* 3D Animated Top Flap */}
            <motion.div
              aria-hidden="true"
              animate={{ rotateX: opening ? 168 : 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="backface-hidden absolute inset-x-0 top-0 z-20 h-[56%] origin-top"
            >
              <svg
                viewBox="0 0 306 105"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_8px_14px_rgba(92,34,62,0.28)]"
              >
                <polygon
                  points="0,0 306,0 153,104"
                  fill="url(#openFlapGrad)"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth="1"
                />
                <defs>
                  <linearGradient id="openFlapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFE6F0" />
                    <stop offset="100%" stopColor="#E69DBD" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>

            {/* Wax Heart Seal */}
            <motion.div
              aria-hidden="true"
              animate={{ opacity: opening ? 0 : 1, scale: opening ? 0.6 : 1 }}
              transition={{ duration: 0.25 }}
              className="absolute top-[52%] left-1/2 z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#FFE9F2]/80 bg-gradient-to-br from-[#FF7BAA] via-[#D94D86] to-[#B03468] shadow-[0_0_24px_rgba(255,143,184,0.85)]"
            >
              <Heart className="h-5 w-5 fill-[#FFF9F5] text-[#FFF9F5]" />
            </motion.div>
          </div>
        </button>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.8 }}
          className="text-balance font-serif text-[clamp(1.75rem,4.2vw,2.75rem)] font-medium leading-snug text-[#FFF8F5] drop-shadow-[0_4px_18px_rgba(12,6,22,0.75)]"
        >
          Someone has a little surprise for you...
        </motion.p>

        {recipientName.trim() && recipientName.trim() !== 'Special One' && (
          <p className="mt-2 font-hand text-2xl text-[#E9C98D]">
            For {recipientName.trim()}
          </p>
        )}

        <motion.button
          type="button"
          onClick={handleOpen}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.7 }}
          className="btn-cinema-primary mt-8 min-h-[52px] rounded-full px-10 py-3.5 text-sm font-medium tracking-wide whitespace-nowrap sm:text-base"
        >
          {opening ? 'Opening...' : 'Open It ❤️'}
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.85, duration: 0.9 }}
          className="mt-10 text-[11px] tracking-[0.08em] text-[#FFF8F5]/60 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] sm:text-xs"
        >
          {CREATOR_CREDIT}
        </motion.p>
      </div>
    </section>
  );
}
