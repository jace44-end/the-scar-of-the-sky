// 课业 13、14。两处提示都可暂缓，默认演出不会记作完成。
function createFifthLab({ready,run,open,finishTask}){
 const names=['靖仇','小雪','张烈'];
 const actions=[[0,'铁环','ring'],[479,'环击','first'],[880,'挥剑','sword'],[1280,'剑光','flash'],
  [1550,'变身','shift'],[1710,'挥棍','club'],[2150,'重击','hit']];
 const sounds=[[0,'环声','spark'],[930,'剑鸣','seal'],[1520,'异响','spark'],[1870,'棍风','seal']];
 const events=actions.concat(sounds);
 // 未通过时的示例和原演出使用备用次序，不计入学生进度。
 const sample=events.map((_,i)=>i).sort((a,b)=>events[a][0]-events[b][0]);
 let step=0,inspect=false,askedOrder=false,askedCombo=false,walked=false,orders=null,sequence=null;
 let layerJob=null,mergeJob=null;
 const key=([a,b,c])=>Math.sign(a-b)*9+Math.sign(a-c)*3+Math.sign(b-c);
 // 绘制只取决于三者高低及平局。一次将当前坐标和另外 12 种相对位置交给 C。
 // 缓存的值是学生返回的原下标。每帧只查表，避免每秒启动几十个子进程。
 function loadLayers(y){
  if(!ready(13)||layerJob)return;
  const cases=new Map([[key(y),y]]);
  for(let i=0;i<27;i++){
   const p=[floor(i/9),floor(i/3)%3,i%3].map(h=>380+40*h);
   if(!cases.has(key(p)))cases.set(key(p),p)
  }
  const frames=[...cases.values()];
  const job=layerJob=run({op:'layers',frames},true);
  job.then(rows=>{
   if(job!==layerJob)return;
   if(rows)orders=new Map(frames.map((frame,i)=>[key(frame),rows[i]]));
   else message('绘制顺序未接入，暂用原画面。按 K 可重新运行。')
  })
 }
 function loadMerge(){
  if(!ready(14))return null;
  if(!mergeJob){
   const job=mergeJob=run({op:'cues',action:actions.map(e=>e[0]),sound:sounds.map(e=>e[0])},true);
   job.then(ids=>{if(job===mergeJob)sequence=ids})
  }
  return mergeJob
 }
 function reset(){
  askedOrder=askedCombo=inspect=walked=false;
  layerJob=mergeJob=orders=sequence=null
 }
 function refresh(n){
  if(n===13){layerJob=orders=null;walked=false}
  if(n===14){mergeJob=sequence=null;loadMerge()}
 }
 function offerCombo(){
  if(askedCombo||ready(14))return false;
  askedCombo=true;open(14,true);return true
 }
 function move(){
  if(!hero.walk)return;
  if(!ready(13)&&!askedOrder){
   askedOrder=true;clearMotionInput();open(13,true);return
  }
  if(orders&&!walked){
   walked=true;
   if(!reviewing)finishTask(13);
   message('绘制顺序来自你的 C 函数　·　按 K 查看遮挡演示')
  }
 }
 function paintParty(group){
  const y=group.map(a=>Math.round(a.y));
  loadLayers(y);
  const order=orders?.get(key(y));
  if(!order)return false;
  for(const i of order)group[i].draw();
  if(inspect&&!overlay&&mode==='walk'){
   rim(32,88,280,150,'#bda16b','#091e2cf2',1,8);
   txt('绘制顺序　·　由远到近',50,111,19,gold);
   for(const [k,i] of order.entries()){
    txt((k+1)+'　'+names[i],51,144+k*34,20,k===2?mint:ivory);
    txt('Y = '+y[i],287,144+k*34,18,ivory,'right',sans);
    const x=group[i].x;
    const color=k===2?mint:gold;
    line(x-21,y[i],x+21,y[i],color,2);
    rim(x-14,y[i]+3,28,26,color,'#08212af2',1,6);
    mid(String(k+1),x,y[i]+16,17,color,sans)
   }
  }
  return true
 }
 async function timeline(){
  const ids=await loadMerge();
  if(!ids&&ready(14))message('未读取到合击时间线，暂用原演出。按 K 可重新运行。');
  return {fromC:!!ids,events:(ids||sample).map(i=>({at:events[i][0],id:events[i][2],sound:i>=actions.length}))}
 }
 function prompt(n,begin){
  const sort=n===13;
  mid(sort?'张烈与我们同行了。三人交错而过时，谁该挡住谁？':'小雪的铁环先到，靖仇和张烈紧随其后。',640,316,22,ivory);
  mid(sort?'请按脚下的位置，决定先画谁、后画谁。':'请把三人的招式和音效按时刻接起来，让这一击声画相合。',640,357,20,mint);
  button(415,410,210,54,'开始练习  K',begin,true);
  button(655,410,210,54,'稍后再做',()=>{
   closeSheet();message(sort?'继续向枫林深处走。按 K 可随时练习。':'再按回车即可合击。按 K 可随时练习。')
  })
 }
 function requirements(n){
  const rows=n===13?[
   '排序　·　三人交错时，谁在前面？','int draw_order(const int y[], int n, int order[])',
   '按脚底纵坐标从小到大绘制。用直接插入排序，将原下标依次写入 order。',
   '同高时保持原先的次序。例 [420, 380, 460, 380] 对应 [1, 3, 0, 2]。',
   '0 ≤ n ≤ 256。返回 n，不改 y，不调用 qsort。最坏 O(n²) 时间，额外空间 O(1)。',
   '在 sort/sort.c 实现。通过后回到枫林走几步，也可以打开遮挡演示。'
  ]:[
   '链表　·　让三人的招式和声音合拍','int merge_cues(Cue pool[], int action, int sound)',
   '两条静态链表均按时间从早到晚排列，允许同刻。头和 next 都是下标，−1 表示空。',
   '按 tick 合并。同刻动作在前，各链内部次序不变。只改 next，返回新头。',
   '两链不相交，共 0 到 256 个结点。时间 O(n)，额外空间 O(1)。',
   '在 linked_list/linked_list.c 实现。回到隋营再次合击，看看声画是怎样衔接的。'
  ];
  rows.forEach((v,i)=>txt(v,215,296+45*i,i===0?25:i===1?21:19,i===0?gold:i===5?mint:ivory,'left',i===1?sans:song,500,850))
 }
 const samples=[
  [[420,380,460],[1,0,2],'小雪的脚底最高，先画小雪。张烈最后画，会挡住身后的人。'],
  [[420,380,380],[1,2,0],'小雪和张烈同高。小雪的输入下标小，仍然先画小雪。'],
  [[460,420,380],[2,1,0],'转身往回走，靖仇在最前面。只改变绘制次序，不交换坐标。']
 ];
 function advance(n){step=(step+1)%(n===13?samples.length:events.length+1)}
 function lesson(n){
  if(n===13){
   const [y,example,note]=samples[step];
   loadLayers(y);
   const order=orders?.get(key(y))||example;
   txt((orders?'你的 C 结果':'示例')+'　·　脚底坐标与绘制次序',215,292,22,gold);
   for(const [i,name] of names.entries()){
    const x=217+i*284;
    rim(x,323,264,77,'#577979','#11323d',1,6);
    mid(name+'　['+i+']',x+132,346,19,ivory);
    mid('Y = '+y[i],x+132,376,19,mint,sans)
   }
   txt('由远到近　　'+order.map(i=>names[i]+' ['+i+']').join('　→　'),218,432,22,gold);
   txt(note,218,470,19,ivory,'left',song,500,840);
   button(218,493,213,46,'下一种站位',()=>advance(n),false,19);
   if(orders&&scene==='leixia'&&mode==='walk'&&leixia.inMaple)
    button(770,493,290,46,inspect?'收起实时绘制顺序':'边走边看绘制顺序',()=>{inspect=!inspect;closeSheet()},true,19)
  }else{
   loadMerge();
   const ids=sequence||sample,done=ids.slice(0,step),next=ids[step];
   txt((sequence?'你的 C 时间线':'合击示例')+'　·　已接入 '+step+' / '+ids.length+' 个事件',215,287,22,gold);
   const row=(title,list,y,color,output=false)=>{
    txt(title,215,y,19,color);
    list.forEach((id,i)=>{
     const x=302+i*69,[tick,name]=events[id];
     const chosen=output?i===list.length-1:id===next;
     const old=!output&&done.includes(id),ink=old?'#789097':id<actions.length?gold:mint;
     rim(x,y-26,64,53,chosen?ivory:'#47636d',chosen?'#295052':'#0e2530',chosen?2:1,5);
     mid(name,x+32,y-10,16,ink);
     mid(String(tick),x+32,y+11,15,ink,sans)
    })
   };
   row('动作链',actions.map((_,i)=>i),342,gold);
   row('音效链',sounds.map((_,i)=>actions.length+i),407,mint);
   row('合并后',done,472,ivory,true);
   txt(next===undefined?'两条链都已接完，末尾指向 −1。':step===0?'同为 0 毫秒，先接铁环动作，再接环声。':'下一项　'+events[next][1]+'　·　'+events[next][0]+' 毫秒',215,527,18,ivory);
   button(844,506,214,39,next===undefined?'重看合击':'接入下一项',()=>advance(n),true,18)
  }
 }
 return {reset,refresh,offerCombo,move,paintParty,timeline,prompt,requirements,lesson,advance,
  resetLesson(){step=0},complete(){if(!reviewing)finishTask(14)}}
}

