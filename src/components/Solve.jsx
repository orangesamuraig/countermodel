import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { X, Lightbulb, Eye, EyeOff, ArrowRight, Check, RotateCcw, Lock } from 'lucide-react';
import ModelBuilder from './ModelBuilder.jsx';
import { Formula, Dots, Sheet, Bar, Ticker, Icon, EASE } from './ui.jsx';
import { SETS, ALL, TRICKS } from '../lib/problems.js';
import { check, emptyModel, findCountermodel, relabel, rng, packModel, unpackModel, signature } from '../lib/logic.js';
import { getProblem } from '../lib/genClient.js';
import { award } from '../lib/progress.js';
import { BADGES, hash, today } from '../lib/store.js';
import { sfx, buzz } from '../lib/sound.js';

const LEVEL_NAME = { 1: 'Domain size 1', 2: 'Domain size 2', 3: 'Domain size 3' };
const cap = (s) => (/^[a-z]{2}/.test(s || '') ? s[0].toUpperCase() + s.slice(1) : s);

function setItem(opts, idx) {
  const set = SETS.find((x) => x.id === opts.set);
  return { ...set.items[idx], setTitle: set.title, total: set.items.length };
}

/* Shown while a fresh argument is being generated (usually skipped: the next one is pre-built) */
function Building({ lv, exit }) {
  return (
    <div className="pt-safe mx-auto flex min-h-[100dvh] max-w-md flex-col justify-center px-6 md:max-w-xl">
      <p className="meta text-[13px]">{LEVEL_NAME[lv]}</p>
      <h2 className="title mt-1">Generating an argument</h2>
      <p className="mt-2 text-[15px] leading-[22px] text-t2">Checking that a countermodel exists and that the argument isn't obviously invalid</p>
      <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-t1/10">
        <motion.div className="h-full w-1/3 rounded-full bg-t2" animate={{ x: ['-100%', '300%'] }} transition={{ duration: 1.2, repeat: Infinity, ease: EASE }} />
      </div>
      <button onClick={exit} className="btn-secondary mt-8 w-auto self-start px-6">Cancel</button>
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
      else { toast(`${prob.setTitle} complete. Endless has new arguments any time.`); exit(); }
    } else if (opts.mode === 'endless') setSalt((x) => x + 1);
    else exit();
  };
  return <Board key={prob.id} {...props} prob={prob} idx={idx} run={run} lv={lv} next={next} onSolved={() => opts.mode === 'endless' && setRun((x) => x + 1)} />;
}

