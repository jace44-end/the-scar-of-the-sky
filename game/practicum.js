function createPracticum(){
 const seal=createMirrorSeal(),dream=createInnDream();
 const passed=window.courseFlags||{}, key='tzh.linked.v1.';
 const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(key+name))??fallback}catch{return fallback}};
 const store=(name,value)=>{try{localStorage.setItem(key+name,JSON.stringify(value));return true}catch{return false}};
 const complete=read('complete',{}),code=n=>String(n).padStart(2,'0'),ready=n=>passed[code(n)]===true;
 let active=1,tab=0,hint=0,pending=false,warning='',snapshotOK=true;
 let lastBag=read('lastBag',null),lastMove=null;
 // 上一版的第 17 格曾属于另一题，禁止旧记录误点亮新任务。
 if(!read('craft17',false)){delete complete[17];store('complete',complete);store('craft17',true)}
 const finishTask=n=>{complete[n]=true;store('complete',complete)};
 const progress=()=>names.slice(1).filter((_,i)=>ready(i+1)&&complete[i+1]).length;
 const names=['','封面选章','初得宝物','行囊用药','镜纹解封','如影随形','客栈十二级','山路四十级','听天由命','赶往祭场','保存游戏进度','未了的心愿','公山梦的游戏','谁在前面','并肩作战','斥候密报','往事如烟'];
 names[17]='神农鼎 · 照方炼药';
 names[18]='来时路';
 if(!read('road18',false)){delete complete[18];store('complete',complete);store('road18',true)}
 const road=createRoadLab({run,ready,finishTask,read,store,names});
 function openRoad(){open(18);if(ready(18))selectTab(2)}
 const craft=createCraftLab({ready,run,finishTask});
 const intel=createIntelLab({ready,run,open,finishTask});
 const fifth=createFifthLab({ready,run,open,finishTask});
 const hints=[null,[
  ['你看，四个章目在纸上的位置，和翻阅的次序可能不同。','咱们先照着 order 找出每个章目，再把它们连起来。'],
  ['从第一章往左翻，应该回到最后一章。','记得把末章的右边也接回第一章。','如果只有一章，左右两边都指向它自己就好。'],
  ['从“起”出发，依次按左、右、右。','看看 current 指向的章目是不是“结、起、承”？']
 ],[
  ['咦，行囊里好像已经有一份金创药了。','刚捡到的两份，能和它放在一起吗？','头结点 head 不放物品，从 head->next 开始找吧。'],
  ['咱们沿着链表，一件一件核对物品编号。','找到相同的药，先看看数量相加会不会溢出。','能装下的话，只改数量 quantity，位置不用动。'],
  ['要是一直没找到，就记住最后一个结点。','先给新物品建好结点，把 next 设为 NULL，再接到末尾。','参数不合法或分配失败时，原来的行囊可不能动。']
 ],[
  ['要是最后一份药也用完了，谁来把行囊重新连好呢？','咱们从头结点出发，找药时也记住它前面的结点。'],
  ['先数一数，药够用吗？','要是不够，返回 0 就好，数量和指针都要留在原样。'],
  ['还有剩余就只扣掉用量。用完了，就让前一个结点','直接连向后一个，再释放中间摘下的结点。','头结点要一直留着哦。']
 ],[
  ['你看，昆仑镜左边的符文，应该在右边哪儿出现呢？','咱们从根的左右两个孩子开始，写个小函数，','每次只比较一对镜中相对的结点。'],
  ['要是两边都空着，这一对就对上了。','要是只有一边空着，或是两枚符文的值不同，','镜纹就对不上啦。'],
  ['再往下看，镜子会把左右翻过来。','左树的左孩子和右树的右孩子配成一对，','剩下的两个孩子也配成一对。两对都得递归检查哦。']
 ],[
  ['符鬼要踩着最早的那枚脚印往前走。','用 front 记住它，再用 rear 标出下一枚脚印该放哪儿。'],
  ['先看看 size，队里还有多少枚脚印？','满了就不能再放，空了也不能取。','这两种时候都要保留原来的位置和数量。'],
  ['走到最后一格，再往前一步就回到第 0 格啦。','下标加一后，试试对 CAPACITY 取余。']
 ],[
  ['假如你已经站在第十二级台阶上了，','刚才那一步，可能是从哪两级迈上来的呢？'],
  ['站在第 0 级，留在原地也算一种走法。','要到第 1 级，又有几种走法呢？','这两处都能让递归停下来。'],
  ['最后走一级和最后走两级，走法不会重复。','分别递归算出到前一级、前两级的走法数，','再把它们加起来吧。']
 ],[
  ['先画一画走四级台阶的递归过程吧。','瞧，到第 2 级的走法，你算了几遍？'],
  ['咱们换个方向，从山脚往上数。','先记下第 0 级和第 1 级的走法数，再逐级往上推。'],
  ['每次只需要最近两级的走法数。','先算出下一级，再把两个数往前挪一格。','想想四十级的结果，记得用足够宽的整数类型。']
 ],[
  ['咱们把竹签排成一排，先从最右边定下位置。','已经排好的签，下一轮就别再动它啦。'],
  ['还剩四支签时，哪一支有机会排在最右边？','四支都有机会，包括本来就在最右边的那支。','把 rand() 得到的数除以四，余数能是哪几个下标呢？'],
  ['把抽到的签和这段里最右边的签交换，','再把剩余支数减一。','只剩最后一支时，它的位置是不是已经定好了？']
 ],[
  ['先想想从起点走一段，能到达哪些路口。','队列里先放起点，入队时就给路口做标记。'],
  ['取出队首时，调用 visit_junction(u) 记录足迹。','只把未发现的邻居放进队尾，并记下它从哪里来。'],
  ['从终点沿前驱往回走，会先得到一条反向的路。','把它倒过来写进 path，记得包括起点和终点。']
 ],[
  ['试着把 GameState 整体复制一遍。','地图和体力有了副本。那 bag.next 指着哪里呢？'],
  ['让副本先拥有一条空链，沿原链逐个复制物品。','用尾指针把新结点串起来，别把原来的 next 也带过去。'],
  ['覆盖前先想想，中途分配失败了怎么办？','新链全部建好后，才可以释放旧存档的数据结点。','内嵌的头结点不用释放。']
 ],[
  ['行记最上面是眼前的事。先确认 done 是否为 0，','如果要完成一件事，先和原栈顶核对。'],
  ['交接后留下几项？有空位才接新的嘱托。','可以按编号做一张标记表，先标旧任务，再查新任务。','要是最后一项重复，前面几项也不能留下。'],
  ['师伯母说先打听下落，再炼药。','要让打听下落留在栈顶，哪一件该先放进去呢？']
 ],[
  ['谜底 1123，猜 0111。第二位都是 1，算一阳。','已经配成一对的两个 1，还能再拿来计阴吗？'],
  ['把剩下的谜底数字分成十格，分别记下各有几个。','猜的数字每配成一对，就从对应的格子里拿走一个。'],
  ['最后一个 1 也想来配对，可是格子里已经空啦。','把阳数和阴数都写进 result，零也别漏掉。','可以用 snprintf，缓冲区有 HINT_CAP 个字节。']
 ],[
  ['靖仇、小雪、张烈依次编号为 0、1、2。','画谁在前，只要把编号写进 order 就好。'],
  ['先排好左边这一小段。新来的编号是 i，','用 y[i] 和左边那个人的 y[order[j-1]] 比。'],
  ['只有左边那个人的脚底更低时，才把编号右移。','同高就停。把 i 写进空出的那一格。']
 ],[
  ['把两条链的第一个结点摆在一起。','比较的是 pool 下标指向的 tick，不是下标本身。'],
  ['两件事同时发生，先接动作。','选好一个结点，先记住它原来的下一位。'],
  ['记住新链的头和尾，把选中的结点接到尾部。','一边空了就接上另一整段。两边都空时返回 −1。']
 ],[
  ['先按无符号字节处理关键词，每读一个字节都对 7 取余。','神农鼎和船舶都落在 4 号桶。它们是同一个词吗？'],
  ['用 strcmp 沿 Keyword.next 找到对应的词。','接着沿 reports 查编号。两条链要分开走。'],
  ['遇到相同编号就停，否则追加到编号链尾。','新词先准备好两个结点，成功后再接到桶头。']
 ],[
  ['先把对白追加到顺序表，记下它所在的下标。','人物链只要保存这个下标，原文留在表中。'],
  ['最新的结点接到表头。小雪说了第 1、3、5 句，','从她的表头出发，就能由近及远找到这三句。'],
  ['先检查章节，再在正文里匹配关键词。','想看上下文时，回到原表找相邻的句子。'],
  ['释放结点之前，把下一个结点的地址保存好。','不要释放对白文字，最后把每个表头都清空。']
 ]];
 hints[17]=[
  ['照方新炼一颗祛邪丹，已有的成丹请原样留下。','可清心露若已经备好，这一支还用往下细算吗？'],
  ['百草液和雪莲都用青叶。','你若分别给它们一份完整的行囊，同一片青叶就会用上两遍。'],
  ['先炼雪莲，或是先备好百草液，都可以。','只要每一炉开火时，它需要的材料就已经备齐。'],
  ['试着问一句，三份能炼，两份会炼不出来吗？','每次试算都要用原来的行囊。'],
  ['假如甲方取走了唯一一朵雪莲，丙方就开不了炉。','把甲方占用的药材归还后，换乙方再试试。']
 ];
 hints[18]=[
  ['先把林径、山腰、林径画成三个结点。','改掉一个 next，能不能继续找到下一个？'],
  ['连续两句都在林径，只算一次到访。','如果中途去了山腰，再回来呢？'],
  ['人物编号能直接当数组下标。','第一句可能恰好是 0 号，怎么判断一个人还没开口？'],
  ['试试一章有十三句，另一章只有一句。','先留出哪几个位置，才不会漏掉整章？'],
  ['选做可以试试枚举。十二句，每句有留、删两种选择。','也可以把剩余秒数和已入选章节一起作为动态规划的状态。']
 ];
 const praiseLines=['',
  '四个章目首尾相连啦！往左往右都能翻过去了。',
  '太好了！同一种药放在一起，还给别的宝物留出了地方。',
  '用量算得真准，用完一格，前后的物品也接好了！',
  '你把内外两对镜纹都照应到了，昆仑镜可以解封啦！',
  '每一枚脚印都按次序留好了，符鬼能跟上你啦！',
  '十二级台阶的走法都算清楚啦，你想得真周到！',
  '只记住最近两级，就走完了四十级，真巧妙！',
  '每支竹签都有机会被抽到了，这下可以安心抽签啦！',
  '找到去祭场的路了！回到洞窟，看看光是怎样穿过岔路的。',
  '行囊也有独立的副本了，用药之后可以读档看看。',
  '这回先去哪里、回来后还要做什么，都记清楚了！',
  '连重复的数也配得刚刚好！这回可以听听公山梦怎么说啦。',
  '转过身再走几步，看看谁从同伴身后走到了前面。',
  '招式和声音都接好了。听听三个人出手时的动静！',
  '同桶的词分清了，重复的密报也只留了一份！',
  '顺着人物索引，能找到她说过的每一句话啦！',
  '药材都备齐了，看看你开的方子吧！','片尾已经排好了。'
 ];
 const demoNames={4:'递归演示',5:'足迹回看',6:'递归演示',7:'循环演示',8:'洗签演示',9:'洞窟推演',10:'存档对照',11:'交接推演',12:'阴阳推演',13:'遮挡演示',14:'合击推演',15:'密报推演',18:'来时路',17:'药方试炼',16:'索引推演'};
 function tabNames(){
  return ['任务要求','分步提示',demoNames[active]||'结构对照']
 }
 const lots=createLotDraw({
  draw:()=>ready(8)?run({op:'shuffle'}):null,
  block:()=>open(8,true),
  save:()=>{if(!reviewing)snapshotOK=store('checkpoint',{seconds:floor(playSeconds),lots:true,stage:2,scene:'shop',x:hero.x,y:hero.y,dir:1,stats})},
  clear:()=>{if(!reviewing&&read('checkpoint',null)?.lots)store('checkpoint',null)},
  complete:()=>{if(!reviewing)finishTask(8)}
 });
 const portraits={};
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
 for(const expression of ['front','smile','praise']){
  const portrait=new Image();
  portrait.src='xue-'+expression+'.webp';
  portraits[expression]=portrait
 }
 let lineStart=0;
 function showHint(index){
  hint=index;
  lineStart=reducedMotion.matches?0:performance.now();
  hot=[]
 }
 function finishLine(){lineStart=0}
 function drawHintDialogue(praise){
  const face=praise?'praise':hint===1?'smile':'front';
  const portrait=portraits[face];
  if(portrait.complete&&portrait.naturalWidth){
   const width=W/3,height=width*portrait.naturalHeight/portrait.naturalWidth;
   c.save();c.imageSmoothingQuality='high';
   c.drawImage(portrait,W-width,H-height,width,height);
   c.restore()
  }
  rim(54,67,770,586,gold,'#0b1b29f9',1.5,10);
  rim(63,76,752,568,'#c39e6466',null);
  txt('练习 '+code(active)+'　·　'+names[active],94,127,33,gold,'left',kai);
  txt('学习进度  '+progress()+' / '+names.filter(Boolean).length,648,127,17,ivory,'right',song);
  button(674,104,111,45,praise?'看题目':'返回',praise?()=>selectTab(0):closeSheet,false,19);
  tabNames().forEach((name,i)=>{
   button(94+234*i,179,222,49,name,()=>selectTab(i),!praise&&i===1,20)
  });
  line(94,253,784,253,'#bf9a5f80');
  txt('小雪',96,296,29,gold,'left',kai);
  if(praise){
   txt('全部通过　'+report.passed+' / '+report.total,195,296,20,mint);
   txt(praiseLines[active],96,366,22,ivory,'left',song,600,683);
   txt('新代码已生效。回到游戏，'+retry[active]+'吧！',96,411,22,ivory,'left',song,600,683);
   button(555,479,226,48,'返回游戏',closeSheet,true,20)
  }else{
   txt((hint+1)+' / '+hints[active].length,186,296,18,ivory,'left',sans);
   txt(ready(active)?'测试通过':'测试未通过',782,296,18,ready(active)?mint:gold,'right');
   let remaining=lineStart?Math.floor((performance.now()-lineStart)/42)+1:Infinity;
   for(const [i,row] of hints[active][hint].entries()){
    if(remaining<=0)break;
    txt(row.slice(0,remaining),96,351+i*43,22,ivory,'left',song,500,683);
    remaining-=row.length
   }
   area(94,322,690,144,finishLine);
   if(hint>0)button(95,479,151,48,'上一句',()=>showHint(hint-1),false,19);
   const last=hint===hints[active].length-1;
   button(585,479,196,48,last?'从头查看':'下一句',()=>showHint(last?0:hint+1),true,20)
  }
  line(94,554,784,554,'#bf9a5f80');
  txt(praise?'Esc　查看题目':'← →　切换页签　 Esc　返回',94,599,16,ivory);
  button(306,575,151,48,'编写代码  E',editCode,true,18);
  button(470,575,155,48,praise?'再次运行  R':'运行程序  R',checkExercise,true,18);
  drawHomeButton(637,146)
 }
 const trail=createSpiritTrail({
  ready:()=>ready(5),call:data=>run(data,true),
  saveHere:steps=>{
   snapshotOK=!reviewing&&store('checkpoint',{seconds:floor(playSeconds),trail:true,steps,x:hero.x,y:hero.y,dir:hero.dir,stats})
  },
  show:failed=>{
   warning=failed?'足迹未能接续，请保存代码后点击「运行程序」。':'';
   fx('bell',.14,.87);open(5,true)
  },
  complete:()=>{
   if(!reviewing)store('checkpoint',null);
   if(!complete[5]){finishTask(5);message('符鬼跟上来了　·　按 K 查看足迹');fx('bell',.19)}
  }
 });
 function openTrail(){open(5);if(ready(5))selectTab(2)}
 let bagTask=2;
 function start(s){
  seal.lift=0;seal.available=false;
  bagTask=s?.medicine?3:2;
  warning='';lastBag=null;
 }
 function resume(){
  const s=read('checkpoint',null);
  if(!s?.stats?.pack||!s.stats.boxes||!Number.isFinite(s.x)||!Number.isFinite(s.y))return;
  if(s.stairs||s.lots)moonLaunch(s);
  else if(s.trail&&s.stats.fox)begin(6,false,s);
  else if(s.mirror)begin(3,false,s);
  else if(s.medicine&&s.stats.hp<100&&s.stats.pack.includes(4))begin(1,false,s);
  else if(!s.medicine&&!s.stats.boxes.includes(3))begin(0,false,s)
 }
 async function run(input,background=false){
  if(!background)pending=true;
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4500);
  try{
   const r=await fetch('run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal:ctrl.signal});
   if(!r.ok)throw Error('未取得有效的 C 结果');
   if(!background)warning='';
   return await r.json()
  }catch{
   if(!background)warning='调用失败，状态已保留。请重新运行脚本，使用新打开的页面。';
   return null
  }finally{clearTimeout(timer);if(!background)pending=false}
 }
 const source=n=>n===18?'road/road.c':n===17?'tree/tree.c':n===12?'search/search.c':n===16?'memo/memo.c':n===15?'intel/intel.c':n===9?'graph/graph.c':n===8||n===13?'sort/sort.c':n===6||n===7||n===11?'stack/stack.c':n===5?'queue/queue.c':n===4?'tree/tree.c':'linked_list/linked_list.c';
 const editor=typeof createCourseEditor==='function'?createCourseEditor({
  onRun:checkExercise,
  onPause:()=>{clearMotionInput();mix(1);syncFrames()},
  onExercise:n=>{active=n;report=null;tab=0;hint=0;hot=[]},
  onReturn:()=>{
   syncFrames();clearMotionInput();hot=[];
   if((active===18||active===17||(!journal.returnHere&&active===15))&&report?.state==='passed'){overlay='practice';return}
   overlay='';journal.back()
  }
 }):null;
 function editCode(){if(!pending&&editor){road.stop();keys.clear();hot=[];editor.show(active)}}
 const retry=['','按左右键重新选章','再次打开木箱','再次服用金创药','再次点击昆仑镜','向前走几步，让符鬼跟上','再选「让我算算」','再选「我来试试」或在行囊中点击「四十级」','再次点击签筒或按空格','走到洞窟的第一个岔路口，观看寻路','在行记中确认保存','在竹屋接过地图与药方','再点一次「猜好了」','在东郊枫林走几步','再次按回车合击','在第六章大帐里继续听张烈讲述','在行记里选择一位说过话的人物','查看师伯母留下的药方','播放这段片尾'];
 let report=null;
 async function checkExercise(){
  if(pending||tab<0)return;
  const n=active;
  road.stop();pending=true;warning='';tab=0;hot=[];report={state:'running'};
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),190000);
  try{
   let saved=null;
   try{saved=editor?.visible?await editor.flush():null}
   catch(error){report={state:'error',detail:'代码未能保存，未运行编译。'+error.message};editor?.setReport(report);return}
   editor?.setReport(report);
   const response=await fetch('check',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(saved?{exercise:code(n),revision:saved.revision}:{exercise:code(n)}),signal:ctrl.signal});
   if(response.status===409){const conflict=await response.json();report={state:'error',detail:conflict.detail+' 请重新读取文件后再运行。'};editor?.setReport(report);return}
   if(!response.ok)throw Error();
   report=await response.json();
   road.record(n,report);
   if(report.active){
    passed[code(n)]=true;
    if(n===5&&report.state==='passed')trail.resumeAfterPass();
    if((n===13||n===14)&&report.state==='passed')fifth.refresh(n);
    if(n===15&&report.state==='passed')intel.refresh();
    if(n===9&&report.state==='passed')grotto.retry()
   }
  }catch{
   report={state:'error',detail:'无法连接课堂程序。请检查启动窗口，若已关闭，请重新双击「运行游戏」。'}
  }finally{clearTimeout(timer);pending=false;editor?.setReport(report)}
 }
 function drawReport(){
  const {state,passed:count,total,group,detail}=report;
  const busy=state==='running';
  const headline=busy?'正在编译并测试…':state==='compile'?'编译失败 · 未运行测试':
   state==='error'?'运行未完成':state==='timeout'?'运行超时':state==='crash'?'程序异常退出':'测试未通过';
  txt(headline,214,307,27,gold);
  txt(total?'已通过 '+count+' / '+total+' 组用例':source(active),1064,307,20,ivory,'right',sans);
  if(busy){
   mid('正在读取已保存的 C 文件，请稍候。',640,405,22,ivory);return
  }
  if(group){
   const left=total-count-1;
   txt('第 '+(count+1)+' 组　'+group,214,365,21,ivory,'left',song,600,854);
   txt(left?'后续 '+left+' 组尚未运行。':'已运行到最后一组。',214,409,18,gold);
  }
  const message=(detail||'检查循环、指针和返回值，保存后再运行。').replace(/\s+/g,' ');
  const limit=group?2:4;
  let row='',rows=[];
  c.save();c.font='500 18px '+sans;
  for(const ch of message){
   if(c.measureText(row+ch).width>830){rows.push(row);row=''}
   row+=ch
  }
  c.restore();rows.push(row);
  rows.slice(0,limit).forEach((line,i)=>txt(line+(i===limit-1&&rows.length>limit?'…':''),214,(group?449:365)+i*30,18,ivory,'left',sans,500,852));
  txt(ready(active)?'本次修改未生效，游戏保留上次通过的版本。':'请检查 '+source(active)+'，保存后再次运行。',214,526,19,mint)
 }
 let sampleUsed=false;
 function open(n,prompt=false){
  report=null;
  active=n;tab=prompt?-1:0;hint=0;keys.clear();hot=[];overlay='practice';until=0
 }
 function openCourseList(){
  report=null;keys.clear();hot=[];overlay='course-list';until=0
 }
 function openBag(){open(bagTask);tab=2}
 function selectTab(i){
  road.stop();
  if(active===18&&i===2)road.begin();
  report=null;
  tab=i;
  if(i===1)showHint(hint);
  if((active===6||active===7)&&i===2)demo=0;
  if(active===8&&i===2)lots.reset();
  if(active===10&&i===2)sampleUsed=false;
  if(active===16&&i===2)memoStep=0;
  if(active===17&&i===2)craft.begin();
  if(active===15&&i===2)intel.resetLesson();
  if((active===13||active===14)&&i===2)fifth.resetLesson();
  if(active===12&&i===2)hintStep=0;
  if(active===11&&i===2)missionBook.resetLesson();
  if(active===5&&i===2)trail.reset();
  if(active===4&&i===2)seal.resetLesson()
 }
 function saveInn(){
  if(!reviewing)snapshotOK=store('checkpoint',{seconds:floor(playSeconds),stairs:true,stage:1,scene:'inn',x:hero.x,y:hero.y,dir:1,stats})
 }
 function finishInn(){
  if(read('checkpoint',null)?.stairs)store('checkpoint',null)
 }
 async function solveStairs(n){
  const result=ready(n)?await run({op:n===6?'stairs':'stairs_fast'}):null;
  if(!result){open(n,true);return null}
  if(!reviewing)finishTask(n);
  return result.ways
 }
 async function retryStairs(){
  if(pending||!stats.dreamStone)return;
  const ways=await solveStairs(7);
  if(!ways)return;
  stats.stairsFast=true;closeSheet();
  fx('bell',.2);message('四十级山阶　·　共 '+ways+' 种走法')
 }
 async function innRiddle(snow,resume){
  hero.dir=1;
  if(!resume)await say(host('小客倌，且慢！老夫有道题，想考考你。'),
   host('你瞧，这楼梯一共'+stairCount+'级。一步迈一级或两级，恰好走到楼上，有多少种走法？'),
   host('你若答得出来，我就送你一样宝贝。这东西有银子也未必买得到哟！'));
  if(!stats.dreamStone){
   saveInn();
   for(;;){
    const choice=await askChoice('十二级台阶，每次走一级或两级……',['让我算算','请老伯指点一二','容我再想想']);
    if(choice===1){
     await say(host('先想想你最后那一步。从哪一级迈出去，才会正好踏上楼？'));continue
    }
    if(choice===2){await say(host('不急，慢慢想。'));continue}
    const ways=await solveStairs(6);
    if(!ways)continue;
    await say(j('老伯，我算出来了！一共有'+ways+'种走法！'),
     host('小客倌，你这法子是对的，可就是算得太慢啦！'),
     host('说来惭愧，当年小雪拿这道题考我，老夫光摆筷子就摆了整整一个下午。'),
     snowLine('老伯……您怎么又提起小时候的事了……'),
     host('哈哈，说话算话。这块忆梦幻石，送给你了！'));
    stats.dreamStone=true;saveInn();await dream.award();
    break
   }
  }
  if(!stats.stairsFast&&!stats.stairsLater){
   if(!resume||!stats.stairsOffer){
    await say(host('要是换成村外那四十级石阶，还这么算，怕是要算到天黑喽！'),
     host('后来小雪教了我一个快法子，只用两根筷子做记号。你要不要试试？'));
    stats.stairsOffer=true;saveInn()
   }
   for(;;){
    const choice=await askChoice('四十级石阶，还是一步走一级或两级。',['我来试试','两根筷子？','改日再算']);
    if(choice===1){await say(host('一根记着前一级，另一根记着再前一级。每往上走一步，就把筷子往前挪。'));continue}
    if(choice===2){
     stats.stairsLater=true;saveInn();
     await say(host('也好。哪天再想算，看看行囊里的幻石，便能记起这道题。'));break
    }
    const ways=await solveStairs(7);
    if(!ways)continue;
    stats.stairsFast=true;saveInn();
    await say(j('每一级只算一遍……四十级，竟有'+ways+'种走法！'),
     host('好小子！这回连茶都还没凉呢！'));break
   }
  }
  await say(j('咦？这幻石里……好像有什么东西在动？'),host('静下心来，仔细瞧瞧……'));
  await dream.watch();
  hero.dir=-1;
  await say(j('原来……刚才那个小姑娘就是你呀？'),snowLine('啊……您、您都看到了呀……'),host('哈哈哈哈！'));
  snow.dir=-1;await play(.38);
  await say(snowLine('客倌……您的房间在楼上，请跟我来吧……'))
 }
 let demo=0;
 function stairsLesson(fast){
  const calls=[[4],[4,3],[4,3,2],[4,3,2,1],[4,3,2,0],[4,3],[4,3,1],[4],[4,2],[4,2,1],[4,2,0],[4],[]];
  const notes=['从第四级往回想。','最后跨一级，先求第三级。','再往下求第二级。','到达递归出口，第一级有一种走法。','第零级也有一种走法。','第二级返回 2。','第一级返回 1。','第三级返回 3。','又遇到第二级，刚刚算过一次。','重新计算第一级。','重新计算第零级。','第二级再次返回 2。','第四级返回 3 + 2 = 5。'];
  const last=fast?5:calls.length-1,values=[1,1,2,3,5,8,13];
  mid(fast?'六级示例　·　两根筷子逐级前移':'四级示例　·　递归调用栈',640,302,24,gold);
  const a=fast?values:calls[demo];
  a.forEach((v,i)=>{
   const x=fast?310+i*111:427+i*142,lit=fast?(i===demo||i===demo+1):i===a.length-1;
   rim(x-48,359,96,57,lit?gold:mint,lit?'#623b21':'#16313b');
   mid(fast?'第 '+i+' 级':(lit?'栈顶':'等待'),x,341,16,lit?gold:ivory);
   mid(fast?(i<=demo+1?v:'？'):'f('+v+')',x,388,23,ivory,sans)
  });
  if(!a.length)mid('调用结束，结果为 5',640,386,25,mint);
  mid(fast?(demo?values[demo-1]+' + '+values[demo]+' = '+values[demo+1]+'，现在只需保留后两个数。':'先记下第 0 级和第 1 级的走法数。'):notes[demo],640,452,21,mint);
  button(472,484,150,47,'上一步',demo?()=>demo--:null,false,18);
  button(655,484,150,47,demo===last?'重新演示':'下一步',()=>demo=(demo+1)%(last+1),true,18)
 }

 function openMirrorLesson(){open(4);selectTab(2)}
 async function unseal(){
  until=0;
  if(!reviewing)snapshotOK=store('checkpoint',{seconds:floor(playSeconds),mirror:true,x:hero.x,y:hero.y,dir:hero.dir,stats});
  const result=ready(4)?await run({op:'mirror'}):null;
  const ok=result?.symmetric===true;
  await seal.playSeal(ok?result:null);
  if(!ok){open(4,true);return false}
  if(!reviewing)store('checkpoint',null);
  finishTask(4);return true
 }
 async function move(delta){
  if(!ready(1)){message('练习 01　章目尚未连通　·　按 K 查看任务');return}
  const current=titleSelection;
  const result=await run({op:'cover',current,delta});
  if(!result){open(1);return}
  titleSelection=result.selected;
  lastMove={...result,from:current,delta};
  if(!complete[1]){
   finishTask(1);message('练习 01 已完成　·　按 K 查看双向链表')
  }
 }
 async function collect(boxId,item,met){
  if(stats.boxes.includes(boxId))return false;
  bagTask=2;
  const forestBox=scene==='forest'&&!reviewing;
  if(forestBox)snapshotOK=store('checkpoint',{seconds:floor(playSeconds),x:hero.x,y:hero.y,dir:hero.dir,met,stats});
  if(!ready(2)){open(2,true);return false}
  const result=await run({op:'chest',item,pack:stats.pack});
  if(!result){open(2,true);return false}
  // 仅在验证成功后，将 C 链表按结点顺序写回游戏的行囊和开箱记录。
  const pack=result.after.flatMap(([id,count])=>Array(count).fill(id));
  stats.pack=pack;stats.boxes.push(boxId);
  lastBag={...result,item};store('lastBag',lastBag);
  if(forestBox)store('checkpoint',null);
  finishTask(2);
  return true
 }
 async function consume(item){
  if(pending||stats.hp>=100||item!==4||!stats.pack.includes(item))return;
  bagTask=3;
  const resumeHere=scene==='hill'&&mode==='walk'&&!reviewing;
  if(resumeHere)snapshotOK=store('checkpoint',{seconds:floor(playSeconds),medicine:true,x:hero.x,y:hero.y,dir:hero.dir,met:true,stats});
  if(!ready(3)){open(3,true);return}
  const result=await run({op:'consume',item,pack:stats.pack});
  if(!result){open(3,true);return}
  const hp=stats.hp;
  stats.pack=result.after.flatMap(([id,count])=>Array(count).fill(id));
  stats.hp=min(100,hp+40);
  lastBag={...result,item,consume:true,hp,healed:stats.hp};store('lastBag',lastBag);
  if(resumeHere)store('checkpoint',null);
  finishTask(3);fx('purse')
 }
 function keyPress(k){
  if(active===18&&tab===2&&!report&&road.key(k))return true;
  if(active===17&&tab===2&&!report){
   if(k===' '){craft.toggle();return true}
   if(k==='enter'){craft.advance();return true}
  }
  if(active===16&&tab===2&&!report&&[' ','enter'].includes(k)){advanceMemo();return true}
  if(active===15&&tab===2&&!report&&[' ','enter'].includes(k)){intel.advance();return true}
  if((active===13||active===14)&&tab===2&&!report&&[' ','enter'].includes(k)){fifth.advance(active);return true}
  if(active===12&&tab===2&&!report&&[' ','enter'].includes(k)){
   nextHintStep();return true
  }
  if(tab===1&&!report&&(k===' '||k==='enter')){
   finishLine();return true
  }
  if(k==='e'&&tab>=0){editCode();return true}
  if(k==='r'&&tab>=0){checkExercise();return true}
  if(report&&k==='escape'){report=null;return true}
  if(tab===-1&&['k','enter',' '].includes(k)){tab=0;return true}
  if(k==='arrowleft'||k==='arrowright'){
   selectTab((max(0,tab)+(k==='arrowleft'?2:1))%3);return true
  }
  return false
 }
 function coverHint(){
  mid('谨向《轩辕剑叁外传：天之痕》原作致敬；本项目仅用于教学与学习交流，原作相关知识产权归其权利人所有。',640,706,14,'#d9ceb7',sans);
 }
 function showCircle(){
  const id=lastMove?.selected??titleSelection;
  const links=lastMove?.links;
  mid(links?'本次移动　'+titleChapters[lastMove.from][0]+(lastMove.delta<0?' 向左一步到 ':' 向右一步到 ')+titleChapters[id][0]:'预期结构　·　启动后按左右键查看执行结果',640,301,21,ivory);
  for(let i=0;i<4;i++){
   const x=382+172*i,lit=i===id;
   rim(x-55,351,110,65,lit?gold:'#546d7e',lit?'#634327':'#132c38',1.6);
   mid(titleChapters[i][0],x,383,30,lit?gold:ivory,kai);
   if(i<3)mid('⇄',x+86,382,29,mint,sans);
   if(lit)mid('current',x,334,16,gold,sans)
  }
  line(382,416,382,455,mint);line(382,455,898,455,mint);line(898,455,898,416,mint);
  for(const x of [382,898])for(const dx of [-6,6])line(x,417,x+dx,426,mint);
  const left=links?links[id][0]:(id+3)%4,right=links?links[id][1]:(id+1)%4;
  mid('prev　'+titleChapters[left][0]+'　　　当前　'+titleChapters[id][0]+'　　　next　'+titleChapters[right][0],640,493,21,gold)
 }
 function showBag(){
  const use=active===3;
  if(!lastBag||!!lastBag.consume!==use||!ready(active)){
   if(use){
    mid('预计变化　·　连续服用两份金创药',640,314,22,ivory);
    mid('金创药 ×2　→　金创药 ×1　→　移除结点',640,384,22,gold);
    mid('体力 35　→　75　→　100',640,438,21,mint);
    mid('服药成功后，这里会显示本次操作前后的链表。',640,498,18,ivory);return
   }
   mid('开箱前，行囊中的物品会按获得顺序连接。',640,321,22,ivory);
   mid('HEAD  →  桃木剑 ×1  →  金创药 ×2  →  NULL',640,393,22,gold);
   mid('成功打开木箱后，这里会显示 C 函数执行前后的链表。',640,466,19,mint);return
  }
  const {item,before,after}=lastBag;
  mid(use?'服用金创药 × 1　·　体力 '+lastBag.hp+' → '+lastBag.healed:'最近一次入袋　·　'+items[item][0]+' × 1',640,300,22,ivory);
  for(const [i,rows] of [before,after].entries()){
   const y=363+i*88,step=695/(rows.length+1);
   txt(use?(i?'服药后':'服药前'):(i?'插入后':'插入前'),208,y,19,i?mint:ivory);
   txt('HEAD',296,y,16,gold,'left',sans);
   rows.forEach(([k,q],j)=>{
    const x=361+j*step,col=item===k?(i?mint:use?gold:ivory):ivory;
    mid('→',x-3,y,16,gold,sans);
    rim(x+9,y-26,step-22,52,col,i&&item===k?'#184038':'#142d37',1,5);
    txt(items[k][0]+' ×'+q,x+step/2-2,y,17,col,'center',song,500,step-28)
   });
   txt('→ NULL',360+rows.length*step-7,y,16,gold,'left',sans)
  }
  const same=before.length===after.length;
  mid(use?(same?'药品还有剩余，结点保留，数量减一。':'最后一份已用完，金创药结点已从链中移除。'):
   (same?'同一结点累加数量，链长不变。':'新增尾结点，原有物品次序不变。'),640,510,19,mint)
 }
 // 固定示例，演示时不读取本局谜底。
 let hintStep=0;
 function nextHintStep(){hintStep=(hintStep+1)%4}
 function hintLesson(){
  const s=hintStep;
  const steps=[
   '先看同一列。猜了三个 1，能配成几对？',
   '第二列的位置和数字都相同。先把这一对计为阳。',
   '谜底还剩一个 1，与猜测中的第三位配对，计一阴。',
   '第四位也是 1，可谜底里的两个 1 都已配过。'
  ];
  txt('示例　·　每个数字只能配一次',215,298,24,gold);
  for(const [r,str] of ['1123','0111'].entries()){
   const y=360+84*r;
   txt(r?'猜测':'谜底',216,y,21,ivory);
   for(let i=0;i<4;i++){
    const x=343+93*i,exact=s>=1&&i===1,other=s>=2&&i===(r?2:0),miss=s===3&&r&&i===3;
    const color=exact?gold:other?mint:miss?'#d8a49a':'#a8bcbd';
    rim(x-33,y-28,66,56,color,exact?'#54442b':other?'#17483f':'#112c39',1.5,6);
    mid(str[i],x,y,27,color,sans);
    if(miss)line(x-18,y+16,x+18,y-16,color,1.5)
   }
  }
  if(s>=1)line(436,388,436,416,gold,2);
  if(s>=2){
   // 从方格外侧连线，绕开已配成的第二列。
   line(343,388,343,402,mint,2);line(343,402,529,402,mint,2);line(529,402,529,416,mint,2);
   line(432,402,440,402,'#0b1b29',4);line(436,396,436,408,gold,2)
  }
  line(703,328,703,474,'#bf9a5f80');
  mid(s>=1?'1 阳':'待计阳',797,361,23,gold);
  mid(s>=2?'1 阴':'待计阴',961,361,23,mint);
  mid(s===3?'1A1B':'第 '+(s+1)+' 步 / 4',879,436,s===3?31:20,ivory,sans);
  txt(steps[s],215,516,19,ivory,'left',song,500,620);
  button(841,489,216,48,s===3?'重新推演':'下一步　空格',nextHintStep,true,19)
 }
 function draw(){
  hot=[];
  if(active===18&&report?.state==='passed'&&!editor?.visible)selectTab(2);
  if(active===18&&tab===2&&!report){road.draw(()=>selectTab(0),editCode);return}
  if(active===17&&report?.state==='passed'&&!editor?.visible)selectTab(2);
  if(active===17&&tab===2&&!report){craft.draw(()=>selectTab(0),editCode);return}
  if(active===5&&tab===-1){
   const sub=reviewing?'回看模式不记录进度。':snapshotOK?'已记下当前位置。保存代码后在任务页点击「运行程序」。':'请允许本地存储以保存当前位置。';
   trail.prompt(warning,sub,()=>selectTab(0));return
  }
  box(0,0,W,H,'#040d16ba');
  if(active===4&&tab===-1){
   const sub=reviewing?'回看模式不记录进度。':snapshotOK?'保存代码后在任务页点击「运行程序」，再来取镜。':'请允许本地存储以保存当前位置。';
   seal.lockPanel(warning||'封印未解。请先判断左右镜纹是否对称。',sub,()=>selectTab(0));return
  }
  if(tab===-1){
   rim(282,213,716,294,gold,'#0c202ef7',1.5,10);
   const use=active===3;
   mid('练习 '+code(active)+'　·　'+names[active],640,265,33,gold,kai);
   if(active===15)return intel.prompt(()=>selectTab(0));
   if(active===13||active===14)return fifth.prompt(active,()=>selectTab(0));
   if(active===12){
    mid('四个数字中，究竟有几个猜对了呢？',640,319,24,ivory);
    mid('请按公山梦的规则，算出这次猜测的阳数和阴数。',640,361,20,mint);
    button(414,412,210,54,'查看任务  K',()=>selectTab(0),true);
    button(655,412,210,54,'返回猜数',closeSheet);return
   }
   if(active===11)return missionBook.prompt();
   if(active===10){
    mid('请先实现存档。用掉行囊里的药，也不能改变已保存的数量。',640,323,21,ivory);
    mid('尚未写入。通过测试后，回到行记重新确认保存。',640,369,19,mint);
    button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
    button(655,412,210,54,'返回行记',closeSheet);return
   }
   if(active===9){
    mid(warning||'小雪已被带往祭场。走哪条路经过的通道最少？',640,323,22,ivory);
    mid(reviewing?'分段回看不记进度。':diskOK?'已在岔路口保存。通过测试后，返回洞窟自动寻路。':'本次位置仅在当前页面保留。',640,369,19,mint);
    button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
    button(655,412,210,54,'返回',closeSheet);return
   }
   if(active===8){
    mid(warning||'把六支竹签打乱，再放回签筒吧。',640,323,22,ivory);
    mid(reviewing?'分段回看不记进度。':snapshotOK?'已记下签筒的位置。通过后再点一次签筒。':'请允许浏览器存储课堂进度。',640,369,19,mint);
    button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
    button(655,412,210,54,'返回',closeSheet);return
   }
   if(active===6||active===7){
    mid(warning||(active===6?'十二级台阶，每次走一级或两级，有多少种走法？':'换成四十级，怎样才能把每一级只算一遍？'),640,326,22,ivory);
    mid(reviewing?'分段回看不记进度。':active===7?'幻石已收入行囊，稍后也可在行囊中重试。':snapshotOK?'已记下位置。按 K 看要求，按 E 写代码。':'请允许浏览器存储课堂进度。',640,370,19,mint);
    button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
    button(655,412,210,54,'返回',closeSheet);return
   }
   mid(warning||(use?'请先实现物品消耗。金创药和体力均未改变。':'行囊还不能存入物品，木箱暂未打开。'),640,326,22,ivory);
   const saved=!reviewing&&(use?scene==='hill'&&mode==='walk':scene==='forest');
   mid(saved?(snapshotOK?(use?'已保存受伤状态。请在任务页运行程序，再来服药。':'已记下当前位置。请在任务页运行程序，再来开箱。'):'浏览器未能保存位置，请允许本地存储。'):(use?'完成单链表练习后再来服药。':'完成单链表练习后再来取宝物。'),640,370,19,mint);
   button(414,412,210,54,'查看任务  K',()=>{tab=0},true);
   button(655,412,210,54,'暂时离开',closeSheet);return
  }
  // 编辑器收起后才开始计时，保证学生能从卷轴第一帧看起。
  if(active===15&&report?.state==='passed'&&!editor?.visible){selectTab(2);intel.play()}
  if(report?.state==='passed'||(!report&&tab===1)){
   drawHintDialogue(!!report);return
  }
  const cover=active===1;
  rim(155,67,970,586,gold,'#0b1b29f9',1.5,10);rim(164,76,952,568,'#c39e6466',null);
  txt('练习 '+code(active)+'　·　'+names[active],211,130,34,gold,'left',kai);
  txt('学习进度  '+progress()+' / '+names.filter(Boolean).length,895,128,19,ivory,'right',song);
  button(953,104,117,47,report?'看题目':'返回',pending?null:report?()=>selectTab(0):closeSheet,false,19);
  tabNames().forEach((name,i)=>button(210+208*i,183,191,49,name,()=>selectTab(i),tab===i,20));
  txt(report?(pending?'运行中':ready(active)?'上次版本生效':'待修改'):ready(active)?(complete[active]?'已完成':'测试通过，待操作'):'测试未通过',1060,208,19,ready(active)?mint:gold,'right');
  line(210,257,1070,257,'#bf9a5f80');
  if(report)drawReport();
  else if(tab===0&&active===16){
   txt('顺序表与人物索引　·　找回听过的对白',215,300,25,gold);
   const lines=['按时间追加原文，用人物编号找到表头，头插一个下标结点。',
    '指定人物时沿链查询，否则倒序查全表。先筛章节，再匹配关键词。',
    '允许 strstr，推荐手写 BF。空关键词匹配全部，KMP 选做。',
    '从原表向前、向后各取至多两句，不跨章节和场景。最后释放索引。',
    '测试通过后，回到正常行程的「对话回顾」，选人物或搜索并命中一次。'];
   lines.forEach((s,i)=>txt(s,215,351+i*43,20,i===4?mint:ivory,'left',song,500,850))
  }
  else if(tab===0&&active===18)road.requirements();
  else if(tab===0&&active===17)craft.requirements();
  else if(tab===0&&active===15)intel.requirements();
  else if(tab===0&&(active===13||active===14))fifth.requirements(active);
  else if(tab===0&&active===12){
   txt('查找　·　公山梦该报几阳几阴？',215,298,25,gold);
   txt('void get_hint(const char *secret, const char *guess, char result[])',215,343,21,ivory,'left',sans);
   txt('谜底和猜测都是等长数字串，可重复，可从 0 开始。游戏里猜 4 位，测试长度为 1 到 1000。',215,390,18,ivory);
   txt('先配对同位同值的数字，计阳 A。余下的相同数字尽量配对，计阴 B。每一位只能用一次。',215,429,18,ivory);
   txt('例如谜底 1123，猜 0111，在 result 中写入 1A1B。两项都要写，末尾加空字符。',215,468,18,ivory);
   txt('在 search/search.c 实现。时间 O(n)，额外空间 O(1)。通过后再点「猜好了」。',215,516,19,mint)
  }
  else if(tab===0&&active===11)missionBook.requirements();
  else if(tab===0&&active===10){
   txt('链表　·　为当前进度保存独立的副本',215,301,25,gold);
   txt('int save_game(SaveSlot *slot, const GameState *current)',215,348,22,ivory,'left',sans);
   txt('复制地图、剧情、坐标、朝向、体力、灵力和时长。成功将 used 置 1，返回 1。',215,396,19,ivory);
   txt('沿 bag.next 按序复制物品，每个数据结点都要重新分配。成功覆盖时释放旧链。',215,439,19,ivory);
   txt('参数为空或分配失败返回 0，清理本次分配，保留原存档。请勿释放内嵌头结点。',215,482,19,ivory);
   txt('在 linked_list/linked_list.c 实现。原进度不变，时间 O(新链长度 + 旧链长度)。',215,524,19,mint)
  }
  else if(tab===0&&active===9){
   txt('图　·　用广度优先搜索找到通道数最少的路',215,301,25,gold);
   txt('int shortest_path(const Cave *g, int start, int end, int path[])',215,349,21,ivory,'left',sans);
   txt('每个路口最多入队一次。每次出队调用 visit_junction(u)，包括起点和终点。',215,401,20,ivory);
   txt('沿首次发现的前驱回溯，正序写入 path。返回含两端的路口数，无路返回 0。',215,444,20,ivory);
   txt('双向通道，每段计一步。最多 64 个路口。时间 O(V+E)，额外空间 O(V)。',215,485,19,ivory);
   txt('在 graph/graph.c 实现。通过后，回到第一个岔路口观看寻路。',215,525,19,mint)
  }
  else if(tab===0&&active===8){
   txt('顺序表　·　用 Fisher–Yates 洗牌法打乱竹签',215,303,25,gold);
   txt('void shuffle(int arr[], int n)',215,354,23,ivory,'left',sans);
   txt('从右往左，每轮调用一次 rand()，自己对剩余支数取余，得到下标。',215,407,20,ivory);
   txt('与剩余区间的末尾交换，可选中末尾自己。剩余不足两支时停止。',215,449,20,ivory);
   txt('0 ≤ n ≤ 256，时间 O(n)，额外空间 O(1)。游戏已设种子，无需调用 srand()。',215,486,19,ivory);
   txt('在 sort/sort.c 实现。测试通过后，'+retry[8]+'。',215,525,19,mint)
  }else if(tab===0&&(active===6||active===7)){
   const fast=active===7;
   txt('每步走一级或两级，恰好走完 n 级有多少种走法？',215,302,25,gold);
   txt(fast?'int stair_ways_fast(int n)':'int stair_ways(int n)',215,355,23,ivory,'left',sans);
   txt('0 ≤ n ≤ '+(fast?40:15)+'。第 0 级有一种走法，顺序不同算不同走法。',215,412,21,ivory);
   txt(fast?'用循环代替递归。时间 O(n)，额外空间 O(1)，整组限时 1 秒。':'请使用递归，可添加递归辅助函数。三级有三种走法。',215,467,20,ivory);
   txt('在 stack/stack.c 中实现，保留另一题的代码。通过后，'+retry[active]+'。',215,525,19,mint,'left',song,500,844)
  }else if(tab===0&&active===5){
   txt('用循环队列记录靖仇的足迹，让符鬼依次跟随。',214,302,25,gold);
   txt('int enqueue(TrailQueue *q, Position pos)',215,352,21,ivory,'left',sans);
   txt('int dequeue(TrailQueue *q, Position *pos)',215,391,21,ivory,'left',sans);
   txt('入队保存新坐标，出队取出最早的坐标。成功返回 1。',215,442,20,ivory);
   txt('队满时入队、队空时出队均返回 0，保持原状。每次操作 O(1)。',215,479,20,ivory);
   txt('保存 queue/queue.c 后点击「运行程序」，通过后再走几步。',215,524,20,mint)
  }else if(tab===0&&active===4){
   txt('对称二叉树　·　昆仑镜上的五行符文',214,305,26,gold);
   txt('bool is_symmetric(TreeNode *root)',215,366,23,ivory,'left',sans);
   txt('左右两侧的符文值和分叉位置都互为镜像时返回 true。',215,420,21,ivory);
   txt('空树和单结点对称。保留原树，时间复杂度 O(n)。',215,469,21,ivory);
   txt(warning||'保存 tree/tree.c 后点击「运行程序」，通过后再取镜。',215,526,20,mint)
  }else if(tab===0){
   txt(cover?'双向循环链表　·　让四个章目首尾相连':active===3?'单链表删除　·　用完最后一份金创药':'带头结点的单链表　·　让物品进入行囊',214,305,26,gold);
   const lines=cover?['init_cover　按 order 建环，选中首项。','move_cover　按左右键移动 current，返回新的章目编号。','从“起”按左键到“结”，再按右键回到“起”。']:
    active===3?['bag_consume(head, itemId, quantity)　成功返回 1，失败返回 0。','足量时扣减，用完时删除并释放结点。物品不存在或不足时保留原链。','试着连续服药两次，按 K 对照数量、指针和体力的变化。']:
    ['bag_add(head, itemId, quantity)　成功返回 1，失败返回 0。','新物品插在尾部，已有物品只累加数量。失败时保留原表。','例如，金创药已有 1 份，再得到 2 份后，只显示一行 ×3。'];
   lines.forEach((a,i)=>txt(a,215,369+i*51,21,ivory,'left',song,500,840));
   txt(warning||'保存 linked_list/linked_list.c 后点击「运行程序」。',215,526,20,mint)
  }else if(active===16)memoLesson();
  else if(active===15)intel.lesson();
  else if(active===13||active===14)fifth.lesson(active);
  else if(active===12)hintLesson();
  else if(active===11)missionBook.lesson();
  else if(active===10){
   txt('示例　·　两条链表各有自己的结点',215,297,24,gold);
   for(let r=0;r<2;r++){
    const y=354+80*r,color=r?gold:mint;
    txt(r?'存档行囊':'当前行囊',215,y,21,color);
    for(const [i,item] of ['桃木剑 ×1','金创药 ×'+(sampleUsed&&!r?1:3),'铜戒指 ×1'].entries()){
     const x=349+i*210,changed=sampleUsed&&!r&&i===1;
     rim(x,y-24,168,48,color,changed?'#235452':'#14313b',1.3,5);
     mid(item,x+84,y,20,changed?mint:ivory);txt('→',x+175,y,21,color)
    }
    txt('NULL',986,y,17,color,'left',sans)
   }
   txt(sampleUsed?'当前剩 1 瓶，读档后仍应有 3 瓶。':'试着只改变当前行囊，观察下面的存档。',215,510,19,ivory);
   button(840,484,218,49,sampleUsed?'重置示例':'试用两瓶药',()=>{sampleUsed=!sampleUsed},true,19)
  }else if(active===9){
   txt('洞窟推演　·　一步一步看队列',215,304,25,gold);
   txt('点击任一路口作为起点，按空格让队首出队，观察哪些新路口进入队尾。',215,364,21,ivory);
   txt('完成寻路后，从 B 出发可以重看你自己的出队顺序。',215,411,21,ivory);
   button(215,461,220,57,'查看洞窟',()=>{grotto.begin();overlay='course';hot=[]},true,21)
  }else if(active===8)lots.lesson();else if(active===6||active===7)stairsLesson(active===7);else if(active===5)trail.lesson();else if(active===4)seal.lesson();else if(cover)showCircle();else showBag();
  line(210,557,1070,557,'#bf9a5f80');
  txt(report?'Esc　查看题目':'← →　切换页签　 Esc　返回',215,599,16,ivory);
  button(457,575,181,49,'编写代码  E',pending?null:editCode,true,19);
  button(658,575,201,49,pending?'运行中…':report?'再次运行  R':'运行程序  R',pending?null:checkExercise,!pending,20);
  drawHomeButton(886,178)
 }
 function drawCourseList(){
  hot=[];box(0,0,W,H,'#03131dc4');
  rim(172,66,936,604,gold,'#0c212bf9',1.4,14);rim(181,75,918,586,'#d2bb846e',null);
  mid('课业 · 选择练习',640,126,34,gold,kai);
  txt('共 '+(names.length-1)+' 道题　·　点击任意题目即可查看要求、提示并运行测试',640,158,18,mint,'center',song);
  button(960,103,106,45,'返回',closeSheet,false,18);
  for(let n=1;n<names.length;n++){
   const i=n-1,col=i%3,row=floor(i/3),x=210+col*291,y=188+row*61;
   const state=ready(n)?(complete[n]?'已完成':'已通过'):'待练习';
   button(x,y,267,48,code(n)+'　'+(n===17?'照方炼药':names[n])+'　·　'+state,()=>open(n),ready(n)&&complete[n],18);
  }
  line(210,568,1070,568,'#bf9a5f80');
  txt('需要重做哪一题，直接从这里进入。Esc 返回游戏。',640,603,18,ivory,'center',song);
 }
 function drawHomeButton(x,width){
  if(journal.returnHere)return;
  if(mode==='walk'&&['forest','hill','cave','map'].includes(scene))button(x,578,width,43,'回到封面',()=>{
   store('checkpoint',null);lastMove=null;overlay='';done=null;score('');titleSelection=0;set('home')
  },false,18)
 }
 let memoStep=0;
 function advanceMemo(){memoStep=(memoStep+1)%4}
 function memoLesson(){
  const notes=['按发生顺序追加这五句，数组下标从 0 开始。','小雪的下标链为 4 → 2 → 0，只访问这三条。',
   '再搜索「地图」，小雪的三句中只有下标 2 命中。','回到顺序表，前后各取两句，靖仇的话也在其中。'];
  txt('示例　·　同一场景的五句对白',215,297,23,gold);
  ['去哪儿？','往北走。','地图呢？','我收好了。','那就走吧。'].forEach((text,i)=>{
   const x=216+i*171,selected=[true,i%2===0,i===2,true][memoStep];
   const color=memoStep>=2&&i===2?gold:selected?mint:'#82989c';
   rim(x,332,151,94,color,selected?'#1e4049':'#102533',1.4,6);
   mid(i+' · '+(i%2?'靖仇':'小雪'),x+75,356,18,color);
   mid(text,x+75,398,20,color)
  });
  txt(notes[memoStep],215,461,20,ivory);
  txt((memoStep+1)+' / 4　空格单步',215,516,18,mint);
  button(881,490,178,46,memoStep===3?'重新推演':'下一步',advanceMemo,true,19)
 }
 return {get editing(){return !!editor?.visible},openRoad,stopRoad:road.stop,get memoReady(){return ready(16)},memoRun:data=>run(data,true),
  memoFinish:()=>{if(!complete[16])finishTask(16)},intel,fifth,runGuess:run,get guessReady(){return ready(12)},guessFinish:()=>finishTask(12),
  runTasks:run,get tasksReady(){return ready(11)},tasksFinish:()=>finishTask(11),
  saveRun:run,get saveReady(){return ready(10)},saveFinish:()=>finishTask(10),graphRun:run,get graphReady(){return ready(9)},graphFinish:()=>finishTask(9),lots,dream,innRiddle,finishInn,retryStairs,trail,openTrail,open,openBag,openMirrorLesson,openCourseList,drawCourseList,seal,unseal,move,collect,consume,start,resume,draw,coverHint,key:keyPress,get pending(){return pending},get bagTask(){return bagTask}}
}
