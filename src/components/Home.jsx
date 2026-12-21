import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Segmented, Ticker, Formula, Bar, CardHead } from './ui.jsx';
import { SYM_ALL } from '../lib/sentences.js';
import { SETS, ALL, TRICKS } from '../lib/problems.js';
import { getProblem, warm } from '../lib/genClient.js';
import { curStreak, todayXP, today, dayOff, ymd, hash } from '../lib/store.js';

/* An argument set like a textbook exercise: premises, a rule, the conclusion */
export function Argument({ prob, size = 'text-[17px]' }) {
  return (
    <div className={`${size} leading-[1.6]`}>
      {prob.p.map((s, i) => <Formula key={i} s={s} className="block truncate" />)}
      <div className="my-1.5 h-px w-full bg-t1/20" />
      <div className="flex gap-2"><span className="font-logic text-t2">∴</span><Formula s={prob.c} className="block truncate" /></div>
    </div>
  );
}

const SIZES = [[1, '1'], [2, '2'], [3, '3']];

export default function Home({ P, setP, start }) {
  const now = new Date();
  const tx = todayXP(P), st = curStreak(P), doneDaily = P.daily === today();
  const week = Array.from({ length: 7 }, (_, i) => { const d = dayOff(i - 6); return { l: 'SMTWTFS'[d.getDay()], on: !!P.hist[ymd(d)], now: i === 6 }; });
  const [daily, setDaily] = useState(null);
  useEffect(() => { let alive = true; getProblem(2, hash('daily-' + today())).then((p) => alive && setDaily(p)); warm(P.ediff); return () => { alive = false; }; }, []); // eslint-disable-line
  const solvedN = ALL.filter((p) => P.solved[p.id]).length;
  const symDone = SYM_ALL.filter((it) => (P.sym || {})[it.id]).length;
  const nextUp = useMemo(() => {
    for (const s of SETS) { const i = s.items.findIndex((it) => !P.solved[it.id]); if (i >= 0) return { set: s, idx: i, item: s.items[i] }; }
    return null;
  }, [P.solved]);
  const trick = Object.values(TRICKS)[hash(today()) % Object.keys(TRICKS).length];

  return (
    <div className="page pb-32 pt-8 md:pt-10">
      <div className="page-head pb-2">
        <p className="meta text-[13px]">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <h1 className="title mt-1">Today</h1>
      </div>

      <section className="card p-5">
        <CardHead title="Daily goal" aside={st ? `${st}-day streak` : 'No streak yet'} />
        <div className="flex items-baseline gap-1.5">
          <Ticker value={tx} className="text-[28px] font-medium leading-none" />
          <span className="text-[15px] text-t2">of {P.goal} XP</span>
          {tx >= P.goal && <span className="ml-auto flex items-center gap-1 text-[13px] text-pos"><Check className="h-4 w-4" strokeWidth={1.5} />Met</span>}
        </div>
        <Bar value={tx / P.goal} className="mt-3 bg-accent" />
        <div className="mt-4 grid grid-cols-7 gap-2">
          {week.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className={`h-2 w-full rounded-sm ${d.on ? 'bg-t2' : 'bg-t1/10'} ${d.now ? 'outline outline-1 outline-offset-2 outline-t1/40' : ''}`} />
              <span className="meta">{d.l}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <CardHead title="Daily argument" aside="2× XP · same for everyone today" />
        <div className="rounded-xl border border-line bg-raised/60 px-4 py-3">
          {daily ? <Argument prob={daily} /> : <div className="space-y-3 py-1">{[72, 56, 64].map((w, i) => <div key={i} className="h-3 rounded-sm bg-t1/10" style={{ width: `${w}%` }} />)}</div>}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button className="btn-secondary w-auto px-5" onClick={() => start({ mode: 'daily' })}>{doneDaily ? 'Replay' : 'Start'}<ArrowRight className="h-4 w-4" strokeWidth={1.5} /></button>
          {doneDaily && <span className="flex items-center gap-1 text-[13px] text-pos"><Check className="h-4 w-4" strokeWidth={1.5} />Solved today</span>}
        </div>
      </section>

      {nextUp && (
        <button onClick={() => start({ mode: 'set', set: nextUp.set.id, idx: nextUp.idx })} className="card press flex w-full items-center gap-4 p-5 text-left">
          <div className="min-w-0 flex-1">
            <div className="label">Continue · {nextUp.set.title}, problem {nextUp.idx + 1}</div>
            <Formula s={`∴ ${nextUp.item.c}`} className="mt-1 block truncate text-[17px]" />
          </div>
          <ArrowRight className="h-[18px] w-[18px] text-t3" strokeWidth={1.5} />
        </button>
      )}

      <section className="card p-5">
        <CardHead title="Endless" aside="New arguments, no limit" />
        <p className="text-[14px] leading-[22px] text-t2">Pick a domain size. Every argument's smallest countermodel has exactly that many objects, checked by the solver before you see it</p>
        <div className="meta mt-4">Domain size</div>
        <Segmented className="mt-2" options={SIZES} value={P.ediff} onChange={(v) => { setP({ ...P, ediff: v }); warm(v); }} />
        <button className="btn-primary mt-3" onClick={() => start({ mode: 'endless', diff: P.ediff })}>Start endless</button>
      </section>

      <section className="card p-5">
        <CardHead title="Symbolize" aside={`${symDone} of ${SYM_ALL.length} done`} />
        <p className="text-[14px] leading-[22px] text-t2">Translate English sentences into predicate logic. Any equivalent formula counts</p>
        <button className="btn-secondary mt-4" onClick={() => start({ mode: 'sym', mix: true })}>Practice symbolizing<ArrowRight className="h-4 w-4" strokeWidth={1.5} /></button>
      </section>

      <section className="card p-5">
        <CardHead title="Trick of the day" aside={trick.name} />
        <p className="text-[14px] leading-[22px] text-t2">{trick.tip}</p>
      </section>

      <section className="card grid grid-cols-3 divide-x divide-line">
        {[[solvedN, `of ${ALL.length}`, 'Set problems solved'], [P.firstTry, '', 'Solved first try'], [P.best, '', 'Best first-try run']].map(([v, suf, l]) => (
          <div key={l} className="p-4">
            <div className="flex items-baseline gap-1"><Ticker value={v} className="text-[24px] font-medium leading-none" />{suf && <span className="meta">{suf}</span>}</div>
            <div className="meta mt-2 leading-4">{l}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
