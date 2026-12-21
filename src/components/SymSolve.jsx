import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { X, Lightbulb, ArrowRight, Delete, Check, Keyboard } from 'lucide-react';
import { Formula, Sheet, Bar, Ticker, Icon, EASE } from './ui.jsx';
import { SYM_SETS, SYM_ALL } from '../lib/sentences.js';
import { read, grade, describe } from '../lib/symbolize.js';
import { parse, show } from '../lib/logic.js';
import { awardSym } from '../lib/progress.js';
import { BADGES } from '../lib/store.js';
import { sfx, buzz } from '../lib/sound.js';

const shuffle = (a) => { const c = [...a]; for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };

/* Picks the sentence order (one set, or mixed) and hands each sentence to the board */
export default function SymSolve(props) {
  const { opts, P, toast, exit } = props;
  const [order] = useState(() => {
    if (opts.mix) { const done = P.sym || {}; return [...shuffle(SYM_ALL.filter((it) => !done[it.id])), ...shuffle(SYM_ALL.filter((it) => done[it.id]))]; }
    return SYM_ALL.filter((it) => it.set === opts.set);
  });
  const [pos, setPos] = useState(opts.mix ? 0 : opts.idx || 0);
  const [count, setCount] = useState(0);
  const item = order[pos];
  const next = () => {
    if (pos + 1 < order.length) { setPos(pos + 1); window.scrollTo({ top: 0 }); }
    else { toast(opts.mix ? 'That was every sentence. Nice work.' : `${item.setTitle} complete`); exit(); }
  };
  return <Board key={item.id + pos} {...props} item={item} pos={pos} total={order.length} count={count} next={next} onDone={() => setCount((c) => c + 1)} />;
}

const OPS = ['∀', '∃', '¬', '∧', '∨', '→', '↔'];
const MISC = ['(', ')', '=', 'x', 'y', 'z'];

