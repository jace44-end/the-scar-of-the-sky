/* 每次游戏操作在独立进程执行。只序列化结点内容，指针不能跨进程传递。 */
#include "linked_list.h"
#include "tree.h"
#include "queue.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* 默认构建完整程序，课堂服务可以只链接本题所在模块。 */
#if !defined(GAME_linked_list) && !defined(GAME_tree) && !defined(GAME_queue) && !defined(GAME_stack) && !defined(GAME_sort) && !defined(GAME_graph) && !defined(GAME_search) && !defined(GAME_intel) && !defined(GAME_memo) && !defined(GAME_road)
#define GAME_linked_list
#define GAME_tree
#define GAME_queue
#define GAME_stack
#define GAME_sort
#define GAME_graph
#define GAME_search
#define GAME_intel
#define GAME_memo
#define GAME_road
#endif

#ifdef GAME_search
#include "../../search/search.h"
#endif

#ifdef GAME_stack
#include "../../stack/stack.h"
#ifdef STAIR_TRACE
/* 游戏复用通过测试的目标文件。实际对话无须采集调用记录。 */
void __cyg_profile_func_enter(void *f, void *p) { (void)f; (void)p; }
void __cyg_profile_func_exit(void *f, void *p) { (void)f; (void)p; }
#endif
#endif

#ifdef GAME_linked_list
#ifdef CLASSROOM_SAVE_PROBE
/* 测试和游戏链接同一个目标文件。游戏中不模拟内存不足。 */
SaveProbe classroom_save_probe;
#endif
/* 动作与音效各自连成一条链。按学生返回的头和 next 遍历，向画面返回原事件编号。 */
static int cues(int argc, char **argv) {
    int na=atoi(argv[2]), n=argc-3;
    if (n>256 || na<0 || na>n) return 1;
    Cue pool[256];
    for(int i=0;i<n;i++)
        pool[i]=(Cue){atoi(argv[i+3]),i+1==na||i+1==n ? -1 : i+1};
    int p=merge_cues(pool,na?0:-1,na<n?na:-1);
    putchar('[');
    for(int i=0;i<n;i++) {
        if(p<0 || p>=n || pool[p].tick!=atoi(argv[p+3])) return 1;
        printf("%s%d",i?",":"",p);
        p=pool[p].next;
    }
    if(p!=-1) return 1;
    puts("]");
    return 0;
}

static int cover(int selected, int delta) {
    const int order[]={0,1,2,3};
    ChapterMenu menu={0};
    if (init_cover(&menu,order,4)!=0 || menu.current!=&menu.nodes[0]) return 1;
    menu.current=&menu.nodes[selected];
    int id=move_cover(&menu,delta<0?LEFT:RIGHT);
    if (id<0 || id>=4 || menu.current!=&menu.nodes[id]) return 1;
    printf("{\"selected\":%d,\"links\":[",id);
    for (int i=0;i<4;i++) {
        Chapter *p=&menu.nodes[i];
        if (p->id!=i || p->prev!=&menu.nodes[(i+3)%4] || p->next!=&menu.nodes[(i+1)%4]) return 1;
        printf("%s[%d,%d]",i?",":"",p->prev->id,p->next->id);
    }
    puts("]}");
    return 0;
}

static int write_rows(const BagNode *head) {
    putchar('[');
    int count=0;
    for(const BagNode *p=head->next;p;p=p->next) {
        if (++count>5) return 0;
        printf("%s[%d,%d]",count==1?"":",",p->itemId,p->quantity);
    }
    putchar(']');
    return 1;
}

static int read_pack(BagNode *head, int n, char **pack) {
    BagNode *tail=head, *found[5]={0};
    for(int i=0;i<n;i++) {
        int id=atoi(pack[i]);
        if(id<0 || id>=5) return 1;
        if(!found[id]) {
            BagNode *p=calloc(1,sizeof *p);
            if(!p) return 1;
            p->itemId=id;
            tail->next=found[id]=p;
            tail=p;
        }
        found[id]->quantity++;
    }
    return 0;
}

static void drop_pack(BagNode *head) {
    while(head->next) {
        BagNode *p=head->next;
        head->next=p->next;
        free(p);
    }
}

