import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Shuffle } from 'lucide-react';
import { SYM_SETS, SYM_ALL } from '../lib/sentences.js';
import { Bar, EASE } from './ui.jsx';

/* The Symbolize tab: sentence sets to translate into predicate logic */
export default function Symbolize({ P, start }) {
  const done = P.sym || {};
  const [open, setOpen] = useState(() => SYM_SETS.find((s) => s.items.some((it) => !done[it.id]))?.id || SYM_SETS[0].id);
  const total = SYM_ALL.filter((it) => done[it.id]).length;
  return (
    <div className="page pb-32 pt-8 md:pt-10">
      <div className="page-head pb-2">
        <h1 className="title">Symbolize</h1>
        <p className="mt-2 text-[15px] text-t2">Translate each English sentence into predicate logic. Any formula that means the same thing counts.</p>
      </div>

      <section className="card p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[15px] font-medium">Mixed practice</h2>
          <span className="meta">{total} of {SYM_ALL.length} done</span>
        </div>
        <p className="mt-1 text-[14px] leading-[22px] text-t2">Sentences from every set in random order, ones you haven't done first</p>
        <button className="btn-primary mt-4" onClick={() => start({ mode: 'sym', mix: true })}><Shuffle className="h-[18px] w-[18px]" strokeWidth={1.5} />Start mixed practice</button>
      </section>

      {SYM_SETS.map((s) => {
        const n = s.items.filter((it) => done[it.id]).length, isOpen = open === s.id;
        return (
          <section key={s.id} className="card overflow-hidden">
            <button onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 p-5 text-left">
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[16px] font-medium">{s.title}</h2>
                  <span className="meta">{n} of {s.items.length}</span>
                </div>
                <p className="mt-1 text-[13px] text-t2">{s.blurb.replace(/\.$/, '')}</p>
                <Bar value={n / s.items.length} className="mt-3 bg-t2" />
              </div>
              <ChevronDown className={`h-[18px] w-[18px] shrink-0 text-t3 transition-transform duration-200 ease-out ${isOpen ? 'rotate-180' : ''}`} strokeWidth={1.5} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                  <ul className="border-t border-line">
                    {s.items.map((it, i) => (
                      <li key={it.id} className="border-b border-line last:border-b-0">
                        <button onClick={() => start({ mode: 'sym', set: s.id, idx: i })} className="press flex w-full items-center gap-4 px-5 py-3 text-left hover:bg-raised/60">
                          <span className="w-5 shrink-0 text-right text-[13px] tabular-nums text-t3">{i + 1}</span>
                          <span className="min-w-0 flex-1 font-logic text-[17px] leading-6">{it.s}</span>
                          {done[it.id] && <Check className="h-[18px] w-[18px] shrink-0 text-pos" strokeWidth={1.5} aria-label="Done" />}
                        </button>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        );
      })}
    </div>
  );
}
