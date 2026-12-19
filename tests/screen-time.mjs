import { test } from 'node:test'
import assert from 'node:assert/strict'
import { approveDailyTask, submitDailyTask, taskStatus, validTask, adjustTime, allowsEntertainment, defaults, earnedToday, rollWallet, rewardAttempt, validPolicy } from '../src/lib/screenTime.ts'

const monday = new Date(2026, 11, 21, 18)
const tuesday = new Date(2026, 11, 22, 2)
const attempt = { id: 'a', topic: 'math', mode: 'practice', correct: 10, total: 10 }
const earn = (wallet, entry = attempt, date = monday) => rewardAttempt(wallet, entry, 70, date)

test('single perfect award, retry and same-topic daily guard', () => {
  const wallet = earn(rollWallet(undefined, monday))
  assert.equal(wallet.balance, 600)
  assert.equal(earn(wallet), wallet)
  assert.equal(earn(wallet, { ...attempt, id: 'b' }), wallet)
  assert.equal(earn(rollWallet(wallet, tuesday), attempt, tuesday).balance, 600)
  assert.equal(rollWallet(undefined, monday).balance, 0)
})

test('exact threshold, distinct test reward and daily cap', () => {
  const initial = rollWallet(undefined, monday)
  assert.equal(earn(initial, { ...attempt, correct: 69, total: 99 }), initial)
  const passed = earn(initial, { ...attempt, correct: 7 })
  assert.equal(passed.balance, 300)
  const capped = { ...passed, policy: { ...passed.policy, dailyReward: 20 } }
  const tested = earn(capped, { ...attempt, id: 'test', mode: 'test' })
  assert.equal(tested.balance, 1200)
  assert.equal(earnedToday(tested), 1200)
})

test('rollover, expiry record, rollback guard and nonnegative manual balance', () => {
  const wallet = earn(rollWallet(undefined, monday))
  assert.equal(rollWallet(wallet, tuesday).balance, 600)
  const expired = rollWallet({ ...wallet, policy: { ...wallet.policy, carry: false } }, tuesday)
  assert.equal(expired.balance, 0)
  assert.equal(expired.history.at(-1).kind, 'expiry')
  assert.equal(earn(expired, { ...attempt, id: 'older' }, monday), expired)
  const debited = adjustTime(wallet, -20, 'Pelarasan ujian', monday)
  assert.equal(debited.balance, 0)
  assert.equal(debited.history.at(-1).seconds, -600)
})

test('overnight windows and bedtime priority', () => {
  const policy = defaults()
  policy.days[1] = { allowed: { start: '17:00', end: '04:00' }, bedtime: { start: '22:00', end: '06:00' } }
  assert(validPolicy(policy))
  assert(allowsEntertainment(policy, monday))
  assert(!allowsEntertainment(policy, tuesday))
  policy.days[1].bedtime = null
  assert(allowsEntertainment(policy, tuesday))
  assert(!allowsEntertainment(policy, new Date(2026, 11, 22, 4)))
  assert(!validPolicy({ ...policy, practice: NaN }))
})

test('daily task is available only on the configured day and in its window', () => {
  const task = { id: '1', name: 'Baca buku', start: '17:00', deadline: '19:00', days: [1], minutes: 5, gold: 3, method: 'tick' }
  const wallet = rollWallet(undefined, monday)
  assert(validTask(task))
  assert(!validTask({ ...task, deadline: '16:00' }))
  assert.equal(taskStatus(wallet, task, new Date(2026, 11, 21, 16)), 'early')
  assert.equal(taskStatus(wallet, task, new Date(2026, 11, 21, 19)), 'late')
  assert.equal(taskStatus(rollWallet(wallet, tuesday), task, tuesday), 'inactive')
  const done = submitDailyTask(wallet, task, monday)
  assert.equal(done.balance, 300)
  assert.equal(taskStatus(done, task, monday), 'done')
  assert.equal(submitDailyTask(done, task, monday), done)
})

test('approval requires a signer where configured and uses the shared daily cap', () => {
  const task = { id: '2', name: 'Susun beg', start: '17:00', deadline: '19:00', days: [1], minutes: 5, gold: 3, method: 'signature' }
  const earned = earn(rollWallet(undefined, monday))
  const wallet = { ...earned, policy: { ...earned.policy, dailyReward: 12 } }
  const queued = submitDailyTask(wallet, task, monday)
  const id = queued.taskEntries[0].id
  assert.equal(queued.balance, wallet.balance)
  assert.equal(approveDailyTask(queued, id, monday), queued)
  const done = approveDailyTask(queued, id, new Date(2026, 11, 21, 20), 'Mama')
  assert.equal(done.balance, 720)
  assert.equal(done.taskEntries[0].signer, 'Mama')
  assert.equal(approveDailyTask(done, id, monday, 'Papa'), done)
  assert.equal(queued.taskEntries[0].task.gold, 3)
})
