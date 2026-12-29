#include "intel.h"

/* 15 斥候密报
   桶内用 Keyword.next 连接不同的词，每个词用 reports 指向自己的编号链。
   试着依次插入 (神农鼎, 1)、(船舶, 6)、(神农鼎, 2)、(神农鼎, 1)。
   只写下面三个函数。结点创建、初始化和释放见 intel.h。 */

unsigned hash(const char *key) {
    /* TODO 从 0 开始，按 UTF-8 无符号字节逐步乘 31、加字节、模 TABLE_SIZE。 */
    return 0;
}

int insert(HashTable *table, const char *key, int id) {
    /* TODO 同桶不同词要头插，同词不同号要尾插，同词同号不重复。
       使用 new_keyword 和 new_report，确认分配成功后再修改原表。
       新增返回 1，重复返回 0，分配失败返回 -1。 */
    return -1;
}

const IntelNode *search(const HashTable *table, const char *key) {
    /* TODO 只沿目标桶的关键词链查找。命中时返回原编号链，未命中返回 NULL。 */
    return NULL;
}
