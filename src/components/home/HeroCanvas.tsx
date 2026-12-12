'use client';

import { useEffect, useRef, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  opacityDir: number;
}

/**
 * Ambient atmospheric canvas for the hero background.
 * Renders subtle drifting gold particles and soft orbital arcs,
 * pausing automatically when off-screen or when reduced motion is preferred.
 */
export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const isVisibleRef = useRef<boolean>(true);

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const isMobile = canvas.offsetWidth < 768;
    const NUM_PARTICLES = isMobile ? 14 : 26;
    particlesRef.current = Array.from({ length: NUM_PARTICLES }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      radius: Math.random() * 2.2 + 1,
      opacity: Math.random() * 0.45 + 0.12,
      opacityDir: Math.random() > 0.5 ? 1 : -1,
    }));

    const drawFrame = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Subtle architectural grid lines
      ctx.save();
      for (let row = 1; row <= 4; row++) {
        const y = (H / 5) * row;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();

      // Subtle atmospheric orbital arcs
      ctx.save();
      ctx.strokeStyle = 'rgba(200, 167, 93, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(W * 0.75, H * 0.48, Math.min(W, H) * 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W * 0.75, H * 0.48, Math.min(W, H) * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Ambient gold particles
      particlesRef.current.forEach((p) => {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.opacity += p.opacityDir * 0.004;
          if (p.opacity >= 0.6) p.opacityDir = -1;
          if (p.opacity <= 0.1) p.opacityDir = 1;
          if (p.x < 0) p.x = W;
          if (p.x > W) p.x = 0;
          if (p.y < 0) p.y = H;
          if (p.y > H) p.y = 0;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(200, 167, 93, ${p.opacity})`;
        ctx.shadowColor = 'rgba(200, 167, 93, 0.45)';
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.restore();
      });
    };

    const loop = () => {
      if (isVisibleRef.current) {
        drawFrame();
      }
      if (!prefersReducedMotion) {
        animFrameRef.current = requestAnimationFrame(loop);
      }
    };

    drawFrame();
    if (!prefersReducedMotion) {
      animFrameRef.current = requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const cleanup = initCanvas();
    return cleanup;
  }, [initCanvas]);

  return (
    <canvas
      ref={canvasRef}
      id="hero-canvas"
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}
