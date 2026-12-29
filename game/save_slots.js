// 月河行记。手动档固定五个位置，自动记录单独轮换。旧版行记只读。
function createSaveSlots(){
 const memo=createDialogueMemo(openMemoTask);
 function openMemoTask(){
  waiting='memo';memo.pause();practicum.open(16)
 }
 const prefix='tzh.journal.v2.',count=5,autoKey=prefix+'auto';
 const key=i=>prefix+'slot.'+i,slots=Array(count).fill(null);
 const locations=['forest','hill','pass','cave','foot','map','well','town','falls','wood','tunnels','altar','deep','stream','light','returning','planks','journey','leixia'];
 const first=['forest','hill','pass','cave','pass','foot','map','well'];
 const valid=p=>p&&locations.includes(p.scene)&&Number.isInteger(p.stage)&&p.stage>=-8&&(p.stage===15
   ?p.scene==='leixia'&&Number.isFinite(p.lakeTime)&&((p.lakeTime>=0&&p.lakeTime<450.5)||
     (Number.isInteger(p.lakeTime)&&(p.lakeTime>=4530&&p.lakeTime<=9210||p.lakeTime>=20150&&p.lakeTime<=30470||p.lakeTime>=41830&&p.lakeTime<=47050)))
   :p.stage<=14&&p.scene!=='leixia')&&
  (p.stage>=0||first[-1-p.stage]===p.scene)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&
  Number.isFinite(p.at)&&Number.isInteger(p.dir)&&Number.isInteger(p.stats?.hp)&&Number.isInteger(p.stats.mp)&&
  ['boxes','pack','worn'].every(k=>Array.isArray(p.stats[k]))&&p.stats.pack.every(id=>Number.isInteger(id)&&id>=0&&id<5);
 let legacy=[],automatic=[],tab=0,index=0,confirm='',note='',issue=false,waiting=false,current=null,saving=false;
 const broken=new Set(),images=new Map();
 function read(key){
  try{return JSON.parse(localStorage.getItem(key)||'null')}
  catch{broken.add(key);return null}
 }
 function refresh(){
  broken.clear();
  for(let i=0;i<count;i++){
   const p=read(key(i));slots[i]=valid(p)?p:null;
   if(p&&!slots[i])broken.add(key(i))
  }
  const old=read('tzh.moon.trilogy.v1')||{};
  legacy=[...(Array.isArray(old.pages)?old.pages:[]),...(Array.isArray(old.future)?old.future:[])]
   .filter(valid).sort((a,b)=>b.at-a.at);
  const a=read(autoKey);
  if(diskOK)automatic=Array.isArray(a)?a.filter(valid).slice(0,20):[]
 }
 refresh();
 function latest(){return [...slots,...automatic,...legacy].filter(Boolean).sort((a,b)=>b.at-a.at)[0]}
 function firstChapter(p){
  const has=id=>points.some(a=>a.id===id);
  const n=scene==='pass'&&veilIce?4:first.indexOf(scene);
  p.stage=-1-n;p.met=!has('fight');
  if(scene==='cave')p.mirror=has('lift');
  if(n===4)p.farewell=has('leave');
  if(scene==='map'){
   const s=practicum.trail.state;
   p.trail=true;
   if(s)p.steps=copyPage([...s.q.points,...s.steps].slice(-64))
  }
 }
 function thumbnail(){
  try{
   // 仅绘制场景，不把按钮、弹窗或练习提示拍进缩略图。
   c.save();
   try{if(scene==='tunnels')grotto.paintScene(field);else field()}finally{c.restore()}
   const small=document.createElement('canvas');small.width=384;small.height=216;
   const ctx=small.getContext('2d');
   ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,384,216);
   return small.toDataURL('image/jpeg',.78)
  }catch{return ''}
 }
 function snapshot(manual){
  const p={manual,stage:moonStage,scene,x:hero.x,y:hero.y,dir:hero.dir,stats:copyPage(stats),
           seconds:floor(playSeconds),at:Date.now(),image:thumbnail()};
  if(moonStage===15)Object.assign(p,leixia.snapshot());
  if(moonStage<0)firstChapter(p);
  if(scene==='tunnels')p.grotto=grotto.snapshot();
  if(scene==='stream'&&river?.snow){
   const {x,y,dir}=river.snow;
   p.companion={x,y,dir};p.trail=copyPage(river.trail)
  }
  return p
 }
 function checkpoint(){
  if(reviewing||moonStage<0)return;
  const p=snapshot(false);
  automatic=[p,...automatic].slice(0,20);
  try{
   localStorage.setItem(autoKey,JSON.stringify(automatic));diskOK=true
  }catch{
   // 配额不足先舍弃预览，仍保留全部进度。
   try{
    localStorage.setItem(autoKey,JSON.stringify(automatic.map(r=>({...r,image:''}))));diskOK=true
   }catch{diskOK=false;message('自动存档暂时只在本次游戏中有效')}
  }
 }
 function load(p){
  if(!valid(p))return;
  const page=copyPage(p);
  hot=[];overlay='';until=0;done=null;current=null;waiting=false;confirm='';images.clear();
  // 读档优先于旧的练习断点，练习通过状态和其他存档保持不变。
  try{localStorage.removeItem('tzh.linked.v1.checkpoint')}catch{}
  if(page.stage===15)leixia.start(page);
  else if(page.stage<0)begin(-1-page.stage,false,page);else moonLaunch(page)
 }
 // 原生进程只处理本题的字段。剧情标记、同伴轨迹与图片由游戏一起保存。
 function native(p){
  return {state:[locations.indexOf(p.scene),p.stage,p.dir,p.stats.hp,p.stats.mp,p.x,p.y,p.seconds],pack:p.stats.pack}
 }
 async function commit(){
  if(saving||tab!==0||!current||broken.has(key(index)))return;
  if(!practicum.saveReady){waiting=true;practicum.open(10,true);return}
  const i=index,p=copyPage(current),old=slots[i];
  saving=true;hot=[];confirm='';note='正在保存…';issue=false;
  try{
   const result=await practicum.saveRun({op:'snapshot',index:i,current:native(p),old:old?native(old):null});
   if(!result)throw Error('保存失败，原存档已保留。请检查程序或重新运行。');
   const [map,stage,dir,hp,mp,x,y,seconds]=result.state;
   Object.assign(p,{scene:locations[map],stage,dir,x,y,seconds,at:Date.now()});
   Object.assign(p.stats,{hp,mp,pack:result.items.flatMap(([id,n])=>Array(n).fill(id))});
   if(!valid(p))throw Error('数据异常，原存档已保留。');
   // 整个槽位一次写入。写入成功前不改变原记录，也不清空任何其他槽位。
   const stored=localStorage.getItem(key(i));
   if(stored!==(old?JSON.stringify(old):null)){
    refresh();throw Error('此位置已在其他页面更改，请核对后再保存。')
   }
   localStorage.setItem(key(i),JSON.stringify(p));
   slots[i]=p;note='已保存至第 '+(i+1)+' 个位置';fx('bell',.2);practicum.saveFinish()
  }catch(e){
   issue=true;note=e.name==='Error'?e.message:'浏览器未能写入，原存档已保留。请检查存储权限或空间。'
  }finally{saving=false}
 }
 const list=()=>[slots,automatic,legacy][tab]||[];
 const memoTab=3;
 const tabOrder=()=>legacy.length?[0,1,memoTab,2]:[0,1,memoTab];
 const selected=()=>list()[index];
 const live=()=>(mode==='walk'||mode==='talk'&&scene==='leixia')&&!reviewing&&!fightInfo;
 const writable=()=>!!current&&tab===0&&!broken.has(key(index))&&!saving;
 function select(i){index=Math.max(0,Math.min(i,list().length-1));confirm='';note='';issue=false;hot=[]}
 let priorTab=0,priorIndex=0;
 function choose(n){
  if(saving||confirm)return;
  if(n===memoTab){
   if(tab===memoTab)return;
   priorTab=tab;priorIndex=index;
   // 游玩中只查当前时间线。封面可先选中一个存档，再查看该档的记录。
   const page=mode==='home'?selected()||latest()||continueData:null;
   memo.show(mode==='home'?page?.stats:stats,page?'存档 · '+(page.scene?place(page):'伏魔山'):'本次行程');
   tab=n;hot=[];return
  }
  const resume=tab===memoTab&&priorTab===n;
  memo.hide();tab=n;select(resume?priorIndex:0)
 }
 function open(){
  path=[];target=null;runPath=false;until=0;hot=[];waiting=false;images.clear();
  refresh();
  if(live())hero.walk=hero.running=false;
  current=live()?snapshot(true):null;
  if(current||slots.some(Boolean)||!automatic.length&&!legacy.length){
   choose(0);select(current?Math.max(0,slots.indexOf(null)):Math.max(0,slots.findIndex(Boolean)))
  }else choose(automatic.length?1:2)
 }
 function back(){
  if(!waiting)return false;
  if(waiting==='road'){waiting=false;overlay='journal';hot=[];return true}
  if(waiting==='memo'){
   waiting=false;overlay='journal';hot=[];memo.resume();return true
  }
  issue=false;
  overlay='journal';hot=[];waiting=false;confirm='';note=practicum.saveReady?'测试已通过，请重新确认保存。':'已保留当前位置，确认保存可继续练习。';return true
 }
 function request(kind){
  if(saving)return;
  if(kind==='save'&&!writable()||kind==='load'&&!selected())return;
  confirm=kind;hot=[]
 }
 function submit(){
  if(confirm==='load')load(selected());
  else if(confirm==='save')commit()
 }
 function keyPress(k){
  if(saving)return true;
  if(confirm){
   if(k==='escape'||k==='p'){confirm='';hot=[]}
   else if(k==='enter'||k===' ')submit();
   return true
  }
  if(k==='arrowleft'||k==='arrowright'){
   const order=tabOrder(),n=order.length;
   choose(order[(order.indexOf(tab)+(k==='arrowleft'?n-1:1))%n])
  }else if(tab===memoTab){
   if(k==='arrowup'||k==='arrowdown')memo.step(k==='arrowup'?-1:1);
   else if(k==='k')openMemoTask();
   else if(k==='/'||k==='enter')memo.search();
   else if(k==='escape'||k==='p')closeSheet();
  }else if(k==='arrowup'||k==='arrowdown')select(index+(k==='arrowup'?-1:1));
  else if(/^[1-5]$/.test(k))select(floor(index/5)*5+Number(k)-1);
  else if(k==='enter'||k===' ')request(writable()?'save':'load');
  else if(k==='l')request('load');
  else if(k==='k'&&current){waiting=true;practicum.open(10)}
  else return false;
  return true
 }
 const pad=n=>String(n).padStart(2,'0');
 function clock(p){
  if(!Number.isFinite(p.seconds))return '—';
  return [floor(p.seconds/3600),floor(p.seconds/60)%60,p.seconds%60].map(pad).join(':')
 }
 function date(p){
  const d=new Date(p.at);return d.getFullYear()+'.'+pad(d.getMonth()+1)+'.'+pad(d.getDate())+'   '+pad(d.getHours())+':'+pad(d.getMinutes())
 }
 function place(p){return p.stage===15?leixia.walkLabel(p.lakeWalk)||leixia.place(p.lakeTime):titles[p.scene]||moonNames[p.stage]||'行旅途中'}
 function thumb(p,x,y,w,h){
  box(x,y,w,h,'#081a24');
  if(p?.image?.startsWith('data:image/jpeg;base64,')){
   if(!images.has(p.image)){
    const a=new Image();a.src=p.image;images.set(p.image,a)
   }
   const a=images.get(p.image);
   if(a.width&&a.height){c.drawImage(a,x,y,w,h);return}
  }
  // 空位与无截图的旧档使用山峦纹样。
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  box(x,y,w,h,veil(x,y,x,y+h,'#183d48','#0e2431'));
  dot(x+w*.7,y+h*.34,h*.13,p?'#bfae81':'#386270');
  for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(x,y+h);
   for(let j=0;j<=36;j++)c.lineTo(x+w*j/36,y+h*(.53+i*.15+.14*sin(j*.18+i*2)+.04*cos(j*.43+i)));
   c.lineTo(x+w,y+h);c.fillStyle=['#21505a','#153441','#0b202c'][i];c.fill()
  }
  c.restore()
 }
 function paint(){
  hot=[];box(0,0,W,H,'#020d16bf');
  const ink='#102c38',pale='#9cbabe',edge='#9a875e',keyCol='#ffdf9c';
  rim(112,47,1056,626,'#d1b579',veil(112,47,1168,673,'#112f39','#081b29','#0b2532'),1.7,14);
  rim(120,55,1040,610,'#b8a37688',null,1,10);
  for(const x of [120,1160])for(const y of [55,665])diamond(x,y,8,gold);
  txt('存档行记',154,105,36,gold,'left',kai);
  const tabs=['手动存档','自动存档','旧版行记','对话回顾'];
  tabOrder().forEach((i,k)=>{
   const x=365+k*155,hover=area(x,78,150,54,()=>choose(i));
   mid(tabs[i],x+75,106,22,i===tab?gold:hover?ivory:pale);
   if(tab===i){line(x+18,136,x+132,136,gold,2);diamond(x+75,136,8,gold)}
  });
  button(1003,80,123,48,'返回',closeSheet,false,20);
  line(151,139,1129,139,'#a68d605e');
  if(tab===memoTab)return;
  const rows=list(),base=floor(index/5)*5;
  for(let row=0;row<5;row++){
   const i=base+row,p=rows[i],sel=i===index&&i<rows.length,y=161+row*86;
   if(tab!==0&&!p)break;
   const over=area(152,y,493,78,()=>select(i));
   rim(152,y,493,78,sel?keyCol:over?'#9dc7bd':'#52707886',
       sel?veil(152,y,645,y,'#305052','#1c3e47'):over?'#1c3d49':'#0c2430',sel?1.65:1,6);
   mid(pad(i+1),184,y+39,22,sel?gold:pale,sans);
   thumb(p,213,y+9,107,60);
   if(p){
    txt(place(p),340,y+24,22,sel?keyCol:ivory,'left',kai,600,202);
    txt(clock(p),627,y+24,16,pale,'right',sans);
    txt(date(p),341,y+55,16,pale,'left',sans);
    if(tab===2)txt(p.manual?'手动':'自动',625,y+55,15,mint,'right')
   }else txt(broken.has(key(i))?'存档无法读取':'空位置',340,y+39,21,sel?ivory:pale)
  }
  if(!rows.length)mid('暂无自动存档',399,370,23,pale);
  line(665,162,665,579,'#ad966c69');
  const p=selected(),view=p||current;
  thumb(view,691,162,432,243);
  rim(691,162,432,243,edge,null,1.1,2);
  if(view){
   txt(p?place(p):'当前 · '+place(view),693,441,26,gold,'left',kai,600,280);
   txt(clock(view),1122,442,20,ivory,'right',sans);
   const v=view.stats;
   txt('体力 '+v.hp+'      灵力 '+v.mp+'      金创药 × '+v.pack.filter(id=>id===4).length,693,485,19,ivory);
  }else mid(tab===0?'此处尚未记录行程':'进入月河村后自动记录行程',906,456,21,pale);
  const canSave=writable();
  if(tab===0&&current){
   button(692,525,206,55,'读取存档',p&&!saving?()=>request('load'):null,false,21);
   button(917,525,206,55,p?'覆盖存档':'保存进度',canSave?()=>request('save'):null,true,21)
  }else button(692,525,431,55,'读取存档',p?()=>request('load'):null,true,21);
  line(151,601,1129,601,'#a68d605e');
  if(rows.length>5){
   button(151,612,93,39,'上一页',base?()=>select(base-5):null,false,17);
   mid((base/5+1)+' / '+Math.ceil(rows.length/5),303,632,18,pale,sans);
   button(362,612,93,39,'下一页',base+5<rows.length?()=>select(base+5):null,false,17)
  }
  const help=tab===2?'旧版行记只供读取，原有记录会一直保留。':tab===1?
   (diskOK?'自动保留最近二十次进度，不占手动存档位置。':'本次自动存档仅在当前页面有效。'):
   current?'↑ ↓ 选择位置　　回车保存　　L 读取　　K 查看练习':'↑ ↓ 选择位置　　回车读取　　左右切换分类';
  txt(note||help,rows.length>5?491:154,632,18,issue?red:note?mint:pale,'left',song,500,rows.length>5?460:640);
  button(tab===0&&current?799:969,611,155,41,'来时路  18',()=>{waiting='road';practicum.openRoad()},false,17);
  if(tab===0&&current)button(969,611,155,41,'练习 10  K',()=>{waiting=true;practicum.open(10)},false,17);
  if(saving){hot=[];return}
  if(!confirm)return;
  hot=[];box(0,0,W,H,'#020b15bb');
  rim(334,221,612,278,gold,'#0b222ffb',1.5,12);
  const savingNow=confirm==='save',entry=savingNow?current:p;
  mid(savingNow?(p?'覆盖第 '+(index+1)+' 个存档？':'保存至第 '+(index+1)+' 个位置？'):'读取这份存档？',640,274,30,gold,kai);
  mid(place(entry)+'　·　'+clock(entry),640,324,22,ivory);
  mid(savingNow?(p?'将替换这里原有的「'+place(p)+'」进度。':'当前位置、人物状态和行囊将一起保存。'):
     current?'当前未保存的进度将会丢失。':'将从选中的记录继续游戏。',640,366,19,mint);
  button(419,405,204,54,'取消',()=>{confirm='';hot=[]},false,21);
  button(657,405,204,54,savingNow?'确认保存':'确认读取',submit,true,21)
 }
 return {open,paint,back,keyPress,checkpoint,latest,load,remember:memo.remember,hideMemo:memo.hide,arrive:memo.arrive,
  get roadPage(){return (waiting==='road'&&selected())||latest()||continueData},
  get used(){return slots.filter(Boolean).length},get returnHere(){return waiting}}
}

