import React, { useEffect, useRef, useState } from 'react';
import { House, Layers, PenLine, BookOpen, BarChart3 } from 'lucide-react';
import Home from './components/Home.jsx';
import Sets from './components/Sets.jsx';
import Learn from './components/Learn.jsx';
import Progress from './components/Progress.jsx';
import Solve from './components/Solve.jsx';
import Symbolize from './components/Symbolize.jsx';
import SymSolve from './components/SymSolve.jsx';
import { Mark, Toast } from './components/ui.jsx';
import { loadProfile, saveProfile, curStreak, level } from './lib/store.js';
import { sfx } from './lib/sound.js';

function useTheme(theme) {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#141415' : '#fafafa'));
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
        <h1 className="title">Something went wrong</h1>
        <p className="mt-2 text-[15px] text-t2">Your progress is saved</p>
        <button className="btn-primary mt-8 max-w-[14rem]" onClick={() => { this.setState({ err: null }); this.props.onReset(); }}>Back to home</button>
      </div>
    );
  }
}

const TABS = [['home', 'Today', House], ['sets', 'Sets', Layers], ['symbolize', 'Symbolize', PenLine], ['learn', 'Learn', BookOpen], ['progress', 'Progress', BarChart3]];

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
  const go = (id) => { sfx('tap', P.sound); setTab(id); window.scrollTo({ top: 0 }); };
  const st = curStreak(P), l = level(P.xp);

  return (
    <>
      {session ? (
        <div key={'s' + session.key} className="rise">
          <Guard onReset={exit}>{session.mode === 'sym' ? <SymSolve opts={session} P={P} setP={setP} exit={exit} toast={toast} /> : <Solve opts={session} P={P} setP={setP} exit={exit} toast={toast} />}</Guard>
        </div>
      ) : (
        <div className="min-h-[100dvh] md:grid md:grid-cols-[240px_minmax(0,1fr)]">
          {/* sidebar on tablets and computers */}
          <aside className="sticky top-0 hidden h-[100dvh] flex-col border-r border-line bg-deep px-4 pb-6 pt-6 md:flex">
            <div className="flex items-center gap-2 px-2"><Mark className="h-5 w-5" /><span className="text-[16px] font-semibold">Countermodel</span></div>
            <nav className="mt-8 space-y-1">
              {TABS.map(([id, label, I]) => (
                <button key={id} onClick={() => go(id)} aria-current={tab === id}
                  className={`press flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-[14px] transition-colors duration-150 ease-out ${tab === id ? 'bg-raised font-medium text-t1' : 'text-t2 hover:bg-raised/60'}`}>
                  <I className="h-[18px] w-[18px]" strokeWidth={1.5} />{label}
                </button>
              ))}
            </nav>
            <div className="meta mt-auto space-y-1 px-2 text-[13px]">
              <p>{st > 0 ? `${st}-day streak` : 'No streak yet'}</p>
              <p>Level {l.L} · {P.xp} XP</p>
            </div>
          </aside>

          <div className="min-w-0">
            <header className="pt-safe sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md md:hidden">
              <div className="mx-auto flex h-14 max-w-md items-center justify-between px-5">
                <div className="flex items-center gap-2">
                  <Mark className="h-5 w-5" />
                  <span className="text-[16px] font-semibold">Countermodel</span>
                </div>
                <span className="meta text-[13px]">
                  {st > 0 && <>{st}-day streak · </>}Level {l.L} · {P.xp} XP
                </span>
              </div>
            </header>

            <main key={tab} className="rise mx-auto max-w-md px-5 md:max-w-4xl md:px-8 xl:max-w-5xl">
              {tab === 'home' && <Home P={P} setP={setP} start={start} />}
              {tab === 'sets' && <Sets P={P} start={start} />}
              {tab === 'symbolize' && <Symbolize P={P} start={start} />}
              {tab === 'learn' && <Learn />}
              {tab === 'progress' && <Progress P={P} setP={setP} toast={toast} />}
            </main>
          </div>

          <nav className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-deep/95 backdrop-blur-md md:hidden">
            <div className="mx-auto grid h-16 max-w-md grid-cols-5 px-1">
              {TABS.map(([id, label, I]) => (
                <button key={id} onClick={() => go(id)} aria-current={tab === id}
                  className={`flex flex-col items-center justify-center gap-1 text-[11px] transition-colors duration-150 ease-out ${tab === id ? 'font-medium text-t1' : 'text-t3'}`}>
                  <I className="h-5 w-5" strokeWidth={1.5} />{label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      )}
      <Toast text={toastText} />
    </>
  );
}
