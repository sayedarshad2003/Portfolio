import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PERSONAL_INFO } from '../data/portfolioData';
import { Crosshairs } from './Effects';

gsap.registerPlugin(ScrollTrigger);

const LINE_1 = 'Architecting';
const LINE_2 = 'enterprise';
const LINE_3 = 'runtimes.';
const TOTAL_CHARS = LINE_1.length + LINE_2.length + LINE_3.length;

interface HeroProps {
  readyToAnimate: boolean;
}

export const Hero: React.FC<HeroProps> = ({ readyToAnimate }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const sideCardRef = useRef<HTMLDivElement>(null);
  const [typedCount, setTypedCount] = useState<number>(0);
  const [metrics, setMetrics] = useState({ latency: 0, years: 0, vat: 0 });

  useEffect(() => {
    if (!readyToAnimate) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setTypedCount(TOTAL_CHARS);
      setMetrics({ latency: 40, years: 3, vat: 100 });
      gsap.set([subtitleRef.current, statsRef.current, sideCardRef.current], {
        opacity: 1,
        y: 0,
        x: 0
      });
      return;
    }

    const ctx = gsap.context(() => {
      const counter = { chars: 0, latency: 0, years: 0, vat: 0 };
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 90%',
          end: 'top 25%',
          scrub: 0.6,
          onLeave: () => {
            setTypedCount(TOTAL_CHARS);
            setMetrics({ latency: 40, years: 3, vat: 100 });
          },
        },
      });

      // Typing animation for the 3-line headline
      tl.to(counter, {
        chars: TOTAL_CHARS,
        duration: 1.0,
        ease: 'none',
        onUpdate: () => {
          setTypedCount(Math.round(counter.chars));
        },
      });

      // Fade and translate subtitle & side content
      tl.fromTo(
        subtitleRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' },
        '-=0.45'
      );

      tl.fromTo(
        statsRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
        '-=0.4'
      );

      tl.to(
        counter,
        {
          latency: 40,
          years: 3,
          vat: 100,
          duration: 0.55,
          ease: 'power2.out',
          onUpdate: () => {
            setMetrics({
              latency: Math.round(counter.latency),
              years: Math.round(counter.years),
              vat: Math.round(counter.vat),
            });
          },
        },
        '-=0.45'
      );

      tl.fromTo(
        sideCardRef.current,
        { opacity: 0, x: 24 },
        { opacity: 1, x: 0, duration: 0.55, ease: 'power3.out' },
        '-=0.55'
      );
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [readyToAnimate]);

  const l1 = LINE_1.slice(0, Math.min(typedCount, LINE_1.length));
  const l2 =
    typedCount > LINE_1.length
      ? LINE_2.slice(0, Math.min(typedCount - LINE_1.length, LINE_2.length))
      : '';
  const l3 =
    typedCount > LINE_1.length + LINE_2.length
      ? LINE_3.slice(0, Math.min(typedCount - LINE_1.length - LINE_2.length, LINE_3.length))
      : '';

  const activeLine =
    typedCount < LINE_1.length
      ? 1
      : typedCount < LINE_1.length + LINE_2.length
        ? 2
        : typedCount < TOTAL_CHARS
          ? 3
          : 0;

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen pt-32 sm:pt-36 pb-20 flex flex-col justify-between border-b border-[#27272A]/70 overflow-hidden"
    >
      <Crosshairs />

      {/* Background subtle architectural hairline coordinate grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, #27272A 1px, transparent 1px), linear-gradient(to bottom, #27272A 1px, transparent 1px)',
          backgroundSize: '8vw 8vw'
        }}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 w-full relative z-10 flex-1 flex flex-col justify-between">
        {/* Top Kicker Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#27272A]/40 text-xs font-mono text-[#71717A]">
          <div className="flex items-center gap-3">
            <span className="text-[#FF4800]">01</span>
            <span>SYSTEMS ENGINEERING & ENTERPRISE WEB APPLICATIONS</span>
          </div>
          <div className="flex items-center gap-3">
            <span>ASP.NET CORE MVC</span>
            <span aria-hidden="true">/</span>
            <span>SQL SERVER</span>
            <span aria-hidden="true">/</span>
            <span>SIGNALR</span>
          </div>
        </div>

        {/* Main 12-Column Asymmetric Hero Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 my-auto py-12 items-end">
          {/* Col 1-9: Huge Oversized Display Headline (10-14vw) */}
          <div className="lg:col-span-8 xl:col-span-9">
            <h1
              aria-label="Architecting enterprise runtimes."
              className="relative font-serif tracking-tight text-[#F4F4F5] leading-[0.88] select-none text-[12vw] sm:text-[11vw] lg:text-[7.5vw] xl:text-[8vw]"
            >
              {/* Invisible placeholder reserves exact height to prevent layout shift */}
              <span aria-hidden="true" className="invisible block">
                <span className="block">{LINE_1}</span>
                <span className="block italic">{LINE_2}</span>
                <span className="block">{LINE_3}</span>
              </span>

              {/* Typed overlay */}
              <span aria-hidden="true" className="absolute inset-0 block">
                <span className="block">
                  {l1}
                  {activeLine === 1 && (
                    <span className="inline-block w-[0.06em] h-[0.82em] bg-[#FF4800] align-baseline ml-1 animate-pulse" />
                  )}
                </span>
                <span className="block italic text-[#A1A1AA]">
                  {l2}
                  {activeLine === 2 && (
                    <span className="inline-block w-[0.06em] h-[0.82em] bg-[#FF4800] align-baseline ml-1 animate-pulse" />
                  )}
                </span>
                <span className="block text-[#F4F4F5]">
                  {l3}
                  {activeLine === 3 && (
                    <span className="inline-block w-[0.06em] h-[0.82em] bg-[#FF4800] align-baseline ml-1 animate-pulse" />
                  )}
                </span>
              </span>
            </h1>

            <p
              ref={subtitleRef}
              className="mt-8 text-base sm:text-lg md:text-xl text-[#A1A1AA] max-w-2xl font-sans font-light leading-relaxed opacity-0"
              style={{ textWrap: 'balance' }}
            >
              Software developer with 3+ years delivering multi-tenant platforms, high-concurrency
              SQL Server schemas, and real-time SignalR communication channels. Engineered production
              POS, LIMS, HRMS, and live telemetry systems with bilingual EN/AR interfaces.
            </p>
          </div>

          {/* Col 10-12: Asymmetric Monospace Detail Panel breaking the grid */}
          <div
            ref={sideCardRef}
            className="lg:col-span-4 xl:col-span-3 opacity-0 flex flex-col justify-between p-6 bg-[#121215] border border-[#27272A] relative"
          >
            {/* Top corner accent */}
            <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#FF4800]" />

            <div>
              <div className="text-[10px] font-mono text-[#71717A] tracking-wider uppercase mb-2">
                Deployment Node
              </div>
              <div className="font-mono text-sm text-[#F4F4F5] font-semibold">
                {PERSONAL_INFO.location}
              </div>
              <div className="text-xs font-mono text-[#71717A] mt-1">
                {PERSONAL_INFO.coordinates}
              </div>
            </div>

            <div className="my-6 py-4 border-y border-[#27272A]/70 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-[#A1A1AA]">
                <span>CORE STACK</span>
                <span className="text-[#F4F4F5]">C# / .NET Core</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>PERSISTENCE</span>
                <span className="text-[#F4F4F5]">SQL Server (CTEs)</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>STREAMING</span>
                <span className="text-[#FF4800]">SignalR / Sockets</span>
              </div>
              <div className="flex justify-between text-[#A1A1AA]">
                <span>GATEWAY</span>
                <span className="text-[#F4F4F5]">Paymob REST</span>
              </div>
            </div>

            <div>
              <a
                href="#work"
                data-cursor-interactive="true"
                className="group flex items-center justify-between text-xs font-mono text-[#F4F4F5] hover:text-[#FF4800] transition-colors"
              >
                <span>EXPLORE CASE STUDIES</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Metrics Bar (Adjacent claim-to-proof) */}
        <div
          ref={statsRef}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 border-t border-[#27272A]/60 opacity-0"
        >
          <div>
            <div className="font-mono text-3xl sm:text-4xl font-bold text-[#F4F4F5] tabular-nums">
              &gt;{metrics.latency}%
            </div>
            <div className="text-xs font-mono text-[#71717A] mt-1">
              Query latency reduction via CTEs & stored procedures
            </div>
          </div>

          <div>
            <div className="font-mono text-3xl sm:text-4xl font-bold text-[#F4F4F5] tabular-nums">
              {metrics.years}+ YRS
            </div>
            <div className="text-xs font-mono text-[#71717A] mt-1">
              Full-stack production development experience
            </div>
          </div>

          <div>
            <div className="font-mono text-3xl sm:text-4xl font-bold text-[#FF4800] tabular-nums">
              {metrics.vat}%
            </div>
            <div className="text-xs font-mono text-[#71717A] mt-1">
              Real-time SignalR sync &amp; atomic SQL transaction integrity
            </div>
          </div>

          <div>
            <div className="font-mono text-3xl sm:text-4xl font-bold text-[#F4F4F5] tabular-nums">
              EN / AR
            </div>
            <div className="text-xs font-mono text-[#71717A] mt-1">
              Bilingual RTL/LTR &amp; responsive enterprise interfaces
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
