import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Flame, Check, Sparkles, Infinity as Inf, Lightbulb, PlayCircle, Target, Trophy, Layers } from 'lucide-react';
import { Ring, Segmented, Ticker, Formula, FloatSymbols } from './ui.jsx';
import { SETS, ALL, TRICKS } from '../lib/problems.js';
import { getProblem, warm } from '../lib/genClient.js';
import { curStreak, todayXP, today, dayOff, ymd, hash } from '../lib/store.js';

const rise = (i) => ({ className: 'rise', style: { animationDelay: `${i * 55}ms` } });

export default function Home({ P, setP, start }) {
  const now = new Date(), h = now.getHours();
  const greet = h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const tx = todayXP(P), pct = tx / P.goal, st = curStreak(P), doneDaily = P.daily === today();
  const week = Array.from({ length: 7 }, (_, i) => { const d = dayOff(i - 6); return { l: 'SMTWTFS'[d.getDay()], on: !!P.hist[ymd(d)], now: i === 6 }; });
  const [daily, setDaily] = useState(null);
  useEffect(() => { let alive = true; getProblem(2, hash('daily-' + today())).then((p) => alive && setDaily(p)); warm(P.ediff); return () => { alive = false; }; }, []); // eslint-disable-line
  const solvedN = ALL.filter((p) => P.solved[p.id]).length;
  const nextUp = useMemo(() => {
    for (const s of SETS) { const i = s.items.findIndex((it) => !P.solved[it.id]); if (i >= 0) return { set: s, idx: i, item: s.items[i] }; }
    return null;
  }, [P.solved]);
  const trick = Object.values(TRICKS)[hash(today()) % Object.keys(TRICKS).length];

  return (
    <div className="space-y-4 pb-32">
      <div {...rise(0)} className="rise relative pt-3">
        <p className="label">{now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        <h1 className="mt-1 text-[34px] font-extrabold leading-[1.05] tracking-tight">{greet}.</h1>
        <p className="mt-1.5 text-[15px] text-slate-500 dark:text-slate-400">{pct >= 1 ? 'Goal met. Everything now is a bonus.' : `${Math.max(0, P.goal - tx)} XP to today's goal.`}</p>
        <FloatSymbols className="absolute right-0 top-4 hidden min-[400px]:flex" syms="∀∃⊭" />
      </div>

      <section {...rise(1)} className="rise card flex items-center gap-4 p-4">
        <Ring value={pct} size={76} stroke={8} color={pct >= 1 ? '#22c983' : '#6d5dfc'}>
          <div className="text-center leading-none"><Ticker value={tx} className="text-[18px] font-bold" /><div className="mt-0.5 text-[10px] text-slate-500">/{P.goal} XP</div></div>
        </Ring>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">{pct >= 1 ? 'Daily goal met' : 'Daily goal'}</h2>
            <span className="flex items-center gap-1 text-[13px] font-semibold text-amber-500"><Flame className="h-4 w-4 drop-shadow-[0_0_6px_rgba(245,158,11,.8)]" />{st} day{st === 1 ? '' : 's'}</span>
          </div>
          <div className="mt-3 grid grid-cols-7 gap-1">
            {week.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className={`grid h-6 w-6 place-items-center rounded-full ${d.on ? 'bg-amber-400 text-white shadow-[0_0_10px_rgba(245,158,11,.6)]' : 'bg-slate-900/5 dark:bg-white/10'} ${d.now ? 'ring-2 ring-iris-500 ring-offset-2 ring-offset-white dark:ring-offset-ink-900' : ''}`}>
                  {d.on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
                <span className="text-[10px] font-medium text-slate-400">{d.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <button {...rise(2)} onClick={() => start({ mode: 'daily' })}
        className="rise liquid relative block w-full overflow-hidden rounded-[30px] bg-gradient-to-br from-iris-500 via-iris-600 to-iris-800 p-5 text-left text-white shadow-[0_24px_50px_-20px_rgba(109,93,252,.9)]">
        <div className="paper absolute inset-0 opacity-40" />
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-mint-400/30 blur-3xl" />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-iris-100"><Sparkles className="h-3.5 w-3.5" />Daily argument · 2× XP</p>
            <h3 className="mt-1.5 text-[26px] font-extrabold tracking-tight">{doneDaily ? 'Solved today' : 'Break today’s argument'}</h3>
          </div>
          <span className="font-mono text-[44px] font-bold leading-none text-white/90">⊭</span>
        </div>
        <div className="relative mt-3 space-y-0.5 rounded-2xl bg-black/20 p-3 font-mono text-[14px] ring-1 ring-white/15">
          {daily ? <>
            {daily.p.map((s, i) => <div key={i} className="truncate text-white/90">{s}</div>)}
            <div className="truncate font-semibold text-mint-300">∴ {daily.c}</div>
          </> : [70, 55, 62].map((w, i) => <div key={i} className="my-1.5 h-3.5 animate-pulse rounded-full bg-white/20" style={{ width: `${w}%` }} />)}
        </div>
        <div className="relative mt-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-bold text-iris-700">{doneDaily ? 'Replay' : 'Start'} <ArrowRight className="h-4 w-4" /></span>
          {doneDaily && <span className="flex items-center gap-1 rounded-full bg-mint-400/20 px-2.5 py-1 text-xs font-semibold text-mint-200 ring-1 ring-mint-300/40"><Check className="h-3.5 w-3.5" />Done</span>}
        </div>
      </button>

      {nextUp && (
        <button {...rise(3)} onClick={() => start({ mode: 'set', set: nextUp.set.id, idx: nextUp.idx })} className="rise card liquid flex w-full items-center gap-4 p-4 text-left">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-ink-900"><PlayCircle className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1">
            <div className="label">Continue · {nextUp.set.title} #{nextUp.idx + 1}</div>
            <Formula s={`∴ ${nextUp.item.c}`} className="mt-0.5 block truncate text-[15px]" />
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400" />
        </button>
      )}

      <section {...rise(4)} className="rise card relative overflow-hidden p-5">
        <div className="absolute -right-6 -top-8 font-mono text-[120px] font-bold leading-none text-iris-500/10">∞</div>
        <div className="relative">
          <div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-iris-500 text-white shadow-glow"><Inf className="h-[18px] w-[18px]" /></span><h3 className="text-lg font-bold tracking-tight">Endless</h3></div>
          <p className="mt-2 max-w-[15rem] text-sm text-slate-500 dark:text-slate-400">Brand-new arguments, generated on the spot and checked by the solver. It never runs out.</p>
          <Segmented className="mt-4" options={[[1, 'Easy'], [2, 'Medium'], [3, 'Hard']]} value={P.ediff} onChange={(v) => { setP({ ...P, ediff: v }); warm(v); }} />
          <button className="btn-accent mt-3" onClick={() => start({ mode: 'endless', diff: P.ediff })}>Start endless <ArrowRight className="h-4 w-4" /></button>
        </div>
      </section>

      <section {...rise(5)} className="rise card relative overflow-hidden p-4">
        <div className="absolute inset-y-0 left-0 w-1 bg-amber-400" />
        <div className="flex gap-3 pl-1">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,.7)]" />
          <div><p className="label">Trick of the day · {trick.name}</p><p className="mt-1 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">{trick.tip}</p></div>
        </div>
      </section>

      <div {...rise(6)} className="rise grid grid-cols-3 gap-3">
        {[[Layers, solvedN, `/${ALL.length}`, 'Solved', 'bg-iris-500'], [Target, P.firstTry, '', 'First try', 'bg-mint-500'], [Trophy, P.best, '', 'Best run', 'bg-amber-400']].map(([I, v, suf, l, g]) => (
          <div key={l} className="card p-3 text-center">
            <span className={`mx-auto grid h-8 w-8 place-items-center rounded-lg ${g} text-white`}><I className="h-4 w-4" /></span>
            <div className="mt-2 text-xl font-bold tracking-tight"><Ticker value={v} /><span className="text-[13px] text-slate-400">{suf}</span></div>
            <div className="label mt-0.5">{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
