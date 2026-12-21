// SPDX-License-Identifier: MPL-2.0
import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { parseAgentPlugin } from '../src/skills.ts'

const dir = new URL('../skills/', import.meta.url)
const examples = readdirSync(dir).filter(name => name.endsWith('.json'))

test('所有教学流程均通过检查，名称不重复', () => {
  assert.ok(examples.length >= 3)
  const names = new Set()
  for (const file of examples) {
    const raw = readFileSync(new URL(file, dir), 'utf8')
    const skill = parseAgentPlugin(raw)
    assert.deepEqual({ format: 'xiaoyi-skill-v1', ...skill }, JSON.parse(raw))
    assert.ok(!names.has(skill.name))
    names.add(skill.name)
  }
})

const sample = { format: 'xiaoyi-skill-v1', name: '随堂练习', prompt: '复习有理数', actions: ['paper'] }
const parse = patch => parseAgentPlugin(JSON.stringify({ ...sample, ...patch }))

test('工具不允许重复，整卷导入必须单独使用', () => {
  assert.deepEqual(parse({ actions: ['import'] }).actions, ['import'])
  for (const actions of [[], ['paper', 'paper'], ['import', 'search'], ['guide'], ['unknown'],
    ['weekly', 'search', 'paper', 'scores', 'grading', 'lesson', 'similar']]) {
    assert.throws(() => parse({ actions }))
  }
})

test('拒绝未知字段、损坏的 JSON 和超长内容', () => {
  for (const patch of [{ extra: true }, { path: 'demo' }, { format: 'other' }, { name: ' ' },
    { name: '名'.repeat(51) }, { prompt: '题'.repeat(701) }, { actions: 'paper' }]) {
    assert.throws(() => parse(patch))
  }
  for (const raw of ['{', 'null', '[]', ' '.repeat(12001) + JSON.stringify(sample)]) {
    assert.throws(() => parseAgentPlugin(raw))
  }
})
