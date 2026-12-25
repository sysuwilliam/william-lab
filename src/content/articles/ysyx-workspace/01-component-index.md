---
title: "一生一芯工作区的子项目初始化索引"
description: "梳理 ysyx-workbench 中不同实验组件的入口、目录与环境变量，记录工作区的组织方式。"
date: 2026-12-26
tags: ["一生一芯", "RISC-V", "工作区", "仿真"]
series: "一生一芯工作区"
board: "RISC-V / ysyx"
order: 1
cover: "/media/notes/ysyx-workspace.svg"
coverAlt: "一生一芯工作区与仿真组件的关系示意图"
sourceUrl: "https://github.com/sysuwilliam/ysyx-workbench/blob/master/init.sh"
---

![一生一芯工作区与仿真组件的关系示意图](/media/notes/ysyx-workspace.svg)

`ysyx-workbench` 提供一生一芯实验的工作区入口。根目录包含 `init.sh`、Makefile 和说明文件，已有的 `npc` 目录包含 C++ 与 Verilog 示例。初始化脚本按组件名称选择对应的上游与分支。

## 组件入口

| 名称 | 主要用途 | 脚本涉及的环境变量 |
| --- | --- | --- |
| `nemu` | 模拟器与参考模型 | `NEMU_HOME` |
| `abstract-machine` | 抽象机运行环境 | `AM_HOME` |
| `nvboard` | 虚拟板卡展示 | `NVBOARD_HOME` |
| `npc` | CPU 仿真工作区 | `NPC_HOME` |
| `ysyxSoC` | SoC 框架 | 按项目文档确认 |

## 阅读初始化逻辑

脚本按参数分派组件，记录上游分支，并区分纳入工作区跟踪与单独维护的目录。已有目录会影响初始化分支的执行。使用前应先读脚本对应分支，确认它会改动哪些文件和本地环境变量。

## 关联 FPGA 环境

仿真工作区与板卡工具链可以分别记录版本。FPGALAB 的环境笔记还整理了 Verilator、RISC-V 工具链和 DE10-Nano 的准备工作。上板之前，先在仿真侧确认目标组件和测试程序能够配合运行。

## 继续查阅

工作区 README 指向一生一芯实验讲义。具体实验步骤以对应版本的讲义和仓库脚本为准，组件分支可能随课程更新。

- [工作区 README](https://github.com/sysuwilliam/ysyx-workbench/blob/master/README.md)
- [初始化脚本](https://github.com/sysuwilliam/ysyx-workbench/blob/master/init.sh)
- [一生一芯实验讲义](https://ysyx.oscc.cc/docs/)
