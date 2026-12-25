---
title: "从 minirv 到 DE10-Nano 的视频输出方案"
description: "拆解 CPU、帧缓冲、视频时序与 HDMI 输出之间的连接，记录远程观察画面的设计方案。"
date: 2026-12-26
tags: ["DE10-Nano", "RISC-V", "FPGA", "HDMI"]
series: "FPGA Lab"
board: "DE10-Nano / FPGA Lab"
order: 2
cover: "/media/notes/fpga-video.svg"
coverAlt: "minirv 经帧缓冲和视频扫描到 HDMI 的链路示意图"
sourceUrl: "https://github.com/sysuwilliam/FPGALAB/blob/main/03-1-minirv%E4%B8%8A%E6%9D%BF%E4%B8%8E%E8%A7%86%E9%A2%91%E8%BE%93%E5%87%BA.md"
---

![minirv 经帧缓冲和视频扫描到 HDMI 的链路示意图](/media/notes/fpga-video.svg)

这份设计记录围绕一个目标展开，让 minirv 通过 SoC 外设写入画面，再由 DE10-Nano 输出视频。实验室主机连接板卡时，还可以通过 HDMI 采集设备观察输出。原始记录包含方案和待实现环节，本文按设计方案整理。

## 链路中的四个部分

1. CPU 通过总线访问映射到地址空间的帧缓冲。
2. 视频扫描逻辑按像素时钟读出颜色索引并生成同步信号。
3. 调色板把索引转换成 RGB 数据，交给板载 ADV7513。
4. HDMI 采集设备将输出送回主机，供本地或远程查看。

## 时序预算

方案以 $640\times480$、约 $60\,\mathrm{Hz}$ 为起点。记录中的行总计为 800 个像素时钟，场总计为 525 行。采用 $25\,\mathrm{MHz}$ 像素时钟时，理论刷新率为

$$
f=\frac{25\times10^6}{800\times525}\approx59.52\,\mathrm{Hz}.
$$

有效显示区之外还包含前肩、同步和后肩。计数器必须覆盖完整行与场，数据有效信号只在有效区域内置位。

## 存储预算

若每像素使用 8 位索引，一帧占用

$$
640\times480\times\frac{8}{8}=307200\ \mathrm{bytes}.
$$

调色板可另行保存 256 项 RGB 值。实际能否放入片上存储，还需结合 CPU、缓存和其他外设的资源占用查看综合报告。

## 验证顺序

先检查固定彩条和同步时序，再连接帧缓冲，最后让 CPU 写入测试图案。ADV7513 需要完成板级初始化，原始记录建议参考 Terasic 的 HDMI 示例。采集卡的输入分辨率与环出能力也需要在选购和联调时核对。

[查看原始设计记录](https://github.com/sysuwilliam/FPGALAB/blob/main/03-1-minirv%E4%B8%8A%E6%9D%BF%E4%B8%8E%E8%A7%86%E9%A2%91%E8%BE%93%E5%87%BA.md)
