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

Agent 可以快速修改多个模块。对于跨会话持续迭代的项目，仓库需要保留足够的方向说明和验证证据。Agent Study 中的开发规范笔记把这些信息分为基线、计划、验收与轨迹记录。

## 从项目基线开始

`AGENTS.md` 可以提供新会话入口，随后通过文档索引定位系统基线和模块边界。基线记录系统当前承担的职责、重要约束和主要接口，让后续修改有可查阅的依据。

## 给每轮变更定义结束条件

对于涉及多个模块的变更，计划可以记录当前基线、目标、范围、验证清单和关闭所需证据。每个结束条件都尽量对应可观察的结果，例如构建输出、测试结果或具体页面行为。

## 留下可复查的证据

构建和测试能覆盖一部分问题。涉及语义和范围的判断还需要回看实际改动、运行结果与需求。验收记录应说明检查了什么、证据在哪里，以及哪些问题仍未解决。

## 控制文档成本

一次性脚本通常用简短说明即可。长期项目可以逐步增加计划、验收和决策记录，优先保留能帮助下一次会话理解变更的内容。已发现的限制可以进入待办列表，避免在多个文档中反复描述。

这篇文章是对仓库规范笔记的整理。规范的实际效果取决于项目规模和团队执行方式，仓库中没有提供量化对比实验。

- [开发规范原文](https://github.com/sysuwilliam/agent-study/blob/main/skill/large-project-dev-standards/SKILL.md)
- [技能来源记录](https://github.com/sysuwilliam/agent-study/blob/main/skill/SOURCES.md)
