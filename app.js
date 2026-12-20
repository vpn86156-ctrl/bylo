'use strict';
const $=(s,el=document)=>el.querySelector(s),$$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const root=document.documentElement,body=document.body,main=$('#main'),modal=$('#modal');
const esc=str=>String(str??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const button=(act,txt,icon='',cls='btn',attr='')=>`<button type="button" class="${cls}" data-act="${act}" ${attr}>${icon?ic(icon):''}${txt}</button>`;
const iconBtn=(act,icon,label,cls='iconBtn',attr='')=>button(act,'',icon,cls,`title="${esc(label)}" aria-label="${esc(label)}" ${attr}`);
const heading=(icon,title,sub='')=>`<div class="pageHead"><div class="label">${ic(icon)} Было</div><h1>${title}</h1>${sub?'<p>'+sub+'</p>':''}</div>`;
const field=(label,inside)=>`<label class="field"><span>${label}</span>${inside}</label>`;
const blank=(icon,title,desc,btn='')=>`<div class="blank"><span>${ic(icon,32)}</span><h3>${title}</h3><p>${desc}</p>${btn}</div>`;
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const now=()=>iso(new Date()),dateOf=s=>new Date(s+'T12:00:00'), shift=(s,n)=>{let d=dateOf(s);d.setDate(d.getDate()+n);return iso(d)};
const fmt=(s,options)=>dateOf(s).toLocaleDateString('ru-RU',options),short=s=>fmt(s,{day:'numeric',month:'long'}),full=s=>short(s)+' '+s.slice(0,4);
const cap=s=>s[0].toUpperCase()+s.slice(1),weekDay=s=>cap(fmt(s,{weekday:'long'})),dayNum=s=>Math.floor(Date.parse(s)/86400000);
const plural=(n,a='день',b='дня',c='дней')=>n+' '+(n%100>=11&&n%100<=14?c:n%10===1?a:n%10>=2&&n%10<=4?b:c);
const dark=()=>root.dataset.theme==='dark',motion=()=>root.dataset.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
let today=now(),db={},route='today',weekOffset=0,active=false,busy=false,dirty=false,unbind=null,toastTimer,ctxSound;
const prefs=()=>db.prefs||{},days=()=>Object.keys(db).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort(),photos=()=>days().filter(k=>db[k].photo);
const allOf=prefix=>Object.values(db).filter(x=>x.id?.startsWith(prefix+':')).sort((a,b)=>b.created.localeCompare(a.created));
const streak=()=>{let k=db[today]?today:shift(today,-1),n=0;while(db[k]){n++;k=shift(k,-1)}return n};
const metrics={energy:'Энергия',stress:'Стресс',focus:'Продуктивность',health:'Самочувствие',score:'Оценка дня'};
const prompts=['Какой момент дня хочется запомнить?','Что сегодня заставило тебя улыбнуться?','Что сегодня получилось лучше, чем ты ожидал?','Какая мелочь сделала этот день особенным?','О чём сегодня хотелось рассказать друзьям?','Что нового ты узнал о себе?','Какой разговор запомнился больше всего?','Каким был самый тихий момент дня?','Что ты хочешь забрать из этого дня в завтра?','Что сегодня удивило тебя?','Что помогло тебе отдохнуть?','Каким одним словом ты опишешь этот день?','Кого сегодня хочется поблагодарить?','Что сегодня было самым трудным?','Какой запах напоминает тебе об этом дне?','Что ты сегодня сделал впервые?','Что тебе хочется повторить завтра?','Какую фразу ты запомнил сегодня?','Когда сегодня ты чувствовал себя собой?','Что сегодня было важнее всего?','Что ты увидел по дороге домой?','Какая мысль вертелась в голове весь день?','Какое маленькое решение изменило твой день?','Что бы ты сказал себе с утра?','Что сегодня придало тебе сил?','О чём сегодня мечталось?','Какая встреча оказалась кстати?','Чему ты сегодня посвятил больше всего времени?','Какой цвет больше всего подходит этому дню?','Чем ты сегодня гордишься?','Что ты хочешь оставить в этом дне?'];
const promptFor=k=>db[k]?.question||prompts[(dayNum(k)-dayNum('2026-12-20')+3100000+1)%prompts.length];
function toast(s){let el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3100)}
function tap(){
 if(!prefs().sound)return;
 try{
  let a=ctxSound??=new AudioContext(),o=a.createOscillator(),g=a.createGain(),t=a.currentTime;
  o.frequency.setValueAtTime(380,t);o.frequency.exponentialRampToValueAtTime(110,t+.045);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.085,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+.064);
  o.connect(g).connect(a.destination);o.start();o.stop(t+.07)
 }catch{}
}
const handlers={};
window.addEventListener('beforeunload',event=>{if(dirty||busy){event.preventDefault();event.returnValue=true}});
function animateIn(el){
 if(el&&motion())el.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.15,.7,.2,1)'})
}
document.addEventListener('click',async e=>{
 const target=e.target.closest('[data-act]');if(!target||target.disabled)return;
 const [action,...params]=target.dataset.act.split(' ');
 if(busy&&action!=='stop')return;
 tap();
 try{await handlers[action](...params)}catch(err){console.error(err);toast(err.message||'Попробуй ещё раз')}
});
function cleanup(){if(unbind)unbind();unbind=null;dirty=false}
function closeNow(){modal.classList.remove('exiting');modal.getAnimations?.().forEach(a=>a.cancel());body.append($('#toast'));cleanup();modal.close();modal.innerHTML='';body.classList.remove('inDialog')}
function closeDialog(){
 if(busy||!modal.open)return;
 if(dirty&&!confirm('Закрыть без сохранения изменений?'))return;
 closeWithMotion()
}
modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
modal.addEventListener('click',e=>{if(e.target===modal)closeDialog()});
function popup(html,cls=''){
 cleanup();
 modal.className=cls;
 body.append($('#toast'));modal.innerHTML='<section class="sheet">'+iconBtn('close','x','Закрыть','iconBtn close')+html+'</section>';
 modal.append($('#toast'));body.classList.add('inDialog');if(!modal.open)modal.showModal();
 if(cls==='editor')cascade('.photoEdit,.field,.moods,.scale,details',30,11,30,modal);
 modal.scrollTop=0;$('.close',modal)?.focus({preventScroll:true});
}
async function save(id,value,add,remove){
 busy=true;
 try{
   await vault.save(id,value,add,remove);
   if(value)db[id]=value;else delete db[id];
 }finally{busy=false}
}
const setPrefs=changes=>save('prefs',{...prefs(),...changes});
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),90000)
}
function intro(replay=false){
 const el=$('#intro');if(!motion()||!replay&&localStorage.intro==='off')return;
 el.hidden=false;
 el.innerHTML=`<div class="introArt"></div><div class="cinema"><div class="snap"><div></div><b>Было</b></div></div><div class="shutter"></div>${button('skip','Пропустить','','skip')}`;
 el.className='running';
 clearTimeout(intro.reveal);intro.reveal=setTimeout(()=>enterPage(),2120)
 clearTimeout(intro.timer);intro.timer=setTimeout(handlers.skip,2700)
}
handlers.skip=()=>{let el=$('#intro');if(el.hidden)return;clearTimeout(intro.reveal);if(el.contains(document.activeElement))enterPage();el.hidden=true;el.innerHTML='';el.className=''};
const nav=[['today','Сегодня'],['album','Воспоминания'],['stats','Статистика'],['more','Ещё']];
const titles={today:'Сегодня',album:'Воспоминания',stats:'Статистика',more:'Ещё',user:'Профиль',letter:'Письма в будущее',heart:'Мечты',globe:'Карта воспоминаний',film:'Фильм',year:'Итоги года'};
function header(){
 let cur=nav.some(([n])=>n===route)?route:route==='user'?'user':'more';
 $('header').innerHTML=`<div class="container topbar">
 ${button('go today','<img width="40" height="40" src="icon.svg" alt="">Было','','brand')}
 <nav aria-label="Разделы">${nav.map(([key,label],i)=>button('go '+key,'<span>'+label+'</span>',key,'navItem '+(key===cur?'current':''),key===cur?'aria-current="page"':'')+(i===1?iconBtn('edit '+today,'plus','Запись за сегодня','quick'):'' )).join('')}</nav>
 <div class="tools">${installed?'':button('install','<span>Установить</span>','download','install','aria-label="Установить приложение"')}
 ${iconBtn('theme',dark()?'sun':'moon',dark()?'Светлая тема':'Тёмная тема')}${button('go user',prefs().avatar?'<img alt="" src="'+esc(prefs().avatar)+'">':'','','avatar','aria-label="Профиль и настройки"')}</div></div>`;
 $('meta[name=theme-color]').content=dark()?'#201f24':'#faf8f3'
}
function render(){
 if(!active)return;
 header();document.title=titles[route]+' · Было';
 const pages={today:home,album:albumPage,stats:statsPage,more:morePage,user:profilePage,letter:lettersPage,heart:wishesPage,globe:mapPage,film:filmPage,year:yearPage};
 main.innerHTML=pages[route]();
 if(route==='globe')bindMap();
 if(route==='user')offlineLabel();
 if(route==='album')bindSearch()
}
function go(next,back=false){
 if(!Object.hasOwn(titles,next))next='today';
 if(modal.open)closeNow();
 const same=route===next;
 if(next==='today')weekOffset=0;
 if(!back&&location.hash!=='#'+next)history.pushState(null,'','#'+next);
 const swap=()=>{route=next;render();scrollTo(0,0)};
 if(motion()&&!same)pageChange(next,swap);else swap()
}
addEventListener('popstate',()=>{if(!active)return;if(busy){history.pushState(null,'','#'+route);return}if(modal.open){closeDialog();history.pushState(null,'','#'+route)}else go(location.hash.slice(1),true)});
function moodBar(val,action){
 return '<div class="moods">'+moods.map((name,i)=>button(action+' '+i,face(i)+'<span>'+name+'</span>','','mood','aria-pressed="'+(val===i)+'"')).join('')+'</div>'
}
function home(){
 const d=db[today]||{},q=promptFor(today),count=streak(),lastYear=(+today.slice(0,4)-1)+today.slice(4);
 let due=allOf('letter').filter(l=>l.date<=today&&!l.read);
 return `<section class="hero">
 <div class="scenery"></div><div class="glow"></div><div class="dust">${Array.from({length:15},(_,i)=>'<i style="left:'+((i*37)%99)+'%;animation-delay:-'+i*1.7+'s;animation-duration:'+(9+i%7)+'s"></i>').join('')}</div>
 <div class="container heroInside">
 <div class="lead">
 <div class="weekday">${weekDay(today)}<span></span>${today.slice(0,4)}</div>
 <h1>${short(today)}${scribble}</h1>
 <p>${d.text?esc(d.text):'Каким запомнится этот день?'}</p>
 ${button((d.text?'view ':'edit ')+today,d.text?'Открыть запись':'Добавить запись',d.text?'book':'plus','primary heroBtn')}
 </div>
 <button class="polaroid" data-act="${d.photo?'view':'edit'} ${today}" aria-label="${d.photo?'Посмотреть':'Добавить'} фото дня">
 <span class="tape"></span><span class="picture">${d.thumb?'<img alt="" src="'+esc(d.thumb)+'">':'<span class="focusBox"></span><span class="take">'+ic('camera',32)+'</span>'}</span>
 <span class="caption">Фото дня ${handheart}</span>
 <svg class="rays" viewBox="0 0 64 66" fill="none" stroke="#fffdf3" stroke-width="5" stroke-linecap="round"><path d="M7 29Q10 19 11 8M23 39Q32 26 45 14M34 54l23-7"/></svg>
 </button></div>
 <svg class="tear" viewBox="0 0 1200 20" preserveAspectRatio="none"><path fill="currentColor" d="${edge()}"/></svg></section>
 <div class="container homeGrid">
 ${due.length?button('go letter','Есть письма, которые уже можно открыть · '+due.length,'letter','notice'):''}
 ${db[lastYear]?button('view '+lastYear,'Ровно год назад · '+full(lastYear),'clock','notice'):''}
 <section class="paper feeling"><div class="row"><h2>Как ты сегодня?</h2>${iconBtn('state','sliders','Все показатели состояния','tune')}</div>${moodBar(d.mood,'mood')}</section>
 <section class="paper question">${plane}<div class="label">${ic('spark',22)} Вопрос дня</div><h2>${esc(q)}</h2>
 ${button('answer',d.answer?'Мой ответ':'Ответить','pen','writeLink')}</section>
 <section class="weekArea"><div class="row"><div class="inline"><h2>Моя неделя</h2><span class="streak">${ic('flame',18)}${plural(count)} подряд</span></div>
 ${button('go album','Календарь','calendar','textBtn')}</div><div id="week">${week()}</div></section>
 </div>`
}
function edge(){let a='M0 10';for(let i=2;i<=1200;i+=2)a+='L'+i+' '+Math.round(9+Math.sin(i*.022)*3+Math.sin(i*.18)*1.3+Math.cos(i*17)*2.1);return a+'V21H0Z'}
function week(){
 let start=shift(today,-((dateOf(today).getDay()+6)%7)+weekOffset*7);
 return iconBtn('week -1','left','Предыдущая неделя')+'<div class="weekDays">'+Array.from({length:7},(_,i)=>{
 const k=shift(start,i),d=db[k],txt=`<span>${cap(fmt(k,{weekday:'short'}))}</span><b>${+k.slice(-2)}</b>${d?.thumb?'<img alt="" src="'+esc(d.thumb)+'">':d?.mood!=null?face(d.mood):ic(d?'book':k<=today?'plus':'minus',16)}`;
 return button((d?'view ':'edit ')+k,txt,'','day '+(k===today?'selected':''),'title="'+full(k)+'" '+(k>today?'disabled':''))
 }).join('')+'</div>'+iconBtn('week 1','right','Следующая неделя','iconBtn',weekOffset===0?'disabled':'')
}
Object.assign(handlers,{
 close:closeDialog,go,
 theme:()=>{root.dataset.theme=localStorage.theme=dark()?'light':'dark';header();if(route==='user')render()},
 week:n=>{weekOffset+=+n;$('#week').innerHTML=week();changePanel('.weekDays',+n)},
 mood:async i=>{let old=db[today]||{id:today};await save(today,{...old,mood:+i});$$('.feeling .mood').forEach((el,j)=>el.setAttribute('aria-pressed',j===+i));$('#week').innerHTML=week();$('.streak').innerHTML=ic('flame',18)+plural(streak())+' подряд';celebrate($$('.feeling .mood')[+i],+i);toast('Настроение сохранено')},
 answer:()=>{let d=db[today]||{};popup(`<div class="label">${ic('spark')} Вопрос дня</div><h2>${esc(promptFor(today))}</h2><textarea id="answer" aria-label="Ответ" placeholder="Напиши пару строк…" rows="5" maxlength="1600">${esc(d.answer)}</textarea>${button('saveAnswer','Сохранить','check','primary wide')}`);$('#answer').oninput=()=>dirty=true},
 saveAnswer:async()=>{let a=$('#answer').value.trim();if(!a)return toast('Напиши ответ');await save(today,{...db[today],id:today,question:promptFor(today),answer:a});closeNow();render();toast('Ответ сохранён')},
 state:()=>edit(today,'state')
})

