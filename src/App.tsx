/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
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