static int update_bag(int consume, int item, int n, char **pack) {
    BagNode head={0};
    if(read_pack(&head,n,pack)) return 1;
    printf("{\"before\":");
    if(!write_rows(&head)) return 1;
    int ok=consume ? bag_consume(&head,item,1) : bag_add(&head,item,1);
    if(ok!=1) return 1;
    printf(",\"after\":");
    if(!write_rows(&head)) return 1;
    puts("}");
    drop_pack(&head);
    return 0;
}

/* 每次仅向 C 传入当前进度和选中的原存档。其余槽位不参与覆盖。 */
static int read_state(GameState *s, int argc, char **argv, int *i) {
    if (argc-*i<9) return 1;
    s->scene=atoi(argv[(*i)++]); s->stage=atoi(argv[(*i)++]);
    s->dir=atoi(argv[(*i)++]); s->hp=atoi(argv[(*i)++]); s->mp=atoi(argv[(*i)++]);
    s->x=strtod(argv[(*i)++],NULL); s->y=strtod(argv[(*i)++],NULL);
    s->seconds=(unsigned)strtoul(argv[(*i)++],NULL,10);
    int n=atoi(argv[(*i)++]);
    if (n<0 || n>64 || argc-*i<n || read_pack(&s->bag,n,argv+*i)) return 1;
    *i+=n;
    return 0;
}

static int snapshot(int argc, char **argv) {
    SaveSlot slots[SAVE_COUNT]={0};
    GameState live={0};
    int index=atoi(argv[2]), pos=3;
    if (index<0 || index>=SAVE_COUNT || read_state(&live,argc,argv,&pos)) return 1;
    SaveSlot *dst=&slots[index];
    if (pos<argc) {
        if (read_state(&dst->state,argc,argv,&pos)) return 1;
        dst->used=1;
    }
    if (pos!=argc || save_game(dst,&live)!=1 || dst->used!=1) return 1;
    GameState *s=&dst->state;
    /* 先释放游戏行囊，验证存档能独立使用。 */
    int count=0;
    for (BagNode *p=s->bag.next;p;p=p->next) {
        if (++count>5) return 1;
        for (BagNode *q=live.bag.next;q;q=q->next) if (p==q) return 1;
    }
    drop_pack(&live.bag);
    printf("{\"state\":[%d,%d,%d,%d,%d,%.17g,%.17g,%u],\"items\":",
           s->scene,s->stage,s->dir,s->hp,s->mp,s->x,s->y,s->seconds);
    if (!write_rows(&s->bag)) return 1;
    puts("}");
    drop_pack(&s->bag);
    return 0;
}

#endif

#ifdef GAME_tree
#include "../../tree/craft_demo.h"

static void print_items(const Item items[], int n) {
    putchar('[');
    for (int i = 0; i < n; ++i)
        printf("%s[%d,%d]", i ? "," : "", items[i].id, items[i].quantity);
    putchar(']');
}

/* 先单独试甲方，再试只让清心露用甲方的整张药方。最后交给学生自由选方。
   对照试验与自由配药均调用同一份 C 代码，不假定学生内部的搜索顺序。 */
static int craft_auto(void) {
    const Formula first_only[]={alt_formula[0],alt_formula[2],alt_formula[3]};
    int trial[AUTO_STEPS]={0}, actual[AUTO_STEPS]={0};
    int first=auto_plan(first_only,3,alt_stock,4,2,trial);
    if(first!=1 || trial[0]!=0) return 2;
    int blocked=auto_plan(first_only,3,alt_stock,4,1,trial);
    int n=auto_plan(alt_formula,4,alt_stock,4,1,actual);
    if(blocked!=0 || n!=3) return 2;
    printf("{\"ok\":1,\"trial\":%d,\"blocked\":%d,\"rules\":[",first,blocked);
    for(int i=0;i<n;i++) printf("%s%d",i?",":"",actual[i]);
    puts("]}");
    return 0;
}

