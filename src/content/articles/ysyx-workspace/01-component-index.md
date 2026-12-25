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

本文保留仓库原文的章节与示例。原文见 [GitHub](https://github.com/sysuwilliam/ysyx-workbench/blob/master/init.sh)。

## "一生一芯"工程项目

这是"一生一芯"的工程项目. 通过运行
```bash
bash init.sh subproject-name
```
进行初始化, 具体请参考[实验讲义][lecture note].

[lecture note]: https://ysyx.oscc.cc/docs/

## init.sh 原文

以下脚本会修改工作区与 Git 记录，运行前请阅读其行为。

```bash
#!/bin/bash

# pick the rc file of the user's login shell
case `basename "$SHELL"` in
  zsh)  RCFILE=${ZDOTDIR:-$HOME}/.zshrc ;;
  bash) RCFILE=~/.bashrc ;;
  *)    RCFILE= ;;
esac

# usage: addenv env_name path
function addenv() {
  if [ -z "$RCFILE" ]; then
    echo "Unsupported shell $SHELL, please add the following environment variable manually:"
    echo "  $1=`readlink -f $2`"
    return
  fi
  touch $RCFILE
  sed -i --follow-symlinks -e "/^export $1=.*/d" $RCFILE
  echo "export $1=`readlink -f $2`" >> $RCFILE
  echo "Environment variable $1 has been added into $RCFILE."
  echo "Please run 'source $RCFILE' to let it take effect."
}

# usage: init repo branch directory trace [env]
# trace = true|false
function init() {
  if [ -d $3 ]; then
    echo "$3 is already initialized, skipping..."
    return
  fi

  while [ ! -d $3 ]; do
    git clone --depth 1 -b $2 git@github.com:$1.git $3
  done
  if [ -f "$3/.gitignore" ]; then
    ln -sf "../AGENTS.md" "$3/AGENTS.md"
    #Add '\n' if the last character isn't '\n'
    if [ -n "$(tail -c 1 "$3/.gitignore")" ]; then
      printf '\n' >> "$3/.gitignore"
    fi
    echo '!AGENTS.md' >> "$3/.gitignore"
  fi
  log="$1 `cd $3 && git log --oneline --no-abbrev-commit -n1`"$'\n'

  if [ $4 == "true" ] ; then
    rm -rf $3/.git
    git add -A $3
    git commit -am "$1 $2 initialized"$'\n\n'"$log"
  else
    sed -i -e "/^\/$3/d" .gitignore
    echo "/$3" >> .gitignore
    git add -A .gitignore
    git commit --no-verify --allow-empty -am "$1 $2 initialized without tracing"$'\n\n'"$log"
  fi

  if [ $5 ] ; then
    addenv $5 $3
  fi
}

case $1 in
  nemu)
    init NJU-ProjectN/nemu ics2024 nemu true NEMU_HOME
    ;;
  abstract-machine)
    init NJU-ProjectN/abstract-machine ics2026 abstract-machine true AM_HOME
    init NJU-ProjectN/fceux-am ics2021 fceux-am false
    ;;
  am-kernels)
    init NJU-ProjectN/am-kernels ics2026 am-kernels false
    ;;
  nanos-lite)
    init NJU-ProjectN/nanos-lite ics2021 nanos-lite true
    ;;
  navy-apps)
    init NJU-ProjectN/navy-apps ics2024 navy-apps false NAVY_HOME
    ;;
  nvboard)
    init NJU-ProjectN/nvboard master nvboard false NVBOARD_HOME
    ;;
  npc-chisel)
    if [ -d npc/playground ]; then
      echo "chisel repo is already initialized, skipping..."
    else
      rm -rf npc
      init OSCPU/chisel-playground master npc true NPC_HOME
    fi
    ;;
  npc)
    addenv NPC_HOME npc
    ;;
  ysyxSoC)
    init OSCPU/ysyxSoC 2607 ysyxSoC false
    ;;
  riscv-tests)
    init NJU-ProjectN/riscv-tests-am master riscv-tests false
    ;;
  riscv-arch-test)
    init NJU-ProjectN/riscv-arch-test-am main riscv-arch-test false
    ;;
  archbench)
    init OSCPU/archbench main archbench false BENCH_HOME
    ;;
  rt-thread)
    init NJU-ProjectN/rt-thread-am master rt-thread-am false
    ;;
  *)
    echo "Invalid input..."
    exit
    ;;
esac
```

[README 原文](https://github.com/sysuwilliam/ysyx-workbench/blob/master/README.md)
