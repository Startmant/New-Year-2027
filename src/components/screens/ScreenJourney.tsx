import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

interface ScreenJourneyProps {
  onNext: () => void;
  onPrev: () => void;
}

interface SkyWhisper {
  id: number;
  xClass: string;
  yClass: string;
  title: string;
  message: string;
}

const SKY_WHISPERS: SkyWhisper[] = [
  {
    id: 0,
    xClass: 'left-[10%] sm:left-[18%]',
    yClass: 'top-[22%] sm:top-[28%]',
    title: 'A quiet wish',
    message: 'May every quiet dream you carry find its light this year.',
  },
  {
    id: 1,
    xClass: 'right-[10%] sm:right-[18%]',
    yClass: 'top-[32%] sm:top-[26%]',
    title: 'Your smile',
    message: 'It genuinely changes the mood of an ordinary day.',
  },
  {
    id: 2,
    xClass: 'left-1/2 -translate-x-1/2',
    yClass: 'bottom-[24%] sm:bottom-[26%]',
    title: '2027 ahead',
    message: 'A whole new sky of moments waiting to happen.',
  },
];

export function ScreenJourney({ onNext, onPrev }: ScreenJourneyProps) {
  const [discovered, setDiscovered] = useState<number[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);

  const handleOpenOrb = (id: number) => {
    setActiveId((curr) => (curr === id ? null : id));
    setDiscovered((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const activeWhisper = SKY_WHISPERS.find((w) => w.id === activeId) ?? null;

  return (
    <section
      aria-label="The Magical Sky"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 pt-24 pb-28 text-center"
    >
      {/* Interactive Floating Lantern / Firefly Whispers scattered in the sky */}
      {SKY_WHISPERS.map((orb, idx) => {
        const isFound = discovered.includes(orb.id);
        const isActive = activeId === orb.id;
        return (
          <motion.button
            key={orb.id}
            type="button"
            onClick={() => handleOpenOrb(orb.id)}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{
              opacity: 1,
              scale: isActive ? 1.15 : 1,
              y: [0, idx % 2 === 0 ? -9 : 9, 0],
            }}
            transition={{
              opacity: { delay: 0.35 + idx * 0.2, duration: 0.7 },
              y: { duration: 4.8 + idx * 0.8, repeat: Infinity, ease: 'easeInOut' },
            }}
            aria-label={`Discover hidden note: ${orb.title}`}
            className={`group absolute z-20 flex flex-col items-center gap-1.5 ${orb.xClass} ${orb.yClass}`}
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-300 ${
                isActive
                  ? 'border-[#FFF8F5] bg-[#FF8FB8]/45 shadow-[0_0_32px_rgba(255,143,184,0.85)]'
                  : isFound
                    ? 'border-[#E9C98D]/75 bg-[#E9C98D]/25 shadow-[0_0_24px_rgba(233,201,141,0.55)]'
                    : 'border-[#FFE6B5]/65 bg-[#E9C98D]/18 shadow-[0_0_22px_rgba(233,201,141,0.45)] group-hover:scale-110'
              }`}
            >
              <Sparkles className="h-4 w-4 text-[#FFF8F5]" />
            </span>
            <span className="text-[11px] font-medium tracking-wide text-[#FFF8F5]/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              {isFound ? orb.title : 'Tap light'}
            </span>
          </motion.button>
        );
      })}

      {/* Central Gradual Poetic Reveal */}
      <div className="relative z-10 mx-auto max-w-2xl">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-4 text-xs tracking-[0.2em] text-[#E9C98D]"
        >
          Under This Midnight Sky
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-balance font-serif text-[clamp(2.2rem,5.2vw,4rem)] font-medium leading-[1.15] text-[#FFF8F5] drop-shadow-[0_4px_24px_rgba(10,4,22,0.85)]"
        >
          Some people make the world a little more beautiful...
        </motion.h2>

        {/* Discovered hidden message popover */}
        <div className="mt-7 min-h-[78px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {activeWhisper ? (
              <motion.div
                key={activeWhisper.id}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.32 }}
                className="hud-surface mx-auto max-w-md rounded-2xl px-6 py-4"
              >
                <p className="text-xs font-medium tracking-wider text-[#E9C98D]">
                  {activeWhisper.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#FFF8F5]/95">
                  {activeWhisper.message}
                </p>
              </motion.div>
            ) : (
              <motion.p
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-[#E9C98D]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-sm"
              >
                Tap the three glowing lights in the sky to reveal hidden wishes ({discovered.length}/3)
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.7 }}
          className="mt-8 flex items-center justify-center gap-4"
        >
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
            className="btn-cinema-primary inline-flex min-h-[46px] items-center gap-2 rounded-full px-7 py-2.5 text-sm font-medium whitespace-nowrap"
          >
            Open the secret letter
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
