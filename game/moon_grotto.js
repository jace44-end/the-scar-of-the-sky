// 第 09 题。美术坐标以 1280×720 为准。走廊、移动碰撞、C 邻接表和光轨共用这一份路网。
function createMoonGrotto(){
 // A 是入口，B 是第一个岔口，I 是祭场。Z 之后为 AA、AB … AU。
 const rooms=[
  [57,640],[158,469],[74,136],[203,93],[333,139],[451,89],[593,126],
  [745,92],[1192,105],[846,137],[986,96],[1095,172],[123,223],[237,213],
  [378,247],[506,209],[609,255],[719,205],[862,257],[961,223],[1133,279],
  [77,351],[193,312],[335,374],[472,336],[608,381],[755,333],[896,378],
  [1017,325],[1152,332],[292,452],[396,504],[525,444],[662,472],[798,449],
  [898,505],[1032,464],[1151,511],[215,585],[327,556],[424,620],[580,560],
  [695,625],[785,565],[960,609],[1075,575],[1197,628]
 ];
 // 两端顶点、二次曲线控制点 x 和 y。控制点只影响桥的弯曲程度，不计作路口。
 const bridges=[
  [1,0,75,525],[11,8,1156,156],[1,30,231,488],[21,1,91,428],[10,11,1053,116],
  [11,20,1138,217],[25,33,650,420],[33,42,666,551],[3,4,279,84],[2,12,112,172],
  [28,36,999,397],[10,19,1005,166],[20,29,1141,309],[31,32,465,484],[4,14,366,189],
  [17,18,799,209],[14,15,448,247],[12,21,114,292],[9,10,909,94],[33,34,728,449],
  [13,22,226,267],[34,43,802,508],[32,41,532,512],[42,43,746,605],[27,35,927,441],
  [30,31,337,487],[44,45,1021,608],[17,26,704,278],[36,45,1038,522],[23,31,379,433],
  [22,23,260,353],[24,32,517,377],[38,39,266,550],[24,25,532,381],[32,33,596,444],
  [3,13,243,147],[19,20,1039,274],[2,3,144,130],[9,18,864,196],[26,27,835,325],
  [35,36,969,498],[4,5,382,91],[15,16,564,217],[28,29,1083,303],[16,17,652,204],
  [23,24,410,374],[7,17,761,153],[27,28,951,339],[5,6,528,86],[36,37,1081,513],
  [40,41,507,603],[14,23,346,307],[41,42,625,615],[5,15,496,141],[45,46,1142,581],
  [37,46,1151,578],[34,35,862,451],[31,40,401,564],[30,39,338,492],[12,13,181,227],
  [13,14,316,196]
 ];
 const start=1,end=8,letter=u=>(u>=26?'A':'')+String.fromCharCode(65+u%26);
 const edges=[],adj=rooms.map(()=>[]),bends=rooms.map(()=>[]),corridors=[];
 const soft=u=>ease(clamp(u));
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const pt=(u,v,s)=>{
  const [x,y]=rooms[u],[X,Y]=rooms[v],p=bends[u][v],r=1-s;
  return [r*r*x+2*r*s*p[0]+s*s*X,r*r*y+2*r*s*p[1]+s*s*Y]
 };
 for(const [a,b,x,y] of bridges){
  bends[a][b]=bends[b][a]=[x,y];
  edges.push([a,b]);adj[a].push(b);adj[b].push(a);
  for(let i=0;i<10;++i)corridors.push([...pt(a,b,i/10),...pt(a,b,(i+1)/10),16])
 }
 const canWalk=lanes(corridors);
 const turn={x:rooms[start][0],y:rooms[start][1]};
 const reveal=.92,beat=.76,returnBeat=.31;
 // closeUp 为 0 时俯瞰整座洞窟，为 1 时跟随行走。缩放与鼠标反投影共用 camera。
 let closeUp=1,overview=false,anchorX,anchorY;
 function focusHero(){
  anchorX=hero.x;anchorY=hero.y
 }
 let replaying=false,phase='entry',age=0,origin,search=null,failed=false,serial=0,scoreStep=-1,lesson;
 function reset(page){
  ++serial;replaying=false;age=0;search=null;failed=false;phase='entry';
  const save=page?.grotto;
  overview=false;closeUp=1;lesson=null;
  if(save==='lit'&&practicum.graphReady){
   phase='restore'
  }else if(save==='fork'||save==='lit'||!canWalk(hero.x,hero.y)||(!save&&page)){
   Object.assign(hero,turn);phase='turn';origin={...turn}
  }
  if(!canWalk(hero.x,hero.y))Object.assign(hero,turn);
  focusHero()
 }
 function snapshot(){return phase==='entry'?'entry':phase==='lit'||phase==='restore'?'lit':'fork'}
 function halt(){
  clearMotionInput();hero.walk=hero.running=false;path=[];target=null;hot=[];until=0
 }
 function transition(name){phase=name;age=0;scoreStep=-1;halt()}
 async function solve(restoring){
  const run=++serial;
  transition('lookup');
  const data=await practicum.graphRun({op:'grotto',edges,n:rooms.length,start,end});
  if(run!==serial||scene!=='tunnels'||mode!=='walk')return;
  if(!data){
   failed=true;transition('waiting');practicum.open(9,true);return
  }
  const {order,depth,parent,path:solution}=data;
  // 每层同时起跑。同层依照实际出队顺序错开少许，让先后能被看见。
  const when=[],layers=[];
  for(const u of order)(layers[depth[u]]??=[]).push(u);
  layers.forEach((layer,d)=>layer.forEach((u,i)=>when[u]=.36+d*beat+i*.21/layer.length));
  const found=when[end],back=found+1.12,settled=back+(solution.length-1)*returnBeat;
  search={order,depth,parent,solution,when,layers,found,back,settled};
  if(restoring){overview=true;closeUp=0;transition('lit')}
  else startWave()
 }
 function startWave(){
  const s=search;
  s.from=closeUp;s.pullback=reduced?0:2.12*closeUp;
  transition('wave');
  age=-s.pullback;
  fx('bell',.16,.81)
 }
 function tick(dt){
  age+=dt;
  // 保留人物前方的空间，脚步的小幅左右摆动不会带着整幅画面抖动。
  const followRate=1-Math.exp(-8*dt);
  anchorX+=(hero.x-anchorX)*followRate;anchorY+=(hero.y-anchorY)*followRate;
  if(phase==='lit'){
   if(hero.walk)overview=false;
   closeUp=clamp(closeUp+(overview?-1:1)*dt/1.24)
  }
  if(phase==='entry'){
   if(dist(hero,turn)>49)return false;
   origin={x:hero.x,y:hero.y};transition('turn');
   if(!reviewing)writePage(false)
  }
  if(phase==='restore'){solve(true);return true}
  if(phase==='turn'){
   const q=soft(age/.46);
   hero.x=origin.x+(turn.x-origin.x)*q;hero.y=origin.y+(turn.y-origin.y)*q;
   hero.dir=-2;hero.walk=q<1;hero.dist+=hero.walk?dt*97:0;
   if(age>=reveal){
    transition('waiting');
    if(!practicum.graphReady){fx('bell',.16,.9);practicum.open(9,true)}
   }
  }
  if(phase==='waiting'&&practicum.graphReady&&!failed)solve(false);
  if(phase==='wave'){
   const s=search;
   closeUp=age>=0?0:s.from*(-age/s.pullback);
   const level=s.layers.findLastIndex(layer=>age>=s.when[layer[0]]);
   if(level>scoreStep&&level>=0){
    scoreStep=level;
    const notes=[-9,-7,-5,-2,0,3,5,7,10,12,10,7,12];
    fx('bell',level===s.layers.length-1?.24:.105,2**((notes[level]??0)/12))
   }
   if(age-dt<s.settled&&age>=s.settled)fx('bell',.19,1);
   if(age>=s.settled+2.42){
    overview=true;closeUp=0;transition('lit');
    if(!reviewing&&!replaying){practicum.graphFinish();writePage(false)}
    replaying=false
   }
  }
  if(phase!=='lit'&&phase!=='entry'){clearMotionInput();return true}
  return false
 }
 function retry(){failed=false;if(phase==='lit'&&scene==='tunnels')solve(false)}
 function replay(){
  if(search&&phase==='lit'){replaying=true;startWave()}
 }
 // 游戏平时按像素寻路。点击祭场时，在金线上按本次 C 返回的路口顺序行走。
 function follow(){
  if(phase!=='lit')return null;
  const line=[],route=search.solution;
  let nearest=0,best=Infinity;
  for(let i=1;i<route.length;i++){
   for(let j=i===1?0:1;j<=16;j++){
    const [x,y]=pt(route[i-1],route[i],j/16),d=Math.hypot(x-hero.x,y-hero.y);
    if(d<best){best=d;nearest=line.length}
    line.push({x,y})
   }
  }
  return best<26?line.slice(nearest).reverse():null
 }
 function camera(){
  if(reduced)return [1,0,0];
  const k=soft(closeUp),scale=2.16;
  // 先算跟随镜头，再在跟随和全图间插值，避免缩放跨过边界时突然转向。
  const dx=clamp(575-anchorX*scale,W*(1-scale),0),dy=clamp(426-anchorY*scale,H*(1-scale),0);
  return [1+(scale-1)*k,dx*k,dy*k]
 }
 function local(x,y){const [z,a,b]=camera();return [(x-a)/z,(y-b)/z]}
 function paintScene(draw){
  const [z,a,b]=camera();
  c.save();c.translate(a,b);c.scale(z,z);draw();
  if((phase==='entry'||phase==='turn')&&!overlay){
   const [x,y]=rooms[start];
   halo(x,y-3,21+sin(t*3)*4,'#8cfff594');diamond(x,y-3,5,mint)
  }
  if(phase==='wave'&&age>=search.when[start]&&age<search.settled+.9){
   const time=age-search.settled;
   seal(start,time>=0,1,1-soft((time-.55)/.35),true)
  }
  c.restore()
 }
 function arch(){
  c.save();c.globalCompositeOperation='lighter';
  halo(1197,80,71+6*sin(t*2),'#ffbd476e');
  for(const [x,y] of [[29,619],[136,410],[231,550],[187,64],[340,188],[477,48],[461,308],
                     [637,198],[838,207],[890,69],[1098,130],[1020,290],[1205,337],[981,457],
                     [976,585],[1133,479],[1157,77],[1240,85]]){
   halo(x,y,21+sin(x+8*t)*2,'#ffae394a')
  }
  if(!reduced){
   // 光点沿落差下坠，水雾和反光只落在深潭里。
   for(const [x,y,w,h] of [[671,4,52,115],[285,603,61,61],[652,299,19,52],[888,643,24,49]]){
    for(let i=0;i<23;i++){
     const f=(i*.371+t*(.48+.033*(i%6)))%1;
     const a=x+w*.46*sin(i*32.9)+1.8*sin(t*3+i),b=y+f*f*h;
     c.globalAlpha=.25*sin(PI*f);
     line(a,b,a-.45,b+1+f*8,'#b3f6ff',.81+i%2*.37)
    }
    for(let i=0;i<12;i++){
     const f=(t*.5+i*.387)%1;
     c.globalAlpha=.33*sin(PI*f);
     dot(x+w*.67*cos(i*7)+3*sin(t+i),y+h+4-f*12,.5+i%3*.41,'#d1ffff')
    }
   }
   for(let i=0;i<85;i++){
    const f=(i*.349+t*(.053+.009*(i%5)))%1,x=27+(i*319.27)%1205+7*sin(t+i),y=120+i*179%590-75*f;
    c.globalAlpha=.68*sin(PI*f)**2;
    dot(x,y,.7+i%3*.35,i%4?'#c0ffff':'#ffe4a1')
   }
   for(const [x,y,w] of [[296,684,80],[668,134,69],[878,600,60],[887,693,27]]){
    for(let i=0;i<13;i++){
     const u=i*17.36+t*2.1;
     c.globalAlpha=.25*(1+sin(u));
     const a=x+w*.48*sin(i*5.25)+3*sin(t+i),b=y+sin(i*4.21)*20;
     line(a,b,a+3+7*(1+sin(u)),b-.7,'#65ebe0',1.2)
    }
   }
  }
  c.restore()
 }
 // 各段光在二次曲线上行进。绘制前缀时用曲线分割保证路径不抄近路。
 function stroke(u,v,q,color,width,alpha=1){
  if(q<=0||alpha<=0)return;
  const [x,y]=rooms[u],[a,b]=bends[u][v];
  c.globalAlpha=alpha;c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x+(a-x)*q,y+(b-y)*q,...pt(u,v,q));
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function filament(u,v,q,bright,power,pulse){
  q=clamp(q);if(q<=0||power<=.001)return;
  const color=bright?'#ffad30':'#29dedc',core=bright?'#fff3ad':'#c6fbff';
  stroke(u,v,q,'#071828',9,.4*power);
  c.globalCompositeOperation='lighter';
  stroke(u,v,q,color,27,.105*power);
  stroke(u,v,q,color,14,.24*power);
  stroke(u,v,q,color,6,.52*power);
  stroke(u,v,q,core,2.5,.92*power);
  if(pulse&&!reduced){
   const [x,y]=pt(u,v,q);
   c.globalAlpha=power;halo(x,y,39,color);diamond(x,y,9,'#fffee8');
   for(let k=0;k<13;k++){
    const f=clamp(q-k*.014),[a,b]=pt(u,v,f);
    c.globalAlpha=power*(1-k/14);
    dot(a+sin(t*7+k*17)*k*.69,b+cos(t*6+k*11)*k*.63,1+k%2,core)
   }
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1
 }
 function seal(u,lit,moment,strength,showLabel){
  if(strength<=0)return;
  const [x,y]=rooms[u],col=lit?'#ffdd87':'#8ff9ef';
  const wave=clamp(moment/.69);
  c.save();c.translate(x,y);c.globalAlpha=strength;
  if(wave<1&&!reduced){
   c.globalAlpha=strength*(1-wave);halo(0,0,69,col);
   c.beginPath();c.arc(0,0,13+wave*27,0,PI*2);c.lineWidth=1.8;c.strokeStyle=col;c.stroke()
  }
  c.globalAlpha=strength;
  if(showLabel){
   dot(0,0,15,'#071b2a');dot(0,0,13,col);dot(0,0,11,lit?'#54330e':'#11343f');
   mid(letter(u),0,.5,u<26?15:12,'#fff9de',sans,700)
  }else{
   halo(0,0,22,'#ffb231ab');diamond(0,0,12,'#533112');diamond(0,0,10,col);diamond(0,0,5,'#fffad4')
  }
  c.restore()
 }
 function guide(){
  const s=search,walking=phase==='lit';
  if(!walking&&phase!=='wave')return;
  const now=walking?s.settled+4:age;
  if(now<0)return;
  const fade=soft((now-s.back)/1.19),final=soft((now-s.settled-1.14)/1.22);
  const dim=(1-final)*soft(now/.55);
  c.save();c.lineCap='round';c.lineJoin='round';
  box(0,0,W,H,'rgba(3,14,29,'+(.57*dim+.065)+')');
  if(fade<1){
   for(const [u,v] of edges)stroke(u,v,1,'#91dae8',1.5,.22*dim*(1-fade));
   for(const v of s.order){
    const u=s.parent[v];if(u<0)continue;
    const q=soft((now-s.when[u])/(s.when[v]-s.when[u]));
    filament(u,v,q,false,(1-fade)*(q<1?1:.72),q<1)
   }
  }
  const lit=new Map(),route=s.solution;
  for(let i=route.length-1;i>0;--i){
   const u=route[i],v=route[i-1],at=s.back+(route.length-1-i)*returnBeat;
   const q=clamp((now-at)/returnBeat);
   if(q<=0)continue;
   lit.set(u,at);if(q>=1)lit.set(v,at+returnBeat);
   filament(u,v,q,true,1-.24*final,q<1);
   if(q===1&&!reduced){
    const f=(t*.71+i*.09)%1,[x,y]=pt(v,u,f);
    c.globalAlpha=.96*sin(PI*f);halo(x,y,14,'#ffb328');diamond(x,y,6,ivory);c.globalAlpha=1
   }
  }
  if(now>=s.found){
   c.globalAlpha=1-.67*final;halo(1194,86,97,'#ffc456ce');
   if(!reduced)for(let i=0;i<25;i++){
    const p=(t*.57+i*.746)%1;
    c.globalAlpha=(1-p)*(1-.6*final);diamond(1192+sin(7.2*i)*38*p,107-78*p,2+i%4,ivory)
   }
  }
  c.globalAlpha=1;
  for(const u of s.order){
   const hit=lit.has(u)||u===end&&now>=s.found;
   const since=now-(lit.get(u)??s.when[u]);
   if(since>=0)seal(u,hit,since,hit?1:1-fade,final<.6)
  }
  c.restore()
 }
 function paintGround(){arch();guide()}
 function hud(){
  if(overlay||phase!=='wave')return;
  const s=search,unwind=age>=s.back,n=s.solution.length-1;
  const layer=max(0,scoreStep);
  const alpha=soft((age+.48)/.78)*(1-soft((age-s.settled-1.14)/1.1));
  const count=s.order.filter(u=>s.when[u]<=age).length;
  c.save();c.globalAlpha=alpha;
  box(0,0,W,110,veil(0,0,0,110,'#03101af5','#03101a00'));
  box(0,598,W,122,veil(0,598,0,720,'#03101a00','#03101aea'));
  txt('月 河 洞 窟',48,42,26,gold,'left',kai);
  line(218,41,270,41,'#d4b276');diamond(273,41,6,gold);
  txt(unwind?'沿前驱回溯':age>=s.found?'抵达祭场':'逐层寻路',298,42,21,ivory);
  const ids=s.layers[layer].filter(u=>s.when[u]<=age).map(letter);
  if(!unwind){
   txt('第 '+layer+' 层',91,674,27,mint,'left',kai);
   txt(ids.join('  '),207,675,20,ivory,'left',sans,600,278);
   txt('已出队   '+count+' / '+rooms.length,1226,670,19,ivory,'right',sans)
  }else{
   txt(age<s.settled?'回溯中':'最短路线',91,674,24,gold,'left',kai);
   const suffix=routeSuffix(s);
   txt(suffix.map(letter).join(' → '),248,675,20,ivory,'left',sans,600,810);
   txt((suffix.length-1)+' 段通道',1226,671,22,gold,'right',song)
  }
  if(!unwind)for(let i=0;i<=n;i++){
   const x=701+(i-n/2)*30;
   if(i)line(x-24,671,x-6,671,i<=layer?'#75dbd7':'#dccba47a',1);
   diamond(x,671,layer===i?12:7,i<=layer?mint:'#759399')
  }
  c.restore()
 }
 function routeSuffix(s){return s.solution.slice(max(0,s.solution.length-1-floor((age-s.back)/returnBeat)))}
 function begin(at=start){
  // 回看 B 点时按本局真实出队记录重建队列。换起点时用同一张图做独立练习。
  lesson={at,queue:[at],seen:new Set([at]),prev:[],order:[],route:[],real:at===start&&!!search}
 }
 function step(){
  const s=lesson;if(!s||!s.queue.length||s.route.length)return;
  const u=s.queue.shift();s.order.push(u);
  if(u===end){
   for(let v=u;v!==undefined;v=s.prev[v])s.route.unshift(v);
   return
  }
  const next=adj[u].filter(v=>!s.seen.has(v));
  if(s.real){
   const rank=v=>{const i=search.order.indexOf(v);return i<0?rooms.length:i};
   next.sort((a,b)=>rank(a)-rank(b))
  }
  for(const v of next){s.seen.add(v);s.prev[v]=u;s.queue.push(v)}
 }
 function lessonPanel(){
  if(!lesson)begin();
  const s=lesson,solved=s.route.length>0,route=s.route;
  box(0,0,W,H,'#061621fc');
  txt('月河洞窟',46,58,34,gold,'left',kai);
  txt(s.real?'本次出队记录':'广度优先搜索',226,59,21,mint);
  button(946,37,146,44,'查看任务',()=>practicum.open(9),false,18);
  button(1115,37,124,44,'返回',closeSheet,false,19);
  const x0=34,y0=115,k=.64;
  c.save();c.translate(x0,y0);c.scale(k,k);
  c.drawImage(img.moonGrotto,0,0,W,H);box(0,0,W,H,'#03142498');
  c.lineCap='round';
  for(const [a,b] of edges){
   const on=solved&&route.includes(a)&&abs(route.indexOf(a)-route.indexOf(b))===1&&route.includes(b);
   const tree=s.prev[a]===b||s.prev[b]===a;
   stroke(a,b,1,on?gold:tree?mint:ivory,on?8:tree?5:2,on||tree?1:.57)
  }
  c.globalAlpha=1;
  rooms.forEach(([x,y],u)=>{
   const col=route.includes(u)||s.order.at(-1)===u?gold:s.queue.includes(u)?mint:s.seen.has(u)?'#7ea8c5':ivory;
   dot(x,y,22,col);dot(x,y,19,'#0b192b');
   mid(letter(u),x,y,u<26?24:20,col,sans);
   if(u!==end)area(x0+x*k-15,y0+y*k-15,30,30,()=>begin(u))
  });
  c.restore();
  const x=880;
  txt('从 '+letter(s.at)+' 到 I · 祭场',x,128,24,gold);
  txt('待访问队列　·　左端出队',x,183,19,ivory);
  txt(s.queue.map(letter).join('  ')||'空',x,218,20,mint,'left',sans,600,358);
  txt('已经出队　'+s.order.length+' / '+rooms.length,x,264,19,ivory);
  for(let j=0;j<s.order.length;j+=8)
   txt(s.order.slice(j,j+8).map(letter).join('   '),x,298+26*(j/8),18,ivory,'left',sans,600,357);
  const last=s.order.at(-1),links=adj[last]?.filter(u=>s.prev[u]===last).map(u=>letter(last)+' → '+letter(u));
  txt(solved?'最短路线　·　'+(route.length-1)+' 段':'新发现的路口',x,476,19,ivory);
  if(solved){
   for(let j=0;j<route.length;j+=7)
    txt((j?'→ ':'')+route.slice(j,j+7).map(letter).join(' → '),x,512+29*(j/7),19,gold,'left',sans,600,358)
  }else txt(links?.join('   ')||(s.order.length?'本轮没有新路口':'尚未开始'),x,512,20,gold,'left',sans,600,358);
  txt('点路口换起点，空格逐步出队。',45,621,20,ivory);
  txt('青色在队中，金色标出当前路口或最终路线。',45,657,18,mint);
  button(715,608,128,53,'重来',()=>begin(s.at),false,20);
  button(856,608,155,53,'下一步',solved?null:step,true,20);
  button(1025,608,206,53,'走到祭场',solved?null:()=>{while(s.queue.length&&!s.route.length)step()},false,20)
 }
 function controls(){
  if(phase!=='lit')return;
  button(547,25,139,43,'重看寻路',replay,false,18);
  if(!reduced&&!hero.walk)button(393,25,142,43,overview?'跟随人物':'俯瞰全图',()=>{overview=!overview},false,18);
  if(overview&&!hero.walk&&!overlay&&closeUp<.05){
   box(0,626,W,94,veil(0,626,0,720,'#01152600','#011526ee'));
   mid('点击右上方的祭场，沿金线前行',640,682,21,gold,kai)
  }
 }
 return {canWalk,reset,snapshot,tick,local,follow,paintScene,paintGround,hud,begin,step,lessonPanel,controls,retry,
  entrance:rooms[0],exit:rooms[end],get lit(){return phase==='lit'},get busy(){return ['wave','turn','lookup','restore'].includes(phase)},
  get blocked(){return !['entry','lit'].includes(phase)}}
}
