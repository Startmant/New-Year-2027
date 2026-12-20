import { useEffect, useRef } from 'react';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';

interface LivingSkyCanvasProps {
  showFireflies?: boolean;
  showShootingStars?: boolean;
  showPetals?: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
}

interface Firefly {
  x: number;
  y: number;
  baseY: number;
  vx: number;
  phase: number;
  glowPhase: number;
  size: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

/**
 * Rich animated sky canvas: twinkling stars, golden fireflies, shooting stars, and falling rose petals.
 */
export function LivingSkyCanvas({
  showFireflies = true,
  showShootingStars = true,
  showPetals = false,
}: LivingSkyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const firefliesFlag = useRef(showFireflies);
  const shootingFlag = useRef(showShootingStars);
  const petalsFlag = useRef(showPetals);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    firefliesFlag.current = showFireflies;
  }, [showFireflies]);

  useEffect(() => {
    shootingFlag.current = showShootingStars;
  }, [showShootingStars]);

  useEffect(() => {
    petalsFlag.current = showPetals;
  }, [showPetals]);

  useEffect(() => {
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

    const starPalette = ['#FFF8F5', '#E9C98D', '#D9CBFF', '#FFD1E3'];
    const stars: Star[] = Array.from(
      { length: width < 640 ? 60 : 110 },
      () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.78,
        r: 0.6 + Math.random() * 1.4,
        alpha: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.01 + Math.random() * 0.022,
        color: starPalette[Math.floor(Math.random() * starPalette.length)],
      })
    );

    const fireflyCount = width < 640 ? 18 : 30;
    const fireflies: Firefly[] = Array.from({ length: fireflyCount }, (_, i) => {
      const y = height * (0.35 + Math.random() * 0.62);
      return {
        x: Math.random() * width,
        y,
        baseY: y,
        vx: (Math.random() - 0.5) * 0.45,
        phase: Math.random() * Math.PI * 2,
        glowPhase: Math.random() * Math.PI * 2,
        size: 1.8 + Math.random() * 2.2,
        color: i % 3 === 0 ? '#FFB8D2' : '#FFE0A3',
      };
    });

    const shootingStars: ShootingStar[] = [];
    let shootCooldown = 140;

    const petalPalette = ['#FF9DC2', '#FFC4DB', '#F4A7C3', '#FFE0EB'];
    const petals: Petal[] = Array.from({ length: width < 640 ? 22 : 38 }, () => ({
      x: Math.random() * width,
      y: -Math.random() * height,
      vx: -0.35 - Math.random() * 0.55,
      vy: 0.7 + Math.random() * 1.05,
      size: 6 + Math.random() * 8,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.032,
      swayPhase: Math.random() * Math.PI * 2,
      color: petalPalette[Math.floor(Math.random() * petalPalette.length)],
      alpha: 0.45 + Math.random() * 0.42,
    }));

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.tx = ((e.clientX / Math.max(1, width)) - 0.5) * 16;
      pointerRef.current.ty = ((e.clientY / Math.max(1, height)) - 0.5) * 12;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;

    const render = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      const p = pointerRef.current;
      if (animate) {
        p.x += (p.tx - p.x) * 0.04;
        p.y += (p.ty - p.y) * 0.04;
      }

      // 1. Twinkling sky stars
      for (const s of stars) {
        if (animate) s.phase += s.speed;
        const twinkle = 0.6 + 0.4 * Math.sin(s.phase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x - p.x * s.r * 0.5, s.y - p.y * s.r * 0.5, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Shooting stars
      if (animate && shootingFlag.current) {
        shootCooldown -= 1;
        if (shootCooldown <= 0 && shootingStars.length < 2) {
          shootingStars.push({
            x: width * (0.2 + Math.random() * 0.72),
            y: height * (0.04 + Math.random() * 0.25),
            vx: -7.5 - Math.random() * 3.5,
            vy: 3.1 + Math.random() * 1.8,
            life: 0,
            maxLife: 48 + Math.random() * 20,
            length: 95 + Math.random() * 65,
          });
          shootCooldown = 190 + Math.random() * 210;
        }
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        const ratio = 1 - st.life / st.maxLife;
        if (ratio <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * (st.length / 8),
          st.y - st.vy * (st.length / 8)
        );
        grad.addColorStop(0, `rgba(255, 248, 245, ${ratio * 0.92})`);
        grad.addColorStop(0.35, `rgba(255, 196, 219, ${ratio * 0.5})`);
        grad.addColorStop(1, 'rgba(200, 181, 255, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * (st.length / 8), st.y - st.vy * (st.length / 8));
        ctx.stroke();
      }

      // 3. Enchanted fireflies
      if (firefliesFlag.current) {
        for (const f of fireflies) {
          if (animate) {
            f.phase += 0.018;
            f.glowPhase += 0.032;
            f.x += f.vx + Math.sin(f.phase * 0.7) * 0.28;
            f.y = f.baseY + Math.sin(f.phase) * 24;
            if (f.x < -20) f.x = width + 20;
            if (f.x > width + 20) f.x = -20;
          }
          const glow = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(f.glowPhase), 2);
          const fx = f.x - p.x * 0.85;
          const fy = f.y - p.y * 0.85;

          const halo = ctx.createRadialGradient(fx, fy, 0, fx, fy, f.size * 5.5);
          halo.addColorStop(0, f.color);
          halo.addColorStop(1, 'rgba(255, 218, 160, 0)');
          ctx.globalAlpha = glow * 0.48;
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(fx, fy, f.size * 5.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = glow * 0.95;
          ctx.fillStyle = '#FFFDF5';
          ctx.beginPath();
          ctx.arc(fx, fy, f.size * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Falling rose petals (Finale scene)
      if (petalsFlag.current) {
        for (const petal of petals) {
          if (animate) {
            petal.swayPhase += 0.024;
            petal.x += petal.vx + Math.sin(petal.swayPhase) * 0.7;
            petal.y += petal.vy;
            petal.rotation += petal.rotSpeed;
            if (petal.y > height + 32) {
              petal.y = -24;
              petal.x = Math.random() * width;
            }
            if (petal.x < -40) petal.x = width + 30;
          }
          ctx.save();
          ctx.translate(petal.x, petal.y);
          ctx.rotate(petal.rotation);
          ctx.globalAlpha = petal.alpha;
          ctx.fillStyle = petal.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, petal.size, petal.size * 0.55, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1;
      if (animate) {
        rafId = window.requestAnimationFrame(() => render(true));
      }
    };

    if (reducedMotion) {
      render(false);
    } else {
      rafId = window.requestAnimationFrame(() => render(true));
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] h-full w-full"
    />
  );
}
