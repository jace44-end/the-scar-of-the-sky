// 第六章。每句以录屏秒数为锚，行记不依赖台词的数组下标。
// 同一张图中的走位由前一句触发。读档与倒看直接恢复到动作完成后的站位。
function createTribe({art,loadArt,legs,explore,position,townActor,drawPair,highlight,fadeOut,fadeIn,fifth}){
 const C='陈靖仇',X='于小雪',L='张烈',Y='拓拔玉儿',M='拓拔月儿';
 const lines=[
  [183,L,'月儿她在吗？'],
  [187,'石城','月儿夫人她人在里面，玉儿姑娘她也在。'],
  [189,L,'对了，玉儿她伤得如何？'],
  [191,'石城','她这次幸好伤得不重，没什么大碍，休息几天后就可以痊愈了。'],
  [192,L,'没有事就好——我进去看看她们吧。'],
  [199,L,'陈小兄弟、小雪姑娘，愚兄向你们介绍一下。'],
  [204,L,'这一位就是内人拓拔月儿，她与她的妹妹拓拔玉儿姊妹两人，是塞北出了名的美女姊妹。'],
  [208,M,'月儿衷心感谢两位恩人，救了舍妹之命……'],
  [210,C,'啊，这没有什么啦——'],
  [211,L,'里面是玉儿在弹琵琶吗？'],
  [212,M,'嗯，相公——'],
  [213,L,'好，那我们进去看看她吧！'],
  [218,L,'嗨，玉儿——'],
  [220,Y,'啊，姊夫！您回来了……'],
  [222,Y,'咦……姊夫！您怎么还和这几个隋人在一起啊？'],
  [223,L,'还在隋人、隋人的——'],
  [225,L,'这两位可是你的恩人，也是姊夫与大家的朋友。'],
  [229,L,'玉儿啊……并不是只要是隋人都是坏人——'],
  [232,L,'姊夫的杀父仇人虽也是汉人，但姊夫在中原不也照样结识了许多不错的隋人（汉人）知己？'],
  [239,Y,'哼——算了！不管姊夫怎么说，全天底下的隋人都是我拓拔玉儿死敌，永永远远都不会改变！'],
  [242,L,'还有，玉儿……你可知道，你今天差点闯出大祸来？'],
  [243,Y,'我…………闯什么祸？'],
  [248,L,'姊夫带你们一族千里跋涉，好不容易在这一带找到水草丰美之地，正打算定下来——'],
  [250,L,'你今日竟在黑山镇随便和那些隋军冲突……这不是想要让全族行踪都暴露给人家知道？'],
  [254,L,'下次你再这样一心只有「复仇」「复仇」，不顾我们大局，姊夫就——'],
  [255,Y,'等一下……姊夫！'],
  [257,Y,'今天这次我真的不是为了复仇，所以才和隋人乱起冲突的！'],
  [259,Y,'这次人家是看见他们欺负那些可怜的小孩和母亲，所以才忍不住——'],
  [260,L,'住口——！'],
  [262,L,'以前同样的事，你给我犯了多少次！还想强辩什么？'],
  [264,Y,'这次是真的啦——！'],
  [269,C,'张大哥、张大哥——这一点，我可以帮她做证！'],
  [272,C,'她今天是真的是为了阻止士兵杀死那些可怜的母亲，所以才当场勇敢挺身而出——'],
  [274,L,'哦……原来她说的是真的呀？'],
  [278,C,'拓拔姑娘真的很有正义感，我还在犹豫不决，她却已勇敢出面了……所以请您别责备她。'],
  [280,L,'好吧，这一次看在陈小兄弟为你挺身做证份上，姊夫就不责备你了——'],
  [282,Y,'姊夫，我不服气～～～'],
  [285,Y,'为、为什么我说的话，竟还比不过这个可恶的隋人他讲的？'],
  [288,M,'好了好了，玉儿——姊夫都给你下台阶了，你就别再多说啊！'],
  [297,M,'来，玉儿——两位恩人朋友救了你，你都还没跟人家致谢呢！'],
  [300,Y,'哼哼，我终于明白了——'],
  [302,Y,'你们都胳臂向外弯，大家一起在欺负我……'],
  [303,Y,'讨厌，我不想理你们！'],
  [304,M,'玉儿，玉儿，你别这样子——'],
  [309,L,'过一会她气消了自然就没事——我们先出去吧。'],
  [314,C,'拓拔姑娘——'],
  [315,X,'拓拔姊姊——'],
  [319,M,'玉儿——姊姊知道你是好孩子，你就不要再闹脾气了嘛！'],
  [330,L,'对了，陈小兄弟，关于你要找的神鼎下落，目前岭上似乎也没人知晓。'],
  [332,C,'之前师伯母曾告诉我说，它可能是被朝廷一位宇文太师夺走了。'],
  [334,L,'宇文太师——是朝廷的宇文太师吗？'],
  [335,C,'张大哥知道宇文太师？'],
  [340,L,'宇文太师就愚兄所知，乃当今朝廷护国国师，身上配有一把黄金剑，一人之力就足以当场击败万千敌人——'],
  [344,C,'如果鼎落在这样的人手中，看来我们要找回那个神鼎，似乎很困难了。'],
  [346,L,'你们先别急着找鼎，让愚兄派遣几名得力部下去替陈小兄弟四处打听。'],
  [352,L,'贺兰明！你去通知赫连勃，吩咐他把最好的斥候全叫到我营帐去。'],
  [359,L,'你就和小雪姑娘，先住在我们营寨住一阵子吧！'],
  [365,X,'早安，陈哥哥。'],
  [368,C,'早啊，小雪！不知道张大哥神农鼎的下落打听如何了，我们去问问他。'],
  [392,M,'陈公子，您有看到玉儿吗？'],
  [394,C,'月儿夫人，我没见到她耶！'],
  [402,C,'张大哥！'],
  [403,L,'喔，陈小兄弟，你来得正好！'],
  [406,L,'昨晚，有两名我的部下已经回来，通知我说有神农鼎新的下落了！'],
  [412,L,'根据调查——那只神鼎，确实之前是落在宇文太师手中，而且他一直把神鼎藏在北方涿郡的一座碉堡里。',9],
  [413,C,'藏在北方？为什么没有运回京城——'],
  [414,L,'不太清楚——'],
  [417,L,'总之，宇文太师私下把神农鼎据为己有，而且听说此事连皇帝也不晓得。',2],
  [421,L,'但奇怪的是，最近不晓得为什么，宇文太师私藏神鼎之事，竟被皇帝给知道了！',5],
  [422,C,'哈哈，想必那皇帝一定暴跳如雷吧？'],
  [424,L,'是啊～～～他非常震怒，立刻派遣内廷太监前往涿郡，命令宇文太师马上将神鼎交出来！',8],
  [428,L,'宇文太师被叫回东都（洛阳），接受皇帝训斥，而神鼎则由太监押送南运——那运鼎部队的路线，已被我部下探到了。',4],
  [433,L,'他们由涿郡出发，以船舶沿永济渠（大运河）南行，看来应该是打算要将神鼎运往——',6],
  [434,M,'相公——不、不好了！'],
  [436,L,'月儿……怎么啦？'],
  [437,M,'玉儿、玉儿她私自偷偷跑了——说什么她要去找神鼎！'],
  [439,L,'这什么时候的事？'],
  [440,M,'好、好像是昨天晚上……'],
  [443,M,'她留了一封书信，说要去找回我们拓拔一族最珍贵之神鼎，请我们放心。'],
  [445,M,'她还说，反正晓得相公您一定会阻止，所以决定不告而别……这下该怎么办呢？'],
  [447,L,'可恶！这个只会惹麻烦的丫头，她又哪知道神鼎在哪？'],
  [451,L,'我明白了——一定是昨晚你们回来告诉我运鼎路线时，被她在营外偷听见了！'],
  [455,L,'月儿，你别着急——我亲自去把她找回！'],
  [456,C,'张大哥，我也跟你一起去！'],
  [458,C,'都是因为您替我们探查神鼎下落，所以才发生这样的事——这事我们也有责任！'],
  [460,L,'陈小兄弟，此事是我家那个麻烦丫头自己的问题，请千万别自责！'],
  [461,C,'张大哥、请务必让我同行——'],
  [463,C,'我希望能和您一起去找到拓拔姑娘，而且我们也可以去找到神鼎，把它带回来。'],
  [467,L,'好吧，陈小兄弟……就依你的意思。我们一同去将她找到！'],
  [469,L,'元长老、赫连勃，我不在的期间，部落之事就拜托你们。'],
  [470,'长老元敬','是的，三爷请放心！'],
  [472,L,'我一定会将玉儿她平安找回来的，你放心交给我。'],
  [474,M,'请相公您也务必自己多保重——'],
  [476,L,'好，陈小兄弟！时间紧迫，我们就立刻出发吧！'],
  [480,M,'玉儿啊……求求你千万别又闯出什么祸端，让姊姊担心了。'],
  [658,C,'请问……我们想要过河，是否可在这儿上船？'],
  [659,'士兵','快走～～快走开～～'],
  [661,'士兵','这里所有的船只都已经被韩公公包下来，要运送给皇上的美女！'],
  [665,C,'张大哥，这些官军真是过分！所有过河的船，全都被他们给占了！'],
  [670,C,'张大哥，这河很宽，看起来没有船，似乎根本没法子过去。'],
  [671,X,'张大哥、张大哥，我猜……'],
  [673,L,'喔……小雪姑娘难得发表意见，快说出来让大家听听。'],
  [674,X,'别这样啦……我……只是在猜……'],
  [677,X,'我是在猜……拓拔姊姊会不会是被官军抓走了，准备献给皇帝当什么……后宫美女？'],
  [682,C,'哗，小雪！你的看法相当不错呢，我们都没想到这一点。'],
  [686,L,'小雪姑娘看法有道理——确有这可能。'],
  [688,L,'不过，以那丫头个性来看……更可能是路上听到皇帝正在搜罗美女，就想到借此机会来将计就计——'],
  [689,C,'将计就计……？'],
  [691,L,'是啊……假装被捉，然后混入敌营内探听神鼎下落——'],
  [693,X,'这不是很危险吗？'],
  [696,L,'她这丫头功夫相当不弱，又对自己的美貌与机智都十分自信——采用这种冒险方式之可能应相当高！'],
  [698,C,'张大哥、如真这样，那拓拔姑娘处境可说更加危险了——'],
  [701,L,'当然，只要她一被发现，马上小命休矣……这娃儿做事永远这样瞻前不顾后！'],
  [705,C,'张大哥……说不定她现在就在这艘船里，我们想个办法进入船中找找看吧！']
 ];
 // 队伍站位均为脚底世界坐标，依次是靖仇、小雪、张烈、月儿。
 const marks=[
  [183,'camp','拓拔营地',[545,351,-1],[633,355,-1],[474,405,-1]],
  [199,'moon','月儿帐中',[680,401,-1],[777,456,-1],[452,417,1],[554,394,1]],
  [218,'jade','帐中琵琶',[317,424,1],[217,459,1],[567,461,1]],
  [269,'jade','挺身做证',[467,328,1],[217,459,1],[567,461,-1]],
  [280,'jade','挺身做证',[467,328,1],[217,459,1],[567,461,1]],
  [288,'jade','姊妹',[467,328,1],[217,459,1],[567,461,1],[671,394,1]],
  [314,'jade','姊妹',[925,492,-1],[796,526,-2],null,[680,391,1]],
  [319,'jade','姊妹',[678,246,2],[806,267,2],null,[680,391,1]],
  [330,'camp','打听神鼎',[502,382,1],[660,379,-1],[579,493,-2]],
  [365,'guest','六天之后',[671,390,-1],[543,458,1]],
  [392,'jade','不见玉儿',[777,384,-1],[674,470,-2],null,[578,397,1]],
  [402,'council','神鼎下落',[807,448,-2],[690,392,-2],[841,252,-1]],
  [434,'council','玉儿留书',[807,448,-1],[690,392,-1],[841,252,-1],[571,490,1]],
  [456,'council','同行寻人',[807,448,-2],[690,392,-2],[841,252,-1],[571,490,1]],
  [469,'council','同行寻人',[807,448,-2],[690,392,-2],[982,352,-1],[571,490,1]],
  [480,'council','月儿嘱托',[453,613,2],[569,648,2],[820,641,2],[571,490,1]],
  [658,'dock','芦家渡',[579,868,1],[474,880,1],[519,761,1]],
  [665,'dock','草垛旁',[954,475,1],[1106,459,-1],[1028,563,-2]]
 ];
 const stamp=n=>40000+10*n;
 const rowAt=n=>marks.filter(m=>m[0]<=n).at(-1);
 const place=n=>'第六章 · '+rowAt((n-40000)/10)[2];
 const floorCamp=(x,y)=>x>278&&x<1098&&y>295&&y<587&&
  (x<830||y>441)&&(x>353||y<396)&&(x>430||y>346)||
  x>745&&x<916&&y>248&&y<=296||x>414&&x<760&&y>=587&&y<665;
 const lanesDock=[[252,537,426,687,65],[426,687,591,858,103],[335,698,798,654,94],
  [795,655,985,541,60],[324,788,574,823,73]];
 // 走位点与台词分开，同一句从剧情回看、行记和正常行走进入时有相同落点。
 Object.assign(legs,{
  stoneCamp:['拓拔营地',floorCamp,['石城',377,313,54,135,112],[626,603,-2],[564,640,-2]],
  innerTent:['月儿帐中',(x,y)=>x>328&&x<902&&y>375&&y<566||x>620&&x<753&&y>307&&y<=375,
   ['里帐',701,289,93,176,78]],
  visitMoon:['拓拔营地',floorCamp,['月儿的营帐',385,275,94,148,88],[656,528,-1],[738,555,-1]],
  findLie:['拓拔营地',floorCamp,['议事大帐',837,249,122,142,69],[450,334,1],[370,383,1]],
  boardShip:['芦家渡',(x,y)=>lane(lanesDock,x,y)&&y<903&&x<867&&x>175&&y>487,
   ['守船士兵',647,929,64,144,100],[361,621,2],[309,579,2]]
 });
 const roadAt={183:'stoneCamp',218:'innerTent',392:'visitMoon',402:'findLie',658:'boardShip'};
 const parts=[183,365,658];
 let active=false,time=183,back='camp',step='',inRush=false,fadeText=-1,dispatch=false;
 const moon={},lie=fifth.lie;
 const cameraY=()=>active&&back==='dock'?clamp(hero.y-388,0,W-H):0;
 function reset(){practicum.intel.reset();currentReport=null;active=false;step='';inRush=false;fadeText=-1}
 const light=(x,y)=>back==='camp'||back==='dock'||back==='map'?[.995,.93,.083]:
  [back==='guest'?1:.92+.06*clamp((y-270)/220),.92,.17];
 // 图集上排是橙衣月儿，下排是红衣玉儿和元长老。场景和对白共用玉儿当前的姿势。
 const yueer={stand:[144,3,185,496],run:[570,7,312,490],face:[1106,13,353,470]};
 const yuer={pipa:[115,550,316,453],arms:[634,541,315,465]};
 const elder=[1186,515,185,506];
 const yuerPose=()=>time<222?yuer.pipa:yuer.arms;
 function kin(frame,x,y,h,flip=false,shadow=.235){
  const [sx,sy,w,b]=frame,u=w*h/b;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  if(shadow)shadeAt(0,0,h*shadow);
  c.drawImage(art.kinsfolk,sx,sy,w,b,-u/2,-h,u,h);c.restore()
 }
 function portrait(i,y){
  if(i===29)return fifth.portrait(y);
  if(i===30){kin(yueer.face,1104,y+159,y<100?196:264,true,0);return}
  if(i===31){
   c.save();c.translate(1230,y+158);c.scale(-1,1);
   c.drawImage(art.kinsfolk,1192,516,181,192,0,-209,197,209);c.restore();return
  }
  if(i===17){
   // 取到腰带上沿，保留红袖、金臂钏和拨弦或抱臂的手势。
   const [sx,sy,w]=yuerPose(),crop=282,h=min(304,y+154),width=w*h/crop;
   c.drawImage(art.kinsfolk,sx,sy,w,crop,1101-width/2,y+159-h,width,h);
   return
  }
  townActor(i,1110,y+158,202,i!==18,true)
 }
 function bg(){
  if(back==='camp'){c.drawImage(art.tribe,0,0,W,H);return}
  if(back==='dock'){c.drawImage(art.landing,0,0,W,W);return}
  const sheet=['jade','guest'].includes(back)?art.quarters:art.council;
  const half=floor(sheet.height/2);
  c.drawImage(sheet,0,['guest','moon'].includes(back)?half+2:1,sheet.width,half-4,0,0,W,H)
 }
 function draw(){
  if(fadeText>=0){
   box(0,0,W,H,'#0a0c12');c.save();c.globalAlpha=fadeText;
   if(dispatch){
    mid('张烈派出他的突厥部下，去为陈靖仇',640,333,30,ivory,kai);
    mid('打听神农鼎下落——',640,384,30,ivory,kai)
   }else mid('六天之后……',640,356,44,ivory,kai);
   c.restore();return
  }
  if(back==='map')return mapView();
  c.save();c.imageSmoothingQuality='high';
  c.translate(0,-cameraY());bg();
  const group=[],add=(x,y,draw)=>group.push({x,y,draw:()=>paintLitActor(x,y,draw)});
  const npc=(i,x,y,h,f=false)=>add(x,y,()=>townActor(i,x,y,h,f));
  for(const a of [hero,river.snow])group.push({x:a.x,y:a.y,draw:()=>drawPair(a)});
  if(lie.visible)group.push({x:lie.x,y:lie.y,draw:()=>fifth.drawLie(lie,152)});
  if(moon.visible)add(moon.x,moon.y,()=>{
   const lift=moon.walk?3*abs(sin(moon.dist/14)):0;
   kin(inRush?yueer.run:yueer.stand,moon.x,moon.y-lift,139,moon.dir<0);
   if(back==='council'&&!inRush){
    c.save();c.translate(moon.x+11,moon.y-68);c.rotate(-.18);
    c.fillStyle='#f8e5b7';c.strokeStyle='#996841';c.lineWidth=1;
    c.fillRect(-2,-7,17,11);c.strokeRect(-2,-7,17,11);
    c.beginPath();c.moveTo(-2,-7);c.lineTo(6,0);c.lineTo(15,-7);c.stroke();c.restore()
   }
  });
  if(back==='camp'){
   npc(25,377,313,136);npc(24,589,304,130,true);
   npc(22,1084,321,89,true);npc(20,1146,325,132,true);
   if(time===352)npc(24,726,466,133,true)
  }
  if(back==='jade'&&time<365){
   add(805,418,()=>kin(yuerPose(),805,418,120,time>=303,.44))
  }
  if(back==='council'){
   npc(24,532,376,137);npc(25,360,450,136);
   add(437,341,()=>kin(elder,437,341,143));
   // 桌沿在张烈身前。沿着地图桌的透视边缘覆盖下半身。
   group.push({y:326,draw:()=>{
    c.save();c.beginPath();c.moveTo(730,279);c.lineTo(809,218);c.lineTo(991,245);
    c.lineTo(969,348);c.lineTo(728,333);c.closePath();c.clip();bg();c.restore()
   }})
  }
  if(back==='dock'){
   npc(18,647,929,139);npc(18,811,1019,140);npc(18,749,1048,132);
   npc(22,764,430,84);
   group.push({y:522,draw:()=>{
    c.save();c.beginPath();c.rect(708,404,109,98);c.clip();bg();c.restore()
   }})
  }
  // 让同行者与场上的守卫、营地居民一起按落脚点排序。
  group.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
  if(mode==='walk'&&path.length&&!target){
   const p=path[0];halo(p.x,p.y,21,'#ffe697ac');diamond(p.x,p.y,6)
  }
  highlight();c.restore();
 }
 // 带编号的六句是张烈的密报。保留中间的问答，按 C 返回的收报次序取原文。
 const dispatchLines=lines.filter(row=>row[3]!==undefined);
 const byNumber=new Map(dispatchLines.map(row=>[row[3],row]));
 let currentReport=null;
 async function dispatchLine(row){
  currentReport=null;
  if(row[3]===undefined)return row;
  const ids=await practicum.intel.reports();
  if(!ids)return row;
  const index=dispatchLines.indexOf(row),record=byNumber.get(ids[index]);
  if(!record||record[0]!==row[0])return row;
  currentReport=String(ids[index]).padStart(2,'0');
  if(!reviewing)practicum.intel.complete();
  return record
 }
 function hud(){
  if(time===406||currentReport){
   if(stats.leixiaRecipe)button(242,26,146,44,'查看药方',()=>practicum.open(17),false,19);
   const label=currentReport?'密报 '+currentReport+'　·　查阅 K':'斥候密报  K';
   button(28,26,202,44,label,()=>practicum.open(15),false,19)
  }
 }
 function dialogue([at,who,msg]){
  if(who===C)return j(msg,[269,332,413,456,670,689,698].includes(at)?1:0);
  if(who===X)return snowLine(msg,at>=671);
  return [{[L]:29,[Y]:17,[M]:30,'石城':25,'士兵':18,'长老元敬':31}[who],msg,who]
 }
 const south=[[278,199],[303,223],[340,236],[394,238],[429,252],[453,290],[486,305],
  [539,307],[576,317],[605,339],[689,358],[744,369],[766,389],[769,422],[754,447],[733,473],[730,503],[699,519]];
 legs.south=['南行水道',lanes(south.slice(1).map(([x,y],k)=>[...south[k],x,y,k===7?19:29])),
  ['芦家渡',699,519,115,68,36],[317,229,1],[290,210,1]];
 function mapView(){
  c.drawImage(art.canal,0,0,W,H);
  for(const [name,x,y] of [['黑山镇',260,102],['芦家渡',636,564]]){
   rim(x-55,y-20,110,40,gold,'#2a1c11dc',1,5);mid(name,x,y,23,ivory,kai)
  }
  drawPair(hero);highlight()
 }
 const party=()=>[hero,river.snow,lie,moon];
 function setMark(mark){
  back=mark[1];
  for(const [k,a] of party().entries()){
   const p=mark[k+3];a.visible=!!p;
   if(p)position(a,p)
  }
 }
 // 同一镜头内移动，距离决定换帧，脚步结束才换朝向。
 async function go(list,sec){
  const actors=list.map(([a,x,y])=>[a,a.x,a.y,x-a.x,y-a.y,a.dist||0]);
  await play(sec,p=>{
   for(const [a,x,y,dx,dy,d] of actors){
    a.walk=true;a.x=x+p*dx;a.y=y+p*dy;a.dist=d+p*Math.hypot(dx,dy);
    a.dir=abs(dx)>abs(dy)?Math.sign(dx):dy>0?2:-2
   }
  });
  for(const [a] of actors)a.walk=false
 }
 async function action(at){
  const s=river.snow;
  if(at===269)await move(hero,467,328,.53);
  if(at===288||at===434){
   const urgent=at===434;
   moon.visible=true;position(moon,urgent?[344,695,1]:[136,343,1]);inRush=urgent;
   if(urgent)fx('paper',.18);
   await move(moon,urgent?571:671,urgent?490:394,urgent ? .78 : 1.48);
   inRush=false
  }
  if(at===314){
   await move(lie,176,605,1);lie.visible=false;
   await go([[hero,592,509],[s,434,518]],.79);
   await go([[hero,925,492],[s,796,526]],1.13)
  }
  if(at===319){
   await go([[hero,915,260],[s,918,403]],.74);
   await go([[hero,678,246],[s,806,267]],.73)
  }
  if(at===469){
   await move(lie,1002,249,.59);await move(lie,982,352,.38)
  }
  if(at===480)await go([[hero,453,613],[s,569,648],[lie,820,641]],1.25);
  if(at===665){
   // 三人先沿岸绕开船楼和草垛，再站定商量。镜头始终跟着靖仇。
   await go([[hero,773,647],[s,675,692],[lie,729,584]],1.03);
   await go([[hero,927,554],[s,1021,600],[lie,915,625]],1.08);
   await go([[hero,954,475],[s,1106,459],[lie,1028,563]],.62)
  }
 }
 const withLie=()=>step==='stoneCamp'||step==='boardShip';
 async function travel(id,saved){
  step=id;back={stoneCamp:'camp',innerTent:'moon',visitMoon:'camp',findLie:'camp',south:'map',boardShip:'dock'}[id];
  moon.visible=id==='innerTent';lie.visible=withLie()||moon.visible;
  if(moon.visible)setMark(rowAt(199));
  if(withLie()){
   const a=saved?.lie,ok=legs[id][1];
   const valid=a&&ok(a.x,a.y)&&[1,-1,2,-2].includes(a.dir);
   position(lie,valid?[a.x,a.y,a.dir]:id==='stoneCamp'?[490,646,-2]:[265,534,2]);
   fifth.restoreTrail(valid&&Array.isArray(a.trail)?a.trail.filter(p=>p&&ok(p.x,p.y)).slice(-40):[])
  }
  if(!await explore([id],saved))return false;
  if(withLie()){
   const [, , ,b,s,l]=rowAt(time);
   await go([[hero,b[0],b[1]],[river.snow,s[0],s[1]],[lie,l[0],l[1]]],.48)
  }else await fadeOut();
  step='';return true
 }
 function progress(){
  const state={lakeTime:stamp(time)};
  if(withLie())state.lie=fifth.trailState();
  return state
 }
 async function stage(at,forward,first,saved){
  const mark=rowAt(at),id=roadAt[at],walking=id&&(forward||first&&(!saved||saved.lakeWalk));
  const change=mark[1]!==back;
  if(!first&&change&&!(walking&&id==='innerTent'))await fadeOut();
  if((forward||first&&!saved)&&at===365){
   // 六天后的清晨。字卡只在时间真正跨越时出现。
   score('');shade=0;fadeText=0;
   if(forward){
    dispatch=true;
    await play(2.55,p=>fadeText=min(1,p*9,(1-p)*9))
   }
   dispatch=false;
   await play(1.54,p=>fadeText=min(1,p*6,(1-p)*6));
   fadeText=-1;shade=1
  }
  time=at;
  score(at>=208&&at<222?'lute':at<218?'hills':at<330?'memory':at>=434&&at<480?'terror':at===480?'mercy':'hills');
  if(walking){
   if(at===658&&saved?.lakeWalk!=='boardShip'&&!await travel('south',saved))return false;
   if(!await travel(id,saved))return false
  }else if(forward&&!change)await action(at);
  setMark(mark);hero.h=139;river.snow.h=132;
  titles.leixia=mark[2];
  await fadeIn();
  return true
 }
 async function run(page,part){
  shade=1;
  try{await loadArt(6)}catch(e){
   console.error(e);shade=0;reviewing=false;set('home');message('第六章素材载入失败，请检查游戏目录');return
  }
  active=true;stats.leixiaMap=stats.leixiaRecipe=true;
  const start=page?.lakeTime??stamp(parts[part-8]??183);
  let n=lines.findIndex(([s])=>stamp(s)>=start),prev=-1;
  if(n<0)n=lines.length-1;
  while(n<lines.length){
   const row=lines[n],at=row[0],first=prev<0,forward=!first&&n===prev+1;
   if(!await stage(at,forward,first,first?page:null))return;
   lineNow=dialogue(await dispatchLine(row));
   if(!reviewing&&forward&&[199,218,330,365,392,402,406,434,480,658,665].includes(at))writePage(false);
   scoreGain=.77;
   const reply=await waitFor('talk');scoreGain=1;
   if(reply==='home'){
    if(!reviewing)writePage(false);
    reviewing=false;score('');set('home');return
   }
   prev=n;n=reply===-1?max(0,n-1):n+1
  }
  if(reviewing){reviewing=false;score('');set('home');return}
  writePage(false);set('end')
 }
 function ending(){
  c.drawImage(art.landing,0,H-W,W,W);
  box(0,0,W,H,veil(0,0,W,0,'#09111ccc','#09111c86','#09111cd9'));
  glowDust(19);mid('第六章　·　拓拔部落与芦家渡',640,203,28,gold,kai);
  mid('玉儿何在',640,307,56,ivory,kai);mid('本章完',640,398,23,ivory);
  button(253,503,240,55,'回到卷首',next);
  button(520,503,240,55,'来时路  ·  18',practicum.openRoad,true);
  button(787,503,240,55,'分段回看',()=>toggle('chapters'))
 }
 return {get active(){return active},reset,run,progress,place,cameraY,light,portrait,ending,
  hud,offerIntel:()=>time===406&&practicum.intel.offer(),
  follow(dt){if(withLie())fifth.followTrail(dt)},get map(){return step==='south'},
  draw,talkTop:()=>time===480||time>=658&&time<665
 }
}
