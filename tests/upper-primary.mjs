// Run with Node 22.18+ via node --test tests/upper-primary.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { genDiscount, genRatio } from '../src/data/questions.ts'

for (const gen of [genDiscount, genRatio]) {
  for (const level of [1, 2, 3]) {
    test(gen.name + ' level ' + level, () => {
      assert.equal(gen(level, 'match'), null)
      for (let i = 0; i < 100; i++) {
        const q = gen(level, 'mc')
        const [total, a, b] = q.prompt.match(/\d+/g).map(Number)
        const expected = gen === genDiscount ? total * (100 - a) / 100 : total * b / (a + b)
        assert.equal(new Set(q.options).size, 4)
        assert.equal(q.options[q.answer], String(expected))
      }
    })
  }
}
