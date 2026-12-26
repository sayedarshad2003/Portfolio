import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface Plant {
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  start: number;
  dur: number;
  rose: number;
  paletteIndex: number;
  leaves: [number, number];
  hue: number;
  turn: number;
}

const NAME = 'Saiyed Arshad';
const FLOWER_PALETTES = [
  {
    rings: ['#6e0014', '#96001c', '#bd0a28', '#dc1f39', '#8f0019'],
    highlight: 'rgba(255, 110, 120, 0.45)',
  },
  {
    rings: ['#7c2d12', '#c2410c', '#ea580c', '#ff4800', '#fb923c'],
    highlight: 'rgba(255, 185, 120, 0.5)',
  },
  {
    rings: ['#701a75', '#a21caf', '#d946ef', '#ec4899', '#f472b6'],
    highlight: 'rgba(251, 207, 232, 0.45)',
  },
  {
    rings: ['#3b0764', '#6b21a8', '#9333ea', '#a855f7', '#c084fc'],
    highlight: 'rgba(233, 213, 255, 0.45)',
  },
  {
    rings: ['#713f12', '#a16207', '#ca8a04', '#eab308', '#facc15'],
    highlight: 'rgba(254, 240, 138, 0.5)',
  },
] as const;

function clamp(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function createRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function quad(a: number, b: number, c: number, t: number): number {
  return (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
}

function pointAt(plant: Plant, t: number): [number, number] {
  return [
    quad(plant.p0[0], plant.p1[0], plant.p2[0], t),
    quad(plant.p0[1], plant.p1[1], plant.p2[1], t),
  ];
}

export const ArshadGarden: React.FC = () => {
  const wrapperRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let lastW = 0;
    let lastH = 0;
    let fontSize = 0;
    let plants: Plant[] = [];
    let shown = -1;
    let cur = reducedMotion ? 1 : 0;
    let goal = reducedMotion ? 1 : 0;
    let isVisible = true;
    let isBuilt = false;
    let isDestroyed = false;
    let rafId: number | null = null;
    let scrollTrigger: ScrollTrigger | null = null;

    const fontString = () => `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;

    const build = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (width <= 0 || height <= 0) return;

      lastW = width;
      lastH = height;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.font = '600 100px "Cormorant Garamond", Georgia, serif';
      const measured = ctx.measureText(NAME).width || 1;
      fontSize = Math.min(((width * 0.86) / measured) * 100, height * 0.34);

      const offscreen = document.createElement('canvas');
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      offCtx.font = fontString();
      offCtx.textAlign = 'center';
      offCtx.fillStyle = '#fff';
      offCtx.fillText(NAME, width / 2, height * 0.6);

      const pixels = offCtx.getImageData(0, 0, offscreen.width, offscreen.height).data;
      const pts: [number, number][] = [];
      for (let y = 0; y < offscreen.height; y += 4) {
        for (let i = 0; i < offscreen.width; i += 4) {
          if (pixels[(y * offscreen.width + i) * 4 + 3] > 128) {
            pts.push([i, y]);
          }
        }
      }

      const rand = createRng(42);
      plants = [];
      const count = Math.min(110, Math.max(50, (width / 11) | 0));
      for (let k = 0; k < count && pts.length > 0; k++) {
        const [sx, sy] = pts[(rand() * pts.length) | 0];
        const stemH = height * (0.08 + rand() * rand() * 0.45);
        const lean = (rand() - 0.5) * Math.max(fontSize, 80) * 0.9;
        const flowerScale = Math.max(fontSize, 75);
        plants.push({
          p0: [sx, sy],
          p1: [sx + (rand() - 0.5) * flowerScale * 0.5, sy - stemH * 0.5],
          p2: [sx + lean, sy - stemH],
          start: clamp((sx / width) * 0.45 + rand() * 0.3),
          dur: 0.18 + rand() * 0.2,
          rose: rand() < 0.65 ? flowerScale * (0.045 + rand() * 0.075) : 0,
          paletteIndex: (rand() * FLOWER_PALETTES.length) | 0,
          leaves: [0.3 + rand() * 0.2, 0.55 + rand() * 0.25],
          hue: 198 + rand() * 36,
          turn: rand() * 6.28,
        });
      }

      shown = -1;
      isBuilt = true;
    };

    const drawLeaf = (px: number, py: number, angle: number, length: number) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(length * 0.5, -length * 0.45, length, 0);
      ctx.quadraticCurveTo(length * 0.5, length * 0.45, 0, 0);
      ctx.fill();
      ctx.restore();
    };

    const drawRose = (
      px: number,
      py: number,
      radius: number,
      turn: number,
      paletteIndex: number
    ) => {
      const palette = FLOWER_PALETTES[paletteIndex] ?? FLOWER_PALETTES[0];
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(turn + radius * 0.03);
      for (let ring = 0; ring < 5; ring++) {
        const rr = radius * (1 - ring * 0.18);
        const petals = ring < 2 ? 5 : 4;
        for (let j = 0; j < petals; j++) {
          const angle = (j * 6.283) / petals + ring * 0.9;
          const cx = Math.cos(angle) * rr * 0.42;
          const cy = Math.sin(angle) * rr * 0.42;

          ctx.beginPath();
          ctx.arc(cx, cy, rr * 0.58, 0, 6.283);
          ctx.fillStyle = palette.rings[ring];
          ctx.fill();

          ctx.beginPath();
          ctx.arc(cx, cy, rr * 0.54, angle - 1.1, angle + 1.1);
          ctx.strokeStyle = palette.highlight;
          ctx.lineWidth = Math.max(0.6, radius * 0.035);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    const drawButterfly = (progress: number, timeMs: number) => {
      const appear = clamp((progress - 0.18) / 0.15);
      if (appear <= 0) return;

      const t = clamp((progress - 0.18) / 0.82);
      const bx = width * (0.14 + t * 0.72);
      const by =
        height * 0.36 +
        Math.sin(t * Math.PI * 3.2) * (height * 0.065) -
        Math.sin(t * Math.PI) * (height * 0.05);

      const nextT = Math.min(1, t + 0.01);
      const nbx = width * (0.14 + nextT * 0.72);
      const nby =
        height * 0.36 +
        Math.sin(nextT * Math.PI * 3.2) * (height * 0.065) -
        Math.sin(nextT * Math.PI) * (height * 0.05);
      const heading = Math.atan2(nby - by, nbx - bx) + Math.PI / 2;

      const flap = reducedMotion
        ? 0.82
        : 0.35 + 0.65 * Math.abs(Math.sin(timeMs * 0.0085 + progress * 14));
      const scale = Math.max(0.7, Math.min(1.25, width / 900)) * appear;

      ctx.save();
      ctx.globalAlpha = appear;
      ctx.translate(bx, by);
      ctx.rotate(heading * 0.35);
      ctx.scale(scale, scale);

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * flap, 1);

        // Upper wing
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.bezierCurveTo(18, -26, 38, -20, 32, 0);
        ctx.bezierCurveTo(26, 10, 10, 8, 0, 2);
        ctx.closePath();
        const upperGrad = ctx.createLinearGradient(0, -20, 34, 6);
        upperGrad.addColorStop(0, '#FF4800');
        upperGrad.addColorStop(0.55, '#fb923c');
        upperGrad.addColorStop(1, '#fde047');
        ctx.fillStyle = upperGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 244, 245, 0.45)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Lower wing
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.bezierCurveTo(14, 4, 26, 14, 18, 24);
        ctx.bezierCurveTo(10, 28, 3, 18, 0, 8);
        ctx.closePath();
        const lowerGrad = ctx.createLinearGradient(0, 2, 22, 24);
        lowerGrad.addColorStop(0, '#dc1f39');
        lowerGrad.addColorStop(1, '#fb923c');
        ctx.fillStyle = lowerGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 244, 245, 0.35)';
        ctx.lineWidth = 0.7;
        ctx.stroke();

        // Wing spot accent
        ctx.beginPath();
        ctx.arc(17, -6, 2.3, 0, 6.283);
        ctx.fillStyle = 'rgba(244, 244, 245, 0.85)';
        ctx.fill();

        ctx.restore();
      }

      // Body
      ctx.beginPath();
      ctx.ellipse(0, 2, 1.8, 10, 0, 0, 6.283);
      ctx.fillStyle = '#F4F4F5';
      ctx.fill();

      // Antennae
      ctx.strokeStyle = 'rgba(244, 244, 245, 0.75)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(-0.5, -7);
      ctx.quadraticCurveTo(-5, -16, -8, -17);
      ctx.moveTo(0.5, -7);
      ctx.quadraticCurveTo(5, -16, 8, -17);
      ctx.stroke();

      ctx.restore();
    };

    const draw = (progress: number, timeMs = 0) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = fontString();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#F4F4F5';
      ctx.fillText(NAME, width / 2, height * 0.6);

      const heads: [number, number, number, number, number][] = [];
      ctx.lineCap = 'round';
      const leafBase = Math.max(fontSize, 75) * 0.09;

      for (const stem of plants) {
        const t = clamp((progress - stem.start) / stem.dur);
        if (!t) continue;

        const growth = clamp(t / 0.75);
        const color = `hsl(${stem.hue} 70% 48%)`;
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = Math.max(1.1, fontSize * 0.01);

        ctx.beginPath();
        ctx.moveTo(stem.p0[0], stem.p0[1]);
        for (let i = 1; i <= 20; i++) {
          const [ptX, ptY] = pointAt(stem, (growth * i) / 20);
          ctx.lineTo(ptX, ptY);
        }
        ctx.stroke();

        stem.leaves.forEach((u, i) => {
          const leafGrow = clamp((growth - u) * 4);
          if (leafGrow) {
            const [lx, ly] = pointAt(stem, u);
            drawLeaf(lx, ly, i ? -0.5 : -2.6, leafBase * leafGrow);
          }
        });

        const bloom = clamp((t - 0.55) / 0.45);
        if (stem.rose && bloom) {
          const [rx, ry] = pointAt(stem, growth);
          heads.push([rx, ry, stem.rose * bloom, stem.turn, stem.paletteIndex]);
        }
      }

      for (const [rx, ry, rRadius, rTurn, paletteIndex] of heads) {
        drawRose(rx, ry, rRadius, rTurn, paletteIndex);
      }

      drawButterfly(progress, timeMs);
    };

    const tick = (timeMs: number) => {
      rafId = null;
      if (isDestroyed || !isVisible || !isBuilt) return;

      cur = reducedMotion ? goal : cur + (goal - cur) * 0.12;
      if (Math.abs(goal - cur) < 0.001) {
        cur = goal;
      }

      const butterflyActive = !reducedMotion && cur > 0.18;
      if (cur !== shown || butterflyActive) {
        draw(cur, timeMs);
        shown = cur;
        if (hintRef.current) {
          hintRef.current.style.opacity = cur > 0.02 || reducedMotion ? '0' : '1';
        }
      }

      if (!reducedMotion && (Math.abs(goal - cur) >= 0.001 || butterflyActive)) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (isDestroyed || !isVisible || !isBuilt || rafId !== null) return;
      rafId = requestAnimationFrame(tick);
    };

    const onResize = () => {
      if (window.innerWidth !== lastW || Math.abs(window.innerHeight - lastH) > 120) {
        build();
        if (isVisible) {
          draw(cur);
          shown = cur;
        }
        ScrollTrigger.refresh();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry ? entry.isIntersecting : true;
        if (isVisible) {
          startLoop();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0 }
    );
    observer.observe(wrapper);

    window.addEventListener('resize', onResize, { passive: true });

    if (!reducedMotion) {
      scrollTrigger = ScrollTrigger.create({
        trigger: wrapper,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          goal = self.progress;
          startLoop();
        },
      });
    }

    const fontReady = document.fonts
      ? document.fonts.load('600 100px "Cormorant Garamond"')
      : Promise.resolve([]);

    Promise.race([
      fontReady,
      new Promise<void>((resolve) => setTimeout(resolve, 1500)),
    ])
      .catch(() => {})
      .then(() => {
        if (isDestroyed) return;
        build();
        if (reducedMotion) {
          draw(1);
          shown = 1;
          if (hintRef.current) {
            hintRef.current.style.opacity = '0';
          }
        } else {
          if (scrollTrigger) {
            goal = scrollTrigger.progress;
            cur = goal;
          }
          draw(cur);
          shown = cur;
          startLoop();
        }
      });

    return () => {
      isDestroyed = true;
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (scrollTrigger) {
        scrollTrigger.kill();
        scrollTrigger = null;
      }
    };
  }, []);

  return (
    <section
      ref={wrapperRef}
      aria-label="Arshad — Portfolio Landing"
      className="relative h-[300vh] w-full bg-[#0B0B0C] border-b border-[#27272A]/70"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Subtle architectural hairline grid matching the portfolio theme */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'linear-gradient(to right, #27272A 1px, transparent 1px), linear-gradient(to bottom, #27272A 1px, transparent 1px)',
            backgroundSize: '8vw 8vw',
          }}
        />

        <h1 className="sr-only">Saiyed Arshad — Software Developer Portfolio</h1>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="relative z-10 block w-full h-full"
        />

        {/* Landing Page Overlay: Top Kicker & Bottom Bio + CTAs */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between max-w-7xl mx-auto px-6 sm:px-8 pt-24 sm:pt-28 pb-14 sm:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-mono uppercase tracking-wider text-[#71717A]">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4800]" />
              <span className="text-[#A1A1AA]">Saiyed Arshad</span>
              <span aria-hidden="true">/</span>
              <span>Software Developer</span>
            </div>
            <div className="hidden sm:flex items-center gap-3">
              <span>ASP.NET Core</span>
              <span aria-hidden="true">·</span>
              <span>SQL Server</span>
              <span aria-hidden="true">·</span>
              <span>SignalR</span>
            </div>
          </div>

          <div className="flex flex-col items-center text-center gap-5 sm:gap-6 mb-4 sm:mb-6">
            <p
              className="max-w-xl text-sm sm:text-base text-[#A1A1AA] font-sans font-light leading-relaxed"
              style={{ textWrap: 'balance' }}
            >
              Building multi-tenant enterprise platforms, high-concurrency SQL Server
              architectures, and real-time web systems.
            </p>

            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a
                href="#work"
                data-cursor-interactive="true"
                className="px-5 py-2.5 text-xs font-mono uppercase tracking-wider bg-[#F4F4F5] text-black hover:bg-[#FF4800] transition-colors"
              >
                Explore Work →
              </a>
              <a
                href="#contact"
                data-cursor-interactive="true"
                className="px-5 py-2.5 text-xs font-mono uppercase tracking-wider border border-[#27272A] text-[#F4F4F5] hover:border-[#FF4800] hover:text-[#FF4800] transition-colors bg-[#0B0B0C]/70 backdrop-blur-sm"
              >
                Initiate Contact
              </a>
            </div>
          </div>
        </div>

        <p
          ref={hintRef}
          aria-hidden="true"
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            paddingBottom: 'calc(18px + env(safe-area-inset-bottom, 0px))',
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 m-0 text-center text-lg sm:text-xl text-[#71717A] transition-opacity duration-400"
        >
          Scroll to grow ↓
        </p>
      </div>
    </section>
  );
};
