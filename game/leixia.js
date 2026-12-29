// 第四章与前三章共用 1280 × 720 主画布、行走帧和对话框。
// 首列仅用于迁移旧行记，阅读进度由等待输入的行号决定。
const leixia=(()=>{
const lines=[
 [1.36,"x",1,"哗———"],
 [5.36,"x",0,"好美哦—————"],
 [8.17,"c",0,"是啊………好美的风景啊！这里就是雷夏泽吧？"],
 [12.24,"c",0,"好，有灵感了……"],
 [14.52,"x",1,"什么灵感？"],
 [16.63,"c",0,"听好哦………"],
 [18.97,"c",1,"芳草伴青山，云影入湖心；松梢鹤啸长，芦屋酣梦沉。"],
 [24.23,"x",1,"陈哥哥………那是什么？"],
 [26.91,"c",0,"是诗呀………我随兴乱作的诗。"],
 [30.04,"x",0,"陈哥哥，你好厉害哦！"],
 [32.45,"c",0,"啊，小雪也喜欢刚才诗里的意思吗？"],
 [35.83,"x",0,"………其实我是听不太懂，不过听起来，让我觉得很舒服呢！"],
 [40.13,"c",2,"哈哈，原来是这样呀———谢谢你的欣赏。"],
 [43.87,"c",3,"师父最讨厌我作诗了，每次我一作，他就骂我………说我们以前陈国就是因为大家都沉溺诗词歌赋，所以国家才会被隋人灭了。"],
 [50.77,"x",1,"对哦，我想起来了………陈哥哥跟我说过，说你是以前南方陈国的后代？"],
 [55.38,"c",0,"算了啦，我最讨厌这个身份了～～师父每次都对我期待好深，希望我去什么复兴陈国———"],
 [59.93,"c",1,"可是我最喜欢的事，还是欣赏各地美景，然后高兴时快乐作它几首诗。"],
 [73.65,"c",0,"请问这里有一位公山先生吗？"],
 [76.64,"w",0,"这位公子……你是哪位？"],
 [79.35,"c",1,"您好，我是公山先生的师侄，叫做陈靖仇。"],
 [83.17,"c",3,"我师父陈辅遭到重大危险了，他吩咐我来找公山先生救他的。"],
 [88.1,"m",0,"阿寒啊……放他进来吧，这是自己人。"],
 [91.64,"w",0,"我知道了，铁哥。"],
 [93.93,"w",0,"两位请进来吧——"],
 [96.22,"w",0,"往里头走……你师伯人就在里面。"],
 [99.48,"w",1,"唉，孩子啊……你来得可真不是时候！"],
 [103.02,"w",1,"现在你的师伯，恐怕也帮不得你什么了。"],
 [110.8,"m",1,"咳……咳咳……你就是当年稷业师弟牺牲自己孙儿，救出的陈国小少主是吗？"],
 [116.71,"c",1,"是的——晚辈陈靖仇，拜见公山师伯！"],
 [120.25,"m",0,"咳咳……方才老夫听到你在外头说稷业遭遇到危险，这是怎一回事？"],
 [125.6,"n",0,"陈靖仇将发生之事告诉公山师伯"],
 [128.73,"m",0,"原来如此………老夫明白了。"],
 [131.58,"m",0,"魔兽饕餮是上古妖物，老夫应付起来尚且十分吃力，你师父自然绝非它对手了———"],
 [137.76,"m",0,"要救你师父，只有将它重新封入那把神镜之内才成……咳咳………"],
 [142.83,"c",0,"太好了，那……师伯您是答应去救师父了？"],
 [146.65,"m",0,"很遗憾，孩子………我无能为力啊。"],
 [149.91,"m",0,"如你所见，老夫现在是病弱之身，有心无力……咳…咳咳……"],
 [154.98,"c",3,"师伯，为什么？那师父他岂不————"],
 [158.24,"m",0,"孩子啊，咳咳……要镇住那妖物，除了须要那只神镜之外，还需耗去大量的元神之力………"],
 [164.84,"m",0,"如在几年之前，老夫尚可应付……但如今……咳咳……咳咳咳咳………"],
 [170.19,"c",3,"师伯……您还好吧？"],
 [172.62,"m",0,"孩子，两年前老夫被某人重创，体内至今仍留着当时剑气，所以才变得如此…………"],
 [178.66,"c",3,"师伯………"],
 [180.74,"m",0,"抱歉了……孩子……！老夫实在对不起稷业与你，咳咳…咳咳……咳咳……"],
 [186.65,"c",3,"师伯………您没关系吧？"],
 [189.22,"m",0,"咳……咳……别担心老夫。"],
 [192.07,"m",0,"你师父……是用冰丝之法，将自己与饕餮共封洞内，所以应至少可维持半载之性命……"],
 [198.53,"m",0,"这段时间，你可去寻访其他高手……倘若天佑稷业……你师父或可得救…咳咳……"],
 [204.85,"c",3,"师伯………我……应该到去找其他高手呢？"],
 [208.53,"m",0,"咳……咳咳……天下……能勉强破饕餮之人……本已寥寥无几……老夫亦不知………"],
 [216.66,"w",1,"铁哥——你为什么不告诉这孩子那个方法？"],
 [220.48,"m",0,"咳……咳咳……阿寒啊，你别开玩笑了……"],
 [224.3,"m",0,"这孩子……可是稷业当年牺牲自己孙儿才救出的陈国少主，我岂能……岂能让他……冒此大险……咳咳…咳咳咳………"],
 [232.71,"c",3,"师伯——我一定要救出师父，请问刚才师伯母说的方法是什么方法？"],
 [238.06,"m",0,"那很危险，你不需要知道………咳……咳咳………"],
 [242.02,"w",1,"你自己命都只剩半条……事到如今，为何还要逞强，不让这孩子试试？"],
 [247.51,"m",0,"咳咳……不、不行啊———"],
 [252.32,"w",1,"孩子，你们出来！我告诉你们———"],
 [255.58,"m",0,"咳咳咳……阿寒……别说……咳咳………"],
 [259.12,"c",3,"师伯……他没有事吧？"],
 [261.69,"w",1,"先别管这个——出来吧，我告诉你们方法。"],
 [266.91,"m",0,"咳…咳咳……"],
 [272.21,"c",3,"师伯母，师伯他究竟是生了什么病？"],
 [275.61,"w",1,"两年前，你师伯因同情百姓受到暴政迫害，于是协助他们揭竿起义………不料遭到官军镇压，自此受了重伤！"],
 [283.32,"c",3,"师伯会被官军打败？师伯的道术，不是比师父还更厉害？"],
 [287.97,"w",0,"是啊……你师伯的鬼谷道术实力，可以说是当今世上最强的了，但是——"],
 [293.6,"w",1,"不幸他所遇到的对手，并不是一般寻常的将领，而是朝廷来的宇文太师！"],
 [299.23,"c",3,"宇文太师？"],
 [301.31,"w",1,"是的————那宇文太师实力还比你师伯更强，你师伯被他重创，勉强逃了回来，从此再没康复………"],
 [308.33,"c",3,"真是不敢相信……天底下竟然还有这么厉害的人？"],
 [312.57,"w",1,"宇文太师他是当今朝廷的国师，身上拥有一把可怕的黄金剑，一人就可以瞬间击杀千万之敌————"],
 [319.59,"w",1,"过去只要是由他出手镇压之民乱，从没一次不是立刻被平定———许多人甚至一听宇文太师之名，马上不战自溃！"],
 [327.58,"c",3,"这么可怕……？"],
 [329.73,"w",1,"你师伯的伤，就是当时中了这位宇文太师一剑，至今体内之剑气还无法驱散———"],
 [335.78,"c",3,"那……师伯母刚才说的解救方法是？"],
 [339.18,"w",0,"那把伤了你师伯的可怕之剑，据闻是中原上古神器之一，所以若要消除它的剑气，也需上古神器的力量———"],
 [346.89,"c",3,"其他的上古神器————？"],
 [349.46,"w",0,"若能找到传说中炎帝昔日炼药之神农鼎，以它所炼之药给你师伯服用，就能顺利将黄金剑气驱散————"],
 [356.76,"c",0,"原来如此，那有什么难的————那个什么鼎，现在哪儿？"],
 [361.28,"w",1,"唉……这也就是你师伯最不愿让你冒险之处啊———因为那个鼎现在据说在那宇文太师手上！"],
 [368.02,"c",3,"什么———！"],
 [370.1,"w",0,"不过，这只是传闻………"],
 [372.67,"w",1,"师伯母之前为了救你师伯，就只查到这些消息………后来因你师伯病重，师伯母返回照顾他，再没机会深入去查了。"],
 [380.8,"c",0,"好，师伯母———我决定了！我要得到那个鼎！"],
 [384.76,"c",0,"师伯仗义而行，才受了重伤，我很希望能替师伯治好病———何况师伯病好了才能去救师父啊。"],
 [391.64,"w",1,"孩子……说实在的，师伯母是又希望你去，又不希望你去啊———"],
 [396.71,"c",0,"师伯母不必担心，我已经决定了。"],
 [399.97,"w",0,"好……孩子，那师伯母把自己知道的事，全告诉你吧。"],
 [404.49,"w",0,"你此趟可先去北方，找原本保管这神鼎之鲜卑拓拔部落，确认神农鼎是否真如传闻被宇文太师夺走。"],
 [411.79,"c",0,"北方鲜卑的拓拔部落吗………嗯，我明白了。"],
 [415.61,"w",1,"倘若，真的是那宇文太师夺走了神农鼎，那千万不要与他以命相搏———不然师伯母可无颜面对你师伯、师父！"],
 [423.46,"c",0,"我明白了，师伯母放心————我会自己斟酌的。"],
 [427.42,"c",0,"师伯母，我们走了！"],
 [429.85,"w",0,"啊，孩子……这些给你们吧？"],
 [432.84,"g",0,"得到往拓拔部落地图与药方"],
 [435.69,"w",0,"神农鼎甚重，你们找到后不必将它带回，只须用它炼出此帖所载之药，带回给你师伯即可。"],
 [442.43,"c",1,"谢谢师伯母！那我们告辞了，师伯母请保重！"]
];
 const parts=[[0,'湖畔吟诗'],[17,'竹屋问路'],[27,'拜见师伯'],[50,'师伯母劝说'],[62,'神农鼎的下落'],[88,'北行托付']];
 const gift=lines.findIndex(l=>l[1]==='g');
 // 每行的第一项为刚完成的目标，随后按先做至后做排列。仅登记主线。
 // 开章承接伏魔山的嘱托。用进度重放，直接从「结」进入与从第三章进入一致。
 const handovers=[
  [0,[0,3,2,1]],     // 到雷夏泽、拜见师伯、救出师父
  [0,[3]],           // 抵达湖畔
  [28,[2]],          // 拜见公山师伯
  [62,[0,5,4]],      // 求教，再治伤
  [gift,[5,7,6]]     // 已问清办法，先访拓拔部落，再用鼎炼药
 ];
 const tasksAt=n=>handovers.filter(([i])=>i<=n).map(([,event])=>event);
 const art={};
 const chapterArt={
  4:['bg','room','furniture','actors','pair','meng','town','road','gate','pass'],
  5:['town','lie','army','maple','raid'],
  6:['lie','tribe','council','quarters','canal','landing','kinsfolk']
 };
 let index=0,woman;
 const stops=[
  // 靖仇、小雪、师伯母的足点。人物均使用原有场景尺寸。
  [0,[719,426,-1],[558,438,1]],
  [17,[792,472,-1],[864,491,-1],[683,438,1]],
  [27,[460,419,-1],[535,450,-1],[683,438,-1]],
  [50,[460,419,-1],[535,450,-1],[273,400,1]],
  [57,[460,419,-1],[535,450,-1],[683,438,-1]],
  [61,[460,419,-2],[535,450,-1],[683,438,-1]],
  [62,[597,460,1],[511,483,1],[683,438,-1]]
 ];
 // 对白行标识目的地。读到同一句时，行记中的路段名区分门内、门外和已经到达。
 let walking=null;
 const grass=lanes([[299,366,661,398,78],[512,389,891,433,116],[691,508,996,439,118],
  [701,547,820,541,88],[946,380,949,314,65],[944,310,880,241,47],[880,240,901,193,39],
  [886,246,658,223,60],[639,225,555,190,42],[132,491,309,371,28]]);
 // 竹屋旧图中的三扇屏风。遮挡和行走共用屏脚在地板上的斜线。
 const screenFoot=x=>560-76*clamp((x-115)/237);
 const roomFloor=(x,y)=>x>=158&&x<1000&&y>378&&y<681&&(y<598||x>360&&x<900)
  &&(x>373||Math.abs(y-screenFoot(x))>22)&&dist({x,y},woman)>36;
 const square=(x,y)=>x>147&&x<1134&&y>266&&y<554&&
  (x>231||y>309)&&(x<1030||y<437)&&(x>394||y<436);
 const innFloor=(x,y)=>x>457&&x<1040&&y>292&&y<659&&
  (x<901||y>383)&&(y<593||x>493&&x<737);
 const road=lanes([[483,597,542,527,32],[542,527,571,469,31],[571,469,578,413,32],
  [578,413,623,377,31],[623,377,704,341,31],[704,341,724,304,31],
  [724,304,711,259,30],[711,259,735,234,30],[735,234,829,205,34]]);
 const legs={
  cottage:['雷夏泽',grass,['竹屋',902,200,98,129,52]],
  bedside:['竹屋',roomFloor,['公山先生',394,387,104,216,80]],
  advice:['竹屋',roomFloor,['师伯母',683,438,57,128,101]],
  leave:['竹屋',roomFloor,['出门',638,662,201,60,80]],
  child:['雷夏泽',grass,['公山梦',518,365,50,96,89],[902,212,2],[896,182,2]],
  road:['北行山道',road,['黑山镇',827,201,114,144,52],[498,578,-2],[468,600,-2]],
  innDoor:['黑山镇',square,['客栈',912,269,153,218,78]],
  counter:['黑山客栈',innFloor,['钱老板',462,345,340,216,89],[620,615,-2],[606,650,-2]],
  outside:['黑山客栈',innFloor,['出门',603,658,167,76,65]],
  elder:['黑山镇',(x,y)=>square(x,y)&&x>744,['吴老伯',756,317,56,129,86]],
  help:['黑山镇',(x,y)=>square(x,y)&&dist({x,y},{x:635,y:427})>36,['受伤的姑娘',635,427,76,114,112]],
  north:['黑山镇',(x,y)=>(square(x,y)&&dist({x,y},{x:635,y:427})>42)||x>521&&x<661&&y>=108&&y<=290,
   ['北街',584,115,136,111,52]],
  gate:['镇北山口',lanes([[526,642,515,492,87],[456,443,639,394,92],[355,389,837,368,48],[627,383,629,269,51]]),
   ['山口守卫',631,287,124,135,85],[532,610,-2],[507,659,-2]]
 };
 const lakePaths={17:['cottage'],27:['bedside'],62:['advice']};
 const townPaths={353:['road'],520.8:['innDoor','counter'],544:['outside'],553.5:['elder'],745:['help'],821:['north','gate']};
 const walkLabel=id=>Object.hasOwn(legs,id)?legs[id][0]+' · '+legs[id][2][0]:'';
 const isLake=()=>game||walking==='child'||walking==='cottage'||index<17;
 function streetBlock(){
  return ({innDoor:'arrival',outside:'noise',north:'jade',help:'help'})[walking]||townAt()[1]
 }
 function highlight(){
  if(mode!=='walk'||overlay||!walking||!points.length)return;
  drawGuide();
  const p=points[0];
  if(!p)return;
  // 出口只在走近或鼠标指到时显示名称，长途路线由玩家按 G 调出。
  const offset=sixth.cameraY();
  if(walking==='road'||sixth.map||pointedObject()!==p&&dist(hero,p)>p.range+86&&!guide)return;
  const w=28+p.name.length*19,x=clamp(p.x,100,W-100),y=clamp(p.y-p.h-25,112+offset,608+offset);
  rim(x-w/2,y-18,w,36,'#d7bc83','#0c2029df',1,6);mid(p.name,x,y,18,ivory,kai)
 }
 function directions(){
  guide=guide?null:route(grid,hero,points[0]);fx('bell',.12)
 }
 // 小雪按靖仇的脚印走。初始队形相隔较远时也按速度追上，不跳到第一个坐标。
 function follow(dt){
  const a=river.snow,q=river.trail;
  a.walk=false;
  if(!q||!walking)return;
  const gap=walking==='road'?32:73;
  if(dist(q.at(-1)||a,hero)>4)q.push({x:hero.x,y:hero.y});
  let total=0,prev=a;
  for(const p of q){total+=dist(prev,p);prev=p}
  let remaining=min(dt*(hero.running?461:309),total-gap);
  while(q.length&&remaining>.01){
   const p=q[0],len=dist(a,p);
   if(walk(a,p.x,p.y,1,remaining))q.shift();
   remaining-=len
  }
  if(fifth.active)fifth.follow(dt);
  if(sixth.active)sixth.follow(dt)
 }
 function returnHome(){
  if(!reviewing)writePage(false);
  walking=null;guide=null;reviewing=false;score('');set('home')
 }
 async function fadeOut(){await play(.26,p=>shade=ease(p))}
 async function fadeIn(){if(shade>0)await play(.32,p=>shade=1-ease(p))}
 async function explore(list,saved){
  const first=saved?list.indexOf(saved.lakeWalk):0;
  for(const id of list.slice(max(0,first))){
   walking=id;
   const [title,ok,[name,x,y,w,h,r],spawn,companion]=legs[id];
   const old=saved?.lakeWalk===id;
   titles.leixia=title;grid=gridFor(ok,id==='boardShip'?W-32:H-32);guide=null;
   if(old){
    // 旧行记可能存于新增屏风的占地上，恢复到附近可走的位置。
    const restore=(actor,p)=>{
     const spot=ok(p.x,p.y)?p:grid.cells.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b);
     position(actor,[spot.x,spot.y,p.dir])
    };
    restore(hero,saved);
    restore(river.snow,saved.companion||hero)
   }else if(spawn){position(hero,spawn);position(river.snow,companion)}
   const snow=river.snow;
   river.trail=old&&Array.isArray(saved.trail)?saved.trail.slice(-80):[];
   if(river.trail.some(p=>!p||!ok(p.x,p.y))){
    river.trail=route(grid,snow,hero).reverse().map(({x,y})=>({x,y}))
   }
   if(id==='road'||id==='south'){hero.h=65;snow.h=61}
   else if(fifth.active||sixth.active){hero.h=139;snow.h=132}
   else if(townIndex>=0){hero.h=139;snow.h=129}
   else{hero.h=isLake()?144:158;snow.h=isLake()?134:148}
   if(id==='child'||id==='road')score('hills');
   await fadeIn();
   if(!reviewing&&!old)writePage(false);
   const result=await roam(poi(id,name,x,y,w,h,r,true));
   if(result==='home'){returnHome();return false}
   guide=null;snow.walk=false;river.trail=null;
   if(['cottage','leave','road','innDoor','outside','north'].includes(id))await fadeOut();
   walking=null
  }
  return true
 }
 async function settle(b,s){
  const len=max(dist(hero,{x:b[0],y:b[1]}),dist(river.snow,{x:s[0],y:s[1]}));
  if(len>4)await together(b[0],b[1],s[0],s[1],clamp(len/304,.18,.9))
 }

 const last=(list,n)=>list.reduce((a,b)=>b[0]<=n?b:a,list[0]);
 // 公山梦的猜数字。谜底和猜测都保留首位 0，允许同一个数字出现多次。
 const rules=[
  '这是个猜数字的游戏，我先跟你说游戏规则。',
  '我从零到九里挑四个数，可以重复，头一个也可以是零。你也一样喔！',
  '数字猜对了，位置也对，就算一阳。咱们先把这些数挑出来。',
  '剩下的数里，猜对了却放错了位置，就算一阴。每个数只能配一次喔！',
  '猜到四阳，你就全猜中了。我会送你一样小礼物！'
 ];
 function newAnswer(){
  let code='';
  for(let i=0;i<4;i++)code+=floor(Math.random()*10);
  return code
 }
 const four=s=>typeof s==='string'&&/^[0-9]{4}$/.test(s);
 function readTurn(turn,answer){
  // 旧档只存了互不重复的四位猜测。仅在读旧记录时补回当时的阴阳数。
  if(four(turn)&&new Set(turn).size===4&&new Set(answer).size===4){
   const yang=[...turn].filter((d,i)=>answer[i]===d).length;
   return {guess:turn,yang,yin:[...turn].filter(d=>answer.includes(d)).length-yang}
  }
  if(!turn||!four(turn.guess))return null;
  const {guess,yang,yin}=turn;
  if(!Number.isInteger(yang)||!Number.isInteger(yin)||yang<0||yin<0||yang+yin>4||
     (yang===4)!==(guess===answer))return null;
  return {guess,yang,yin}
 }
 function restoreGame(saved){
  const fresh={phase:'invite',answer:newAnswer(),guess:'',history:[],rule:0};
  if(!saved||!four(saved.answer)||!Array.isArray(saved.history)||
     typeof saved.guess!=='string'||!/^[0-9]{0,4}$/.test(saved.guess)||
     !Number.isInteger(saved.rule)||!rules[saved.rule]||
     !['invite','question','rule','agree','repeat','input','result','retry','praise','reward','bye'].includes(saved.phase))return fresh;
  const history=saved.history.map(turn=>readTurn(turn,saved.answer));
  if(history.some(turn=>!turn))return fresh;
  if(['result','retry','praise','reward','bye'].includes(saved.phase)&&!history.length)return fresh;
  if(['praise','reward','bye'].includes(saved.phase)&&history.at(-1).yang!==4)return fresh;
  return {...saved,history}
 }
 let game=null,historyPage=0;
 const gameTime=449;
 function gameLine(){
  const speak=(text,labels)=>labels?[16,text,'公山梦','choice',{labels,index:0}]:[16,text,'公山梦'];
  switch(game.phase){
   case 'invite':return speak('大哥哥，我们来玩个小游戏好不好？',['好','不好']);
   case 'question':return j('什么样的小游戏呢？');
   case 'rule':return speak(rules[game.rule]);
   case 'agree':return speak('游戏规则告诉你了，你确定要玩吗？',['要玩','放弃']);
   case 'repeat':return speak('你要再听一次游戏规则，还是开始猜了？',['听规则','开始猜']);
   case 'input':return [0,'','陈靖仇','digits'];
   case 'result':{
    const {yang,yin}=game.history.at(-1);
    return speak(yang+yin?yang+'阳'+yin+'阴':'你一个数字都没猜中。')
   }
   case 'retry':return speak('大哥哥，你还要再猜吗？',['再猜','不猜了']);
   case 'praise':return speak('大哥哥，你好厉害喔。');
   case 'reward':return speak('这有一瓶不老之泉水送给你。');
   case 'bye':return speak('大哥哥，等我想到新的游戏再跟你玩。')
  }
 }
 function advanceGame(action){
  switch(game.phase){
   case 'invite':return action===0?'question':'done';
   case 'question':game.rule=0;return 'rule';
   case 'rule':
    if(action===-1){if(!game.rule)return 'question';game.rule--;return 'rule'}
    if(game.rule===rules.length-1)return 'agree';
    game.rule++;return 'rule';
   case 'agree':return action===0?'repeat':'done';
   case 'repeat':game.rule=0;return action===0?'rule':'input';
   case 'input':return action==='quit'?'done':'input';
   case 'result':return game.history.at(-1).yang===4?'praise':'retry';
   case 'retry':return action===0?'input':'done';
   case 'praise':
    stats.springWater=true;fx('bell',.2);return 'reward';
   case 'reward':return 'bye';
   case 'bye':return 'done'
  }
 }
 async function playGame(saved,approach){
  index=lines.length-1;stats.leixiaMap=stats.leixiaRecipe=true;
  game=restoreGame(saved);historyPage=0;score('hills');
  hero.h=144;river.snow.h=134;
  if(approach)await settle([434,421],[584,470]);
  position(hero,[434,421,1]);position(river.snow,[584,470,-1]);
  if(!reviewing&&!saved)writePage(false);
  let heldGuess='';
  while(game.phase!=='done'){
   lineNow=gameLine();scoreGain=.77;
   const action=await waitFor('talk');
   scoreGain=1;
   if(action==='home'){if(!reviewing)writePage(false);return 'home'}
   if(game.phase==='input'&&action==='guess'&&four(game.guess)){
    // 保留尚未判定的四位数。只有 C 成功返回后才消耗本次猜测。
    if(!practicum.guessReady){
     if(!reviewing&&heldGuess!==game.guess){writePage(false);heldGuess=game.guess}
     practicum.open(12,true);continue
    }
    const score=await practicum.runGuess({op:'guess',secret:game.answer,guess:game.guess});
    if(!score){
     message('这次没能算出阴阳。请重新运行第 12 题，再点「猜好了」。');
     continue
    }
    game.history.push({guess:game.guess,yang:score.yang,yin:score.yin});
    game.guess=heldGuess='';historyPage=0;game.phase='result';
    if(!reviewing)practicum.guessFinish()
   }else game.phase=advanceGame(action);
   if(!reviewing&&(game.phase==='reward'||game.phase==='result'))writePage(false)
  }
  return 'done'
 }
 function digit(d){
  if(game.guess.length===4)return;
  game.guess+=d;fx('paper',.05)
 }
 function undo(){game.guess=game.guess.slice(0,-1)}
 function submit(){if(four(game.guess))finish('guess')}
 function gameKey(k){
  if(lineNow[3]==='choice')return false;
  if(game.phase==='input'){
   if(/^[0-9]$/.test(k))digit(k);
   else if(k==='backspace'||k==='delete'||k==='arrowleft')undo();
   else if(['enter',' ','e'].includes(k))submit();
   else return false;
   return true
  }
  if(k==='arrowleft'&&game.phase==='rule'){finish(-1);return true}
  return false
 }
 function drawMeng(){
  const x=518,y=365;
  shadeAt(x,y,26);c.drawImage(art.meng,x-32,y-94,64,96)
 }
 function drawDigits(){
  // 使用与对白相同的深青底、金线和按钮。键盘与画面共享同一组操作。
  const left=96,top=476;
  rim(left,top,1088,223,'#d9b983',veil(left,top,1184,699,'#102f38fa','#0c202dfc'),1.5,10);
  rim(left+6,top+6,1076,211,'#f5d69956',null,1,6);
  txt('陈靖仇',126,511,24,gold,'left',kai);
  const n=game.guess.length;
  txt(n===4?'猜好了，就告诉公山梦吧。':'第'+'一二三四'[n]+'个数字是……',239,511,22);
  for(let i=0;i<4;i++){
   const x=130+i*69;
   rim(x,542,58,64,i===n?gold:'#a28f6e',i===n?'#245158':'#081e26',1.3);
   mid(game.guess[i]??'—',x+29,575,32,i<n?gold:'#9caca7',sans)
  }
  button(130,627,121,45,'退一位',n?undo:null,false,19);
  button(263,627,131,45,'猜好了',n===4?submit:null,n===4,19);
  for(let i=0;i<=9;i++){
   const d=String(i);
   button(436+i%4*69,539+floor(i/4)*46,62,41,d,n===4?null:()=>digit(d),false,22)
  }
  button(574,631,131,41,'不猜了',()=>finish('quit'),false,19);
  line(733,501,733,675,'#d6b67b75');
  txt('猜数记录',760,511,23,gold,'left',kai);
  const total=game.history.length,pages=Math.ceil(total/3);
  if(pages>1){
   button(887,492,85,36,'前页',historyPage+1<pages?()=>historyPage++:null,false,16);
   mid((pages-historyPage)+' / '+pages,1015,510,16);
   button(1058,492,85,36,'后页',historyPage?()=>historyPage--:null,false,16)
  }
  if(!total)txt('数字可以重复，也可以从 0 开始。',761,581,21,ivory);
  for(let i=0;i<3;i++){
   const row=total-1-historyPage*3-i;
   if(row<0)break;
   const {guess,yang,yin}=game.history[row],y=548+i*35;
   txt('第'+(row+1)+'次',761,y,17,'#c2c9bf');
   txt(guess.split('').join('  '),853,y,21,ivory,'left',sans);
   txt(yang+'阳',1010,y,21,gold);txt(yin+'阴',1081,y,21,mint)
  }
  txt('阳　数字和位置都对',760,662,16,gold);
  txt('阴　数字对，位置错',960,662,16,mint)
 }
 const townLines=[
  [353.0,"road","路标","雷夏泽　→　黑山镇"],
  [358.0,"arrival","于小雪","陈哥哥，这个黑山镇怎么到处都是妇女们呢？"],
  [360.0,"arrival","陈靖仇","嗯………我猜是因为现在皇帝好大喜功，壮丁男子都像你爹那样，被征去作战或做苦工了吧？"],
  [365.0,"arrival","陈靖仇","从地图来看……到了这黑山镇再向东北方走个几天，就可抵达保管神农鼎的拓拔部落居住地了。"],
  [393.0,"arrival","陈靖仇","走了这么久，应该也累了吧？我们进去吃点儿东西、歇歇脚吧？"],
  [520.8,"inn","陈靖仇","老板，麻烦来一点吃的！"],
  [522.0,"inn","钱老板","没问题，没问题！您找个位子先坐坐，饭菜马上就来。"],
  [524.5,"noise","门外","大爷，求求您——还我的孩子——"],
  [525.5,"noise","门外","啰嗦——滚开——"],
  [529.0,"noise","于小雪","外头好吵哦……不晓得发生什么事？"],
  [530.0,"noise","陈靖仇","嗯……我们出去看一看吧！"],
  [544.0,"street","小律的母亲","求求您，大爷，放了我们家的孩子……"],
  [546.0,"street","军人","已经说过几次～～这是我家郡主小姐特别吩咐要之男童！"],
  [552.0,"street","军人","啰嗦——！不理你们了，把这些男童全部带走！"],
  [553.5,"elder","陈靖仇","请问老伯……这到底是怎么一回事呢？"],
  [557.0,"elder","吴老伯","这些家伙，是京城某位郡主派来的亲卫部队，最近到处在附近搜刮我们这一带的男童……"],
  [558.5,"elder","陈靖仇","搜刮男童？他们要男童干什么？"],
  [561.5,"elder","吴老伯","他们将这些男童们抓走，然后再活活杀死！"],
  [564.0,"elder","吴老伯","他们把男童的鲜血拿去献给他们的什么郡主，说这是什么养颜美容圣品啊～～～"],
  [567.0,"elder","陈靖仇","太过分了——那镇上的人，都没有阻止吗？"],
  [569.0,"elder","吴老伯","镇中壮丁都被皇上征走了，镇上就只剩老弱妇孺……根本无力反抗哪！"],
  [584.0,"plea","陈靖仇","这些狗官！"],
  [585.0,"plea","于小雪","陈哥哥………别过去，不要过去啦！"],
  [586.5,"captain","高尉官","喂喂喂～～～你们在做什么？拖拖拉拉的——"],
  [588.5,"captain","军人","报告队长，我们要将这些男童带走，但这些刁民女子们，却不断妨碍我们……"],
  [591.0,"halt","小安的母亲","求求您，大爷～～～还我们的孩子啊——"],
  [593.0,"halt","小律的母亲","不要～～不要啊……"],
  [595.0,"halt","远处","混账～～给我马上住手——"],
  [595.9,"halt","高尉官","谁——什么人？"],
  [600.0,"girl","胡人女孩","哼——没什么本事，就只会拿刀欺凌妇孺，让可怜的母亲们痛苦哭泣………"],
  [602.5,"girl","高尉官","你……你………你是什么人，竟来管我们的闲事？"],
  [605.0,"girl","胡人女孩","路见不平，拔刀相救——可有必要知道我是谁不可吗？"],
  [608.0,"girl","高尉官","快把这无礼的家伙捉起来呀——"],
  [610.0,"stand","胡人女孩","就只这些人而已——？"],
  [612.0,"stand","胡人女孩","哼……没真本事，只会拿着刀子欺善怕恶——"],
  [616.5,"face","胡人女孩","接下来轮到你了，纳命来吧————"],
  [618.0,"face","高尉官","哇哈哈～～哈哈～～"],
  [618.6,"face","胡人女孩","………你笑什么？"],
  [621.0,"face","高尉官","我在笑你，难道真以为我们独孤郡主直属部队，人人都是如此饭桶脓包吗？"],
  [624.0,"beast","胡人女孩","什么————你不是人类————"],
  [626.0,"protect","陈靖仇","住手——不准伤她！"],
  [635,"fight","于小雪",""],
  [641,"fight","陈靖仇",""],
  [739.0,"help","于小雪","陈哥哥————那位大姐姐好像想爬起来，我们过去搀扶她一下吧？"],
  [740.0,"help","陈靖仇","嗯……对哦。"],
  [745.0,"jade","陈靖仇","这位姑娘，我们来帮你………"],
  [748.0,"jade","拓拔玉儿","走开————"],
  [750.0,"jade","陈靖仇","呃……我们只是想扶你一把而已——"],
  [753.0,"jade","拓拔玉儿","哼，不用了————我拓拔玉儿才不接受你们任何隋人的帮助！"],
  [756.0,"jade","陈靖仇","隋人……？"],
  [762.0,"jade","拓拔玉儿","刚才看你也会妖术，你们肯定也是刚才那些家伙一伙的！"],
  [763.0,"jade","陈靖仇","——妖术？"],
  [765.0,"jade","陈靖仇","原来如此……难怪你会误会！"],
  [766.0,"jade","陈靖仇","我那个不是妖术，而是————"],
  [768.0,"jade","拓拔玉儿","走开走开——！你们这两个妖魔的同党————"],
  [770.0,"jade","于小雪","陈哥哥……我们现在该怎么办？"],
  [774.0,"jade","陈靖仇","我们只是好心救她，可是不晓得她为什么要对我们那么生气呢？"],
  [777.0,"jade","拓拔玉儿","不用你们帮忙——我自己会站起来！"],
  [778.0,"jade","拓拔玉儿","呜……好痛！该死的脚——"],
  [821.0,"gate","贺兰武","对不起，再过去是我们部落，不希望外人打扰。"]
 ];
 // 黑山镇承接雷夏泽，复用原来的等待输入、存档及回看机制。
 // 用录屏时刻定位，避免精简对白时改动旧存档所指的句子。
 let townIndex=-1,impact=0;
 const townMarks=[[353,'北上'],[358,'入镇'],[520,'客栈'],[536,'官兵抓人'],[595,'红衣少女'],[624,'现形'],[635,'救人'],[739,'初识玉儿'],[821,'山口']];
 const townAt=()=>townLines[townIndex];
 const townStamp=()=>1000+Math.round(townAt()[0]*10);
 const townPlace=at=>'黑山镇 · '+last(townMarks,(at-1000)/10)[1];
 const townFaces={'胡人女孩':17,'拓拔玉儿':17,'军人':18,'高尉官':19,'小律的母亲':20,'小安的母亲':21,'吴老伯':23,'贺兰武':25,'钱老板':27};
 // 图集裁切按角色及动作分开。玉儿沿用封面全身设定的红衣、白裤、金簪和弯刀。
 function townActor(id,x,y,h,flip=false,faceOnly=false){
  const k=id-20;
  const [sheet,u,v,w,b]=id===17?['jade',266,3,509,882]:
   id===28?['jade',955,247,687,637]:
   id===19?['guard',111,6,360,614]:
   id===18?['guard',757,10,332,612]:
   ['extras',k%4*443+3,k<4?9:447,436,k<4?423:436];
  const sc=h/b;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  if(!faceOnly)shadeAt(0,0,h*(id===28?.47:.235));
  if(faceOnly){
   const sh=id===17?338:floor(b*.43);
   const ratio=h/sh;
   c.drawImage(art[sheet],u,v,w,sh,-w*ratio/2,-h,w*ratio,h)
  }else c.drawImage(art[sheet],u,v,w,b,-w*sc/2,-h,w*sc,h);
  c.restore()
 }
 function townPortrait(i,y){
  if(i===17){
   if(fifth.active||townAt()[1]==='jade'){
    c.drawImage(art.jade,1070,252,460,349,894,y-109,353,268)
   }else c.drawImage(art.jade,279,5,412,361,913,y-127,326,286);
   return
  }
  townActor(i,1109,y+159,249,![18,19].includes(i),true)
 }
 function panel(name,lower){
  const key=name+(lower?'Inside':'Outside');
  if(!art[key]){
   const src=art[name],canvas=document.createElement('canvas');
   canvas.width=W;canvas.height=H;
   const half=floor(src.height/2);
   canvas.getContext('2d').drawImage(src,0,(lower?half:0)+3,src.width,half-6,0,0,W,H);
   art[key]=canvas
  }
  return art[key]
 }
 function townBackground(){
  const block=streetBlock();
  if(block==='gate')return art.gate;
  if(block==='road')return art.road;
  if(block==='fight')return art.pass;
  return panel('town',block==='inn'||block==='noise')
 }
 function mapName(name,x,y){
  rim(x-65,y-22,130,44,'#ffd894','#251c16e8',1.5,5);mid(name,x,y,24,gold,kai)
 }
 function drawRoad(){
  mapName('雷夏泽',485,658);mapName('黑山镇',855,87);
  [hero,river.snow].sort((l,r)=>l.y-r.y).forEach(drawPair)
 }
 function drawTown(){
  const at=townAt()[0],block=streetBlock();
  c.imageSmoothingQuality='high';
  c.save();
  if(block!=='road'&&block!=='fight')c.filter='saturate(.84) brightness(.99)';
  c.drawImage(townBackground(),0,0,W,H);c.restore();
  if(block==='road')return drawRoad();
  if(block==='fight')return drawDuel();
  const queue=[];
  const add=(id,x,y,h,flip=false)=>queue.push({id,x,y,h,flip});
  const people=(n,x,y,h,dir=1)=>queue.push({id:-1,n,x,y,h,dir});
  if(block==='inn'||block==='noise'){
   c.save();c.beginPath();c.rect(0,0,372,246);c.clip();
   paintLitActor(210,311,()=>townActor(27,210,311,160));c.restore()
  }else if(block==='gate'){
   add(24,576,287,131);add(25,704,287,131,true)
  }else if(block==='arrival'||block==='jade'||block==='help'){
   people(6,245,288,116);people(8,313,299,118,-1);
   if(block==='arrival'){people(11,1068,356,116,-1);people(7,1013,365,95,-1)}
   else add(28,635,427,112)
  }else if(at<615){
   if(at<610){
    add(23,756,317,116,block!=='elder');
    add(20,400,357,128);add(21,385,477,132);
    add(22,693,376,93,true);add(22,717,469,89,true);
    if(at<591){
     people(2,220,372,114);people(8,285,445,117);
     people(17,468,496,112);people(18,657,509,108);
     people(16,798,503,114);people(6,307,281,106);
    }
   }
   if(at<612){
    add(18,at===610?544:610,at===610?346:351,131,at===610);
    add(18,at===610?650:578,at===610?368:458,133)
   }
   if(at>=586)add(19,at<591?487:460,at<591?249:421,137,at>=595);
   if(at>=600)add(17,587,at===612?289:231,137)
  }else if(at<624){
   add(19,319,417,147,true);add(17,503,417,151)
  }else{
   add(26,302,443,205);
   if(block==='protect')add(28,765,453,103);
   else add(17,533,431,145)
  }
  queue.push(hero,river.snow);
  for(const a of queue.sort((l,r)=>l.y-r.y)){
   if(a===hero||a===river.snow)drawPair(a);
   else paintLitActor(a.x,a.y,()=>{
    if(a.id===-1)resident(a.n,a.x,a.y,a.h,a.dir);
    else townActor(a.id,a.x,a.y,a.h,a.flip)
   })
  }
 }
 const townStops=[
  [353,[498,578,-2],[468,600,-2]],
  [358,[555,419,1],[679,410,-1]],
  [520,[480,355,-1],[548,395,-1]],
  [524,[587,482,2],[505,463,2]],
  [536,[962,338,-1],[1036,299,-1]],
  [553,[848,345,-1],[917,386,-1]],
  [584,[862,402,-1],[938,406,-1]],
  [615,[882,395,-1],[967,402,-1]],
  [626,[591,410,-1],[679,491,-1]],
  [635,[982,439,-1],[1042,518,-1]],
  [739,[393,393,1],[315,455,1]],
  [745,[544,401,1],[506,478,1]],
  [821,[633,374,-2],[541,416,-2]]
 ];
 function townLine(){
  const [at,block,who,msg]=townAt();
  if(block==='road'||block==='fight')return [6,'','',block];
  if(who==='陈靖仇')return j(msg,[567,584,626,756,770,774].includes(at)?1:0);
  if(who==='于小雪')return snowLine(msg,at>520);
  return [townFaces[who]||6,msg,who]
 }
 // 只有高尉官现形后进入战斗。两个回合分别等待一次操作，结束后停在小雪的对白上。
 function drawDuel(){
  const first=townAt()[0]===635,p=impact;
  const swing=sin(PI*clamp(p/.72)),hit=sin(PI*clamp((p-.29)/.55));
  const recoil=first?0:clamp((p-.52)/.43);
  c.save();c.globalAlpha=1-recoil;
  paintLitActor(277,468,()=>townActor(26,277-46*hit,468,279));
  c.restore();
  if(!first&&swing>.09)paintLitActor(982-537*swing,439,()=>cast(2,982-537*swing,439-36*swing,212,-1));
  else drawPair(hero);
  drawPair({...river.snow,x:1042-(first?514*swing:0),y:518-61*swing});
  if(first&&p>.6){
   const counter=sin(PI*(p-.6)/.4);
   halo(1042,420,113*counter+1,'#1e123fde');
   for(let i=0;i<6;i++){
    const a=i*PI/3+3*p;
    halo(1042+cos(a)*70,420+sin(a)*70,58*counter+1,'#201430c2')
   }
   mid('黑岩之光',640,73,26,ivory,kai)
  }
  if(hit>0){
   const hue=first?'#aaffff':'#ffde9d';
   halo(285,345,119*hit,hue+'a8');
   c.save();c.globalAlpha=hit;c.strokeStyle=hue;c.lineWidth=7;
   c.beginPath();c.arc(293,340,94+18*hit,-2.5,1.6);c.stroke();c.restore()
  }
  rim(42,35,276,75,gold,'#122832f5');
  txt('高尉官',68,63,23,ivory,'left',kai);
  box(68,85,220,7,'#604444');box(68,85,220*((first?1:.5)-(p>.38?.5:0)),7,red)
 }
 function duelPanel(){
  if(fifth.active)return fifth.duelPanel();
  const first=townAt()[0]===635;
  rim(97,555,1086,126,gold,'#102833f7',1.5,8);
  txt(first?'第一回合':'第二回合',145,593,21,gold,'left',kai);
  txt(first?'于小雪':'陈靖仇',145,638,30,ivory,'left',kai);
  txt('目标　高尉官',413,618,23,ivory);
  button(807,584,313,67,'攻击　·　回车',next,true,24)
 }
 async function playTown(from=0,resume=null){
  index=lines.length-1;
  stats.leixiaMap=stats.leixiaRecipe=true;
  let previous=-1;
  for(let n=from;n<townLines.length;){
   townIndex=n;
   const [at,block]=townAt(),[,boy,girl]=last(townStops,at);
   hero.h=block==='fight'?209:139;river.snow.h=block==='fight'?196:129;
   const saved=previous<0?resume:null;
   const legsHere=townPaths[at];
   const forward=previous>=0&&previous===n-1;
   if(legsHere&&(forward||saved?.lakeWalk||block==='road')){
    if(!await explore(legsHere,saved))return;
    if(block==='road'){previous=n;n++;continue}
    if(!shade)await settle(boy,girl)
   }else if(forward&&[524.5,584,626].includes(at))await settle(boy,girl);
   position(hero,boy);position(river.snow,girl);
   await fadeIn();
   score(block==='fight'?'combat':at>=624&&at<635?'terror':at>=739?'mercy':at>=536?'memory':'hills');
   lineNow=townLine();scoreGain=.77;
   if(!reviewing&&previous<n&&!(resume&&previous<0&&!resume.lakeWalk)&&townMarks.some(([t])=>t<=at&&(n===0||townLines[n-1][0]<t)))writePage(false);
   const action=await waitFor('talk');scoreGain=1;
   if(action==='home'){
    if(!reviewing)writePage(false);
    townIndex=-1;reviewing=false;set('home');return
   }
   previous=n;
   if(action===-1){
    n=max(1,n-1);
    if(townLines[n][1]==='fight')n=townLines.findIndex(l=>l[1]==='protect');
    continue
   }
   if(block==='fight'){
    fx(at===635?'spark':'seal',.23);await play(at===635?1.16:.87,p=>impact=p);
    if(at===641)await fadeOut();
    impact=0
   }else if(at===626)await fadeOut();
   n++
  }
  if(reviewing){reviewing=false;set('home');return}
  await fadeOut();townIndex=-1;return fifth.run(null,null)
 }
 const place=at=>at>=40000?sixth.place(at):at>=20000?fifth.place(at):at>=4530?townPlace(at):at===gameTime?'雷夏泽 · 公山梦猜数字':'雷夏泽 · '+last(parts,lines.indexOf(last(lines,at)))[1];
 function snapshot(){
  const state=progress();
  if(walking)Object.assign(state,{lakeWalk:walking,companion:{x:river.snow.x,y:river.snow.y,dir:river.snow.dir},trail:copyPage(river.trail||[])});
  return state
 }
 const progress=()=>sixth.active?sixth.progress():fifth.active?fifth.progress():townIndex>=0?{lakeTime:townStamp()}:game?{lakeTime:gameTime,lakeGame:copyPage(game)}:{lakeLine:index,lakeTime:lines[index][0]};
 function releaseArt(keep=[]){
  for(const name of Object.keys(art))if(!keep.includes(name))delete art[name]
 }
 async function loadArt(chapter){
  const names=[...traveler,...snow,...moving,'fieldStrike','folkPlain','localsPlain','backsPlain'];
  if(chapter===5)names.push('ringGuard','ringDance');
  const files=['extras','guard','jade',...chapterArt[chapter]];
  await Promise.all([...names.map(picture),...files.map(async name=>{
   if(art[name])return;
   const pic=new Image();pic.src='leixia/'+name+'.webp';await pic.decode();art[name]=pic
  })]);
  retainPictures(names);
  releaseArt(files)
 }
 const background=()=>townIndex>=0?townBackground():isLake()?art.bg:art.room;
 // 由前三章的 paintLitActor 统一叠加场景色。光线由脚下位置决定。
 function light(x,y){
  if(sixth.active)return sixth.light(x,y);
  if(fifth.active)return fifth.light(x,y);
  const pool=(u,v,w,h)=>ease(clamp(1-Math.hypot((x-u)/w,(y-v)/h)));
  if(townIndex<0){
   if(isLake())return [.97-.14*pool(1130,365,240,236),.91,.07];
   const sun=pool(232+.55*(y-415),526,281,242);
   return [.87+.2*sun,.89,.13+.13*sun]
  }
  switch(streetBlock()){
   case 'road':return [.96,.92,.04];
   case 'inn':case 'noise':return [.85+.2*pool(950,498,280,238),.88,.17];
   case 'gate':return [.95-.15*pool(761,548,190,250),.91,.07];
   case 'fight':return [.97-.12*pool(139,407,399,283),.91,.08];
   default:return [.96-.13*pool(1049,306,258,205),.9,.09]
  }
 }
 function drawPair(a){
  paintLitActor(a.x,a.y,()=>a===hero?sprite(a):drawXue(a))
 }
 const screenShape=new Path2D('M437 511 L441 506 502 488 509 490 512 494 616 463 617 459 623 455 666 440 673 443 674 643 668 646 664 639 628 653 626 663 618 666 615 658 516 691 515 701 506 704 503 697 448 716 448 724 439 727 Z');
 function drawScreen(){
  c.save();
  c.translate(115,560);c.scale(1,.87);c.translate(-437,-727);
  c.lineCap='round';c.lineWidth=8;c.strokeStyle='#351b1038';
  c.shadowColor='#331a0df0';c.shadowBlur=12;c.shadowOffsetX=8;c.shadowOffsetY=4;
  c.beginPath();c.moveTo(442,724);c.lineTo(511,700);c.lineTo(622,661);c.lineTo(670,643);c.stroke();
  c.shadowColor='transparent';
  c.clip(screenShape);
  c.drawImage(art.furniture,436,439,240,290,436,439,240,290);
  c.restore()
 }
 function preview(){
  if(sixth.active)return sixth.draw();
  if(fifth.active)return fifth.draw();
  if(townIndex>=0){drawTown();highlight();return}
  c.imageSmoothingQuality='high';c.drawImage(background(),0,0,W,H);
  const group=[hero,river.snow];
  if(!isLake()){
   const cough=lines[index][1]==='m'&&lines[index][3].includes('咳');
   // 师伯坐在床沿，腿上的薄被落到竹席上。
   paintLitActor(367,287,()=>{
    c.save();c.translate(367,287);shadeAt(0,0,48);c.scale(-1,1);
    c.drawImage(art.actors,cough?732:116,79,401,500,-38,-92,77,96);c.restore()
   });
   group.push(woman)
  }else if(game||walking==='child')group.push({x:518,y:365});
  group.sort((l,r)=>l.y-r.y);
  if(!isLake()){
   const inFront=a=>a.y>=screenFoot(a.x);
   group.splice(0,group.length,...group.filter(a=>!inFront(a)),drawScreen,...group.filter(inFront))
  }
  for(const a of group){
   if(a===drawScreen)drawScreen();
   else if(a===hero||a===river.snow)drawPair(a);
   else if(a===woman)paintLitActor(a.x,a.y,()=>{
    c.save();c.translate(a.x,a.y);shadeAt(0,0,35);
    c.scale(a.dir,1);c.drawImage(art.actors,190,663,288,574,-38,-143,75,148);c.restore()
   });
   else paintLitActor(a.x,a.y,drawMeng)
  }
  highlight()
 }

 function portrait(i,y){
  if(sixth.active)return sixth.portrait(i,y);
  if(fifth.active&&i===29)return fifth.portrait(y);
  if(i>=17)return townPortrait(i,y);
  if(i===16){c.drawImage(art.meng,160,0,681,786,973,y-129,250,288);return}
  c.save();c.translate(1243,y+159);c.scale(-1,1);
  const man=i<14;
  c.drawImage(art.pair,90+(i%2)*706,man?0:504,600,man?496:520,0,-252,296,252);c.restore()
 }
 function position(a,[x,y,dir]){Object.assign(a,{x,y,dir,walk:false,dist:0,alpha:1})}
 async function stageLine(previous,nextIndex,page){
  index=nextIndex;
  const [start,b,s,w]=last(stops,index);
  if(lakePaths[index]&&(previous===index-1||page?.lakeWalk)){
   if(w)position(woman,last(stops,index-1)[3]||w);
   if(!await explore(lakePaths[index],page))return false;
   if(!shade)await settle(b,s)
  }
  if(index===start&&previous===index-1&&(index===50||index===57)){
   const u=woman.x,v=woman.y;woman.dir=w[0]<u?-1:1;
   await play(1.35,p=>{
    woman.x=u+(w[0]-u)*p;
    // 先从两位客人身前绕过，到屏风右侧时转向床沿。
    const arc=42+115*clamp((woman.x-273)/410);
    woman.y=v+(w[1]-v)*p+arc*sin(PI*p)+1.6*sin(PI*12*p)
   })
  }
  hero.h=index<17?144:158;river.snow.h=index<17?134:148;
  position(hero,b);position(river.snow,s);if(w)position(woman,w);
  if(index<2||index===6||index===16)river.snow.dir=-1;
  if(index===22)woman.dir=-1;
  score(index<17?'hills':index<62?'memory':'mercy');
  await fadeIn();
  return true
 }
 function dialogue(){
  const [,id,f,text]=lines[index];
  if(id==='x')return snowLine(text,!!f);
  if(id==='c')return j(text,f===3?1:0);
  if(id==='w'||id==='m')return [(id==='m'?12:14)+f,text,id==='m'?'公山先生':'公山夫人'];
  return [6,text,id==='g'?'获得物品':'旁白']
 }
 async function start(page=null,part=null){
  fifth.reset();sixth.reset();
  game=null;townIndex=-1;impact=0;walking=null;clearMotionInput();done=null;overlay='';until=0;fightInfo=null;set('busy');
  const chapter=part>=8||page?.lakeTime>=40000?6:part>=5||page?.lakeTime>=20000?5:4;
  if(chapter===4)try{await loadArt(4)}catch(e){console.error(e);set('home');message('雷夏泽场景载入失败，请检查游戏素材');return}
  reviewing=part!==null;
  missionBook.reset();
  if(typeof playSeconds!=='undefined')playSeconds=page?.seconds||0;
  stats=page?.stats?copyPage(page.stats):{hp:100,mp:35,pack:[0,4,3,1,2],worn:[0,3,1,2],wins:2,boxes:[3,1,2],fox:true,element:0};
  scene='leixia';moonStage=15;hero=actor('boy',0,0,-1,153);
  river={snow:actor('girl',0,0,1,143)};woman=actor('wife',0,0,1,148);
  teacher=null;crowd=[];points=[];path=[];target=null;guide=null;caption='';
  shade=giant=sky=omen=lying=spirit=bloom=veilIce=0;
  practicum.trail.enter();
  if(chapter===6){index=lines.length-1;return sixth.run(page,part)}
  if(chapter===5){index=lines.length-1;return fifth.run(page,part)}
  const first=part===2?parts[5][0]:part===1?17:0,end=part===0?17:lines.length;
  if(part===3||page?.lakeGame){await missionBook.sync(tasksAt(lines.length-1));return conclude(page?.lakeGame)}
  if(part===4||page?.lakeTime>=4530){
   await missionBook.sync(tasksAt(lines.length-1));
   const saved=page?.lakeTime;
   const row=saved==null?0:townLines.findIndex(([t])=>1000+Math.round(t*10)>=saved);
   return playTown(max(0,row),saved!=null?page:null)
  }
  let n=first,previous=-1;
  if(Number.isInteger(page?.lakeLine))n=clamp(page.lakeLine,0,end-1);
  else if(Number.isFinite(page?.lakeTime))n=lines.indexOf(last(lines,page.lakeTime));
  while(n<end){
   if(!await stageLine(previous,n,previous<0?page:null))return;
   if(previous<0&&n===lines.length-1&&['leave','child'].includes(page?.lakeWalk)){
    await missionBook.sync(tasksAt(index));break
   }
   const receiving=previous===gift-1&&index===gift;
   // 交付时已经用 C 算过；平时只在剧情节点改变或读档时重建。
   if(!receiving && !await missionBook.sync(tasksAt(index)) && practicum.tasksReady){
    message('行记未能更新，请检查课堂程序。')
   }
   stats.leixiaMap=stats.leixiaRecipe=index>=gift;
   const checkpoint=previous<0?page?.lakeTime==null||page?.lakeWalk:
    index>previous&&(parts.some(([i])=>i===index)||index===gift-1||index===gift);
   if(!reviewing&&checkpoint)writePage(false);
   lineNow=dialogue();scoreGain=.77;
   if(receiving){
    if(!reviewing)practicum.tasksFinish();
    missionBook.show()
   }
   let action;
   for(;;){
    action=await waitFor('talk');
    if(action==='home'||action===-1||index!==gift-1)break;
    // 地图、药方与任务一起交付。关闭提示、编译失败或调用超时均停在原句。
    if(!practicum.tasksReady){practicum.open(11,true);continue}
    if(await missionBook.sync(tasksAt(gift),true))break;
    message('未能记下嘱托。请重新运行第 11 题，再接取地图。')
   }
   scoreGain=1;
   if(action==='home'){if(!reviewing)writePage(false);reviewing=false;set('home');return}
   previous=index;n=action===-1?max(first,index-1):index+1
  }
  if(reviewing){reviewing=false;set('home');return}
  if(!await explore(['leave','child'],page))return;
  await conclude(null,true)
 }
 async function conclude(saved,approach=false){
  const action=await playGame(saved,approach);
  if(reviewing||action==='home'){game=null;reviewing=false;set('home');return}
  await fadeOut();game=null;await playTown()
 }
 function key(k){
  if(game){
   if(gameKey(k))return true;
   if(lineNow[3]==='choice'&&['arrowleft','arrowright'].includes(k))return false;
   if(k==='arrowleft')return true
  }
  if(k==='escape')finish('home');
  else if(k==='arrowleft')finish(-1);
  else if(k==='arrowright')next();
  else if(k==='p'&&!reviewing)toggle('journal');
  else if(k==='b')toggle('bag');
  else if(k==='k'&&practicum)practicum.open(sixth.active?15:fifth.active?fifth.exercise:game?12:index>=gift-1?11:10);
  else return false;
  return true
 }
 function ending(){
  if(sixth.active)return sixth.ending();
  if(fifth.active)return fifth.ending();
  c.drawImage(art.gate,0,0,W,H);box(0,0,W,H,veil(0,0,W,0,'#001523aa','#0416268c','#00131cd9'));
  glowDust(25);
  mid('第四章　·　雷夏泽与黑山镇',640,198,28,gold,kai);
  mid('北上，寻神农鼎',640,306,59,ivory,kai);
  mid(stats.springWater?'本章完　·　获得不老之泉水':'本章完',640,407,22,ivory);
  button(383,500,240,55,'回到卷首',next,true);
  button(657,500,240,55,'重看竹屋探病',()=>start(null,1));
  button(383,580,240,49,'重看黑山镇',()=>start(null,4));
  button(657,580,240,49,'公山梦猜数字',()=>start(null,3))
 }
 const fifth=createHeishan({art,loadArt,legs,explore,position,settle,panel,townActor,drawPair,highlight,fadeOut,fadeIn,continueStory:()=>sixth.run(null,null)});
 const sixth=createTribe({art,loadArt,legs,explore,position,townActor,drawPair,highlight,fadeOut,fadeIn,fifth});
 return {releaseArt,cameraY:sixth.cameraY,get talkTop(){return sixth.active&&sixth.talkTop()},
  get exercise(){return sixth.active?15:fifth.active?fifth.exercise:11},
  get inMaple(){return fifth.active&&walking==='maple'},
  offerExercise:()=>sixth.active?sixth.offerIntel():fifth.active&&fifth.offerCombo(),
  get onRoad(){return walking==='road'||sixth.map},start,key,preview,portrait,ending,light,walkLabel,follow,directions,place,snapshot,drawDigits,duelPanel,hud:()=>sixth.active?sixth.hud():!fifth.active&&missionBook.hud(index===gift-1)}
})();
