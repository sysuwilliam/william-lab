---
title: "YOLO-LEARN"
description: "基于 YOLO11 的目标检测训练记录，包含 COCO8 与 COCO128 实验。"
date: 2026-07-01
tags: ["vision", "yolo", "python"]
repo: "https://github.com/sysuwilliam/YOLO-LEARN"
status: "learning"
stack: ["Python", "Ultralytics", "YOLO11"]
---

仓库整理 YOLO11 目标检测实验的数据集、训练脚本、模型权重和部分训练输出。

## 实验安排

| 实验 | 目的 | 配置 |
| --- | --- | --- |
| COCO8 | 检查本地训练环境 | 10 epochs，640 图像尺寸，batch 2 |
| COCO128 | 进行较长训练实验 | 100 epochs，640 图像尺寸，batch 4 |

训练脚本位于 `scripts/`，数据集示例位于 `datasets/`，实验输出保存在 `runs/`。具体运行条件和输出说明见仓库 README。

## 项目入口

- [GitHub 仓库](https://github.com/sysuwilliam/YOLO-LEARN)
