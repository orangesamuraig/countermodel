import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Vibrate, Moon, Target, Trash2 } from 'lucide-react';
import { Bar, Icon, Segmented, Toggle, Ticker, Sheet } from './ui.jsx';
import { ALL, TRICKS } from '../lib/problems.js';
import { BADGES, level, curStreak, defaults, dayOff, ymd } from '../lib/store.js';

export default function Progress({ P, setP, toast }) {
  const [confirm, setConfirm] = useState(false);
  const l = level(P.xp), st = curStreak(P), solved = ALL.filter((p) => P.solved[p.id]).length;
  const week = Array.from({ length: 7 }, (_, i) => { const d = dayOff(i - 6); return { l: 'SMTWTFS'[d.getDay()], v: P.hist[ymd(d)] || 0 }; });
  const maxW = Math.max(P.goal, ...week.map((w) => w.v));

  return (
    <div className="space-y-4 pb-32 pt-3">
      <h1 className="rise text-[34px] font-extrabold leading-[1.05] tracking-tight">Progress</h1>

      <section className="rise relative overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-900 to-ink-700 p-5 text-white shadow-lift dark:from-white/10 dark:to-white/[0.03] dark:ring-1 dark:ring-white/10">
        <div className="paper absolute inset-0 opacity-30" />
        <div className="relative flex items-end justify-between">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wider text-iris-200">Level {l.L}</p>
            <h2 className="mt-1 text-[28px] font-extrabold tracking-tight">{l.rank}</h2>
          </div>
          <div className="text-right"><div className="text-[28px] font-extrabold"><Ticker value={P.xp} /></div><div className="text-[12px] text-white/60">total XP</div></div>
        </div>
        <div className="relative mt-4"><Bar value={l.into / l.need} h="h-2" className="bg-gradient-to-r from-iris-400 to-mint-400" /></div>
        <p className="relative mt-1.5 text-[12px] text-white/60">{l.need - l.into} XP to level {l.L + 1}</p>
      </section>

      <div className="rise grid grid-cols-3 gap-3">
        {[[solved, `/${ALL.length}`, 'Solved'], [st, '', 'Day streak'], [P.best, '', 'Best first-try run']].map(([v, s, lab]) => (
          <div key={lab} className="card p-3 text-center"><div className="text-[22px] font-bold"><Ticker value={v} /><span className="text-[13px] text-slate-400">{s}</span></div><div className="label">{lab}</div></div>
        ))}
      </div>

      <section className="rise card p-4">
        <h2 className="text-[15px] font-semibold">This week</h2>
        <div className="mt-3 flex h-28 items-end gap-2">
          {week.map((d, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <motion.div initial={{ height: 0 }} animate={{ height: `${Math.max(4, (d.v / maxW) * 88)}px` }} transition={{ type: 'spring', damping: 20, delay: i * 0.05 }}
                className={`w-full rounded-lg ${d.v >= P.goal ? 'bg-mint-500 shadow-[0_0_12px_rgba(34,201,131,.6)]' : d.v ? 'bg-iris-500' : 'bg-slate-900/10 dark:bg-white/10'}`} />
              <span className="text-[10px] font-medium text-slate-400">{d.l}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rise card p-4">
        <h2 className="text-[15px] font-semibold">Mastery by trick</h2>
        <div className="mt-3 space-y-3">
          {Object.entries(TRICKS).map(([k, t]) => {
            const all = ALL.filter((p) => p.t === k), n = all.filter((p) => P.solved[p.id]).length;
            return (
              <div key={k}>
                <div className="mb-1 flex justify-between text-[13px]"><span className="font-medium">{t.name}</span><span className="tabular-nums text-slate-500">{n}/{all.length}</span></div>
                <Bar value={n / all.length} className={n === all.length ? 'bg-mint-500' : 'bg-iris-500'} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="rise card p-4">
        <h2 className="text-[15px] font-semibold">Badges <span className="text-slate-400">· {Object.keys(P.ach).length}/{BADGES.length}</span></h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {BADGES.map(([k, name, desc, icon]) => {
            const got = !!P.ach[k];
            return (
              <div key={k} className={`rounded-2xl p-2.5 text-center ${got ? 'bg-amber-400/10 ring-1 ring-amber-400/40' : 'bg-slate-900/[0.03] dark:bg-white/[0.04]'}`} title={desc}>
                <span className={`mx-auto grid h-10 w-10 place-items-center rounded-xl ${got ? 'bg-amber-400 text-amber-950 shadow-[0_0_16px_rgba(251,191,36,.6)]' : 'bg-slate-900/5 text-slate-400 dark:bg-white/5'}`}><Icon name={icon} className="h-5 w-5" /></span>
                <div className={`mt-1.5 text-[11px] font-semibold leading-tight ${got ? '' : 'text-slate-400'}`}>{name}</div>
                <div className="mt-0.5 text-[10px] leading-tight text-slate-500">{desc}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rise card divide-y divide-slate-900/5 p-1 dark:divide-white/5">
        <div className="flex items-center gap-3 p-3"><Moon className="h-5 w-5 text-iris-500" /><span className="flex-1 text-[15px] font-medium">Theme</span>
          <Segmented className="w-48" options={[['dark', 'Dark'], ['light', 'Light'], ['system', 'Auto']]} value={P.theme} onChange={(v) => setP({ ...P, theme: v })} /></div>
        <div className="flex items-center gap-3 p-3"><Target className="h-5 w-5 text-iris-500" /><span className="flex-1 text-[15px] font-medium">Daily goal</span>
          <Segmented className="w-48" options={[[20, '20'], [40, '40'], [80, '80']]} value={P.goal} onChange={(v) => setP({ ...P, goal: v })} /></div>
        <div className="flex items-center gap-3 p-3"><Volume2 className="h-5 w-5 text-iris-500" /><span className="flex-1 text-[15px] font-medium">Sound</span><Toggle on={P.sound} onChange={(v) => setP({ ...P, sound: v })} label="Sound" /></div>
        <div className="flex items-center gap-3 p-3"><Vibrate className="h-5 w-5 text-iris-500" /><span className="flex-1 text-[15px] font-medium">Haptics <span className="text-[12px] text-slate-400">(Android)</span></span><Toggle on={P.haptics} onChange={(v) => setP({ ...P, haptics: v })} label="Haptics" /></div>
        <button className="flex w-full items-center gap-3 p-3 text-left text-rose-500" onClick={() => setConfirm(true)}><Trash2 className="h-5 w-5" /><span className="text-[15px] font-medium">Reset progress</span></button>
      </section>

      <Sheet open={confirm} onClose={() => setConfirm(false)} label="Reset progress">
        <h2 className="text-[22px] font-bold">Reset all progress?</h2>
        <p className="mt-1 text-[15px] text-slate-500 dark:text-slate-400">This clears your XP, streak, badges, solved problems and saved boards on this device. It can't be undone.</p>
        <div className="mt-5 grid gap-2">
          <button className="btn bg-rose-500 text-white" onClick={() => { setP({ ...defaults(), theme: P.theme, sound: P.sound, haptics: P.haptics }); setConfirm(false); toast('Progress reset'); }}>Reset everything</button>
          <button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
        </div>
      </Sheet>
    </div>
  );
}
