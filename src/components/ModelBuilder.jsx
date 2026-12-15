import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { signature, resize, key } from '../lib/logic.js';
import { sfx, buzz } from '../lib/sound.js';
import { Formula } from './ui.jsx';

export const fmtSet = (set, arity) => {
  if (!set.size) return '∅';
  const items = [...set].map((t) => t.split(',').map((x) => +x + 1)).sort((a, b) => (a.join() < b.join() ? -1 : 1));
  return `{${items.map((t) => (arity === 1 ? t[0] : `⟨${t.join(',')}⟩`)).join(', ')}}`;
};

function Section({ title, value, hint, children }) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-medium">{title}</h3>
        {value && <Formula s={value} className="max-w-[60%] truncate text-right text-[15px] text-t2" />}
      </div>
      {children}
      {hint && <p className="meta mt-3">{hint}</p>}
    </section>
  );
}

/* An object token: a numbered tile, filled with ink when it's in the extension */
function Obj({ n, on, onClick, label }) {
  return (
    <button onClick={onClick} aria-pressed={on} aria-label={label}
      className={`press grid h-11 w-11 shrink-0 place-items-center rounded-[10px] border font-logic text-[18px] ${on ? 'border-transparent bg-accent text-on-accent' : 'border-line bg-raised text-t2'}`}>
      {n}
    </button>
  );
}

export default function ModelBuilder({ prob, M, setM, P }) {
  const S = React.useMemo(() => signature(prob), [prob]);
  const objs = Array.from({ length: M.n }, (_, i) => i);
  const fx = (t = 'pop') => { sfx(t, P.sound); buzz(8, P.haptics); };

  const setN = (n) => { if (n < 1 || n > 5) return; fx(n > M.n ? 'pop' : 'drop'); setM(resize(M, n)); };
  const toggle = (Pn, t) => {
    const set = new Set(M.e[Pn]), k = key(t);
    if (set.has(k)) set.delete(k); else set.add(k);
    fx(); setM({ ...M, e: { ...M.e, [Pn]: set } });
  };
  const setConst = (c, i) => { fx(); setM({ ...M, c: { ...M.c, [c]: i } }); };
  const preds = Object.entries(S.preds);

  return (
    <div className="space-y-3">
      <Section title="Domain" value={`D = {${objs.map((i) => i + 1).join(', ')}}`}>
        <div className="flex items-center gap-3">
          <button onClick={() => setN(M.n - 1)} disabled={M.n <= 1} aria-label="Remove an object" className="icon-btn disabled:opacity-30"><Minus className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
          <div className="flex flex-1 flex-wrap gap-2">
            {objs.map((i) => <span key={i} className="grid h-11 w-11 place-items-center rounded-full border border-t1/25 font-logic text-[18px]">{i + 1}</span>)}
          </div>
          <button onClick={() => setN(M.n + 1)} disabled={M.n >= 5} aria-label="Add an object" className="icon-btn disabled:opacity-30"><Plus className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
        </div>
      </Section>

      {S.consts.length > 0 && (
        <Section title="Constants" hint="Pick the object each name refers to. Two names can share one">
          <div className="space-y-3">
            {S.consts.map((c) => (
              <div key={c} className="flex items-center gap-3">
                <span className="w-10 font-logic text-[19px]">{c} <span className="text-t3">↦</span></span>
                <div className="flex flex-wrap gap-2">
                  {objs.map((i) => <Obj key={i} n={i + 1} on={M.c[c] === i} onClick={() => setConst(c, i)} label={`${c} refers to object ${i + 1}`} />)}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {preds.filter(([, a]) => a === 1).map(([Pn]) => (
        <Section key={Pn} title={<>Property <span className="font-logic text-[17px]">{Pn}</span></>} value={`${Pn} = ${fmtSet(M.e[Pn], 1)}`} hint={`Tap the objects that are ${Pn}`}>
          <div className="flex flex-wrap gap-2">
            {objs.map((i) => <Obj key={i} n={i + 1} on={M.e[Pn].has(String(i))} onClick={() => toggle(Pn, [i])} label={`${Pn}(${i + 1})`} />)}
          </div>
        </Section>
      ))}

      {preds.filter(([, a]) => a === 2).map(([Pn]) => (
        <Section key={Pn} title={<>Relation <span className="font-logic text-[17px]">{Pn}</span></>} value={`${Pn} = ${fmtSet(M.e[Pn], 2)}`} hint={`Row is the first object, column the second. A filled cell makes ${Pn}(row, column) true`}>
          <div className="overflow-x-auto">
            <div className="mx-auto w-fit">
              <div className="flex gap-1.5 pl-8">
                {objs.map((j) => <span key={j} className="w-11 text-center font-logic text-[15px] text-t3">{j + 1}</span>)}
              </div>
              <div className="mt-1 flex items-stretch">
                <div className="flex w-8 flex-col gap-1.5 pr-2">
                  {objs.map((i) => <span key={i} className="grid h-11 place-items-center font-logic text-[15px] text-t3">{i + 1}</span>)}
                </div>
                <div className="relative flex flex-col gap-1.5 px-2">
                  <span className="absolute inset-y-0 left-0 w-1.5 rounded-l-[2px] border-y border-l border-t1/40" aria-hidden="true" />
                  <span className="absolute inset-y-0 right-0 w-1.5 rounded-r-[2px] border-y border-r border-t1/40" aria-hidden="true" />
                  {objs.map((i) => (
                    <div key={i} className="flex gap-1.5">
                      {objs.map((j) => {
                        const on = M.e[Pn].has(key([i, j]));
                        return (
                          <button key={j} onClick={() => toggle(Pn, [i, j])} aria-pressed={on} aria-label={`${Pn}(${i + 1}, ${j + 1})`}
                            className={`press h-11 w-11 rounded-md border ${on ? 'border-transparent bg-accent' : 'border-line bg-raised'}`} />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Section>
      ))}

      {preds.length === 0 && S.consts.length === 0 && (
        <p className="px-2 text-center text-[13px] text-t2">This argument only uses identity, so the number of objects is the whole model</p>
      )}
    </div>
  );
}
