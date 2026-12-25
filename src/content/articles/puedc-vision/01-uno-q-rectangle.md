---
title: "PUEDC：UNO Q 双核矩形识别的数据链路"
description: "从 OpenCV 检测到 MCU 状态输出，整理电赛矩形定位方案的模块边界和偏差定义。"
date: 2026-12-26
tags: ["UNO Q", "OpenCV", "视觉定位", "Bridge"]
series: "PUEDC 视觉"
board: "Arduino UNO Q 4GB"
order: 1
cover: "/media/notes/pu-vision.svg"
coverAlt: "双核矩形识别中摄像头、检测服务和 MCU 的数据流示意图"
sourceUrl: "https://github.com/sysuwilliam/PUEDC/tree/main/%E8%A7%86%E8%A7%89/UNO/"
---

![双核矩形识别中摄像头、检测服务和 MCU 的数据流示意图](/media/notes/pu-vision.svg)

PUEDC 的矩形识别方案将图像处理放在 UNO Q 的 MPU 侧，通过 HTTP 提供预览和检测结果。App Lab 中的 Python 程序读取结果，再经 Bridge 通知 MCU 输出状态。

## 模块边界

| 模块 | 运行位置 | 职责 |
| --- | --- | --- |
| 图像采集与检测 | Debian / Python / OpenCV | 获取画面，寻找候选四边形 |
| 结果服务 | MPU | 提供视频预览、JSON 结果和状态接口 |
| 结果轮询 | App Lab Python | 读取结果并按时间戳去重 |
| 状态输出 | MCU sketch | 输出中心与偏差，控制板载 LED |

## 从轮廓到中心

记录中的处理流程先将图像转为灰度并降噪，再通过 Canny 边缘和轮廓拟合寻找四边形。候选轮廓还需要通过面积、边长和平行垂直关系等条件。通过筛选后，用对角线交点表示矩形中心。

## 偏差如何定义

设图像宽高为 $W,H$，检测中心为 $(x_c,y_c)$，项目采用图像中心减去目标中心的约定。

$$
e_x=\frac W2-x_c,\qquad e_y=\frac H2-y_c.
$$

以 $640\times480$ 图像为例，目标位于 $(320,240)$ 时偏差为零。控制端接入前应确认坐标方向和符号约定。

## 联调观察点

先检查 MPU 侧预览与结果是否同步，再检查 App Lab Python 能否访问宿主服务。容器里的 `localhost` 指向容器自身，访问地址应按实际运行环境配置。最后确认检测到目标和丢失目标时，MCU 收到对应的 Bridge 调用。

[查看双核方案原始说明](https://github.com/sysuwilliam/PUEDC/tree/main/%E8%A7%86%E8%A7%89/UNO/%E7%9F%A9%E5%BD%A2%E8%AF%86%E5%88%AB%28%E5%8F%8C%E6%A0%B8%29)
