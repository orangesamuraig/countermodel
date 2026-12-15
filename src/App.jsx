import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Home as HomeIcon, Layers, BookOpen, BarChart3, Flame, Zap } from 'lucide-react';
import Home from './components/Home.jsx';
import Sets from './components/Sets.jsx';
import Learn from './components/Learn.jsx';
import Progress from './components/Progress.jsx';
import Solve from './components/Solve.jsx';
import { Logo, Toast, Aurora, Ticker } from './components/ui.jsx';
import { loadProfile, saveProfile, curStreak, level } from './lib/store.js';
import { sfx } from './lib/sound.js';

function useTheme(theme) {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#0b0b12' : '#f5f4fb'));
    };
    apply(); mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, [theme]);
}

class Guard extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="pt-safe mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-slate-500">Your progress is safe.</p>
        <button className="btn-accent mt-6" onClick={() => { this.setState({ err: null }); this.props.onReset(); }}>Back to home</button>
      </div>
    );
  }
}

const TABS = [['home', 'Play', HomeIcon], ['sets', 'Sets', Layers], ['learn', 'Learn', BookOpen], ['progress', 'Progress', BarChart3]];

export default function App() {
  const [P, setPState] = useState(loadProfile);
  const [tab, setTab] = useState('home');
  const [session, setSession] = useState(null);
  const [toastText, setToastText] = useState('');
  const timer = useRef();
  useTheme(P.theme);
  const setP = (p) => { setPState(p); saveProfile(p); };
  const toast = (t) => { setToastText(t); clearTimeout(timer.current); timer.current = setTimeout(() => setToastText(''), 2600); };
  const start = (opts) => { sfx('tap', P.sound); setSession({ ...opts, key: Date.now() }); window.scrollTo({ top: 0 }); };
  const exit = () => { setSession(null); window.scrollTo({ top: 0 }); };
  const st = curStreak(P), l = level(P.xp);

  return (
    <>
      <Aurora />
      {session ? (
          <motion.div key={'s' + session.key} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
            <Guard onReset={exit}><Solve opts={session} P={P} setP={setP} exit={exit} toast={toast} /></Guard>
          </motion.div>
        ) : (
          <motion.div key="main" className="min-h-[100dvh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <header className="pt-safe sticky top-0 z-20 px-3">
              <div className="glass glass-blur mx-auto mt-2 flex h-14 max-w-md items-center justify-between rounded-full pl-3 pr-2">
                <div className="flex items-center gap-2.5">
                  <motion.div whileTap={{ rotate: -14, scale: 0.88 }}><Logo className="h-8 w-8" /></motion.div>
                  <span className="text-[15px] font-extrabold tracking-tight">Countermodel</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="chip"><Flame className={`h-3.5 w-3.5 ${st ? 'text-amber-500 drop-shadow-[0_0_4px_rgba(245,158,11,.8)]' : 'text-slate-400'}`} />{st}</span>
                  <span className="chip"><Zap className="h-3.5 w-3.5 text-iris-500 dark:text-iris-300" /><Ticker value={P.xp} /></span>
                  <span className="chip bg-iris-500 text-white">Lv {l.L}</span>
                </div>
              </div>
            </header>

            <main className="mx-auto max-w-md px-5">
              <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
                  {tab === 'home' && <Home P={P} setP={setP} start={start} />}
                  {tab === 'sets' && <Sets P={P} start={start} />}
                  {tab === 'learn' && <Learn />}
                  {tab === 'progress' && <Progress P={P} setP={setP} toast={toast} />}
              </motion.div>
            </main>

            <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 px-5">
              <div className="glass glass-blur mx-auto mb-3 grid h-[64px] max-w-sm grid-cols-4 rounded-full p-1.5">
                {TABS.map(([id, label, I]) => (
                  <button key={id} onClick={() => { sfx('tap', P.sound); setTab(id); window.scrollTo({ top: 0 }); }} aria-current={tab === id}
                    className={`liquid relative flex flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors ${tab === id ? 'text-iris-600 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                    {tab === id && <motion.span layoutId="tabpill" className="absolute inset-0 rounded-full bg-iris-500/10 dark:bg-white/15" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                    <I className="relative h-5 w-5" strokeWidth={2.2} /><span className="relative">{label}</span>
                  </button>
                ))}
              </div>
            </nav>
          </motion.div>
        )}
      <Toast text={toastText} />
    </>
  );
}
