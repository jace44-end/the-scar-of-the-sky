# 综合应用2：轩辕剑3-天之痕-模拟（期末作业三提交）

## 作业要求（26-27-1 数据结构课程设计大作业 · 作业三）

轩辕剑3-天之痕小游戏在线写代码：

1. 题目 1 ~ 15 **必做**；
2. 题目 16 ~ 18 **任选一个**。

涉及数据结构：链表、二叉树、图、查找、排序、哈希表、递归、队列、栈、索引、Fisher-Yates 洗牌、动态规划、深拷贝。

## 完成情况

本仓库已完成题目 1 ~ 15 全部必做题目，并完成选做题目 16（三选一要求已满足）。全部通过项目自带测试框架 `check.c` 验证：**通过 16 / 18**（17、18 为未选做的另两道选做题，保持未实现状态）。游戏联动编译（`game/native/bridge.c`）正常。

| 题号 | 名称 | 数据结构 / 算法 | 实现文件 | 核心函数 | 测试 |
| --- | --- | --- | --- | --- | --- |
| 01 | 封面选章 | 双向循环链表 | `linked_list/linked_list.c` | `init_cover`、`move_cover` | 通过 |
| 02 | 初得宝物 | 带头结点单链表、尾插、溢出检查 | `linked_list/linked_list.c` | `bag_add` | 通过 |
| 03 | 行囊用药 | 单链表按值删除与释放 | `linked_list/linked_list.c` | `bag_consume` | 通过 |
| 04 | 镜纹解封 | 二叉树镜像递归判断 | `tree/tree.c` | `is_symmetric` | 通过 |
| 05 | 如影随形 | 循环队列 | `queue/queue.c` | `enqueue`、`dequeue` | 通过 |
| 06 | 客栈十二级 | 递归（斐波那契型走法计数） | `stack/stack.c` | `stair_ways` | 通过 |
| 07 | 山路四十级 | 非递归 O(n)、O(1) 空间 | `stack/stack.c` | `stair_ways_fast` | 通过 |
| 08 | 听天由命 | Fisher–Yates 洗牌 | `sort/sort.c` | `shuffle` | 通过 |
| 09 | 赶往祭场 | 图 BFS 最短路径、前驱回溯 | `graph/graph.c` | `shortest_path` | 通过 |
| 10 | 保存游戏进度 | 深拷贝、失败回滚 | `linked_list/linked_list.c` | `save_game` | 通过 |
| 11 | 未了的心愿 | 顺序栈、编号表查重、失败保持原状 | `stack/stack.c` | `update_tasks` | 通过 |
| 12 | 公山梦的游戏 | 计数查找（猜数字阳阴提示，O(n)） | `search/search.c` | `get_hint` | 通过 |
| 13 | 谁在前面 | 直接插入排序、稳定保序 | `sort/sort.c` | `draw_order` | 通过 |
| 14 | 并肩作战 | 静态链表按时间归并（同刻动作优先） | `linked_list/linked_list.c` | `merge_cues` | 通过 |
| 15 | 斥候密报 | 哈希表（字节哈希、桶内头插/尾插） | `intel/intel.c` | `hash`、`insert`、`search` | 通过 |
| 16 | 往事如烟（选做） | 哈希式人物索引链表、上下文检索 | `memo/memo.c` | `memo_append`、`memo_find`、`memo_context` 等 | 通过 |
| 17 | 炼药炉 | 未选做 | `tree/tree.c` | — | 未实现 |
| 18 | 出村的路 | 未选做 | `road/road.c` | — | 未实现 |

## 运行方式

1. 双击工程根目录下的 `运行游戏.bat`，进入游戏页面；
2. 点击「课业」，选择对应题号即可查看要求、运行测试或游玩；
3. 也可单独编译测试某个模块，例如（Windows，使用项目自带编译器）：

```bat
runtime\gcc\bin\gcc.exe -std=c11 -O0 -DONLY=linked_list -include linked_list/save_probe.h check.c linked_list\linked_list.c linked_list\test_linked_list.c -lm -o check.exe
check.exe
```

其他模块把 `-DONLY=` 和目录名换成对应模块即可（`tree`、`queue`、`stack`、`sort`、`graph`、`search`、`intel`、`memo`）；`stack` 需加 `-DSTAIR_TRACE -finstrument-functions` 并使用 `-finstrument-functions` 编译目标文件。

## 说明

- 题目 17、18 属于选做题（16 ~ 18 三选一），本次已选做题目 16，故 17、18 保持未实现状态（`return -2`）。
- 工程自带 `runtime/`（编译器与 Python 运行时）及 `game/` 完整资源，clone 后可直接运行，无需额外安装环境。
- 按课程要求，实验报告位于 `doc/` 目录（报告模板格式），代码即本 git 仓库。
