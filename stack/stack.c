#include "stack.h"

/* 栈与递归。在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 06 客栈十二级。用递归求解。 */
int stair_ways(int n) {
    if (n <= 1) return 1;
    return stair_ways(n - 1) + stair_ways(n - 2);
}

/* 07 山路四十级。另写一个非递归版本，保留上面的解法。 */
int stair_ways_fast(int n) {
    int prev2 = 1, prev1 = 1;  /* 0 级与 1 级的走法 */
    if (n <= 1) return 1;
    for (int i = 2; i <= n; ++i) {
        int cur = prev2 + prev1;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

/* 11 未了的心愿。先完成当前任务，再接取一组新嘱托。 */
int update_tasks(TaskStack *s, int done, const int next[], int n) {
    if (!s || n < 0 || (n > 0 && !next)) return -1;
    if (done < 0 || done > TASK_MAX_ID) return -1;

    int removed = 0;
    if (done != 0) {
        if (s->size == 0) return -1;
        if (s->data[s->size - 1] != done) return -1;  /* 只能完成当前栈顶 */
        removed = 1;
    }
    if (s->size - removed + n > TASK_CAP) return -1;  /* 更新后超过容量 */

    /* 用编号表检查新编号互异，且不得与操作前的任务重复（含本次完成的任务） */
    unsigned char seen[TASK_MAX_ID + 1] = {0};
    for (int i = 0; i < s->size; ++i) {
        if (seen[s->data[i]]) return -1;
        seen[s->data[i]] = 1;
    }
    for (int i = 0; i < n; ++i) {
        if (next[i] < 1 || next[i] > TASK_MAX_ID || seen[next[i]]) return -1;
        seen[next[i]] = 1;
    }

    /* 全部检查通过，一次性提交修改。
       next[0] 最先要做、应位于新栈顶，故按倒序依次入栈 */
    int base = s->size - removed;
    for (int i = 0; i < n; ++i)
        s->data[base + i] = next[n - 1 - i];
    s->size = base + n;
    return s->size > 0 ? s->data[s->size - 1] : 0;
}
