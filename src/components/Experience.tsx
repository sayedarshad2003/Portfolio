import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPERIENCE, EDUCATION } from '../data/portfolioData';

gsap.registerPlugin(ScrollTrigger);

export const Experience: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (railRef.current) {
        gsap.fromTo(
          railRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: railRef.current.parentElement,
              start: 'top 78%',
              end: 'bottom 65%',
              scrub: 0.35,
            },
          }
        );
      }

      gsap.fromTo(
        '.exp-bullet',
        { opacity: 0, x: -16 },
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.exp-bullet-list',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="experience" className="relative bg-[#0B0B0C] border-b border-[#27272A]/70 py-24">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#27272A]/50 text-xs font-mono text-[#71717A]">
          <div className="flex items-center gap-3">
            <span className="text-[#FF4800]">03</span>
            <span>PROFESSIONAL TIMELINE</span>
          </div>
          <div>VERIFIED TRACK RECORD</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12">
          {/* Left Title Column */}
          <div data-reveal className="lg:col-span-4">
            <h2 className="font-serif text-4xl sm:text-6xl text-[#F4F4F5] tracking-tight leading-none sticky top-28">
              Work &<br />
              <span className="italic text-[#A1A1AA]">Education</span>
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#71717A] mt-6 max-w-sm font-light">
              Hands-on engineering across multi-tenant production systems, database optimization, and deployment pipelines.
            </p>
          </div>

          {/* Right Timeline Column */}
          <div className="lg:col-span-8 space-y-12">
            {EXPERIENCE.map((exp, idx) => (
              <div
                key={idx}
                data-reveal
                className="bg-[#121215] border border-[#27272A] p-6 sm:p-10 relative group hover:border-[#3F3F46] transition-colors"
              >
                {/* Accent marker (scroll-drawn timeline rail) */}
                <div className="absolute top-0 left-0 w-1 h-full bg-[#27272A]/50">
                  <div ref={railRef} className="w-full h-full bg-[#FF4800] origin-top" />
                </div>

                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#27272A]">
                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F4F5]">
                      {exp.role}
                    </h3>
                    <div className="text-sm font-mono text-[#A1A1AA] mt-1">
                      {exp.company}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono text-[#FF4800] bg-[#1C1513] px-2.5 py-1 border border-[#FF4800]/30 inline-block">
                      {exp.period}
                    </span>
                    <div className="text-xs font-mono text-[#71717A] mt-1">
                      {exp.location}
                    </div>
                  </div>
                </div>

                {/* Resume Achievements */}
                <div className="exp-bullet-list mt-8 space-y-4 font-sans text-xs sm:text-sm text-[#D4D4D8]">
                  {exp.highlights.map((bullet, bIdx) => (
                    <div key={bIdx} className="exp-bullet flex items-start gap-3">
                      <span className="text-[#FF4800] font-mono text-xs mt-1 shrink-0">▪</span>
                      <p className="leading-relaxed text-[#A1A1AA] group-hover:text-[#D4D4D8] transition-colors">
                        {bullet}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Academic Background */}
            <div data-reveal className="space-y-4">
              {EDUCATION.map((edu, idx) => (
                <div
                  key={idx}
                  className="p-6 sm:p-8 bg-[#0E0E11] border border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                >
                  <div>
                    <span className="text-[10px] font-mono text-[#71717A] uppercase tracking-wider block mb-1">
                      Academic Background
                    </span>
                    <h4 className="font-serif text-2xl text-[#F4F4F5]">
                      {edu.degree}
                    </h4>
                    <div className="text-xs font-mono text-[#A1A1AA] mt-1">
                      {edu.institution}
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs font-mono text-[#F4F4F5] bg-[#18181C] px-3 py-1.5 border border-[#27272A]">
                      {edu.year}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
