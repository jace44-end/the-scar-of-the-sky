// 主线行记。任务名与界面留在游戏里，谁在栈顶、还有哪些未完成，取自第 11 题的 C 输出。
const missionBook=(()=>{
 const names=['','救出师父','拜见公山师伯','前往雷夏泽','治好师伯','向师伯母求教','用神农鼎炼药','前往拓拔部落'];
 const notes=['','回伏魔山，设法封印饕餮。','去竹屋，替师父求援。','沿江北向西北走。','带药回雷夏泽，驱散剑气。','弄清师伯的伤该如何医治。','照师伯母的方子炼出解药。','向族人打听神农鼎的下落。'];
 let opened=0,step=0;
 // 同一场景可反复回看。只在交接点变化时按事件前缀重放，旧档也能重建。
 // 每次取回一批真实的 C 结果，前进和回看对白不重复接取。
 let key='';
 async function sync(events,force=false){
  const version=JSON.stringify(events);
  if(!force&&version===key&&stats.mission)return true;
  if(!practicum.tasksReady){
   if(stats.mission?.version!==version)delete stats.mission;
   return false
  }
  const result=await practicum.runTasks({op:'tasks',events});
  if(!result){
   // 交接未成功时保留原栈。切回先前对白时不要显示之后的目标。
   if(!force&&stats.mission?.version!==version)delete stats.mission;
   return false
  }
  key=version;
  stats.mission={version,...result[result.length-1]};
  return true
 }
 function reset(){key=''}
 function show(){until=0;opened=performance.now();hot=[];overlay='missions';fx('paper',.1)}
 function hud(offer){
  if(overlay)return;
  if(offer)button(1032,26,216,49,'接过地图与药方',next,true,20);
  const id=stats.mission?.current;
  if(!names[id])return;
  const hover=area(32,26,305,48,show);
  rim(32,26,305,48,hover?ivory:'#d2b783bd',hover?'#19444cf7':'#0b242dda',1,6);
  diamond(54,50,5);txt('主线',70,50,19,gold,'left',kai);
  line(121,37,121,63,'#c9a4658e');
  txt(names[id],138,50,21,ivory,'left',kai);txt('›',317,49,22,gold,'center',sans)
 }
 function draw(){
  hot=[];box(0,0,W,H,'#020d16ad');
  const {current,tasks}=stats.mission;
  const age=(performance.now()-opened)/1000;
  const instant=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rowH=min(64,220/max(1,tasks.length-1));
  rim(244,65,792,590,gold,veil(0,65,0,655,'#18383afc','#081d28fc'),1.5,15);
  rim(253,74,774,572,'#ba9c6766',null,1,10);
  for(const x of [272,1008])for(const y of [93,627])diamond(x,y,4);
  mid('雷夏泽　·　主线行记',640,115,23,gold,kai);
  line(304,148,976,148,'#c7ad7d7f');diamond(640,148,5);
  // 从最早的心愿逐层写到最紧迫的一件事。最上面一行由 C 返回的 current 决定。
  for(let j=0;j<tasks.length;j++){
   const i=tasks.length-1-j,id=tasks[j],active=id===current;
   const p=instant?1:ease(clamp((age-j*.15)/.36));
   const y=active?211:332+(i-1)*rowH;
   c.save();c.globalAlpha=p;c.translate(0,(1-p)*9);
   if(!active)line(348,y-39,348,y,'#c9a977ad',1.5);
   if(active){
    rim(303,170,674,114,'#d5b678',veil(303,0,977,0,'#2d5a56','#143535'),1.1,9);
    halo(348,y,28,'#ffc57170');diamond(348,y,10);diamond(348,y,4,'#764526');
    txt('眼下',392,y,22,gold,'left',kai);
    txt(names[id],493,y,32,ivory,'left',kai);
    txt(notes[id],493,y+42,20,mint);
   }else{
    diamond(348,y,6,'#c3a576');diamond(348,y,3,'#142c32');
    txt(names[id],392,y,24,ivory,'left',kai);
    txt(notes[id],946,y,18,'#c1d6cb','right');
   }
   c.restore()
  }
  if(stats.leixiaRecipe)mid('已收入行囊　·　往拓拔部落地图　／　药方',640,523,19,gold);
  line(304,550,976,550,'#c7ad7d7f');
  if(stats.leixiaRecipe)button(534,575,212,49,'查看药方',()=>practicum.open(17),false,20);
  button(stats.leixiaRecipe?299:400,575,212,49,'查看练习',()=>practicum.open(11),false,20);
  button(stats.leixiaRecipe?769:668,575,212,49,'收好行记',closeSheet,true,20)
 }
 function prompt(){
  mid('师伯母递来地图和药方。先往北打听鼎的下落，再照方炼药。',640,326,21,ivory);
  mid('请把两件事按先后记下，别忘了师伯和师父还在等你。',640,365,21,ivory);
  button(410,414,213,53,'查看任务  K',()=>practicum.open(11),true);
  button(658,414,213,53,'暂不收下',closeSheet)
 }
 function requirements(){
  txt('栈　·　完成眼前的事，再接下新的嘱托',215,299,25,gold);
  txt('int update_tasks(TaskStack *s, int done, const int next[], int n)',215,346,21,ivory,'left',sans);
  const rows=[
   'done 为 0 时不出栈，否则只能完成栈顶。新任务优先，next[0] 必须最先执行。',
   '编号 1 至 64，不能与本批或操作前的任何任务重复。交接后最多 16 项。',
   '成功返回新栈顶，空栈返回 0。失败返回 −1，整份行记不变。n 为 0 可传 NULL。',
   '在 stack/stack.c 实现。要求 O(size + n) 时间，具体约定见 stack.h。'
  ];
  rows.forEach((s,i)=>txt(s,215,396+i*42,19,i===3?mint:ivory,'left',song,500,852))
 }
 const example=[
  [[1,4,5],'交接之前','先向师伯母求教。救师父和治好师伯都还没完成。'],
  [[1,4],'完成 5','确认整批合法后，先移走栈顶。'],
  [[1,4,6],'记下 6','后做的炼药先放进去，给眼前的任务留出栈顶。'],
  [[1,4,6,7],'记下 7','返回 7。先去拓拔部落打听下落。'],
  [[1,4,6],'完成 7 后','假设已打听到下落，炼药自然回到栈顶。']
 ];
 function lesson(){
  const [ids,title,body]=example[step];
  txt('交接推演　·　'+(step+1)+' / '+example.length,215,292,23,gold);
  txt(step===4?'done = 7　　 n = 0':'done = 5　　 next = [7, 6]',1062,292,19,ivory,'right',sans);
  for(let i=0;i<4;i++){
   const id=ids[i],top=i===ids.length-1,y=497-i*48;
   rim(225,y-20,249,40,top?gold:'#526a70',top?'#28524d':'#0e252e',1,4);
   if(id)txt(id+'　'+names[id],246,y,19,top?ivory:'#bad2cf');
   if(top)txt('← 栈顶',486,y,18,gold)
  }
  txt(title,605,362,26,gold,'left',kai);
  [body.slice(0,19),body.slice(19)].forEach((s,i)=>txt(s,605,408+i*32,20,ivory));
  button(604,478,165,47,'上一步',step?()=>step--:null,false,19);
  button(795,478,202,47,step===example.length-1?'重新推演':'下一步',()=>step=(step+1)%example.length,true,19)
 }
 return {reset,sync,hud,show,draw,prompt,requirements,lesson,resetLesson(){step=0}}
})();
