import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart } from 'lucide-react';

interface ScreenLetterProps {
  recipientName: string;
  onNext: () => void;
  onPrev: () => void;
}

export function ScreenLetter({ recipientName, onNext, onPrev }: ScreenLetterProps) {
  const [sealBroken, setSealBroken] = useState(false);
  const [opened, setOpened] = useState(false);

  const displayName = recipientName.trim() || 'Special One';

  const handleBreakSeal = () => {
    if (sealBroken) return;
    setSealBroken(true);
    window.setTimeout(() => setOpened(true), 520);
  };

  return (
    <section
      aria-label="The Secret Letter"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 pt-24 pb-28 sm:px-6"
    >
      <div className="mx-auto w-full max-w-3xl text-center">
        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.div
              key="envelope-sealed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20, scale: 0.96 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <p className="mb-3 text-xs tracking-[0.2em] text-[#E9C98D]">
                The Secret Letter
              </p>
              <h2 className="mb-10 font-serif text-[clamp(2rem,4.5vw,3.1rem)] font-medium text-[#FFF8F5]">
                Tap the wax seal to open it
              </h2>

              <button
                type="button"
                onClick={handleBreakSeal}
                aria-label="Break the wax seal and open the letter"
                className="perspective-1400 group relative mx-auto h-[220px] w-full max-w-[365px] cursor-pointer text-left sm:h-[256px] sm:max-w-[430px]"
              >
                <div className="preserve-3d relative h-full w-full rounded-2xl border border-[#FFE5CE]/50 bg-gradient-to-br from-[#F7DCE6] via-[#E9B8CC] to-[#D69AB4] shadow-[0_32px_72px_rgba(6,3,16,0.72),0_0_38px_rgba(255,143,184,0.2)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-2">
                  {/* Cream letter peeking */}
                  <motion.div
                    aria-hidden="true"
                    animate={sealBroken ? { y: -32 } : { y: 0 }}
                    transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-5 top-4 bottom-4 rounded-xl bg-[#FFF9F2] shadow-inner"
                  />

                  <svg
                    viewBox="0 0 430 256"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl"
                  >
                    <polygon points="0,0 215,140 0,256" fill="rgba(220, 152, 180, 0.72)" />
                    <polygon points="430,0 215,140 430,256" fill="rgba(212, 142, 172, 0.72)" />
                    <polygon points="0,256 215,124 430,256" fill="rgba(244, 194, 214, 0.96)" />
                  </svg>

                  {/* Animated top flap */}
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotateX: sealBroken ? 160 : 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="backface-hidden absolute inset-x-0 top-0 z-20 h-[56%] origin-top"
                  >
                    <svg
                      viewBox="0 0 430 144"
                      preserveAspectRatio="none"
                      className="h-full w-full drop-shadow-[0_10px_16px_rgba(92,34,62,0.28)]"
                    >
                      <polygon
                        points="0,0 430,0 215,142"
                        fill="url(#secretFlapGrad)"
                        stroke="rgba(255,255,255,0.55)"
                        strokeWidth="1"
                      />
                      <defs>
                        <linearGradient id="secretFlapGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FFE6F0" />
                          <stop offset="100%" stopColor="#E198B8" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </motion.div>

                  {/* Interactive Wax Seal */}
                  <motion.div
                    aria-hidden="true"
                    animate={
                      sealBroken
                        ? { scale: [1, 1.28, 0], opacity: [1, 0.9, 0], rotate: 18 }
                        : { scale: 1, opacity: 1 }
                    }
                    transition={{ duration: 0.42 }}
                    className="absolute top-[53%] left-1/2 z-30 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFD7B5]/80 bg-gradient-to-br from-[#C84A7E] via-[#9D2E60] to-[#741D44] shadow-[0_0_30px_rgba(255,143,184,0.7),0_10px_22px_rgba(40,8,24,0.55)] transition-transform duration-300 group-hover:scale-110"
                  >
                    <Heart className="h-6 w-6 fill-[#FFEBE1] text-[#FFEBE1]" />
                  </motion.div>

                  <span className="pointer-events-none absolute right-5 bottom-4 z-10 font-hand text-2xl text-[#6A2B4C]/85">
                    For {displayName}
                  </span>
                </div>
              </button>

              <div className="mt-11 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onPrev}
                  className="btn-cinema-quiet min-h-[46px] rounded-full px-6 py-2.5 text-sm whitespace-nowrap"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleBreakSeal}
                  className="btn-cinema-primary min-h-[46px] rounded-full px-8 py-2.5 text-sm font-medium whitespace-nowrap"
                >
                  Break the seal
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="letter-unfolded"
              initial={{ opacity: 0, y: 36, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto max-w-[630px]"
            >
              <article className="letter-paper relative rounded-2xl p-8 text-left text-[#2B1928] sm:p-12">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3.5 rounded-xl border border-[#C689A4]/35 sm:inset-5"
                />

                <div className="relative z-10">
                  <div className="mb-6 flex items-center justify-between border-b border-[#D9A7BC]/45 pb-4">
                    <span className="font-serif text-xs italic tracking-wider text-[#8C4E69]">
                      Kept safe until tonight
                    </span>
                    <Heart className="h-4 w-4 fill-[#D96996] text-[#D96996]" />
                  </div>

                  <div className="font-hand space-y-4 text-[1.52rem] leading-[1.45] text-[#2D1A2B] sm:text-[1.78rem]">
                    <p>Dear {displayName},</p>

                    <p>
                      If I&apos;m being honest, I wasn&apos;t even sure how to put this into
                      words — so I built you a little world instead.
                    </p>

                    <p>
                      Some people walk into ordinary days and make everything feel softer,
                      lighter, and a little more worth remembering. You have that kind of
                      magic.
                    </p>

                    <p>
                      As 2027 begins, I hope you laugh until your cheeks hurt, chase every dream
                      that makes your eyes light up, and never forget how rare your warmth is.
                    </p>

                    <p>
                      And if life is kind enough... I wouldn&apos;t mind getting a few more
                      chances to see you smile this year.
                    </p>

                    <p className="pt-2 text-[#A63A6A]">
                      Wishing you the happiest New Year. ❤️
                    </p>
                  </div>
                </div>
              </article>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setOpened(false);
                    setSealBroken(false);
                  }}
                  className="btn-cinema-quiet min-h-[46px] rounded-full px-6 py-2.5 text-sm whitespace-nowrap"
                >
                  Seal envelope again
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="btn-cinema-primary inline-flex min-h-[46px] items-center gap-2 rounded-full px-7 py-2.5 text-sm font-medium whitespace-nowrap"
                >
                  Ready for 2027?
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
