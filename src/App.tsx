/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PERSONAL_INFO } from './data/portfolioData';
import { Navbar } from './components/Navbar';
import { ArshadGarden } from './components/ArshadGarden';
import { Hero } from './components/Hero';
import { SelectedWork } from './components/SelectedWork';
import { Experience } from './components/Experience';
import { SkillsMarquee } from './components/SkillsMarquee';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { CaseStudyModal } from './components/CaseStudyModal';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Interlude, PixelDissolve, useFx } from './components/Effects';
import { Project } from './types';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useFx();

  useEffect(() => {
    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 2
    });

    // Synchronize Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // Scroll-driven reveal & settle for [data-reveal] elements across sections
    const revealCtx = gsap.context(() => {
      gsap.set('[data-reveal]', { y: 28, opacity: 0 });
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 86%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            overwrite: true
          })
      });
    });

    ScrollTrigger.refresh();

    // Smooth Lenis anchor navigation for internal # links
    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash) return;
      if (hash === '#') {
        e.preventDefault();
        lenis.scrollTo(0, { duration: 1.1 });
        return;
      }
      const el = document.querySelector(hash);
      if (el instanceof HTMLElement) {
        e.preventDefault();
        lenis.scrollTo(el, { duration: 1.1 });
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      document.removeEventListener('click', onAnchorClick);
      revealCtx.revert();
      lenis.destroy();
      gsap.ticker.remove(updateLenis);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F4F4F5] relative selection:bg-[#FF4800] selection:text-black">
      {/* Short Counter Preloader */}
      {!preloaderDone && (
        <Preloader onComplete={() => setPreloaderDone(true)} />
      )}

      {preloaderDone && <PixelDissolve />}

      {/* Bespoke Easing Cursor */}
      <CustomCursor />

      {/* Top 3-Zone Navigation with Kolkata Live Station Time */}
      <Navbar />

      {/* Main Content Flow */}
      <main id="main-content">
        <ArshadGarden />
        <Services />
        <Hero readyToAnimate={preloaderDone} />
        <SelectedWork onSelectProject={(project) => setSelectedProject(project)} />
        <Interlude />
        <div data-fx="push"><Experience /></div>
        <div data-fx="box"><SkillsMarquee /></div>
        <About />
      </main>

      {/* Contact Section & Footer */}
      <Contact />

      {/* Deep-Dive Case Study Modal */}
      <CaseStudyModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

const services = [
  {
    title: 'Fix an existing app',
    detail: 'A checkout fails, a form loses data or a WebForms page breaks after an update. I reproduce the issue, patch it and document how to verify the fix.',
    stack: 'ASP.NET · C# · IIS',
    prompt: 'The problem I’m seeing is…'
  },
  {
    title: 'Automate a report',
    detail: 'If your team copies sales figures into spreadsheets, I can turn that routine into a repeatable Excel or PDF export with totals you can check.',
    stack: 'SQL Server · Excel · PDF',
    prompt: 'Today we prepare this report by…'
  },
  {
    title: 'Build a web feature',
    detail: 'Add a booking form, connect a payment provider or build a live order screen. I can support English and Arabic layouts for the same workflow.',
    stack: 'ASP.NET Core · REST · SignalR',
    prompt: 'I want my users to be able to…'
  }
];

function Services() {
  const [selected, setSelected] = useState(0);
  const service = services[selected];
  const brief = encodeURIComponent('Hi Arshad,\n\n' + service.title + '\n' + service.prompt + '\n\nPreferred timeline: \nBudget range (optional): ');
  const phone = PERSONAL_INFO.phone.replace(/\D/g, '');
  return (
    <section id="services" aria-labelledby="services-heading" className="relative border-y border-[#303034] bg-[#101012] px-6 sm:px-12 lg:px-[7vw] py-24 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <p className="font-mono text-xs uppercase tracking-widest text-[#FF7845]">Freelance services · Remote worldwide</p>
        <h2 className="font-serif text-5xl sm:text-7xl lg:text-8xl mt-5 mb-6" id="services-heading">Start with one <em>small project.</em></h2>
        <p className="max-w-2xl text-[#D4D4D8] leading-relaxed">Work directly with me from the first question to handover. We agree on a fixed price, a deadline and what a successful result looks like before work begins.</p>
        <div className="grid gap-8 lg:grid-cols-2 mt-12">
          <div role="group" aria-label="Choose a service" className="border-t border-[#404045]">
            {services.map((item, i) => (
              <button type="button" key={item.title} aria-pressed={selected === i} onClick={() => setSelected(i)}
                className="group flex w-full items-center gap-4 border-b border-[#404045] py-6 text-left hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400">
                <span className="font-mono text-xs text-[#FF7845]">0{i + 1}</span>
                <span className={selected === i ? 'text-xl sm:text-2xl text-white' : 'text-xl sm:text-2xl text-[#ACACB4]'}>{item.title}</span>
                <span className="ml-auto text-[#FF7845] text-xl" aria-hidden="true">{selected === i ? '●' : '+'}</span>
              </button>
            ))}
          </div>
          <div className="bg-[#1B1B1E] p-6 sm:p-9 flex flex-col justify-between gap-7">
            <div aria-live="polite" aria-atomic="true">
              <h3 className="font-mono text-xs text-[#FF875B] uppercase tracking-wider">{service.stack}</h3>
              <p className="mt-4 text-[#E4E4E7] leading-relaxed">{service.detail}</p>
            </div>
            <div className="flex flex-wrap gap-3 font-mono text-xs uppercase tracking-wider">
              <a className="bg-white text-black px-4 py-3 hover:bg-[#FF7845]" href={'mailto:' + PERSONAL_INFO.email + '?subject=' + encodeURIComponent('Project enquiry — ' + service.title) + '&body=' + brief}>Email for a quote ↗</a>
              <a className="border border-[#71717A] px-4 py-3 hover:border-white" href={'https://wa.me/' + phone + '?text=' + brief} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <p className="max-w-2xl text-sm leading-relaxed text-[#C4C4CA]">You’ll see a working demo before handover. I include the code changes and setup notes so your team can maintain the work.</p>
          <a href="#work" className="text-sm underline underline-offset-8 decoration-[#FF7845]">Explore my case studies ↓</a>
        </div>
      </div>
    </section>
  );
}
