import { useState, type FormEvent } from 'react'
import { taskStatus, type DailyTask, type ScreenTime, type TaskMethod } from '../lib/screenTime'
import { store } from '../lib/store'

const weekdays = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
const statusLabels = {
  open: 'Sedia', pending: 'Menunggu semakan', done: 'Selesai',
  early: 'Belum bermula', late: 'Masa tamat', inactive: 'Tidak aktif',
}
const methods: Record<TaskMethod, string> = {
  tick: 'Tick sendiri', pin: 'Parent PIN', signature: 'Sign Papa / Mama',
}
const initialTask: Omit<DailyTask, 'id'> = {
  name: '', start: '06:00', deadline: '21:00', days: [0, 1, 2, 3, 4, 5, 6], minutes: 5, gold: 0, method: 'tick',
}
type Props = { profileId: string; wallet: ScreenTime; now: Date }

export function ChildDailyTasks({ profileId, wallet, now }: Props) {
  const [message, setMessage] = useState('')
  const today = wallet.tasks?.filter(task => !task.archived && task.days.includes(now.getDay())) ?? []
  if (!today.length) return null
  return <section className="card screen-time-card">
    <h3>Tugasan hari ini</h3>
    <ul>
      {today.map(task => {
        const status = taskStatus(wallet, task, now)
        return <li key={task.id} style={{ marginBlock: 10 }}>
          <strong>{task.name}</strong>
          <p className="muted">{task.start}–{task.deadline} · {statusLabels[status]}</p>
          {status === 'open' && <button className="btn" onClick={() => setMessage(
            store.submitDailyTask(profileId, task.id)
              ? task.method === 'tick' ? 'Tugasan selesai.' : 'Dihantar untuk semakan ibu bapa.'
              : 'Tugasan tidak dapat disimpan. Semak waktu atau muat semula aplikasi.'
          )}>{task.method === 'tick' ? 'Tanda selesai' : 'Hantar untuk semakan'}</button>}
        </li>
      })}
    </ul>
    {message && <p role="status">{message}</p>}
  </section>
}

export function ParentDailyTasks({ profileId, wallet, now }: Props) {
  const [draft, setDraft] = useState(initialTask)
  const [message, setMessage] = useState('')
  const tasks = wallet.tasks?.filter(task => !task.archived) ?? []
  const entries = wallet.taskEntries ?? []

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const ok = store.addDailyTask(profileId, draft)
    setMessage(ok ? 'Tugasan ditambah.' : 'Tugasan gagal disimpan. Semak waktu, hari dan sesi PIN.')
    if (ok) setDraft(initialTask)
  }

  function approve(id: string, signer?: 'Papa' | 'Mama') {
    setMessage(store.approveDailyTask(profileId, id, signer)
      ? 'Tugasan disahkan dan ganjaran direkodkan.' : 'Pengesahan gagal. Semak sesi PIN dan muat semula jika perlu.')
  }

  return <details>
    <summary>Tugasan harian ({tasks.length})</summary>
    <form onSubmit={addTask}>
      <label>Nama tugasan <input required maxLength={80} value={draft.name}
        onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
      <div className="screen-time-fields">
        <label>Masa mula <input required type="time" value={draft.start}
          onChange={e => setDraft({ ...draft, start: e.target.value })} /></label>
        <label>Deadline <input required type="time" value={draft.deadline}
          onChange={e => setDraft({ ...draft, deadline: e.target.value })} /></label>
        <label>Ganjaran minit <input required type="number" min="0" max="1440" value={draft.minutes}
          onChange={e => setDraft({ ...draft, minutes: e.target.valueAsNumber || 0 })} /></label>
        <label>Ganjaran gold <input required type="number" min="0" max="1000" value={draft.gold}
          onChange={e => setDraft({ ...draft, gold: e.target.valueAsNumber || 0 })} /></label>
      </div>
      <fieldset>
        <legend>Hari aktif</legend>
        <div className="screen-time-fields">
          {weekdays.map((name, day) => <label key={day}><input type="checkbox"
            checked={draft.days.includes(day)} onChange={e => setDraft({ ...draft,
              days: e.target.checked ? [...draft.days, day] : draft.days.filter(item => item !== day) })} /> {name}</label>)}
        </div>
      </fieldset>
      <label>Kaedah pengesahan
        <select value={draft.method} onChange={e => setDraft({ ...draft, method: e.target.value as TaskMethod })}>
          {Object.entries(methods).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <button type="submit" className="btn btn-primary">Tambah tugasan</button>
    </form>
    {tasks.length > 0 && <ul>{tasks.map(task => <li key={task.id} style={{ marginBlock: 10 }}>
      <strong>{task.name}</strong>
      <p className="muted">{task.days.slice().sort().map(day => weekdays[day]).join(', ')} · {task.start}–{task.deadline}</p>
      <p>{methods[task.method]} · {statusLabels[taskStatus(wallet, task, now)]}</p>
      <button className="btn" onClick={() => setMessage(store.archiveDailyTask(profileId, task.id)
        ? 'Tugasan diarkibkan. Rekod lama dikekalkan.' : 'Tugasan tidak dapat diarkibkan. Semak sesi PIN.')}>Arkibkan</button>
    </li>)}</ul>}
    {entries.length > 0 && <details>
      <summary>Semakan dan rekod tugasan ({entries.length})</summary>
      <ul>{entries.slice().reverse().map(entry => <li key={entry.id} style={{ marginBlock: 10 }}>
        <strong>{entry.task.name}</strong>
        <p>{entry.day} · {entry.approvedAt ? 'Selesai' : 'Menunggu semakan'}{entry.signer ? ' · ' + entry.signer : ''}</p>
        {entry.approvedAt
          ? <p className="muted">{Math.floor((entry.awardedSeconds ?? 0) / 60)} minit · {entry.task.gold} gold</p>
          : entry.task.method === 'signature'
            ? <><button className="btn" onClick={() => approve(entry.id, 'Papa')}>Sign Papa</button>
              <button className="btn" onClick={() => approve(entry.id, 'Mama')}>Sign Mama</button></>
            : <button className="btn btn-primary" onClick={() => approve(entry.id)}>Sahkan tugasan</button>}
      </li>)}</ul>
    </details>}
    {message && <p role="status">{message}</p>}
  </details>
}
