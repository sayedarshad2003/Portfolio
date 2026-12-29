import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Attribute-driven effects: data-fx="push" | "smash" | "box" | "cutout" */
export function useFx() {
  useEffect(() => {
    if (calm()) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const each = (name: string, fn: (el: HTMLElement) => void) =>
        gsap.utils.toArray<HTMLElement>(`[data-fx="${name}"]`).forEach(fn);
      const at = (el: HTMLElement) => ({ trigger: el, start: 'top 80%', once: true });

      // Macro push in
      each('push', (el) => gsap.fromTo(el, { scale: 1.18 }, {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: 1 }
      }));
      // Hard smash: drops in big, then the frame shakes
      each('smash', (el) => gsap.timeline({ scrollTrigger: at(el) })
        .from(el, { scale: 2.6, opacity: 0, duration: 0.28, ease: 'power4.in', transformOrigin: 'left center' })
        .to(el, { keyframes: { x: [-14, 11, -7, 4, 0], y: [8, -6, 3, -1, 0] }, duration: 0.35, ease: 'none' }));
      // Image in a box: small framed window opens to full size
      each('box', (el) => gsap.fromTo(el, { clipPath: 'inset(30% 32% 30% 32%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 35%', scrub: 1 }
      }));
      // Cut out subject: dashed cut line appears, then the piece lifts off
      each('cutout', (el) => gsap.timeline({ scrollTrigger: at(el) })
        .fromTo(el, { outline: '2px dashed rgba(255,72,0,0)', outlineOffset: 18 },
          { outline: '2px dashed rgba(255,72,0,1)', outlineOffset: 6, duration: 0.5, delay: 0.3 })
        .to(el, { x: -10, y: -10, rotate: -1.5, boxShadow: '14px 14px 0 #FF4800', duration: 0.45, ease: 'back.out(2)' }));
    });
    return () => mm.revert();
  }, []);
}

/** Guidelines and crosshairs: place inside a `relative` section */
export const Crosshairs: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current!, host = box.parentElement!;
    const move = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      box.style.setProperty('--x', `${e.clientX - r.left}px`);
      box.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    host.addEventListener('pointermove', move);
    return () => host.removeEventListener('pointermove', move);
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0 pointer-events-none z-20 hidden md:block"
      style={{ '--x': '70%', '--y': '35%' } as React.CSSProperties}>
      <div className="absolute inset-y-0 w-px bg-[#FF4800]/40" style={{ left: 'var(--x)' }} />
      <div className="absolute inset-x-0 h-px bg-[#FF4800]/40" style={{ top: 'var(--y)' }} />
      <div className="absolute w-6 h-6 -ml-3 -mt-3 border border-[#FF4800] rounded-full" style={{ left: 'var(--x)', top: 'var(--y)' }} />
    </div>
  );
};

/** Pixel block dissolve after the preloader */
export const PixelDissolve: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const tween = gsap.to(el.children, {
      opacity: 0, duration: 0.05, delay: 0.15, stagger: { amount: 0.8, from: 'random' },
      onComplete: () => { el.style.display = 'none'; }
    });
    return () => { tween.kill(); };
  }, []);
  if (calm()) return null;
  return (
    <div ref={ref} aria-hidden="true" className="fixed inset-0 z-[90] pointer-events-none grid grid-cols-12 grid-rows-8">
      {Array.from({ length: 96 }, (_, i) => <div key={i} className={i % 11 ? 'bg-[#0B0B0C]' : 'bg-[#FF4800]'} />)}
    </div>
  );
};

const WORD = 'RUNTIMES';
const GLYPHS = '#%&@$*+=<>/\\01';

/** Black to white, letters popping, curved path, detail crops, glyph mosaic */
export const Interlude: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (calm()) return;
    const ctx = gsap.context((self) => {
      const q = self.selector!;
      gsap.fromTo(ref.current, { backgroundColor: '#0B0B0C', color: '#F4F4F5' }, {
        backgroundColor: '#F4F4F5', color: '#0B0B0C', ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'top 15%', scrub: true }
      });
      gsap.from(q('.pop'), {
        scale: 0, y: 40, stagger: 0.06, duration: 0.5, ease: 'back.out(3)',
        scrollTrigger: { trigger: q('.word')[0], start: 'top 85%' }
      });

      const path = q('path')[0] as unknown as SVGPathElement;
      const dot = q('circle')[0];
      const length = path.getTotalLength();
      const p = { t: 0 };
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(p, {
        t: 1, ease: 'none',
        scrollTrigger: { trigger: path, start: 'top 90%', end: 'top 30%', scrub: 1 },
        onUpdate: () => {
          const pt = path.getPointAtLength(p.t * length);
          gsap.set(dot, { attr: { cx: pt.x, cy: pt.y } });
          path.style.strokeDashoffset = String(length * (1 - p.t));
        }
      });

      gsap.from(q('.crop'), {
        yPercent: 100, opacity: 0, stagger: 0.12, duration: 0.6, ease: 'power3.out',
        scrollTrigger: { trigger: q('.crops')[0], start: 'top 85%' }
      });

      const cells = q('.glyph') as HTMLElement[];
      const m = { t: 0 };
      gsap.to(m, {
        t: 1, duration: 2, ease: 'none',
        scrollTrigger: { trigger: q('.mosaic')[0], start: 'top 85%' },
        onUpdate: () => cells.forEach((c, i) => {
          c.textContent = m.t * cells.length > i ? c.dataset.c! : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} aria-label="Visual interlude" className="relative overflow-hidden py-24 bg-[#0B0B0C]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 space-y-12">
        <h2 aria-label={WORD} className="word font-serif leading-none text-[16vw] lg:text-[11rem]">
          {[...WORD].map((c, i) => <span key={i} aria-hidden="true" className="pop inline-block">{c}</span>)}
        </h2>
        <svg viewBox="0 0 1000 160" className="w-full" aria-hidden="true">
          <path d="M10 130 C 220 -40, 420 220, 620 80 S 900 10, 990 60" fill="none" stroke="#FF4800" strokeWidth="3" />
          <circle cx="10" cy="130" r="9" fill="#FF4800" />
        </svg>
        <div aria-hidden="true" className="crops grid grid-cols-4 gap-2 sm:gap-4">
          {['10% 20%', '38% 60%', '64% 30%', '90% 75%'].map((pos) => (
            <div key={pos} className="crop relative aspect-[3/4] overflow-hidden border border-current">
              <span className="absolute font-serif italic leading-none text-[40vw] lg:text-[30rem]"
                style={{ left: '50%', top: '50%', transform: `translate(-${pos.split(' ')[0]}, -${pos.split(' ')[1]})` }}>
                &amp;R
              </span>
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="mosaic flex flex-wrap font-mono text-sm sm:text-xl">
          {[...'ASP.NET/SQLSERVER/SIGNALR/REACT/'.repeat(4)].map((c, i) => (
            <span key={i} data-c={c} className="glyph w-[1.4em] text-center">{c}</span>
          ))}
        </div>
      </div>
    </section>
  );
};
