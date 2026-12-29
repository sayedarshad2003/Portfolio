import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const CLOTH = ['#7A2E14', '#1F3A34', '#2B2A55', '#5A4718', '#3B1F3F', '#1D3550'];

/** A full ring of unlabelled spines: the shelves above and below */
const Spines: React.FC<{ y: number; n: number; r: number }> = ({ y, n, r }) => (
  <>
    {Array.from({ length: n * 4 }, (_, i) => (
      <div key={i} className="absolute left-1/2 top-1/2 border-t-4 border-[#FF4800]/30"
        style={{
          width: 34, height: 90 + ((i * 37) % 50), marginLeft: -17, marginTop: y,
          background: CLOTH[(i * 5) % CLOTH.length], opacity: 0.35,
          transform: `rotateY(${(i * 90) / n}deg) translateZ(${r}px)`
        }} />
    ))}
  </>
);

export interface Book { id: string; title: string; category: string }

interface Props {
  items: Book[];
  active: number;
  onActive: (index: number) => void;
}

export const InfiniteLibrary = React.forwardRef<{ pick: (index: number) => void }, Props>(({ items, active: current, onActive }, handle) => {
  const COUNT = items.length;
  // Repeat the collection until the ring is full, so it never runs out
  const N = COUNT * Math.ceil(14 / COUNT);
  const STEP = 360 / N;
  const R = Math.round((N * 172) / (2 * Math.PI));
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const books = useRef<(HTMLButtonElement | null)[]>([]);
  const s = useRef({ angle: 0, target: 0, x: 0, y: 0, moved: 0, down: false, hold: false, idle: 0, visible: true, lastAngle: Number.NaN });
  const [active, setActive] = useState(0); // front slot in the ring

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = -1;
    const observer = new IntersectionObserver(
      (entries) => {
        s.current.visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    if (root.current) observer.observe(root.current);

    const tick = (_: number, dt: number) => {
      const v = s.current;
      if (!v.visible) return;
      v.idle += dt;
      if (!calm && !v.hold && !v.down && v.idle > 2500) v.target -= dt * 0.004;
      v.angle += (v.target - v.angle) * (calm ? 1 : Math.min(1, dt / 160));
      if (Math.abs(v.angle - v.lastAngle) < 0.005) return;
      v.lastAngle = v.angle;

      ring.current!.style.transform = `translateZ(${-R}px) rotateX(-4deg) rotateY(${v.angle}deg)`;
      const front = ((Math.round(-v.angle / STEP) % N) + N) % N;
      books.current.forEach((el, i) => {
        if (!el) return;
        const facing = Math.cos(((i * STEP + v.angle) * Math.PI) / 180);
        const pull = i === front ? 70 : 0;
        el.style.transform = `rotateY(${i * STEP}deg) translateZ(${R + pull}px)`;
        el.style.opacity = String(0.25 + 0.75 * Math.max(0, facing) ** 3);
      });
      if (front !== last) { last = front; setActive(front); onActive(front % COUNT); }
    };
    gsap.ticker.add(tick);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    };
  }, []);

  const goTo = (target: number) => { s.current.target = target; s.current.idle = 0; };
  const turn = (dir: number) => goTo((Math.round(s.current.target / STEP) - dir) * STEP);
  const pick = (i: number) => {
    const t = s.current.target;
    goTo(t + ((((-i * STEP - t) % 360) + 540) % 360) - 180); // shortest way round
  };
  React.useImperativeHandle(handle, () => ({ pick }));
  const release = () => {
    if (!s.current.down) return;
    s.current.down = false;
    goTo(Math.round(s.current.target / STEP) * STEP);
  };

  return (
    <div
      ref={root}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') s.current.hold = true; }}
      onPointerLeave={() => { s.current.hold = false; release(); }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') turn(1);
        if (e.key === 'ArrowLeft') turn(-1);
      }}
    >
      <div
        className="relative h-[400px] sm:h-[520px] overflow-hidden select-none cursor-grab active:cursor-grabbing"
        style={{ perspective: 1300, touchAction: 'pan-y', maskImage: 'linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)' }}
        onPointerDown={(e) => Object.assign(s.current, { down: true, x: e.clientX, y: e.clientY, moved: 0 })}
        onPointerMove={(e) => {
          const v = s.current;
          if (!v.down) return;
          const dx = e.clientX - v.x;
          const dy = e.clientY - v.y;
          v.x = e.clientX;
          v.y = e.clientY;
          if (Math.abs(dy) > Math.abs(dx) * 1.4 && v.moved < 8) return;
          v.moved += Math.abs(dx);
          goTo(v.target + dx * 0.22);
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <div ref={ring} className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          <div className="hidden md:block">
            <Spines y={-255} n={N} r={R} />
            <Spines y={140} n={N} r={R} />
          </div>
          {Array.from({ length: N }, (_, i) => {
            const p = items[i % COUNT];
            return (
              <button key={i} type="button" ref={(el) => { books.current[i] = el; }}
                onClick={() => { if (s.current.moved < 6) pick(i); }}
                tabIndex={i < COUNT ? 0 : -1} aria-hidden={i >= COUNT}
                onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) pick(i); }}
                className="absolute left-1/2 top-1/2 -ml-[75px] -mt-[125px] w-[150px] h-[230px] p-4 pl-6 flex flex-col justify-between text-left text-[#F4F4F5] border border-white/15 transition-[box-shadow] duration-500"
                style={{
                  background: `linear-gradient(90deg,#0006 0 10px,#fff3 11px,transparent 13px), ${CLOTH[(i % COUNT) % CLOTH.length]}`,
                  boxShadow: i === active ? '0 0 50px #FF480099' : '0 12px 24px #0008',
                  backfaceVisibility: 'hidden'
                }}>
                <span className="font-serif text-2xl leading-tight break-words">{p.title}</span>
                <span className="text-[10px] font-mono opacity-70">{p.category}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-center gap-6">
        <button type="button" onClick={() => turn(-1)} aria-label="Previous project" className="w-11 h-11 border border-[#27272A] hover:border-[#FF4800]">←</button>
        <span className="text-xs font-mono text-[#71717A] tabular-nums w-16 text-center">{current + 1} of {COUNT}</span>
        <button type="button" onClick={() => turn(1)} aria-label="Next project" className="w-11 h-11 border border-[#27272A] hover:border-[#FF4800]">→</button>
      </div>
    </div>
  );
});
