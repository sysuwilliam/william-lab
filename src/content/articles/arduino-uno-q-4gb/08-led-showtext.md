---
title: "UNO Q 的 LED 滚动文字应用如何分工"
description: "以 LED_showtext 为例，梳理 Linux 侧文本轮询、Bridge 调用与 MCU 矩阵渲染。"
date: 2026-12-26
tags: ["Arduino", "UNO Q", "Bridge", "Python"]
series: "Arduino UNO Q 4GB"
board: "Arduino UNO Q 4GB"
order: 8
cover: "/media/notes/uno-led.svg"
coverAlt: "UNO Q 的 Python、Bridge 和 LED 矩阵数据流示意图"
sourceUrl: "https://github.com/sysuwilliam/arduino-UNO-Q-4GB/tree/main/Apps/LED_showtext/led_showtext"
---

![UNO Q 的 Python、Bridge 和 LED 矩阵数据流示意图](/media/notes/uno-led.svg)

`LED_showtext` 把文字输入和矩阵显示分开处理。Linux 侧读取文本文件，MCU 侧维护当前文字并循环渲染，二者通过 Arduino RouterBridge 交换数据。

## 数据怎样流动

```text
led_text.txt → Python 读取与比较 → Bridge.call("set_text", text)
             → sketch.setText → renderScrollingText → LED 矩阵
```

Python 侧的 `read_text_file()` 读取输入，`send_text_if_changed()` 比较新旧内容，`loop()` 按设定间隔轮询。文本发生变化时才发送更新，减少重复调用。

## MCU 侧负责什么

`setText()` 接收新文本，`renderScrollingText()` 使用 ArduinoGraphics 和 Arduino_LED_Matrix 绘制滚动内容。`loop()` 反复播放当前文本，使显示持续滚动。

## 扩展输入来源

如果把文件换成表单、串口或传感器生成的文本，主要改动集中在 Python 侧。保留 `set_text` 接口可以让显示逻辑继续复用。调试时可先确认文件内容变化，再观察 Bridge 调用和 MCU 接收情况。

## 一个需要观察的细节

滚动动画的调用方式会影响循环衔接。若出现明显停顿，可以先检查渲染调用与重播策略，再决定是否调整输入轮询间隔。具体效果需要在板卡上观察。

[查看 LED_showtext 开发说明](https://github.com/sysuwilliam/arduino-UNO-Q-4GB/blob/main/Apps/LED_showtext/led_showtext/%E5%BC%80%E5%8F%91%E8%AF%B4%E6%98%8E.md)