async function shrink(file,limit=1600){
 if(!file.type.startsWith('image/'))throw Error('Выбери фотографию');
 const url=URL.createObjectURL(file),img=new Image();img.src=url;
 try{await img.decode()}catch{throw Error('Не удалось открыть фото. Попробуй JPEG или PNG.')}finally{URL.revokeObjectURL(url)}
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 function draw(n){
   let sc=Math.min(1,n/Math.max(img.naturalWidth,img.naturalHeight));
   canvas.width=Math.max(1,Math.round(img.naturalWidth*sc));canvas.height=Math.max(1,Math.round(img.naturalHeight*sc));
   g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(img,0,0,canvas.width,canvas.height)
 }
 draw(limit);
 let blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.88));if(!blob)throw Error('Не удалось обработать фото');
 draw(460);return {blob,thumb:canvas.toDataURL('image/jpeg',.77)}
}
const mediaIds=d=>[d?.photo,...(d?.extras||[])].filter(Boolean);
const upload=(id,txt,icon='album',attr='')=>`<label class="upload btn">${ic(icon)}${txt}<input type="file" id="${id}" accept="image/*" ${attr}></label>`;
function scales(d){
 return Object.entries(metrics).map(([m,label])=>`<div class="scale"><div class="row"><b>${label}</b><span id="v-${m}">${d[m]?Number(d[m])+' / 10':'—'}</span></div><div class="ratings">${Array.from({length:10},(_,i)=>button('rating '+m+' '+(i+1),i+1,'',i<d[m]?'lit':'','aria-pressed="'+(i+1===d[m])+'"')).join('')}</div></div>`).join('')
}
function statePanel(d){return `<h3>Настроение</h3>${moodBar(d.mood,'chooseMood')}${scales(d)}`}
function bindState(d){
 handlers.chooseMood=i=>{dirty=true;d.mood=d.mood===+i?null:+i;$$('.mood',modal).forEach((el,j)=>el.setAttribute('aria-pressed',j===d.mood));if(d.mood!=null)celebrate($$('.mood',modal)[+i],+i)};
 handlers.rating=(m,v)=>{d[m]=d[m]===+v?null:+v;dirty=true;$('#v-'+m).textContent=d[m]?d[m]+' / 10':'—';$$('[data-act^="rating '+m+' "]',modal).forEach((el,i)=>{if(el.classList.contains('lit')!==(i<d[m]))playMotion(el,[{scale:.83},{scale:1}],235,Math.abs(i+1-Number(v))*14,easeSpring);el.classList.toggle('lit',i<d[m]);el.setAttribute('aria-pressed',i+1===d[m])})}
}
function edit(k,mode='entry'){
 if(k>now())return;
 let orig=db[k],d={...orig,id:k,extras:[...(orig?.extras||[])]},files={},urls=[],saving=false,token=Symbol();
 const state=mode==='state',q=promptFor(k);
 popup(`<div class="label">${ic(state?'sliders':'calendar')} ${weekDay(k)}, ${full(k)}</div>
 <h2>${state?'Моё состояние':orig?.text?'Изменить запись':'Запись дня'}</h2>
 ${state?statePanel(d):`
 <div class="photoEdit"><div id="cover"></div>
 <div class="stack"><b>Фото дня</b>${upload('selfie','Сделать селфи','camera','capture="user"')}${upload('gallery','Из галереи')}</div></div>
 ${field('Как прошёл день?',`<textarea rows="4" maxlength="4000" placeholder="Что хочется запомнить?" id="note">${esc(d.text)}</textarea>`)}
 ${moodBar(d.mood,'chooseMood')}
 <details><summary>${ic('sliders')}Показатели состояния</summary>${scales(d)}</details>
 <details><summary>${ic('spark')}Вопрос дня</summary>${field(esc(q),'<textarea rows="3" id="reply" maxlength="1600">'+esc(d.answer)+'</textarea>')}</details>
 <details ${d.song||d.place?'open':''}><summary>${ic('music')}Песня и место</summary>
 ${field('Песня дня · необязательно','<input id="song" maxlength="160" placeholder="Исполнитель и название" value="'+esc(d.song)+'">')}
 ${field('Место','<input id="place" list="cities" maxlength="120" placeholder="Например, Екатеринбург" value="'+esc(d.place)+'">')}<datalist id="cities">${Object.keys(cities).map(c=>'<option>'+c+'</option>').join('')}</datalist>
 <div class="inline wrap">${button('locate','Моя геопозиция','loc','btn small')}${button('pickMap','Отметить на карте','globe','btn small')}</div><div id="coord"></div><div id="pick" hidden></div></details>
 <details ${d.extras.length?'open':''}><summary>${ic('album')}Ещё фото</summary>
 <div id="extraPics" class="picGrid"></div>${upload('photos','Добавить до 8 фото','plus','multiple')}</details>`}
 <div class="formFoot">${orig?iconBtn('delete '+k,'trash','Удалить запись за день','iconBtn danger'):''}
 ${button('saveDay',state?'Сохранить состояние':'Сохранить запись','check','primary')}</div>`,'editor');
 modal.token=token;bindState(d);
 unbind=()=>{modal.token=null;urls.forEach(x=>URL.revokeObjectURL(x));handlers.saveDay=handlers.removeImg=handlers.rating=handlers.chooseMood=handlers.locate=handlers.pickMap=handlers.clearPoint=null};
 $$('textarea,input',modal).forEach(el=>el.addEventListener('input',()=>dirty=true));
 function redraw(){
   $('#cover').innerHTML=d.photo?`<img alt="Фото дня" src="${esc(d.thumb)}">${iconBtn('removeImg main','x','Убрать фото')}`:'<label class="drop" for="gallery">'+ic('camera',38)+'</label>';
   $('#extraPics').innerHTML=d.extras.map((id,i)=>`<div><img id="pic${i}" alt="Фотография ${i+1}">${iconBtn('removeImg '+i,'x','Убрать фото')}</div>`).join('');
   d.extras.forEach(async(id,i)=>{let el=$('#pic'+i),blob=files[id]||await vault.photo(id);if(el?.isConnected){el.src=URL.createObjectURL(blob);urls.push(el.src)}})
 }
 if(!state){
   bindLocation(d,token);redraw();
   handlers.removeImg=i=>{dirty=true;if(i==='main'){delete d.photo;delete d.thumb}else d.extras.splice(+i,1);redraw()};
   $$('input[type=file]',modal).forEach(el=>el.onchange=async()=>{
     const extra=el.id==='photos';if(!el.files.length||busy)return;
     busy=true;
     try{
       for(let f of el.files){
         if(extra&&d.extras.length>=8){toast('Уже добавлено 8 фотографий');break}
         let img=await shrink(f),id=crypto.randomUUID();
         if(modal.token!==token)return;
         dirty=true;files[id]=img.blob;
         if(extra)d.extras.push(id);else {d.photo=id;d.thumb=img.thumb}
       }
     }catch(e){toast(e.message)}finally{busy=false;el.value='';if(modal.token===token){redraw();animateIn(extra?$('#extraPics'):$('#cover'))}}
   })
 }
 handlers.saveDay=async()=>{
   if(saving||busy)return;
   if(!state){
     for(let [key,id] of Object.entries({text:'note',song:'song',place:'place',answer:'reply'}))d[key]=$('#'+id).value.trim();
     if(d.answer)d.question=q;
     if(!d.point&&!d.skipCity)d.point=cityPoint(d.place)
   }
   if(!d.text&&!d.answer&&!d.photo&&!d.extras.length&&!d.song&&!d.place&&!d.point&&d.mood==null&&!Object.keys(metrics).some(m=>d[m]))return toast('Добавь фото, текст или отметь состояние');
   let keep=mediaIds(d),remove=mediaIds(orig).filter(id=>!keep.includes(id));
   for(let id in files)if(!keep.includes(id))delete files[id];
   saving=true;
   const submit=$('[data-act="saveDay"]');submit.disabled=true;submit.textContent='Сохраняю…';
   try{await save(k,d,files,remove)}finally{saving=false;submit.disabled=false;submit.textContent='Сохранить'}
   closeNow();render();savedMotion(state);toast(state?'Состояние сохранено':'Запись сохранена');
   if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
 }
}
handlers.edit=edit;
handlers.delete=async id=>{
 if(!confirm(id.includes(':')?'Удалить вместе с фотографиями?':'Удалить всю запись за '+full(id)+' вместе с фотографиями и показателями?'))return;
 await save(id,null,{},mediaIds(db[id]));closeNow();render();toast('Удалено')
};
function swipe(el,fn){dragPage(el,fn)}
async function loadPhotos(){
 let urls=[];const previous=unbind;unbind=()=>{previous?.();urls.forEach(x=>URL.revokeObjectURL(x))};
 for(let el of $$('img[data-media]',modal)){
   const blob=await vault.photo(el.dataset.media);if(!el.isConnected)return;
   el.src=URL.createObjectURL(blob);urls.push(el.src)
 }
}
function view(k,direction=0){
 let d=db[k];if(!d)return edit(k);
 const arr=days(),idx=arr.indexOf(k),prev=arr[idx-1],next=arr[idx+1],imgs=mediaIds(d);
 popup(`<div class="label">${weekDay(k)}</div><h2>${full(k)}</h2>
 ${imgs.length?'<div class="memImage"><img id="fullImg" src="'+esc(d.thumb)+'" data-media="'+esc(imgs[0])+'" alt="Фотография дня"></div>':''}
 ${imgs.length>1?'<div class="picGrid">'+imgs.map((id,i)=>button('selectPic '+i,'<img alt="Фото '+(i+1)+'" data-media="'+esc(id)+'">','','')).join('')+'</div>':''}
 <div class="badges">${d.mood!=null?'<span>'+face(d.mood)+moods[d.mood]+'</span>':''}${d.place?'<span>'+ic('loc',17)+esc(d.place)+'</span>':''}${d.song?'<span>'+ic('music',16)+esc(d.song)+'</span>':''}</div>
 ${d.text?'<p class="story">'+esc(d.text)+'</p>':''}
 ${d.answer?'<div class="quote"><b>'+esc(promptFor(k))+'</b><p>'+esc(d.answer)+'</p></div>':''}
 <div class="badges">${Object.entries(metrics).filter(([m])=>d[m]).map(([m,label])=>'<span>'+label+' '+Number(d[m])+'/10</span>').join('')}</div>
 <div class="formFoot">${iconBtn('view '+prev+' -1','left','Предыдущая запись','iconBtn',prev?'':'disabled')}${button('edit '+k,'Изменить','pen','btn')}${iconBtn('view '+next+' 1','right','Следующая запись','iconBtn',next?'':'disabled')}</div>`,'reader');
 const step=n=>{if(arr[idx+n])view(arr[idx+n],n)};
 const keyFn=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)};
 document.addEventListener('keydown',keyFn);unbind=()=>document.removeEventListener('keydown',keyFn);
 swipe($('.sheet'),step);
 if(direction)turnPage(Number(direction));
 handlers.selectPic=i=>{let src=$$('.picGrid img',modal)[+i].src;if(src){$('#fullImg').src=src;animateIn($('#fullImg'))}};
 loadPhotos()
}
handlers.view=view;

