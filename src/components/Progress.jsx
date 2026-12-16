import React, { useState } from 'react';
import { Volume2, Vibrate, Moon, Target, Trash2 } from 'lucide-react';
import { Bar, Icon, Segmented, Toggle, Ticker, Sheet, CardHead } from './ui.jsx';
import { ALL, TRICKS } from '../lib/problems.js';
import { BADGES, level, curStreak, defaults, dayOff, ymd } from '../lib/store.js';

function Row({ icon: I, label, children, danger, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={`flex min-h-[52px] w-full items-center gap-3 px-5 py-2 text-left ${danger ? 'text-neg' : ''}`}>
      <I className={`h-[18px] w-[18px] shrink-0 ${danger ? '' : 'text-t3'}`} strokeWidth={1.5} />
      <span className="flex-1 text-[15px]">{label}</span>
      {children}
    </Tag>
  );
}

export default function Progress({ P, setP, toast }) {
  const [confirm, setConfirm] = useState(false);
  const l = level(P.xp), st = curStreak(P), solved = ALL.filter((p) => P.solved[p.id]).length;
  const week = Array.from({ length: 7 }, (_, i) => { const d = dayOff(i - 6); return { l: 'SMTWTFS'[d.getDay()], v: P.hist[ymd(d)] || 0, now: i === 6 }; });
  const maxW = Math.max(P.goal * 1.25, ...week.map((w) => w.v));
  const weekTotal = week.reduce((s, w) => s + w.v, 0);

  return (
    <div className="page pb-32 pt-8 md:pt-10">
      <h1 className="page-head title pb-2">Progress</h1>

      <section className="card p-5">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="label">Level {l.L}</p>
            <h2 className="mt-1 font-logic text-[26px] leading-none">{l.rank}</h2>
          </div>
          <div className="text-right"><Ticker value={P.xp} className="text-[28px] font-medium leading-none" /><div className="meta mt-1">total XP</div></div>
        </div>
        <Bar value={l.into / l.need} className="mt-4 bg-accent" />
        <p className="meta mt-2">{l.need - l.into} XP to level {l.L + 1}</p>
      </section>

      <section className="card grid grid-cols-3 divide-x divide-line">
        {[[solved, `of ${ALL.length}`, 'Set problems solved'], [st, st === 1 ? 'day' : 'days', 'Current streak'], [P.best, '', 'Best first-try run']].map(([v, s, lab]) => (
          <div key={lab} className="p-4">
            <div className="flex items-baseline gap-1"><Ticker value={v} className="text-[24px] font-medium leading-none" />{s && <span className="meta">{s}</span>}</div>
            <div className="meta mt-2">{lab}</div>
          </div>
        ))}
      </section>

      <section className="card p-5">
        <CardHead title="This week" aside={`${weekTotal} XP · goal ${P.goal} a day`} />
        <div className="relative mt-2 h-32">
          <div className="absolute inset-x-0 border-t border-dashed border-t1/20" style={{ bottom: `${(P.goal / maxW) * 100}%` }} />
          <div className="absolute inset-0 flex items-end gap-3">
            {week.map((d, i) => (
              <div key={i} className="flex h-full flex-1 items-end">
                <div className={`w-full rounded-t-[4px] ${d.now ? 'bg-accent' : d.v ? 'bg-t1/25' : 'bg-t1/10'}`} style={{ height: `${Math.max(3, (d.v / maxW) * 100)}%`, transition: 'height 500ms cubic-bezier(0.22,1,0.36,1)' }} />
              </div>
            ))}
          </div>
        </div>
        <div className="mt-2 flex gap-3">{week.map((d, i) => <span key={i} className={`meta flex-1 text-center ${d.now ? 'text-t1' : ''}`}>{d.l}</span>)}</div>
      </section>

      <section className="card p-5">
        <CardHead title="Set problems by trick" />
        <ul className="space-y-3">
          {Object.entries(TRICKS).map(([k, t]) => {
            const all = ALL.filter((p) => p.t === k), n = all.filter((p) => P.solved[p.id]).length;
            return (
              <li key={k}>
                <div className="mb-1.5 flex justify-between text-[14px]"><span>{t.name}</span><span className="tabular-nums text-t3">{n} of {all.length}</span></div>
                <Bar value={n / all.length} className="bg-t2" />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card p-5">
        <CardHead title="Badges" aside={`${Object.keys(P.ach).length} of ${BADGES.length}`} />
        <ul className="grid grid-cols-2 gap-2">
          {BADGES.map(([k, name, desc, icon]) => {
            const got = !!P.ach[k];
            return (
              <li key={k} className={`flex gap-3 rounded-xl border border-line p-3 ${got ? 'bg-raised' : ''}`}>
                <Icon name={icon} className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${got ? 'text-t1' : 'text-t3/60'}`} />
                <div className="min-w-0">
                  <div className={`text-[13px] font-medium leading-4 ${got ? '' : 'text-t3'}`}>{name}</div>
                  <div className="meta mt-1">{desc}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card divide-y divide-line">
        <Row icon={Moon} label="Theme"><Segmented className="w-44" options={[['dark', 'Dark'], ['light', 'Light'], ['system', 'Auto']]} value={P.theme} onChange={(v) => setP({ ...P, theme: v })} /></Row>
        <Row icon={Target} label="Daily goal"><Segmented className="w-44" options={[[20, '20'], [40, '40'], [80, '80']]} value={P.goal} onChange={(v) => setP({ ...P, goal: v })} /></Row>
        <Row icon={Volume2} label="Sound"><Toggle on={P.sound} onChange={(v) => setP({ ...P, sound: v })} label="Sound" /></Row>
        <Row icon={Vibrate} label={<>Haptics <span className="meta">Android only</span></>}><Toggle on={P.haptics} onChange={(v) => setP({ ...P, haptics: v })} label="Haptics" /></Row>
        <Row icon={Trash2} label="Reset progress" danger onClick={() => setConfirm(true)} />
      </section>

      <Sheet open={confirm} onClose={() => setConfirm(false)} label="Reset progress">
        <h2 className="text-[20px] font-medium">Reset all progress?</h2>
        <p className="mt-2 text-[15px] leading-[22px] text-t2">This clears your XP, streak, badges, solved problems and saved boards on this device. It can't be undone.</p>
        <div className="mt-6 grid gap-2">
          <button className="btn-danger" onClick={() => { setP({ ...defaults(), theme: P.theme, sound: P.sound, haptics: P.haptics }); setConfirm(false); toast('Progress reset'); }}>Reset everything</button>
          <button className="btn-secondary" onClick={() => setConfirm(false)}>Cancel</button>
        </div>
      </Sheet>
    </div>
  );
}
