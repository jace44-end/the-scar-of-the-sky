// 师伯母的药方。坐标只决定画在哪儿，配方、用量和每一炉的次序来自 C。
function createCraftLab({ready,run,finishTask}){
 const background=new Image();background.src='ding.webp';
 const name=['','祛邪丹','清心露','灵元散','仙灵草','百草液','月露','灵芝','雪莲','甘草','青叶','冰晶'];
 const cases=['照方炼制','药材不足','有清心露','有灵元散','批量炼制','自动配药'];
 const positions=[[1,353,146],[2,188,258],[3,490,258],[4,660,258],
  [5,110,370],[6,265,370],[7,420,370],[8,575,370],
  [9,95,482],[10,250,482,5],[11,492,482],[10,647,482,8]];
 const glow='#ffd384',jade='#93e4cd',pale='#fff0cf',ash='#adc4c3',warn='#ff997d';
 const span=2500,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
 let request=0,scene=0,data=null,message='',edges=[],nodes=[],elapsed=0,playing=false,last=0,lastFinish=0,marked=false;
 function requirements(){
  txt('师伯母留下的药方　·　祛邪丹',215,299,26,gold,'left',kai);
  txt('make_plan　·　max_batch　·　auto_plan（选做）',215,344,22,mint,'left',sans);
  ['照方炼制　先用行囊里的药引，写下取用量和炼制顺序，缺料则只报缺口。',
   '批量炼制　同样的药方，这批材料最多能炼出几颗祛邪丹？',
   '自动配药　两张方子争用一朵雪莲，试着换方，让两炉都能开。',
   '在 tree/tree.c 完成前两项。测试通过后按 Esc 观看演示。'
  ].forEach((s,i)=>txt(s,215,390+i*43,21,i===3?mint:ivory,'left',song,500,840))
 }
 function prepare(){
  const used=new Map(data.ok?data.consume:data.inventory),made=new Map(data.steps),missing=new Map(data.missing);
  nodes=positions.map(([id,x,y,parent])=>({id,x,y,parent,need:id===1?(made.get(1)||1):0,
   stock:used.get(id)||0,make:made.get(id)||0,missing:missing.get(id)||0}));
  const find=id=>nodes.find(n=>n.id===id);
  edges=data.recipes.map(([product,material,q])=>{
   const to=find(product),from=nodes.find(n=>n.id===material&&(!n.parent||n.parent===product));
   const need=q*(data.ok?to.make:1);
   from.need=need;
   return {from,to,need}
  })
 }
 function restart(){
  elapsed=0;lastFinish=0;last=performance.now();playing=!!data?.ok
 }
 async function begin(index=0){
  const id=++request;
  scene=index;data=null;marked=false;restart();
  if(!ready(17)){message='请先完成两项必做并通过测试，再来药方试炼。';return}
  message='正在核对行囊与药方…';
  const plan=await run({op:'craft',scene:index},true);
  if(id!==request)return;
  if(plan?.locked){message='自动配药是选做挑战。请完成 auto_plan 并通过进阶测试。';return}
  if(index===5&&plan?.rules){
   data={...plan,steps:[null,null,null,...plan.rules]};restart();return
  }
  if(!plan||!Array.isArray(plan.steps)){
   message='尚未取得有效的炼制计划，请重新运行程序。';return
  }
  data=plan;prepare();restart()
 }
 function toggle(){
  if(!data?.ok)return;
  if(elapsed>=data.steps.length*span)restart();
  else{playing=!playing;last=performance.now()}
 }
 function advance(){
  if(!data?.ok)return;
  playing=false;elapsed=Math.min(data.steps.length,Math.floor(elapsed/span)+1)*span
 }
 function oval(x,y,a,b,fill,border,width=1,rotation=0){
  c.beginPath();c.ellipse(x,y,a,b,rotation,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill()}
  if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
 }
 function gleam(x,y,r,color){
  c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,d=i%2?r*.2:r;
   c.lineTo(Math.cos(a)*d*.72,Math.sin(a)*d)
  }
  c.closePath();c.fill();c.restore()
 }
 function pill(x,y,r){
  const g=c.createRadialGradient(x-r*.38,y-r*.45,0,x,y,r);
  for(const [f,color] of [[0,'#fffce4'],[.18,'#ffdc68'],[.55,'#f36f25'],[.89,'#a62e1f'],[1,'#ffba55']])g.addColorStop(f,color);
  oval(x,y,r,r,g,'#ffe4a0');gleam(x-r*.38,y-r*.43,r*.4,'#ffffeb')
 }
 function icon(id,x,y){
  c.save();c.translate(x,y);
  const grad=(a,b)=>veil(-8,-12,8,14,a,b);
  if(id===1)pill(0,0,12);
  else if(id===2||id===5||id===6){
   const tint=id===2?'#61caff':id===5?'#62ecaa':'#bbb7ff';
   if(id!==6){box(-4,-12,8,10,tint);box(-5,-14,10,4,'#e1ae66')}
   c.beginPath();c.moveTo(0,-(id===6?15:9));
   c.bezierCurveTo(-4,-4,-10,-2,-10,5);c.bezierCurveTo(-10,16,10,16,10,5);
   c.bezierCurveTo(10,-2,4,-4,0,-(id===6?15:9));
   c.fillStyle=grad('#f4ffff',tint);c.fill();oval(-4,2,2,3,'white')
  }else if(id===3||id===7){
   if(id===3){
    oval(0,5,14,8,grad('#fff1b7','#b06a30'),'#ffe2ab');
    for(let i=0;i<5;i++)oval(Math.sin(i*4)*i*2,2-i,10-i,6,grad('#fff7e2','#f8c784'))
   }else{
    line(-4,12,4,-6,'#e9ae66',5);
    for(let i=0;i<3;i++)oval(2-i*3,-7+i*3,12-i*2,6-i,grad('#ef8140','#9a291c'),'#ffcc80',1,-.38)
   }
  }else if(id===11){
   for(let i=-1;i<=1;i++){
    c.save();c.rotate(i*.66);c.beginPath();c.moveTo(-4,0);c.lineTo(0,-17+5*Math.abs(i));
    c.lineTo(5,0);c.lineTo(0,12);c.closePath();c.fillStyle=grad('#defdff','#4ea6ed');c.fill();c.strokeStyle='#a0ecff';c.stroke();c.restore()
   }
  }else{
   const flower=id===8,root=id===9;
   const colors=flower?['#fcffff','#85c1ef']:root?['#ffdf92','#b57436']:id===4?['#f2f391','#93c35f']:['#aae798','#249381'];
   c.translate(0,10);
   for(let i=-2;i<=2;i++){
    c.save();c.rotate(i*(flower ? .66 : .46));
    const h=25-Math.abs(i)*4;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-9,-h*.6,1,-h);c.quadraticCurveTo(9,-h*.6,0,0);
    c.fillStyle=veil(0,-h,0,0,...colors);c.fill();line(0,0,0,-h*.7,'#fffad575');c.restore()
   }
   if(flower)oval(0,-3,5,3,'#ffdc70')
  }
  c.restore()
 }
 // 依赖由下往上点亮。两处青叶是同一份库存，分开画以便看清各自用量。
 function branch({from:a,to:b,need},lit,active,phase){
  const y=a.y-27,h=b.y+27,m=(y+h)/2;
  c.save();c.beginPath();c.moveTo(a.x,y);c.bezierCurveTo(a.x,m,b.x,m,b.x,h);
  c.lineWidth=active?2.7:1.5;c.strokeStyle=!need?'#36515066':lit?jade:active?glow:'#69908caa';c.stroke();
  if(active)for(let j=0;j<13;j++){
   const f=clamp(phase*1.85-.04-j*.022);
   if(!f||f===1)continue;
   const q=1-f,x=a.x+(b.x-a.x)*ease(f),yy=y*q*q*q+3*m*q*f+h*f*f*f;
   c.globalAlpha=1-j/14;oval(x,yy,3,3,'#fff4bb');
   if(!j){halo(x,yy,27,'#ffb842c0');gleam(x,yy,10,'#fff8df')}
  }
  c.restore()
 }
 function node(n,isDone,isCurrent,feeds,phase){
  const {x,y,id,need,make,stock}=n;
  const touched=n.missing>0,stored=!!(stock>=need&&!make&&need),focus=isCurrent||feeds;
  const tone=touched?warn:focus?glow:isDone||stored?jade:ash;
  c.save();
  if(!need)c.globalAlpha=.36;
  if(isCurrent)halo(x,y,96,'#edac4566');
  rim(x-69,y-26,138,52,tone,focus?'#543621':isDone||stored?'#123d3c':'#0a222b',focus?2:1,9);
  icon(id,x-47,y);
  txt(name[id],x-23,y,id===1?20:19,focus||isDone?pale:ivory,'left',kai);
  txt(need?'×'+need:'–',x+61,y+1,16,tone,'right',sans);
  if(touched||stored||stock&&need){
   const label=touched?(id===10?'共用青叶':'缺 '+n.missing):stored?'已备':'已有 '+stock+(make?' · 炼 '+make:'');
   const w=label.length>5?105:62;
   rim(x-w/2,y+19,w,20,'#153b40','#102b31',1,4);
   mid(label,x,y+29,14,touched?warn:jade,song)
  }
  if(isCurrent&&phase>.49)gleam(x+57,y-19,10+Math.sin(phase*10)*4,pale);
  c.restore()
 }
 function furnace(time,heat,rise){
  const x=979,y=305;
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=heat;halo(x,y,153,'#f1782080');
  for(let i=0;i<8;i++)oval(x,y,134-10*i,14-i,'#f47d2226');
  for(let i=0;i<68;i++){
   const a=i*21.91,f=(time*(.36+.08*(i%7))+i*.127)%1;
   const dx=Math.sin(a)*(105-f*60)+Math.sin(6*f+a)*12,dy=f*(55+((i*27)%102));
   c.globalAlpha=heat*Math.sin(Math.PI*f);
   if(i%4===0){
    c.beginPath();c.moveTo(x+dx-15,y);c.quadraticCurveTo(x+dx+12,y-dy*.46,x+dx,y-dy);
    c.quadraticCurveTo(x+dx+6,y-dy*.37,x+dx+20,y);
    c.fillStyle=veil(x,y,x,y-dy,'#f87c2644','#ffdd6000');c.fill()
   }
   oval(x+dx,y-dy,1.4,2.3,'#ffbe57')
  }
  c.restore();
  if(rise>0){
   const cy=y-rise*116+4*Math.cos(time*3)*rise;
   c.save();c.globalAlpha=rise;halo(x,cy,129,'#ffab39ce');
   for(let j=0;j<3;j++)oval(x,cy,54+j*9,19+j*4,null,'#ffe3a899',1.2,time*.6+j*2);
   for(let j=0;j<9;j++)gleam(x+Math.cos(j*7+time)*83,cy+Math.sin(j*7+time)*66,4+3*Math.sin(j+time*4),pale);
   if(scene===4){pill(x-24,cy+5,19);pill(x+23,cy-6,19)}
   else pill(x,cy,25);
   c.restore()
  }
 }
 function fly(node,f){
  if(f<=0||f>=1)return;
  const q=ease(f),x=node.x+(979-node.x)*q;
  const y=node.y+(305-node.y)*q-(node.id===1?85:170)*Math.sin(Math.PI*q);
  halo(x,y,53,'#ffc445b6');oval(x,y,21,21,'#152a2f','#ffdf8c',2);icon(node.id,x,y);
  for(let i=0;i<8;i++)gleam(x-i*6,y+7*Math.sin(f*13+i),6-i*.68,pale)
 }
 const items=list=>list.map(([id,n])=>name[id]+' × '+n).join('　');
 // 固定甲方的两次对照试验只用于说明冲突。正式三炉读取 C 交回的药方下标。
 function drawChoice(now,done,idx,phase){
  const two=data.rules,actual=idx>=3,recipe=actual?two[idx-3]:0;
  const history=new Set(two.slice(0,Math.max(0,idx-3)));
  const trial=idx===0,blocked=idx===1,undo=idx===2;
  const haveFirst=trial?phase>.38:blocked||undo&&phase<.62;
  const progress=actual?clamp((phase-.06)*2.1):trial?phase:undo?1-phase:1;
  const cards=[
   {x:135,y:305,id:2,title:'甲方 · 清心露',cost:[8,6]},
   {x:355,y:305,id:2,title:'乙方 · 清心露',cost:[5,6]},
   {x:575,y:305,id:3,title:'丙方 · 灵元散',cost:[8,7]},
   {x:355,y:151,id:1,title:'祛邪丹',cost:[2,3]}
  ];
  function path(left,right,color,f){
   const x=left.x,y=left.y-37,b=right.y+32,dx=right.x-x;
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x,(y+b)/2,x+dx,(y+b)/2,x+dx,b);
   c.strokeStyle=color;c.lineWidth=f===null?1.6:2.8;c.stroke();
   if(f===null)return;
   const q=ease(clamp(f)),xx=x+dx*ease(q),yy=y+(b-y)*q*(1.5+q*(q-1.5));
   halo(xx,yy,34,color+'ab');gleam(xx,yy,11,pale)
  }
  const tones=cards.map((a,i)=>{
   if(i===2&&blocked)return warn;
   if(i===0&&actual)return '#734c47';
   if(history.has(i))return jade;
   if(recipe===i)return glow;
   return '#739897'
  });
  const requests=[8,6,5,7];
  const stock=requests.map((id,i)=>({id,x:103+i*170,y:488}));
  for(let i=0;i<3;i++){
   const card=cards[i],active=recipe===i&&!done;
   path(card,cards[3],tones[i],active?clamp((progress-.4)/.6):null);
   for(const m of card.cost){
    const from=stock.find(n=>n.id===m),conflict=blocked&&i===2&&m===8;
    const tone=conflict?warn:active?glow:history.has(i)?jade:'#40585b';
    path(from,card,tone,conflict?phase:active?clamp(progress*1.8):null)
   }
  }
  for(const [i,a] of cards.entries()){
   const selected=i===recipe&&!done,failed=i===0&&actual;
   if(selected)halo(a.x,a.y,102,'#d490374f');
   rim(a.x-97,a.y-35,194,70,tones[i],failed?'#241d22':selected?'#543421':blocked&&i===2?'#4a2425':'#0d2730',selected?2:1.3,10);
   icon(a.id,a.x-71,a.y);
   txt(a.title,a.x-45,a.y-11,20,failed?ash:pale,'left',kai);
   txt(failed?'已撤回':a.cost.map(m=>name[m]).join(' ＋ '),a.x-45,a.y+14,16,blocked&&i===2?warn:failed?ash:tones[i])
  }
  for(const item of stock){
   const gone=haveFirst&&cards[0].cost.includes(item.id)||two.some(r=>
    (history.has(r)||actual&&recipe===r&&phase>.37)&&cards[r].cost.includes(item.id));
   const danger=blocked&&item.id===8;
   const tone=danger?warn:gone?ash:jade;
   rim(item.x-73,455,146,65,tone,danger?'#531f1c':'#0d262d',1.2,8);
   icon(item.id,item.x-48,487);
   txt(name[item.id],item.x-24,478,20,pale,'left',kai);
   txt(danger?'还缺 1 朵':gone?'余量 0':'余量 1',item.x-24,502,15,tone)
  }
  const note=done?'丹成　·　祛邪丹 × 1':trial?'试方　·　暂留雪莲给甲方':blocked?'丙方缺少雪莲':undo?'撤回甲方　·　归还药材':
   '第 '+(idx-2)+' / 3 炉　·　'+name[cards[recipe].id];
  rim(801,514,356,53,'#d2b16c9e','#081923eb',1,11);mid(note,979,541,23,blocked?warn:pale,kai);
  const text=trial?'先单试甲方。雪莲和月露足够配一份清心露。':
   blocked?'两张方子都要雪莲，行囊只有一朵。这样炼不成祛邪丹。':
   undo?'先别开炉。把甲方预留的雪莲和月露放回行囊，重新配药。':
   done?'乙方用百草液，丙方用雪莲。两味药引都备齐了。':
   cards[recipe].cost.map(m=>name[m]).join('  ＋  ')+'　→　'+name[cards[recipe].id];
  txt(text,35,572,21,blocked?warn:jade,'left',song,600,706);
  if(actual){
   furnace((done?elapsed+now-lastFinish:elapsed)/1000,done ? .45 : .9,recipe===3?ease(clamp((phase-.73)/.26)):0);
   if(!done)fly(cards[recipe],(phase-.41)*(recipe===3?3.2:2.6))
  }
 }
 function controls(edit,done){
  box(0,606,1280,114,'#06171deb');line(0,606,1280,606,'#bfaa7866');
  txt('试用行囊',32,630,16,ash);
  txt(scene===5?'甲方试算后回退，最后三炉按你的配药顺序播放。':scene===4?'共 12 片青叶。炼三颗共需 16 片。':
   !data.ok?'两处青叶合计要 4 片，行囊中只有 2 片。':done?'每一炉都按你的程序返回的顺序炼成。':'空格 暂停或继续　·　回车 单步',1242,630,16,ash,'right');
  navigation();
  if(data.ok){
   button(890,650,113,48,done?'写代码':playing?'暂停':'继续',done?edit:toggle,true,18);
   button(1014,650,97,48,'单步',done?null:advance,false,18);
   button(1122,650,123,48,'重新播放',restart,false,18)
  }else button(1024,650,211,48,'换回齐备药材',()=>begin(0),true,19)
 }
 function navigation(){
  cases.forEach((s,i)=>button(27+141*i,650,132,48,s,()=>begin(i),scene===i,17))
 }
 function draw(back,edit){
  c.save();
  if(background.naturalWidth)c.drawImage(background,0,0,1280,720);else box(0,0,1280,720,'#091b23');
  box(0,0,770,720,veil(0,0,770,0,'#05161ce0','#07222b00'));
  txt('药 方 试 炼　 /　十 七',45,36,17,glow,'left',song);
  txt('神农鼎 · 照方炼药',42,78,36,pale,'left',kai);
  txt(scene===5?'自动配药　·　试方不扣药材':scene===4&&data?'批量炼制　·　最多 '+data.steps.at(-1)[1]+' 颗':'试用行囊　·　不消耗存档物品',706,48,17,ash,'right',song);
  button(1125,27,126,44,'返回题面',back,false,18);
  if(!data){
   txt('师伯母的药方',46,226,29,pale,'left',kai);
   txt('祛邪丹一枚，需清心露一份、灵元散一份、仙灵草两株。',46,283,22,jade);
   txt(message,46,341,21,ivory);
   button(46,393,192,49,'编写代码  E',edit,true,20);
   if(ready(17))navigation();
   c.restore();return
  }
  const now=performance.now(),steps=data.steps,total=steps.length;
  if(playing)elapsed=Math.min(total*span,elapsed+Math.min(100,now-last));
  last=now;
  const done=!!total&&elapsed>=total*span;
  if(done){
   if(!lastFinish)lastFinish=now;
   playing=false;
   if(!marked&&!reviewing){finishTask(17);marked=true}
  }
  const count=Math.floor(elapsed/span),idx=Math.min(count,total-1),phase=elapsed/span-idx;
  if(scene===5){drawChoice(now,done,idx,phase);controls(edit,done);c.restore();return}
  const id=steps[idx]?.[0],made=new Set(steps.slice(0,count).map(row=>row[0]));
  const inputs=edges.filter(e=>e.to.id===id);
  for(const e of edges)branch(e,made.has(e.to.id),!done&&e.to.id===id,phase);
  for(const n of nodes)node(n,made.has(n.id),!done&&n.id===id,!done&&inputs.some(e=>e.from===n),phase);
  const fire=done ? .45 : Math.min(1,elapsed/650)*(.64+.34*Math.sin(phase*Math.PI)**4);
  if(data.ok)furnace((done?elapsed+now-lastFinish:elapsed)/1000,fire,id===1?ease(clamp((phase-.73)/.26)):0);
  if(!done&&data.ok)fly(nodes.find(n=>n.id===id),(phase-.41)*(id===1?3.2:2.6));
  const info=!data.ok?'药材不足，暂不开炉':done?'丹成　·　祛邪丹 × '+steps[total-1][1]:
   '第 '+(idx+1)+' / '+total+' 炉　·　'+name[id]+' × '+steps[idx][1];
  rim(816,514,326,53,'#d2b16c9e','#081923eb',1,11);mid(info,979,541,24,data.ok?pale:warn,kai);
  const formula=!data.ok?'还缺　'+items(data.missing):done?'行囊所取　'+items(data.consume):
   inputs.map(e=>name[e.from.id]+' × '+e.need).join('  ＋  ')+'　→　'+name[id]+' × '+steps[idx][1];
  txt(formula,41,573,done?17:21,data.ok?jade:warn,'left',song,600,702);
  controls(edit,done);
  c.restore()
 }
 return {requirements,begin,draw,toggle,advance}
}
