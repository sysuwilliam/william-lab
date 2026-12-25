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

![健康记录站前端、FastAPI 与 SQLite 的数据流程示意图](/media/notes/health-flow.svg)

本文整理 [Web 应用说明](https://github.com/sysuwilliam/health/blob/main/web/README.md)，保留功能、数据和目录说明。涉及账号及访问配置的段落未收录，本地启动命令做了简化。

## Health Plan

单用户的自托管健康记录站：作息打卡、饮食照片、训练记录、体重趋势、周复盘和邮件提醒。

## 功能

- **今天**：起床/睡觉打卡、晨重、睡眠、热量、蛋白质、三餐、肌酸、腰围、备注
- **训练**：按计划类型带出动作，预填上次重量和每组次数，支持按组改重量、临时加动作
- **饮食**：上传饮食照片，按天归档；服务器每天 22:00 分析待处理照片
- **趋势**：体重 7 日均线、腰围、训练热力图、每个动作的进步曲线
- **复盘**：每周训练次数、平均晨重/热量/蛋白、平均起床/睡觉时间、需要关注的问题
- **提醒**：每天 23:00 汇总邮件；周日 20:00 周复盘；超过起床/睡觉时间没打卡时单独发提醒

## 本地运行

```bash
cd web
env -u PYTHONPATH python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --port 8000
```

浏览器打开 `http://127.0.0.1:8000`。

## 环境变量

| 变量 | 作用 |
| --- | --- |
| `HEALTH_DATA_DIR` | 数据目录，默认 `web/data` |
| `HEALTH_TZ` | 时区，默认 `Asia/Shanghai` |
| `HEALTH_SCHEDULER` | 设为 `0` 关闭定时任务（测试用） |
| `HEALTH_ANALYZER_URL` | 饮食照片分析接口，OpenAI 兼容，例如 `http://127.0.0.1:11434/v1` |
| `HEALTH_ANALYZER_MODEL` | 分析模型名，例如 `llava` 或 `gpt-4o-mini` |

## 部署文件

项目在 `deploy/` 中提供 systemd 与安装脚本。安装脚本创建虚拟环境、安装依赖并配置服务；更新使用 `deploy/update.sh`。

## 邮件

作息提醒的默认时间是 07:00 起床、23:30 睡觉，宽限 15 分钟，可在设置页修改。

每天 23:00 的汇总邮件和周日 20:00 的周复盘也走同一个 SMTP 配置。

## 数据

- 数据库：`data/health.db`（SQLite，WAL）
- 饮食照片：`data/uploads/YYYY-MM-DD/`
- 每天 03:00 导出 JSON 到 `data/backup/`
- 每周日复盘后复制一份数据库快照
- 设置页可手动导出

## 结构

```
app/
  main.py        FastAPI 入口与定时任务
  api.py         REST 接口
  db.py          SQLite schema 与连接
  alerts.py      预警规则、作息检查、周复盘
  analyzer.py    饮食照片分析（OpenAI 兼容接口）
  mailer.py      SMTP 发信
  seed_data.py   预置动作库
  static/        前端单页
tests/           接口与规则测试
deploy/          systemd 与安装脚本
```