function opening(a) {
  const f = parse(a);
  if (f.k === 'all' || f.k === 'ex') {
    const m = a.match(/^((?:[∀∃][a-z])+)\s*(\(?)/);
    return <>It starts with <Formula s={`${m[1]}${m[2]}`} className="text-t1" /></>;
  }
  const name = { and: '∧', or: '∨', imp: '→', iff: '↔', not: '¬' }[f.k];
  return name ? <>The main connective is <Formula s={name} className="text-t1" /></> : <>It's a single atomic sentence</>;
}

function Board({ P, setP, exit, item, pos, total, count, opts, next, onDone }) {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [sheet, setSheet] = useState(null); // 'result' | 'hint'
  const [hints, setHints] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reward, setReward] = useState(null);
  const [kbd, setKbd] = useState(() => !!P.symKbd);
  const inp = useRef(null);
  const controls = useAnimationControls();
  const live = useMemo(() => (text.trim() ? read(text, item) : null), [text, item]);
  const answer = show(parse(item.a));
  const done = !!result?.pass || revealed;
  const S = SYM_SETS.find((s) => s.id === item.set);

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const insert = (s) => {
    const el = inp.current;
    const a = el ? el.selectionStart ?? text.length : text.length, b = el ? el.selectionEnd ?? text.length : text.length;
    const t = text.slice(0, a) + s + text.slice(b);
    setText(t); setResult(null);
    requestAnimationFrame(() => { if (el) { el.focus({ preventScroll: true }); el.setSelectionRange(a + s.length, a + s.length); } });
  };
  const back = () => {
    const el = inp.current;
    let a = el ? el.selectionStart ?? text.length : text.length, b = el ? el.selectionEnd ?? text.length : text.length;
    if (a === b) { if (!a) return; a -= 1; }
    setText(text.slice(0, a) + text.slice(b)); setResult(null);
    requestAnimationFrame(() => { if (el) { el.focus({ preventScroll: true }); el.setSelectionRange(a, a); } });
  };

  const doCheck = () => {
    const g = grade(text, item);
    if (g.error) {
      sfx('bad', P.sound); buzz([30, 50, 30], P.haptics);
      controls.start({ x: [0, -6, 5, -3, 0], transition: { duration: 0.32, ease: EASE } });
      setResult(g);
      return;
    }
    setResult(g);
    if (g.pass) {
      const out = awardSym(P, { item, hints, revealed: false });
      setP(out.P); setReward(out); onDone();
      sfx('win', P.sound); buzz([12, 40, 20], P.haptics);
    } else {
      sfx('bad', P.sound); buzz([30, 50, 30], P.haptics);
      controls.start({ x: [0, -6, 5, -3, 0], transition: { duration: 0.32, ease: EASE } });
    }
    setTimeout(() => setSheet('result'), g.pass ? 350 : 200);
  };

  const reveal = () => { setRevealed(true); setReward(null); sfx('tap', P.sound); };
  const goNext = () => { setSheet(null); next(); };

  const preds = item.key.filter(([k]) => /^[A-Z]/.test(k));
  const names = item.key.filter(([k]) => /^[a-z]$/.test(k));
  const keyBtn = 'press grid h-11 place-items-center rounded-lg border border-line bg-raised font-logic text-[19px] text-t1 active:bg-t1/10';
  const hold = (e) => e.preventDefault(); // keep the cursor in the input while tapping keys

  return (
    <div className="min-h-[100dvh]">
      <header className="pt-safe sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-md items-center gap-3 px-4 md:max-w-2xl">
          <button onClick={exit} aria-label="Close" className="icon-btn"><X className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-medium leading-5">{opts.mix ? 'Mixed practice' : S.title}</div>
            <div className="meta truncate">{opts.mix ? `${count} done this session · ${S.title}` : `Sentence ${pos + 1} of ${total}`}</div>
          </div>
          <button onClick={() => setSheet('hint')} aria-label={`Hint${hints ? ', used' : ''}`} className="icon-btn relative">
            <Lightbulb className="h-[18px] w-[18px]" strokeWidth={1.5} />
            {hints > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-t1 px-1 text-[10px] font-medium text-card">1</span>}
          </button>
        </div>
        {!opts.mix && <Bar value={(pos + (done ? 1 : 0)) / total} className="bg-t2" h="h-px" />}
      </header>

      <main className="mx-auto max-w-md space-y-3 px-4 pb-32 pt-5 md:max-w-2xl">
        <section className="card px-5 pb-4 pt-5">
          <p className="meta">Symbolize</p>
          <p className="mt-2 font-logic text-[24px] leading-[1.35]">{item.s}</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-line pt-3">
            {item.key.map(([k, g]) => (
              <React.Fragment key={k}>
                <dt><Formula s={k} className="text-[16px]" /></dt>
                <dd className="text-[14px] leading-6 text-t2">{g}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>

        <motion.section animate={controls} className="card p-4">
          <label htmlFor="sym-input" className="meta">Your formula</label>
          <input id="sym-input" ref={inp} value={text} disabled={done}
            onChange={(e) => { setText(e.target.value); setResult(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && text.trim()) doCheck(); }}
            inputMode={kbd ? 'text' : 'none'} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            placeholder="∀x(D(x) → M(x))"
            className={`mt-1 block h-12 w-full rounded-lg border bg-raised px-3 font-logic text-[20px] text-t1 outline-none placeholder:text-t3/60 focus:border-accent ${result?.pass ? 'border-pos' : result && !result.pass ? 'border-neg' : 'border-line'}`} />
          <p className={`mt-2 min-h-5 text-[13px] leading-5 ${result?.error ? 'text-neg' : 'text-t3'}`}>
            {result?.error || (live && (live.error ? live.error : <>Reads as <Formula s={live.text} className="text-t2" /></>)) || 'Type, or tap the keys below. Fx and Rxy shorthand works too'}
          </p>

          {!done && (
            <div className="mt-3 space-y-2" onPointerDown={hold}>
              <div className="grid grid-cols-7 gap-1.5">{OPS.map((o) => <button key={o} className={keyBtn} onClick={() => insert(o)} aria-label={o}>{o}</button>)}</div>
              <div className="grid grid-cols-7 gap-1.5">
                {MISC.map((o) => <button key={o} className={`${keyBtn} ${'xyz'.includes(o) ? 'italic' : ''}`} onClick={() => insert(o === '=' ? ' = ' : o)}>{o}</button>)}
                <button className={keyBtn} onClick={back} aria-label="Delete"><Delete className="h-5 w-5" strokeWidth={1.5} /></button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {preds.map(([k]) => <button key={k} className={`${keyBtn} min-w-11 px-3`} onClick={() => insert(`${k[0]}(`)}>{k[0]}</button>)}
                {names.map(([k]) => <button key={k} className={`${keyBtn} min-w-11 px-3`} onClick={() => insert(k)}>{k}</button>)}
                <button className={`${keyBtn} min-w-11 px-3 text-[14px] font-sans`} onClick={() => insert(', ')}>,</button>
                <button className={`${keyBtn} ml-auto px-3 font-sans text-[13px] text-t2`} onClick={() => { setText(''); setResult(null); }}>Clear</button>
                <button className={`${keyBtn} min-w-11 px-3 ${kbd ? 'text-accent' : 'text-t2'}`} aria-pressed={kbd} aria-label="Phone keyboard"
                  onClick={() => { const v = !kbd; setKbd(v); setP({ ...P, symKbd: v }); const el = inp.current; if (el) { el.blur(); setTimeout(() => el.focus(), 50); } }}><Keyboard className="h-5 w-5" strokeWidth={1.5} /></button>
              </div>
            </div>
          )}

          {revealed && !result?.pass && (
            <div className="mt-3 rounded-lg border border-line bg-raised/60 px-4 py-3">
              <div className="meta">Answer</div>
              <Formula s={answer} className="mt-1 block text-[19px]" />
              {item.tip && <p className="mt-2 text-[14px] leading-[22px] text-t2">{item.tip}</p>}
            </div>
          )}
        </motion.section>
      </main>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur-md">
        <div className="mx-auto max-w-md px-4 py-3 md:max-w-2xl">
          {done
            ? <button className="btn-primary" onClick={goNext}>Next sentence<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
            : <button className="btn-primary" disabled={!text.trim()} onClick={doCheck}>Check</button>}
        </div>
      </div>

      <Sheet open={sheet === 'result'} onClose={() => setSheet(null)} label="Result">
        {result && !result.error && (
          <div>
            <div className="flex items-start gap-4">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 ${result.pass ? 'border-accent text-accent' : 'border-neg text-neg'}`}>
                {result.pass ? <Check className="h-6 w-6" strokeWidth={1.5} /> : <X className="h-6 w-6" strokeWidth={1.5} />}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[20px] font-medium leading-7">{result.pass ? 'Correct' : 'Not quite'}</h2>
                <p className="mt-1 text-[14px] leading-5 text-t2">{result.pass ? 'Your formula says exactly what the sentence says' : 'Here is a situation where your formula and the sentence come apart'}</p>
              </div>
              {reward && <span className="shrink-0 pt-1 text-[15px] font-medium text-accent">+<Ticker value={reward.xp} /> XP</span>}
            </div>

            {result.pass ? (
              <div className="mt-5 space-y-2 border-y border-line py-3">
                {live?.text === answer ? <p className="text-[14px] text-t2">Same as the answer key</p> : <div><div className="meta">Answer key, written another way</div><Formula s={answer} className="mt-1 block text-[17px]" /></div>}
                {item.tip && <p className="text-[14px] leading-[22px] text-t2">{item.tip}</p>}
              </div>
            ) : (
              <>
                <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-y border-line py-3">
                  {describe(result.M).map(([k, v]) => (
                    <React.Fragment key={k}>
                      <dt className={k === 'Objects' ? 'meta pt-1' : ''}>{k === 'Objects' ? k : <Formula s={k} className="text-[16px]" />}</dt>
                      <dd className="font-logic text-[16px] text-t1">{v}</dd>
                    </React.Fragment>
                  ))}
                </dl>
                <p className="mt-3 text-[15px] leading-[22px]">
                  The sentence is <span className={result.want ? 'text-pos' : 'text-neg'}>{result.want ? 'true' : 'false'}</span> here, but your formula is <span className={result.got ? 'text-pos' : 'text-neg'}>{result.got ? 'true' : 'false'}</span>.
                </p>
                {result.why && <p className="mt-1 text-[13px] leading-5 text-t2">Your formula: {result.why}</p>}
              </>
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
            {reward?.replay && <p className="meta mt-3">Done before, so this one earns 3 XP</p>}

            <div className="mt-6 grid gap-2">
              {result.pass
                ? <button className="btn-primary" onClick={goNext}>Next sentence<ArrowRight className="h-[18px] w-[18px]" strokeWidth={1.5} /></button>
                : <>
                    <button className="btn-primary" onClick={() => setSheet(null)}>Try again</button>
                    <button className="btn-secondary" onClick={() => { reveal(); setSheet(null); }}>Show the answer · no XP</button>
                  </>}
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={sheet === 'hint'} onClose={() => setSheet(null)} label="Hint">
        <h2 className="text-[20px] font-medium">Hint</h2>
        {hints ? (
          <div className="mt-3 space-y-2 text-[15px] leading-[22px] text-t2">
            <p>{opening(item.a)}</p>
            {item.tip && <p>{item.tip}</p>}
          </div>
        ) : (
          <>
            <p className="mt-1 text-[14px] text-t2">Shows how the answer starts{item.tip ? ' and the usual trap' : ''}. Halves the XP for this sentence.</p>
            <button className="btn-secondary mt-4" onClick={() => { setHints(1); sfx('tap', P.sound); }}>Show hint · −50% XP</button>
          </>
        )}
        {!done && <button className="btn-secondary mt-2" onClick={() => { reveal(); setSheet(null); }}>Show the answer · no XP</button>}
        <button className="btn-primary mt-2" onClick={() => setSheet(null)}>Back</button>
      </Sheet>
    </div>
  );
}
