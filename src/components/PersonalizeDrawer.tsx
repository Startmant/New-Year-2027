import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import {
  DEFAULT_PERSONALIZATION,
  PersonalizationState,
  buildShareableUrl,
} from '../config/surpriseConfig';

interface PersonalizeDrawerProps {
  value: PersonalizationState;
  onChange: (next: PersonalizationState) => void;
}

export function PersonalizeDrawer({ value, onChange }: PersonalizeDrawerProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareableUrl(value));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Personalize recipient and sender names"
        className="hud-surface fixed bottom-4 left-4 z-40 inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-medium text-[#FFF8F5]/90 transition-colors hover:border-[#E9C98D]/60 hover:text-[#FFF8F5] sm:bottom-6 sm:left-7"
      >
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#E9C98D]" />
        <span className="hidden sm:inline">Personalize</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 bg-[#0A0512]/72"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Personalize this surprise"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 bottom-0 left-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto border-r border-[#FFF8F5]/14 bg-[#1B1028] p-7 text-[#FFF8F5]"
            >
              <div className="mb-7 flex items-start justify-between border-b border-[#FFF8F5]/12 pb-5">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#FFF8F5]">
                    Personalize
                  </h2>
                  <p className="mt-1 text-xs text-[#C8B5FF]/85">
                    Update names locally or copy a shareable link.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close personalization panel"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[#C8B5FF] transition-colors hover:bg-[#FFF8F5]/10 hover:text-[#FFF8F5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-5">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#E9C98D]">
                    Recipient Name
                  </span>
                  <input
                    type="text"
                    value={value.recipientName}
                    maxLength={48}
                    onChange={(e) => onChange({ ...value, recipientName: e.target.value })}
                    placeholder="Special One"
                    className="w-full rounded-xl border border-[#FFF8F5]/18 bg-[#120A1E] px-3.5 py-2.5 text-sm text-[#FFF8F5] placeholder-[#C8B5FF]/45 transition-colors focus:border-[#FF8FB8]/70 focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-[#E9C98D]">
                    Sender Name
                  </span>
                  <input
                    type="text"
                    value={value.senderName}
                    maxLength={48}
                    onChange={(e) => onChange({ ...value, senderName: e.target.value })}
                    placeholder="Your Secret Admirer"
                    className="w-full rounded-xl border border-[#FFF8F5]/18 bg-[#120A1E] px-3.5 py-2.5 text-sm text-[#FFF8F5] placeholder-[#C8B5FF]/45 transition-colors focus:border-[#FF8FB8]/70 focus:outline-none"
                  />
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#FFF8F5]/12 bg-[#FFF8F5]/[0.04] p-3.5">
                  <input
                    type="checkbox"
                    checked={value.revealSenderOnFinal}
                    onChange={(e) =>
                      onChange({ ...value, revealSenderOnFinal: e.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 accent-[#FF8FB8]"
                  />
                  <span className="text-xs leading-relaxed text-[#FFF8F5]/90">
                    Reveal sender name at the very end
                    <span className="mt-0.5 block text-[11px] text-[#C8B5FF]/75">
                      Stays mysterious until the closing moment.
                    </span>
                  </span>
                </label>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 border-t border-[#FFF8F5]/12 pt-5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="btn-cinema-primary inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Shareable link copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy shareable link
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onChange({ ...DEFAULT_PERSONALIZATION })}
                  className="btn-cinema-quiet inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset defaults
                </button>

                <p className="pt-2 text-center text-[11px] text-[#C8B5FF]/55">
                  Designed &amp; Developed by Suraj Singh.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
