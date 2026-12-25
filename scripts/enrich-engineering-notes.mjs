import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
const entries = [
  [
    "arduino-uno-q-4gb",
    "01-开发板介绍",
    [
      "MPU 与 MCU",
      "Linux 应用",
      "实时外设"
    ],
    [
      "供电入口",
      "板载模块",
      "外设连接"
    ],
    "理解 UNO Q 时，可以先把 Linux 应用与微控制器外设分开观察。MPU 适合承载应用逻辑和视觉处理，MCU 则面向更直接的硬件交互。两侧的分工决定了后续选择 App Lab 或 SBC 模式时需要关注的接口。",
    "检查板卡时建议同时对照照片、接口图和手册。外观图适合确认连接位置，引脚图用于核对信号定义。实际接线前还需要核对对应接口的电气规格。"
  ],
  [
    "arduino-uno-q-4gb",
    "02-使用ubuntu",
    [
      "Ubuntu 主机",
      "Arduino App Lab",
      "UNO Q"
    ],
    [
      "准备主机",
      "识别开发板",
      "打开应用"
    ],
    "这一阶段的重点是让 Ubuntu 上的 App Lab 与开发板建立可用的开发环境。主机端负责运行开发界面，板卡承担应用执行。把主机依赖、设备识别和应用启动分开验证，有助于缩小问题范围。",
    "首次运行时可以记录系统版本、App Lab 版本和设备识别结果。以后更换主机或升级软件时，逐项对照这些信息，比同时调整多个变量更容易定位差异。"
  ],
  [
    "arduino-uno-q-4gb",
    "03-使用sbc模式",
    [
      "SBC 模式",
      "Debian 环境",
      "本地工作区"
    ],
    [
      "检查空间",
      "整理项目",
      "验证运行"
    ],
    "SBC 模式提供了直接观察板载 Linux 环境的入口。与通过图形界面管理应用相比，直接在主机侧工作更容易看清目录结构、运行环境和程序之间的关系。",
    "整理实验记录时，应区分应用源码、运行时生成文件与系统依赖。先确认工作目录和剩余空间，再进行单项验证，可以减少环境变化对后续复现的影响。"
  ],
  [
    "arduino-uno-q-4gb",
    "04-基于sbc模式",
    [
      "板载存储",
      "系统数据",
      "应用数据"
    ],
    [
      "检查容量",
      "规划目录",
      "核对结果"
    ],
    "板载存储同时承载系统和应用时，缓存及镜像可能逐渐占用空间。本文的环境优化围绕存储分布、终端显示和桌面使用体验展开。观察变更前后的磁盘占用，可以判断调整是否达到预期。",
    "迁移数据目录时应先确认目标存储已正确挂载，并保留原数据以便核对。完成后分别检查服务能否启动、文件是否可见以及空间是否变化，避免仅凭目录存在判断成功。"
  ],
  [
    "arduino-uno-q-4gb",
    "05-在debian主机",
    [
      "摄像头",
      "OpenCV 处理",
      "HTTP 输出"
    ],
    [
      "采集画面",
      "处理帧",
      "浏览结果"
    ],
    "这条链路把摄像头采集、图像处理和页面展示分成三个环节。Debian 主机直接运行 OpenCV 时，可以分别观察设备输入、处理结果和 HTTP 返回内容。这样能更清楚地判断问题出现在哪一段。",
    "图像服务的体验与帧率、处理耗时和网络传输有关。做对照时应尽量固定分辨率与输入来源，再比较处理前后的画面，避免把网络延迟误认为识别速度变化。"
  ],
  [
    "arduino-uno-q-4gb",
    "06-基于opencv",
    [
      "灰度与模糊",
      "边缘与轮廓",
      "四边形筛选"
    ],
    [
      "原始画面",
      "识别结果",
      "Web 展示"
    ],
    "矩形识别依赖连续的图像处理步骤。灰度与模糊帮助减少颜色和局部噪声的影响，边缘检测与形态学处理用于形成较连续的轮廓，随后才能对多边形进行筛选。",
    "四个顶点只能作为初步条件。画面中倾斜、遮挡和反光都可能改变轮廓，因此展示结果时保留原图与标注图的对应关系很重要。可以用相同画面逐步比较各阶段输出。"
  ],
  [
    "arduino-uno-q-4gb",
    "07-自定义ai",
    [
      "采集与标注",
      "训练与测试",
      "板端推理"
    ],
    [
      "数据划分",
      "指标观察",
      "部署验证"
    ],
    "自定义检测模型的效果首先受数据质量影响。采集时应覆盖不同背景、距离和光照，标注时保持类别与边界框标准一致。训练集和测试集分开，有助于观察模型对未见画面的表现。",
    "阅读损失曲线时需要结合验证指标和实际识别画面。训练损失下降只能说明优化过程在推进，部署前还应检查误检、漏检和板端推理表现，并记录所用模型版本。"
  ],
  [
    "frdm-mcxn947",
    "01-温湿度",
    [
      "DHT11 采样",
      "UART 数据",
      "BLE 广播"
    ],
    [
      "接收数据",
      "解析字段",
      "小程序显示"
    ],
    "温湿度链路跨越传感器、FRDM-MCXN947、ESP32-S3 和微信小程序。UART 承担板间数据传递，BLE 广播将数据送到移动端。每段都有独立的数据表示，接口约定决定了解析能否一致。",
    "例如 UART 中的温度和湿度使用整数缩放表达时，接收端应按照约定还原单位。联调可以先核对采样值，再比较串口帧、广播字段与页面显示，逐段检查数值是否一致。"
  ],
  [
    "ra4m2-sensor",
    "01-开箱",
    [
      "开发板外观",
      "接口位置",
      "引脚定义"
    ],
    [
      "板载器件",
      "通信接口",
      "传感外设"
    ],
    "第一次接触开发板时，先建立外观与功能的对应关系。板载按键、LED 和触摸模块适合用于小规模验证，扩展接口则为后续传感器实验提供连接入口。",
    "阅读引脚图时要同时核对连接器编号与 MCU 引脚名称。一个引脚可能支持多种复用功能，实际使用时还需结合工程里的引脚配置检查。"
  ],
  [
    "ra4m2-sensor",
    "02-补充",
    [
      "VS Code",
      "调试服务",
      "RA4M2"
    ],
    [
      "工程产物",
      "调试配置",
      "运行观察"
    ],
    "这份补充记录围绕 DAPLink 与 VS Code 的调试链路。编辑器、构建工具和调试服务分别负责不同环节，理解它们之间的关系有助于识别配置问题。",
    "调试前可以核对工程输出文件与编辑器引用路径是否一致。观察 LED 行为时还要确认引脚配置和电平极性，以免把显示现象误判为程序未运行。"
  ],
  [
    "ra4m2-sensor",
    "02-搭建vscode",
    [
      "编辑器",
      "Renesas 工具链",
      "工程构建"
    ],
    [
      "选择工程",
      "生成产物",
      "观察运行"
    ],
    "搭建开发环境时，编辑器负责工作区和任务入口，Renesas 工具链负责生成适用于目标板的工程产物。将构建与运行观察分开，可以更清楚地识别工具链和板级配置各自的问题。",
    "建议保留工程所用的工具链版本、构建配置和关键目录说明。切换示例工程时，重新核对当前工作区指向的工程，避免沿用其他示例的产物路径。"
  ],
  [
    "ra4m2-sensor",
    "03-ra工程",
    [
      "构建产物",
      "调试配置",
      "目标程序"
    ],
    [
      "检查引脚",
      "确认初始化",
      "观察行为"
    ],
    "本篇记录的几个问题分别涉及产物路径、调试连接和外设初始化。遇到程序表现异常时，可以先确认构建产物是否对应当前工程，再检查引脚配置与初始化流程。",
    "LED 和按键都可以作为观察点。LED 需要核对有效电平，按键还涉及机械抖动。记录预期行为和实际行为，有助于区分配置差异与应用逻辑问题。"
  ],
  [
    "ra4m2-sensor",
    "04-使用zephyr",
    [
      "应用代码",
      "设备树",
      "GPIO 驱动"
    ],
    [
      "板级配置",
      "构建工程",
      "LED 验证"
    ],
    "Zephyr 使用设备树描述硬件，应用通过统一的驱动接口访问外设。对于 LED 示例，节点定义、GPIO 配置与应用代码需要保持一致，才能让逻辑映射到实际硬件。",
    "阅读工程时可以先查看板级定义和应用配置，再观察主函数如何获取设备并检查就绪状态。这样能将板级差异与应用逻辑分开理解。"
  ],
  [
    "ra4m2-sensor",
    "05-zephyr",
    [
      "LED 工程",
      "周期翻转",
      "GPIO 输出"
    ],
    [
      "波形计算",
      "UART 输出",
      "接收观察"
    ],
    "两个工程分别展示周期性 GPIO 输出和 UART 数据输出。它们共享 Zephyr 的工程组织方式，但外设配置和运行结果不同。对照阅读有助于理解设备树、配置文件与应用入口的分工。",
    "LED 示例适合直接观察周期变化，UART 示例则需要查看串口输出。比较两者时，可以关注设备就绪检查、定时方式和输出数据的组织方法。"
  ]
];
const escapeXml = s => s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
function diagram(labels, caption) {
  const boxes = labels.map((label,i) => {
    const x = 22 + i*224;
    return `<rect x="${x}" y="44" width="190" height="72" rx="8" fill="#19323b" stroke="#69c5b7"/><text x="${x+95}" y="86" text-anchor="middle" fill="#e1f0ef" font-size="19">${escapeXml(label)}</text>` +
      (i<2 ? `<path d="M${x+190} 80 h29 l-7 -6 m7 6 l-7 6" fill="none" stroke="#83d9cc" stroke-width="2"/>` : "");
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 150" role="img"><rect width="680" height="150" rx="10" fill="#102029"/><text x="22" y="27" fill="#a6d5ce" font-size="14" font-family="sans-serif">${escapeXml(caption)}</text><g font-family="system-ui, sans-serif">${boxes}</g></svg>\n`;
}
for (const [series,prefix,first,second,p1,p2] of entries) {
  const dir = path.join("src/content/articles",series);
  const name = (await readdir(dir)).find(n => n.startsWith(prefix) && n.endsWith(".md"));
  if (!name) throw Error("Missing article: "+prefix);
  const file = path.join(dir,name);
  let body = await readFile(file,"utf8");
  const marker = "\n<!-- engineering-notes -->";
  if(body.includes(marker)) body = body.split(marker)[0];
  const key = name.split("-")[0] + "-" + Buffer.from(prefix).toString("hex").slice(0,20);
  const assetDir = path.join("public/media/notes",series,key);
  await mkdir(assetDir,{recursive:true});
  await writeFile(path.join(assetDir,"overview.svg"),diagram(first,"工程关系示意"));
  await writeFile(path.join(assetDir,"review.svg"),diagram(second,"观察顺序示意"));
  const url = "/media/notes/"+series+"/"+key;
  body = body.trimEnd()+marker+"\n\n## 工程理解与验证思路\n\n"+p1+"\n\n![工程关系示意]("+url+"/overview.svg)\n\n"+p2+"\n\n![观察顺序示意]("+url+"/review.svg)\n\n以上为根据正文整理的概念示意图。\n";
  await writeFile(file,body);
}