// 每次进入对白时记一次。随角色状态一起复制，读档和分段回看都无需全局历史。
function createDialogueMemo(openTask){
 const chapters=['','第一章','第二章','第三章','第四章','第五章','第六章'];
 function remember([face,text,who,kind]){
  if(reviewing||!text||kind==='lots'||kind==='choice'&&!who||who==='获得物品'||who==='开启木箱'||!stats)return;
  const name=who||(face>=3&&face<=5?'陈辅':'陈靖仇');
  const stamp=scene==='leixia'?leixia.snapshot().lakeTime:null;
  const ch=stamp!==null?(stamp>=40000?6:stamp>=20000?5:4):moonStage>=9?3:moonStage>=0||scene==='well'?2:1;
  const location=stamp===null?titles[scene]:leixia.place(stamp).replace(/^第[五六]章 · /,'');
  const log=Array.isArray(stats.dialogues)?stats.dialogues:(stats.dialogues=[]);
  // 第四章起可逐句倒看。按剧情位置去重，保留不同位置的同一句台词。
  if(stamp!==null&&log.some(row=>row?.[4]===stamp&&row[2]===name&&row[3]===text))return;
  log.push([ch,location,name,text,stamp,floor(playSeconds)])
 }
 function arrive(){
  if(reviewing||!stats)return;
  const lake=scene==='leixia'?leixia.snapshot():null;
  const ch=lake?(lake.lakeTime>=40000?6:lake.lakeTime>=20000?5:4):moonStage>=9?3:moonStage>=0||scene==='well'?2:1;
  const place=lake?leixia.walkLabel(lake.lakeWalk).split(' · ')[0]||leixia.place(lake.lakeTime).replace(/^第[五六]章 · /,''):titles[scene];
  if(!place)return;
  const stops=stats.roadStops||(stats.roadStops=[]),prev=stops.at(-1),n=stats.dialogues?.length||0;
  if(prev&&prev[0]===n&&prev[2]===place)return;
  stops.push([n,ch,place,floor(playSeconds)])
 }
 const root=document.createElement('section');
 root.id='memo';root.hidden=true;root.setAttribute('aria-label','对话回顾');
 root.innerHTML=`
  <div class="leaf">
   <div class="filters">
    <input type="search" aria-label="搜索对白" placeholder="搜索对白中的关键词" maxlength="100" autocomplete="off">
    <select aria-label="按人物筛选"></select><select aria-label="按章节筛选"></select>
    <button class="clear">重置</button>
   </div>
   <div class="columns">
    <div class="column">
     <div class="heading">对白记录<span class="count note" aria-live="polite"></span></div>
     <div class="matches scroll" role="group" aria-label="对白记录"></div>
    </div>
    <div class="column">
     <div class="heading"><span class="place"></span><span class="note">上下文</span></div>
     <div class="context scroll" aria-label="原文与上下文" tabindex="0"></div>
    </div>
   </div>
   <div class="empty" hidden><strong></strong><span class="note"></span></div>
   <footer><span class="source note"></span>
    <div><button class="exercise">练习 16　K</button>　<button class="prev">上一条</button> <button class="next">下一条</button></div>
   </footer>
  </div>`;
 document.body.append(root);
 const el=s=>root.querySelector(s),input=el('input'),[speaker,chapter]=root.querySelectorAll('select');
 const matches=el('.matches'),context=el('.context'),prev=el('.prev'),next=el('.next');
 let rows=[],hits=[],pos=0,requests=0,timer,packed=[],names=[],ranges=null,sourceLabel='';
 function show(state,source){
  rows=Array.isArray(state?.dialogues)?state.dialogues.filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&
    chapters[r[0]]&&r.length>=4&&r.slice(1,4).every(v=>typeof v==='string')):[];
  names=[...new Set(rows.map(r=>r[2]))];
  const roles=new Map(names.map((name,i)=>[name,i])),scenes=new Map();
  packed=rows.map(([ch,location,name,text])=>{
   if(!scenes.has(location))scenes.set(location,scenes.size);
   return [roles.get(name),ch,scenes.get(location),text]
  });
  speaker.replaceChildren(new Option('全部人物',''));
  chapter.replaceChildren(new Option('全部章节',''));
  for(const name of names)speaker.add(new Option(name,name));
  for(const n of [...new Set(rows.map(r=>r[0]))].sort())chapter.add(new Option(chapters[n],n));
  sourceLabel=source+'　·　'+rows.length+' 句';
  root.hidden=false;reset()
 }
 function pause(){
  clearTimeout(timer);requests++;root.hidden=true;canvas.focus()
 }
 function resume(){root.hidden=false;filter()}
 function hide(){
  if(root.hidden)return;
  pause();matches.replaceChildren();context.replaceChildren();rows=[];hits=[];packed=[];ranges=null
 }
 function reset(){input.value=speaker.value=chapter.value='';filter()}
 function mark(target,text){
  const word=input.value.trim();
  if(!word){target.textContent=text;return}
  text.split(word).forEach((part,i)=>{
   if(i){const m=document.createElement('mark');m.textContent=word;target.append(m)}
   target.append(part)
  })
 }
 // 练习未通过或进程异常时保留行记的基础功能，不计入练习进度。
 function localHits(word){
  const ids=[];
  for(let i=rows.length-1;i>=0;i--){
   const [ch,,name,text]=rows[i];
   if((!chapter.value||+chapter.value===ch)&&(!speaker.value||speaker.value===name)&&text.includes(word))ids.push(i)
  }
  return ids
 }
 function filter(event){
  clearTimeout(timer);
  const version=++requests,word=input.value.trim(),who=names.indexOf(speaker.value),ch=+chapter.value;
  const status=el('.source');
  if(!rows.length||!practicum.memoReady){
   status.textContent=sourceLabel+'　·　'+(practicum.memoReady?'C 检索已就绪':'基础检索');
   render(localHits(word),null);return
  }
  status.textContent=sourceLabel+'　·　正在检索…';
  hits=[];prev.disabled=next.disabled=true;matches.replaceChildren();context.replaceChildren();
  el('.count').textContent='';el('.place').textContent='';el('.empty').hidden=true;
  timer=setTimeout(async()=>{
   const reply=await practicum.memoRun({op:'memo',rows:packed,speaker:who,chapter:ch,word});
   if(version!==requests||root.hidden)return;
   if(!Array.isArray(reply)){
    status.textContent=sourceLabel+'　·　C 调用失败，使用基础检索';
    render(localHits(word),null);return
   }
   status.textContent=sourceLabel+'　·　'+(who<0?'C 顺序表':'C 人物索引');
   render(reply.map(hit=>hit[0]),reply);
   if(event&&reply.length&&(who>=0||ch||word)&&mode!=='home'&&!reviewing)practicum.memoFinish()
  },event?.type==='input'?180:0)
 }
 function render(ids,bounds){
  const word=input.value.trim();
  hits=ids;ranges=bounds;matches.replaceChildren();context.replaceChildren();pos=0;
  hits.forEach((i,k)=>{
   const [ch,,name,text]=rows[i],button=document.createElement('button');
   button.innerHTML='<span class="byline"><span></span><span class="note"></span></span><span class="excerpt"></span>';
   button.firstChild.firstChild.textContent=name;
   button.firstChild.lastChild.textContent=chapters[ch]+' · '+(i+1);
   const start=word?Math.max(0,text.indexOf(word)-5):0;
   mark(button.lastChild,(start?'…':'')+text.slice(start));
   button.onclick=()=>selectHit(k);matches.append(button)
  });
  matches.scrollTop=0;
  el('.columns').hidden=!hits.length;el('.empty').hidden=!!hits.length;
  prev.disabled=next.disabled=true;
  if(hits.length){selectHit(0);return}
  el('.empty strong').textContent=rows.length?'未找到相关对白':'还没有对白记录';
  el('.empty .note').textContent=rows.length?'换个关键词，或重置人物和章节筛选。':'正常游玩时会自动记录新对白，分段回看不计入行记。'
 }
 function selectHit(k){
  if(k<0||k>=hits.length)return;
  matches.children[pos].setAttribute('aria-pressed','false');
  pos=k;
  const button=matches.children[k],i=hits[k],[ch,location]=rows[i];
  button.setAttribute('aria-pressed','true');
  button.scrollIntoView({block:'nearest'});
  prev.disabled=!k;next.disabled=k===hits.length-1;
  el('.count').textContent=(k+1)+' / '+hits.length+'　由近及远';
  el('.place').textContent=chapters[ch]+' · '+location;
  // 结果以时间倒序排列，右边仍按原始对话顺序展示，且不跨场景。
  context.replaceChildren();
  const same=j=>rows[j]?.[0]===ch&&rows[j][1]===location;
  let start=i,end=i;
  if(ranges){[,start,end]=ranges[k]}
  else{
   while(start>i-2&&same(start-1))start--;
   while(end<i+2&&same(end+1))end++
  }
  for(let j=start;j<=end;j++){
   const [,,name,text]=rows[j],item=document.createElement('article');
   const label=document.createElement('strong'),line=document.createElement('div');
   label.textContent=name;
   if(j===i){item.className='active';mark(line,text)}else line.textContent=text;
   item.append(label,line);context.append(item)
  }
  const active=context.querySelector('.active');
  context.scrollTop=active.getBoundingClientRect().top-context.getBoundingClientRect().top+
    context.scrollTop-Math.max(0,(context.clientHeight-active.clientHeight)/2)
 }
 function step(delta){selectHit(pos+delta)}
 function search(){input.focus()}
 input.oninput=speaker.onchange=chapter.onchange=filter;
 el('.clear').onclick=reset;el('.exercise').onclick=openTask;
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);
 root.addEventListener('keydown',e=>{
  // 中文输入法、文字编辑和原生下拉菜单不得触发游戏快捷键。
  if(e.isComposing||e.keyCode===229){e.stopPropagation();return}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeSheet();return}
  if(e.target===input||e.target.tagName==='SELECT'){
   e.stopPropagation();
   if(e.target===input&&e.key==='Enter'){e.preventDefault();canvas.focus()}
   if(e.target.tagName==='SELECT'&&e.key.toLowerCase()==='p')closeSheet()
  }else if(e.key==='Enter'||e.key===' ')e.stopPropagation()
 });
 return {remember,arrive,show,hide,pause,resume,step,search}
}
