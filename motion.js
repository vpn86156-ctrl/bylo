'use strict';
const easeOut='cubic-bezier(.19,.85,.25,1)';
const easeSpring='cubic-bezier(.2,1.35,.35,1)';
function playMotion(node,frames,duration=380,delay=0,easing=easeOut){
 if(!node||!node.animate||!motion())return;
 return node.animate(frames,{duration,delay,easing,fill:'backwards'})
}
function cascade(selector,start=0,offset=15,interval=42,parent=main){
 if(!motion())return;
 let n=0;
 for(const el of $$(selector,parent)){
  const r=el.getBoundingClientRect();
  if(!r.height||r.top>innerHeight+50||r.bottom<0)continue;
  playMotion(el,[{opacity:0,translate:'0 '+offset+'px'},{opacity:1,translate:'0 0'}],440,start+n*interval);
  if(++n===12)break
 }
}
function enterPage(delay=0){
 if(!motion()||!active||route==='today'&&!$('.polaroid'))return;
 if(route==='today'){
  cascade('.lead > *',delay,16,48);
  playMotion($('.polaroid'),[{opacity:0,transform:'translate(18px,26px) rotate(14deg) scale(.93)'},{opacity:1,transform:getComputedStyle($('.polaroid')).transform}],650,delay+80);
  cascade('.homeGrid > *',delay+90,22,55);
 }else{
  cascade('.page > :not(.tileGrid,.profileGrid,.memGrid),.tileGrid > *,.profileGrid .paper,.memCard',delay,18,44)
 }
}
function pageChange(next,swap){
 const position=key=>['today','album','stats','more','user'].includes(key)?['today','album','stats','more','user'].indexOf(key):5;
 const direction=position(next)<position(route)?-1:1;
 root.style.setProperty('--step',direction);
 if(!document.startViewTransition){
  swap();enterPage();return
 }
 // Transition the shared navigation and let new elements settle independently.
 const change=document.startViewTransition(()=>{swap();enterPage(70)});
 change.ready.catch(()=>{});
}
function changePanel(selector,n=1){
 const el=$(selector);
 if(!el||!motion())return;
 playMotion(el,[{opacity:.15,translate:32*Math.sign(n)+'px 0'},{opacity:1,translate:'0 0'}],355)
}
function celebrate(el,i){
 if(!motion()||!el)return;
 const faceEl=$('.face',el);
 playMotion(faceEl,[{scale:1,rotate:'0deg'},{scale:.85,rotate:'-6deg',offset:.19},{scale:1.16,rotate:'6deg',offset:.54},{scale:1,rotate:'0deg'}],490,0,'ease-in-out');
 if(i<2)return;
 const reach=faceEl.clientWidth*.91;
 for(let j=0;j<7;j++){
  const p=document.createElement('i'),theta=(j-3)*.65;
  p.className='fleck';p.setAttribute('aria-hidden','true');
  p.style.setProperty('--burst',j%2?colors[i]:'#f6aa45');
  el.append(p);
  const x=Math.sin(theta)*reach,y=-Math.cos(theta)*reach;
  const a=playMotion(p,[
    {opacity:0,transform:'translate('+x*.42+'px,'+y*.42+'px) scale(.2)'},
    {opacity:1,offset:.24},
    {opacity:0,transform:'translate('+x+'px,'+y+'px) rotate(130deg) scale(.55)'}
  ],520,80+j*9,'cubic-bezier(.2,.6,.35,1)');
  if(a)a.onfinish=a.oncancel=()=>p.remove();else p.remove()
 }
}
function savedMotion(state){
 if(!motion())return;
 const photo=$('.polaroid');
 if(photo&&!state){
  photo.classList.add('developed');
  playMotion(photo,[{scale:.93,rotate:'-4deg'},{scale:1,rotate:'0deg'}],570,0,easeSpring);
 }
 const marked=$('.day.selected')||$('.cell.current')||$('.metric.current');
 playMotion(marked,[{scale:.91},{scale:1}],410,65,easeSpring)
}
function closeWithMotion(){
 if(!motion())return closeNow();
 if(modal.classList.contains('exiting'))return;
 const narrow=matchMedia('(max-width:680px)').matches;
 const a=playMotion(modal,[{opacity:1,transform:'none'},{opacity:0,transform:narrow?'translateY(45px)':'translateY(9px) scale(.97)'}],185,0,'ease-in');
 if(!a)return closeNow();
 modal.classList.add('exiting');
 a.onfinish=()=>{if(modal.open&&modal.classList.contains('exiting'))closeNow()}
}
function turnPage(direction){
 const sheet=$('.reader .sheet');
 if(!sheet||!motion())return;
 playMotion(sheet,[
  {transform:'perspective(900px) translateX('+direction*65+'px) rotateY('+direction*-7+'deg)',opacity:.12},
  {transform:'perspective(900px) translateX(0) rotateY(0)',opacity:1}
 ],380);
 cascade('.memImage,.story,.quote',38,10,35,sheet)
}
function dragPage(el,fn){
 let startX,startY,dx,swiping=false;
 function reset(){
  if(swiping&&el.isConnected)playMotion(el,[{translate:el.style.translate},{translate:'0 0'}],295);
  el.style.translate='';swiping=false;startX=null
 }
 el.addEventListener('touchstart',e=>{
  if(e.touches.length!==1)return reset();
  startX=e.touches[0].clientX;startY=e.touches[0].clientY;dx=0
 },{passive:true});
 el.addEventListener('touchmove',e=>{
  if(startX==null||e.touches.length!==1)return;
  dx=e.touches[0].clientX-startX;
  const y=e.touches[0].clientY-startY;
  if(!swiping&&Math.abs(y)>10&&Math.abs(dx)<Math.abs(y)*1.3)return reset();
  if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(y)*1.5)swiping=true;
  if(swiping&&motion())el.style.translate=65*Math.tanh(dx/140)+'px 0'
 },{passive:true});
 el.addEventListener('touchcancel',reset,{passive:true});
 el.addEventListener('touchend',e=>{
  if(startX==null)return;
  const x=e.changedTouches[0].clientX-startX,y=e.changedTouches[0].clientY-startY;
  if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.5)fn(x>0?-1:1);
  reset()
 },{passive:true})
}
// Interpolate disclosure height while retaining native summary keyboard controls.
const folds=new WeakMap();
document.addEventListener('click',e=>{
 const summary=e.target.closest('summary');if(!summary||!motion()||!summary.animate)return;
 const box=summary.parentNode;
 e.preventDefault();
 const previous=folds.get(box),from=box.getBoundingClientRect().height,opening=previous?!previous.opening:!box.open;
 if(previous)previous.anim.cancel();
 box.open=opening;
 const to=box.getBoundingClientRect().height;
 box.open=true;
 box.style.overflow='hidden';
 const anim=playMotion(box,[{height:from+'px'},{height:to+'px'}],opening?340:235);
 folds.set(box,{opening,anim});
 anim.onfinish=()=>{
  if(folds.get(box)?.anim!==anim)return;
  box.open=opening;box.style.overflow='';folds.delete(box)
 }
});