static int craft_trial(int scenario) {
    if (scenario == 5) return craft_auto();
    if (scenario < 0 || scenario > 4) return 2;
    CraftPlan p = {0};
    const Item *bag = scenario==4 ? batch_stock : craft_stock[scenario];
    int amount = scenario==4 ? max_batch(craft_formula, CRAFT_FORMULA_COUNT, bag,
                                         CRAFT_STOCK_COUNT, 1, BATCH_LIMIT) : 1;
    if(amount<1 || amount>BATCH_LIMIT) return 2;
    int result = make_plan(craft_formula, CRAFT_FORMULA_COUNT, bag, CRAFT_STOCK_COUNT, 1, amount, &p);
    if ((result != 0 && result != 1) || (unsigned)p.consume_count > MAX_ITEMS ||
        (unsigned)p.step_count > MAX_ITEMS || (unsigned)p.missing_count > MAX_ITEMS) return 2;
    printf("{\"ok\":%d,\"inventory\":", result);
    print_items(bag, CRAFT_STOCK_COUNT);
    printf(",\"consume\":"); print_items(p.consume, p.consume_count);
    printf(",\"steps\":"); print_items(p.steps, p.step_count);
    printf(",\"missing\":"); print_items(p.missing, p.missing_count);
    printf(",\"recipes\":[");
    for (int i = 0; i < (int)CRAFT_FORMULA_COUNT; ++i) {
        Recipe r = craft_formula[i];
        printf("%s[%d,%d,%d]", i ? "," : "", r.product, r.material, r.quantity);
    }
    puts("]}");
    return 0;
}

static int mirror(char **marks) {
    TreeNode nodes[15] = {0};
    for(int i=0;i<15;i++) nodes[i].value=atoi(marks[i]);
    for(int i=1;i<15;i++){
        if(nodes[i].value<0) continue;
        TreeNode *parent=&nodes[(i-1)/2];
        if(i%2) parent->left=&nodes[i];
        else parent->right=&nodes[i];
    }
    bool match=is_symmetric(&nodes[0]);
    printf("{\"symmetric\":%s,\"marks\":[",match?"true":"false");
    for(int i=0;i<15;i++){
        if(i && nodes[i].value>=0){
            TreeNode *p=&nodes[(i-1)/2];
            if((i%2?p->left:p->right)!=&nodes[i])return 1;
        }
        printf("%s%d",i?",":"",nodes[i].value);
    }
    puts("]}");
    return 0;
}

#endif

#ifdef GAME_queue
/* 只传有效槽。入队和出队函数负责移动指针，输出含实际出队的坐标及剩余足迹。 */
static int footprint(int argc, char **v) {
    if (argc<5 || (argc-5)%2) return 1;
    int front=atoi(v[2]), n=atoi(v[3]), keep=atoi(v[4]), total=(argc-5)/2;
    if (front<0 || front>=CAPACITY || n<0 || total<n || total>CAPACITY || keep<0) return 1;
    TrailQueue q={.front=front,.size=n,.rear=(front+n)%CAPACITY};
    for (int i=0;i<total;i++) {
        Position p={atoi(v[5+2*i]),atoi(v[6+2*i])};
        if (i<n) q.data[(front+i)%CAPACITY]=p;
        else if (enqueue(&q,p)!=1 || q.size!=i+1 || q.front!=front ||
                 q.rear!=(front+i+1)%CAPACITY) return 1;
    }
    printf("{\"taken\":[");
    for(int i=0; i<total-keep; i++) {
        Position p={-1,-1};
        if (dequeue(&q,&p)!=1 || q.front!=(front+i+1)%CAPACITY ||
            q.size!=total-i-1 || q.rear!=(front+total)%CAPACITY) return 1;
        printf("%s[%d,%d]",i?",":"",p.x,p.y);
    }
    printf("],\"front\":%d,\"rear\":%d,\"points\":[",q.front,q.rear);
    for (int i=0;i<q.size;i++) {
        Position p=q.data[(q.front+i)%CAPACITY];
        printf("%s[%d,%d]",i?",":"",p.x,p.y);
    }
    puts("]}");
    return 0;
}

#endif

#ifdef GAME_sort
#include "../../sort/sort.h"
enum { LOTS=6 };

/* 一次执行一批三人位置，行走时无需逐帧创建进程。 */
static int layers(int argc, char **argv) {
    if ((argc-2)%3) return 1;
    putchar('[');
    for (int i=2;i<argc;i+=3) {
        int y[]={atoi(argv[i]),atoi(argv[i+1]),atoi(argv[i+2])}, order[]={-1,-1,-1};
        if (draw_order(y,3,order)!=3) return 1;
        printf("%s[%d,%d,%d]",i==2?"":",",order[0],order[1],order[2]);
    }
    puts("]");
    return 0;
}

