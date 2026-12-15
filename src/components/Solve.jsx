import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import confetti from 'canvas-confetti';
import { X, Lightbulb, Eye, EyeOff, ArrowRight, Check, RotateCcw, Sparkles, Lock, Wand2, Minimize2 } from 'lucide-react';
import ModelBuilder from './ModelBuilder.jsx';
import { Formula, Dots, Sheet, Bar, Ticker, Icon } from './ui.jsx';
import { SETS, ALL, TRICKS } from '../lib/problems.js';
import { check, emptyModel, findCountermodel, relabel, rng, packModel, unpackModel, signature } from '../lib/logic.js';
import { getProblem } from '../lib/genClient.js';
import { award } from '../lib/progress.js';
import { BADGES, hash, today } from '../lib/store.js';
import { sfx, buzz } from '../lib/sound.js';

const LEVEL_NAME = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };

function setItem(opts, idx) {
  const set = SETS.find((x) => x.id === opts.set);
  return { ...set.items[idx], setTitle: set.title, total: set.items.length };
}

/* Shown while a fresh argument is being generated */
function Building({ lv, exit }) {
  const glyphs = ['∀', '∃', '¬', '→', '∧', '∨'];
  return (
    <div className="pt-safe mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-6 text-center">
      <div className="relative h-32 w-32">
        {glyphs.map((g, i) => (
          <motion.span key={g} className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl bg-iris-500/90 font-mono text-[20px] font-bold text-white shadow-glow"
            animate={{ x: [0, Math.cos((i / 6) * 2 * Math.PI) * 46, 0], y: [0, Math.sin((i / 6) * 2 * Math.PI) * 46, 0], rotate: [0, 180, 360], scale: [0.6, 1, 0.6] }}
            transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}>{g}</motion.span>
        ))}
      </div>
      <h2 className="mt-8 text-[22px] font-bold tracking-tight">Building a fresh argument</h2>
      <p className="mt-1.5 text-[14px] text-slate-500 dark:text-slate-400">{LEVEL_NAME[lv]} · checking that a countermodel exists and the argument looks valid.</p>
      <button onClick={exit} className="btn-ghost mt-8 max-w-[12rem]">Cancel</button>
    </div>
  );
}

/* Picks the argument (set item, daily or generated) and hands it to the board */
export default function Solve(props) {
  const { opts, toast, exit } = props;
  const [idx, setIdx] = useState(opts.idx || 0);
  const [salt, setSalt] = useState(0);
  const [run, setRun] = useState(0);
  const [gen, setGen] = useState(null);
  const lv = opts.mode === 'daily' ? 2 : opts.diff || 2;

  useEffect(() => {
    if (opts.mode === 'set') return undefined;
    let alive = true;
    setGen(null);
    const seed = opts.mode === 'daily' ? hash('daily-' + today()) : null;
    getProblem(lv, seed).then((p) => {
      if (!alive) return;
      if (!p) { const base = ALL[(seed ?? Date.now()) % ALL.length]; p = { ...relabel(base, rng(seed ?? Date.now())), id: `fallback-${Date.now()}` }; }
      setGen(opts.mode === 'daily' ? { ...p, id: 'daily-' + today() } : p);
    });
    return () => { alive = false; };
  }, [salt]); // eslint-disable-line

  const prob = opts.mode === 'set' ? setItem(opts, idx) : gen;
  if (!prob) return <Building lv={lv} exit={exit} />;

  const next = () => {
    if (opts.mode === 'set') {
      if (idx + 1 < prob.total) setIdx(idx + 1);
      else { toast(`${prob.setTitle} complete. Endless has unlimited new arguments.`); exit(); }
    } else if (opts.mode === 'endless') setSalt((x) => x + 1);
    else exit();
  };
  return <Board key={prob.id} {...props} prob={prob} idx={idx} run={run} lv={lv} next={next} onSolved={() => opts.mode === 'endless' && setRun((x) => x + 1)} />;
}

const pill = (v, ok) => `${ok ? 'bg-mint-500/15 text-mint-600 ring-mint-500/40 dark:text-mint-300' : 'bg-rose-500/15 text-rose-600 ring-rose-500/40 dark:text-rose-300'} ring-1`;

