import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Shapes, AtSign, Tag, Grid3x3 } from 'lucide-react';
import { signature, resize, key } from '../lib/logic.js';
import { sfx, buzz } from '../lib/sound.js';

const spring = { type: 'spring', damping: 22, stiffness: 420 };

export const fmtSet = (set, arity) => {
  if (!set.size) return '∅';
  const items = [...set].map((t) => t.split(',').map((x) => +x + 1)).sort((a, b) => a.join() < b.join() ? -1 : 1);
  return `{${items.map((t) => (arity === 1 ? t[0] : `⟨${t.join(',')}⟩`)).join(', ')}}`;
};

function Section({ icon: I, title, aside, children }) {
  return (
    <section className="card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[14px] font-semibold"><I className="h-4 w-4 text-iris-500 dark:text-iris-300" />{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Obj({ n, on, onClick, label, size = 'h-11 w-11', tone = 'iris' }) {
  const onCls = tone === 'mint'
    ? 'bg-mint-500 text-white shadow-[0_8px_20px_-8px_rgba(34,201,131,.9),inset_0_1px_0_rgba(255,255,255,.4)]'
    : 'bg-iris-500 text-white shadow-[0_8px_20px_-8px_rgba(109,93,252,.95),inset_0_1px_0_rgba(255,255,255,.4)]';
  return (
    <motion.button layout whileTap={{ scale: 0.86 }} transition={spring} onClick={onClick} aria-pressed={on} aria-label={label}
      className={`${size} grid shrink-0 place-items-center rounded-2xl font-mono text-[16px] font-bold transition-colors ${on ? onCls : 'bg-slate-900/[0.05] text-slate-500 ring-1 ring-inset ring-slate-900/10 dark:bg-white/[0.06] dark:text-slate-300 dark:ring-white/10'}`}>
      {n}
    </motion.button>
  );
}

export default function ModelBuilder({ prob, M, setM, P }) {
  const S = React.useMemo(() => signature(prob), [prob]);
  const objs = Array.from({ length: M.n }, (_, i) => i);
  const fx = (t = 'pop') => { sfx(t, P.sound); buzz(8, P.haptics); };

  const setN = (n) => { if (n < 1 || n > 5) return; fx(n > M.n ? 'pop' : 'drop'); setM(resize(M, n)); };
  const toggle = (Pn, t) => {
    const set = new Set(M.e[Pn]), k = key(t);
    set.has(k) ? set.delete(k) : set.add(k);
    fx(); setM({ ...M, e: { ...M.e, [Pn]: set } });
  };
  const setConst = (c, i) => { fx(); setM({ ...M, c: { ...M.c, [c]: i } }); };
  const preds = Object.entries(S.preds);

  return (
    <div className="space-y-3">
      <Section icon={Shapes} title="Domain" aside={
        <div className="flex items-center gap-1.5">
          <button onClick={() => setN(M.n - 1)} disabled={M.n <= 1} aria-label="Remove an object" className="liquid grid h-9 w-9 place-items-center rounded-full bg-slate-900/[0.06] disabled:opacity-30 dark:bg-white/10"><Minus className="h-4 w-4" /></button>
          <span className="w-16 text-center text-[13px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">{M.n} object{M.n > 1 ? 's' : ''}</span>
          <button onClick={() => setN(M.n + 1)} disabled={M.n >= 5} aria-label="Add an object" className="liquid grid h-9 w-9 place-items-center rounded-full bg-slate-900/[0.06] disabled:opacity-30 dark:bg-white/10"><Plus className="h-4 w-4" /></button>
        </div>}>
        <div className="flex flex-wrap gap-2">
          <AnimatePresence initial={false}>
            {objs.map((i) => (
              <motion.div key={i} layout initial={{ scale: 0, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={spring}
                className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-iris-400 to-iris-700 font-mono text-[16px] font-bold text-white shadow-glow ring-2 ring-white/30">
                {i + 1}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <p className="mt-3 font-mono text-[13px] text-slate-500 dark:text-slate-400">D = {`{${objs.map((i) => i + 1).join(', ')}}`}</p>
      </Section>

      {S.consts.length > 0 && (
        <Section icon={AtSign} title="Constants" aside={<span className="label">which object each name picks out</span>}>
          <div className="space-y-2.5">
            {S.consts.map((c) => (
              <div key={c} className="flex items-center gap-3">
                <span className="w-8 font-mono text-[18px] font-bold text-mint-600 dark:text-mint-300">{c}</span>
                <span className="text-slate-400">↦</span>
                <div className="flex flex-wrap gap-1.5">
                  {objs.map((i) => <Obj key={i} n={i + 1} size="h-10 w-10" tone="mint" on={M.c[c] === i} onClick={() => setConst(c, i)} label={`${c} refers to object ${i + 1}`} />)}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {preds.filter(([, a]) => a === 1).map(([Pn]) => (
        <Section key={Pn} icon={Tag} title={<span>Property <span className="font-mono font-bold">{Pn}</span></span>} aside={<span className="font-mono text-[13px] text-slate-500 dark:text-slate-400">{Pn} = {fmtSet(M.e[Pn], 1)}</span>}>
          <div className="flex flex-wrap gap-2">
            {objs.map((i) => <Obj key={i} n={i + 1} on={M.e[Pn].has(String(i))} onClick={() => toggle(Pn, [i])} label={`${Pn}(${i + 1})`} />)}
          </div>
          <p className="mt-2.5 text-[12px] text-slate-500 dark:text-slate-400">Tap the objects that are {Pn}.</p>
        </Section>
      ))}

      {preds.filter(([, a]) => a === 2).map(([Pn]) => (
        <Section key={Pn} icon={Grid3x3} title={<span>Relation <span className="font-mono font-bold">{Pn}</span></span>} aside={<span className="max-w-[55%] truncate text-right font-mono text-[13px] text-slate-500 dark:text-slate-400">{fmtSet(M.e[Pn], 2)}</span>}>
          <div className="overflow-x-auto">
            <table className="mx-auto border-separate border-spacing-1.5">
              <thead>
                <tr>
                  <th className="font-mono text-[11px] font-medium text-slate-400"><span className="block -rotate-0">{Pn}(↓,→)</span></th>
                  {objs.map((j) => <th key={j} className="pb-0.5 font-mono text-[13px] font-bold text-iris-600 dark:text-iris-300">{j + 1}</th>)}
                </tr>
              </thead>
              <tbody>
                {objs.map((i) => (
                  <tr key={i}>
                    <th className="pr-1 text-right font-mono text-[13px] font-bold text-iris-600 dark:text-iris-300">{i + 1}</th>
                    {objs.map((j) => {
                      const on = M.e[Pn].has(key([i, j]));
                      return (
                        <td key={j}>
                          <motion.button whileTap={{ scale: 0.82 }} transition={spring} onClick={() => toggle(Pn, [i, j])} aria-pressed={on} aria-label={`${Pn}(${i + 1}, ${j + 1})`}
                            className={`relative grid h-11 w-11 place-items-center rounded-xl transition-colors ${on ? 'bg-iris-500 shadow-[0_6px_16px_-6px_rgba(109,93,252,.95)]' : 'bg-slate-900/[0.05] ring-1 ring-inset ring-slate-900/10 dark:bg-white/[0.06] dark:ring-white/10'}`}>
                            <AnimatePresence>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} className="h-2.5 w-2.5 rounded-full bg-white" />}</AnimatePresence>
                          </motion.button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-1.5 text-[12px] text-slate-500 dark:text-slate-400">Row is the first argument, column the second. Tap a cell to make {Pn}(row, column) true.</p>
        </Section>
      ))}

      {preds.length === 0 && S.consts.length === 0 && (
        <p className="px-2 text-center text-[13px] text-slate-500 dark:text-slate-400">This argument only uses identity, so the number of objects is the whole model.</p>
      )}
    </div>
  );
}
