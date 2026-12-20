/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { FireworksCanvas } from './components/FireworksCanvas';
import { LivingSkyCanvas } from './components/LivingSkyCanvas';
import { MusicPlayer, MusicPlayerHandle } from './components/MusicPlayer';
import { PersonalizeDrawer } from './components/PersonalizeDrawer';
import { ProgressIndicator } from './components/ProgressIndicator';
import { ScreenCountdown } from './components/screens/ScreenCountdown';
import { ScreenFinal } from './components/screens/ScreenFinal';
import { ScreenIntro } from './components/screens/ScreenIntro';
import { ScreenJourney } from './components/screens/ScreenJourney';
import { ScreenLetter } from './components/screens/ScreenLetter';
import { ScreenQuestion } from './components/screens/ScreenQuestion';
import {
  CINEMA_SCENES,
  PersonalizationState,
  SCENES,
  loadPersonalization,
  savePersonalization,
} from './config/surpriseConfig';

function getBackdropForStep(step: number): string {
  if (step === 1 || step === 3) return CINEMA_SCENES.magicalSky;
  if (step === 5) return CINEMA_SCENES.finaleSky;
  return CINEMA_SCENES.moonlitGarden;
}

function getScrimForStep(step: number): string {
  if (step === 2 || step === 4) {
    return 'bg-[radial-gradient(circle_at_50%_46%,rgba(28,14,44,0.34)_0%,rgba(14,7,26,0.78)_100%)]';
  }
  if (step === 3) {
    return 'bg-[linear-gradient(180deg,rgba(14,8,28,0.68)_0%,rgba(18,10,32,0.52)_55%,rgba(12,6,22,0.72)_100%)]';
  }
  if (step === 5) {
    return 'bg-[linear-gradient(180deg,rgba(24,10,34,0.44)_0%,rgba(28,12,32,0.28)_48%,rgba(16,8,24,0.65)_100%)]';
  }
  return 'bg-[linear-gradient(180deg,rgba(18,10,32,0.32)_0%,rgba(18,10,34,0.18)_45%,rgba(16,8,28,0.62)_100%)]';
}

export default function App() {
  const [step, setStep] = useState(0);
  const [runId, setRunId] = useState(0);
  const [exploded, setExploded] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const [failedBackdrops, setFailedBackdrops] = useState<Record<string, boolean>>({});
  const [personalization, setPersonalization] = useState<PersonalizationState>(() =>
    loadPersonalization()
  );

  const musicRef = useRef<MusicPlayerHandle | null>(null);
  const startTimerRef = useRef<number | null>(null);

  const clearStartTimer = useCallback(() => {
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearStartTimer();
  }, [clearStartTimer]);

  const handlePersonalizationChange = useCallback((next: PersonalizationState) => {
    setPersonalization(next);
    savePersonalization(next);
  }, []);

  const goToStep = useCallback(
    (next: number) => {
      clearStartTimer();
      const clamped = Math.max(0, Math.min(SCENES.length - 1, next));
      setStep(clamped);
      if (clamped !== 3) setExploded(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [clearStartTimer]
  );

  const handleStart = useCallback(() => {
    // Request exact YouTube playback synchronously in the user's click gesture
    musicRef.current?.requestPlay();
    clearStartTimer();
    // Allow 3D envelope to swing open and glowing heart to emerge before sweeping to Scene 02
    startTimerRef.current = window.setTimeout(() => {
      startTimerRef.current = null;
      goToStep(1);
    }, 820);
  }, [clearStartTimer, goToStep]);

  const handleRestart = useCallback(() => {
    clearStartTimer();
    setExploded(false);
    setRunId((id) => id + 1);
    setStep(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clearStartTimer]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight' && step < SCENES.length - 1) {
        goToStep(step + 1);
      } else if (e.key === 'ArrowLeft' && step > 0) {
        goToStep(step - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, goToStep]);

  const backdropUrl = getBackdropForStep(step);
  const fireworksActive = (step === 3 && exploded) || step === 5;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#120A1E] text-[#FFF8F5]">
        {/* Cinematic Movie-Still Backdrops with smooth crossfade & gentle Ken Burns camera drift */}
        <AnimatePresence mode="sync">
          <motion.div
            key={backdropUrl}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#120A1E]"
          >
            {!failedBackdrops[backdropUrl] && (
              <img
                src={backdropUrl}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedBackdrops((prev) => ({ ...prev, [backdropUrl]: true }))
                }
                className="cinema-drift h-full w-full object-cover"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Measured cinematic color scrim for crisp foreground legibility */}
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-[1] transition-all duration-700 ${getScrimForStep(step)}`}
        />

        {/* Living Sky Canvas: twinkling stars, shooting stars, golden fireflies, falling rose petals */}
        <LivingSkyCanvas
          showFireflies={step === 0 || step === 1 || step === 4 || step === 5}
          showShootingStars={step === 0 || step === 1 || step === 5}
          showPetals={step === 5}
        />

        {/* Spectacular New Year Fireworks */}
        <FireworksCanvas
          active={fireworksActive}
          intensity={step === 3 ? 'explosion' : 'finale'}
          burstKey={burstKey}
        />

        {/* Clean Top Progress Thread */}
        <ProgressIndicator currentStep={step} onSelectStep={goToStep} />

        {/* Continuous Six-Scene Interactive Romantic Journey */}
        <main className="relative z-10 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={`movie-scene-${step}-${runId}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              {step === 0 && (
                <ScreenIntro
                  recipientName={personalization.recipientName}
                  onStart={handleStart}
                />
              )}

              {step === 1 && (
                <ScreenJourney
                  onPrev={() => goToStep(0)}
                  onNext={() => goToStep(2)}
                />
              )}

              {step === 2 && (
                <ScreenLetter
                  recipientName={personalization.recipientName}
                  onPrev={() => goToStep(1)}
                  onNext={() => goToStep(3)}
                />
              )}

              {step === 3 && (
                <ScreenCountdown
                  onExplosionChange={setExploded}
                  onReplayExplosion={() => setBurstKey((k) => k + 1)}
                  onPrev={() => goToStep(2)}
                  onNext={() => goToStep(4)}
                />
              )}

              {step === 4 && (
                <ScreenQuestion
                  onPrev={() => goToStep(3)}
                  onNext={() => goToStep(5)}
                />
              )}

              {step === 5 && (
                <ScreenFinal
                  recipientName={personalization.recipientName}
                  senderName={personalization.senderName}
                  revealSenderOnFinal={personalization.revealSenderOnFinal}
                  onRestart={handleRestart}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Discreet Personalization Controls */}
        <PersonalizeDrawer
          value={personalization}
          onChange={handlePersonalizationChange}
        />

        {/* Single Persistent Exact YouTube Player (7eKJFnvYfOE) */}
        <MusicPlayer ref={musicRef} />
      </div>
    </MotionConfig>
  );
}
