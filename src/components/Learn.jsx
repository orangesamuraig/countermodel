import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { TRICKS } from '../lib/problems.js';
import { PATTERNS } from '../lib/sentences.js';
import { Formula, EASE } from './ui.jsx';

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
  identity: { arg: ['∃x∃y ¬(x = y)', '∴ ∃x∃y∃z(¬(x = y) ∧ ¬(y = z) ∧ ¬(x = z))'], model: 'D = {1, 2}' },
  connectives: { arg: ['∀x(H(x) ∨ K(x))', '∴ ∀x H(x) ∨ ∀x K(x)'], model: 'D = {1, 2}, H = {1}, K = {2}' },
};

const SYMBOLS = [
  ['∀x', 'for every object x'], ['∃x', 'there is at least one x'], ['¬', 'not'], ['∧', 'and'], ['∨', 'or, inclusive'],
  ['→', 'if … then, false only when true → false'], ['↔', 'if and only if, true when the sides match'], ['=', 'the same object'], ['∅', 'empty extension'], ['⟨1,2⟩', 'an ordered pair: first, second'],
];

export default function Learn() {
  const [open, setOpen] = useState('vacuous');
  return (
    <div className="page pb-32 pt-8 md:pt-10">
      <div className="page-head pb-2">
        <h1 className="title">Learn</h1>
        <p className="mt-2 text-[15px] text-t2">How to build a countermodel, the seven tricks behind most problems, and how to symbolize</p>
      </div>

      <section className="card p-5">
        <h2 className="text-[15px] font-medium">The method</h2>
        <ol className="mt-4 space-y-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="flex gap-4">
              <span className="w-4 shrink-0 pt-px font-logic text-[17px] leading-5 text-t3">{i + 1}</span>
              <div><div className="text-[15px] font-medium leading-5">{t}</div><p className="mt-1 text-[14px] leading-[22px] text-t2">{d}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card overflow-hidden">
        <h2 className="px-5 pb-2 pt-5 text-[15px] font-medium">The seven tricks</h2>
        <ul>
          {Object.entries(TRICKS).map(([k, t]) => {
            const isOpen = open === k;
            return (
              <li key={k} className="border-t border-line">
                <button onClick={() => setOpen(isOpen ? null : k)} aria-expanded={isOpen} className="flex h-12 w-full items-center justify-between gap-3 px-5 text-left">
                  <span className="text-[15px]">{t.name}</span>
                  <ChevronDown className={`h-[18px] w-[18px] text-t3 transition-transform duration-200 ease-out ${isOpen ? 'rotate-180' : ''}`} strokeWidth={1.5} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                      <div className="px-5 pb-5">
                        <p className="text-[14px] leading-[22px] text-t2">{t.tip}</p>
                        <div className="mt-3 rounded-xl border border-line bg-raised/60 px-4 py-3">
                          {EX[k].arg.map((s) => <Formula key={s} s={s} className="block text-[16px] leading-7" />)}
                          <div className="mt-2 border-t border-line pt-2"><span className="meta mr-2">Countermodel</span><Formula s={EX[k].model} className="text-[15px]" /></div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card p-5">
        <h2 className="text-[15px] font-medium">Symbolizing patterns</h2>
        <p className="mt-1 text-[14px] leading-[22px] text-t2">The shapes most English sentences fall into</p>
        <dl className="mt-2">
          {PATTERNS.map(([e, f]) => (
            <div key={e} className="flex flex-col gap-0.5 border-b border-line py-2 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-4">
              <dt className="shrink-0 text-[14px] text-t2 sm:w-36">{e}</dt>
              <dd><Formula s={f} className="text-[17px]" /></dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card p-5">
        <h2 className="text-[15px] font-medium">Symbols</h2>
        <dl className="mt-2">
          {SYMBOLS.map(([s, d]) => (
            <div key={s} className="flex items-baseline gap-4 border-b border-line py-2 last:border-b-0">
              <dt className="w-14 shrink-0 font-logic text-[18px]">{s}</dt>
              <dd className="text-[14px] text-t2">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
