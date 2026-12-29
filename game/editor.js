/* 离线课堂编辑器。文件读取、原子保存和编译均由本机课堂服务完成。 */
function courseCodeContext(text, position) {
 let mode='code';
 for(let i=0;i<position;i++){
  const ch=text[i],next=i+1<position?text[i+1]:'';
  if(mode==='line'){if(ch==='\n')mode='code';continue}
  if(mode==='block'){if(ch==='*'&&next==='/'){mode='code';i++}continue}
  if(mode==='string'||mode==='character'){
   if(ch==='\\'){i++;continue}
   if(ch===(mode==='string'?'"':"'"))mode='code';
   continue;
  }
  if(ch==='/'&&next==='/'){mode='line';i++}
  else if(ch==='/'&&next==='*'){mode='block';i++}
  else if(ch==='"')mode='string';
  else if(ch==="'")mode='character';
 }
 return mode;
}

// 返回一次原生编辑所需的替换范围和光标位置，保留浏览器的撤销/重做。
function courseEditAction(text, start, end, key) {
 const pairs={'(':')','[':']','{':'}'},code=courseCodeContext(text,start)==='code';
 if(key==='Enter'){
  const line=text.slice(0,start).split('\n').at(-1),indent=line.match(/^[ \t]*/)[0];
  const opens=code&&line.trimEnd().endsWith('{');
  const right=opens?/^[ \t]*}/.exec(text.slice(end)):null;
  const insertion='\n'+indent+(opens?'    ':'');
  return {from:start,to:right?end+right[0].length-1:end,
   text:insertion+(right?'\n'+indent:''),cursor:start+insertion.length};
 }
 if(!code)return null;
 if(pairs[key]&&(start!==end||!text[end]||/[\s)\]};,:]/.test(text[end]))){
  return {from:start,to:end,text:key+text.slice(start,end)+pairs[key],cursor:start+1,
   selectionEnd:start!==end?end+1:start+1};
 }
 if(start!==end)return null;
 if(Object.values(pairs).includes(key)&&text[start]===key)return {skip:true,cursor:start+1};
 if(key==='Backspace'&&pairs[text[start-1]]===text[start]&&start>0&&text[start]){
  return {from:start-1,to:start+1,text:'',cursor:start-1};
 }
 return null;
}

