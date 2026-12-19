import { approveDailyTask, submitDailyTask, validTask, type DailyTask, adjustTime, rewardAttempt, rollWallet, validPolicy, type ScreenTime, type ScreenTimePolicy } from './screenTime'
import { PASS_MARK } from './session'
import { useSyncExternalStore } from 'react'
import type { ChildProfile, ParentAuth, Progress } from '../types'
import { REWARDS } from '../config'
import { AUTH_POLICY, hashPin, randomSalt } from './auth'

/* kunci storan baharu + fallback kepada kunci lama (KIZZY BOOK) untuk migrasi */
const KEY_V2 = 'kinderdy.kids.v2'
const LEGACY_V2 = 'kizzy.book.v2'
const KEY_V1 = 'kizzy.book.v1'

type Rewards = Pick<Progress, 'score' | 'stars' | 'gold' | 'hearts' | 'topicStats' | 'achievements'>

type State = {
  v: 2
  parent: ParentAuth | null
  profiles: ChildProfile[]
  activeId: string | null
  byProfile: Record<string, Rewards>
  screenTime?: Record<string, ScreenTime>
  lang: 'ms' | 'en'
  audio: { music: boolean; sfx: boolean; voice: boolean }
  ads: { enabled: boolean; parentalLock: boolean }
  updatedAt: string
}

const emptyRewards = (): Rewards => ({
  score: 0,
  stars: 0,
  gold: 0,
  hearts: REWARDS.heartsStart,
  topicStats: {},
  achievements: [],
})

const initialState = (): State => ({
  v: 2,
  parent: null,
  profiles: [],
  activeId: null,
  byProfile: {},
  lang: 'ms',
  audio: { music: true, sfx: true, voice: true },
  ads: { enabled: true, parentalLock: true },
  updatedAt: new Date().toISOString(),
})

const uid = () => `c${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`

let unsaved = false
let readFailed = false
let loadedPrimary: string | null = null
function load(): State {
  try {
    loadedPrimary = localStorage.getItem(KEY_V2)
    const raw2 = loadedPrimary ?? localStorage.getItem(LEGACY_V2)
    if (raw2) {
      const s = JSON.parse(raw2) as State
      return { ...initialState(), ...s }
    }
    const raw1 = localStorage.getItem(KEY_V1)
    if (raw1) {
      const old = JSON.parse(raw1)
      const id = uid()
      const age = typeof old.age === 'number' ? old.age : 7
      return {
        ...initialState(),
        profiles: [{ id, name: 'Anak', age, avatar: '🦊', createdAt: new Date().toISOString() }],
        activeId: id,
        byProfile: {
          [id]: {
            score: old.score ?? 0,
            stars: old.stars ?? 0,
            gold: old.gold ?? 0,
            hearts: old.hearts ?? REWARDS.heartsStart,
            topicStats: old.topicStats ?? {},
            achievements: old.achievements ?? [],
          },
        },
        lang: old.lang ?? 'ms',
        audio: old.audio ?? initialState().audio,
        ads: old.ads ?? initialState().ads,
      }
    }
  } catch {
    readFailed = true
    unsaved = true
  }
  return initialState()
}

let state: State = load()
const listeners = new Set<() => void>()
let snapshot: Progress = buildSnapshot()

function buildSnapshot(): Progress {
  const active = state.profiles.find((p) => p.id === state.activeId) ?? null
  const r = (state.activeId && state.byProfile[state.activeId]) || emptyRewards()
  return {
    v: 2,
    age: active?.age ?? null,
    lang: state.lang,
    profiles: state.profiles,
    activeId: state.activeId,
    screenTime: state.screenTime,
    parent: state.parent,
    audio: state.audio,
    ads: state.ads,
    updatedAt: state.updatedAt,
    ...r,
  }
}

