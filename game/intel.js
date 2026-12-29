// 15 斥候密报。练习页只显示编号，剧情推进时才逐封读出对应的原文。
function createIntelLab({ready,run,open,finishTask}){
 const words=['神农鼎','船舶','斥候'];
 const entries=[[0,9],[1,6],[0,2],[0,9],[0,5],[0,8],[0,4],[0,6]];
 const num=n=>String(n).padStart(2,'0');
 let step=0,query=-1,asked=false,job=null,frames=null,failed=false,warned=false;
 // 没有通过时使用静态图解，不能把示例结果带入剧情或记入成绩。
 const examples=entries.map((_,i)=>({
  bucket:4,added:i===3?0:1,chain:i?[1,0]:[0],
  lists:[[9,2,5,8,4,6].slice(0,[1,1,2,2,3,4,5,6][i]),i?[6]:[],[]]
 }));
 function load(){
  if(!ready(15))return null;
  if(!job){
   const current=job=run({op:'intel',entries},true);
   current.then(data=>{
    if(current!==job)return;
    frames=data;failed=!data
   })
  }
  return job
 }
 function reset(){
  replay=null;asked=failed=warned=false;job=frames=null;step=0;query=-1
 }
 function refresh(){job=frames=null;failed=warned=false;load()}
 function offer(){
  if(asked||ready(15))return false;
  asked=true;open(15,true);return true
 }
 async function reports(){
  if(!ready(15))return null;
  const data=await load();
  if(!data){
   if(!warned)message('未读到密报索引，继续原剧情。按 K 可重新运行。');
   warned=true;
   return null
  }
  return data.at(-1).lists[0]
 }
 function prompt(begin){
  mid('两名斥候回营了。哪几封密报提到了神农鼎？',640,318,23,ivory);
  mid('按关键词查出密报编号，重报的那一封只读一次。',640,360,20,mint);
  button(414,410,210,54,'开始练习  K',begin,true);
  button(655,410,210,54,'稍后再做',()=>{closeSheet();message('按回车继续听张烈讲述。按 K 可再看练习。')})
 }
 function requirements(){
  const rows=['哈希表　·　同桶的两个词，怎样各自收好密报？',
   'hash　从 h = 0 开始，逐个无符号字节计算 (31 × h + 字节) % 7。忽略结尾的空字符。',
   'insert　新词接到桶头。同词新编号接到编号链尾。同词同号只保留第一次。',
   '新增返回 1，重复返回 0，分配失败返回 −1。后两种情况保留原表。',
   'search　只查目标桶，用 strcmp 核对词。找到返回原编号链的头指针，找不到返回 NULL。',
   '只需填写 intel/intel.c 的三个函数。打开「密报推演」看两条链如何变化。'];
  rows.forEach((v,i)=>txt(v,215,295+45*i,i?19:25,i===0?gold:i===5?mint:ivory,'left',song,500,845))
 }
 // 按真实收报帧播放。顺序扫描和链地址查找都要取全，计数仅含关键词比较。
 const openingMs=1000,reportMs=3000,compareMs=2000;
 let replay=null;
 function play(){
  replay={time:0,last:null,paused:false,skip:window.matchMedia('(prefers-reduced-motion: reduce)').matches};
  load()
 }
 function scroll(){
  const manual=()=>{resetLesson();step=current};
  if(!frames&&job){
   mid(failed?'读取失败，未使用示例代替你的结果。':'正在读取你的密报索引…',640,387,22,ivory);
   if(failed)button(535,453,210,45,'重新读取',refresh,true);
   return
  }
  const data=frames||examples,last=data.at(-1),now=performance.now();
  if(!replay.paused&&replay.last!==null)replay.time+=now-replay.last;
  replay.last=now;
  const time=replay.skip?Infinity:replay.time;
  const built=openingMs+data.length*reportMs,elapsed=time-built;
  const current=Math.min(data.length-1,Math.max(0,Math.floor((time-openingMs)/reportMs)));
  const width=417*(1-Math.pow(1-Math.min(1,time/openingMs),3));
  const ink='#452c1a',jade='#11524c',seal='#963618';
  const write=(s,x,y,size=18,color=ink,font=song)=>{
   c.fillStyle=color;c.font='600 '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
  };
  c.save();
  box(640-width,278,width*2,211,veil(223,0,1057,0,'#b88c56','#efd6a3','#f7e7bf','#efd6a3','#b88c56'));
  for(const x of [640-width,640+width]){
   box(x-7,267,14,233,veil(x-7,0,x+7,0,'#583723','#ce9350','#59301c'));
   for(const y of [274,486])box(x-8,y,16,6,'#ebc273')
  }
  c.beginPath();c.rect(649-width,278,Math.max(0,2*width-18),211);c.clip();
  write(frames?'斥候密报　·　你的 C 程序':'斥候密报　·　示例推演',640,301,23,ink,kai);
  line(258,320,1022,320,'#aa774a');
  if(elapsed<0){
   const i=current,{bucket,chain,added,lists}=data[i];
   const [word,id]=entries[i],fall=Math.min(1,Math.max(0,(time-openingMs-i*reportMs)/500));
   write('第 '+(i+1)+' / '+data.length+' 步',319,348);
   write(words[word]+'　'+num(id)+' 号',468,348-12*(1-fall),21,seal);
   write('→　'+bucket+' 号桶　→　'+(!added?'重复，保留原链':i===1?'同桶不同词，新词接到桶头':i===0?'建立关键词':'新编号接到链尾'),789,348,19,jade);
   for(let k=0;k<7;k++){
    const x=260+k*51,on=k===bucket;
    rim(x,386,43,40,on?seal:'#be9564',on?'#a14827':null,1,2);
    write(k,x+21,406,20,on?'#ffefca':ink)
   }
   write('同桶关键词',433,455,17);
   line(485,426,485,437,seal,2);line(485,437,626,437,seal,2);
   line(626,437,626,401,seal,2);write('→',634,400,22,seal);
   chain.forEach((key,k)=>{
    const x=703+152*k,color=key===word?seal:ink;
    if(k)write('→',x-76,400,22);
    write(words[key],x,400,21,color);write('↓',x,427,18,color);
    write(lists[key].map(num).join(' · '),x,455,16,color)
   })
  }else{
   const index=last.chain.indexOf(0),visits=index<0?last.chain:last.chain.slice(0,index+1);
   const count=Math.min(entries.length,Math.floor(elapsed/compareMs));
   const seen=Math.min(visits.length,count);
   line(640,330,640,446,'#b18758');
   write('顺序查找　'+count+' 次',442,347,21);
   write('哈希查找　'+seen+' 次',834,347,21,jade);
   entries.forEach(([word,id],i)=>{
    const x=283+i*45,hit=i<count&&word===0;
    rim(x,372,39,34,hit?jade:'#ba915d',hit?'#295e53':null,1,2);
    write(num(id),x+19,389,17,hit?'#fff2cf':ink)
   });
   write(count?'第 '+count+' 条　'+words[entries[count-1][0]]+(entries[count-1][0]===0?' · 匹配':' · 跳过'):'逐条查找「神农鼎」',443,429,18);
   write('神农鼎　→　'+last.bucket+' 号桶',835,386,19,jade);
   write(visits.slice(0,seen).map(k=>words[k]+(k===0?' ✓':' ×')).join('　→　')||'沿桶内的链查找',835,429,19,jade);
   write(count===entries.length?'去重后共 '+last.lists[0].length+' 封　　 '+last.lists[0].map(num).join('　→　'):'找齐所有相关密报，只计关键词比较次数。',640,466,19,seal)
  }
  c.restore();
  const done=elapsed>=entries.length*compareMs;
  if(!done){
   button(468,502,125,40,replay.paused?'继续':'暂停',()=>{
    replay.paused=!replay.paused;
    replay.last=null
   },false,17)
  }
  txt(done?'仅计关键词比较，不计建表、散列和去重。':replay.paused?'已暂停　空格走一步':'空格跳到对照结果',215,522,17,ivory);
  button(606,502,132,40,'逐封查看',manual,false,17);
  button(752,502,134,40,done?'重播':'看结果',done?play:()=>{replay.skip=true},false,17);
  button(900,502,161,40,'返回游戏',closeSheet,true,18)
 }
 function resetLesson(){replay=null;step=0;query=-1;if(failed)refresh();else load()}
 function advance(){
  if(!replay){step=(step+1)%entries.length;query=-1;return}
  if(!replay.paused){replay.skip=true;return}
  // 暂停时每次只前进一封或一次比较，停在文字落定的位置。
  const built=openingMs+entries.length*reportMs;
  if(replay.time<built){
   const next=Math.floor((replay.time-openingMs)/reportMs)+1;
   replay.time=Math.min(built,openingMs+next*reportMs+500)
  }else replay.time=built+(Math.floor((replay.time-built)/compareMs)+1)*compareMs
 }
 function lesson(){
  if(replay)return scroll();
  const {bucket,added,chain,lists}=(frames||examples)[step];
  const [word,id]=entries[step],sel=query<0?word:query;
  const color=frames?mint:gold;
  const source=frames?'你的 C 程序':failed?'调用失败 · 示例':job?'读取中 · 示例':'示例数据';
  txt(source,214,286,18,color);
  txt('第 '+(step+1)+' / '+entries.length+' 步　收到「'+words[word]+'」第 '+num(id)+' 号',450,286,20,ivory);
  txt(added?'已收录':'跳过重复',1062,286,19,added?mint:gold,'right');
  const cell=(x,y,w,label,on)=>{
   rim(x,y,w,39,on?mint:'#b79c67',on?'#164248':'#102937',1.4,4);
   mid(label,x+w/2,y+20,19,on?mint:ivory)
  };
  cell(215,314,108,bucket+' 号桶',true);
  chain.forEach((k,i)=>{
   const x=375+i*244,hit=sel===k;
   mid('→',x-(i?48:26),334,23,gold);
   cell(x,314,146,words[k],hit);
   mid('↓',x+23,367,19,gold);
   lists[k].forEach((v,j)=>{
    if(j)mid('→',x+j*75-15,401,17,gold);
    cell(x+j*75,381,46,num(v),hit&&(query>=0||v===id))
   })
  });
  txt('查找',216,454,19,gold);
  words.forEach((w,k)=>button(274+119*k,435,108,39,w,()=>{query=k},query===k,17));
  const order=chain.slice(0,chain.includes(sel)?chain.indexOf(sel)+1:chain.length);
  const note=query>=0?'比较 '+order.map(k=>words[k]).join(' → ')+(lists[sel].length?'，命中 '+lists[sel].length+' 封':'，未命中，返回 NULL'):
   !added?'同词同号，原链不变':step===1?'同桶不同词，船舶接到桶头':step===0?'第一封，建立关键词和编号链':step===7?'06 号也能同时归入另一个词':'同词新编号，接到链尾';
  txt(note,645,454,17,mint,'left',song,500,420);
  txt('横向看冲突，向下看密报。',215,519,18,ivory);
  button(480,498,197,42,'卷轴 · 查找对照',play,false,18);
  button(699,498,131,42,'上一步',step?()=>{step--;query=-1}:null,false,18);
  button(846,498,215,42,step===entries.length-1?'重新推演':'下一封  空格',advance,true,18)
 }
 return {reset,refresh,play,offer,reports,prompt,requirements,lesson,resetLesson,advance,
  complete(){if(!reviewing)finishTask(15)}}
}