function createCourseEditor(options) {
 const isMac=/Mac|iPhone|iPad/.test(navigator.userAgentData?.platform||navigator.platform);
 const saveShortcut=isMac?'⌘ S':'Ctrl S',runShortcut=isMac?'⌘ ↵':'Ctrl Enter';
 const exerciseCode=n=>String(n).padStart(2,'0');
 const tasks = {
  18:{structures:['单链表','数组'],title:'来时路',functions:['road_reverse','road_summary','road_pick','road_study','road_cut'],brief:'这一路，谁说的话最多？把行记整理成一段能播放的片尾。',steps:[
   '在 road/road.c 原地反转最新在前的事件链。其余函数只读正序链。',
   '地点按初次到达排列。统计到访次数、停留秒数，记录每个人说了几句、第一句和最后一句。',
   '每章先留一句，再按权重补至最多 12 句。同权取早，按时间播放。仅到达的记录不入选。',
   '汇总 18 道题的通过和运行记录。选做 90 秒剪辑，在保留各章的前提下使权重之和最大。'
  ],result:'按 Esc 回到游戏，打开「来时路」，播放到片尾。'},
  17:{structures:['数组'],title:'神农鼎 · 照方炼药',functions:['make_plan','max_batch','auto_plan'],brief:'师伯母的方子里，药引本身也要炼。照方核对行囊，交出一份能直接开炉的计划。',steps:[
   '在 tree/tree.c 中实现两项必做和一项选做。查看「接口定义 .h」末尾的输入、输出和错误约定。数据结构和算法由你选择。',
   '必做一 · make_plan　新炼 quantity 份 target。每条配方写明炼一份成品所需的一种材料，同一成品的各条要求都要满足。输入没有排序。',
   '行囊里的成丹留着，其他材料优先用库存。同一份材料只取一次。没有配方的原料只能从行囊取。',
   '可炼返回 1。consume 列出实际取用量，steps 列出新炼量。材料备齐后才能开炉，各自独立的两炉谁先谁后都行。',
   '缺料返回 0。只在 missing 中列齐全部原料缺口。不得改动输入。三张表都按编号合并，写好对应的条数。',
   '例如清心露需要两份百草液，已有一份，只须再炼一份。若清心露本身已备好，连这一炉也省了。',
   'R 条配方、I 条库存、V 个物品编号。时间不超过 O((R+I+V)²)，额外空间 O(R+I+V)。',
   '必做二 · max_batch　返回 0 到 limit 之间能新炼的最大份数。每次试算都从原行囊开始，不能逐份尝试。',
   '选做 · auto_plan　同一种药可有不同配方。用现有行囊新炼一份目标，按开炉顺序写出所选药方下标。无解返回 0，保留 −2 可暂缓。',
   '自动配药用独立的小药方。甲方要雪莲和月露，乙方要百草液和月露。灵元散也需要雪莲，只有一朵时该留给谁？'
  ],result:'按 Esc 观看逐炉演示，再试试批量炼制和自动配药。试用行囊不会消耗存档中的物品。'},
  1: {structures:['双向循环链表'],title:'封面选章', functions:['init_cover','move_cover'], brief:'建立双向循环链表，让四个章目首尾相连。', steps:['按 order 的顺序连接结点，current 指向首项。','左右移动只改变 current，返回新的章目编号。','空菜单返回 -1；单结点的前驱和后继均为自身。'], result:'返回封面，按左、右键选择章节。'},
  2: {structures:['单链表'],title:'初得宝物', functions:['bag_add'], brief:'为带头结点的行囊链表添加物品。', steps:['已有物品累加数量，保留结点与顺序。','新物品分配结点，接到链表末尾。','非法参数、数量溢出或分配失败时，原链保持不变。'], result:'返回游戏，在木箱前重试开箱。'},
  3: {structures:['单链表'],title:'行囊用药', functions:['bag_consume'], brief:'消耗指定数量的物品，用完时删除结点。', steps:['查找物品时，同时记录前驱结点。','数量足够才扣减；用完后摘下结点并释放。','物品不存在或数量不足时，原链保持不变。'], result:'返回游戏，再次服用金创药。'},
  4: {structures:['二叉树'],title:'镜纹解封', allowPaste:false, functions:['is_symmetric'], brief:'判断二叉树的结构与符文值是否互为镜像。', steps:['空树和单结点都对称。','比较左右两枝时，外侧与外侧、内侧与内侧分别对应。','不修改原树；时间复杂度 O(n)。'], result:'返回游戏，再次点击昆仑镜。'},
  5: {structures:['循环队列'],title:'如影随形', functions:['enqueue','dequeue'], brief:'用循环队列保存足迹，让符鬼沿路跟随。', steps:['入队写入新坐标，出队取出最早的坐标。','成功返回 1；队满或队空时返回 0，保持原状。','队尾绕回第 0 格；每次操作为 O(1)。'], result:'返回游戏，向前走几步，让符鬼跟上。'},
  6: {concepts:['递归','调用栈'],title:'客栈十二级',functions:['stair_ways'],brief:'每步走一级或两级，恰好走完 n 级有多少种走法？',steps:['0 ≤ n ≤ 15，顺序不同算不同走法。原地不动也算一种。','请使用递归，可添加递归辅助函数。想想最后一步从哪里来。','三级有三种走法，分别是 1+1+1、1+2、2+1。'],result:'回到客栈选择「让我算算」，领取忆梦幻石。'},
  7: {concepts:['循环递推'],title:'山路四十级',functions:['stair_ways_fast'],brief:'四十级山阶，能否从下往上，只算每一级一次？',steps:['0 ≤ n ≤ 40，走法规则与 06 相同。请保留原来的递归解法。','另写非递归循环，时间 O(n)，额外空间 O(1)。不得调用递归函数。','整组限时 1 秒。请检查连续调用时，计数是否从头开始。'],result:'回到对话选择「我来试试」，或在行囊中点击「四十级」。'},
  8: {structures:['数组'],title:'听天由命', allowPaste:false, allowCopy:false, functions:['shuffle'],brief:'用 Fisher–Yates 洗牌法，自己选取随机下标并原地打乱竹签。',steps:['在原数组中操作。0 ≤ n ≤ 256，元素可以重复。时间 O(n)，额外空间 O(1)。','模板已包含 <stdlib.h>，可直接调用 rand()。游戏已初始化种子，请勿调用 srand()。','从右向左，每轮调用一次 rand()，对剩余支数取余，得到随机下标。','将选中的签与剩余区间的末尾交换，允许选中末尾自己。剩一支或更少时停止，不再取随机数。'],result:'回到药铺再点签筒。游戏会用你排好的签序回放每轮交换。'},
  9: {structures:['图','队列'],title:'赶往祭场',result:'返回月河洞窟，在第一个岔路口观看寻路。按 K 可逐步检查队列。',functions:['shortest_path'],brief:'用队列实现 BFS，找出通往祭场的任一条最短路线。',steps:['洞窟有 47 个路口，测试图最多 64 个路口。用 JUNCTIONS 定义数组。g->adj[u] 的前 g->degree[u] 项为邻居。','每个路口最多入队一次。每次出队立即调用 visit_junction(u)，包括起点和终点。','沿首次发现的前驱回溯，从起点到终点写入 path，返回含两端的路口数。原地返回 1，不可达返回 0。','时间 O(V+E)，额外空间 O(V)。']},
  10: {structures:['单链表'],title:'保存游戏进度',functions:['save_game'],brief:'让存档中的每一件物品与当前行囊互相独立。',steps:['复制 GameState 的全部状态。bag 是内嵌的头结点。','按原顺序逐个分配数据结点，复制 itemId 和 quantity，尾结点指向 NULL。','成功时释放旧存档的数据结点，将 used 置 1 并返回 1。不要释放头结点。','空参数或分配失败返回 0，清理本次分配并保留旧存档。时间 O(新链长度 + 旧链长度)，除副本外额外空间 O(1)。'],result:'回到行记，确认保存后用药、移动，再读档核对。'},
  11: {structures:['顺序栈'],title:'未了的心愿',functions:['update_tasks'],brief:'师伯母交来了地图和药方。请把未了的事按接下来要做的顺序记好。',steps:[
   'data[0] 为栈底，size 是任务数。done 为 0 不完成任务，非 0 时只能完成栈顶。',
   'next 按先做至后做排列。新增任务先于剩下的任务执行。交接后不能超过 TASK_CAP（16 项）。',
   '编号为 1 至 64，不得与本批或原栈重复，包括要完成的编号。n 为 0 时允许 next 为空。',
   '成功返回新栈顶，清空返回 0。无效参数或交接失败返回 −1，原栈不变。要求 O(size + n) 时间。',
   '示例：从栈底到栈顶为 [1,4,5]，完成 5，新任务为 [7,6]。更新后为 [1,4,6,7]，返回 7。'
  ],result:'回到竹屋，在师伯母递出地图时点击画面。查看行记，再按 ← 回看交接前的任务。'},
  12: {structures:['字符串','数组'],title:'公山梦的游戏',functions:['get_hint'],brief:'四个数字中，究竟有几个猜对了呢？请算出这次猜测的阳数和阴数。',steps:[
   'secret 是谜底，guess 是猜测。两串等长，长度为 1 到 1000。数字可以重复，开头可以是 0。',
   '数字和位置都对，算一阳 A。先配完所有阳，再将剩余的相同数字尽量配对，每对算一阴 B。每一位只用一次。',
   '将结果写为以空字符结尾的字符串，零也要写出。谜底 1123，猜 0111，得到 1A1B。全猜对 4 位得到 4A0B。',
   'result 可写 HINT_CAP 字节。不要修改输入。时间 O(n)，额外空间 O(1)。'
  ],result:'回到游戏，再点一次「猜好了」。公山梦会按你的函数报出阴阳。'},
  13:{structures:['数组'],title:'谁在前面',functions:['draw_order'],brief:'张烈加入了队伍。三人擦肩时，先画远处的人，再画近处的人。',steps:[
   'y[i] 是第 i 个人脚底的纵坐标，数值越小越远。n 为 0 到 256。把原下标按 y 从小到大写入 order，返回 n。',
   '使用直接插入排序。只移动下标，不修改 y。同高时保持原输入次序。不得调用 qsort。',
   '例 y = [420,380,460,380]，结果为 [1,3,0,2]。先画 1 再画 3。',
   '最坏时间 O(n²)，除输出外只用 O(1) 空间。'
  ],result:'回到第五章东郊枫林走动。按 K，打开「遮挡演示」，可以边走边看实时次序。'},
  14:{structures:['静态链表'],title:'并肩作战',functions:['merge_cues'],brief:'把三人合击的动作链和音效链接成一条按时间播放的链。',steps:[
   'pool 存放静态链表。action 和 sound 是头下标，next 是后继下标。−1 表示空，0 是有效下标。',
   '两链各按 tick（毫秒）从早到晚排列，共 0 到 256 个结点，不相交。下标不一定连续。',
   '按 tick 合并。同刻先动作后音效，同一链中原有次序不变。只改 next，返回新头。两链都空时返回 −1。',
   '例 动作 2(0) → 0(930)，音效 1(0) → 3(880)。结果 2 → 1 → 3 → 0 → −1。',
   '时间 O(n)，额外空间 O(1)，复用原结点。'
  ],result:'回到第五章司马尉官面前，再按回车合击。按 K 可逐项查看合并结果。'},
  15:{structures:['哈希表','单链表'],title:'斥候密报',functions:['hash','insert','search'],brief:'为张烈整理密报。不同的词可以落在同一桶，同一词可以对应多封密报。',steps:[
   '只写 intel/intel.c 中的三个函数。表已初始化，关键词为 1 至 63 字节的 UTF-8 字符串，编号为正整数。',
   'hash 从 0 开始，每读一个 unsigned char 就计算 (31 × h + 字节) % 7。跳过字符串结尾的零字节。',
   'insert 用 strcmp 找词。新词头插到桶，同词新编号尾插到 reports。同词同号只保留第一次。',
   '新增返回 1，重复返回 0，分配失败返回 −1。失败不改变原表。new_keyword 和 new_report 已提供。',
   'search 只检查对应桶，返回该词原编号链的首指针。未找到返回 NULL，不分配新空间。',
   '依次收到神农鼎 09、船舶 06、神农鼎 02、神农鼎 09。4 号桶中船舶在前，神农鼎的编号链为 09 → 02。'
  ],result:'退出编辑器可观看密报卷轴，对照两种查找的比较次数。回到议事大帐，继续听张烈讲述。'},
  16:{structures:['顺序表','单链表','字符串'],title:'往事如烟',functions:['memo_append','memo_contains','memo_find','memo_context','memo_clear'],brief:'把已听过的对白编成可检索的行记。人物链存下标，原文只在顺序表中保留一份。',steps:[
   '在 memo/memo.c 完成五个函数。表从空表开始，人物编号从 0 开始，正文是借用的 UTF-8 字符串。',
   '追加时先检查容量与人物编号，分配一个索引结点。把原下标接到人物链头，失败则保留原表。',
   '精确匹配子串。空关键词匹配全部。可以用 strstr，推荐 BF，KMP 选做。',
   '人物为 −1 时倒序扫描原表，否则只走对应人物链。章节 0 不限。每句只返回一次，结果由新到旧。',
   '在原表中向前向后各取至多两句，遇到不同场景或章节即停。释放全部人物链并重置表。'
  ],result:'正常游玩时按 P 打开对话回顾，选择一位人物或输入关键词，成功命中后记录完成。'},
 };
 const taskSpecs = {
  1:{statement:'给定章节编号序列 order，在 menu 自带的结点中建立双向循环链表，并让 current 指向第一个章节；之后按方向在环上移动。',input:'初始化：order[0..n-1] 和 n。移动：direction 只能是 LEFT 或 RIGHT。',output:'初始化和每次移动都返回 current 指向结点的 id；空菜单返回 -1。',example:'order = [2, 0, 3, 1]\n初始化后 current = 2；RIGHT 后为 0；再 LEFT 后回到 2。',constraints:'0 ≤ n ≤ 4；不分配内存；每次移动 O(1)。'},
  2:{statement:'向一个带头结点的行囊链表中加入 itemId。已有物品只增加数量，新物品追加到链表末尾。',input:'head：带头结点的链表；itemId：非负物品编号；quantity：要增加的正数。',output:'成功返回 1；参数非法、数量溢出或内存分配失败返回 0，并保持原链不变。',example:'原链：药草(2) → 空\n加入 (药草, 3) 后：药草(5)\n加入 (木棍, 1) 后：药草(5) → 木棍(1)',constraints:'物品编号唯一；数量为正；时间 O(n)，额外空间 O(1)。'},
  3:{statement:'从带头结点的行囊链表中消耗指定数量的物品；数量恰好用完时删除对应结点。',input:'head：带头结点的链表；itemId：物品编号；quantity：要消耗的正数。',output:'数量足够时扣减并返回 1；物品不存在、数量不足或参数非法时返回 0，原链不变。',example:'原链：药草(5) → 木棍(1)\n消耗药草 5 后：木棍(1)\n消耗木棍 2：返回 0，链表仍为木棍(1)',constraints:'不修改头结点数据；不重建链表；时间 O(n)，额外空间 O(1)。'},
  4:{statement:'判断一棵二叉树是否关于中心轴对称：左右子树的结构必须互为镜像，对应结点的 value 也必须相等。',input:'root：二叉树根结点，NULL 表示空树。',output:'整棵树对称返回 true，否则返回 false。',example:'    1          1\n   / \\        / \\\n  2   2       2   3\n返回 true     返回 false',constraints:'空树和单结点树对称；不得修改或释放输入；时间 O(n)。'},
  5:{statement:'用固定容量的循环队列保存符鬼足迹，支持入队最新坐标和出队最早坐标。',input:'enqueue 接收一个 Position；dequeue 接收一个输出 Position 指针。',output:'操作成功返回 1；队满时入队或队空时出队返回 0，并保持队列及输出不变。',example:'容量为 3：入队 A、B、C 后队满；出队得到 A；再入队 D，队尾绕回到第 0 格。',constraints:'front 指向队首，rear 指向下一次写入位置；两项操作均为 O(1)。'},
  6:{statement:'每次可以走 1 级或 2 级，计算恰好走完 n 级的不同走法数量。不同顺序视为不同走法。',input:'整数 n。',output:'返回恰好走完 n 级的走法数；0 级算 1 种。',example:'n = 3\n输出：3\n解释：1+1+1、1+2、2+1。',constraints:'0 ≤ n ≤ 15；要求使用递归。'},
  7:{statement:'在第 06 题相同的走法规则下，计算最多 40 级台阶的走法数量，但这次不能重复计算同一级。',input:'整数 n。',output:'返回恰好走完 n 级的走法数；0 级算 1 种。',example:'n = 3\n输出：3\nn = 4\n输出：5',constraints:'0 ≤ n ≤ 40；使用非递归循环；时间 O(n)，额外空间 O(1)；不得调用递归函数。'},
  8:{statement:'用 Fisher–Yates 算法原地打乱一个整数数组。每轮从尚未固定的区间中随机选一个元素，与区间末尾交换。',input:'arr：待打乱数组；n：数组长度。随机种子由调用方预先初始化。',output:'不返回结果，直接把 arr 原地改成打乱后的顺序。',example:'arr = [A, B, C, D]\n从右向左处理，每轮调用一次 rand()，将选中的元素换到当前末尾。',constraints:'0 ≤ n ≤ 256；元素可以重复；函数内不得调用 srand()；时间 O(n)，额外空间 O(1)。'},
  9:{statement:'在无权无向图中使用 BFS，找出从 start 到 end 的一条最短路线，并记录实际访问过的路口。',input:'g：洞窟图；start 和 end：合法的起点、终点；path：输出数组。',output:'把路线按 start 到 end 的顺序写入 path，返回路线包含的顶点数；原地返回 1，不可达返回 0。',example:'start = 0，end = 3，首次发现关系为 0 → 1 → 3\npath = [0, 1, 3]，返回 3。',constraints:'每个路口最多入队一次；每次出队调用 visit_junction；时间 O(V+E)，额外空间 O(V)。'},
  10:{statement:'把当前游戏进度深拷贝到一个存档槽中，使存档与当前行囊互相独立。覆盖旧存档时先释放旧链。',input:'slot：目标存档槽；current：当前游戏状态，包含内嵌的行囊头结点。',output:'成功保存并将 used 置 1 时返回 1；参数为空或分配失败返回 0，旧存档保持不变。',example:'保存后修改当前行囊中的数量或结点\n存档中的行囊不应随之变化。',constraints:'保持物品原顺序；不能释放头结点；时间 O(新链长度 + 旧链长度)。'},
  11:{statement:'把新接到的任务和已完成的任务合并回任务栈：先完成栈顶任务，再让 next 中的任务按顺序优先于原来留下的任务。',input:'s：任务栈；done：是否完成当前栈顶；next[0..n)：接下来要做的任务序列。',output:'成功返回新的栈顶编号；清空返回 0；参数非法、重复编号、顺序错误或超容量返回 -1，原栈不变。',example:'原栈（栈底到栈顶）=[1,4,5]，done=1，next=[7,6]\n更新后=[1,4,6,7]，返回 7。',constraints:'任务编号 1..64；容量 16；时间 O(size+n)。'},
  12:{statement:'比较谜底 secret 和猜测 guess，统计数字和位置都正确的阳数 A，再统计剩余数字中可以配对的阴数 B。每一位只能使用一次。',input:'两个等长、以空字符结尾的数字字符串 secret 和 guess；输出缓冲区 result。',output:'把结果写成以空字符结尾的字符串，例如 1A1B；即使结果为 0 也必须写出。',example:'secret = "1123"，guess = "0111"\n输出："1A1B"',constraints:'长度 1..1000；数字可以重复且可以以 0 开头；时间 O(n)，额外空间 O(1)。'},
  13:{statement:'按脚底纵坐标 y 从小到大确定三人绘制顺序：数值越小表示离镜头越远，应当越早绘制。',input:'y[0..n-1]：每个人的脚底纵坐标；n；order：输出数组。',output:'把原下标按 y 的非降序写入 order，返回 n；同高时保持原输入顺序。',example:'y = [420, 380, 460, 380]\n输出 order = [1, 3, 0, 2]',constraints:'0 ≤ n ≤ 256；使用直接插入排序；不得修改 y 或调用 qsort；最坏时间 O(n²)，额外空间 O(1)。'},
  14:{statement:'把动作链和音效链按 tick 合并成一条播放链。同一时刻先播放动作，再播放音效。',input:'pool：静态结点数组；action 和 sound：两条链的头下标；-1 表示空链。',output:'只修改 next，返回合并后的头下标；两链都为空返回 -1。',example:'动作：2(0) → 0(930)\n音效：1(0) → 3(880)\n输出：2 → 1 → 3 → 0 → -1',constraints:'两条链不相交且各自按 tick 非递减；不移动结点、不修改 tick；时间 O(n)，额外空间 O(1)。'},
  15:{statement:'实现一个使用分离链接法的哈希表：关键词按哈希值进入桶，同一关键词的密报编号按收到顺序串成链。',input:'hash 接收 UTF-8 字符串；insert 接收表、关键词和正整数编号；search 接收表和关键词。',output:'hash 返回桶号；insert 新增返回 1、重复返回 0、分配失败返回 -1；search 返回编号链首指针或 NULL。',example:'依次插入 神农鼎-09、船舶-06、神农鼎-02、神农鼎-09\n神农鼎的编号链为 09 → 02；重复的 09 不再插入。',constraints:'表长 7；hash 从 0 开始按 h=(31*h+byte)%7；search 只检查对应桶，不修改表。'},
  16:{statement:'维护一份按时间追加的对白行记：原文只存一份，人物索引通过链表保存下标，并支持检索和上下文查看。',input:'Dialogue 包含 speaker、chapter、scene 和借用的 UTF-8 text；检索可指定人物、章节和关键词。',output:'追加成功返回 1；contains 返回是否命中；find 按新到旧写出对白下标并返回数量；context 写出上下文闭区间；clear 清空全部索引。',example:'按时间追加 A、B、A 三句对白；查询 speaker=A\n结果按新到旧返回第 3 句、第 1 句的下标。',constraints:'人物 0..127，最多 4096 句；空关键词匹配全部；不得复制、修改或释放 text；每条对白最多返回一次。'},
  17:{statement:'给定配方和行囊库存，判断能否炼出目标物品，并列出实际消耗、仍缺少的材料和新炼步骤；另外完成批量炼制与自动选方。',input:'recipes：每份成品所需材料；inventory：现有物品及数量；target、quantity：目标和数量；plan/out：输出计划。',output:'make_plan 可炼返回 1 并填写三张表，缺料返回 0，只填写 missing；参数或分配错误返回 -1；-2 表示暂未实现。',example:'清心露每份需要 2 份百草液，库存有 1 份百草液\n炼 1 份时还需新炼 1 份百草液，再合成 1 份清心露。',constraints:'编号 1..256；配方和库存无序；不得改动输入；不能按炼制份数逐份枚举；时间上限 O((R+I+V)²)。'},
  18:{statement:'整理游戏事件链并生成片尾摘要：原地反转最新在前的事件链，统计地点、人物和章节信息，再按规则挑选可播放的对白。',input:'road/road.c 提供事件链、章节记录和游玩统计；各函数的具体结构以接口定义为准。',output:'完成反转、摘要、选句和学习记录等接口；选做剪辑需要在保留各章的前提下最大化权重。',example:'每章至少保留一句对白；同权时选更早的记录；每章最多保留 12 句。',constraints:'反转要求原地完成；其余函数只读正序链；摘要和选句必须遵守接口中的容量、时间与顺序约定。'}
 };
 const taskExamples = {
  1:{input:'order = [2, 0, 3, 1]，n = 4',output:'初始化返回 2；执行 RIGHT 后返回 0；再执行 LEFT 后返回 2。',explanation:'四个结点首尾相连，RIGHT 沿 next 前进，LEFT 沿 prev 后退，因此从第 2 章可以回到第 0 章，再回到第 2 章。'},
  2:{input:'原链：药草(2) → 空\n调用 bag_add(head, 药草, 3)',output:'返回 1\n链表：药草(5)',explanation:'链表中已经有药草，所以只增加它的 quantity，不创建新结点，也不改变原有顺序。'},
  3:{input:'原链：药草(5) → 木棍(1)\n调用 bag_consume(head, 药草, 5)',output:'返回 1\n链表：木棍(1)',explanation:'药草数量恰好用完，需要把药草结点从链表中摘下并释放；木棍结点保持不变。'},
  4:{input:'root = [1, 2, 2, 3, 4, 4, 3]',output:'true',explanation:'根结点的左右子树互为镜像：外侧的 3 相等，内侧的 4 相等，结构也完全对应。'},
  5:{input:'容量为 3，依次入队 A、B、C；出队一次；再入队 D。',output:'第一次出队得到 A；最终队列为 B、C、D。',explanation:'rear 到达数组末尾后会绕回第 0 格。出队释放了一个位置，所以 D 可以写入这个回绕的位置。'},
  6:{input:'n = 3',output:'3',explanation:'最后一步可能走 1 级或 2 级，因此走法是 1+1+1、1+2、2+1，共 3 种。'},
  7:{input:'n = 4',output:'5',explanation:'走法数量满足 f(n)=f(n-1)+f(n-2)，循环计算 f(0) 到 f(4) 得到 5，过程中每一级只计算一次。'},
  8:{input:'arr = [A, B, C, D]，n = 4',output:'arr 被原地打乱；具体顺序由 rand() 的结果决定。',explanation:'从最右侧位置开始，每轮在未固定区间中选一个下标，与当前末尾交换。剩下 1 个元素时停止。'},
  9:{input:'start = 0，end = 3；BFS 首次发现关系为 0 → 1 → 3。',output:'path = [0, 1, 3]\n返回 3',explanation:'BFS 按层扩展，第一次到达终点时经过的边数最少。沿着记录的前驱回溯，再反转写入 path。'},
  10:{input:'当前行囊：药草(2)\n保存后把当前行囊中的药草改成 5。',output:'存档中的药草仍为 2。',explanation:'保存时必须为每个物品创建独立结点并复制数据，不能让存档和当前行囊共享同一条链。'},
  11:{input:'原栈（栈底到栈顶）=[1, 4, 5]\ndone = 1，next = [7, 6]',output:'新栈=[1, 4, 6, 7]\n返回 7',explanation:'先完成栈顶任务 5，再把 next 按先做至后做的顺序放到剩余任务 1、4 的上方，所以 6 在 7 的下方。'},
  12:{input:'secret = "1123"\nguess = "0111"',output:'"1A1B"',explanation:'最后一位 1 与位置都正确，得到 1A；剩余数字中还能匹配一个 1，得到 1B。每一位只参与一次匹配。'},
  13:{input:'y = [420, 380, 460, 380]',output:'order = [1, 3, 0, 2]',explanation:'纵坐标从小到大是 380、380、420、460。下标 1 和 3 同高，因此保持原来的先后顺序 1、3。'},
  14:{input:'动作：2(0) → 0(930)\n音效：1(0) → 3(880)',output:'2 → 1 → 3 → 0 → -1',explanation:'tick=0 时动作优先于音效，所以先接入 2 再接入 1；之后按 880、930 的时间顺序接入 3、0。'},
  15:{input:'依次插入：神农鼎-09、船舶-06、神农鼎-02、神农鼎-09。',output:'神农鼎的编号链：09 → 02；重复的 09 不再插入。',explanation:'关键词先定位到对应桶，再在关键词的 reports 链中查找编号。相同关键词和相同编号已经存在时，insert 返回 0。'},
  16:{input:'按时间追加 A、B、A 三句对白；查询 speaker=A。',output:'返回两条记录，顺序为后出现的 A、先出现的 A。',explanation:'人物链头部总是接入最新下标，所以沿人物链遍历天然得到新到旧的顺序；原文仍只在 lines 中保存一份。'},
  17:{input:'清心露每份需要 2 份百草液；库存有 1 份百草液；目标为清心露 1 份。',output:'可炼；先新炼 1 份百草液，再合成 1 份清心露。',explanation:'库存先抵扣一份百草液，剩余缺口由配方补齐。所有材料备齐后才能执行合成步骤。'},
  18:{input:'某章有 3 句对白，权重分别为 5、5、3，前两句时间不同。',output:'保留权重为 5 的句子中较早的一句。',explanation:'选句时权重优先；权重相同则选择更早的记录，同时每章至少保留一句、最多保留 12 句。'}
 };
 const root = document.createElement('section');
 root.id = 'course-editor'; root.hidden = true;
 root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true'); root.setAttribute('aria-labelledby','ce-title');
 root.innerHTML = `
  <div class="ce-window">
   <header class="ce-header">
    <div class="ce-command-context"><div class="ce-eyebrow"><img src="ui/brand.svg" alt="">天之痕 <span>/</span> 数据结构课业</div><h1 id="ce-title" class="ce-sr-only">编写代码</h1>
     <div class="ce-picker" id="ce-picker">
      <button type="button" id="ce-exercise" aria-label="选择当前练习" aria-haspopup="listbox" aria-controls="ce-exercise-list" aria-expanded="false"><span class="ce-exercise-label"></span><span class="ce-exercise-badge" hidden></span><img class="ce-picker-chevron" src="ui/picker-chevron.svg" alt=""></button>
      <div class="ce-picker-panel" id="ce-exercise-panel" hidden>
       <div class="ce-picker-search"><img src="ui/picker-search.svg" alt=""><input id="ce-exercise-search" type="search" role="combobox" aria-label="搜索题号或章节名称" aria-autocomplete="list" aria-controls="ce-exercise-list" aria-expanded="false" placeholder="搜索题号或章节名称…" autocomplete="off" spellcheck="false"></div>
       <div class="ce-picker-filters" role="group" aria-label="按练习状态筛选"><button type="button" data-filter="all" aria-pressed="true">全部 <span></span></button><button type="button" data-filter="passed" aria-pressed="false">已通过</button><button type="button" data-filter="unfinished" aria-pressed="false">未完成</button></div>
       <div class="ce-picker-results"><div id="ce-exercise-list" role="listbox" aria-label="选择当前练习" tabindex="0"></div><p class="ce-picker-empty" id="ce-exercise-empty" role="status" hidden>没有找到匹配的题目</p></div>
       <div class="ce-picker-footer"><span id="ce-exercise-summary" role="status"></span><span>↑↓ 选择 · ↵ 切换</span></div>
      </div>
     </div>
     <div class="ce-save-state" id="ce-status" role="status" aria-live="polite">读取中…</div></div>
    <div class="ce-command-actions"><button type="button" id="ce-save">保存 <kbd>${saveShortcut}</kbd></button><button type="button" class="ce-primary" id="ce-run"><img src="ui/run.svg" alt="">运行程序 <kbd>${runShortcut}</kbd></button><button type="button" id="ce-close"><img src="ui/back.svg" alt="">返回游戏 <kbd>Esc</kbd></button></div>
    <div id="ce-mentors" hidden></div>
   </header>
   <div class="ce-notice" id="ce-notice" role="alert" hidden><span id="ce-notice-text"></span><div><button type="button" id="ce-retry">重试保存</button><button type="button" id="ce-conflict-disk" hidden>读取磁盘版本</button><button type="button" id="ce-conflict-draft" hidden>用本页草稿覆盖</button><button type="button" id="ce-download">导出本页代码</button></div></div>
   <main class="ce-main">
    <aside class="ct-stage" id="ce-companion" aria-label="于小雪陪写讲解员" hidden></aside>
    <aside class="ce-sidebar" id="ce-sidebar">
     <div class="ce-sidebar-head">
      <nav class="ce-tabs" aria-label="练习资料" role="tablist">
       <button type="button" role="tab" id="ce-task-tab" aria-controls="ce-task" aria-selected="true">任务要求</button>
       <button type="button" role="tab" id="ce-header-tab" aria-controls="ce-interface" aria-selected="false" tabindex="-1">接口定义 .h</button>
       <button type="button" role="tab" id="ce-explanation-tab" aria-controls="ce-explanation" aria-selected="false" tabindex="-1">答案解析</button>
       <button type="button" role="tab" id="ce-tutor-tab" aria-controls="ce-tutor" aria-selected="false" tabindex="-1">陪写</button>
      </nav>
      <button type="button" id="ce-sidebar-close" aria-label="收起题目">×</button>
     </div>
     <div id="ce-task" class="ce-reference" role="tabpanel" aria-labelledby="ce-task-tab" tabindex="0"></div>
     <pre id="ce-interface" class="ce-reference" role="tabpanel" aria-labelledby="ce-header-tab" tabindex="0" hidden></pre>
     <div id="ce-explanation" class="ce-reference" role="tabpanel" aria-labelledby="ce-explanation-tab" tabindex="0" hidden></div>
     <div id="ce-tutor" role="tabpanel" aria-labelledby="ce-tutor-tab" hidden></div>
     <div class="ce-file-note"><p id="ce-shared"></p><button type="button" id="ce-reload">重新读取文件</button><button type="button" id="ce-restore">恢复初始代码</button></div>
    </aside>
    <div id="ce-resizer" class="ce-resizer" role="separator" aria-label="调整资料栏与代码区宽度" aria-controls="ce-sidebar ce-code" aria-orientation="vertical" tabindex="0" title="拖动调整宽度；双击或按回车恢复默认；方向键微调" hidden></div>
    <section class="ce-workspace" aria-label="C 代码与测试结果">
     <div class="ce-filebar"><div class="ce-file-info"><span class="ce-file-tab"><img src="ui/code.svg" alt=""><span id="ce-filename">载入源码…</span></span><span class="ce-file-encoding">C · UTF-8</span></div><div class="ce-view-controls"><button type="button" id="ce-sidebar-toggle" aria-controls="ce-sidebar" aria-expanded="true"><img src="ui/sidebar.svg" alt=""><span class="ce-control-label">收起题目</span></button><button type="button" id="ce-focus" aria-pressed="false"><img src="ui/focus.svg" alt=""><span class="ce-control-label">专注写代码</span></button></div></div>
     <p class="ce-input-policy" id="ce-input-policy" role="status" aria-live="polite" hidden><img src="ui/keyboard.svg" alt=""><span></span></p>
     <div class="ce-code-area"><div class="ce-task-marks" id="ce-task-marks" aria-hidden="true"></div><div class="ce-current-line" id="ce-current-line" aria-hidden="true"></div><div class="ce-gutter" aria-hidden="true"><pre id="ce-lines">1</pre></div><div class="ce-code-viewport"><pre id="ce-highlight" aria-hidden="true"></pre><textarea id="ce-code" aria-label="C 源代码" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" disabled></textarea></div></div>
     <section class="ce-output" aria-label="运行结果"><div class="ce-output-title"><strong id="ce-result-title">运行结果</strong><span id="ce-result-meta">保存后编译本地 C 文件</span><button type="button" id="ce-output-toggle" aria-controls="ce-result" aria-expanded="false">展开结果</button></div><pre id="ce-result" role="status" aria-live="polite" hidden>在右上方运行程序，查看编译信息与测试结果。</pre></section>
     <div class="ce-editor-status"><span id="ce-cursor">行 1，列 1</span><span>Tab 缩进 4 格 · 停止输入后自动保存 · 退出后保留</span></div>
    </section>
   </main>
  </div>`;
 document.body.append(root);
 const $ = id => root.querySelector('#ce-'+id);
 const input = $('code'), status = $('status'), selection = $('exercise');
 const completionStorageKey='tzh.linked.v1.complete';
 const exerciseNumbers=Object.keys(tasks).map(Number).filter(n=>n<=18);
 const picker=$('picker'),pickerPanel=$('exercise-panel'),pickerSearch=$('exercise-search'),pickerList=$('exercise-list');
 const pickerFilters=[...picker.querySelectorAll('[data-filter]')];
 let pickerOpen=false,pickerFilter='all',pickerFocused=0,pickerItems=[];
 let active=1, doc=null, savedText='', timer=null, inFlight=null, busy=false, loading=false, conflict=null, failed=false, composing=false, initialFocus=null;
 function exerciseStates(){
  let completed={};
  try{completed=JSON.parse(localStorage.getItem(completionStorageKey))||{}}catch{}
  return new Map(exerciseNumbers.map(n=>{
   const complete=completed[n]===true,passed=window.courseFlags?.[exerciseCode(n)]===true;
   return [n,{passed:passed||complete,label:complete?'已完成':passed?'已通过':''}];
  }));
 }
 function refreshExerciseOptions(){
  const states=exerciseStates(),state=states.get(active);
  selection.value=String(active);
  selection.querySelector('.ce-exercise-label').textContent=exerciseCode(active)+' · '+tasks[active].title;
  const badge=selection.querySelector('.ce-exercise-badge');
  badge.textContent=state.label;badge.hidden=!state.label;
  selection.setAttribute('aria-label','当前练习：'+exerciseCode(active)+' · '+tasks[active].title+(state.label?'，'+state.label:''));
  pickerFilters[0].querySelector('span').textContent=exerciseNumbers.length;
  $('exercise-summary').textContent='已通过 '+[...states.values()].filter(s=>s.passed).length+' / '+exerciseNumbers.length;
  renderExerciseOptions(states);
 }
 function renderExerciseOptions(states=exerciseStates()){
  const query=pickerSearch.value.trim().toLocaleLowerCase();
  pickerItems=exerciseNumbers.filter(n=>{
   if(pickerFilter==='passed'&&!states.get(n).passed||pickerFilter==='unfinished'&&states.get(n).passed)return false;
   return !query||(exerciseCode(n)+' '+n+' '+tasks[n].title).toLocaleLowerCase().includes(query);
  });
  if(!pickerItems.includes(pickerFocused))pickerFocused=pickerItems.includes(active)?active:pickerItems[0];
  pickerList.replaceChildren();
  for(const n of pickerItems){
   const row=document.createElement('div');row.className='ce-picker-option';row.id='ce-exercise-option-'+n;
   row.dataset.exercise=String(n);row.setAttribute('role','option');row.setAttribute('aria-selected',String(n===active));
   row.innerHTML='<span class="ce-picker-number"></span><span class="ce-picker-name"></span><span class="ce-picker-option-status"></span><span class="ce-picker-tick"><img src="ui/picker-check.svg" alt=""></span>';
   row.querySelector('.ce-picker-number').textContent=exerciseCode(n);
   row.querySelector('.ce-picker-name').textContent=tasks[n].title;
   const badge=row.querySelector('.ce-picker-option-status');
   badge.textContent=states.get(n).label||(n===active?'当前':'');badge.hidden=!badge.textContent;
   badge.dataset.passed=String(states.get(n).passed);
   row.querySelector('.ce-picker-tick img').hidden=n!==active;
   pickerList.append(row);
  }
  $('exercise-empty').hidden=pickerItems.length>0;
  for(const button of pickerFilters)button.setAttribute('aria-pressed',String(button.dataset.filter===pickerFilter));
  focusExerciseOption(false);
 }
 function focusExerciseOption(scroll=true){
  for(const row of pickerList.children)row.dataset.focused=String(Number(row.dataset.exercise)===pickerFocused);
  if(pickerFocused){
   pickerSearch.setAttribute('aria-activedescendant','ce-exercise-option-'+pickerFocused);
   pickerList.setAttribute('aria-activedescendant','ce-exercise-option-'+pickerFocused);
   if(scroll&&pickerOpen)$('exercise-option-'+pickerFocused)?.scrollIntoView({block:'nearest'});
  }else{
   pickerSearch.removeAttribute('aria-activedescendant');pickerList.removeAttribute('aria-activedescendant');
  }
 }
 function positionExercisePicker(){
  if(!pickerOpen)return;
  const rect=selection.getBoundingClientRect();
  pickerPanel.style.maxHeight=Math.max(0,Math.min(459,window.innerHeight-rect.bottom-12))+'px';
  pickerPanel.style.maxWidth=Math.max(0,window.innerWidth-rect.left-12)+'px';
 }
 function openExercisePicker(){
  if(selection.disabled)return;
  pickerOpen=true;pickerPanel.hidden=false;
  selection.setAttribute('aria-expanded','true');pickerSearch.setAttribute('aria-expanded','true');
  pickerFilter='all';pickerSearch.value='';pickerFocused=active;
  refreshExerciseOptions();positionExercisePicker();
  pickerSearch.focus({preventScroll:true});focusExerciseOption();
 }
 function closeExercisePicker(restoreFocus=false){
  if(!pickerOpen)return;
  pickerOpen=false;pickerPanel.hidden=true;
  selection.setAttribute('aria-expanded','false');pickerSearch.setAttribute('aria-expanded','false');
  if(restoreFocus&&!selection.disabled)selection.focus({preventScroll:true});
 }
 async function chooseExercise(n){
  if(busy||loading||!pickerItems.includes(n))return;
  closeExercisePicker(true);
  if(n!==active)await switchExercise(n);
 }
 function exercisePickerKey(event){
  const key=event.key,onTrigger=event.target===selection;
  if(!pickerOpen){
   if(onTrigger&&(key==='ArrowDown'||key==='ArrowUp')){event.preventDefault();openExercisePicker();return true}
   return false;
  }
  if(key==='Escape'){event.preventDefault();closeExercisePicker(true);return true}
  if(!picker.contains(event.target))return false;
  if(key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();return true}
  if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(key)||event.target===pickerList&&['Home','End'].includes(key)){
   event.preventDefault();
   const current=pickerItems.indexOf(pickerFocused),delta={ArrowDown:1,ArrowUp:-1,PageDown:10,PageUp:-10}[key];
   const i=key==='Home'?0:key==='End'?pickerItems.length-1:Math.max(0,Math.min(pickerItems.length-1,current+delta));
   pickerFocused=pickerItems[i];focusExerciseOption();return true;
  }
  if(key==='Enter'&&!pickerFilters.includes(event.target)){
   event.preventDefault();if(pickerFocused)chooseExercise(pickerFocused);return true;
  }
  return false;
 }
 selection.onclick=()=>pickerOpen?closeExercisePicker(true):openExercisePicker();
 pickerSearch.addEventListener('input',()=>{pickerFocused=0;renderExerciseOptions();pickerList.scrollTop=0});
 for(const button of pickerFilters)button.onclick=()=>{pickerFilter=button.dataset.filter;pickerFocused=0;renderExerciseOptions();pickerList.scrollTop=0;pickerSearch.focus({preventScroll:true})};
 pickerList.addEventListener('pointerdown',event=>event.preventDefault());
 pickerList.addEventListener('pointermove',event=>{
  const row=event.target.closest('[data-exercise]');
  if(row){pickerFocused=Number(row.dataset.exercise);focusExerciseOption(false)}
 });
 pickerList.addEventListener('click',event=>{const row=event.target.closest('[data-exercise]');if(row)chooseExercise(Number(row.dataset.exercise))});
 window.addEventListener('pointerdown',event=>{if(pickerOpen&&!picker.contains(event.target))closeExercisePicker()},true);
 picker.addEventListener('focusout',event=>{if(pickerOpen&&event.relatedTarget&&!picker.contains(event.relatedTarget))closeExercisePicker()});
 window.addEventListener('resize',positionExercisePicker);
 refreshExerciseOptions();
 let cursorLine=0;
 let sidebarVisible=!window.matchMedia('(max-width:700px)').matches, focused=false, outputExpanded=false;
 const splitStorageKey='tzh.editor.split.v1',main=root.querySelector('.ce-main'),resizer=$('resizer');
 let splitWidths={},splitDrag=null;
 try{
  const saved=JSON.parse(localStorage.getItem(splitStorageKey));
  for(const profile of ['standard','interface','tutor']){
   const ratio=saved?.[profile];
   if(typeof ratio==='number'&&Number.isFinite(ratio)&&ratio>0&&ratio<1)splitWidths[profile]=ratio;
  }
 }catch{}
 function splitProfile(){return !$('tutor').hidden?'tutor':!$('interface').hidden?'interface':'standard'}
 function splitMetrics(){
  const total=main.getBoundingClientRect().width-$('companion').getBoundingClientRect().width;
  const min=Math.min(300,total/2),max=Math.max(min,total-420);
  return {total,min,max};
 }
 function updateResizer(){
  const {min,max}=splitMetrics(),sidebar=$('sidebar').getBoundingClientRect();
  resizer.style.left=(sidebar.right-main.getBoundingClientRect().left)+'px';
  resizer.setAttribute('aria-valuemin',String(Math.round(min)));
  resizer.setAttribute('aria-valuemax',String(Math.round(max)));
  resizer.setAttribute('aria-valuenow',String(Math.round(sidebar.width)));
  resizer.setAttribute('aria-valuetext','资料栏宽度 '+Math.round(sidebar.width)+' 像素');
 }
 function applySplitWidth(){
  const visible=!root.hidden&&sidebarVisible&&!focused&&!window.matchMedia('(max-width:700px)').matches;
  resizer.hidden=!visible;
  if(!visible){main.style.removeProperty('--ce-sidebar-width');return}
  const {total,min,max}=splitMetrics(),ratio=splitWidths[splitProfile()];
  if(ratio!==undefined)main.style.setProperty('--ce-sidebar-width',Math.max(min,Math.min(max,total*ratio))+'px');
  else main.style.removeProperty('--ce-sidebar-width');
  updateResizer();
 }
 function resizeSidebar(width){
  const {min,max}=splitMetrics();
  main.style.setProperty('--ce-sidebar-width',Math.max(min,Math.min(max,width))+'px');
  updateResizer();syncScroll();
 }
 function saveSplitWidth(){
  const {total}=splitMetrics();
  if(total>0)splitWidths[splitProfile()]=$('sidebar').getBoundingClientRect().width/total;
  try{localStorage.setItem(splitStorageKey,JSON.stringify(splitWidths))}catch{}
 }
 function resetSplitWidth(){
  delete splitWidths[splitProfile()];
  try{localStorage.setItem(splitStorageKey,JSON.stringify(splitWidths))}catch{}
  applySplitWidth();syncScroll();
 }
 function finishSplitDrag(save=true){
  if(!splitDrag)return;
  const {pointerId}=splitDrag;
  splitDrag=null;delete root.dataset.resizing;
  if(save)saveSplitWidth();else applySplitWidth();
  if(resizer.hasPointerCapture(pointerId))resizer.releasePointerCapture(pointerId);
 }
 resizer.addEventListener('pointerdown',event=>{
  if(event.button!==0||resizer.hidden)return;
  event.preventDefault();resizer.focus({preventScroll:true});
  splitDrag={pointerId:event.pointerId,x:event.clientX,width:$('sidebar').getBoundingClientRect().width};
  root.dataset.resizing='true';resizer.setPointerCapture(event.pointerId);
 });
 resizer.addEventListener('pointermove',event=>{
  if(splitDrag?.pointerId===event.pointerId)resizeSidebar(splitDrag.width+event.clientX-splitDrag.x);
 });
 resizer.addEventListener('pointerup',event=>{if(splitDrag?.pointerId===event.pointerId)finishSplitDrag()});
 resizer.addEventListener('pointercancel',()=>finishSplitDrag(false));
 resizer.addEventListener('lostpointercapture',()=>finishSplitDrag(false));
 resizer.addEventListener('dblclick',resetSplitWidth);
 window.addEventListener('blur',()=>finishSplitDrag(false));
 window.addEventListener('resize',()=>{finishSplitDrag(false);applySplitWidth();syncScroll()});
 function splitKey(event){
  if(splitDrag&&event.key==='Escape'){event.preventDefault();finishSplitDrag(false);return true}
  if(event.target!==resizer)return false;
  if(event.key==='Enter'){event.preventDefault();resetSplitWidth();return true}
  const {min,max}=splitMetrics(),width=$('sidebar').getBoundingClientRect().width,step=event.shiftKey?64:16;
  const next={ArrowLeft:width-step,ArrowRight:width+step,Home:min,End:max}[event.key];
  if(next===undefined)return false;
  event.preventDefault();resizeSidebar(next);saveSplitWidth();return true;
 }
 function layout(){
  const showSidebar=sidebarVisible&&!focused;
  const tutoring=showSidebar&&!$('tutor').hidden;
  root.dataset.reference=$('interface').hidden?'standard':'interface';
  root.dataset.tutoring=String(tutoring);
  tutors.visible(tutoring);
  root.dataset.sidebarHidden=String(!showSidebar);root.dataset.focused=String(focused);
  root.dataset.outputExpanded=String(outputExpanded&&!focused);
  $('sidebar-toggle').querySelector('.ce-control-label').textContent=showSidebar?'收起题目':'显示题目';
  $('sidebar-toggle').setAttribute('aria-expanded',String(showSidebar));
  $('focus').querySelector('.ce-control-label').textContent=focused?'退出专注':'专注写代码';$('focus').setAttribute('aria-pressed',String(focused));
  $('result').hidden=!outputExpanded||focused;
  $('output-toggle').textContent=outputExpanded?'收起结果':'展开结果';
  $('output-toggle').setAttribute('aria-expanded',String(outputExpanded&&!focused));
  applySplitWidth();
  syncScroll();
 }
 const tutors=createCourseTutors($('mentors'),$('companion'),$('tutor'),highlight,{
  show(){sidebarVisible=true;focused=false;selectTab($('tutor-tab'))},
  run,
  write(){if(window.matchMedia('(max-width:700px)').matches){sidebarVisible=false;layout()}input.focus()}
 });
 $('sidebar-toggle').onclick=()=>{sidebarVisible=focused?true:!sidebarVisible;focused=false;layout()};
 $('sidebar-close').onclick=()=>{sidebarVisible=false;layout();$('sidebar-toggle').focus()};
 $('focus').onclick=()=>{focused=!focused;layout();input.focus()};
 $('output-toggle').onclick=()=>{outputExpanded=!outputExpanded;layout()};
 layout();
 const storageKey=()=>doc?'tzh.editor.v1.'+doc.absolutePath:null;
 function cache(){if(!doc)return;try{localStorage.setItem(storageKey(),JSON.stringify({content:input.value,revision:doc.revision}))}catch{}}
 function clearCache(){try{localStorage.removeItem(storageKey())}catch{}}
 function state(text, kind=''){status.textContent=text;status.dataset.state=kind;}
 function dirty(){return doc && input.value!==savedText;}
 function controls(){
  const locked=busy||loading||!doc;
  tutors.lock(locked);
  input.readOnly=busy; input.disabled=loading||!doc;
  selection.disabled=busy||loading;
  if(selection.disabled)closeExercisePicker();
  for(const name of ['run','save','restore','reload'])$(name).disabled=locked;
  $('close').disabled=busy||loading;
  $('restore').disabled=locked||!doc?.hasBackup;
  $('run').innerHTML=busy?'正在编译并测试…':'<img src="ui/run.svg" alt="">运行程序 <kbd>'+runShortcut+'</kbd>';
 }
 async function request(action,data,timeout=15000){
  const controller=new AbortController(),id=setTimeout(()=>controller.abort(),timeout);
  try{
   const response=await fetch(action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:controller.signal});
   const body=await response.json().catch(()=>({detail:'本地服务返回了无效响应。'}));
   if(!response.ok){const error=new Error(body.detail||'无法保存，请检查启动窗口和文件写入权限。');error.body=body;throw error}
   return body;
  }catch(error){if(error.name==='AbortError')throw new Error('本地服务响应超时。草稿已保留，请检查启动窗口后重试。');throw error}
  finally{clearTimeout(id)}
 }
 function notice(message, versionConflict=false){
  $('notice').hidden=false;$('notice-text').textContent=message;
  $('conflict-disk').hidden=!versionConflict;$('conflict-draft').hidden=!versionConflict;$('retry').hidden=versionConflict;
 }
 function hideNotice(){$('notice').hidden=true;conflict=null;failed=false;}
 function errorNotice(error){
  failed=true;conflict=error.body?.document||null;
  state(conflict?'文件版本冲突':'未保存到 .c 文件','error');
  notice(conflict?'本地文件已在其他页面或编辑器中修改。本页草稿已保留，请选择要使用的版本。':(error.message==='Failed to fetch'?'无法连接本地服务。草稿已保留，请重新启动游戏后再打开编辑器。':error.message),!!conflict);
 }
 const escape=text=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
 function highlight(text){
  const token=/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|^[ \t]*#[ \t]*[a-z]+|\b(?:int|void|char|short|long|float|double|bool|const|static|struct|typedef|enum|unsigned|signed|size_t|return|if|else|for|while|do|switch|case|break|continue|sizeof|NULL|true|false)\b|\b[A-Z][A-Za-z0-9_]*\b|\b(?:0[xX][\da-fA-F]+|\d+(?:\.\d+)?)\b/gm;
  let result='',end=0;
  for(const match of text.matchAll(token)){
   result+=escape(text.slice(end,match.index));
   const word=match[0],kind=word.startsWith('//')||word.startsWith('/*')?'comment':/^["']/.test(word)?'string':word.trimStart().startsWith('#')?'directive':/^\d/.test(word)?'number':/^(?:int|void|char|short|long|float|double|bool|size_t|NULL|true|false)$/.test(word)||/^[A-Z]/.test(word)?'type':'keyword';
   result+='<span class="ce-'+kind+'">'+escape(word)+'</span>';end=match.index+word.length;
  }
  return result+escape(text.slice(end))+'\n';
 }
 function syncScroll(){
  $('highlight').style.transform=`translate(${-input.scrollLeft}px, ${-input.scrollTop}px)`;
  $('lines').style.transform=`translateY(${-input.scrollTop}px)`;
  $('task-marks').style.transform=`translateY(${-input.scrollTop}px)`;
  $('current-line').style.transform=`translateY(${16+cursorLine*24-input.scrollTop}px)`;
 }
 function cursor(){const before=input.value.slice(0,input.selectionStart),line=before.split('\n').length,column=before.length-before.lastIndexOf('\n');cursorLine=line-1;$('cursor').textContent='行 '+line+'，列 '+column;syncScroll()}
 function taskRanges(){
  const lines=input.value.split('\n'),markers=[];
  lines.forEach((line,i)=>{const m=/^\s*\/\*\s*(\d{2})\b/.exec(line);if(m)markers.push({line:i,exercise:+m[1]})});
  const ranges=[];
  markers.forEach((marker,i)=>{
   if(marker.exercise!==active)return;
   let end=(markers[i+1]?.line||lines.length)-1;
   while(end>marker.line&&!lines[end].trim())end--;
   ranges.push([marker.line,end]);
  });
  if(ranges.length)return ranges;
  // 老师改写或删除题号注释时，仍可按目标函数定位，不依赖固定行号。
  const plain=input.value.replace(/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,part=>part.replace(/[^\n]/g,' '));
  for(const fn of tasks[active].functions){
   const match=new RegExp('\\b'+fn+'\\s*\\([^)]*\\)\\s*\\{').exec(plain);
   if(!match)continue;
   let end=match.index+match[0].length,depth=1;
   for(;end<plain.length&&depth;end++){if(plain[end]==='{')depth++;else if(plain[end]==='}')depth--}
   ranges.push([plain.slice(0,match.index).split('\n').length-1,plain.slice(0,end).split('\n').length-1]);
  }
  return ranges;
 }
 function render(){
  $('highlight').innerHTML=highlight(input.value);
  const ranges=taskRanges();
  $('lines').innerHTML=Array.from({length:input.value.split('\n').length},(_,i)=>'<span'+(ranges.some(([start,end])=>i>=start&&i<=end)?' class="ce-active-number"':'')+'>'+(i+1)+'</span>').join('\n');
  $('task-marks').replaceChildren();
  for(const [start,end] of ranges){
   const mark=document.createElement('div');mark.className='ce-task-mark';mark.dataset.label='当前任务';
   mark.style.top=(16+start*24-5)+'px';mark.style.height=((end-start+1)*24+10)+'px';$('task-marks').append(mark);
  }
  cursor();syncScroll();
 }
 function changed(){
  render();cache();clearTimeout(timer);
  outputExpanded=false;layout();
  $('result-title').textContent='代码已修改，尚未运行';$('result-title').dataset.state='';
  $('result-meta').textContent='再次运行以测试当前代码';
  $('result').textContent='修改会自动保存到本地 .c 文件。点击「运行程序」验证当前版本。';
  if(conflict){state('文件版本冲突','error');return}
  state(dirty()?'尚未保存':'已保存到 .c 文件',dirty()?'dirty':'saved');
  if(dirty()&&!composing)timer=setTimeout(()=>flush().catch(()=>{}),750);
 }
 async function flush(){
  clearTimeout(timer);
  if(!doc)return null;
  if(conflict)throw new Error('请先处理文件版本冲突，再保存或运行。');
  if(inFlight){await inFlight;return flush()}
  if(!dirty()){state('已保存到 .c 文件','saved');return {revision:doc.revision}}
  const content=input.value,revision=doc.revision,exercise=exerciseCode(active);
  state('正在保存…','saving');cache();
  inFlight=(async()=>{
   try{
    const next=await request('save',{exercise,revision,content});
    doc=next;savedText=content;failed=false;hideNotice();controls();
    if(!dirty()){clearCache();state('已保存到 .c 文件','saved')}else{cache();state('尚未保存','dirty')}
    return {revision:doc.revision};
   }catch(error){errorNotice(error);throw error}
  })();
  try{await inFlight}finally{inFlight=null}
  return dirty()?flush():{revision:doc.revision};
 }
 function setDocument(next){
  doc=next;savedText=next.content;input.value=next.content;hideNotice();
  $('filename').textContent=next.path;$('interface').innerHTML=highlight(next.header);
  const signatures=tasks[active].functions.map(fn=>new RegExp('(?:^|\\n)[ \\t]*([^\\n;{}]*\\b'+fn+'\\s*\\([^;{}]*\\))\\s*;').exec(next.header)?.[1].replace(/\s+/g,' ').trim()||fn);
  $('task').querySelector('.ce-target code').textContent=signatures.join('\n');
  $('shared').textContent=active===6||active===7||active===11?'06、07 和 11 共用 stack.c。请保留其他函数，切换题目可分别测试。':(active<=3||active===10||active===14)?'练习 01—03、10 和 14 共用链表文件，请保留其他函数。':(active===8||active===13)?'练习 08 和 13 共用 sort.c，请保留另一题的函数。':'本题打开对应模块的完整源码，可添加辅助函数。';
  input.scrollTop=0;input.scrollLeft=0;render();state('已保存到 .c 文件','saved');controls();
 }
 function task(n){
  $('explanation-tab').textContent=n>=17?'设计自查':'答案解析';
  const t=tasks[n];$('title').textContent='练习 '+exerciseCode(n)+' · '+t.title;
  $('input-policy').hidden=t.allowPaste!==false;
  $('input-policy').querySelector('span').textContent=t.allowCopy===false?'本题需手动输入，已禁用复制、粘贴和拖入代码。':
   t.allowPaste===false?'本题需手动输入，已禁用粘贴和拖入代码。':'';
  $('task').replaceChildren($('input-policy'));
  const h=document.createElement('h2');h.textContent=t.brief;$('task').append(h);
  const target=document.createElement('div');target.className='ce-target';
  target.innerHTML='<button type="button" class="ce-target-jump"><span><small>目标实现函数</small><code></code></span><img src="ui/target.svg" alt=""></button>';
  target.querySelector('code').textContent=t.functions.join(' / ');target.querySelector('button').onclick=jump;
  const topics=t.structures||t.concepts;
  if(topics?.length){
   const meta=document.createElement('div');meta.className='ce-task-meta';
   const label=document.createElement('span');label.className='ce-task-meta-label';label.textContent=t.structures?'涉及数据结构':'涉及知识';meta.append(label);
   const tags=document.createElement('span');tags.className='ce-task-tags';
   for(const topic of topics){const tag=document.createElement('span');tag.className='ce-task-tag';tag.textContent=topic;tags.append(tag)}
   meta.append(tags);target.append(meta);
  }
  $('task').append(target);
  const spec=taskSpecs[n];
  if(spec){
   const card=document.createElement('section');card.className='ce-task-spec';
   const title=document.createElement('h3');title.textContent='题目说明';card.append(title);
   for(const [label,key] of [['题意','statement'],['输入','input'],['输出','output'],['约束','constraints']]){
    if(!spec[key])continue;
    const block=document.createElement('div');block.className='ce-task-spec-block';
    const heading=document.createElement('h4');heading.textContent=label;block.append(heading);
    const value=document.createElement(key==='example'?'pre':'p');value.textContent=spec[key];block.append(value);card.append(block);
   }
   $('task').append(card);
  }
  const example=taskExamples[n];
  if(example){
   const examples=document.createElement('section');examples.className='ce-task-examples';
   const title=document.createElement('h3');title.textContent='示例 1';examples.append(title);
   for(const [label,key] of [['输入','input'],['输出','output'],['解释','explanation']]){
    const block=document.createElement('div');block.className='ce-task-example-block';
    const heading=document.createElement('h4');heading.textContent=label;block.append(heading);
    const value=document.createElement(key==='解释'?'p':'pre');value.textContent=example[key];block.append(value);examples.append(block);
   }
   $('task').append(examples);
  }
  const list=document.createElement('ol');for(const line of t.steps){const li=document.createElement('li');li.textContent=line;list.append(li)}$('task').append(list);
  const p=document.createElement('div');p.className='ce-task-next';
  p.innerHTML='<strong><img src="ui/check.svg" alt="">测试通过后</strong><p></p>';p.querySelector('p').textContent=t.result;$('task').append(p);
  placeInputPolicy();
 }
 function placeInputPolicy(){
  const policy=$('input-policy');
  if($('task').hidden)root.querySelector('.ce-filebar').after(policy);
  else $('task').prepend(policy);
 }
 function jump(){
  const match=new RegExp('\\b'+tasks[active].functions[0]+'\\s*\\(').exec(input.value);
  if(!match)return;
  const start=input.value.lastIndexOf('\n',match.index)+1;
  input.focus();input.setSelectionRange(start,start);
  const lineHeight=parseFloat(getComputedStyle(input).lineHeight)||24;
  input.scrollTop=Math.max(0,(input.value.slice(0,start).split('\n').length-4)*lineHeight);syncScroll();cursor();
 }
 async function load(n, recover=true){
  loading=true;controls();state('正在读取本地文件…');
  try{
   const next=await request('source',{exercise:exerciseCode(n)});active=+n;refreshExerciseOptions();task(n);setDocument(next);
   renderCourseExplanation($('explanation'),next.explanation);
   tutors.load(next);
   if(recover){
    let draft;try{draft=JSON.parse(localStorage.getItem(storageKey()))}catch{}
    if(draft&&typeof draft.content==='string'&&draft.content!==next.content){
     input.value=draft.content;render();
     if(draft.revision===next.revision){state('已恢复未保存草稿','dirty');timer=setTimeout(()=>flush().catch(()=>{}),750)}
     else{conflict=next;state('发现未保存草稿','error');notice('发现上次未保存的草稿，磁盘文件也已变化。请选择要使用的版本。',true)}
    }else clearCache();
   }
   $('result-title').textContent='运行结果';$('result-title').dataset.state='';$('result-meta').textContent='保存后编译本地 C 文件';$('result').textContent='在右上方运行程序，查看编译信息与测试结果。';
   outputExpanded=false;layout();
  }catch(error){errorNotice(error);selection.value=active}
  finally{loading=false;controls();if(doc)jump()}
 }
 async function show(n){
  if(!root.hidden){if(n!==active)await switchExercise(n);return}
  initialFocus=document.activeElement;root.hidden=false;options.onPause();refreshExerciseOptions();await load(n);
 }
 async function switchExercise(n){
  if(busy||loading)return;
  selection.value=active;
  try{await flush();options.onExercise(+n);await load(+n)}catch(error){if(!failed)notice(error.message,!!conflict)}
 }
 async function close(){
  if(busy||loading)return;
  try{await flush()}catch(error){if(!failed)notice(error.message,!!conflict);return}
  finishSplitDrag();closeExercisePicker();tutors.visible(false);root.hidden=true;options.onReturn();initialFocus?.focus();
 }
 function setReport(report){
  if(root.hidden)return;
  refreshExerciseOptions();
  if(focused){focused=false;sidebarVisible=false}
  outputExpanded=true;layout();
  tutors.report(report);
  const ok=report.state==='passed';
  $('result-title').dataset.state=ok?'passed':report.state==='running'?'running':'failed';
  $('result-title').textContent=ok?(report.bonus&&report.bonus.state!=='passed'?'必做通过':'全部通过'):report.state==='running'?'正在编译并测试…':report.state==='compile'?'编译失败':report.state==='timeout'?'运行超时':report.state==='crash'?'程序异常退出':report.state==='failed'?'测试未通过':'未能运行';
  $('result-meta').textContent=report.total?'已通过 '+report.passed+' / '+report.total+' 组用例':doc?.path||'';
  const bonus=report.bonus,optional=active===18?'90 秒剪辑':'自动配药';
  const extra=!bonus?'':bonus.state==='passed'?optional+'也通过了 '+bonus.total+' 组测试。':
   optional+'（选做）未通过。'+(bonus.group||'')+' '+(bonus.detail||'');
  $('result').textContent=ok?'新代码已生效。'+tasks[active].result+extra:report.state==='running'?'代码已保存，正在使用本机 C 编译器运行测试。':[
   report.group?'未通过：第 '+(report.passed+1)+' 组 · '+report.group:'',report.diagnostics||report.detail||'请检查本题函数后再次运行。',
   report.active?'游戏保留上次通过的版本。':''
  ].filter(Boolean).join('\n\n');
 }
 async function run(){
  if(busy||loading||!doc)return;
  busy=true;controls();
  try{await options.onRun()}finally{busy=false;controls();input.focus()}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([input.value],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=(doc?.path.split('/').pop()||'draft.c');link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 $('close').onclick=()=>close();$('save').onclick=()=>flush().catch(()=>{});$('run').onclick=()=>run();$('retry').onclick=()=>flush().catch(()=>{});$('download').onclick=download;
 window.addEventListener('storage',event=>{if(event.key===completionStorageKey)refreshExerciseOptions()});
 const tabs=[...root.querySelectorAll('.ce-tabs [role="tab"]')];
 function selectTab(selected){
  for(const tab of tabs){
   const current=tab===selected;
   tab.setAttribute('aria-selected',String(current));
   tab.tabIndex=current?0:-1;
   document.getElementById(tab.getAttribute('aria-controls')).hidden=!current;
  }
  placeInputPolicy();
  layout();
 }
 for(const tab of tabs)tab.onclick=()=>selectTab(tab);
 $('reload').onclick=async()=>{
  if(dirty()&&!confirm('重新读取会替换本页未保存的修改。确定读取磁盘中的文件吗？'))return;
  clearTimeout(timer);if(inFlight)try{await inFlight}catch{}
  clearCache();await load(active,false);
 };
 $('restore').onclick=async()=>{
  if(!confirm('恢复首次编辑前的代码？当前代码会另存一份备份。'))return;
  loading=true;controls();
  try{await flush();const next=await request('restore',{exercise:exerciseCode(active),revision:doc.revision});setDocument(next);clearCache();notice('已恢复初始代码。恢复前的作业保存在 .editor-backups 文件夹中。');$('retry').hidden=true}
  catch(error){errorNotice(error)}finally{loading=false;controls()}
 };
 $('conflict-disk').onclick=async()=>{
  if(!conflict||!confirm('改用磁盘版本？建议先导出本页代码，保留当前草稿。'))return;
  clearTimeout(timer);if(inFlight)try{await inFlight}catch{}
  clearCache();await load(active,false);
 };
 $('conflict-draft').onclick=async()=>{
  if(!conflict||!confirm('用本页草稿覆盖刚刚读取的磁盘版本？'))return;
  doc.revision=conflict.revision;savedText=conflict.content;hideNotice();await flush().catch(()=>{});
 };
 function restrictCodeImport(event){
  if(tasks[active].allowPaste!==false)return;
  event.preventDefault();
  $('input-policy').querySelector('span').textContent='已阻止粘贴或拖入代码，请在本题中手动编写。';
 }
 input.addEventListener('copy',event=>{
  if(tasks[active].allowCopy!==false)return;
  event.preventDefault();
  $('input-policy').querySelector('span').textContent='本题编辑区已禁用复制，请手动编写代码。';
 });
 input.addEventListener('paste',restrictCodeImport);
 input.addEventListener('drop',restrictCodeImport);
 input.addEventListener('dragover',event=>{if(tasks[active].allowPaste===false)event.preventDefault()});
 input.addEventListener('beforeinput',event=>{
  if(['insertFromPaste','insertFromPasteAsQuotation','insertFromDrop'].includes(event.inputType))restrictCodeImport(event);
 });
 input.addEventListener('input',changed);input.addEventListener('scroll',syncScroll);
 input.addEventListener('click',cursor);input.addEventListener('keyup',cursor);input.addEventListener('select',cursor);
 input.addEventListener('compositionstart',()=>{composing=true;clearTimeout(timer)});
 input.addEventListener('compositionend',()=>{composing=false;changed()});
 function insert(text){if(!document.execCommand('insertText',false,text)){input.setRangeText(text,input.selectionStart,input.selectionEnd,'end');changed()}}
 // 在窗口捕获阶段阻止游戏快捷键；文字输入和系统编辑快捷键仍交给浏览器。
 window.addEventListener('keydown',event=>{
  if(root.hidden)return;
  event.stopImmediatePropagation();
  if(event.isComposing||composing)return;
  if(splitKey(event))return;
  if(exercisePickerKey(event))return;
  if(tutors.handleKey(event))return;
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='s'){event.preventDefault();if(!busy)flush().catch(()=>{});return}
  if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();run();return}
  if(event.key==='Escape'){event.preventDefault();close();return}
  if(tabs.includes(event.target)){
   const index=tabs.indexOf(event.target);
   const next={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:tabs.length-1}[event.key];
   if(next!==undefined){
    event.preventDefault();
    const tab=tabs[(next+tabs.length)%tabs.length];
    selectTab(tab);tab.focus();return;
   }
  }
  if(event.key==='Tab'&&event.target!==input){
   const buttons=[...root.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex="0"]')].filter(e=>!e.hidden&&e.getClientRects().length);
   const first=buttons[0],last=buttons.at(-1);
   if(event.shiftKey&&event.target===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&event.target===last){event.preventDefault();first.focus()}
  }
  if(event.target!==input||busy)return;
  if(!event.metaKey&&!event.ctrlKey&&!event.altKey&&['(',')','[',']','{','}','Backspace','Enter'].includes(event.key)){
   const edit=courseEditAction(input.value,input.selectionStart,input.selectionEnd,event.key);
   if(edit){
    event.preventDefault();
    if(!edit.skip){input.setSelectionRange(edit.from,edit.to);insert(edit.text)}
    input.setSelectionRange(edit.cursor,edit.selectionEnd??edit.cursor);cursor();return;
   }
  }
  if(event.key==='Tab'){
   event.preventDefault();
   if(input.selectionStart===input.selectionEnd&&!event.shiftKey)insert('    ');
   else{
    const start=input.value.lastIndexOf('\n',input.selectionStart-1)+1,end=input.selectionEnd,block=input.value.slice(start,end);
    input.setSelectionRange(start,end);insert(block.split('\n').map(line=>event.shiftKey?line.replace(/^(?: {1,4}|\t)/,''):'    '+line).join('\n'));
   }
  }
 },true);
 window.addEventListener('keyup',event=>{if(!root.hidden)event.stopImmediatePropagation()},true);
 for(const event of ['pointerdown','pointerup','click','wheel'])root.addEventListener(event,e=>e.stopPropagation());
 window.addEventListener('beforeunload',event=>{
  if(!dirty()&&!inFlight)return;cache();event.preventDefault();event.returnValue='';
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty()&&!conflict)flush().catch(()=>{})});
 return {show,flush,setReport,get visible(){return !root.hidden},get revision(){return doc?.revision}};
}

