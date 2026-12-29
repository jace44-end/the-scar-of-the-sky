#include "sort.h"
#include <stdlib.h>

/* 排序与稳定分组。在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 08 听天由命。请自行实现 Fisher–Yates 洗牌。 */
void shuffle(int arr[], int n) {
    for (int i = n - 1; i > 0; --i) {
        int j = rand() % (i + 1);
        int tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
    }
}

/* 13 谁在前面。直接插入排序，按 y 从小到大排原下标，同高保持输入次序。 */
int draw_order(const int y[], int n, int order[]) {
    for (int i = 0; i < n; ++i)
        order[i] = i;

    for (int i = 1; i < n; ++i) {
        int cur = order[i];
        int j = i - 1;
        /* 严格大于才后移，保证相同高度时原次序不被打乱 */
        while (j >= 0 && y[order[j]] > y[cur]) {
            order[j + 1] = order[j];
            --j;
        }
        order[j + 1] = cur;
    }
    return n;
}