function Lines({ prob, verdict, controls }) {
  const rows = [...prob.p.map((s, i) => ({ s, lab: `P${i + 1}`, want: true })), { s: prob.c, lab: '∴', want: false, concl: true }];
  return (
    <motion.section animate={controls} className="card paper relative overflow-hidden p-4">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-iris-500 via-iris-300 to-mint-400 opacity-80" />
      {rows.map((r, i) => {
        const v = verdict ? (r.concl ? verdict.conc.v : verdict.prem[i].v) : null;
        return (
          <div key={i} className={`flex items-center gap-3 py-2 ${r.concl ? 'mt-1 border-t border-dashed border-slate-900/15 pt-3 dark:border-white/15' : ''}`}>
            <span className={`w-7 shrink-0 font-mono text-[12px] font-bold ${r.concl ? 'text-[18px] text-mint-600 dark:text-mint-400' : 'text-slate-400'}`}>{r.lab}</span>
            <Formula s={r.s} className="min-w-0 flex-1 break-words text-[16.5px] leading-snug" />
            <AnimatePresence mode="popLayout">
              {v !== null && (
                <motion.span key={String(v)} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: 'spring', damping: 18, stiffness: 420 }}
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${pill(v, v === r.want)}`}>{v ? 'True' : 'False'}</motion.span>
              )}
            </AnimatePresence>
          </div>
        );
      })}
      <p className="mt-2 text-[12px] text-slate-500 dark:text-slate-400">Goal: every premise <b className="text-mint-600 dark:text-mint-400">true</b>, the conclusion <b className="text-rose-500">false</b>.</p>
    </motion.section>
  );
}

function Board({ opts, P, setP, exit, toast, prob, idx, run, lv, next: goNext, onSolved }) {
  const draftable = opts.mode === 'set';
  const [M, setMState] = useState(() => (draftable && P.drafts[prob.id] ? unpackModel(P.drafts[prob.id]) : emptyModel(prob)));
  const [result, setResult] = useState(null);
  const [sheet, setSheet] = useState(null); // 'result' | 'hint'
  const [hints, setHints] = useState(0);
  const [checks, setChecks] = useState(0);
  const [usedLive, setUsedLive] = useState(P.live);
  const [reward, setReward] = useState(null);
  const minModel = useMemo(() => findCountermodel(prob), [prob]);
  const controls = useAnimationControls();
  const checkBtn = useRef();
  const Pref = useRef(P); Pref.current = P;

  // reset when the problem changes
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setMState(draftable && Pref.current.drafts[prob.id] ? unpackModel(Pref.current.drafts[prob.id]) : emptyModel(prob));
    setResult(null); setHints(0); setChecks(0); setReward(null); setUsedLive(Pref.current.live); setSheet(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [prob]); // eslint-disable-line

  const setM = (m) => {
    setMState(m); setResult(null);
    if (draftable) setP({ ...Pref.current, drafts: { ...Pref.current.drafts, [prob.id]: packModel(m) } });
  };
  const live = P.live;
  const verdict = live ? check(prob, M) : result;

  const toggleLive = () => {
    const on = !P.live;
    setP({ ...P, live: on });
    if (on) { setUsedLive(true); toast('Live truth values on. XP is halved for this argument.'); }
  };

  const doCheck = () => {
    const r = check(prob, M);
    setResult(r); setChecks((c) => c + 1);
    if (r.pass) {
      const out = award(P, { prob, mode: opts.mode, hints, live: usedLive, n: M.n, minN: minModel?.n, firstTry: checks === 0, endlessRun: run + 1 });
      setP(out.P); setReward(out); onSolved();
      sfx('win', P.sound); buzz([12, 40, 12, 40, 30], P.haptics);
      const b = checkBtn.current?.getBoundingClientRect();
      if (b) {
        const el = document.createElement('div'); el.className = 'ripple'; el.style.left = `${b.left + b.width / 2}px`; el.style.top = `${b.top + b.height / 2}px`;
        document.body.appendChild(el); setTimeout(() => el.remove(), 1000);
      }
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        confetti({ particleCount: 110, spread: 75, startVelocity: 42, origin: { y: 0.75 }, colors: ['#6d5dfc', '#a99fff', '#4ade9f', '#ffffff'], scalar: 0.9, disableForReducedMotion: true });
      }
    } else {
      sfx('bad', P.sound); buzz([30, 50, 30], P.haptics);
      controls.start({ x: [0, -12, 11, -8, 6, -3, 0], transition: { duration: 0.45 } });
    }
    setTimeout(() => setSheet('result'), r.pass ? 350 : 250);
  };

  const next = () => { setSheet(null); goNext(); };

  const revealHint = (lvl) => {
    if (hints >= lvl) return;
    setHints(lvl); sfx('tap', P.sound);
    if (lvl === 3 && minModel) { setMState(minModel); setResult(null); }
  };

  const solved = result?.pass;
  const title = opts.mode === 'set' ? `${prob.setTitle} · ${idx + 1} of ${prob.total}` : opts.mode === 'daily' ? 'Daily argument' : `Endless · ${LEVEL_NAME[lv]} · ${run} solved`;
  const S = signature(prob);

  return (
    <div className="min-h-[100dvh]">
      <header className="pt-safe sticky top-0 z-20 px-3">
        <div className="glass glass-blur mx-auto mt-2 flex h-14 max-w-md items-center gap-2 rounded-full px-2">
          <button onClick={exit} aria-label="Close" className="liquid grid h-10 w-10 place-items-center rounded-full bg-slate-900/[0.06] dark:bg-white/10"><X className="h-5 w-5" /></button>
          <div className="min-w-0 flex-1 px-1">
            <div className="truncate text-[13px] font-semibold">{title}</div>
            {opts.mode === 'set' ? <Bar value={(idx + (solved ? 1 : 0)) / prob.total} h="h-1 mt-1" className="bg-gradient-to-r from-iris-500 to-mint-400" />
              : <div className="text-[11px] text-slate-500 dark:text-slate-400">{TRICKS[prob.t].name}</div>}
          </div>
          <button onClick={toggleLive} aria-pressed={live} aria-label="Live truth values" className={`liquid grid h-10 w-10 place-items-center rounded-full ${live ? 'bg-iris-500 text-white shadow-glow' : 'bg-slate-900/[0.06] dark:bg-white/10'}`}>
            {live ? <Eye className="h-[18px] w-[18px]" /> : <EyeOff className="h-[18px] w-[18px]" />}
          </button>
          <button onClick={() => setSheet('hint')} aria-label="Hints" className="liquid relative grid h-10 w-10 place-items-center rounded-full bg-amber-400/90 text-amber-950 shadow-[0_6px_16px_-6px_rgba(251,191,36,.9)]">
            <Lightbulb className="h-[18px] w-[18px]" />
            {hints > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white dark:bg-white dark:text-ink-900">{hints}</span>}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-3 px-4 pb-36 pt-4">
          <motion.div key={prob.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 320 }} className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="label flex items-center gap-2">{opts.mode === 'set' ? TRICKS[prob.t].name : prob.gen ? <span className="flex items-center gap-1"><Sparkles className="h-3.5 w-3.5 text-iris-500 dark:text-iris-300" />Freshly generated</span> : 'Show this argument is invalid'}<Dots d={prob.d} /></span>
              <button onClick={() => setM(emptyModel(prob, M.n))} className="liquid flex items-center gap-1 rounded-full px-2 py-1 text-[12px] font-semibold text-slate-500 dark:text-slate-400"><RotateCcw className="h-3.5 w-3.5" />Clear</button>
            </div>
            <Lines prob={prob} verdict={verdict} controls={controls} />
            <ModelBuilder prob={prob} M={M} setM={setM} P={P} />
          </motion.div>
      </main>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-20 px-4">
        <div className="mx-auto mb-3 max-w-md">
          {solved ? (
            <button className="btn-ok shine" onClick={next}>{opts.mode === 'daily' ? 'Done' : 'Next argument'} <ArrowRight className="h-5 w-5" /></button>
          ) : (
            <button ref={checkBtn} className="btn-accent shine" onClick={doCheck}>Check countermodel <Check className="h-5 w-5" /></button>
          )}
        </div>
      </div>

      <Sheet open={sheet === 'result'} onClose={() => setSheet(null)} label="Result">
        {result && (
          <div>
            <div className="flex items-center gap-3">
              <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 12, stiffness: 300, delay: 0.1 }}
                className={`grid h-14 w-14 place-items-center rounded-2xl text-white ${result.pass ? 'bg-mint-500 shadow-[0_10px_30px_-8px_rgba(34,201,131,.9)]' : 'bg-rose-500 shadow-[0_10px_30px_-8px_rgba(244,63,94,.8)]'}`}>
                {result.pass ? <Check className="h-8 w-8" strokeWidth={3} /> : <X className="h-8 w-8" strokeWidth={3} />}
              </motion.span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[21px] font-bold leading-tight tracking-tight">{result.pass ? 'Countermodel found' : 'Not a countermodel yet'}</h2>
                {reward && <span className="mt-1 inline-block rounded-full bg-iris-500 px-2.5 py-0.5 text-[13px] font-bold text-white shadow-glow">+<Ticker value={reward.xp} /> XP</span>}
              </div>
            </div>
            <p className="mt-3 text-[14px] text-slate-500 dark:text-slate-400">{result.pass ? 'Every premise holds and the conclusion fails, so the argument is invalid.' : 'Fix the lines marked in red.'}</p>

            <div className="mt-4 space-y-2">
              {[...result.prem.map((r, i) => ({ ...r, lab: `Premise ${i + 1}`, want: true })), { ...result.conc, lab: 'Conclusion', want: false }].map((r, i) => {
                const ok = r.v === r.want;
                return (
                  <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i + 0.15 }}
                    className={`rounded-2xl p-3 ring-1 ${ok ? 'bg-mint-500/[0.07] ring-mint-500/25' : 'bg-rose-500/[0.08] ring-rose-500/30'}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">{r.lab} · needs {r.want ? 'true' : 'false'}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${pill(r.v, ok)}`}>{r.v ? 'True' : 'False'}</span>
                    </div>
                    <Formula s={r.s} className="mt-1 block text-[15px]" />
                    <p className={`mt-1 text-[13px] leading-snug ${ok ? 'text-slate-500 dark:text-slate-400' : 'text-rose-700 dark:text-rose-200'}`}>{/^[a-z]{2}/.test(r.why) ? r.why[0].toUpperCase() + r.why.slice(1) : r.why}.</p>
                  </motion.div>
                );
              })}
            </div>

            {result.pass && minModel && (
              <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-iris-500/10 p-3 text-[13px] ring-1 ring-iris-500/25">
                <Minimize2 className="mt-0.5 h-4 w-4 shrink-0 text-iris-500 dark:text-iris-300" />
                <span>{M.n === minModel.n ? `Minimal. No countermodel has fewer than ${minModel.n} object${minModel.n > 1 ? 's' : ''}.` : `Nice. It can also be done with ${minModel.n} object${minModel.n > 1 ? 's' : ''}. Try shrinking it.`}</span>
              </div>
            )}
            {reward?.fresh?.length > 0 && (
              <div className="mt-3 space-y-2">
                {reward.fresh.map((k) => { const b = BADGES.find((x) => x[0] === k); return b && (
                  <motion.div key={k} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', delay: 0.4 }}
                    className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-amber-400/20 to-amber-400/5 p-3 ring-1 ring-amber-400/40">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400 text-amber-950 shadow-[0_0_18px_rgba(251,191,36,.7)]"><Icon name={b[3]} className="h-5 w-5" /></span>
                    <div><div className="text-[11px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-300">New badge</div><div className="text-[15px] font-bold">{b[1]}</div></div>
                  </motion.div>); })}
              </div>
            )}
            {reward?.replay && <p className="mt-3 text-center text-[12px] text-slate-500">Already solved before, so this replay earns 5 XP.</p>}

            <div className="mt-5 grid gap-2">
              {result.pass ? (
                <>
                  <button className="btn-ok" onClick={next}>{opts.mode === 'daily' ? 'Done' : 'Next argument'} <ArrowRight className="h-5 w-5" /></button>
                  <button className="btn-ghost" onClick={() => setSheet(null)}>Look at my model</button>
                </>
              ) : <button className="btn-primary" onClick={() => setSheet(null)}>Keep building</button>}
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={sheet === 'hint'} onClose={() => setSheet(null)} label="Hints">
        <h2 className="text-[22px] font-bold tracking-tight">Hints</h2>
        <p className="text-[14px] text-slate-500 dark:text-slate-400">Each one costs some XP for this argument.</p>
        <div className="mt-4 space-y-2.5">
          {[
            [1, 'Name the trick', '−25% XP', <><b>{TRICKS[prob.t].name}.</b> {TRICKS[prob.t].tip}</>],
            [2, 'How big a domain?', '−50% XP', minModel && <>A countermodel exists with <b>{minModel.n} object{minModel.n > 1 ? 's' : ''}</b>.{M.n !== minModel.n && <button className="ml-2 font-semibold text-iris-600 underline dark:text-iris-300" onClick={() => setM(emptyModel(prob, minModel.n))}>Set it up</button>}</>],
            [3, 'Show a countermodel', 'No XP', <>Loaded onto your board. Study why each line comes out the way it does, then press Check.</>],
          ].map(([lvl, name, cost, body]) => {
            const open = hints >= lvl, locked = hints < lvl - 1;
            return (
              <div key={lvl} className={`rounded-2xl p-3.5 ring-1 ${open ? 'bg-amber-400/10 ring-amber-400/40' : 'bg-slate-900/[0.03] ring-slate-900/10 dark:bg-white/[0.04] dark:ring-white/10'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[15px] font-semibold">{lvl === 3 ? <Wand2 className="h-4 w-4 text-amber-500" /> : <Sparkles className="h-4 w-4 text-amber-500" />}{name}</span>
                  {!open && <button disabled={locked} onClick={() => revealHint(lvl)} className="liquid flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-[12px] font-bold text-amber-950 disabled:opacity-40">{locked && <Lock className="h-3 w-3" />}Reveal · {cost}</button>}
                </div>
                <AnimatePresence>{open && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-2 text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">{body}</motion.p>}</AnimatePresence>
              </div>
            );
          })}
        </div>
        <button className="btn-primary mt-4" onClick={() => setSheet(null)}>Back to the board</button>
        {S.consts.length > 0 && <p className="mt-3 text-center text-[12px] text-slate-500">Tip: two constants may name the same object.</p>}
      </Sheet>
    </div>
  );
}
