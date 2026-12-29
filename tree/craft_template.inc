/* 17 神农鼎 · 照方炼药。内部数据结构与算法由你设计。 */
int make_plan(const Recipe recipes[], int recipe_count,
              const Item inventory[], int item_count,
              int target, int quantity, CraftPlan *plan) {
    /* TODO 仅拟定计划，不改动行囊。 */
    return -2;
}

/* 17 · 批量炼制（必做） */
int max_batch(const Recipe recipes[], int recipe_count,
              const Item inventory[], int item_count, int target, int limit) {
    /* TODO 返回库存允许的最大份数，不超过 limit。 */
    return -2;
}

/* 17 · 自动配药（选做） */
int auto_plan(const Formula recipes[], int recipe_count,
              const Item inventory[], int item_count, int target, int out[AUTO_STEPS]) {
    /* TODO 一味药有多张方子时，找出可行的开炉顺序。 */
    return -2;
}
