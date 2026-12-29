// 陪写只读讲解与示例；翻页、写代码提示和测试反馈不改动学生源码。
function createCourseTutors(_bar, stage, panel, highlight, actions) {
 const prefix='tzh.tutor.v1.';
 const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const store=(key,value)=>{try{localStorage.setItem(key,String(value))}catch{}};
 let steps=[],key='',index=0,shown=false,locked=true;
 panel.innerHTML=[
  '<div class="ct-step-head">',
   '<div class="ct-context"><img src="ui/lesson.svg" alt=""><span class="ct-kicker">详细讲解</span><span class="ct-count"></span><code></code></div>',
   '<button type="button" class="ct-write">去写代码<img src="ui/arrow.svg" alt=""></button>',
  '</div>',
  '<progress aria-label="当前陪写步骤"></progress>',
  '<div class="ct-reading" tabindex="0" aria-label="本步讲解与完整代码">',
   '<p class="ct-report" role="status" hidden></p>',
   '<section class="ct-step-card" aria-labelledby="ct-step-title">',
    '<h2 id="ct-step-title"></h2><div class="ct-body"></div>',
   '</section>',
   '<section class="ct-code-card" aria-labelledby="ct-code-title">',
    '<div class="ct-code-head"><span id="ct-code-title">本步完整代码</span><img src="ui/snippet.svg" alt=""></div>',
    '<pre class="ct-snippet"><code></code></pre>',
   '</section>',
  '</div>',
  '<div class="ct-nav">',
   '<button type="button" class="ct-prev">上一步</button>',
   '<div class="ct-step-picker">',
    '<button type="button" class="ct-step-trigger" aria-haspopup="listbox" aria-controls="ct-step-list" aria-expanded="false">',
     '<span class="ce-exercise-label">跳到陪写步骤</span><img class="ce-picker-chevron" src="ui/picker-chevron.svg" alt="">',
    '</button>',
    '<div class="ce-picker-panel ct-step-menu" hidden>',
     '<div id="ct-step-list" role="listbox" aria-label="陪写步骤" tabindex="0"></div>',
     '<div class="ce-picker-footer"><span class="ct-step-total"></span><span>↑↓ 选择 · ↵ 跳转</span></div>',
    '</div>',
   '</div>',
   '<button type="button" class="ct-next">下一步</button>',
  '</div>'
 ].join('');
 stage.innerHTML=[
  '<div class="ct-stage-head"><span class="ct-person-name">于小雪</span><span>课业陪写</span></div>',
  '<div class="ct-frame" role="img" aria-label="于小雪 · 讲解重点"></div>',
  '<div class="ct-stage-foot"><span class="ct-stage-activity">正在为你讲解</span><span class="ct-stage-step"></span></div>'
 ].join('');
 stage.dataset.person=panel.dataset.person='xue';
 const $=selector=>panel.querySelector(selector);
 const body=$('.ct-body'),reader=$('.ct-reading');
 const prev=$('.ct-prev'),next=$('.ct-next'),frame=stage.querySelector('.ct-frame');
 const picker=$('.ct-step-picker'),trigger=$('.ct-step-trigger'),menu=$('.ct-step-menu'),list=$('#ct-step-list');
 const label=trigger.querySelector('.ce-exercise-label');
 let focusedStep=0;
 const poses={detail:['explain','讲解重点'],write:['code','执笔示范'],pass:['praise','为你喝彩'],fail:['encourage','抬手鼓励']};
 const pictures=new Map();
 function portrait(mode){
  const [name,label]=poses[mode];
  if(!pictures.size){
   for(const [pose] of Object.values(poses)){
    const image=new Image();image.alt='';image.draggable=false;image.hidden=true;
    image.src='tutor-xue-full-'+pose+'.webp';
    pictures.set(pose,image);frame.append(image);
   }
  }
  for(const [pose,image] of pictures)image.hidden=pose!==name;
  frame.dataset.pose=name;
  frame.setAttribute('aria-label','于小雪 · '+label);
  stage.querySelector('.ct-stage-activity').textContent=mode==='pass'?'测试通过':mode==='fail'?'一起看看运行结果':mode==='write'?'轮到你动手啦':'正在为你讲解';
 }
 function visible(open){
  if(open===shown)return;
  shown=open;stage.hidden=!open;
  if(open)portrait('detail');
  else closeStepPicker();
 }
 function lock(busy){
  locked=busy;$('.ct-write').disabled=busy;
  next.disabled=busy&&index===steps.length-1;
 }
 function setStep(n){
  if(n<0||n>=steps.length)return;
  index=n;store(key,n);paint();
 }
 prev.onclick=()=>setStep(index-1);
 next.onclick=()=>index===steps.length-1?actions.run():setStep(index+1);
 function closeStepPicker(restoreFocus=false){
  if(menu.hidden)return;
  menu.hidden=true;
  trigger.setAttribute('aria-expanded','false');
  if(restoreFocus)trigger.focus({preventScroll:true});
 }
 function focusStep(n){
  list.children[focusedStep]?.removeAttribute('data-focused');
  focusedStep=n;
  const row=list.children[n];
  row.dataset.focused='true';
  list.setAttribute('aria-activedescendant',row.id);
  row.scrollIntoView({block:'nearest'});
 }
 function fitStepMenu(){
  const available=$('.ct-nav').getBoundingClientRect().top-panel.getBoundingClientRect().top;
  menu.style.setProperty('--ct-menu-space',Math.max(0,available)+'px');
 }
 function openStepPicker(){
  if(!steps.length)return;
  fitStepMenu();
  menu.hidden=false;
  trigger.setAttribute('aria-expanded','true');
  list.focus({preventScroll:true});
  focusStep(index);
 }
 function selectStep(n){
  closeStepPicker(true);
  setStep(n);
 }
 function handleKey(event){
  const {key,target}=event;
  if(menu.hidden){
   if(target!==trigger||!['ArrowDown','ArrowUp'].includes(key))return false;
   event.preventDefault();
   openStepPicker();
   return true;
  }
  if(key==='Escape'){
   event.preventDefault();
   closeStepPicker(true);
   return true;
  }
  if(target!==list||event.ctrlKey||event.metaKey||event.altKey)return false;
  const last=steps.length-1;
  const destination={ArrowDown:Math.min(focusedStep+1,last),ArrowUp:Math.max(focusedStep-1,0),Home:0,End:last}[key];
  if(destination!==undefined)focusStep(destination);
  else if(key==='Enter'||key===' ')selectStep(focusedStep);
  else return false;
  event.preventDefault();
  return true;
 }
 trigger.onclick=()=>menu.hidden?openStepPicker():closeStepPicker(true);
 list.onmousedown=event=>{if(event.target.closest('[role="option"]'))event.preventDefault()};
 list.onclick=event=>{
  const row=event.target.closest('[data-step]');
  if(row)selectStep(Number(row.dataset.step));
 };
 picker.addEventListener('focusout',event=>{
  if(!picker.contains(event.relatedTarget))closeStepPicker();
 });
 window.addEventListener('pointerdown',event=>{
  if(!picker.contains(event.target))closeStepPicker();
 },true);
 window.addEventListener('resize',()=>{if(!menu.hidden)fitStepMenu()});
 $('.ct-write').onclick=()=>{portrait('write');actions.write()};
 function load(doc){
  closeStepPicker();
  steps=doc.tutorial||[];key=prefix+doc.exercise;
  const saved=Number(read(key));
  index=Number.isInteger(saved)&&saved>=0&&saved<steps.length?saved:0;
  list.replaceChildren();
  list.removeAttribute('aria-activedescendant');
  for(const [i,step] of steps.entries()){
   const row=add(list,'div','','ce-picker-option');
   row.id='ct-step-option-'+(i+1);
   row.dataset.step=i;
   row.setAttribute('role','option');
   add(row,'span',String(i+1).padStart(2,'0'),'ce-picker-number');
   const name=add(row,'span',step.title,'ce-picker-name');
   name.title=step.title;
   add(row,'span','当前','ce-picker-option-status');
   const tick=add(row,'span','','ce-picker-tick');
   tick.innerHTML='<img src="ui/picker-check.svg" alt="">';
  }
  $('.ct-step-total').textContent='共 '+steps.length+' 步';
  paint();
 }
 function add(parent,tag,text,cls=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
 }
 function paint(){
  const step=steps[index],count=steps.length;
  $('.ct-step-card').hidden=!step;$('.ct-code-card').hidden=!step?.code;
  $('.ct-report').hidden=true;body.replaceChildren();
  prev.disabled=index===0;next.disabled=locked&&index===count-1;
  next.textContent=index===count-1?'运行程序':'下一步';
  trigger.disabled=!step;
  label.textContent=step?(index+1)+' · '+step.title:'暂无陪写步骤';
  for(const [i,row] of Array.from(list.children).entries()){
   const selected=i===index;
   row.setAttribute('aria-selected',String(selected));
   row.querySelector('.ce-picker-option-status').hidden=!selected;
   row.querySelector('.ce-picker-tick').hidden=!selected;
  }
  $('.ct-count').textContent=count?(index+1)+' / '+count:'';
  $('.ct-context code').textContent=step?.fn||'';
  $('progress').max=count||1;$('progress').value=step?index+1:0;
  stage.querySelector('.ct-stage-step').textContent=count?(index+1)+' / '+count:'';
  if(!step){
   $('.ct-report').hidden=false;
   $('.ct-report').textContent='请重新打开本题，读取陪写内容。';return;
  }
  $('h2').textContent=step.title;
  add(body,'p',step.guide);
  if(step.example)add(body,'p',step.example,'ct-case');
  if(step.why)add(body,'p',step.why,'ct-reason');
  // 多行示例的逐行解释放在代码前，所有代码行始终展开。
  const notes=[...new Set(step.notes||[])].filter(note=>note&&![step.guide,step.example,step.why].includes(note));
  if(notes.length){
   const list=add(body,'ol','','ct-code-notes');
   for(const note of notes)add(list,'li',note);
  }
  $('.ct-snippet code').innerHTML=highlight(step.code||'');
  reader.scrollTop=0;
  if(shown)portrait('detail');
 }
 function report(result){
  if(!shown||!steps.length||result.state==='running')return;
  const ok=result.state==='passed',reply=$('.ct-report');
  reply.hidden=false;reply.dataset.ok=String(ok);
  reply.textContent=ok?'每组都通过啦！回到游戏，看看你写的代码有什么变化吧。':'我们从运行结果里的第一处提示看起。先改一个地方，保存后再试。';
  portrait(ok?'pass':'fail');reader.scrollTop=0;
 }
 for(const type of ['copy','cut','dragstart'])panel.addEventListener(type,event=>event.preventDefault());
 return {load,lock,visible,report,handleKey};
}
