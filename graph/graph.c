#include "graph.h"

/* 图。在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 09 赶往祭场。每次出队时用 visit_junction(u) 记录路口，供游戏回放。 */
int shortest_path(const Cave *g, int start, int end, int path[JUNCTIONS]) {
    int queue[JUNCTIONS], head = 0, tail = 0;
    int parent[JUNCTIONS], seen[JUNCTIONS] = {0};
    for (int i = 0; i < JUNCTIONS; ++i) parent[i] = -1;

    seen[start] = 1;
    queue[tail++] = start;
    int found = 0;
    while (head < tail) {
        int u = queue[head++];
        visit_junction(u);
        if (u == end) { found = 1; break; }
        for (int j = 0; j < g->degree[u]; ++j) {
            int v = g->adj[u][j];
            if (!seen[v]) {
                seen[v] = 1;
                parent[v] = u;
                queue[tail++] = v;
            }
        }
    }
    if (!found) return 0;

    int length = 0;
    for (int u = end; u != -1; u = parent[u]) path[length++] = u;
    for (int i = 0, j = length - 1; i < j; ++i, --j) {
        int tmp = path[i];
        path[i] = path[j];
        path[j] = tmp;
    }
    return length;
}
