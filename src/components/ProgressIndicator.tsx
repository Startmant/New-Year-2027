import { motion } from 'framer-motion';
import { SCENES, SITE_TITLE } from '../config/surpriseConfig';

interface ProgressIndicatorProps {
  currentStep: number;
  onSelectStep: (index: number) => void;
}

export function ProgressIndicator({ currentStep, onSelectStep }: ProgressIndicatorProps) {
  const progress = ((currentStep + 1) / SCENES.length) * 100;
  const activeScene = SCENES[currentStep];

  return (
    <header className="fixed top-0 right-0 left-0 z-30">
      {/* Glowing slim progress thread */}
      <div className="h-[2px] w-full bg-[#FFF8F5]/12">
        <motion.div
          className="h-full bg-gradient-to-r from-[#C8B5FF] via-[#FF8FB8] to-[#E9C98D]"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8 sm:py-4">
        <button
          type="button"
          onClick={() => onSelectStep(0)}
          className="font-serif text-sm font-medium tracking-wide text-[#FFF8F5]/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] whitespace-nowrap transition-colors hover:text-[#E9C98D] sm:text-base"
        >
          {SITE_TITLE}
        </button>

        {/* Quiet chapter indicator dots */}
        <nav aria-label="Experience scenes" className="hidden items-center gap-2 sm:flex">
          {SCENES.map((scene) => {
            const active = scene.index === currentStep;
            const visited = scene.index < currentStep;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onSelectStep(scene.index)}
                title={scene.label}
                aria-label={`Go to ${scene.label}`}
                aria-current={active ? 'step' : undefined}
                className="group flex h-6 items-center px-1"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    active
                      ? 'h-1.5 w-6 bg-[#E9C98D]'
                      : visited
                        ? 'h-1.5 w-1.5 bg-[#FF8FB8]/85 group-hover:bg-[#FFF8F5]'
                        : 'h-1.5 w-1.5 bg-[#FFF8F5]/35 group-hover:bg-[#FFF8F5]/80'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <span className="text-xs tracking-wide text-[#E9C98D]/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] tabular-nums whitespace-nowrap">
          <span className="mr-2 hidden text-[#FFF8F5]/80 md:inline">{activeScene.label}</span>
          {String(currentStep + 1).padStart(2, '0')} / {String(SCENES.length).padStart(2, '0')}
        </span>
      </div>
    </header>
  );
}
