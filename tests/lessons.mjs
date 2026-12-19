import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const load = name => server.ssrLoadModule('/src/' + name + '.ts')
  const { WORLDS, topicsFor } = await load('data/curriculum')
  const { buildSet, kindsFor } = await load('lib/session')
  const { bahasa, science } = await load('data/lessons')
  const { genDecimal } = await load('data/questions')
  const { JAWI_WORDS, jawiOf } = await load('data/jawi')
  const { JAWI_QUESTIONS } = await load('data/jawiQuestions')
  const { guardTopic } = await load('lib/contentApi')
  for (const id of ['bi', 'pi', 'sejarah', 'geografi']) {
    const world = WORLDS.find(candidate => candidate.id === id)
    assert.equal(world.status, 'live')
    for (let age = 4; age <= 12; age++) {
      const topics = topicsFor(world, age)
      const min = id === 'sejarah' ? 10 : id === 'geografi' ? 7 : 4
      assert.equal(topics.length, age >= min ? 1 : 0)
      for (const topic of topics) {
        assert(guardTopic(topic.id, age).ok)
        for (const q of topic.pool) {
          assert.equal(q.kind, 'match')
          assert.equal(new Set(q.pairs.map(p => p.b)).size, q.pairs.length)
          if (age <= 6) assert(q.pairs.every(p => p.a === p.b && /\p{Extended_Pictographic}/u.test(p.a)))
        }
      }
    }
  }
  const scienceWorld = WORLDS.find(world => world.id === 'sains')
  for (const age of [4, 5]) {
    for (const topic of topicsFor(scienceWorld, age)) {
      assert(guardTopic(topic.id, age).ok)
      for (const question of buildSet(topic, kindsFor(topic), 6, 2)) {
        assert.equal(question.kind, 'match')
        assert(question.pairs.every(pair => pair.a === pair.b && /\p{Extended_Pictographic}/u.test(pair.a)))
      }
    }
    assert(!guardTopic('anggota-badan', age).ok)
    assert(!guardTopic('haiwan', age).ok)
  }
  assert(guardTopic('anggota-badan', 6).ok && guardTopic('haiwan', 6).ok)
  const malay = WORLDS.find(world => world.id === 'bm')
  const firstLetters = topicsFor(malay, 4)
  assert.equal(firstLetters.flatMap(topic => topic.pool.map(q => q.pairs[0].a)).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  for (const topic of firstLetters) {
    assert(guardTopic(topic.id, 4).ok)
    assert(!guardTopic(topic.id, 5).ok)
    for (const q of topic.pool) assert(q.kind === "match" && q.pairs.every(pair => pair.a === pair.b))
  }
  for (const [age, limit] of [[4, 5], [5, 10]]) {
    const maths = WORLDS.find(world => world.id === 'math')
    for (const topic of topicsFor(maths, age)) {
      const access = guardTopic(topic.id, age)
      assert(access.ok)
      assert.deepEqual(kindsFor(access.topic), ['count'])
      for (const difficulty of [1, 2, 3]) {
        const questions = buildSet(access.topic, kindsFor(access.topic), 20, difficulty)
        assert.equal(questions.length, 20)
        assert.equal(new Set(questions.map(q => q.emoji)).size, 20)
        for (const question of questions) {
          assert(question.emoji && question.n >= 1 && question.n <= limit)
          assert.equal(new Set(question.options).size, 4)
          assert(question.options.every(value => Number(value) >= 1 && Number(value) <= limit))
          assert.equal(question.options[question.answer], String(question.n))
        }
      }
    }
    assert.equal(guardTopic('nombor-bulat-100', age).ok, false)
  }
  for (const world of WORLDS.slice(0, 3)) {
    for (let age = 4; age <= 12; age++) {
      assert(topicsFor(world, age).some(t => t.status === 'live'), world.id + age)
    }
  }
  for (const topic of [...bahasa, ...science]) {
    const set = buildSet(topic, kindsFor(topic), 10, 2)
    assert.equal(new Set(set.map(q => q.prompt)).size, 10, topic.id)
    for (const q of set) {
      assert.equal(new Set(q.options).size, 4)
      assert(q.explain.includes(q.options[q.answer]))
    }
  }
  for (const d of [1,2,3]) for (let i = 0; i < 100; i++) {
    const q = genDecimal(d, 'mc')
    const [a, op, b] = q.prompt.split(' ')
    assert.equal(q.options[q.answer], (Number(a) + (op === '+' ? Number(b) : -Number(b))).toFixed(d))
  }
  for (const q of JAWI_QUESTIONS) {
    assert.equal(q.letters.join(''), q.jawi, q.id)
    if (q.options) assert.equal(q.options[q.answer], q.jawi, q.id)
    const word = JAWI_WORDS.find(w => w.rumi === q.rumi)
    if (word) assert.equal(jawiOf(word), q.jawi)
  }
  console.log('Passed coverage, lessons, decimals and Jawi consistency')
} finally {
  await server.close()
}