/* 每局在独立进程中运行。只初始化随机种子，由 shuffle 选择下标并完成交换。 */
static int draw_lots(unsigned seed) {
    int sticks[LOTS];
    for (int i=0; i<LOTS; ++i) sticks[i]=i;
    srand(seed);
    shuffle(sticks, LOTS);
    putchar('[');
    for (int i=0; i<LOTS; ++i) printf("%s%d", i?",":"", sticks[i]);
    puts("]");
    return 0;
}
#endif

#ifdef GAME_graph
#include "../../graph/graph.h"
static int visits[JUNCTIONS], used;
void visit_junction(int u) {
    if (used >= JUNCTIONS) exit(1);
    visits[used++] = u;
}

/* 路网由画面上的通道生成，按端点成对传入。 */
static int grotto_path(int argc, char **argv) {
    if (argc < 5 || (argc - 5) % 2) return 1;
    Cave g = {.n = atoi(argv[2])};
    int start = atoi(argv[3]), end = atoi(argv[4]);
    if (g.n < 1 || g.n > JUNCTIONS || start < 0 || end < 0 || start >= g.n || end >= g.n) return 1;
    for (int i = 5; i < argc; i += 2) {
        int a = atoi(argv[i]), b = atoi(argv[i+1]);
        if (a < 0 || b < 0 || a == b || a >= g.n || b >= g.n ||
            g.degree[a] >= JUNCTIONS || g.degree[b] >= JUNCTIONS) return 1;
        g.adj[a][g.degree[a]++] = b;
        g.adj[b][g.degree[b]++] = a;
    }
    int path[JUNCTIONS] = {0};
    int n = shortest_path(&g, start, end, path);
    if (n < 0 || n > g.n) return 1;
    printf("{\"order\":[");
    for (int i = 0; i < used; ++i) printf("%s%d", i ? "," : "", visits[i]);
    printf("],\"path\":[");
    for (int i = 0; i < n; ++i) printf("%s%d", i ? "," : "", path[i]);
    puts("]}");
    return 0;
}
#endif

#ifdef GAME_stack
/* 每组参数是完成编号、接取数量和依次要做的各项。回传 C 的每一步。 */
static int task_frames(int argc, char **argv) {
    TaskStack stack = {0};
    putchar('[');
    for (int i = 2; i < argc;) {
        if (i + 2 > argc) return 1;
        if (i > 2) putchar(',');
        int done = atoi(argv[i++]);
        int n = atoi(argv[i++]), next[TASK_CAP];
        if (n < 0 || n > TASK_CAP || n > argc-i) return 1;
        for (int j = 0; j < n; ++j) next[j] = atoi(argv[i++]);
        int current = update_tasks(&stack, done, n ? next : NULL, n);
        if (current < 0 || stack.size < 0 || stack.size > TASK_CAP) return 1;
        printf("{\"current\":%d,\"tasks\":[", current);
        for (int j = 0; j < stack.size; ++j) printf("%s%d", j ? "," : "", stack.data[j]);
        printf("]}");
    }
    puts("]");
    return 0;
}
#endif

#ifdef GAME_intel
#include "../../intel/intel.h"

/* 关键词留在 UTF-8 源码内。命令行只传数字，避免 Windows 代码页改写中文。 */
static const char *const terms[] = {"神农鼎", "船舶", "斥候"};

