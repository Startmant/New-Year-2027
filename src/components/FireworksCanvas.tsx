import { useEffect, useRef } from 'react';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';

interface FireworksCanvasProps {
  active: boolean;
  intensity?: 'explosion' | 'finale';
  burstKey?: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  trail: Array<{ x: number; y: number }>;
}

interface Shell {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  heart: boolean;
}

const PALETTE = ['#E9C98D', '#FF8FB8', '#FFD4E6', '#C8B5FF', '#FFF8F5', '#F7B787'];

export function FireworksCanvas({
  active,
  intensity = 'explosion',
  burstKey = 0,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks: Spark[] = [];
    const shells: Shell[] = [];
    let flashAlpha = 0;

    const detonate = (cx: number, cy: number, color: string, heart: boolean) => {
      flashAlpha = Math.min(0.16, flashAlpha + 0.08);

      if (heart) {
        const count = 48;
        for (let i = 0; i < count; i++) {
          const t = (Math.PI * 2 * i) / count;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const scale = 0.25 + Math.random() * 0.04;
          sparks.push({
            x: cx,
            y: cy,
            vx: hx * scale,
            vy: hy * scale,
            alpha: 1,
            decay: 0.0085 + Math.random() * 0.0045,
            color: i % 3 === 0 ? '#E9C98D' : '#FF8FB8',
            size: 2.0 + Math.random() * 1.4,
            gravity: 0.025,
            trail: [],
          });
        }
        return;
      }

      const count = intensity === 'explosion' ? 68 : 42;
      const secondary = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.6 + Math.random() * (intensity === 'explosion' ? 5.2 : 3.8);
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.0085 + Math.random() * 0.007,
          color: i % 2 === 0 ? color : secondary,
          size: 1.5 + Math.random() * 2.1,
          gravity: 0.036,
          trail: [],
        });
      }
    };

    const launch = (customX?: number, forceHeart = false) => {
      const x = customX ?? width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.12 + Math.random() * 0.34);
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      shells.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -(8.8 + Math.random() * 2.6),
        targetY,
        color,
        heart: forceHeart || Math.random() < 0.25,
      });
    };

    const timers: number[] = [];
    if (intensity === 'explosion') {
      launch(width * 0.25, false);
      timers.push(window.setTimeout(() => launch(width * 0.75, false), 140));
      timers.push(window.setTimeout(() => launch(width * 0.5, true), 340));
      timers.push(window.setTimeout(() => launch(width * 0.18, false), 720));
      timers.push(window.setTimeout(() => launch(width * 0.82, false), 940));
      timers.push(window.setTimeout(() => launch(width * 0.42, false), 1300));
    } else {
      launch(width * 0.24, false);
      timers.push(window.setTimeout(() => launch(width * 0.76, true), 520));
    }

    const intervalMs = intensity === 'explosion' ? 1150 : 2500;
    const intervalId = window.setInterval(() => {
      if (shells.length < 5 && sparks.length < 340) {
        launch();
      }
    }, intervalMs);

    let rafId = 0;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      if (flashAlpha > 0.004) {
        ctx.fillStyle = `rgba(255, 224, 210, ${flashAlpha})`;
        ctx.fillRect(0, 0, width, height);
        flashAlpha *= 0.9;
      }

      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.042;

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#FFF8F5';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.1, 0, Math.PI * 2);
        ctx.fill();

        if (s.y <= s.targetY || s.vy >= -0.8) {
          detonate(s.x, s.y, s.color, s.heart);
          shells.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.trail.push({ x: sp.x, y: sp.y });
        if (sp.trail.length > 7) sp.trail.shift();

        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.985;
        sp.vy = sp.vy * 0.985 + sp.gravity;
        sp.alpha -= sp.decay;

        if (sp.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        for (let t = 0; t < sp.trail.length; t++) {
          const pt = sp.trail[t];
          const ratio = (t + 1) / sp.trail.length;
          ctx.globalAlpha = sp.alpha * ratio * 0.36;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, sp.size * ratio * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = sp.alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(intervalId);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, intensity, burstKey, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[4] h-full w-full"
    />
  );
}
