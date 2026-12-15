import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { TRICKS } from '../lib/problems.js';
import { Formula } from './ui.jsx';

const STEPS = [
  ['Read the goal', 'An argument is invalid when some model makes every premise true and the conclusion false. That model is a countermodel.'],
  ['Attack the conclusion', 'Decide what would make the conclusion false first. A false "∃x" means nothing has the property. A false "∀x" means one object lacks it.'],
  ['Satisfy the premises cheaply', 'Use the smallest domain and the emptiest extensions that keep each premise true. Empty antecedents make conditionals true for free.'],
  ['Check line by line', 'Evaluate each premise, then the conclusion. If one comes out wrong, change one thing and check again.'],
];

const EX = {
  vacuous: { arg: ['∀x(F(x) → G(x))', '∴ ∃x F(x)'], model: 'D = {1}, F = ∅, G = ∅' },
  witness: { arg: ['∃x P(x)', '∃x Q(x)', '∴ ∃x(P(x) ∧ Q(x))'], model: 'D = {1, 2}, P = {1}, Q = {2}' },
  scope: { arg: ['∀x∃y S(x, y)', '∴ ∃y∀x S(x, y)'], model: 'D = {1, 2}, S = {⟨1,2⟩, ⟨2,1⟩}' },
  constants: { arg: ['∀x(P(x) → Q(x))', 'Q(a)', '∴ P(a)'], model: 'D = {1}, a ↦ 1, P = ∅, Q = {1}' },
  relations: { arg: ['R(a, b)', 'R(b, c)', '∴ R(a, c)'], model: 'D = {1, 2, 3}, a ↦ 1, b ↦ 2, c ↦ 3, R = {⟨1,2⟩, ⟨2,3⟩}' },
  identity: { arg: ['∃x∃y ¬(x = y)', '∴ ∃x∃y∃z(…three distinct…)'], model: 'D = {1, 2}' },
  connectives: { arg: ['∀x(H(x) ∨ K(x))', '∴ ∀x H(x) ∨ ∀x K(x)'], model: 'D = {1, 2}, H = {1}, K = {2}' },
};

const SYMBOLS = [
  ['∀x', 'for every object x'], ['∃x', 'there is at least one x'], ['¬', 'not'], ['∧', 'and'], ['∨', 'or (inclusive)'],
  ['→', 'if … then (false only when true → false)'], ['↔', 'if and only if (sides match)'], ['=', 'the same object'], ['∅', 'empty extension'], ['⟨1,2⟩', 'an ordered pair: first, second'],
];

export default function Learn() {
  const [open, setOpen] = useState('vacuous');
  return (
    <div className="space-y-4 pb-32 pt-3">
      <div className="rise">
        <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-tight">Learn</h1>
        <p className="mt-1.5 text-[15px] text-slate-500 dark:text-slate-400">How to build a countermodel, and the seven tricks that solve most problems.</p>
      </div>

      <section className="rise card p-4" style={{ animationDelay: '60ms' }}>
        <h2 className="text-[17px] font-bold">The method</h2>
        <ol className="mt-3 space-y-3">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-iris-500 text-[13px] font-bold text-white shadow-glow">{i + 1}</span>
              <div><div className="text-[15px] font-semibold">{t}</div><p className="text-[14px] leading-relaxed text-slate-600 dark:text-slate-400">{d}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <h2 className="rise px-1 pt-2 text-[17px] font-bold" style={{ animationDelay: '120ms' }}>The seven tricks</h2>
      {Object.entries(TRICKS).map(([k, t], i) => {
        const isOpen = open === k;
        return (
          <section key={k} className="rise card overflow-hidden" style={{ animationDelay: `${150 + i * 40}ms` }}>
            <button onClick={() => setOpen(isOpen ? null : k)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-3 p-4 text-left">
              <span className="text-[16px] font-semibold">{t.name}</span>
              <motion.span animate={{ rotate: isOpen ? 180 : 0 }}><ChevronDown className="h-5 w-5 text-slate-400" /></motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }} className="overflow-hidden">
                  <div className="px-4 pb-4">
                    <p className="text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">{t.tip}</p>
                    <div className="paper mt-3 rounded-2xl p-3 ring-1 ring-slate-900/10 dark:ring-white/10">
                      {EX[k].arg.map((s) => <Formula key={s} s={s} className="block text-[14px] leading-7" />)}
                      <div className="mt-2 border-t border-dashed border-slate-900/15 pt-2 font-mono text-[13px] text-iris-700 dark:text-iris-200 dark:border-white/15">{EX[k].model}</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        );
      })}

      <section className="rise card p-4">
        <h2 className="text-[17px] font-bold">Symbols</h2>
        <dl className="mt-2 divide-y divide-slate-900/5 dark:divide-white/5">
          {SYMBOLS.map(([s, d]) => (
            <div key={s} className="flex items-baseline gap-4 py-2">
              <dt className="w-14 shrink-0 font-mono text-[16px] font-bold text-iris-600 dark:text-iris-300">{s}</dt>
              <dd className="text-[14px] text-slate-600 dark:text-slate-300">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
