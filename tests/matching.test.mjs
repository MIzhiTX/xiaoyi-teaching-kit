// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict'
import test from 'node:test'
import { gradingQuestionNumber, gradingReferenceAssets, matchGradingMaterials } from '../src/matching.ts'

const q = number => ({ number })
const a = (number, text = '参考答案') => ({ number, reference_answer: text })

test('保留原题号，跳过漏掉的第 3 题，不依赖答案顺序', () => {
  const questions = ['1', '2', '3', '4', '5'].map(q)
  const answers = ['5', '2', '4', '1'].map(n => a(n))
  const original = structuredClone({ questions, answers })
  const rows = matchGradingMaterials(questions, answers)
  assert.deepEqual(rows.map(row => row.answer?.number ?? null), ['1', '2', null, '4', '5'])
  assert.equal(rows[2].status, 'missing')
  assert.equal(rows[3].status, 'matched')
  assert.deepEqual({ questions, answers }, original)
})

test('全角、小问和前导零，长编号不丢精度', () => {
  assert.equal(gradingQuestionNumber('第 ０８（１）题'), '8.1')
  assert.equal(gradingQuestionNumber('０８．００１、'), '8.1')
  assert.equal(gradingQuestionNumber('12 ( 02 ) (3)'), '12.2.3')
  assert.equal(gradingQuestionNumber('0.00'), '0.0')
  assert.equal(gradingQuestionNumber('9007199254740993'), '9007199254740993')
  assert.equal(matchGradingMaterials([q('第 ０８（１）题')], [a('8.1')])[0].status, 'matched')
})

test('空号、大题前缀和含糊写法不能自动匹配', () => {
  for (const n of ['', ' ', '二、8', '2 1', '⑴', '①', '1..3', '1(一)', 'A2', '2()']) {
    assert.equal(gradingQuestionNumber(n), '')
    assert.equal(matchGradingMaterials([q(n)], [a(n)])[0].status, 'ambiguous')
  }
})

test('重号、多个答案来源必须人工选择', () => {
  const sets = [
    [[q('08'), q('８')], [a('8')]],
    [[q('8')], [a('8'), a('08')]],
    [[a('8')], [a('8')]],
  ]
  for (const [questions, answers] of sets) {
    for (const row of matchGradingMaterials(questions, answers)) {
      assert.equal(row.status, 'ambiguous')
      assert.equal(row.answer, null)
    }
  }
})

test('自带答案、空答案、数字零和无题目', () => {
  const embedded = a('1', '0')
  const rows = matchGradingMaterials([embedded, q('2'), q('3')], [a('3', '0'), a('2', '  ')])
  assert.deepEqual(rows.map(row => row.status), ['embedded', 'missing', 'matched'])
  assert.equal(rows[0].answer, embedded)
  assert.deepEqual(matchGradingMaterials([], [a('4')]), [])
})

test('同一张图可有两个角色，答案图只能来自已选答案', () => {
  const diagram = { role: 'question', sha256: 'demo-figure' }
  const solution = { role: 'answer', sha256: 'demo-figure' }
  const question = { number: '5', assets: [diagram, diagram] }
  const answer = { number: '5', assets: [solution, solution] }
  assert.equal(matchGradingMaterials([question], [answer])[0].status, 'matched')
  assert.deepEqual(gradingReferenceAssets(question, answer), [diagram, solution])
  assert.deepEqual(gradingReferenceAssets({ ...question, assets: [diagram, solution] }, null), [diagram])
})
