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
