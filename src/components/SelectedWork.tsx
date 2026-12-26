import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS, PERSONAL_PROJECTS } from '../data/portfolioData';
import { Project } from '../types';
import { InfiniteLibrary } from './InfiniteLibrary';
import { ProjectIllustration } from './ProjectIllustrations';

interface SelectedWorkProps {
  onSelectProject: (project: Project) => void;
}

const ALL = [
  ...PROJECTS.map((p) => ({ id: p.id, title: p.title, category: p.category, work: p, repo: undefined })),
  ...PERSONAL_PROJECTS.map((p) => ({ id: p.id, title: p.title, category: p.category, work: undefined, repo: p }))
];

const FILTERS = [
  { key: 'all', label: 'All', items: ALL },
  { key: 'work', label: 'Commercial', items: ALL.filter((p) => p.work) },
  { key: 'repo', label: 'Personal & open source', items: ALL.filter((p) => p.repo) }
];

export const SelectedWork: React.FC<SelectedWorkProps> = ({ onSelectProject }) => {
  const [filter, setFilter] = useState(FILTERS[0]);
  const [active, setActive] = useState(0);
  const library = useRef<{ pick: (index: number) => void }>(null);
  const items = useMemo(() => filter.items, [filter]);
  const item = items[active] ?? items[0];
  const { work, repo } = item;

  useEffect(() => { ScrollTrigger.refresh(); }, [filter]);

  return (
    <section id="work" className="relative bg-[#0B0B0C] border-b border-[#27272A]/70 py-20">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#27272A]">
          <h2 className="font-serif text-4xl sm:text-6xl text-[#F4F4F5] tracking-tight">Selected Work</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" aria-pressed={f === filter}
                onClick={() => { setFilter(f); setActive(0); }}
                className={`px-4 py-2 text-xs font-mono border ${f === filter ? 'bg-[#FF4800] border-[#FF4800] text-black' : 'border-[#27272A] text-[#A1A1AA] hover:border-[#FF4800]'}`}>
                {f.label} ({f.items.length})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
          <div className="lg:col-span-7 min-w-0">
            <InfiniteLibrary key={filter.key} ref={library} items={items} active={active} onActive={setActive} />
          </div>

          <article key={item.id} className="book-note lg:col-span-5 bg-[#121215] border border-[#27272A] p-6 flex flex-col gap-4 lg:h-[564px] lg:overflow-y-auto" data-lenis-prevent>
            {work && <ProjectIllustration id={work.id} className="w-full h-44 shrink-0 object-contain" />}
            <div>
              <p className="text-xs font-mono text-[#FF4800]">{work ? `${work.category}, ${work.year}` : item.category}</p>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#F4F4F5] leading-tight mt-1">{item.title}</h3>
              {work && <p className="text-sm text-[#D4D4D8] mt-1">{work.subtitle}</p>}
            </div>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">{work ? work.problem : repo!.summary}</p>
            <ul className="flex flex-wrap gap-1.5">
              {(work ?? repo!).stack.map((t) => (
                <li key={t} className="px-2 py-0.5 border border-[#27272A] text-[11px] font-mono text-[#D4D4D8]">{t}</li>
              ))}
            </ul>
            {work ? (
              <button type="button" onClick={() => onSelectProject(work)} data-cursor-interactive="true"
                className="mt-auto shrink-0 py-3 bg-[#F4F4F5] text-black text-sm font-semibold hover:bg-[#FF4800]">View case study</button>
            ) : (
              <a href={repo!.githubUrl} target="_blank" rel="noreferrer" data-cursor-interactive="true"
                className="mt-auto shrink-0 py-3 text-center bg-[#F4F4F5] text-black text-sm font-semibold hover:bg-[#FF4800]">Open on GitHub</a>
            )}
          </article>
        </div>

        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px mt-8 bg-[#27272A] border border-[#27272A]">
          {items.map((p, i) => (
            <li key={p.id} className="bg-[#0B0B0C]">
              <button type="button" onClick={() => library.current?.pick(i)} aria-current={i === active}
                className={`w-full h-full px-3 py-3 text-left text-xs font-mono ${i === active ? 'text-[#FF4800]' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'}`}>
                {p.title}
              </button>
            </li>
          ))}
        </ul>
        <a href="https://github.com/sayedarshad2003" target="_blank" rel="noreferrer" data-cursor-interactive="true"
          className="inline-block mt-4 text-xs font-mono text-[#F4F4F5] hover:text-[#FF4800]">View all on GitHub</a>
      </div>
    </section>
  );
};
