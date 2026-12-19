import { ChildDailyTasks, ParentDailyTasks } from './DailyTasks'
import { useEffect, useState } from 'react'
import { allowsEntertainment, earnedToday, rollWallet, type DailySchedule, type ScreenTimePolicy } from '../lib/screenTime'
import { store, useProgress } from '../lib/store'
import type { ChildProfile } from '../types'

const weekdays = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
const fields = [
  ['practice', 'Latihan lulus'], ['practicePerfect', 'Latihan 100%'],
  ['test', 'Ujian lulus'], ['testPerfect', 'Ujian 100%'],
  ['dailyReward', 'Had ganjaran harian'], ['dailyUsage', 'Had penggunaan harian'],
] as const

function useCurrentTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const timer = window.setInterval(tick, 15_000)
    document.addEventListener('visibilitychange', tick)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', tick) }
  }, [])
  return now
}

function formatTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
}

export function ScreenTimeSummary() {
  const p = useProgress()
  const now = useCurrentTime()
  if (!p.activeId) return null
  const wallet = rollWallet(p.screenTime?.[p.activeId], now)
  return (
    <>
    <section className="card screen-time-card" aria-label="Wallet Masa">
      <strong>⏳ Baki masa {formatTime(wallet.balance)}</strong>
      <p>Ganjaran hari ini {formatTime(earnedToday(wallet))}</p>
      <p className="muted">Jadual hiburan {allowsEntertainment(wallet.policy, now) ? 'dibuka' : 'ditutup'} · Telefon belum disambungkan</p>
    </section>
    <ChildDailyTasks key={p.activeId} profileId={p.activeId} wallet={wallet} now={now} />
    </>
  )
}

export function ParentScreenTimePanel() {
  const p = useProgress()
  const [selected, setSelected] = useState(p.activeId)
  const profile = p.profiles.find(child => child.id === selected) ?? p.profiles[0]
  if (!profile) return null
  return (
    <section className="card screen-time-card">
      <h3>Wallet Masa & Jadual</h3>
      <label>Profil anak
        <select value={profile.id} onChange={e => setSelected(e.target.value)}>
          {p.profiles.map(child => <option key={child.id} value={child.id}>{child.name}</option>)}
        </select>
      </label>
      <WalletEditor key={profile.id} profile={profile} />
    </section>
  )
}

function WalletEditor({ profile }: { profile: ChildProfile }) {
  const p = useProgress()
  const now = useCurrentTime()
  const wallet = rollWallet(p.screenTime?.[profile.id], now)
  const [policy, setPolicy] = useState(wallet.policy)
  const [day, setDay] = useState(now.getDay())
  const [minutes, setMinutes] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')

  function setRange(key: keyof DailySchedule, range: DailySchedule[typeof key]) {
    const days = policy.days.map((entry, index) => index === day ? { ...entry, [key]: range } : entry)
    setPolicy({ ...policy, days })
  }
  function savePolicy() {
    setMessage(store.saveScreenTimePolicy(profile.id, policy) ? 'Tetapan disimpan.'
      : 'Tetapan gagal disimpan. Semak nilai, waktu dan sesi PIN.')
  }
  function adjust() {
    const ok = store.adjustScreenTime(profile.id, Number(minutes), reason)
    setMessage(ok ? 'Pelarasan disimpan.' : 'Pelarasan tidak disimpan. Semak minit, sebab dan sesi PIN.')
    if (ok) { setMinutes(''); setReason('') }
  }
  return <>
    <p><strong>Baki {formatTime(wallet.balance)}</strong> · Ganjaran hari ini {formatTime(earnedToday(wallet))}</p>
    <p className="muted">Tetapan ini disimpan pada peranti. Penggunaan telefon belum dipantau.</p>
    <details>
      <summary>Ganjaran, had dan jadual</summary>
      <div className="screen-time-fields">
        {fields.map(([field, title]) => <label key={field}>{title} (minit)
          <input type="number" min="0" max="1440" value={Number.isNaN(policy[field]) ? '' : policy[field]}
            onChange={e => setPolicy({ ...policy, [field]: e.target.valueAsNumber } satisfies ScreenTimePolicy)} />
        </label>)}
      </div>
      <label><input type="checkbox" checked={policy.carry} onChange={e => setPolicy({ ...policy, carry: e.target.checked })} /> Bawa baki ke esok</label>
      <label><input type="checkbox" checked={policy.sessionLimit} onChange={e => setPolicy({ ...policy, sessionLimit: e.target.checked })} /> Had 30 minit setiap sesi</label>
      <label>Hari
        <select value={day} onChange={e => setDay(Number(e.target.value))}>
          {weekdays.map((name, index) => <option value={index} key={name}>{name}</option>)}
        </select>
      </label>
      {(['allowed', 'bedtime'] as const).map(key => {
        const range = policy.days[day][key]
        const title = key === 'allowed' ? 'Waktu hiburan' : 'Waktu tidur'
        return <fieldset key={key}>
          <legend>{title}</legend>
          <label><input type="checkbox" checked={range !== null} onChange={e =>
            setRange(key, e.target.checked ? (key === 'allowed' ? { start: '17:00', end: '19:00' } : { start: '22:00', end: '06:00' }) : null)} /> Tetapkan waktu</label>
          {range && <div className="screen-time-fields">
            <label>Mula <input type="time" value={range.start} onChange={e => setRange(key, { ...range, start: e.target.value })} /></label>
            <label>Tamat <input type="time" value={range.end} onChange={e => setRange(key, { ...range, end: e.target.value })} /></label>
          </div>}
        </fieldset>
      })}
      <button className="btn btn-primary" onClick={savePolicy}>Simpan tetapan masa</button>
    </details>
    <details>
      <summary>Laraskan baki</summary>
      <label>Minit (negatif untuk tolak)
        <input type="number" min="-1440" max="1440" value={minutes} onChange={e => setMinutes(e.target.value)} />
      </label>
      <label>Sebab <input type="text" maxLength={120} value={reason} onChange={e => setReason(e.target.value)} /></label>
      <button className="btn" onClick={adjust}>Simpan pelarasan</button>
    </details>
    <ParentDailyTasks profileId={profile.id} wallet={wallet} now={now} />
    {message && <p role="status">{message}</p>}
    <details>
      <summary>Sejarah ({wallet.history.length})</summary>
      {wallet.history.length === 0 ? <p>Belum ada transaksi.</p> : <ul>
        {wallet.history.slice().reverse().map(entry => <li key={entry.id}>
          {entry.day} · {entry.label} · {entry.seconds > 0 ? '+' : '−'}{formatTime(Math.abs(entry.seconds))}
        </li>)}
      </ul>}
    </details>
  </>
}