// 第五章。行首为录屏 11.17.58 的秒数，同时用作稳定的行记锚点。
// 只保留主线对白。空角色表示走位或一场由玩家发起的短战斗。
function createHeishan({art,loadArt,legs,explore,position,settle,panel,townActor,drawPair,highlight,fadeOut,fadeIn,continueStory}){
 const lines=[
  [15,'陈靖仇','算了吧，别逞强了！还是让我帮你吧！'],
  [17.5,'拓拔玉儿','走开、走开！要我接受你们隋人帮助，那我宁可去死……'],
  [20,'于小雪','陈哥哥……怎么办呢？'],
  [23,'陈靖仇','我也不知道耶……不能扶她起来，又不能放着不管，真头痛！'],
  [27,'元休','哈哈，找到了！总算找到了～～'],
  [33.5,'大汉','哈哈哈！这位小兄弟，方才真谢谢你挺身仗义，救了我家这位麻烦姑娘。'],
  [56.5,'拓拔玉儿','你们在干什么呀？东谢西谢的，为什么要向这几个隋人谢个不停？'],
  [59,'大汉','笨丫头！你姊夫从头到尾，都看得一清二楚！你当姊夫是睁眼瞎子不成？'],
  [62,'大汉','人家替你打败妖魔，救了你小命，你不跟人家谢谢就罢了，还跟人家闹什么脾气？'],
  [65.5,'拓拔玉儿','哪有？谁救了我一命？这些妖魔我自己应付就足够了，又没人叫他们！'],
  [73.5,'大汉','来，独孤贺、贺兰明！你们两个替我把这个别扭丫头带去找地方治疗一下，记得帮我看紧点，省得她又跑出来惹麻烦。'],
  [78,'大汉','还有，你去那边客栈，代我吩咐钱老板速速准备上好酒菜，我要款待这两位恩人。'],
  [82.5,'拓拔玉儿','姊夫，你干嘛对他们这么好啦——！'],
  [85,'元休','二小姐，走吧走吧！'],
  [98.5,'大汉','来来来，小兄弟，你客套什么呢，我们一道儿走吧！'],
  [104,null,'toFeast'],
  [106.5,'大汉','两位恩人，酒菜会冷的，请快点就坐吧。'],
  [114.5,'陈靖仇','对了，我们到现在，都还没有请教您的大名呢……'],
  [116.5,'张烈','我姓张，单名一个字烈，小字仲坚。'],
  [120,'张烈','不过，因我在族中排行第三，族人向来也都习惯称我叫三郎。'],
  [121.5,'陈靖仇','我叫陈靖仇，这位是小雪，我们是一起旅行的同伴。'],
  [125,'张烈','两位看起来，年纪都十分年轻，怎会有如此一身的好本事呢？'],
  [128,'陈靖仇','啊，那是我师父逼我学的鬼谷道术，这是一种用法术力量来以一击百之功夫。'],
  [137,'张烈','可否哪日请陈小兄弟为愚兄引荐尊师，好让愚兄也能请益一番？'],
  [143,'陈靖仇','好呀，这当然好啦！不过，师父他目前被困在一座山中，事情是这样的……'],
  [149,'张烈','哦……原来你在找一个能炼百药之神鼎，好去治你雷夏师伯的病，再去救你师父？'],
  [152,'陈靖仇','嗯……那神鼎叫做神农鼎，据说是传说中上古神器之一，以前是由一鲜卑拓拔部落长久保管。'],
  [154,'张烈','神农鼎？哈哈……你我两人，可还真是有缘之人啊！'],
  [160,'张烈','不瞒陈小兄弟说，您所要找之拓拔部落，正是愚内人的部落！'],
  [164,'张烈','内人名叫拓拔月儿，也就是你刚才所见到那位女孩她姊姊。'],
  [166,'陈靖仇','可是师伯母给我的地图，拓拔部落应还在更东北方草原上啊！'],
  [168.5,'张烈','是没错，但他们部落去年被你们的那个昏君皇帝给灭了，神鼎也在那时被夺走。'],
  [174,'张烈','如今他们残余族人正由我暂时领导，寻找水草地当中，目前行经于此。'],
  [176.5,'陈靖仇','那您是否知道那神农鼎现在下落？'],
  [180.5,'张烈','唔，这就并不太清楚了……根据愚兄猜测，应是落入了朝廷的手中吧？'],
  [188.5,'贺兰明','三爷，不好了——有重要之事，要禀告三爷——！'],
  [193.5,'张烈','此事确实严重……你们马上回去，叫大家戒备！'],
  [201,'陈靖仇','对不起，张大哥……请问是发生了什么事吗？'],
  [214,'张烈','在我们寻找水草过程中，一直都有一支隋军部队尾随，坚信神鼎在我们手中，不时袭击我们！'],
  [217,'张烈','最近愚兄好不容易，与部下一起将他们歼灭了。不料探子刚才又来报说，附近又发现一支可疑部队！'],
  [227,'张烈','之前尾随我们之隋军非常地诡异，他们许多人都能够变身为妖魔！'],
  [230.5,'张烈','当初为了歼灭他们，愚兄部下死伤惨重……因此愚兄很担忧这次出现者，又是妖魔部队！'],
  [232.5,'陈靖仇','张大哥，您说敌人会变妖魔……是不是和刚才我们击败的那只一样？'],
  [233.5,'张烈','没错，正是！'],
  [235.5,'陈靖仇','张大哥，我们想与您一道儿去那个隋军营寨，不知可以吗？'],
  [237.5,'张烈','这怎么行？那可非常危险，而您两位是我张烈的座上宾啊！'],
  [239.5,'陈靖仇','您忘了我学过鬼谷道术，能帮您对付妖魔啊！'],
  [243.5,'陈靖仇','再说……我想去隋营找找关于神鼎下落的消息，这样一举两得啊。'],
  [245,'张烈','好，我明白了——那真是太好了，陈小兄弟！'],
  [253,'张烈','根据方才斥候消息，敌军出现于此去东方三里之树林中，事不宜迟，我们这就出发吧。'],
  [255.5,null,'maple'],
  [618,'小乐','呜……'],
  [868,'司马尉官','奇怪了……老高说要去镇上多捉几个小鬼回来，怎去了半天还不见踪影？'],
  [872.5,'士兵','不好了！高爷在那黑山镇被几个奇怪小鬼打败了，全军覆没！'],
  [877.5,'司马尉官','可恶——！竟然有人胆敢与我们作对？'],
  [885,'司马尉官','立刻把这几个小鬼速速杀了，将鲜血装妥，火速运往京城的独孤郡王府，献给小郡主。'],
  [888,'司马尉官','其余的人，都立刻跟我一起过来——我们立刻去黑山镇一趟！'],
  [892.5,'士兵','抱歉了……你们几个小鬼，觉悟吧！'],
  [894.5,'远处','住手——不准杀他们！'],
  [895.5,'士兵','谁！？'],
  [898.5,'陈靖仇','就是你们队长去黑山镇要找的人！'],
  [900,null,'rescue'],
  [916.5,'于小雪','太好了——总算来得及顺利救出这些小朋友……'],
  [918,'陈靖仇','嗯，我们快把他们绳子解开来吧。'],
  [922.5,'小乐','大哥哥，谢谢你救我。'],
  [929,'陈靖仇','看看还有没有其它孩子。'],
  [930.5,'陈靖仇','看来是没有了，我们走吧。'],
  [932,'远处','大胆——你们在做什么？'],
  [935.5,'司马尉官','可恶——原来在黑山镇攻击高尉官之人，就是你们这几个家伙？'],
  [936.75,'司马尉官','你们通通退下！'],
  [938,'司马尉官','能打败高尉官，显然这些家伙并不简单——'],
  [939.5,'妖魔','就由本尉来亲自对付——！'],
  [940,null,'boss'],
  [1018,'张烈','哈哈哈！真是一群欺善怕恶的恶徒！'],
  [1019.5,'小安的母亲','谢谢……谢谢几位大侠！'],
  [1021,'小律的母亲','真、真的是不知如何感谢才好！'],
  [1024.5,'张烈','哈哈，别这样说啊，这不过是路见不平，拔刀相助而已。'],
  [1027.5,'张烈','各位，已经都没事了，赶紧带孩子们快快回家吧！'],
  [1033.5,'张烈','呵呵……瞧见这些母亲如此开心，愚兄真是觉得再辛苦也都值得！'],
  [1035,'于小雪','嗯嗯，真的耶！'],
  [1036,'陈靖仇','能有力量帮助他们，真是太好了！'],
  [1039,'陈靖仇','现在开始感谢师父以前要我学这些道术……以前我都非常排斥，一点也不想学！'],
  [1043,'张烈','如陈小兄弟不介意，愚兄目前就扎寨于附近，可否愿意过去坐坐？'],
  [1044,'陈靖仇','去张大哥的营寨啊？'],
  [1046,'张烈','愚兄营寨里，有许多拓拔族人，我想他们应会有人知道，你所要寻找的神鼎若干蛛丝马迹吧？'],
  [1047,'陈靖仇','太好了！我也正发愁断了线，那就请张大哥带路了！']
 ];
 const faces={'拓拔玉儿':17,'张烈':29,'大汉':29,'元休':24,'贺兰明':25,'士兵':18,'司马尉官':19,'妖魔':26,'小乐':22,'小安的母亲':21,'小律的母亲':20};
 const stamp=t=>20000+Math.round(t*10);
 const stages=[[15,'街头相逢'],[106.5,'黑山客栈'],[188.5,'斥候来报'],[255.5,'东郊枫林'],[618,'隋营救人'],[932,'司马尉官'],[1019.5,'重返黑山镇']];
 const place=n=>'第五章 · '+stages.filter(([t])=>stamp(t)<=n).at(-1)?.[1];
 const backdrop=t=>t<106.5||t>=1019.5?'street':t<255?'inn':t<618?'maple':'army';
 // 只走有剧情目的的路段。街道和客栈沿用前一章的障碍物边界。
 Object.assign(legs,{
  findJade:['黑山镇',legs.north[1],['受伤的姑娘',635,427,78,114,114],[582,179,2],[586,120,2]],
  toFeast:['黑山镇',legs.innDoor[1],['客栈',912,269,153,218,76],[752,400,1],[826,449,1]],
  takeSeat:['黑山客栈',legs.counter[1],['大汉',490,382,62,155,133],[619,476,-2],[708,494,-2]],
  maple:['东郊枫林',lanes([[160,636,444,489,72],[444,489,735,377,63],[735,377,985,268,55],[985,268,1066,202,37]]),
   ['隋营',1060,209,103,139,52],[267,581,1],[203,614,1]],
  freeBoys:['隋军营地',lanes([[386,456,679,323,76],[560,432,711,364,60]]),
   ['解开绳子',714,319,149,96,110],[386,456,1],[319,475,1]]
 });
 const paths={15:'findJade',104:'toFeast',114.5:'takeSeat',255.5:'maple',922.5:'freeBoys'};
 const transitions=[188.5,892.5,929,935.5,938,939.5];
 const marks=[
  [15,[752,400,-1],[826,449,-1],[481,374,1]],
  [104,[752,400,1],[826,449,1],[855,302,1]],
  [106.5,[619,476,-2],[708,494,-2],[490,382,1]],
  [114.5,[633,394,-1],[735,433,-1],[490,382,1]],
  [188.5,[633,394,2],[735,433,-1],[509,415,1]],
  [201,[633,394,-1],[735,433,-1],[509,415,1]],
  [255.5,[267,581,1],[203,614,1],[141,646,1]],
  [618,[386,456,1],[319,475,1],[307,385,1]],
  [922.5,[599,372,1],[507,412,1],[494,312,1]],
  [929,[599,372,-2],[507,412,1],[494,312,1]],
  [932,[737,373,-1],[823,425,-1],[656,463,-1]],
  [1019.5,[697,370,-1],[791,436,-1],[621,466,-1]],
  [1033.5,[697,370,-1],[791,436,-1],[544,421,1]]
 ];
 const lie={};
 let fired={};
 let active=false,time=15,trail=[],phase=1,impact=0;
 function reset(){practicum.fifth.reset();active=false;phase=1;impact=0;trail=[]}
 function progress(){
  const state={lakeTime:stamp(time)};
  if(time===255.5)state.lie=trailState();
  return state
 }
 function follow(dt){
  if(time!==255.5)return;
  practicum.fifth.move();followTrail(dt)
 }
 function followTrail(dt){
  const a=river.snow;
  if(dist(trail.at(-1)||lie,a)>5)trail.push({x:a.x,y:a.y});
  let prev=lie,total=0;
  for(const p of trail){total+=dist(prev,p);prev=p}
  let budget=min(total-72,dt*(hero.running?465:319));
  lie.walk=false;
  while(budget>0&&trail.length){
   const p=trail[0],len=dist(lie,p);
   if(walk(lie,p.x,p.y,1,budget))trail.shift();
   budget-=len
  }
 }
 function light(x,y){
  const sceneName=backdrop(time);
  if(sceneName==='inn')return [.89+.15*clamp((x-440)/520),.88,.16];
  if(sceneName==='maple')return [.92+.1*clamp((x-140)/520),.92,.14];
  if(sceneName==='army')return [.99-.1*clamp((y-468)/195),.93,.1];
  return [.96-.13*clamp(1-Math.hypot((x-1049)/306,(y-306)/258)),.9,.09]
 }
 function portrait(y){
  c.save();c.translate(1240,y+159);c.scale(-1,1);
  c.drawImage(art.lie,24,12,322,324,0,-255,254,255);c.restore()
 }
 const frames=[[0,12,390,858],[410,17,467,850],[895,20,466,849],[1390,15,380,858]];
 function drawLie({x,y,dir,walk,dist},h=155){
  const frame=dir===-2?3:walk?[0,1,0,2][floor(dist/24)%4]:0;
  const [u,v,w,b]=frames[frame];
  paintLitActor(x,y,()=>{
   shadeAt(x,y,h*.26);
   c.save();c.translate(x,y);c.scale((dir===-1?-1:1)*h/b,h/b);
   c.drawImage(art.lie,u,v,w,b,-w/2,-b,w,b);c.restore()
  })
 }
 function draw(){
  const bg=backdrop(time);
  c.imageSmoothingQuality='high';
  c.save();
  if(bg==='street'||bg==='inn')c.filter='saturate(.84) brightness(.99)';
  c.drawImage(bg==='street'||bg==='inn'?panel('town',bg==='inn'):art[bg],0,0,W,H);
  c.restore();
  if(time===900||time===940){drawBattle();return}
  const group=[];
  const add=(id,x,y,h,flip=false,alpha=1)=>group.push({y,draw:()=>{
   c.save();c.globalAlpha=alpha;paintLitActor(x,y,()=>townActor(id,x,y,h,flip));c.restore()
  }});
  if(time<618||time>=898.5){
   for(const actor of [hero,river.snow])group.push({x:actor.x,y:actor.y,draw:()=>drawPair(actor)})
  }
  if(time>=27&&(time<618||time>=898.5)){
   group.push({x:lie.x,y:lie.y,draw:()=>drawLie(lie)})
  }
  if(time<98){
   add(28,635,427,107);
   if(time>=27){
    const d=time===27?(1-phase)*555:0;
    add(24,324-d,310,127);add(25,367-d,449,133);add(24,240-d,419,137)
   }
  }else if(bg==='inn'){
   c.save();c.beginPath();c.rect(0,0,372,246);c.clip();townActor(27,210,311,160);c.restore();
   if(time>=188.5&&time<=193.5)add(25,586,497+(time===188.5?1-phase:0)*232,130,true)
  }else if(bg==='army'){
   if(time<=922.5||time===929&&phase<1){
    for(const [i,start] of [645,716,787,858].entries()){
     const p=time===929?clamp(phase*1.36-.12*i):0;
     const x=start+175*p,y=309+i%2*12+182*p,h=87+i%3*3;
     add(22,x,y-3*abs(sin(p*PI*5)),h,!p,1-ease(clamp((p-.54)/.46)));
     if(time<922.5||time===922.5&&phase<1){
      group.push({y:y+.1,draw:()=>{
       c.save();c.globalAlpha=time===922.5?1-phase:1;
       const v=y-h*.47;
       for(const dy of [0,4]){
        c.beginPath();c.moveTo(x-14,v+dy);c.quadraticCurveTo(x,v+dy+5,x+14,v+dy);
        c.strokeStyle='#533923';c.lineWidth=3.5;c.stroke();
        c.strokeStyle='#d4ac6e';c.lineWidth=1.6;c.stroke()
       }
       c.restore()
      }})
     }
    }
   }
   if(time<900){
    add(18,537,354,142,time<894);add(18,959,347,137);
    const shift=time===892.5?phase:0;
    if(time<=892.5){
     add(19,457-580*shift,455+109*shift,153,!shift);
     add(18,335-540*shift,345+147*shift,132,true);
     add(18,277-540*shift,425+146*shift,138,true);
     if(time>=872.5)add(18,600-675*shift,484+90*shift,139)
    }
   }
   if(time>=935.5&&time<=938){
    const d=time===935.5?1-phase:0;
    add(19,400-d*500,403+d*134,153,true);
    const retreat=time===938?phase:0;
    if(retreat<1){
     add(18,266-d*475-336*retreat,336+d*128,132,!retreat);
     add(18,226-d*464-320*retreat,466+d*103,142,!retreat)
    }
   }
   if(time===939.5){
    if(phase<.5)add(19,400,403,153,true);
    else add(26,396,429,216);
    halo(398,324,1+171*sin(PI*phase),'#c4f7ffaa')
   }
  }else if(time>=1019.5&&time<1033.5){
   add(20,310,352,131);add(21,328,481,134);
   add(22,408,372,91);add(22,433,480,93);add(22,494,410,94);add(22,408,309,89)
  }
  if(bg!=='maple'||!practicum.fifth.paintParty(group)){
   for(const item of group.sort((a,b)=>a.y-b.y))item.draw()
  }
  highlight()
 }
 // 两场主线交锋各用一次输入。铁环、剑、长棍分时出手，命中点与变身共用时间轴。
 function drawBattle(){
  const boss=time===940,p=impact;
  const elapsedCue=id=>p-(fired[id]??Infinity);
  const ring=clamp((boss?elapsedCue('ring'):p)/.94);
  const sword=boss?clamp(elapsedCue('sword')/.79):0,club=boss?clamp(elapsedCue('club')/.86):0;
  const second=boss&&'shift' in fired,hitAt=boss?(fired.hit??Infinity):ironHit*.94;
  const recoil=sin(PI*clamp((p-hitAt)/.4)),gone=clamp((p-hitAt)/.48);
  const x=345-46*recoil,y=458;
  c.save();c.globalAlpha=1-gone;
  if(!boss){
   townActor(18,x-122,377,193,true);townActor(18,x,y,206,true)
  }else if(!second)townActor(26,x,y,263);
  else{
   shadeAt(x,y,129);
   c.drawImage(art.raid,896,28,878,839,x-151,y-289,303,289)
  }
  c.restore();
  drawRingTurn({phase:'ring',p:ring});
  const lunge=sin(PI*sword),smash=sin(PI*club);
  if(lunge>.05){
   const sx=918-421*lunge;
   paintLitActor(sx,471,()=>cast(2,sx,471-36*lunge,213,-1))
  }else drawPair(hero);
  if(smash>.05){
   const sx=1083-546*smash;
   shadeAt(sx,509,83);
   paintLitActor(sx,509,()=>c.drawImage(art.raid,0,90,893,781,sx-151,283,259,226))
  }else drawLie({x:1083,y:509,dir:-1},225);
  for(const [when,color] of (boss?[[fired.first,'#a7fcff'],[fired.flash,'#ffec9a'],[fired.shift,'#b3f4de'],[fired.hit,'#ffe9a1']]:[[hitAt,'#a7fcff']])){
   if(when===undefined)continue;
   const k=sin(PI*clamp((p-when+.06)/.36));
   if(k<.01)continue;
   halo(380,328,155*k,color+'b0');
   c.save();c.globalAlpha=k;c.lineWidth=6;c.strokeStyle=color;
   c.beginPath();c.arc(368,329,78+37*k,-2.8,1.4);c.stroke();c.restore()
  }
  rim(44,36,282,60,gold,'#102833eb');
  mid(!boss?'隋营守兵':second?'司马尉官 · 再现妖身':'司马尉官',185,66,22,ivory,kai)
 }
 function duelPanel(){
  const boss=time===940;
  rim(97,555,1086,126,gold,'#102833f7',1.5,8);
  txt(boss?'迎战司马尉官':'救下孩子',148,593,22,gold,'left',kai);
  txt(boss?'于小雪　·　陈靖仇　·　张烈':'于小雪　·　铁环',148,636,27,ivory,'left',kai);
  button(807,584,313,67,boss?'合击　·　回车':'出手　·　回车',next,true,24)
 }
 async function fight(){
  if(time!==940){
   fx('spark',.22);await play(1.03,p=>impact=p*1.03);return
  }
  const plan=await practicum.fifth.timeline();
  // 每个事件只派发一次。即使一帧跨过多个时刻，也沿合并后的次序逐项执行。
  let cursor=0;
  function advance(p){
   impact=p*2.68;
   while(cursor<plan.events.length&&plan.events[cursor].at<=impact*1000){
    const event=plan.events[cursor++];
    if(event.sound)fx(event.id,.22);
    else fired[event.id]=event.at/1000
   }
  }
  advance(0);
  await play(2.68,advance);
  if(plan.fromC)practicum.fifth.complete()
 }
 function dialogue([at,who,msg]){
  if(!who)return [6,'','','fight'];
  if(who==='陈靖仇')return j(msg,[15,23,166,201,232.5,918,932].includes(at)?1:0);
  if(who==='于小雪')return snowLine(msg,at===20);
  return [faces[who]||6,msg,who]
 }
 function music(t){
  if(t===900||t===940)return 'combat';
  if(t>=618&&t<1018)return t>=916&&t<932?'mercy':'terror';
  return t>=1018?'mercy':t>=188&&t<245?'terror':t>=106&&t<255?'memory':'hills'
 }
 async function enter(at,forward,saved,first){
  const id=paths[at],snow=river.snow;
  const [,boy,girl,leader]=marks.filter(([t])=>t<=at).at(-1);
  const battle=at===900||at===940;
  if(battle)fired={};
  hero.h=battle?207:139;snow.h=132;
  // 同一景中先走到新站位，再把镜头交还给玩家。
  if(forward&&at===104){
   await move(lie,leader[0],leader[1],1.24)
  }else if(!forward||at!==922.5&&at!==932)position(lie,leader);
  if(id&&(forward||saved?.lakeWalk||first&&!saved||at===104||at===255.5)){
   if(at===922.5)phase=0;
   if(at===255.5){
    trail=[];
    const l=saved?.lie;
    if(l&&legs.maple[1](l.x,l.y)){
     position(lie,[l.x,l.y,l.dir]);
     if(Array.isArray(l.trail)&&l.trail.every(p=>p&&legs.maple[1](p.x,p.y)))trail=l.trail.slice(-40)
    }
    if(!saved){message('张烈加入战斗同伴');fx('bell',.15)}
   }
   if(!await explore([id],saved))return false;
   if(at===104||at===255.5){lie.walk=false;return true}
   if(at===922.5){
    await move(lie,leader[0],leader[1],.55);
    position(lie,leader)
   }
   await settle(boy,girl);
   if(at===922.5)await play(.42,p=>phase=p)
  }else if(forward&&at===932){
   const origins=[hero,snow,lie].map(a=>[a.x,a.y]);
   await play(.84,p=>{
    for(const [i,a] of [hero,snow,lie].entries()){
     const [x,y]=origins[i],[dx,dy]=[boy,girl,leader][i];
     a.x=x+p*(dx-x);a.y=y+p*(dy-y);a.dir=1;a.walk=true;a.dist=p*Math.hypot(dx-x,dy-y)
    }
   });
   position(lie,leader)
  }
  position(hero,battle?[918,471,-1]:boy);position(snow,girl);
  if(forward&&(at===27||at===898.5)){
   const dx=at===27?555:468,dy=at===27?0:-145;
   await play(1.06,p=>{
    phase=p;
    for(const [a,[x,y]] of (at===27?[[lie,leader]]:[[lie,leader],[hero,boy],[snow,girl]])){
     a.x=x-dx*(1-p);a.y=y-dy*(1-p);a.walk=true;a.dir=1;a.dist=p*Math.hypot(dx,dy)
    }
   });
   position(lie,leader);position(hero,boy);position(snow,girl)
  }else if(forward&&transitions.includes(at)){
   if(at===939.5)fx('spark',.19);
   await play(at===939.5?.62:.86,p=>phase=p)
  }
  phase=1;
  await fadeIn();
  return true
 }
 async function run(page,part){
  shade=1;
  try{await loadArt(5)}catch(e){console.error(e);shade=0;reviewing=false;set('home');message('第五章素材载入失败，请检查游戏目录');return}
  active=true;
  stats.leixiaMap=stats.leixiaRecipe=true;
  const from=page?.lakeTime??stamp(part===7?618:part===6?188.5:15);
  let n=lines.findIndex(([at])=>stamp(at)>=from),prev=-1;
  if(n<0)n=lines.length-1;
  while(n<lines.length){
   const row=lines[n],[at,who]=row,first=prev<0,forward=!first&&n===prev+1;
   const cut=!first&&(backdrop(time)!==backdrop(at)||[98.5,149,1033.5].includes(at)
    ||[900,940].includes(at)||[900,940].includes(time));
   if(cut)await fadeOut();
   time=at;phase=forward&&(at===27||transitions.includes(at))?0:1;impact=0;score(music(at));
   titles.leixia=place(stamp(at));
   if(!await enter(at,forward,first?page:null,first))return;
   if(!who&&paths[at]){prev=n++;continue}
   lineNow=dialogue(row);
   if(!reviewing&&forward&&(stages.some(([t])=>t===at)||!who||at===916.5))writePage(false);
   scoreGain=.77;
   const action=await waitFor('talk');scoreGain=1;
   if(action==='home'){
    if(!reviewing)writePage(false);
    reviewing=false;score('');set('home');return
   }
   prev=n;
   if(action===-1){
    if(n>0){do{n--}while(n>0&&!lines[n][1])}
    continue
   }
   if(!who)await fight();
   n++
  }
  if(reviewing){reviewing=false;set('home');score('');return}
  await fadeOut();active=false;return continueStory()
 }
 function ending(){
  c.drawImage(art.maple,0,0,W,H);
  box(0,0,W,H,veil(0,0,W,0,'#07131cce','#07131c94','#07131cdd'));
  glowDust(22);
  mid('第五章　·　黑山镇',640,198,28,gold,kai);
  mid('再寻神农鼎',640,306,57,ivory,kai);
  mid('本章完',640,397,23,ivory);
  button(383,503,240,55,'回到卷首',next,true);
  button(657,503,240,55,'分段回看',()=>toggle('chapters'))
 }
 function trailState(){return {x:lie.x,y:lie.y,dir:lie.dir,trail:trail.slice(-40)}}
 return {lie,drawLie,followTrail,restoreTrail(points){trail=points},trailState,
  get active(){return active},get exercise(){return time<255.5?11:time<932?13:14},
  offerCombo:()=>time===940&&practicum.fifth.offerCombo(),reset,run,progress,place,follow,draw,duelPanel,portrait,light,ending}
}
