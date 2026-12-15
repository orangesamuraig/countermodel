import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Star, Sparkles, Minimize2, Target, Flame, GraduationCap, Dumbbell, CalendarCheck, Infinity as Inf, Zap, Award, Trophy, Circle } from 'lucide-react';

const ICONS = { Star, Sparkles, Minimize2, Target, Flame, GraduationCap, Dumbbell, CalendarCheck, Infinity: Inf, Zap, Award, Trophy };
export function Icon({ name, ...p }) { const C = ICONS[name] || Circle; return <C {...p} />; }

/* The mark: "does not entail" (⊭) */
export function Logo({ className = 'h-8 w-8' }) {
  const id = React.useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs><linearGradient id={`lg${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7b6cff" /><stop offset="1" stopColor="#3f2fb0" /></linearGradient></defs>
      <rect width="40" height="40" rx="10" fill={`url(#lg${id})`} />
      <g fill="#fff"><rect x="12" y="10.5" width="3.4" height="19" rx="1.7" /><rect x="12" y="15.6" width="17" height="3.4" rx="1.7" /><rect x="12" y="22" width="17" height="3.4" rx="1.7" /></g>
      <path d="M26.4 9.6 16 31.2" stroke="#86efc0" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

/* Syntax-coloured formula */
const VARS = new Set(['x', 'y', 'z', 'w', 'u', 'v']);
export function Formula({ s, className = '' }) {
  const parts = s.match(/[A-Za-z][A-Za-z0-9_]*|\s+|./g) || [];
  return (
    <span className={`font-mono ${className}`}>
      {parts.map((t, i) => {
        let c = '';
        if (t === '∀' || t === '∃') c = 'text-iris-500 dark:text-iris-300 font-bold';
        else if ('¬∧∨→↔'.includes(t)) c = 'text-slate-400 dark:text-slate-500 font-medium';
        else if (t === '∴') c = 'text-mint-600 dark:text-mint-400 font-bold';
        else if ('(),'.includes(t)) c = 'text-slate-400 dark:text-slate-500';
        else if (/^[A-Z]/.test(t)) c = 'font-bold text-slate-900 dark:text-white';
        else if (VARS.has(t)) c = 'italic text-iris-600 dark:text-iris-200';
        else if (/^[a-z]/.test(t)) c = 'font-semibold text-mint-600 dark:text-mint-300';
        return <span key={i} className={c}>{t}</span>;
      })}
    </span>
  );
}

export function Dots({ d, className = '' }) {
  return (
    <span className={`inline-flex gap-[3px] ${className}`} aria-label={`Difficulty ${d} of 3`}>
      {[1, 2, 3].map((i) => <i key={i} className={`h-1.5 w-1.5 rounded-full ${i <= d ? 'bg-iris-500 dark:bg-iris-300' : 'bg-slate-900/10 dark:bg-white/15'}`} />)}
    </span>
  );
}

export function Sheet({ open, onClose, children, label }) {
  return (
    <AnimatePresence>
      {open && <motion.div key="scrim" className="fixed inset-0 z-40 bg-black/50" onClick={onClose}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} />}
      {open && (
        <motion.div key="panel" role="dialog" aria-label={label}
          className="pb-safe glass glass-blur fixed inset-x-0 bottom-0 z-50 max-h-[90vh] overflow-y-auto rounded-t-[32px]"
          initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 380 }}>
          <div className="mx-auto max-w-md px-5 pb-6 pt-3">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-white/20" />
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Segmented({ options, value, onChange, className = '' }) {
  const id = React.useId();
  return (
    <div className={`grid gap-1 rounded-full bg-slate-900/[0.06] p-1 dark:bg-white/[0.07] ${className}`} style={{ gridTemplateColumns: `repeat(${options.length},minmax(0,1fr))` }}>
      {options.map(([v, label]) => (
        <button key={v} onClick={() => onChange(v)} aria-pressed={value === v}
          className={`liquid relative h-9 rounded-full text-[13px] font-semibold ${value === v ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
          {value === v && <motion.span layoutId={`seg${id}`} className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,.12)] dark:bg-white/20" transition={{ type: 'spring', damping: 30, stiffness: 400 }} />}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  );
}

export function Toggle({ on, onChange, label }) {
  return (
    <button onClick={() => onChange(!on)} aria-pressed={on} aria-label={label}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? 'bg-iris-500' : 'bg-slate-300 dark:bg-slate-700'}`}>
      <motion.span className="absolute left-0.5 top-0.5 h-6 w-6 rounded-full bg-white shadow" animate={{ x: on ? 20 : 0 }} transition={{ type: 'spring', damping: 26, stiffness: 500 }} />
    </button>
  );
}

export function Ring({ value, size = 64, stroke = 7, color = '#6d5dfc', children }) {
  const r = (size - stroke) / 2, C = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 overflow-visible">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke="currentColor" className="text-slate-900/5 dark:text-white/10" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} stroke={color} strokeLinecap="round" strokeDasharray={C}
          style={{ strokeDashoffset: C * (1 - Math.min(1, value)), transition: 'stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)', filter: `drop-shadow(0 0 6px ${color}88)` }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function Bar({ value, className = 'bg-iris-500', h = 'h-1.5' }) {
  return (
    <div className={`${h} w-full overflow-hidden rounded-full bg-slate-900/5 dark:bg-white/10`}>
      <div className={`h-full rounded-full ${className}`} style={{ width: `${Math.min(100, value * 100)}%`, transition: 'width .6s cubic-bezier(.2,.8,.2,1)' }} />
    </div>
  );
}

export function Toast({ text }) {
  return (
    <AnimatePresence>
      {text && (
        <motion.div key={text} className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)+70px)] z-[60] flex justify-center px-5"
          initial={{ opacity: 0, y: -10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ type: 'spring', damping: 26, stiffness: 400 }}>
          <div className="max-w-sm rounded-2xl bg-slate-900 px-4 py-2.5 text-center text-sm font-medium text-white shadow-lift dark:bg-white dark:text-ink-900">{text}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Aurora() { return <><div className="aurora" aria-hidden="true"><i /><i /><i /></div><div className="grain" aria-hidden="true" /></>; }

/* Counts up to a number whenever it changes */
export function Ticker({ value, className = '', suffix = '' }) {
  const [v, setV] = React.useState(0);
  const from = React.useRef(0);
  React.useEffect(() => {
    const start = from.current, end = Number(value) || 0, t0 = performance.now(), dur = 700;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(end); from.current = end; return undefined; }
    let raf;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3; setV(Math.round(start + (end - start) * e)); if (k < 1) raf = requestAnimationFrame(step); else from.current = end; };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className={`tabular-nums ${className}`}>{v}{suffix}</span>;
}

/* Floating logic symbols for hero areas */
export function FloatSymbols({ syms = '∀∃¬→⊭', className = '' }) {
  return (
    <div className={`pointer-events-none flex gap-2 ${className}`} aria-hidden="true">
      {[...syms].map((c, i) => (
        <span key={i} className="floaty grid h-9 w-9 place-items-center rounded-xl bg-white/90 font-mono text-[15px] font-bold text-iris-600 shadow-lg ring-1 ring-black/5 dark:bg-white/10 dark:text-iris-200 dark:ring-white/15"
          style={{ animationDelay: `${i * 0.35}s`, '--r': `${(i % 2 ? 1 : -1) * (3 + i)}deg` }}>{c}</span>
      ))}
    </div>
  );
}
