import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { SETS, TRICKS } from '../lib/problems.js';
import { Formula, Dots, Bar, EASE } from './ui.jsx';

export default function Sets({ P, start }) {
  const [open, setOpen] = useState(() => SETS.find((s) => s.items.some((it) => !P.solved[it.id]))?.id || SETS[0].id);
  return (
    <div className="page pb-32 pt-8 md:pt-10">
      <div className="page-head pb-2">
        <h1 className="title">Problem sets</h1>
        <p className="mt-2 text-[15px] text-t2">Every argument here is invalid. Show it with a countermodel.</p>
      </div>
      {SETS.map((s) => {
        const done = s.items.filter((it) => P.solved[it.id]).length, isOpen = open === s.id;
        return (
          <section key={s.id} className="card overflow-hidden">
            <button onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 p-5 text-left">
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[16px] font-medium">{s.title}</h2>
                  <span className="meta">{done} of {s.items.length}</span>
                </div>
                <p className="mt-1 text-[13px] text-t2">{s.blurb.replace(/\.$/, '')}</p>
                <Bar value={done / s.items.length} className="mt-3 bg-t2" />
              </div>
              <ChevronDown className={`h-[18px] w-[18px] shrink-0 text-t3 transition-transform duration-200 ease-out ${isOpen ? 'rotate-180' : ''}`} strokeWidth={1.5} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                  <ul className="border-t border-line">
                    {s.items.map((it, i) => {
                      const solved = !!P.solved[it.id], draft = !solved && !!P.drafts[it.id];
                      return (
                        <li key={it.id} className="border-b border-line last:border-b-0">
                          <button onClick={() => start({ mode: 'set', set: s.id, idx: i })} className="press flex w-full items-center gap-4 px-5 py-3 text-left hover:bg-raised/60">
                            <span className="w-5 shrink-0 text-right text-[13px] tabular-nums text-t3">{i + 1}</span>
                            <div className="min-w-0 flex-1">
                              <Formula s={`∴ ${it.c}`} className="block truncate text-[16px]" />
                              <div className="meta mt-1 flex items-center gap-2">
                                {TRICKS[it.t].name}<Dots d={it.d} />{draft && <span className="text-accent">In progress</span>}
                              </div>
                            </div>
                            {solved && <Check className="h-[18px] w-[18px] shrink-0 text-pos" strokeWidth={1.5} aria-label="Solved" />}
                          </button>
                        </li>
                      );
                    })}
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
