# 综合应用2：轩辕剑3-天之痕-模拟（作业提交）

## 作业要求

轩辕剑3-天之痕小游戏在线写代码，完成以下题目：

1. 任选题目 1 到题目 3 中的 1 道练习；
2. 完成题目 4 ~ 题目 8。

## 完成情况

本仓库已完成上述全部要求，并额外完成题目 9、10、16。所有题目均通过项目自带测试框架 `check.c` 验证，游戏联动编译（`bridge.c`）正常。

| 题号 | 名称 | 所属要求 | 实现文件 | 核心函数 | 测试 |
| --- | --- | --- | --- | --- | --- |
| 01 | 封面选章 | (1) 选做（三选一） | `linked_list/linked_list.c` | `init_cover`、`move_cover`（双向循环链表） | 通过 |
| 02 | 初得宝物 | (1) 选做（三选一） | `linked_list/linked_list.c` | `bag_add`（单链表添加，含溢出检查） | 通过 |
| 03 | 行囊用药 | (1) 选做（三选一） | `linked_list/linked_list.c` | `bag_consume`（单链表删除结点） | 通过 |
| 04 | 镜纹解封 | (2) 必做 | `tree/tree.c` | `is_symmetric`（二叉树镜像递归） | 通过 |
| 05 | 如影随形 | (2) 必做 | `queue/queue.c` | `enqueue`、`dequeue`（循环队列） | 通过 |
| 06 | 客栈十二级 | (2) 必做 | `stack/stack.c` | `stair_ways`（递归） | 通过 |
| 07 | 山路四十级 | (2) 必做 | `stack/stack.c` | `stair_ways_fast`（O(n) 非递归循环） | 通过 |
| 08 | 听天由命 | (2) 必做 | `sort/sort.c` | `shuffle`（Fisher–Yates 洗牌） | 通过 |
| 09 | 赶往祭场 | 额外完成 | `graph/graph.c` | `shortest_path`（BFS 最短路径） | 通过 |
| 10 | 保存游戏进度 | 额外完成 | `linked_list/linked_list.c` | `save_game`（行囊深拷贝 + 失败回滚） | 通过 |
| 16 | 往事如烟 | 额外完成 | `memo/memo.c` | `memo_append`、`memo_contains`、`memo_find`、`memo_context`、`memo_clear` | 通过 |

## 运行方式

1. 双击工程根目录下的 `运行游戏.bat`，进入游戏页面；
2. 点击「课业」，选择对应题号即可查看要求、运行测试或游玩；
3. 也可单独编译测试某个模块，例如（Windows，使用项目自带编译器）：

```bat
runtime\gcc\bin\gcc.exe -std=c11 -O0 -DONLY=linked_list -include linked_list/save_probe.h check.c linked_list\linked_list.c linked_list\test_linked_list.c -lm -o check.exe
check.exe
```

其他模块把 `-DONLY=` 和目录名换成对应模块即可（`tree`、`queue`、`stack`、`sort`、`graph`、`memo`）；`stack` 需加 `-DSTAIR_TRACE -finstrument-functions` 并使用 `-finstrument-functions` 编译目标文件。

## 说明

- 题目 11、13、14、17、18 属于第四至六章，本次作业未要求，保持未实现状态（`return -2`）。
- 工程自带 `runtime/`（编译器与 Python 运行时）及 `game/` 完整资源，clone 后可直接运行，无需额外安装环境。