function commit(rollback?: State) {
  state = { ...state, updatedAt: new Date().toISOString() }
  try {
    // Never replace an unread profile with a fresh session.
    if (readFailed && [KEY_V2, LEGACY_V2, KEY_V1].some(key => localStorage.getItem(key) !== null)) {
      throw new Error('Existing progress was not loaded')
    }
    readFailed = false
    if (localStorage.getItem(KEY_V2) !== loadedPrimary) throw new Error('Progress changed in another tab')
    const serialized = JSON.stringify(state)
    localStorage.setItem(KEY_V2, serialized)
    loadedPrimary = serialized
    unsaved = false
  } catch {
    unsaved = true
    if (rollback) state = rollback
  }
  snapshot = buildSnapshot()
  listeners.forEach((l) => l())
}

function saveTaskWallet(id: string, wallet: ScreenTime, gold = 0) {
  const previous = state
  const rewards = state.byProfile[id] ?? emptyRewards()
  state = { ...state, screenTime: { ...state.screenTime, [id]: wallet },
    byProfile: { ...state.byProfile, [id]: { ...rewards, gold: rewards.gold + gold } } }
  commit(previous)
  return !unsaved
}

function patchActive(fn: (r: Rewards) => Partial<Rewards>) {
  const id = state.activeId
  if (!id) return
  const cur = state.byProfile[id] ?? emptyRewards()
  state.byProfile = { ...state.byProfile, [id]: { ...cur, ...fn(cur) } }
  commit()
}

/* ---------------- sesi pengesahan ibu bapa (dalam memori sahaja) ---------------- */
let parentSessionUntil = 0
export const parentSession = {
  isVerified: () => Date.now() < parentSessionUntil,
  grant: () => {
    parentSessionUntil = Date.now() + AUTH_POLICY.sessionMs
  },
  revoke: () => {
    parentSessionUntil = 0
  },
  remainingMs: () => Math.max(0, parentSessionUntil - Date.now()),
}

export type VerifyResult = { ok: true } | { ok: false; reason: 'wrong' | 'locked' | 'noparent'; failsLeft?: number; lockMs?: number }

