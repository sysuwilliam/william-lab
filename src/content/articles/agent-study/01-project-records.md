---
title: "长周期项目如何组织 Agent 开发记录"
description: "从 Agent Study 的规范笔记出发，梳理项目基线、计划、验证证据与历史记录的组织方式。"
date: 2026-12-26
tags: ["Agent", "工程协作", "文档", "开发流程"]
series: "Agent Study"
board: "工程协作"
order: 1
cover: "/media/notes/agent-docs.svg"
coverAlt: "项目基线、计划、验证和记录之间的关系示意图"
sourceUrl: "https://github.com/sysuwilliam/agent-study/blob/main/skill/large-project-dev-standards/SKILL.md"
---

![项目基线、计划、验证和记录之间的关系示意图](/media/notes/agent-docs.svg)

本文保留仓库原文的章节与示例。原文见 [GitHub](https://github.com/sysuwilliam/agent-study/blob/main/skill/large-project-dev-standards/SKILL.md)。

## 大项目开发规范

## 这套规范解决什么问题

AI 编码带来三个结构性变化，规范是对它们的回应：

1. **扩张力变了。** 人类工程师一天写几百行，每次扰动小、脑中有方向；AI 一个会话几分钟就生成数百行跨模块代码，每次都可能引入结构性变更，而会话彼此独立、没有跨会话的方向判断。结果是局部每项都过了检查，整体却持续漂移。
2. **兜底没了。** 传统方法靠人脑中的方向感兜底。收敛力不能寄望模型自发产生，必须内生于 Agent、文档、代码、验证与记忆的整体；新的概念切分与边界只能由人先给出。
3. **真相搬家。** AI 深度参与后，仓库成为系统唯一真相的载体。下一个会话读到的不是作者脑中的完整意图，而是 AI 基于同一套理解生成的代码、测试和文档。理解一旦偏了，全部一起偏，所以生成与验收必须分离。

一句话：**扩张交给 AI，定向与闭环交给机制，完成交给独立证据，判断留给人。**

## 什么时候用，什么时候不用

适用：项目要长期演进，需要多轮会话、跨模块改动，或者已经出现"每次都在补上一个会话的坑"。

不适用：一次性脚本、短周期 demo、单人当天能收尾的实验。这些任务背这套成本是亏损，直接做即可。判断标准是变化的持续时间，不是代码量大小。

## 模型：一个引擎、四个机制、一个判断层

| 层 | 负责什么 | 落在哪里 |
|---|---|---|
| 扩张引擎 | 速度、规模、跨模块铺开 | 代码与 diff，速度由机器供给，边界由计划限定 |
| 方向锚点 | 定义系统向哪里收敛 | `docs/architecture/system-baseline.md`、`module-boundaries.md` |
| 计划闭环 | 限定每轮变更的边界与退出条件 | `docs/plans/*.md` |
| 独立验收 | 完成由外部取证判定，不由实现者自报 | `docs/audits/*.md` |
| 轨迹积累 | 历史沉淀为规则，回流到锚点与计划 | `docs/logs/`、`docs/bugs/`、`docs/discussions/`、`docs/skills/` |

人的判断层（不被自动化）：定义方向锚点、持有业务体感、对验收争议做终审。这套机制不消灭人的瓶颈，而是把瓶颈集中到最值钱的地方——有经验的判断。

## 仓库落点

约束只有写进仓库，才对每个会话生效。目录约定：

```
AGENTS.md                 新会话入口
docs/
├── index.md              索引与阅读顺序
├── architecture/         系统基线、模块边界、接口契约
├── requirements/         产品范围与非目标
├── design/               设计决策与被证伪的路径
├── plans/                每轮变更的边界与退出条件
├── audits/               独立验收与关闭证据
├── logs/                 已完成任务的过程记录
├── bugs/                 缺陷档案与误判记录
├── discussions/          技术选型与争议结论
├── skills/               蒸馏出的审计提示词与规则
├── context/              项目上下文、新会话入口
└── backlog/              显式拆入下一轮的遗留
```

`AGENTS.md` 指向 `docs/index.md`；新会话从这两个文件开始读。锚点条款不靠 AI 自觉，独立验收逐条核对，未过即退回。

## 工作流

### 0 会话入口

先读 `AGENTS.md` 与 `docs/index.md`。如果一个项目明显符合适用条件却还没有这套结构，先问用户是否要落地，得到同意后再用 `scripts/scaffold.py` 生成骨架；不要擅自在别人的仓库里铺目录。

### 1 方向锚点

动手前读 `docs/architecture/system-baseline.md` 与 `module-boundaries.md`，确认这次变更落在既定边界内。

- 变更落在边界内：继续。
- 变更要动边界、动结构不变量、引入新概念：停下，交给人决定。新方向只能由人给出，模型自己"推断"出的新方向就是在漂移。
- 锚点文档缺失：在计划里显式记录"基线待补"，不要用聊天里的口头约定代替。

### 2 计划闭环

非平凡变更先写 `docs/plans/YYYY-MM-DD-<slug>.md`，用模板补齐五个要素：当前基线、目标与非目标、退出条件、验证清单、关闭所需证据。

计划不是待办清单。退出条件必须逐条可判定，"我觉得可以了"不是退出条件。计划里出现"其余后续处理"这类无主条款时，直接拆成具体条目放进 `docs/backlog/`，不许留在计划里悬空。

### 3 执行边界

在计划限定的范围内实现。中途冒出的新想法、顺手想修的问题，一律进 backlog，不进本轮 diff。范围外改动会让验收无法逐条判定，也让下一轮的计划失去基线。

### 4 独立验收

完成判定必须来自全新会话或独立子代理，回到仓库取真实代码、diff、提交记录、日志与测试输出作证据。

- 实现者的完成总结不是证据。
- 机器层先拦：lint、类型检查、构建、测试，把高频且明确的偏离挡在语义判断之前。
- 语义层再判：退出条件逐条对照证据，写成 `docs/audits/YYYY-MM-DD-<slug>-audit.md`。
- 测试全绿不等于完成：测试与实现出自同一个理解时，两者可以一起错。METR 2025.7 的实测显示，资深开发者用 AI 后实际速度慢 19%，自评却快 20%，感知与现实差 39 个百分点——这正是需要外部取证的原因。

### 5 收口与轨迹

关闭前把遗留项逐条转入 backlog，写日志，更新锚点与索引。被证伪的假设、被推翻的"已完成"判断，比结论更值得记录，它们防止同样的误解反复出现。

定期从 logs、bugs、discussions 中挖掘周期性信号，经人确认后蒸馏为 `docs/skills/` 下的审计提示词与检查规则，回流到锚点和计划。

## 五个失效模式与自检信号

每个失效模式都有可观察的信号。发现信号时先修机制，不是先修个案。完整版见 `references/failure-modes.md`。

| 失效模式 | 自检信号（命中一条就停） | 机制的修法 |
|---|---|---|
| 方向偏移 | 同一概念在不同模块有三个名字；改一个接口要连带改 5 处调用方且没人知道哪处权威；测试改动量长期大于实现改动量 | 先立方向锚点，再谈约束 |
| 知识喂给失当 | 开发、评审、测试对同一功能答案不一致；新会话反复问"这个模块的边界在哪"；文档越多越容易引用过期结论 | 按领域、概念、权威层级组织，标记哪份文档在什么问题上说了算 |
| 计划沦为清单 | 计划里出现"其余后续处理"没人认领；一轮结束遗留项没进 backlog；完成标准是"我觉得可以了" | 计划升级为局部收敛闭环，接受外部审计 |
| 自我验证陷阱 | 测试全绿但与设计文档对不上；完成总结比 diff 还长却没有可复现的判定路径；没有人能独立复现"已完成" | 生成与验收彻底分开，回仓库取证 |
| 历史丢失 | 同一技术选型被讨论三次每次都从头推；已否决方案重新出现在新一轮计划里；新人问"为什么不能用 X"没人答得上 | 持续记录加定期蒸馏，保留被证伪的路径 |

## 反模式

- 把两百份文档全塞进上下文：AI 读到后面注意力涣散，且更容易引用过期结论。按任务筛选有权威、有边界的少量文档。
- 会话内临时约定代替仓库文档：下个会话读不到，等于没有。
- 实现者自定完成标准并自行宣布完成。
- 计划写成流水账，没有退出条件与关闭证据。
- 用测试全绿替代语义验收。
- 把一次性脚本也套上整套流程，规范成本大于收益。

## 模板与脚手架

`references/templates/` 提供 AGENTS.md、docs/index.md、system-baseline、module-boundaries、plan、audit、log、bug、discussion 的模板。

新仓库落地时运行：

```bash
python3 scripts/scaffold.py <项目根目录>
```

脚本只创建缺失文件，不覆盖已有内容，也不生成计划、验收等每轮实例——实例由具体任务按模板创建。

## 技能来源记录

### 下载来源

下载日期：2026-12-01。各目录下的文件均按上游原样复制，未做修改。

| 本地目录 | 内容 | 上游仓库 | 提交 | 版本 | 许可证 |
|---|---|---|---|---|---|
| `document/` | docx、pdf、pptx、xlsx 四个文档技能 | https://github.com/anthropics/skills | e4bb5d960d | - | Apache-2.0 |
| `frontend-design/` | 前端界面设计技能 | https://github.com/anthropics/skills | e4bb5d960d | - | Apache-2.0 |
| `skill-creator/` | 创建、评估、优化技能 | https://github.com/anthropics/skills | e4bb5d960d | - | Apache-2.0 |
| `ui-ux-pro-max/` | UI/UX 设计智能技能 | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | 8dcc92c197 | 2.15.0 | MIT |
| `find-skills/` | 技能检索与安装 | https://github.com/vercel-labs/skills | 6de9f49a60 | - | MIT |
| `superpowers/` | 核心技能库（含 find-skills 的姊妹技能） | https://github.com/obra/superpowers-skills | cdcd624ad3 | - | MIT |
| `pua/` | 主动性劝导技能合集 | https://github.com/tanweai/pua | e6e6cd237a | 3.5.1 | MIT |

说明：

- `superpowers/` 保存的是技能内容仓库 `superpowers-skills`，不是插件外壳 `obra/superpowers`（后者运行时再克隆技能库）。
- `pua/` 保留了上游 `skills/` 下的全部变体（pua、p7、p9、p10、pro、mama 等）。
- `find-skills` 另有 superpowers 版本，本目录采用的是 Vercel 的独立版本。

## 本地编写

| 本地目录 | 内容 | 素材来源 |
|---|---|---|
| `large-project-dev-standards/` | 大项目开发规范技能：一个扩张引擎、四个定向机制、一个判断层 | `~/Downloads/思林杰.html` 中"刘总 AI Coding 研发介绍"幻灯片（11 张，页面编号 03-13） |

[来源记录原文](https://github.com/sysuwilliam/agent-study/blob/main/skill/SOURCES.md)
