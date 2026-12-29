#include "linked_list.h"
#include <stdlib.h>
#include <limits.h>

/* 链表。在此实现接口，可添加 static 辅助函数。-2 表示尚未完成。 */

/* 01 封面选章，建立双向循环链表 */
int init_cover(ChapterMenu *menu, const int order[], int n) {
    if (!menu) return -1;
    if (n == 0) {
        menu->current = NULL;
        return -1;
    }
    /* 用 nodes[编号] 建环，按 order 给出的左右次序连接 */
    for (int i = 0; i < n; ++i) {
        int id = order[i];
        Chapter *node = &menu->nodes[id];
        node->id = id;
        node->prev = &menu->nodes[order[(i + n - 1) % n]];
        node->next = &menu->nodes[order[(i + 1) % n]];
    }
    menu->current = &menu->nodes[order[0]];
    return order[0];
}

/* 01 封面选章，响应左右方向键 */
int move_cover(ChapterMenu *menu, RingOp direction) {
    if (!menu || !menu->current) return -1;
    menu->current = (direction == LEFT) ? menu->current->prev : menu->current->next;
    return menu->current->id;
}

/* 02 初得宝物。带头结点的单链表，先查找，再决定合并还是尾插。 */
int bag_add(BagNode *head, int itemId, int quantity) {
    if (head == NULL || itemId < 0 || quantity <= 0) {
        return 0;
    }

    BagNode *current = head;
    while (current->next != NULL) {
        current = current->next;
        if (current->itemId == itemId) {
            if (current->quantity > INT_MAX - quantity) return 0;  /* 数量溢出 */
            current->quantity += quantity;
            return 1;
        }
    }

    BagNode *newNode = malloc(sizeof(BagNode));
    if (newNode == NULL) {
        return 0;
    }
    newNode->itemId = itemId;
    newNode->quantity = quantity;
    newNode->next = NULL;
    current->next = newNode;
    return 1;
}

/* 03 行囊用药。消耗指定数量，用完时删除并释放结点。 */
int bag_consume(BagNode *head, int itemId, int quantity) {
    if (!head || itemId < 0 || quantity <= 0) return 0;

    BagNode *prev = head, *cur = head->next;
    while (cur) {
        if (cur->itemId == itemId) {
            if (cur->quantity < quantity) return 0;
            cur->quantity -= quantity;
            if (cur->quantity == 0) {
                prev->next = cur->next;
                free(cur);
            }
            return 1;
        }
        prev = cur;
        cur = cur->next;
    }
    return 0;
}

/* 10 保存游戏进度。复制人物状态和整条行囊链表，失败时保留原存档。 */
int save_game(SaveSlot *slot, const GameState *current) {
    if (!slot || !current) return 0;

    /* 先把行囊逐个分配到一条新链，全部成功后才替换旧存档 */
    BagNode stub = {0};
    BagNode *tail = &stub;
    for (const BagNode *p = current->bag.next; p; p = p->next) {
        BagNode *node = malloc(sizeof *node);
        if (!node) {
            while (stub.next) {
                BagNode *next = stub.next->next;
                free(stub.next);
                stub.next = next;
            }
            return 0;
        }
        node->itemId = p->itemId;
        node->quantity = p->quantity;
        node->next = NULL;
        tail->next = node;
        tail = node;
    }

    /* 释放旧存档的数据结点，不碰内嵌头结点 */
    BagNode *old = slot->state.bag.next;
    while (old) {
        BagNode *next = old->next;
        free(old);
        old = next;
    }

    /* 复制标量状态，挂上新链 */
    GameState copy = *current;
    copy.bag.next = stub.next;
    slot->state = copy;
    slot->used = 1;
    return 1;
}

/* 14 并肩作战。按 tick 非递减归并两条静态链，同刻动作链优先，各链内部保序。 */
int merge_cues(Cue pool[], int action, int sound) {
    if (action < 0) return sound;
    if (sound < 0) return action;

    int head = -1, tail = -1;
    int a = action, b = sound;

    while (a >= 0 && b >= 0) {
        int pick;
        /* 同刻时取动作链结点（<= 保证动作优先），各链内部天然保序 */
        if (pool[a].tick <= pool[b].tick) {
            pick = a;
            a = pool[a].next;
        } else {
            pick = b;
            b = pool[b].next;
        }
        if (head < 0)
            head = pick;
        else
            pool[tail].next = pick;
        tail = pick;
    }

    /* 把未取完的那条链整体接到尾部 */
    int rest = (a >= 0) ? a : b;
    if (tail < 0)
        head = rest;
    else
        pool[tail].next = rest;

    return head;
}