static int intel_frames(int argc, char **argv) {
    if (argc < 4 || argc > 66 || argc % 2) return 1;
    HashTable table;
    init_table(&table);
    putchar('[');
    for (int i = 2; i < argc; i += 2) {
        int word = atoi(argv[i]), id = atoi(argv[i+1]);
        if (word < 0 || word > 1 || id <= 0) return 1;
        unsigned bucket = hash(terms[word]);
        if (bucket >= TABLE_SIZE) return 1;
        int added = insert(&table,terms[word],id);
        if (added != 0 && added != 1) return 1;
        printf("%s{\"bucket\":%u,\"added\":%d,\"chain\":[",i==2?"":",",bucket,added);
        int n = 0;
        for (const Keyword *k = table.buckets[bucket]; k; k = k->next) {
            int code = !strcmp(k->key,terms[0]) ? 0 : !strcmp(k->key,terms[1]) ? 1 : -1;
            if (code < 0 || n >= 2) return 1;
            printf("%s%d",n++ ? "," : "",code);
        }
        printf("],\"lists\":[");
        for (int q = 0; q < 3; ++q) {
            printf("%s[",q ? "," : "");
            int count = 0;
            for (const IntelNode *r = search(&table,terms[q]); r; r = r->next) {
                if (count >= 32) return 1;
                printf("%s%d",count++ ? "," : "",r->id);
            }
            putchar(']');
        }
        printf("]}");
    }
    clear_table(&table);
    puts("]");
    return 0;
}
#endif

#ifdef GAME_memo
#include "memo_bridge.h"
#endif

#ifdef GAME_road
#include "road_bridge.h"
#endif

int main(int argc,char **argv) {
#ifdef GAME_road
    if (argc==2 && !strcmp(argv[1],"road")) return road_report(0);
    if (argc==2 && !strcmp(argv[1],"cut")) return road_report(1);
#endif
#ifdef GAME_memo
    if (argc == 2 && !strcmp(argv[1],"memo")) return memo_query();
#endif
#ifdef GAME_intel
    if (argc>=2 && !strcmp(argv[1],"intel")) return intel_frames(argc,argv);
#endif
#ifdef GAME_graph
    if (argc >= 2 && !strcmp(argv[1], "grotto")) return grotto_path(argc,argv);
#endif
    if(argc==2 && !strcmp(argv[1],"--probe")) return 0;
#ifdef GAME_search
    if(argc==4 && !strcmp(argv[1],"guess")) {
        if(strlen(argv[2])!=4 || strlen(argv[3])!=4 ||
           strspn(argv[2],"0123456789")!=4 || strspn(argv[3],"0123456789")!=4) return 1;
        char result[HINT_CAP];
        memset(result,'?',sizeof result);
        get_hint(argv[2],argv[3],result);
        if(result[0]<'0' || result[0]>'4' || result[1]!='A' ||
           result[2]<'0' || result[2]>'4' || result[3]!='B' || result[4]!='\0') return 1;
        printf("{\"yang\":%d,\"yin\":%d}\n",result[0]-'0',result[2]-'0');
        return 0;
    }
#endif
#ifdef GAME_sort
    if(argc>=5 && !strcmp(argv[1],"layers")) return layers(argc,argv);
    if(argc==3 && !strcmp(argv[1],"shuffle")) return draw_lots((unsigned)strtoul(argv[2],NULL,10));
#endif
#ifdef GAME_stack
    if(argc>=4 && !strcmp(argv[1],"tasks")) return task_frames(argc,argv);
    if(argc==2 && (!strcmp(argv[1],"stairs") || !strcmp(argv[1],"stairs_fast"))) {
        int ways = !strcmp(argv[1],"stairs") ? stair_ways(12) : stair_ways_fast(40);
        printf("{\"ways\":%d}\n",ways);
        return 0;
    }
#endif
#ifdef GAME_queue
    if(argc>=5 && !strcmp(argv[1],"trail")) return footprint(argc,argv);
#endif
#ifdef GAME_tree
    if(argc==3 && !strcmp(argv[1],"craft")) return craft_trial(atoi(argv[2]));
    if(argc==17 && !strcmp(argv[1],"mirror")) return mirror(argv+2);
#endif
#ifdef GAME_linked_list
    if(argc>=3 && !strcmp(argv[1],"cues")) return cues(argc,argv);
    if(argc>=3 && !strcmp(argv[1],"snapshot")) return snapshot(argc,argv);
    if(argc==4 && !strcmp(argv[1],"cover")) {
        int sel=atoi(argv[2]);
        if(sel>=0 && sel<4) return cover(sel,atoi(argv[3]));
    }
    if(argc>=3 && (!strcmp(argv[1],"chest") || !strcmp(argv[1],"consume")))
        return update_bag(!strcmp(argv[1],"consume"),atoi(argv[2]),argc-3,argv+3);
#endif
    return 2;
}
