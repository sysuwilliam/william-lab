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

本文保留仓库原文的章节与示例。原文见 [GitHub](https://github.com/sysuwilliam/FPGALAB/blob/main/03-1-minirv%E4%B8%8A%E6%9D%BF%E4%B8%8E%E8%A7%86%E9%A2%91%E8%BE%93%E5%87%BA.md)。

## 03-1 · 把 minirv 跑上 DE10-Nano，并远程看到画面

- 目标：你自己写的 RISC-V CPU（基于一生一芯流程）在 DE10-Nano 上跑起来，输出画面到显示器，人在笔记本上远程看到
- 前置：`03-DE10-Nano开发与远程烧录.md` 已经做完（Quartus 装好、`jtagconfig` 能认到板子）

---

## 0. 整条链路长什么样

```
你的 minirv (Verilog)
     ↓ 接总线
SoC 外壳：CPU + 总线 + 外设（UART / 定时器 / 帧缓冲）
     ↓ 帧缓冲 + 视频扫描电路
FPGA 内部：VGA 风格的像素接口（时钟 / HS / VS / DE / 24bit RGB）
     ↓
板载 ADV7513（I2C 配置）
     ↓ HDMI 线
HDMI 采集卡（USB，免驱）
     ↓ /dev/video0
主机上的 OBS / ffplay
     ↓
NoMachine 远程桌面 → 你在笔记本上看到
```

**先说结论：显示这条路是通的，但要额外买一个 HDMI 采集卡。** 按你的要求选**带环出**的型号——本地显示器接在卡的环出口上，采集卡串在中间，本地和远程同时看，互不影响。

分辨率锁定 **640×480@60**，参数见 1.1。

---

## 1. DE10-Nano 的显示接口：只有 HDMI

板上**没有 VGA 接口**。所谓"VGA"在这块板子上指的是 FPGA 内部往 ADV7513 送的那组信号——时序是 VGA 的（行同步、场同步、数据有效、24 位 RGB），但物理接口是 HDMI。

### 1.1 已经锁定的参数：640×480@60

分辨率就按 VESA DMT 标准的 640×480@60 来，参数照抄这张表，别自己调：

| 参数 | 值 |
|---|---|
| 像素时钟 | **25.175 MHz**（用 25.000 MHz 也可以，实测 59.52 Hz，显示器照收） |
| 行有效 | 640 |
| 行前肩 FP | 16 |
| 行同步 SW | 96 |
| 行后肩 BP | 48 |
| **行总计** | **800** |
| 场有效 | 480 |
| 场前肩 FP | 10 |
| 场同步 SW | 2 |
| 场后肩 BP | 33 |
| **场总计** | **525** |
| 同步极性 | **负极性**（hsync / vsync 都低有效） |

板载 50 MHz 晶振 → PLL 出 25 MHz → 直接二倍关系，没有跨时钟域的麻烦。像素时钟 25 MHz、行 800、场 525，实际场频 59.52 Hz。

### 1.2 信号

| 信号 | 说明 |
|---|---|
| `clk_pixel` | 25 MHz 像素时钟 |
| `hsync` / `vsync` | 行 / 场同步，负极性 |
| `de` | 数据有效（Data Enable），只在 640×480 的有效区内为高 |
| `rgb[23:0]` | 24 位颜色，ADV7513 只吃 24 位 |

### 1.3 帧缓冲放得下吗

640 × 480 × 8 bit = **307 200 字节 ≈ 300 KB**。

Cyclone V 5CSEBA6 的 M10K 片上存储总共约 707 KB，**300 KB 占 43%**，放得下，但剩下的要留给 CPU 的 cache 和 FIFO，别在别处大手大脚。

8 位色意味着需要一张 256 项的调色板（256 × 24 bit = 768 字节），用 ROM 实现，CPU 可通过总线改。

### 1.4 ADV7513 必须用 I2C 配置

ADV7513 上电是"哑"的，必须由 FPGA 通过 I2C 写二十多个寄存器，它才开始输出 TMDS。I2C 地址 **0x72（写）/ 0x73（读）**。

Terasic 官方例程里现成就有这个模块（`I2C_HDMI_Config`），别自己从头写。

### 1.5 现成参考

- **Terasic System CD** 里的 `Demonstrations/FPGA/HDMI_TX`：彩条 + 音频，KEY1 通过 PLL 重配置切换分辨率（640×480 到 1920×1080p60）。这是最权威的一份。
- 开源：[nhasbun/de10nano_vgaHdmi_chip](https://github.com/nhasbun/de10nano_vgaHdmi_chip)，纯 Verilog + Quartus 工程，把 VGA 时序 + ADV7513 配置拆得很干净，适合拆开抄。

---

## 2. SoC 侧怎么接显示

你的一代 CPU 只认"取指 + 访存"，要显示就得给它一个**内存映射的帧缓冲**。

### 2.1 最小可行方案

```
                  ┌──────────────┐
   CPU ──总线──►  │  帧缓冲 BRAM  │  ◄── 视频扫描电路 ──► ADV7513
                  │ 640×480×8bit │
                  └──────────────┘
```

- 分辨率先做 **640×480、8 位色（256 色调色板）**，帧缓冲 300 KB，放 BRAM 里。
- 彩色 24 位就要 900 KB，BRAM 不一定够，得挂到 DDR3 上（DE10-Nano 那颗 1GB 是 FPGA 和 HPS 共用的，接起来比较麻烦）。**第一版用 8 位色**。

### 2.2 两个必须处理的点

1. **端口冲突**：CPU 在写、扫描电路在读，同一个 RAM 两端访问。用**双口 BRAM**（一个端口给 CPU，一个给扫描），Quartus 的 `altsyncram` 直接支持。
2. **跨时钟域**：CPU 侧 50 MHz，像素侧 25 MHz。帧缓冲用双口 RAM 天然解决，但**同步信号、寄存器控制**这类单比特信号要打两拍。

### 2.3 地址空间

沿用一生一芯的约定，给显示外设留一段：

```
0x1000_0000  UART16550
0x1000_1000  SPI
0x2000_0000  显示控制器（控制器寄存器）
0x3000_0000  Flash（取指）
0x8000_0000  SDRAM
```

控制器寄存器最少三个：`fb_base`（帧缓冲基址）、`ctrl`（使能）、`status`（vblank 标志，CPU 靠它做双缓冲）。

### 2.4 先在仿真里调通

**别一上来就上板。** 视频时序的坑（消隐区间、极性、DE 边界）在示波器上看不如在仿真里看。

- NVBoard 支持 VGA 设备，Verilator 仿真时能直接弹出画面；
- 或者用 ysyxSoC 的 Verilator 流程，把帧缓冲 dump 成 PPM 看单帧。

仿真里画面对了，上板成功率会高很多。

---

## 3. 远程观看：怎么把 HDMI 画面送到笔记本

### 3.1 方案 A：HDMI 采集卡（推荐）

买一个 **USB HDMI 采集卡**，插在主机上，Linux 免驱（UVC），识别成 `/dev/video0`。

```bash
v4l2-ctl --list-devices
ffplay -f v4l2 -i /dev/video0
```

或者用 OBS 加一个"视频采集设备"源，窗口留在远程桌面里就行。

选购要点：

**按你的要求，锁定三条硬指标：**

| 指标 | 要求 | 为什么 |
|---|---|---|
| **HDMI 环出（pass-through）** | **必须有** | 本地显示器接着卡上，采集和本地显示同时进行，互不影响 |
| **USB 3.0** | 推荐 | 带环出的卡基本都是 USB 3.0；比 USB 2.0 稳，延迟低 |
| **支持 640×480 / 480p 输入** | 必须确认 | **这是最容易翻车的一条**，便宜的卡只认 720p 以上，接 640×480 直接显示"无信号" |

具体选型建议：

- 芯片方案认 **MS2131**（USB 3.0、1080p60、多数带环出），比 MS2109 那类 USB 2.0 的老卡靠谱。
- 商品页/客服要能明确回答"**输入支持 640×480@60**"。回答含糊的就别买。
- 优先选**支持七天无理由**的，回来第一件事就是接上验 640×480。
- 环出接口要能带动你的显示器（一般直通，不经过采集芯片，画质无损）。

**验证顺序**：先用 DE10-Nano 的 HDMI 直接接显示器确认信号正常，再把采集卡串进去。这样出问题时能分清是板子的问题还是卡的问题。

### 3.2 方案 B：本地显示器 + 采集卡二选一

不想多买设备的话，把 HDMI 接到一台本地显示器——但那样**远程看不到画面**，只能远程编译烧录、人跑过去看屏幕。不适合你的需求。

### 3.3 不用采集卡的替代思路（都不推荐）

- **Quartus 的 In-System Memory Content Editor** 可以把 BRAM 内容读出来，理论上能"偷"到帧缓冲。但只能手动刷新、速度极慢，只能验证单帧，不能当显示用。
- **通过 UART 把帧缓冲 dump 出来**：640×480×1 字节 = 300 KB，115200 波特率要传三分钟。只能验证。
- **在 HPS 上跑 Linux 再转发**：绕得太远，而且你不需要 HPS。

结论：花几十块买采集卡是唯一舒服的路。

---

## 4. 上板步骤（按顺序）

1. **Quartus 工程**：器件选 `5CSEBA6U23I7`，顶层例化 SoC + 视频模块
2. **PLL**：50 MHz → 25 MHz（`altpll`）
3. **I2C 配置 ADV7513**：从 Terasic 例程里拷 `I2C_HDMI_Config`
4. **接好视频时序**：hsync / vsync / de / rgb 接板上的 HDMI 引脚（引脚约束从 Terasic 官方 HDMI_TX 工程的 `.qsf` 里抄）
5. **编译、烧 sof**：`quartus_pgm -c "USB-Blaster II" -m jtag -o "p;xxx.sof"`
6. **HDMI 接采集卡**，主机上 `ffplay /dev/video0` 看画面
7. **UART 接主机**，`picocom -b 115200 /dev/ttyUSB0`（或 `minicom`）看 CPU 的打印

第 6、7 步配合起来：串口看 CPU 说"我画完了"，画面确认实际效果。

---

## 5. 常见问题

| 现象 | 原因 | 处理 |
|---|---|---|
| HDMI 完全没信号 | ADV7513 没配置 | 确认 I2C 模块在上电后跑了一遍，用 SignalTap 抓 SDA/SCL |
| 显示器认到但花屏 | 像素时钟或时序参数不对 | 先降到 640×480@60，用 25 MHz |
| 画面偏左/偏右、有黑边 | 前后 porch 参数不对 | 对照 DMT 标准表逐项核对 |
| 采集卡识别不到低分辨率 | 采集卡固件不支持 | 换卡，或先用 HDMI 显示器确认信号正常 |
| 画面撕裂 | CPU 写到一半被扫描读到 | 加双缓冲 + vblank 同步 |
| 颜色不对 | RGB565 当成 RGB888 | 检查 24 位打包顺序，ADV7513 是 R[23:16] G[15:8] B[7:0] |
| 上电偶尔没画面 | I2C 配置时序和 ADV7513 上电复位竞争 | 加几百毫秒延迟再开始配置 |

---

## 6. 要买的东西

| 东西 | 价格区间 | 必要性 |
|---|---|---|
| **HDMI 采集卡**：USB 3.0 + **带环出** + 支持 640×480 输入 | 200～400 元 | **必需** |
| HDMI 线 × 2（短，0.5～1 m） | 二三十元 | 必需（一根从板子到采集卡，一根从环出到显示器） |
| 本地显示器（实验室现成的最好） | — | 环出的接收端 |

采集卡认准三条：**带环出、USB 3.0、输入支持 640×480@60**。第三条最容易踩坑，买前必问客服。

---

## 7. 提醒

一生一芯的官方流程里，"上板"指的是 NVBoard 虚拟板卡仿真，**没有 DE10-Nano 实物上板的官方文档**。你这条路是自建适配，主要靠自己接 SoC 外壳，官方资料能复用的只有 ysyxSoC 的总线协议和地址约定。

所以顺序建议：**Verilator/NVBoard 仿真跑通 → ysyxSoC 里挂上显示外设 → 上板 → 接采集卡远程看**。跳步会很难受。

---

## 参考

- [nhasbun/de10nano_vgaHdmi_chip（VGA 转 HDMI 开源工程）](https://github.com/nhasbun/de10nano_vgaHdmi_chip)
- [OSCPU/ysyxSoC（一生一芯 SoC 框架与总线约定）](https://github.com/OSCPU/ysyxSoC)
- [一生一芯讲义 D6：接入 ysyxSoC](https://ysyx.oscc.cc/docs/2407/d/6.html)
- [Terasic DE10-Nano 用户手册与 System CD](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=167&No=1046)
