---
title: "健康记录站的单用户数据流程"
description: "整理 Health Plan 的 FastAPI、SQLite、定时任务与前端页面之间的职责分工。"
date: 2026-12-26
tags: ["FastAPI", "SQLite", "Python", "Web"]
series: "Health Plan"
board: "Web 应用"
order: 1
cover: "/media/notes/health-flow.svg"
coverAlt: "健康记录站前端、FastAPI 与 SQLite 的数据流程示意图"
sourceUrl: "https://github.com/sysuwilliam/health/blob/main/web/README.md"
---

![Health Plan 应用的数据流程](/media/notes/health-flow.svg)

Health Plan 是一个单用户记录应用。项目将日常记录、训练条目、趋势展示和周期复盘放在同一套 Web 界面中。本文整理应用结构，不包含个人记录或健康建议。

## 页面与接口

前端单页通过 REST 接口与 FastAPI 交互。`app/main.py` 负责应用入口和定时任务，`app/api.py` 组织接口，`app/db.py` 管理 SQLite 数据库连接与表结构。

## 后台任务

项目将提醒与周期汇总放在 `app/alerts.py`，邮件发送由 `app/mailer.py` 处理。图片分析通过 `app/analyzer.py` 单独组织。这样的模块划分便于分别检查记录写入、分析结果和定时任务的行为。

## 数据与验证

记录存放在 SQLite，上传图片和导出文件分别归档。README 还列出了接口与规则测试目录。扩展字段时，可以依次核对数据表、接口返回值和前端展示，并补充对应的测试用例。

[查看项目的 Web 应用说明](https://github.com/sysuwilliam/health/blob/main/web/README.md)
