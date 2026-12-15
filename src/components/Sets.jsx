import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, PenLine } from 'lucide-react';
import { SETS, TRICKS } from '../lib/problems.js';
import { Formula, Dots, Ring } from './ui.jsx';

const HUE = {
  iris: { ring: '#6d5dfc', chip: 'bg-iris-500', glow: 'shadow-glow' },
  mint: { ring: '#22c983', chip: 'bg-mint-500', glow: 'shadow-[0_10px_30px_-10px_rgba(34,201,131,.8)]' },
  amber: { ring: '#f59e0b', chip: 'bg-amber-500', glow: 'shadow-[0_10px_30px_-10px_rgba(245,158,11,.8)]' },
};

export default function Sets({ P, start }) {
  const [open, setOpen] = useState(() => SETS.find((s) => s.items.some((it) => !P.solved[it.id]))?.id || SETS[0].id);
  return (
    <div className="space-y-4 pb-32 pt-3">
      <div className="rise">
        <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-tight">Problem sets</h1>
        <p className="mt-1.5 text-[15px] text-slate-500 dark:text-slate-400">Every argument is invalid. Your job is to prove it.</p>
      </div>
      {SETS.map((s, si) => {
        const done = s.items.filter((it) => P.solved[it.id]).length, isOpen = open === s.id, hue = HUE[s.hue];
        return (
          <section key={s.id} className="rise card overflow-hidden" style={{ animationDelay: `${si * 60}ms` }}>
            <button onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 p-4 text-left">
              <Ring value={done / s.items.length} size={56} stroke={6} color={hue.ring}>
                <span className="text-[13px] font-bold tabular-nums">{done}/{s.items.length}</span>
              </Ring>
              <div className="min-w-0 flex-1">
                <h2 className="text-[18px] font-bold tracking-tight">{s.title}</h2>
                <p className="text-[13px] text-slate-500 dark:text-slate-400">{s.blurb}</p>
              </div>
              <motion.span animate={{ rotate: isOpen ? 180 : 0 }}><ChevronDown className="h-5 w-5 text-slate-400" /></motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="overflow-hidden">
                  <div className="grid gap-2 px-3 pb-3">
                    {s.items.map((it, i) => {
                      const solved = !!P.solved[it.id], draft = !solved && !!P.drafts[it.id];
                      return (
                        <motion.button key={it.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                          onClick={() => start({ mode: 'set', set: s.id, idx: i })}
                          className={`liquid flex items-center gap-3 rounded-2xl p-3 text-left ring-1 ${solved ? 'bg-mint-500/[0.07] ring-mint-500/25' : 'bg-slate-900/[0.03] ring-slate-900/[0.07] dark:bg-white/[0.04] dark:ring-white/[0.08]'}`}>
                          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[14px] font-bold ${solved ? `bg-mint-500 text-white` : `${hue.chip} text-white ${hue.glow}`}`}>
                            {solved ? <Check className="h-5 w-5" strokeWidth={3} /> : i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <Formula s={`∴ ${it.c}`} className="block truncate text-[14px]" />
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              {TRICKS[it.t].name}<Dots d={it.d} />{draft && <span className="flex items-center gap-0.5 text-iris-500 dark:text-iris-300"><PenLine className="h-3 w-3" />in progress</span>}
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        );
      })}
    </div>
  );
}
