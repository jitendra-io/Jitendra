import React, { useEffect, useRef } from 'react';
import { type ThemeMode } from '../data/portfolio';

interface WaterCanvasProps {
  theme: ThemeMode;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;
}

interface CausticOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
}

export const WaterCanvas: React.FC<WaterCanvasProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId = 0;
    const SCALE = 0.5; // 75% fewer pixels to paint
    let width = (canvas.width = Math.floor(window.innerWidth * SCALE));
    let height = (canvas.height = Math.floor(window.innerHeight * SCALE));

    const ripples: Ripple[] = [];
    const orbs: CausticOrb[] = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.min(width, height) * (0.28 + Math.random() * 0.2),
      hue: 30 + i * 5,
    }));

    const handleResize = () => {
      width = canvas.width = Math.floor(window.innerWidth * SCALE);
      height = canvas.height = Math.floor(window.innerHeight * SCALE);
    };

    let lastMove = 0;
    const spawnRipple = (x: number, y: number, strong = false) => {
      ripples.push({
        x,
        y,
        radius: 4,
        maxRadius: strong ? 190 : 95,
        alpha: strong ? 0.42 : 0.22,
        speed: strong ? 2.6 : 1.5,
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMove > 90 && ripples.length < 8) {
        spawnRipple(e.clientX * SCALE, e.clientY * SCALE, false);
        lastMove = now;
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (ripples.length < 12) {
        spawnRipple(e.clientX * SCALE, e.clientY * SCALE, true);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerdown', handlePointerDown);

    let tick = 0;
    let lastFrame = 0;
    const render = (now = 0) => {
      animationId = requestAnimationFrame(render);
      if (now - lastFrame < 33) return;
      lastFrame = now;

      tick += 0.016;
      ctx.clearRect(0, 0, width, height);

      // 1. Drifting watery caustic orbs (default source-over blending)
      for (const orb of orbs) {
        orb.x += orb.vx + Math.sin(tick + orb.hue) * 0.25;
        orb.y += orb.vy + Math.cos(tick + orb.hue) * 0.25;

        if (orb.x < -orb.radius) orb.x = width + orb.radius;
        if (orb.x > width + orb.radius) orb.x = -orb.radius;
        if (orb.y < -orb.radius) orb.y = height + orb.radius;
        if (orb.y > height + orb.radius) orb.y = -orb.radius;

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        if (theme === 'abyss') {
          grad.addColorStop(0, `hsla(${orb.hue}, 24%, 52%, 0.09)`);
          grad.addColorStop(0.55, `hsla(${orb.hue + 6}, 18%, 36%, 0.04)`);
          grad.addColorStop(1, 'hsla(30, 14%, 10%, 0)');
        } else {
          grad.addColorStop(0, `hsla(${orb.hue}, 26%, 68%, 0.14)`);
          grad.addColorStop(0.6, `hsla(${orb.hue + 6}, 20%, 78%, 0.06)`);
          grad.addColorStop(1, 'hsla(40, 30%, 95%, 0)');
        }

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Subtle animated water-surface caustic lines
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        const yBase = (height / 5) * (i + 1);
        for (let x = 0; x <= width; x += 48) {
          const y =
            yBase +
            Math.sin(x * 0.004 + tick * 1.4 + i) * 26 +
            Math.cos(x * 0.009 - tick + i * 2) * 14;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          theme === 'abyss'
            ? 'rgba(226, 214, 194, 0.04)'
            : 'rgba(92, 78, 60, 0.05)';
        ctx.stroke();
      }

      // 3. Interactive water ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += r.speed;
        r.alpha *= 0.965;

        if (r.radius >= r.maxRadius || r.alpha < 0.01) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle =
          theme === 'abyss'
            ? `rgba(218, 200, 174, ${r.alpha * 0.7})`
            : `rgba(120, 96, 70, ${r.alpha * 0.55})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Inner harmonic ring
        if (r.radius > 16) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius * 0.68, 0, Math.PI * 2);
          ctx.strokeStyle =
            theme === 'abyss'
              ? `rgba(196, 154, 108, ${r.alpha * 0.4})`
              : `rgba(138, 102, 66, ${r.alpha * 0.3})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="water-canvas" aria-hidden="true" />;
};