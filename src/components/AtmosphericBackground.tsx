import React, { useEffect, useRef } from 'react';

interface AtmosphericBackgroundProps {
  accentHex: string;
  aqi: number;
  isDark: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  isClean: boolean;
}

/**
 * Cursor-reactive environmental background with atmospheric parallax orbs,
 * a smooth air-aura spotlight, and interactive wind-drifting particles.
 */
export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({
  accentHex,
  aqi,
  isDark,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const orbTopRef = useRef<HTMLDivElement>(null);
  const orbBottomRef = useRef<HTMLDivElement>(null);

  // Store latest props in refs so the animation loop never restarts unnecessarily
  const propsRef = useRef({ accentHex, aqi, isDark });
  propsRef.current = { accentHex, aqi, isDark };

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const targetMouse = { x: width * 0.5, y: height * 0.35, active: false };
    const smoothMouse = { x: width * 0.5, y: height * 0.35 };
    const prevMouse = { x: width * 0.5, y: height * 0.35 };

    const handlePointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX;
      targetMouse.y = e.clientY;
      targetMouse.active = true;
    };

    const handlePointerLeave = () => {
      targetMouse.active = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    const particleCount = Math.min(60, Math.max(28, Math.floor((width * height) / 26000)));
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.15 + Math.random() * 0.35,
      vy: -(0.12 + Math.random() * 0.3),
      radius: 1.4 + Math.random() * 2.4,
      alpha: 0.18 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      isClean: i % 3 !== 0,
    }));

    let rafId = 0;
    let tick = 0;

    const animate = () => {
      tick += 0.015;

      // Smoothly interpolate cursor position
      smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.08;
      smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.08;

      const mouseVx = smoothMouse.x - prevMouse.x;
      const mouseVy = smoothMouse.y - prevMouse.y;
      prevMouse.x = smoothMouse.x;
      prevMouse.y = smoothMouse.y;

      // Update DOM cursor aura & parallax orbs without React re-renders
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${smoothMouse.x - 260}px, ${smoothMouse.y - 260}px, 0)`;
      }
      const normX = (smoothMouse.x / Math.max(width, 1) - 0.5) * 40;
      const normY = (smoothMouse.y / Math.max(height, 1) - 0.5) * 40;
      if (orbTopRef.current) {
        orbTopRef.current.style.transform = `translate3d(${-normX}px, ${-normY}px, 0)`;
      }
      if (orbBottomRef.current) {
        orbBottomRef.current.style.transform = `translate3d(${normX * 0.8}px, ${normY * 0.8}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);

      const { aqi: currentAqi, isDark: dark } = propsRef.current;
      const cleanColor = dark ? '45, 212, 191' : '13, 148, 136'; // teal-400 / teal-600
      const hazeColor =
        currentAqi > 250
          ? dark
            ? '251, 146, 60'
            : '234, 88, 12'
          : dark
          ? '110, 231, 183'
          : '16, 185, 129';

      for (const p of particles) {
        // Gentle organic wind sway
        p.x += p.vx + Math.sin(tick + p.phase) * 0.18;
        p.y += p.vy + Math.cos(tick * 0.8 + p.phase) * 0.1;

        // Cursor breeze interaction: particles near the cursor swirl & drift away
        if (targetMouse.active) {
          const dx = p.x - smoothMouse.x;
          const dy = p.y - smoothMouse.y;
          const distSq = dx * dx + dy * dy;
          const radius = 150;
          if (distSq < radius * radius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / radius) * 1.4;
            p.x += (dx / dist) * force + mouseVx * 0.08;
            p.y += (dy / dist) * force + mouseVy * 0.08;
          }
        }

        // Wrap around viewport edges
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;

        const rgb = p.isClean ? cleanColor : hazeColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${p.alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      {/* Base environmental gradient: Forest Canopy (dark) / Morning Meadow (light) */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isDark
            ? 'bg-gradient-to-br from-[#06130f] via-[#0a1e17] to-[#0e2419]'
            : 'bg-gradient-to-br from-[#f2f8f4] via-[#eaf4ed] to-[#f4f9f2]'
        }`}
      />

      {/* Parallax atmospheric canopy & sunlight orbs */}
      <div
        ref={orbTopRef}
        className={`absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full blur-3xl transition-opacity duration-500 ${
          isDark ? 'bg-emerald-500/15' : 'bg-emerald-300/35'
        }`}
      />
      <div
        ref={orbBottomRef}
        className={`absolute -bottom-36 -right-24 w-[560px] h-[560px] rounded-full blur-3xl transition-opacity duration-500 ${
          isDark ? 'bg-lime-500/10' : 'bg-amber-200/30'
        }`}
      />

      {/* Cursor-following clean air aura */}
      <div
        ref={auraRef}
        className="absolute top-0 left-0 w-[520px] h-[520px] rounded-full blur-3xl opacity-35 dark:opacity-25 transition-colors duration-500 will-change-transform"
        style={{
          background: `radial-gradient(circle, ${accentHex}44 0%, rgba(16, 185, 129, 0.14) 45%, transparent 72%)`,
        }}
      />

      {/* Interactive breeze & particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
