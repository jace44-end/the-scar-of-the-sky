// 18 来时路。时间与对白随存档走，练习统计只随本浏览器走。
function createRoadLab({run,ready,finishTask,read,store,names}){
 const chapters=['','伏魔山','月河村','月河洞','雷夏泽','黑山镇','拓拔部落与芦家渡'];
 const topics=['','循环链表','链表插入','链表删除','二叉树','队列','递归','迭代','洗牌','广度优先搜索',
  '深拷贝','栈','计数','稳定排序','有序归并','哈希表','索引','树与查找','综合应用'];
 let backdropPic=null;
 const clock=s=>s<0?'未记录':floor(s/60)+'′'+String(s%60).padStart(2,'0')+'″';
 let doc=null,view=0,page=0,req=0,notice='',cut=null,sequence=[],step=0,elapsedMs=0,last=0,paused=false,oldMusic=null;
 function record(n,result){
  if(!['passed','failed','timeout','crash','compile'].includes(result.state))return;
  const rows=read('roadPractice',{}),row=rows[n]||[0,0];
  row[0]++;
  if(!row[1]&&result.state==='passed')row[1]=row[0];
  rows[n]=row;store('roadPractice',rows)
 }
 function requirements(){
  txt('这一路，你猜谁说的话最多？',215,300,26,gold);
  ['把最新一条在前的事件链原地反转。按初访顺序列出各地的次数和停留时间。',
   '给每人建索引，找出第一句、最后一句和总句数。只到达、没说话的记录跳过。',
   '每章先留一句，按权重补到最多 12 句。同权取早，按时间播放。',
   '汇总练习记录。选做：把片单剪到 90 秒内，每章至少留一句，总权重尽量高。',
   '通过后，在有对白的行记里播放到片尾。按 E 查看 road.h 和编写代码。'
  ].forEach((s,i)=>txt(s,215,351+i*43,20,i===4?mint:ivory,'left',song,500,850))
 }
 function location(ch,label){
  if(ch===4){
   if(label.startsWith('雷夏泽 · '))return /湖畔|问路|猜数字/.test(label)?'雷夏泽':'竹屋';
   if(label.startsWith('黑山镇 · '))return /山口/.test(label)?'镇北山口':/客栈/.test(label)?'黑山客栈':/北上/.test(label)?'北行山道':'黑山镇'
  }
  return ({拓拔营地:'拓拔部落',街头相逢:'黑山镇',重返黑山镇:'黑山镇',斥候来报:'黑山客栈',隋营救人:'隋营',司马尉官:'隋营',
   帐中琵琶:'玉儿帐中',挺身做证:'玉儿帐中',姊妹:'玉儿帐中',不见玉儿:'玉儿帐中',打听神鼎:'拓拔部落',
   六天之后:'客帐',神鼎下落:'大帐',玉儿留书:'大帐',同行寻人:'大帐',月儿嘱托:'大帐',草垛旁:'芦家渡'})[label]||label
 }
 function collect(){
  const saved=mode==='home'?journal.roadPage:null;
  const state=mode==='home'?saved?.stats:stats,end=mode==='home'?saved?.seconds:floor(playSeconds);
  const rows=Array.isArray(state?.dialogues)?state.dialogues:[],stops=Array.isArray(state?.roadStops)?state.roadStops:[];
  const events=[],lines=[],places=[],people=[],times=[],first=new Set(),seen=new Set();
  const index=(list,x)=>list.includes(x)?list.indexOf(x):list.push(x)-1;
  function add(ch,label,who,text,time){
   if(!Number.isInteger(ch)||!chapters[ch]||typeof label!=='string')return;
   const loc=index(places,location(ch,label)),actor=who===null?-1:index(people,who);
   // 保留到达而没有发生对话的路段。相同地点的连续记录由 C 合并。
   const weight=actor<0?0:10+(!first.has(ch)?30:0)+(!seen.has(actor)?20:0)+
     (/神农鼎|师父|药方|救|昆仑镜|玉儿|再见|祭典/.test(text)?25:0)+min(15,floor(text.length/4));
   if(actor>=0){first.add(ch);seen.add(actor)}
   lines.push(text);times.push(time);
   events.push([ch,loc,actor,-1,weight,actor<0?0:min(12,5+Math.ceil(text.length/6))])
  }
  let j=0;
  for(let i=0;i<=rows.length;i++){
   while(j<stops.length&&stops[j]?.[0]<=i){
    const [,ch,loc,time]=stops[j++];add(ch,loc,null,'',time)
   }
   const row=rows[i];
   if(Array.isArray(row)&&typeof row[2]==='string'&&typeof row[3]==='string')add(row[0],row[1],row[2],row[3],row[5])
  }
  events.forEach((event,i)=>{
   const next=i+1<events.length?times[i+1]:end;
   if(Number.isInteger(times[i])&&Number.isInteger(next)&&next>=times[i])event[3]=next-times[i]
  });
  const log=read('roadPractice',{}),tasks=names.slice(1).map((_,i)=>[+ready(i+1),...(log[i+1]||[0,0])]);
  return {events,lines,places,people,tasks,label:mode==='home'?'存档行程':'本次行程'}
 }
 function stop(cancel=true){
  if(cancel)req++;
  backdropPic=null;
  if(oldMusic!==null){score(oldMusic);oldMusic=null}
 }
 function change(n){
  stop(false);view=n;page=0;hot=[]
 }
 async function begin(){
  change(0);doc=null;cut=null;
  if(!ready(18)){notice='先在 road/road.c 完成四个必做函数，再运行程序。';return}
  if(reviewing&&mode!=='home'){notice='分段回看不记录行程。请从封面打开存档行记。';return}
  const data=collect(),{events,tasks}=data,token=++req;
  if(events.length>8192||data.places.length>256||data.people.length>128){
   notice='这份行记超过了练习容量。请换一份较早的存档。';return
  }
  notice='正在整理行记…';
  const reply=await run({op:'road',events,tasks},true);
  if(token!==req)return;
  if(!reply){notice='未能生成回放。请检查运行窗口和代码，再试一次。';return}
  doc={...data,...reply,locations:data.places,actors:data.people};
  doc.people.sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
  notice='';
  if(reply.canCut&&reply.clips.length){
   const result=await run({op:'cut',events,tasks},true);
   if(token===req)cut=result?.clips||false
  }
 }
 function start(ids){
  if(!ids?.length)return;
  sequence=ids;step=0;elapsedMs=0;paused=false;last=now;view=4;hot=[];
  oldMusic=trackName;score(mode==='home'?'hills':'mercy')
 }
 function advance(delta=1){
  step=max(0,step+delta);elapsedMs=0;last=now;
  if(step>=sequence.length){
   change(5);
   if(!reviewing||mode==='home')finishTask(18)
  }
 }
 function key(k){
  if(view!==4)return false;
  if(k===' '){paused=!paused;last=now}
  else if(k==='arrowright'||k==='enter')advance();
  else if(k==='arrowleft')advance(-1);
  else if(k==='escape')change(0);
  else return false;
  return true
 }
 function background(ch,place){
  // 回放只保留当前背景，优先复用游戏里已有的图片。
  let id,src;
  if(ch===1){
   id=({'伏魔山 · 山腰':'summitTrail','伏魔洞':'vault','伏魔洞外':'valley','江北':'valley'})[place]||'forestGlade'
  }else if(ch<=3){
   id=({'贺家客栈':'heInn','岳家药铺':'clinic','月河洞窟':'moonGrotto','地下暗河':'underpass','月河村':'plainTown'})[place]||'yuehe'
  }else{
   const name=({'雷夏泽':'bg','竹屋':'room','北行山道':'road','镇北山口':'gate','黑山镇':'town',
     '东郊枫林':'maple','隋营':'army','拓拔部落':'tribe','芦家渡':'landing'})[place]||(ch===6?'tribe':'town');
   src='leixia/'+name+'.webp'
  }
  let image=img[id];
  if(!image){
   src=src||pictureSource(id);
   if(src&&backdropPic?.getAttribute('src')!==src){
    backdropPic=new Image();backdropPic.src=src
   }
   image=backdropPic?.naturalWidth?backdropPic:img.sunsetEnsemble
  }
  if(image){
   const ratio=max(W/image.width,H/image.height),w=image.width*ratio,h=image.height*ratio;
   c.drawImage(image,(W-w)/2,(H-h)/2,w,h)
  }
  box(0,0,W,H,veil(0,0,0,H,'#04151fd4','#06192575','#020e19f5'))
 }
 function quote(text,x,y,width,size,rows){
  const chars=Array.from(text.replace(/\s+/g,' ')),per=floor(width/size);
  for(let r=0;r<rows&&r*per<chars.length;r++){
   const more=r===rows-1&&chars.length>rows*per;
   const s=chars.slice(r*per,(r+1)*per-(more?1:0)).join('')+(more?'…':'');
   txt(s,x,y+r*(size+12),size,ivory,'left',song,500,width)
  }
 }
 function playFrame(){
  const id=sequence[step],[ch,l,a,,,duration]=doc.events[id],place=doc.locations[l];
  if(!paused)elapsedMs+=min(150,now-last);
  last=now;
  if(elapsedMs>=duration*1000){advance();return}
  background(ch,place);
  txt('来时路',92,81,38,gold,'left',kai);
  txt('第 '+ch+' 章　/　'+place,94,134,22,ivory);
  txt((step+1)+'  /  '+sequence.length,1182,84,22,ivory,'right',sans);
  rim(88,314,1104,258,'#c7a46c88','#071b28dd',1,10);
  txt(doc.actors[a],137,366,30,gold,'left',kai);
  const size=doc.lines[id].length>105?21:25;
  quote(doc.lines[id],137,423,1000,size,4);
  for(let i=0;i<sequence.length;i++){
   const w=1104/sequence.length,x=88+i*w;
   box(x,594,w-5,3,'#e9e3c35c');box(x,594,(w-5)*(i<step?1:i>step?0:elapsedMs/(duration*1000)),3,gold)
  }
  button(88,624,142,48,'退出播放',()=>change(0),false,19);
  button(653,624,142,48,'上一句',step?()=>advance(-1):null,false,19);
  button(812,624,178,48,paused?'继续　空格':'暂停　空格',()=>key(' '),true,19);
  button(1007,624,185,48,step+1===sequence.length?'看片尾　↵':'下一句　↵',()=>advance(),false,19)
 }
 function overview(){
  const {clips,places,people,events}=doc;
  const total=ids=>ids.reduce((v,i)=>v+events[i][5],0);
  const count=people.reduce((v,p)=>v+p[1],0);
  mid(doc.label+'　 /　 '+places.length+' 处地点　 ·　 '+people.length+' 人　 ·　 '+count+' 句对白',640,256,21,mint);
  if(!count){
   mid('还没听到对白。',640,339,36,gold,kai);
   mid('先和人聊几句，或回到封面，在存档行记里选一份有对白的记录。',640,417,22,ivory);return
  }
  mid(people.length>1?'这一路，你猜谁说的话最多？':'还记得听到的第一句话吗？',640,337,40,ivory,kai);
  mid('选出 '+clips.length+' 句，按你听到的顺序播放。',640,397,21,ivory);
  button(cut?312:485,454,310,59,'播放片尾　'+clock(total(clips)),()=>start(clips),true,22);
  if(cut)button(652,454,310,59,'90 秒剪辑　'+clock(total(cut)),()=>start(cut),false,22);
  if(cut===false)mid('剪辑未能生成，完整片单仍可播放。',640,542,17,mint)
 }
 function pager(n){
  if(n<2)return;
  button(737,510,108,41,'上一页',page?()=>page--:null,false,17);
  mid((page+1)+' / '+n,900,531,17,mint,sans);
  button(955,510,108,41,'下一页',page+1<n?()=>page++:null,false,17)
 }
 function route(){
  if(!doc.places.length){mid('这份行记还没有地点记录。',640,370,25);return}
  for(const [i,label] of ['初访顺序','地点','到访','停留'].entries())txt(label,[221,390,759,934][i],243,19,mint);
  doc.places.slice(page*5,page*5+5).forEach(([l,n,time],i)=>{
   const y=291+i*45;
   if(i)line(236,y-35,236,y-10,'#bda47277');
   diamond(236,y,9,gold);txt(String(i+1+page*5).padStart(2,'0'),263,y,19,gold);
   txt(doc.locations[l],390,y,22,ivory);txt(n+' 次',759,y,20);txt(clock(time),934,y,20)
  });
  pager(Math.ceil(doc.places.length/5))
 }
 function people(){
  const row=doc.people[page];
  if(!row){mid('这份行记还没有对白。',640,370,25);return}
  const [who,count,first,end]=row;
  txt(doc.actors[who],219,259,31,gold,'left',kai);
  txt('共 '+count+' 句',1052,259,22,mint,'right');
  for(const [i,id] of [first,end].entries()){
   const y=320+i*102;
   txt(i?'最后一句':'第一句',220,y,20,mint);
   quote(doc.lines[id],353,y,715,19,3)
  }
  txt('按发言次数排列',220,530,17,mint);pager(doc.people.length)
 }
 function study(){
  const [passed,runs,once,most]=doc.study;
  txt('当前测试通过　'+passed+' / 18',216,253,25,gold);
  txt('手动运行　'+(runs?runs+' 次，首次就通过 '+once+' 题':'未记录'),1064,253,18,mint,'right');
  topics.slice(1).forEach((topic,i)=>{
   const x=216+i%3*297,y=309+floor(i/3)*36,ok=doc.tasks[i][0];
   txt(String(i+1).padStart(2,'0')+'　'+topic,x,y,19,ok?ivory:'#859ba2');
   if(ok)txt('✓',x+227,y,18,mint)
  });
  txt(most?'运行最多　'+names[most]+'　·　'+doc.tasks[most-1][1]+' 次':'启动自检不计次数。旧版没有记录的运行次数不作推算。',216,536,18,mint)
 }
 function finale(){
  background(1,'伏魔山 · 林径');
  const [who,count]=doc.people[0],tied=doc.people.filter(r=>r[1]===count);
  mid('来 时 路',640,161,55,gold,kai);
  mid(doc.people.length===1?doc.actors[who]+'说了 '+count+' 句。':
      tied.length===1?doc.actors[who]+'说了 '+count+' 句，排第一。':
      doc.actors[who]+'等 '+tied.length+' 人并列第一，每人 '+count+' 句。',640,290,31,ivory);
  mid('刚才这段回放，是你的代码剪出来的。',640,369,24,ivory);
  mid('第 18 题　·　来时路　　已完成',640,441,19,mint);
  button(294,524,211,54,'再看一次',()=>start(sequence),false,21);
  button(534,524,211,54,'练习总结',()=>change(3),true,21);
  button(774,524,211,54,journal.returnHere?'返回行记':'返回游戏',closeSheet,false,21)
 }
 function draw(back,edit){
  if(view===4){playFrame();return}
  if(view===5){finale();return}
  background(1,'伏魔山 · 林径');
  rim(130,59,1020,602,'#c6ad78','#071d2ae8',1.5,13);
  txt('来时路',198,126,39,gold,'left',kai);
  button(967,97,116,46,'返回',closeSheet,false,19);
  ['片尾回放','走过的地方','遇见的人','练习总结'].forEach((s,i)=>button(199+i*225,163,209,47,s,doc?()=>change(i):null,i===view,20));
  if(notice)mid(notice,640,357,23,ivory);
  else if(doc)[overview,route,people,study][view]();
  line(199,570,1081,570,'#aa946366');
  txt('练习 18　/　综合应用',203,608,19,mint);
  button(657,585,190,47,'任务要求',back,false,19);
  button(864,585,216,47,'编写代码　E',edit,true,19)
 }
 return {record,requirements,begin,draw,key,stop}
}
