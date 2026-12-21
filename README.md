# 桃李智翼

桃李智翼是一款 Windows 教师工作台，支持整理题库、组卷、管理错题和辅助阅卷。

**[下载 Windows 安装包（v2.4.49，x64）](https://tlzytec.com/workbench/files/2330eb1b10a8287abd433410a26353e115c644b1e8fcd033f9ab7c53d1f3712a/TaoLiZhiYi_2.4.49_x64-setup.exe)** · [官网最新下载与安装说明](https://tlzytec.com/#download) · [更新公告](https://tlzytec.com/workbench/) · [查看开源代码](src/)

## 下载安装

支持 Windows 10 / 11 x64，需安装 Microsoft Edge WebView2。个人教师可按[软件许可](https://tlzytec.com/workbench/files/2330eb1b10a8287abd433410a26353e115c644b1e8fcd033f9ab7c53d1f3712a/LICENSE.txt)免费使用。已有更高版本时请保留原版本，升级前先备份资料并退出工作台。

官网标准版大小为 166.32 MiB。该安装包未加 Windows 代码签名，请在运行前核对 [SHA-256 摘要](https://tlzytec.com/workbench/files/2330eb1b10a8287abd433410a26353e115c644b1e8fcd033f9ab7c53d1f3712a/SHA256SUMS.txt)。GitHub 的 Download ZIP 只包含本仓库中的开放文件。

**升级提示**　v2.4.48 用户可在「更新公告」中检查更新。v2.4.47 及更早版本请先保存草稿、备份本机资料，退出工作台和阅卷窗口，再下载新版安装到原目录，无需卸载。后续版本请以[官网下载页](https://tlzytec.com/#download)为准。

## v2.4.49 更新 · 技能市场与语文课件

打开首页或小翼会话栏里的「技能市场」，选择预装的「语文课件制作」。第一次使用可以保留《小圣施威降大圣》，点击「本机起稿」，无需题库或 API 密钥。

- **课堂游戏**　两关词义连线支持提示、重试和重玩。随时点「继续上课」回到下一张课文页。
- **可编辑 PPT**　教师版保留游戏、板书和备注，学生版移除核对页、板书、教师备注和游戏。分发前请核对自己填入的内容。
- **同步教学流程**　在市场内点「同步在线目录」，查看本仓库的示例，核对后安装到自己的资料库。云端 AI 需自行向服务商购买并配置 API。

## 开源范围

| 内容 | 取得方式 | 授权 |
| --- | --- | --- |
| Windows 桌面软件 | [官网下载](https://tlzytec.com/#download) | [免费专有软件许可](https://tlzytec.com/workbench/files/2330eb1b10a8287abd433410a26353e115c644b1e8fcd033f9ab7c53d1f3712a/LICENSE.txt)，完整客户端与服务端源码未公开 |
| 小翼教学流程、格式检查、题号匹配、示例与文档 | [教学流程](skills/) 和 [源代码](src/) | [MPL-2.0](LICENSE)，可单独使用和改进 |

详细说明见[隐私说明](https://tlzytec.com/workbench/files/2330eb1b10a8287abd433410a26353e115c644b1e8fcd033f9ab7c53d1f3712a/PRIVACY.md)和[第三方组件声明](https://tlzytec.com/workbench/files/2330eb1b10a8287abd433410a26353e115c644b1e8fcd033f9ab7c53d1f3712a/THIRD_PARTY_NOTICES.txt)。

## 给老师 · 选一份流程

| 教学任务 | 需要准备什么 | 根据本班情况修改 |
| --- | --- | --- |
| [七年级有理数练习](skills/01-rational-numbers.json) | 本机题库中已有同类选择题 | 年级、知识点、题型和题量 |
| [错题巩固](skills/02-review-mistakes.json) | 本机已有错题记录和可供筛选的练习 | 时间范围。在工作台内选择班级和学生 |
| [复习讲义](skills/03-review-lesson.json) | 确定课程、课题和课时 | 将有理数替换为本节课的主题 |

小翼是桃李智翼内的 AI 智能体。使用教学流程无需安装开发工具。

1. 打开上表中的一份文件，复制完整的 JSON。也可以直接复制下方示例。
2. 在小翼中打开「我的技能」，展开「导入或分享教学流程」，粘贴后点「载入并检查」。
3. 核对名称、要求和工具，点「保存技能」。选择「使用技能」后，补充本次条件，确认再运行。

```json
{
  "format": "xiaoyi-skill-v1",
  "name": "七年级有理数练习",
  "prompt": "给七年级数学有理数组卷，3 道选择题",
  "actions": [
    "search",
    "paper"
  ]
}
```

本机题库不足时，请核对选题结果并调整条件。**本机规则无需充值。** 使用云端模型时，需自行向模型服务商购买 API 服务并在工作台配置 API Key。费用由服务商收取。密钥只填到本机的设置页面。

[如何修改与分享流程](docs/skills.md) · [安全与隐私](SECURITY.md)

## 给开发者 · 试卷有 5 道题，答案缺第 3 题

取出试卷里的题号和参考答案里的题号，按原题号配对。对不上时，让老师核对。

| 试题 | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| 对应答案 | 1 | 2 | **缺答** | 4 | 5 |

使用 Node.js 24.12 或更新版本。在仓库根目录运行，无第三方运行依赖，无需 API Key。

```sh
node examples/match.mjs
node --test tests/matching.test.mjs tests/skills.test.mjs
```

- [题号匹配](src/matching.ts) 接收两组结构化条目，支持全角编号、数字小问、自带答案以及题图与答案图的角色区分。
- [流程检查](src/skills.ts) 读取小翼流程 JSON，检查格式、字段和允许的工具。检查过程不会执行教学任务。
- [接口与边界](docs/matching.md) 说明返回状态和需要人工核对的情况。配对模块不解析 Word、不识别图片，也不连接阅卷平台。

## 参与改进

欢迎提交自编的最小示例，尤其是漏答、重号和小问混排的情况。请先阅读[贡献说明](CONTRIBUTING.md)。公开讨论、附件、提交历史和测试内容中请勿放入真实师生资料、原卷、成绩或任何凭据。

## 许可

本仓库的代码、示例与文档按 [Mozilla Public License 2.0](LICENSE) 提供。该许可仅适用于本仓库的开放文件，不授予桃李智翼的品牌、标志、完整软件或在线服务的使用权。官网下载的软件适用其随附许可。
