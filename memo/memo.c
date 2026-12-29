#include "memo.h"

/* 16 往事如烟。接口、结构体和边界条件见 memo.h。 */
int memo_append(Memo *book, Dialogue line) {
    if (!book || book->size >= MEMO_CAP) return 0;
    if (line.speaker < 0 || line.speaker >= MEMO_ROLES) return 0;
    MemoNode *node = malloc(sizeof *node);
    if (!node) return 0;

    int id = book->size;
    book->lines[id] = line;
    node->id = id;
    node->next = book->head[line.speaker];
    book->head[line.speaker] = node;
    book->size = id + 1;
    return 1;
}

int memo_contains(const char *text, const char *word) {
    if (!word || !*word) return 1;   /* 空关键词匹配任意文本 */
    return strstr(text, word) != NULL;
}

int memo_find(const Memo *book, int speaker, int chapter, const char *word, int out[]) {
    if (!book) return 0;
    int count = 0;
    if (speaker == -1) {
        /* 倒序扫描原始表 */
        for (int id = book->size - 1; id >= 0; --id) {
            const Dialogue *d = &book->lines[id];
            if (chapter && d->chapter != chapter) continue;
            if (memo_contains(d->text, word)) out[count++] = id;
        }
    } else {
        if (speaker < 0 || speaker >= MEMO_ROLES) return 0;
        /* 沿人物链，头插顺序即新到旧 */
        for (const MemoNode *p = book->head[speaker]; p; p = p->next) {
            const Dialogue *d = &book->lines[p->id];
            if (chapter && d->chapter != chapter) continue;
            if (memo_contains(d->text, word)) out[count++] = p->id;
        }
    }
    return count;
}

void memo_context(const Memo *book, int id, int range[2]) {
    if (!book || id < 0 || id >= book->size) {
        range[0] = range[1] = id;
        return;
    }
    const Dialogue *base = &book->lines[id];
    int lo = id, hi = id;
    for (int k = 0; k < 2 && lo > 0; ++k) {
        const Dialogue *d = &book->lines[lo - 1];
        if (d->chapter != base->chapter || d->scene != base->scene) break;
        --lo;
    }
    for (int k = 0; k < 2 && hi + 1 < book->size; ++k) {
        const Dialogue *d = &book->lines[hi + 1];
        if (d->chapter != base->chapter || d->scene != base->scene) break;
        ++hi;
    }
    range[0] = lo;
    range[1] = hi;
}

void memo_clear(Memo *book) {
    if (!book) return;
    for (int r = 0; r < MEMO_ROLES; ++r) {
        MemoNode *p = book->head[r];
        while (p) {
            MemoNode *next = p->next;
            free(p);
            p = next;
        }
        book->head[r] = NULL;
    }
    book->size = 0;
}
