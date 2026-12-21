# 桃李智翼 · 试题与答案的配对规则

[返回首页](../README.md) · [运行示例](../examples/match.mjs) · [源代码](../src/matching.ts)

## 最小调用

在当前项目根目录创建脚本，按原顺序提供试题，答案顺序可以不同。

```js
import { matchGradingMaterials } from './src/matching.ts'

const questions = [{ number: '1' }, { number: '2' }, { number: '第 ０３（１）题' }]
const answers = [
  { number: '3.1', reference_answer: '10' },
  { number: '1', reference_answer: '0' },
]
const rows = matchGradingMaterials(questions, answers)
console.log(rows.map(row => row.status))
// ['matched', 'missing', 'matched']
```

`number` 为字符串。可选字段有 `id`、`question`、`reference_answer` 和 `assets`。结果中保留原对象引用，函数不改写输入。每道试题输出一行，额外的答案不会产生新题。调用方如要检查剩余答案，可用原对象引用比对。

| 状态 | 含义 | 处理 |
| --- | --- | --- |
| `matched` | 原题号在两侧唯一，独立答案有内容 | 核实题意、小问和分值 |
| `embedded` | 试题自带答案，未出现竞争来源 | 检查原答案是否完整 |
| `missing` | 没有对应答案，或答案栏为空且无答案图 | 教师补充或保留空白 |
| `ambiguous` | 题号不明确、重复，或自带答案与外部答案冲突 | 手动核对，返回的 `answer` 为 `null` |

## 题号与图片

- `gradingQuestionNumber` 将「第 ０８（１）题」「8(1)」「08.01」规整为同一路径。前导零不影响匹配，数字按字符串处理。无法识别的题号返回空串。
- 对「二、8」、圈号、数字内部空格等含糊写法，保留人工核对机会。不同大题如果各自从第 1 题开始编号，请先分组再调用。若 Word 已把漏题之后的答案自动重新编号，单凭题号无法发现错配。
- `hasMaterialAnswer` 将非空的答案文字或标为 `answer` 的附件视为答案。数字零请写成字符串 `"0"`。
- `gradingReferenceAssets(question, answer)` 只收集原题的 `question` 附件和所选答案的 `answer` 附件。附件使用 `role` 与 `sha256`，可另带 `ref`、`label`。按角色与非空摘要去重，函数不打开附件、不下载文件、不校验摘要。
- 返回的原始条目可能含有答案。学生版只应取教师确认的题干和题图。请勿直接对学生显示完整配对结果。