/* The argument as a textbook exercise, with truth values marked in the margin */
function Lines({ prob, verdict, controls, solved }) {
  const rows = [...prob.p.map((s, i) => ({ s, lab: i + 1, want: true })), { s: prob.c, lab: '∴', want: false, concl: true }];
  return (
    <motion.section animate={controls} className="card relative px-5 pb-3 pt-5">
      {rows.map((r, i) => {
        const v = verdict ? (r.concl ? verdict.conc.v : verdict.prem[i].v) : null;
        return (
          <React.Fragment key={i}>
            {r.concl && <div className="my-2 ml-8 h-px bg-t1/20" />}
            <div className="flex items-baseline gap-3 py-1">
              <span className={`w-5 shrink-0 text-right font-logic ${r.concl ? 'text-[19px] text-t2' : 'text-[14px] text-t3'}`}>{r.lab}</span>
              <Formula s={r.s} className="min-w-0 flex-1 break-words text-[19px] leading-[1.5]" />
              <span className={`w-4 shrink-0 text-right font-logic text-[17px] ${v === null ? '' : v === r.want ? 'text-pos' : 'text-neg'}`} aria-label={v === null ? undefined : v ? 'true' : 'false'}>
                {v === null ? '' : v ? 'T' : 'F'}
              </span>
            </div>
          </React.Fragment>
        );
      })}
      <div className="mt-3 flex min-h-10 items-center justify-between gap-3">
        <p className="meta">{solved ? 'Invalid. This model is a countermodel' : 'Make every premise true and the conclusion false'}</p>
        <AnimatePresence>
          {solved && (
            <motion.span key="stamp" initial={{ opacity: 0, scale: 1.3, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -8 }} transition={{ duration: 0.32, ease: EASE }}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-accent font-logic text-[22px] leading-none text-accent" aria-label="Does not entail">⊭</motion.span>
          )}
        </AnimatePresence>
      </div>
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
  const Pref = useRef(P); Pref.current = P;

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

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
      sfx('win', P.sound); buzz([12, 40, 20], P.haptics);
    } else {
      sfx('bad', P.sound); buzz([30, 50, 30], P.haptics);
      controls.start({ x: [0, -6, 5, -3, 0], transition: { duration: 0.32, ease: EASE } });
    }
    setTimeout(() => setSheet('result'), r.pass ? 450 : 250);
  };

  const next = () => { setSheet(null); goNext(); };

  const revealHint = (lvl) => {
    if (hints >= lvl) return;
    setHints(lvl); sfx('tap', P.sound);
    if (lvl === 3 && minModel) { setMState(minModel); setResult(null); }
  };

  const solved = !!result?.pass;
  const title = opts.mode === 'set' ? prob.setTitle : opts.mode === 'daily' ? 'Daily argument' : `Endless · ${LEVEL_NAME[lv]}`;
  const sub = opts.mode === 'set' ? `Problem ${idx + 1} of ${prob.total}` : opts.mode === 'endless' ? `${run} solved this session` : 'Same argument for everyone today';
  const S = signature(prob);

  return (
    <div className="min-h-[100dvh]">
      <header className="pt-safe sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4 md:max-w-2xl lg:max-w-6xl lg:px-8">
          <button onClick={exit} aria-label="Close" className="icon-btn"><X className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-medium leading-5">{title}</div>
            <div className="meta truncate">{sub}</div>
          </div>
          <button onClick={toggleLive} aria-pressed={live} aria-label="Live truth values" className={`icon-btn ${live ? 'border-transparent bg-accent text-on-accent' : ''}`}>
            {live ? <Eye className="h-[18px] w-[18px]" strokeWidth={1.5} /> : <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.5} />}
          </button>
          <button onClick={() => setSheet('hint')} aria-label={`Hints, ${hints} used`} className="icon-btn relative">
            <Lightbulb className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {hints > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-t1 px-1 text-[10px] font-medium text-card">{hints}</span>}
          </button>
        </div>
        {opts.mode === 'set' && <Bar value={(idx + (solved ? 1 : 0)) / prob.total} className="bg-t2" h="h-px" />}
      </header>

      <main className="mx-auto max-w-md space-y-3 px-4 pb-32 pt-5 md:max-w-2xl lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-8 lg:space-y-0 lg:px-8 lg:pb-16 lg:pt-8">
        <div className="space-y-3 lg:sticky lg:top-[88px]">
        <div className="flex items-center justify-between px-1 pb-1">
          <span className="meta flex items-center gap-2 text-[13px]">
            {opts.mode === 'set' ? TRICKS[prob.t].name : prob.gen ? 'Generated argument' : 'Show this argument is invalid'}<Dots d={prob.d} />
          </span>
          <button onClick={() => setM(emptyModel(prob, M.n))} className="press flex h-8 items-center gap-1 rounded-md px-2 text-[13px] text-t2"><RotateCcw className="h-4 w-4" strokeWidth={1.5} />Clear</button>
        </div>
        <Lines prob={prob} verdict={verdict} controls={controls} solved={solved} />
        </div>
        <div className="space-y-3">
        <ModelBuilder prob={prob} M={M} setM={setM} P={P} />
      <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur-md lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:pb-0 lg:backdrop-blur-none">
        <div className="mx-auto max-w-md px-4 py-3 md:max-w-2xl lg:max-w-none lg:p-0">
          {solved
            ? <button className="btn-primary" onClick={next}>{opts.mode === 'daily' ? 'Done' : 'Next argument'}<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
            : <button className="btn-primary" onClick={doCheck}>Check countermodel</button>}
        </div>
      </div>
        </div>
      </main>

      <Sheet open={sheet === 'result'} onClose={() => setSheet(null)} label="Result">
        {result && (
          <div>
            <div className="flex items-start gap-4">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 font-logic text-[26px] leading-none ${result.pass ? 'border-accent text-accent' : 'border-neg text-neg'}`}>
                {result.pass ? '⊭' : <X className="h-6 w-6" strokeWidth={1.5} />}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[20px] font-medium leading-7">{result.pass ? 'Countermodel found' : 'Not a countermodel yet'}</h2>
                <p className="mt-1 text-[14px] leading-5 text-t2">{result.pass ? 'Every premise holds and the conclusion fails, so the argument is invalid' : 'The lines marked F or T in red need to change'}</p>
              </div>
              {reward && <span className="shrink-0 pt-1 text-[15px] font-medium text-accent">+<Ticker value={reward.xp} /> XP</span>}
            </div>

            <ul className="mt-5 divide-y divide-line border-y border-line">
              {[...result.prem.map((r, i) => ({ ...r, lab: `Premise ${i + 1}`, want: true })), { ...result.conc, lab: 'Conclusion', want: false }].map((r, i) => {
                const ok = r.v === r.want;
                return (
                  <motion.li key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 5) * 0.05, duration: 0.3, ease: EASE }} className="py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="meta">{r.lab} · needs {r.want ? 'true' : 'false'}</span>
                      <span className={`font-logic text-[15px] ${ok ? 'text-pos' : 'text-neg'}`}>{r.v ? 'True' : 'False'}</span>
                    </div>
                    <Formula s={r.s} className="mt-1 block text-[17px]" />
                    <p className={`mt-1 text-[13px] leading-5 ${ok ? 'text-t2' : 'text-neg'}`}>{cap(r.why)}</p>
                  </motion.li>
                );
              })}
            </ul>

            {result.pass && minModel && (
              <p className="mt-4 text-[14px] leading-5 text-t2">
                {M.n === minModel.n ? `Minimal: no countermodel has fewer than ${minModel.n} object${minModel.n > 1 ? 's' : ''}` : `It can also be done with ${minModel.n} object${minModel.n > 1 ? 's' : ''}. Try shrinking it`}
              </p>
            )}
            {reward?.fresh?.length > 0 && (
              <ul className="mt-4 space-y-2">
                {reward.fresh.map((k) => {
                  const b = BADGES.find((x) => x[0] === k);
                  return b && (
                    <li key={k} className="flex items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3">
                      <Icon name={b[3]} className="h-[18px] w-[18px] text-t1" />
                      <div className="min-w-0"><div className="meta">New badge</div><div className="text-[15px] font-medium">{b[1]}</div></div>
                    </li>
                  );
                })}
              </ul>
            )}
            {reward?.replay && <p className="meta mt-3">Solved before, so this replay earns 5 XP</p>}

            <div className="mt-6 grid gap-2">
              {result.pass ? (
                <>
                  <button className="btn-primary" onClick={next}>{opts.mode === 'daily' ? 'Done' : 'Next argument'}<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
                  <button className="btn-secondary" onClick={() => setSheet(null)}>Look at my model</button>
                </>
              ) : <button className="btn-primary" onClick={() => setSheet(null)}>Keep building</button>}
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={sheet === 'hint'} onClose={() => setSheet(null)} label="Hints">
        <h2 className="text-[20px] font-medium">Hints</h2>
        <p className="mt-1 text-[14px] text-t2">Each one lowers the XP for this argument</p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {[
            [1, 'Name the trick', '−25% XP', <><span className="text-t1">{TRICKS[prob.t].name}.</span> {TRICKS[prob.t].tip}</>],
            [2, 'Domain size', '−50% XP', minModel && <>A countermodel exists with {minModel.n} object{minModel.n > 1 ? 's' : ''}.{M.n !== minModel.n && <button className="ml-2 text-accent underline underline-offset-2" onClick={() => setM(emptyModel(prob, minModel.n))}>Set it up</button>}</>],
            [3, 'Show a countermodel', 'No XP', <>It's on your board now. Work out why each line comes out the way it does, then check it.</>],
          ].map(([lvl, name, cost, body]) => {
            const open = hints >= lvl, locked = hints < lvl - 1;
            return (
              <li key={lvl} className="py-3">
                <div className="flex min-h-9 items-center justify-between gap-3">
                  <span className="flex items-baseline gap-3"><span className="font-logic text-[15px] text-t3">{lvl}</span><span className="text-[15px] font-medium">{name}</span></span>
                  {!open && (
                    <button disabled={locked} onClick={() => revealHint(lvl)} className="press flex h-8 items-center gap-1.5 rounded-md border border-line bg-raised px-3 text-[13px] text-t1 disabled:opacity-40">
                      {locked && <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />}Reveal · {cost}
                    </button>
                  )}
                </div>
                <AnimatePresence initial={false}>
                  {open && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden pl-7 pt-1 text-[14px] leading-[22px] text-t2">{body}</motion.p>}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        {S.consts.length > 0 && <p className="meta mt-3">Two constants may name the same object</p>}
        <button className="btn-primary mt-5" onClick={() => setSheet(null)}>Back to the board</button>
      </Sheet>
    </div>
  );
}
