export type WindowRange = { start: string; end: string }
export type DailySchedule = { allowed: WindowRange | null; bedtime: WindowRange | null }
export type ScreenTimePolicy = {
  practice: number
  practicePerfect: number
  test: number
  testPerfect: number
  dailyReward: number
  dailyUsage: number
  carry: boolean
  sessionLimit: boolean
  days: DailySchedule[]
}
type Transaction = { id: string; day: string; at: string; seconds: number; label: string; kind: 'reward' | 'manual' | 'expiry'; topicKey?: string }
export type ScreenTime = { policy: ScreenTimePolicy; history: Transaction[]; day: string; balance: number }
export const defaults = (): ScreenTimePolicy => ({
  practice: 5, practicePerfect: 10, test: 15, testPerfect: 30,
  dailyReward: 60, dailyUsage: 60, carry: true, sessionLimit: false,
  days: Array.from({ length: 7 }, () => ({ allowed: null, bedtime: null })),
})
export function localDay(now: Date) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-')
}
export function rollWallet(previous: ScreenTime | undefined, now: Date): ScreenTime {
  const day = localDay(now)
  if (!previous) return { policy: defaults(), history: [], day, balance: 0 }
  if (day <= previous.day) return previous
  const balance = previous.policy.carry ? previous.balance : 0
  const history = balance === previous.balance ? previous.history : [
    ...previous.history, { id: 'expiry:' + day, day, at: now.toISOString(), kind: 'expiry' as const,
      seconds: -previous.balance, label: 'Baki hari sebelumnya luput' },
  ]
  return { ...previous, day, history, balance }
}

export function rewardAttempt(wallet: ScreenTime, attempt: {
  id: string; topic: string; mode: 'practice' | 'test'; correct: number; total: number
}, passMark: number, now: Date): ScreenTime {
  const { id, topic, mode, correct, total } = attempt
  if (total < 1 || correct < 0 || correct > total || correct * 100 < passMark * total) return wallet
  const topicKey = mode + ':' + topic
  if (wallet.day !== localDay(now) || wallet.history.some(entry =>
    entry.id === id || (entry.day === wallet.day && entry.topicKey === topicKey))) return wallet
  const rate = correct === total ? (mode === 'test' ? 'testPerfect' : 'practicePerfect') : mode
  const earned = earnedToday(wallet)
  const seconds = Math.max(0, Math.min(wallet.policy[rate] * 60, wallet.policy.dailyReward * 60 - earned))
  if (!seconds) return wallet
  return { ...wallet, balance: wallet.balance + seconds, history: [...wallet.history, {
    id, topicKey, day: wallet.day, at: now.toISOString(), kind: 'reward', seconds,
    label: mode === 'test' ? 'Ujian' : 'Latihan',
  }] }
}
export function earnedToday(wallet: ScreenTime) {
  return wallet.history.filter(t => t.kind === 'reward' && t.day === wallet.day).reduce((sum, t) => sum + t.seconds, 0)
}
export function adjustTime(wallet: ScreenTime, minutes: number, label: string, now: Date): ScreenTime {
  const seconds = Math.max(-wallet.balance, minutes * 60)
  if (!seconds) return wallet
  return { ...wallet, balance: wallet.balance + seconds, history: [...wallet.history, {
    id: crypto.randomUUID(), day: wallet.day, at: now.toISOString(), kind: 'manual', seconds, label,
  }] }
}

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/
export function validPolicy(policy: ScreenTimePolicy) {
  const values = [policy.practice, policy.practicePerfect, policy.test, policy.testPerfect, policy.dailyReward, policy.dailyUsage]
  return values.every(n => Number.isSafeInteger(n) && n >= 0 && n <= 1440)
    && policy.practicePerfect >= policy.practice && policy.testPerfect >= policy.test
    && policy.days.length === 7
    && policy.days.every(day => [day.allowed, day.bedtime].every(range =>
      range === null || (timePattern.test(range.start) && timePattern.test(range.end) && range.start !== range.end)))
}
export function allowsEntertainment(policy: ScreenTimePolicy, now: Date) {
  const clock = [now.getHours(), now.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')
  const day = now.getDay()
  function inRange(key: keyof DailySchedule) {
    const today = policy.days[day][key]
    const yesterday = policy.days[(day + 6) % 7][key]
    return (today !== null && clock >= today.start && (today.end < today.start || clock < today.end))
      || (yesterday !== null && yesterday.end < yesterday.start && clock < yesterday.end)
  }
  return inRange('allowed') && !inRange('bedtime')
}
