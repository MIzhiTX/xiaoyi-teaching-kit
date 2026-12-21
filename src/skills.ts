// SPDX-License-Identifier: MPL-2.0
/** 小翼 v1 教学流程的离线格式检查。不会执行动作，也不会联系模型。 */
export const skillTools = [
  'weekly', 'search', 'paper', 'scores', 'grading', 'lesson', 'mistakes', 'similar', 'import',
] as const

export type Skill = {
  name: string
  prompt: string
  actions: (typeof skillTools[number])[]
}

const allowedFields = new Set(['format', 'name', 'prompt', 'actions'])
const allowedTools = new Set<string>(skillTools)

export function parseAgentPlugin(raw: string): Skill {
  if (typeof raw !== 'string' || raw.length > 12000) throw new Error('请提供单份教学流程，最多 12000 个字符。')
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    throw new Error('无法读取 JSON，请检查内容是否完整。')
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('需要一个教学流程对象。')
  const value = data as Record<string, unknown>
  const { format, name, prompt, actions } = value
  if (format !== 'xiaoyi-skill-v1' || Object.keys(value).some(key => !allowedFields.has(key))) {
    throw new Error('请检查流程版本和字段。')
  }
  if (typeof name !== 'string' || !name.trim() || name.length > 50
    || typeof prompt !== 'string' || !prompt.trim() || prompt.length > 700) {
    throw new Error('名称和指令不能为空，名称最多 50 个字符，指令最多 700 个字符。')
  }
  if (!Array.isArray(actions) || actions.length < 1 || actions.length > 6
    || actions.some(action => typeof action !== 'string' || !allowedTools.has(action))
    || new Set(actions).size !== actions.length
    || (actions.includes('import') && actions.length !== 1)) {
    throw new Error('请选择 1 至 6 个不同的已登记工具，试卷导入需要单独使用。')
  }
  return { name: name.trim(), prompt: prompt.trim(), actions }
}
