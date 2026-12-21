import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star, Check, Minimize2, Target, Flame, GraduationCap, Dumbbell, CalendarCheck, Infinity as Inf, Zap, Award, Trophy, Circle, Languages, PenLine } from 'lucide-react';

export const EASE = [0.22, 1, 0.36, 1];

const ICONS = { Star, Sparkles: Check, Minimize2, Target, Flame, GraduationCap, Dumbbell, CalendarCheck, Infinity: Inf, Zap, Award, Trophy, Languages, PenLine };
export function Icon({ name, ...p }) { const C = ICONS[name] || Circle; return <C strokeWidth={1.5} {...p} />; }

/* The mark: "does not entail" (⊭), drawn flat in the text color */
export function Mark({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M6 4v16M6 9.5h12M6 14.5h12M15.5 4.5 9 19.5" />
    </svg>
  );
}

/* A formula set like a textbook: serif, italic variables, quiet operators */
const VARS = new Set(['x', 'y', 'z', 'w', 'u', 'v']);
export function Formula({ s, className = '' }) {
  const parts = s.match(/[A-Za-z][A-Za-z0-9_]*|\s+|./g) || [];
  return (
    <span className={`font-logic ${className}`}>
      {parts.map((t, i) => {
        let c = '';
        if ('¬∧∨→↔(),='.includes(t)) c = 'text-t2';
        else if (VARS.has(t)) c = 'italic';
        else if (t === ' ') return <span key={i}> </span>;
        return <span key={i} className={c}>{t}</span>;
      })}
    </span>
  );
}

export function Dots({ d, className = '' }) {
  return (
    <span className={`inline-flex gap-1 ${className}`} aria-label={`Difficulty ${d} of 3`}>
      {[1, 2, 3].map((i) => <i key={i} className={`h-1 w-1 rounded-full ${i <= d ? 'bg-t2' : 'bg-t1/15'}`} />)}
    </span>
  );
}

function useWide() {
  const q = '(min-width: 768px)';
  const [w, setW] = React.useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  React.useEffect(() => { const m = window.matchMedia(q), f = () => setW(m.matches); m.addEventListener?.('change', f); return () => m.removeEventListener?.('change', f); }, []);
  return w;
}

/* bottom sheet on phones, centered dialog on tablets and computers */
export function Sheet({ open, onClose, children, label }) {
  const wide = useWide();
  return (
    <AnimatePresence>
      {open && <motion.div key="scrim" className="fixed inset-0 z-40 bg-black/50" onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }} />}
      {open && (
        <div key="wrap" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 md:inset-0 md:grid md:place-items-center md:p-8">
          <motion.div role="dialog" aria-label={label}
            className="pb-safe pointer-events-auto max-h-[90vh] overflow-y-auto rounded-t-[20px] border-t border-line bg-card md:w-full md:max-w-xl md:rounded-[20px] md:border md:pb-0"
            initial={wide ? { opacity: 0, y: 12 } : { y: '100%' }} animate={wide ? { opacity: 1, y: 0 } : { y: 0 }} exit={wide ? { opacity: 0, y: 8 } : { y: '100%' }} transition={{ duration: wide ? 0.22 : 0.36, ease: EASE }}>
            <div className="mx-auto max-w-md px-5 pb-6 pt-3 md:max-w-none md:px-6 md:pt-6">
              <div className="mx-auto mb-5 h-1 w-9 rounded-full bg-t1/15 md:hidden" />
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Segmented({ options, value, onChange, className = '' }) {
  return (
    <div className={`grid gap-1 rounded-[10px] border border-line bg-raised p-1 ${className}`} style={{ gridTemplateColumns: `repeat(${options.length},minmax(0,1fr))` }}>
      {options.map(([v, label]) => (
        <button key={v} onClick={() => onChange(v)} aria-pressed={value === v}
          className={`press h-8 rounded-md text-[13px] ${value === v ? 'bg-card font-medium text-t1 shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:bg-t1/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : 'text-t2'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ on, onChange, label }) {
  return (
    <button onClick={() => onChange(!on)} aria-pressed={on} aria-label={label}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150 ease-out ${on ? 'bg-accent' : 'bg-t1/15'}`}>
      <span className={`absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-150 ease-out ${on ? 'translate-x-5' : ''}`} />
    </button>
  );
}

export function Bar({ value, className = 'bg-accent', h = 'h-1' }) {
  return (
    <div className={`${h} w-full overflow-hidden rounded-full bg-t1/10`}>
      <div className={`h-full w-full origin-left rounded-full ${className}`} style={{ transform: `scaleX(${Math.min(1, Math.max(0, value))})`, transition: 'transform 500ms cubic-bezier(0.22,1,0.36,1)' }} />
    </div>
  );
}

export function Toast({ text }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div key={text} className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)+64px)] z-[60] flex justify-center px-5"
          initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: EASE }}>
          <div className="max-w-sm rounded-[10px] bg-t1 px-4 py-2 text-center text-[14px] text-card">{text}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* Tweens a number when it changes */
export function Ticker({ value, className = '', suffix = '' }) {
  const [v, setV] = React.useState(Number(value) || 0);
  const from = React.useRef(Number(value) || 0);
  React.useEffect(() => {
    const start = from.current, end = Number(value) || 0, t0 = performance.now(), dur = 500;
    if (start === end || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(end); from.current = end; return undefined; }
    let raf;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3; setV(Math.round(start + (end - start) * e)); if (k < 1) raf = requestAnimationFrame(step); else from.current = end; };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className={`tabular-nums ${className}`}>{v}{suffix}</span>;
}

/* Section heading inside a card */
export function CardHead({ title, aside }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[15px] font-medium">{title}</h2>
      {aside && <span className="meta">{aside}</span>}
    </div>
  );
}
