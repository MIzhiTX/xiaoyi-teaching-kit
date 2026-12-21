// SPDX-License-Identifier: MPL-2.0
/** 只处理调用方传入的题号和附件描述，不读取文件。 */
export type GradingReferenceAsset = {
  role: 'question' | 'answer'
  sha256: string
  ref?: string
  label?: string
}

export type GradingMaterialItem = {
  number: string
  id?: string
  question?: string
  reference_answer?: string
  assets?: readonly GradingReferenceAsset[]
}

export type GradingMaterialMatch<Q = GradingMaterialItem, A = GradingMaterialItem> =
  | { question: Q; answer: A; status: 'matched'; reason: string }
  | { question: Q; answer: Q; status: 'embedded'; reason: string }
  | { question: Q; answer: null; status: 'missing' | 'ambiguous'; reason: string }

/** 保留数字路径，只折叠全角数字与标点。无法可靠辨认的题号交给老师核对。 */
export function gradingQuestionNumber(value: string): string {
  if (typeof value !== 'string') return ''
  const text = value
    .replace(/[０-９．（）]/g, ch => ch.normalize('NFKC'))
    .trim().replace(/[、.]$/, '').trim()
    .replace(/^第\s*/, '').replace(/\s*题$/, '')
    .replace(/\s*([.()])\s*/g, '$1')
  if (!/^\d+(?:\.\d+)*$/.test(text) && !/^\d+(?:\(\d+\))+$/.test(text)) return ''
  // 去掉前导零时不用 Number，避免长编号在浮点转换时碰撞。
  return text.replace(/\((\d+)\)/g, '.$1')
    .split('.').map(part => part.replace(/^0+(?=\d)/, '')).join('.')
}

export function hasMaterialAnswer(item: GradingMaterialItem): boolean {
  return Boolean(item.reference_answer?.trim() || item.assets?.some(a => a.role === 'answer'))
}

/** null 标记同一侧的重号。空号不参与匹配，也不会把后面的答案往前挪。 */
function indexByNumber<T extends GradingMaterialItem>(items: readonly T[]) {
  const index = new Map<string, T | null>()
  for (const item of items) {
    const key = gradingQuestionNumber(item.number)
    if (key) index.set(key, index.has(key) ? null : item)
  }
  return index
}

export function matchGradingMaterials<Q extends GradingMaterialItem, A extends GradingMaterialItem>(
  questions: readonly Q[],
  answers: readonly A[],
): GradingMaterialMatch<Q, A>[] {
  const questionIndex = indexByNumber(questions)
  const answerIndex = indexByNumber(answers)
  return questions.map((question): GradingMaterialMatch<Q, A> => {
    const key = gradingQuestionNumber(question.number)
    const candidate = answerIndex.get(key)
    const embedded = hasMaterialAnswer(question)
    if (!key) {
      return { question, answer: null, status: 'ambiguous', reason: '题号未识别，请手动指定答案。' }
    }
    if (questionIndex.get(key) === null) {
      return { question, answer: null, status: 'ambiguous', reason: '试题有重复题号，请核对所属大题。' }
    }
    if (candidate === null || (embedded && candidate !== undefined)) {
      return { question, answer: null, status: 'ambiguous', reason: '找到多个答案来源，请手动选择。' }
    }
    if (candidate && hasMaterialAnswer(candidate)) {
      return { question, answer: candidate, status: 'matched', reason: '题号唯一对应，请核对题意、小问和分值。' }
    }
    if (embedded) {
      return { question, answer: question, status: 'embedded', reason: '试题自带答案，请核对完整性。' }
    }
    return { question, answer: null, status: 'missing', reason: '未找到本题答案，请补充。' }
  })
}

/** 教师核对用。题图在前、答案图在后，同一张图可同时承担两种角色。 */
export function gradingReferenceAssets(
  question: GradingMaterialItem,
  answer: GradingMaterialItem | null,
): GradingReferenceAsset[] {
  const assets = [
    ...(question.assets ?? []).filter(a => a.role === 'question'),
    ...(answer?.assets ?? []).filter(a => a.role === 'answer'),
  ]
  const seen = new Set<string>()
  return assets.filter(asset => {
    if (!asset.sha256) return true
    const key = asset.role + '/' + asset.sha256
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
