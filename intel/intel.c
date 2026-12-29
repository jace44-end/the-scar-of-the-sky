#include "intel.h"

/* 15 斥候密报
   桶内用 Keyword.next 连接不同的词，每个词用 reports 指向自己的编号链。
   试着依次插入 (神农鼎, 1)、(船舶, 6)、(神农鼎, 2)、(神农鼎, 1)。
   只写下面三个函数。结点创建、初始化和释放见 intel.h。 */

unsigned hash(const char *key) {
    /* 从 0 开始，按 UTF-8 无符号字节逐步乘 31、加字节、模 TABLE_SIZE */
    unsigned h = 0;
    for (const unsigned char *p = (const unsigned char *)key; *p != '\0'; ++p)
        h = (31 * h + *p) % TABLE_SIZE;
    return h;
}

int insert(HashTable *table, const char *key, int id) {
    if (!table || !key) return -1;
    unsigned b = hash(key);

    /* 先在目标桶里找同内容的关键词 */
    Keyword *k = NULL;
    for (Keyword *p = table->buckets[b]; p != NULL; p = p->next) {
        if (strcmp(p->key, key) == 0) {
            k = p;
            break;
        }
    }

    if (k != NULL) {
        /* 已有词：编号重复返回 0，否则尾插到该词的编号链 */
        for (IntelNode *r = k->reports; r != NULL; r = r->next)
            if (r->id == id) return 0;

        IntelNode *node = new_report(id);
        if (node == NULL) return -1;
        if (k->reports == NULL) {
            k->reports = node;
        } else {
            IntelNode *t = k->reports;
            while (t->next != NULL) t = t->next;
            t->next = node;
        }
        return 1;
    } else {
        /* 新词：结点都创建成功后再接入桶头，失败时不改变原表 */
        Keyword *nk = new_keyword(key);
        IntelNode *nr = new_report(id);
        if (nk == NULL || nr == NULL) {
            free(nk);
            free(nr);
            return -1;
        }
        nk->reports = nr;
        nk->next = table->buckets[b];
        table->buckets[b] = nk;
        return 1;
    }
}

const IntelNode *search(const HashTable *table, const char *key) {
    if (!table || !key) return NULL;
    /* 只沿目标桶的关键词链按内容匹配 */
    for (Keyword *k = table->buckets[hash(key)]; k != NULL; k = k->next)
        if (strcmp(k->key, key) == 0)
            return k->reports;
    return NULL;
}
