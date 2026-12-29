#include "search.h"
#include <stdio.h>

/* 查找与集合。在此实现接口，可添加 static 辅助函数。返回 int 的接口用 -2 表示尚未完成。 */

/* 12 公山梦的游戏 */
void get_hint(const char *secret, const char *guess, char result[]) {
    int a = 0;
    int sec_cnt[10] = {0}, guess_cnt[10] = {0};

    /* 先配对同位同值的数字，记为阳 A；其余按位计数 */
    for (int i = 0; secret[i] != '\0'; ++i) {
        if (secret[i] == guess[i]) {
            ++a;
        } else {
            ++sec_cnt[secret[i] - '0'];
            ++guess_cnt[guess[i] - '0'];
        }
    }

    /* 剩余数字中逐一配对同值异位，取两计数的较小者，记为阴 B */
    int b = 0;
    for (int d = 0; d < 10; ++d) {
        int paired = sec_cnt[d] < guess_cnt[d] ? sec_cnt[d] : guess_cnt[d];
        b += paired;
    }

    sprintf(result, "%dA%dB", a, b);
}