// 解析按题号加载。所有讲解只操作左栏，不读取或修改编辑区的代码。
function renderCourseExplanation(panel,lesson){
 panel.replaceChildren();
 panel.scrollTop=0;
 if(!lesson){panel.textContent='本题暂时没有解析。';return}
 function add(parent,tag,text='',className=''){
  const el=document.createElement(tag);
  if(className)el.className=className;
  el.textContent=text;parent.append(el);return el;
 }
 function button(parent,label){
  const el=add(parent,'button',label);el.type='button';return el;
 }
 const header=add(panel,'div','','ce-lesson-head');
 add(header,'h2',lesson.topic);
 const toggle=button(header,'展开全部');
 const sections=[];
 function section(title){
  const part=add(panel,'details','','ce-lesson-section');
  sections.push(part);
  const heading=add(part,'summary');
  add(heading,'span',String(sections.length).padStart(2,'0'),'ce-lesson-number');
  heading.append(title);
  part.ontoggle=()=>{
   toggle.textContent=sections.every(s=>s.open)?'收起全部':'展开全部';
  };
  heading.onclick=()=>requestAnimationFrame(()=>{
   if(!part.open||panel.hidden)return;
   const top=part.getBoundingClientRect().top-panel.getBoundingClientRect().top;
   if(top+part.offsetHeight>panel.clientHeight)panel.scrollTop+=top;
  });
  return add(part,'div','','ce-lesson-content');
 }
 const intro=section('这道题要做什么？');
 intro.parentElement.open=true;
 add(intro,'p',lesson.intro);
 const prompt=add(intro,'div','','ce-lesson-prompt');
 add(prompt,'strong','先想一想');
 add(prompt,'p',lesson.question);

 const glossary=add(section('先认识几个词'),'dl');
 for(const [term,meaning] of lesson.terms){
  add(glossary,'dt',term);add(glossary,'dd',meaning);
 }

 const example=section('跟着例子走一遍');
 const controls=add(example,'div','','ce-lesson-controls');
 const prev=button(controls,'上一步'),count=add(controls,'span'),next=button(controls,'下一步');
 const frame=add(example,'div','','ce-lesson-frame');
 frame.setAttribute('aria-live','polite');
 frame.setAttribute('aria-atomic','true');
 function showFrame(index){
  const {title,cells,labels,highlight,text}=lesson.frames[index];
  const last=index===lesson.frames.length-1;
  prev.disabled=index===0;
  count.textContent=(index+1)+' / '+lesson.frames.length;
  next.textContent=last?'再看一遍':'下一步';
  prev.onclick=()=>showFrame(index-1);
  next.onclick=()=>showFrame(last?0:index+1);
  frame.replaceChildren();
  add(frame,'strong',title);
  const diagram=add(frame,'div','',lesson.tree?'ce-diagram ce-tree':'ce-diagram');
  cells.forEach((value,i)=>{
   if(i&&lesson.link)add(diagram,'span',lesson.link,'ce-link');
   const node=add(diagram,'div','','ce-node');
   if(labels)add(node,'small',labels[i]);
   const box=add(node,'span',value);
   if(highlight.includes(i))box.className='ce-mark';
  });
  add(frame,'p',text);
 }
 showFrame(0);

 if(lesson.pseudocode){
  const pseudo=section('伪代码');
  add(pseudo,'p','← 表示把右边的值存到左边。缩进的行属于上面的判断或循环。','ce-lesson-hint');
  add(pseudo,'p','点任意一行，看这一步的例子。','ce-pseudo-tip');
  for(const block of lesson.pseudocode){
   const group=add(pseudo,'div','','ce-pseudo');
   const label=add(group,'h3');
   add(label,'span',block.title);
   add(label,'small',block.name);
   // 每两格空格表示一级缩进。自动换行时保持同一行的缩进和引导线。
   block.lines.forEach(([source,example],index)=>{
    const line=source.trimStart();
    const row=add(group,'details','','ce-pseudo-row');
    const heading=add(row,'summary');
    add(heading,'span',String(index+1).padStart(2,'0'),'ce-pseudo-no').setAttribute('aria-hidden','true');
    const text=add(heading,'span','','ce-pseudo-text');
    text.style.setProperty('--depth',(source.length-line.length)/2);
    const parts=line.split(/(如果|否则|返回|当(?= )|按(?= )|从(?= )|逐级重复|交换(?= )|取余|←|[<>≤≥≠=+−]|\d+)/);
    parts.forEach((part,i)=>{
     if(i%2)add(text,'span',part,/^\d/.test(part)?'ce-pseudo-value':'ce-pseudo-key');
     else text.append(part);
    });
    add(row,'p',example);
    row.ontoggle=()=>{
     if(row.open)row.scrollIntoView({block:'nearest'});
    };
   });
  }
 }

 const steps=add(section('动手写时怎么想？'),'ol');
 for(const step of lesson.steps)add(steps,'li',step);
 const review=section('写完怎么检查？');
 add(review,'p','先猜结果，再点开问题核对。','ce-lesson-hint');
 for(const [question,answer] of lesson.checks){
  const check=add(review,'details','','ce-lesson-check');
  add(check,'summary',question);add(check,'p',answer);
 }
 const cost=add(review,'details','','ce-lesson-check');
 add(cost,'summary','再想一步 · 效率怎么样？');add(cost,'p',lesson.cost);
 toggle.onclick=()=>{
  const open=!sections.every(s=>s.open);
  for(const part of sections)part.open=open;
  panel.scrollTop=0;
 };
}
