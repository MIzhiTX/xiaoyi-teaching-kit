// SPDX-License-Identifier: MPL-2.0
import { matchGradingMaterials } from '../src/matching.ts'

const questions = [
  { number: '1', question: '计算 3 − 8。' },
  { number: '2', question: '写出 −2 的相反数。' },
  { number: '3', question: '写出绝对值等于 6 的所有有理数。' },
  { number: '4', question: '比较 −3 和 −5 的大小。' },
  { number: '5', question: '当 x = 4 时，求 3x + 2 − x 的值。' },
]

// 答案特意打乱顺序，并保留第 3 题的空缺。
const answers = [
  { number: '第 ４ 题', reference_answer: '−3 > −5' },
  { number: '2', reference_answer: '2' },
  { number: '5', reference_answer: '10' },
  { number: '1', reference_answer: '−5' },
]

for (const { question, status, answer, reason } of matchGradingMaterials(questions, answers)) {
  console.log(question.number, question.question, '→', answer?.reference_answer ?? reason, '[' + status + ']')
}