export const store = {
  failedToLoad: () => readFailed,
  hasUnsavedChanges: () => unsaved,
  retrySave: () => commit(),
  get: () => snapshot,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },

  /* ---- parent ---- */
  async createParent(pin: string) {
    const salt = randomSalt()
    const hash = await hashPin(pin, salt)
    state.parent = { salt, hash, iter: 120_000, fails: 0, lockUntil: 0, updatedAt: new Date().toISOString() }
    commit()
    parentSession.grant()
  },

  async verifyPin(pin: string): Promise<VerifyResult> {
    const p = state.parent
    if (!p) return { ok: false, reason: 'noparent' }
    const now = Date.now()
    if (p.lockUntil > now) return { ok: false, reason: 'locked', lockMs: p.lockUntil - now }
    const h = await hashPin(pin, p.salt, p.iter)
    if (h === p.hash) {
      state.parent = { ...p, fails: 0, lockUntil: 0 }
      commit()
      parentSession.grant()
      return { ok: true }
    }
    const fails = p.fails + 1
    const lock = fails >= AUTH_POLICY.maxFails
    state.parent = { ...p, fails: lock ? 0 : fails, lockUntil: lock ? now + AUTH_POLICY.lockMs : 0 }
    commit()
    return lock
      ? { ok: false, reason: 'locked', lockMs: AUTH_POLICY.lockMs }
      : { ok: false, reason: 'wrong', failsLeft: AUTH_POLICY.maxFails - fails }
  },

  async changePin(pin: string) {
    const salt = randomSalt()
    const hash = await hashPin(pin, salt)
    state.parent = { ...(state.parent as ParentAuth), salt, hash, fails: 0, lockUntil: 0, updatedAt: new Date().toISOString() }
    commit()
  },

  lockParent() {
    parentSession.revoke()
  },

  /* ---- profil ---- */
  addProfile(name: string, age: number, avatar: string): string {
    const id = uid()
    state.profiles = [...state.profiles, { id, name: name.trim() || 'Anak', age, avatar, createdAt: new Date().toISOString() }]
    state.byProfile = { ...state.byProfile, [id]: emptyRewards() }
    if (!state.activeId) state.activeId = id
    commit()
    return id
  },
  updateProfile(id: string, patch: Partial<ChildProfile>) {
    state.profiles = state.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p))
    commit()
  },
  removeProfile(id: string) {
    state.profiles = state.profiles.filter((p) => p.id !== id)
    const { [id]: _drop, ...rest } = state.byProfile
    state.byProfile = rest
    if (state.screenTime) delete state.screenTime[id]
    if (state.activeId === id) state.activeId = state.profiles[0]?.id ?? null
    commit()
  },
  setActive(id: string) {
    state.activeId = id
    commit()
  },
  /** tukar umur profil aktif — WAJIB dipanggil selepas pengesahan ibu bapa */
  setAge(age: number) {
    const id = state.activeId
    if (!id) return
    state.profiles = state.profiles.map((p) => (p.id === id ? { ...p, age } : p))
    commit()
  },

  /* ---- tetapan ---- */
  setLang(lang: 'ms' | 'en') {
    state.lang = lang
    commit()
  },
  setAudio(patch: Partial<State['audio']>) {
    state.audio = { ...state.audio, ...patch }
    commit()
  },
  setAds(patch: Partial<State['ads']>) {
    state.ads = { ...state.ads, ...patch }
    commit()
  },

  /* ---- ganjaran (per profil) ---- */
  addScore(n: number) { patchActive((r) => ({ score: r.score + n })) },
  addStars(n: number) { patchActive((r) => ({ stars: r.stars + n })) },
  addGold(n: number) { patchActive((r) => ({ gold: Math.max(0, r.gold + n) })) },
  spendGold(n: number) {
    const id = state.activeId
    if (!id) return false
    const r = state.byProfile[id] ?? emptyRewards()
    if (r.gold < n) return false
    patchActive((x) => ({ gold: x.gold - n }))
    return true
  },
  loseHeart() { patchActive((r) => ({ hearts: Math.max(0, r.hearts - 1) })) },
  refillHearts() { patchActive(() => ({ hearts: REWARDS.heartsStart })) },
  unlock(id: string) {
    const r = (state.activeId && state.byProfile[state.activeId]) || emptyRewards()
    if (r.achievements.includes(id)) return false
    patchActive((x) => ({ achievements: [...x.achievements, id] }))
    return true
  },
  /** NOTA selesai — buka LATIHAN */
  markNoteDone(topicId: string) {
    patchActive((p) => {
      const prev = p.topicStats[topicId] ?? { best: 0, stars: 0, levels: {} }
      return { topicStats: { ...p.topicStats, [topicId]: { ...prev, noteDone: true } } }
    })
  },
  recordLearning(attempt: { id: string; profileId: string; topic: string; mode: 'practice' | 'test'; correct: number; total: number }) {
    const { profileId, topic, mode, correct, total } = attempt
    if (profileId !== state.activeId || !state.profiles.some(p => p.id === profileId) || total < 1) return
    const rewards = state.byProfile[profileId] ?? emptyRewards()
    const prev = rewards.topicStats[topic] ?? { best: 0, stars: 0, levels: {} }
    const now = new Date()
    const pct = Math.floor(correct * 100 / total)
    const stats = mode === 'practice' ? { ...prev, practiceBest: Math.max(prev.practiceBest ?? 0, pct) }
      : { ...prev, testLast: { pct, at: now.toISOString(), passed: pct >= PASS_MARK } }
    const wallet = rollWallet(state.screenTime?.[profileId], now)
    state.screenTime = { ...state.screenTime, [profileId]: rewardAttempt(wallet, attempt, PASS_MARK, now) }
    state.byProfile = { ...state.byProfile, [profileId]: { ...rewards, topicStats: { ...rewards.topicStats, [topic]: stats } } }
    commit()
  },

  saveScreenTimePolicy(id: string, policy: ScreenTimePolicy) {
    if (!parentSession.isVerified() || !state.profiles.some(p => p.id === id) || !validPolicy(policy)) return false
    const wallet = rollWallet(state.screenTime?.[id], new Date())
    const previous = state
    state = { ...state, screenTime: { ...state.screenTime, [id]: { ...wallet, policy } } }
    commit(previous)
    return !unsaved
  },

  adjustScreenTime(id: string, minutes: number, reason: string) {
    const label = reason.trim()
    if (!parentSession.isVerified() || !state.profiles.some(p => p.id === id)
      || !Number.isSafeInteger(minutes) || !minutes || Math.abs(minutes) > 1440 || !label || label.length > 120) return false
    const now = new Date()
    const wallet = rollWallet(state.screenTime?.[id], now)
    const current = adjustTime(wallet, minutes, label, now)
    if (current === wallet) return false
    const previous = state
    state = { ...state, screenTime: { ...state.screenTime, [id]: current } }
    commit(previous)
    return !unsaved
  },

  addDailyTask(id: string, input: Omit<DailyTask, 'id' | 'archived'>) {
    const task = { ...input, name: input.name.trim(), id: crypto.randomUUID() }
    if (!parentSession.isVerified() || !state.profiles.some(p => p.id === id) || !validTask(task)) return false
    const wallet = rollWallet(state.screenTime?.[id], new Date())
    return saveTaskWallet(id, { ...wallet, tasks: [...wallet.tasks ?? [], task] })
  },

  archiveDailyTask(id: string, taskId: string) {
    if (!parentSession.isVerified() || !state.profiles.some(p => p.id === id)) return false
    const wallet = rollWallet(state.screenTime?.[id], new Date())
    return saveTaskWallet(id, { ...wallet, tasks: wallet.tasks?.map(task =>
      task.id === taskId ? { ...task, archived: true } : task) })
  },

  submitDailyTask(id: string, taskId: string) {
    if (state.activeId !== id || !state.profiles.some(p => p.id === id)) return false
    const now = new Date()
    const wallet = rollWallet(state.screenTime?.[id], now)
    const task = wallet.tasks?.find(t => t.id === taskId)
    if (!task) return false
    const next = submitDailyTask(wallet, task, now)
    return next !== wallet && saveTaskWallet(id, next, task.method === 'tick' ? task.gold : 0)
  },

  approveDailyTask(id: string, entryId: string, signer?: 'Papa' | 'Mama') {
    if (!parentSession.isVerified() || !state.profiles.some(p => p.id === id)) return false
    const now = new Date()
    const wallet = rollWallet(state.screenTime?.[id], now)
    const next = approveDailyTask(wallet, entryId, now, signer)
    const entry = next.taskEntries?.find(e => e.id === entryId)
    return next !== wallet && saveTaskWallet(id, next, entry?.task.gold ?? 0)
  },

  recordLevel(topicId: string, gameKey: string, levelN: number, score: number, stars: number) {
    patchActive((p) => {
      const prev = p.topicStats[topicId] ?? { best: 0, stars: 0, levels: {} }
      const levels = { ...prev.levels, [gameKey]: Math.max(prev.levels[gameKey] ?? 0, levelN) }
      return { topicStats: { ...p.topicStats, [topicId]: { best: Math.max(prev.best, score), stars: Math.max(prev.stars, stars), levels } } }
    })
  },

  reset() {
    const keepParent = state.parent
    state = { ...initialState(), parent: keepParent }
    commit()
  },
  hardReset() {
    state = initialState()
    parentSession.revoke()
    commit()
  },
}

// A tab without pending edits can adopt the latest saved progress.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', event => {
    if (event.key !== KEY_V2 || unsaved || event.newValue === loadedPrimary) return
    state = load()
    snapshot = buildSnapshot()
    parentSession.revoke()
    listeners.forEach(listener => listener())
  })
}

export function useProgress(): Progress {
  return useSyncExternalStore(store.subscribe, store.get, store.get)
}
