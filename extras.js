const features=[
 ['letter','Письма в будущее','Напиши себе и выбери дату открытия.'],
 ['heart','Список желаний','Запиши мечты и сохрани момент исполнения.'],
 ['globe','Карта воспоминаний','Посмотри, где прошли твои дни.'],
 ['film','Мой фильм','Собери таймлапс из фотографий.'],
 ['year','Итоги года','Лучшие дни, эмоции и частые слова.'],
 ['user','Профиль','Установка, защита и резервные копии.']
];
function morePage(){
 return '<div class="container page">'+heading('more','Ещё')+'<div class="tileGrid">'+features.map(([key,title,desc])=>button('go '+key,'<span class="tileIcon">'+ic(key==='year'?'spark':key,27)+'</span><span><h2>'+title+'</h2><p>'+desc+'</p></span>','','paper feature')).join('')+'</div></div>'
}
function lettersPage(){
 let items=allOf('letter');
 return `<div class="container page">${heading('letter','Письма в будущее','Письмо можно прочитать в дневнике с выбранной даты.')}
 ${button('compose letter','Написать письмо','pen','primary')}
 ${items.length?'<div class="tileGrid">'+items.map(d=>{
 let ready=today>=d.date;
 return button('object '+d.id,`<span class="tileIcon">${ic(ready?'letter':'lock',26)}</span><span><h3>${ready?(d.read?'Открыто':'Пора открыть'):'До '+full(d.date)}</h3><p>Написано ${full(d.created)}</p></span>`,'','paper feature')
 }).join('')+'</div>':blank('letter','Первое письмо себе','О чём ты хочешь вспомнить через год?')}</div>`
}
function wishesPage(){
 let items=allOf('wish').sort((a,b)=>Number(!!a.done)-Number(!!b.done));
 return `<div class="container page">${heading('heart','Список желаний','Исполнено '+items.filter(x=>x.done).length+' из '+items.length)}
 ${button('compose wish','Добавить желание','plus','primary')}
 ${items.length?'<div class="tileGrid">'+items.map(d=>button('object '+d.id,`<span class="tileIcon">${ic(d.done?'check':'heart',24)}</span><span><h3>${esc(d.text)}</h3><p>${d.done?'Исполнено '+full(d.done):'Добавлено '+full(d.created)}</p></span>`,'','paper feature')).join('')+'</div>':blank('heart','О чём ты мечтаешь?','Когда желание исполнится, добавь фото и впечатления.')}</div>`
}
handlers.compose=(kind,id)=>{
 const l=kind==='letter',d=id?{...db[id]}:{id:kind+':'+crypto.randomUUID(),created:today};
 popup(`<h2>${l?'Письмо себе':id?'Желание исполнено':'Новое желание'}</h2>
 ${field(l?'Текст письма':id?'Как это было?':'Чего хочется?','<textarea rows="5" id="content" maxlength="'+(l?8000:1000)+'" placeholder="'+(l?'Привет из '+full(today)+'…':id?'Запиши впечатления…':'Я хочу…')+'"></textarea>')}
 ${l?field('Дата открытия','<input type="date" id="delivery" min="'+shift(today,1)+'" value="'+shift(today,365)+'">')+seg('preset',[['7','Неделя'],['30','Месяц'],['365','Год'],['1825','5 лет']],'365'):''}
 ${l||id?'<div class="attach">'+upload('attached','Прикрепить фото')+'</div>':''}
 ${button('saveObject',l?'Запечатать':id?'Отметить исполненным':'Сохранить',l?'letter':'check','primary wide')}`);
 handlers.preset=n=>{
  let day=dateOf(today),tmp=day.getDate();
  if(n==='7')day.setDate(tmp+7);
  else {day.setDate(1);day.setMonth(day.getMonth()+({'30':1,'365':12,'1825':60}[n]));day.setDate(Math.min(tmp,new Date(day.getFullYear(),day.getMonth()+1,0).getDate()))}
  $('#delivery').value=iso(day);$$('.seg button',modal).forEach(el=>el.setAttribute('aria-pressed',el.dataset.act==='preset '+n))
 };
 if(l){handlers.preset('365');$('#delivery').oninput=()=>$$('.seg button',modal).forEach(el=>el.setAttribute('aria-pressed',false))}
 $('#content').oninput=()=>dirty=true;
 if($('#attached'))$('#attached').onchange=e=>{let label=e.target.closest('label');label.childNodes[1].textContent=e.target.files[0]?.name||'Прикрепить фото';dirty=true};
 handlers.saveObject=async()=>{
   let text=$('#content').value.trim(),img=$('#attached')?.files[0],files={};
   if(!text&&!id)return toast('Добавь текст');
   if(l){d.date=$('#delivery').value;if(!d.date||d.date<=today)return toast('Выбери будущую дату')}
   if(id){d.done=today;d.note=text}else d.text=text;
   if(img){busy=true;try{let photo=await shrink(img);d.photo=crypto.randomUUID();files[d.photo]=photo.blob}finally{busy=false}}
   await save(d.id,d,files);closeNow();render();toast(l?'Письмо запечатано':'Сохранено')
 };
 unbind=()=>{handlers.saveObject=null}
};
handlers.object=async id=>{
 let d=db[id],l=id.startsWith('letter:'),sealed=l&&d.date>today;
 if(l&&!sealed&&!d.read){await save(id,{...d,read:true});render()}
 popup(`<div class="label">${ic(l?'letter':'heart')}${full(d.created)}</div><h2>${l?sealed?'Письмо запечатано':'Письмо из прошлого':esc(d.text)}</h2>
 ${sealed?'<p>Откроется '+full(d.date)+'. Осталось '+plural(dayNum(d.date)-dayNum(today))+'.</p>':(d.photo?'<div class="memImage"><img data-media="'+esc(d.photo)+'" alt="Фото"></div>':'')+'<p class="story">'+esc(l?d.text:d.note)+'</p>'}
 ${d.done?'<p>Исполнено '+full(d.done)+'</p>':''}
 <div class="formFoot">${iconBtn('delete '+id,'trash','Удалить','iconBtn danger')}${!l&&!d.done?button('compose wish '+id,'Исполнилось','check','primary'):button('close','Закрыть')}</div>`);
 loadPhotos()
};
// Local city index. Coordinates never leave the device.
const cities={'Москва':[55.75,37.62],'Санкт-Петербург':[59.94,30.31],'Екатеринбург':[56.84,60.6],'Казань':[55.79,49.12],'Уфа':[54.74,55.97],'Новосибирск':[55.02,82.92],'Омск':[54.99,73.37],'Нижний Новгород':[56.33,44],'Ростов-на-Дону':[47.22,39.7],'Воронеж':[51.67,39.2],'Пермь':[58,56.2],'Волгоград':[48.7,44.5],'Самара':[53.2,50.15],'Челябинск':[55.17,61.4],'Тюмень':[57.15,65.53],'Сочи':[43.6,39.72],'Краснодар':[45.03,38.97],'Саратов':[51.54,46],'Калининград':[54.7,20.5],'Томск':[56.48,84.95],'Владивосток':[43.12,131.9],'Иркутск':[52.28,104.3],'Хабаровск':[48.48,135.1],'Красноярск':[56,92.9],'Нижний Тагил':[57.9,59.97],'Пенза':[53.2,45],'Астана':[51.17,71.43],'Алматы':[43.24,76.94],'Бишкек':[42.86,74.6],'Ташкент':[41.3,69.27],'Тбилиси':[41.72,44.8],'Ереван':[40.18,44.52],'Баку':[40.4,49.87],'Минск':[53.9,27.56],'Киев':[50.45,30.52],'Варшава':[52.23,21.01],'Краков':[50.06,19.94],'Прага':[50.08,14.4],'Рига':[56.95,24.1],'Вильнюс':[54.7,25.28],'Таллин':[59.43,24.75],'Берлин':[52.52,13.4],'Париж':[48.86,2.35],'Лондон':[51.5,-.12],'Стамбул':[41,29],'Дубай':[25.2,55.27],'Рим':[41.9,12.5],'Мадрид':[40.41,-3.7],'Пекин':[39.9,116.4],'Токио':[35.68,139.76],'Сеул':[37.56,127],'Сидней':[-33.86,151.2],'Нью-Йорк':[40.71,-74],'Лос-Анджелес':[34,-118.24],'Каир':[30.04,31.23],'Бангкок':[13.75,100.5],'Торонто':[43.65,-79.4]};
const cityPoint=s=>cities[Object.keys(cities).find(c=>c.toLowerCase()===s?.trim().toLowerCase())]||null;
const position=p=>'left:'+((+p[1]+180)/360*100)+'%;top:'+((90-p[0])/180*100)+'%';
const mapBase=(pins)=>`<div class="mapBox"><div class="world"><img src="world.svg" alt="Карта мира" draggable="false">${pins}</div></div><div class="inline mapTools">${iconBtn('zoom -1','minus','Отдалить')}${iconBtn('zoom 1','plus','Приблизить')}<small>Natural Earth</small></div>`;
function mapZoom(el,pick){
 const box=$('.mapBox',el),world=$('.world',box);let z=1,start,drag;
 function center(p){
  box.scrollLeft=world.clientWidth*(p[1]+180)/360-box.clientWidth/2;
  box.scrollTop=world.clientHeight*(90-p[0])/180-box.clientHeight/2
 }
 handlers.zoom=n=>{
   let x=(box.scrollLeft+box.clientWidth/2)/world.clientWidth,y=(box.scrollTop+box.clientHeight/2)/world.clientHeight;
   z=Math.min(32,Math.max(1,z*(+n>0?2:.5)));world.style.width=z*100+'%';center([90-y*180,x*360-180])
 };
 box.onpointerdown=e=>{drag=false;start=[e.clientX,e.clientY,box.scrollLeft,box.scrollTop]};
 box.onpointermove=e=>{if(!start||e.pointerType!=='mouse'||!e.buttons)return;let dx=start[0]-e.clientX,dy=start[1]-e.clientY;if(Math.hypot(dx,dy)>5){drag=true;box.scrollLeft=start[2]+dx;box.scrollTop=start[3]+dy}};
 if(pick)world.onclick=e=>{
   if(drag)return;
   let r=world.getBoundingClientRect();pick([90-180*(e.clientY-r.top)/r.height,360*(e.clientX-r.left)/r.width-180])
 };
 return center
}
function bindLocation(d,token){
 function refresh(){
   $('#coord').innerHTML=d.point?'<div class="inline muted">'+d.point.map(x=>Number(x).toFixed(3)).join(', ')+iconBtn('clearPoint','x','Убрать координаты')+'</div>':($('#place').value?'Для этого места поставь точку на карте.':'');
   $('.picked',modal)?.remove();
   if(d.point&&$('#pick .world'))$('#pick .world').insertAdjacentHTML('beforeend','<b class="pin picked" style="'+position(d.point)+'"></b>')
 }
 $('#place').oninput=e=>{d.skipCity=false;d.point=cityPoint(e.target.value);refresh()};refresh();
 handlers.clearPoint=()=>{d.point=null;d.skipCity=true;dirty=true;refresh()};
 handlers.pickMap=()=>{
   let el=$('#pick');el.hidden=!el.hidden;if(el.hidden)return;
   el.innerHTML='<p>Коснись карты, чтобы выбрать точку.</p>'+mapBase('');
   let center=mapZoom(el,p=>{d.point=p;dirty=true;refresh()});refresh();if(d.point)center(d.point);el.scrollIntoView({block:'nearest'})
 };
 handlers.locate=()=>{
   if(!navigator.geolocation)return toast('Выбери место на карте');
   navigator.geolocation.getCurrentPosition(p=>{if(modal.token!==token)return;d.point=[p.coords.latitude,p.coords.longitude];dirty=true;refresh()},()=>toast('Геопозиция недоступна. Выбери точку на карте.'),{timeout:10000})
 }
}
function places(){
 let a=new Map();
 for(let id of days().reverse()){
   let d=db[id];if(!d.point&&!d.place)continue;
   let name=d.place||d.point.map(x=>Number(x).toFixed(3)).join(', '),key=name.trim().toLowerCase();
   if(!a.has(key))a.set(key,{name,keys:[],point:d.point});
   let g=a.get(key);g.keys.push(id);if(!g.point)g.point=d.point
 }
 return [...a.values()]
}
function mapPage(){
 let arr=places();
 return `<div class="container page">${heading('globe','Карта воспоминаний')}
 <div class="paper atlas">${mapBase(arr.map((g,i)=>g.point?button('place '+i,g.keys.length,'','pin','style="'+position(g.point)+'" title="'+esc(g.name)+'"'):'').join(''))}</div>
 ${arr.length?'<div class="tileGrid">'+arr.map((g,i)=>button('place '+i,'<span class="tileIcon">'+ic('loc')+'</span><span><h3>'+esc(g.name)+'</h3>'+plural(g.keys.length)+(g.point?'':' · без координат')+'</span>','','paper feature')).join('')+'</div>':blank('loc','Здесь появятся твои места','Открой в записи «Песня и место» и укажи город или точку на карте.',button('edit '+today,'К записи','pen','btn'))}</div>`
}
function bindMap(){mapZoom(main)}
handlers.place=i=>{
 let g=places()[i];
 popup('<h2>'+esc(g.name)+'</h2>'+g.keys.map(k=>button('view '+k,(db[k].thumb?'<img alt="" src="'+esc(db[k].thumb)+'">':ic('book'))+full(k),'','placeLink')).join(''))
}

let filmType='all',filmYear=+today.slice(0,4),filmMonth=today.slice(0,7);
function filmDays(){
 let a=photos();
 if(filmType==='month')return a.filter(k=>k.startsWith(filmMonth));
 if(filmType!=='all')a=a.filter(k=>k.startsWith(filmYear));
 if(filmType==='best')a=a.sort((a,b)=>(db[b].score||db[b].mood*2+2||0)-(db[a].score||db[a].mood*2+2||0)).slice(0,15).sort();
 return a
}
function filmPage(){
 let a=filmDays(),years=[...new Set([+today.slice(0,4),filmYear,...photos().map(k=>+k.slice(0,4))])].sort().reverse();
 return `<div class="container page">${heading('film','Мой фильм','Таймлапс из селфи в хронологическом порядке.')}
 <div class="filmSetup paper"><div class="poster">${a.length?'<img alt="Первый кадр" src="'+esc(db[a[0]].thumb)+'">':''}<b>${a.length?full(a[0]):'Было'}</b></div>
 <div>${seg('filmType',[['all','Всё'],['month','Месяц'],['year','Год'],['best','Лучшее']],filmType)}
 ${filmType==='month'?field('Месяц','<input type="month" id="filmMonth" max="'+today.slice(0,7)+'" value="'+filmMonth+'">'):filmType!=='all'?field('Год','<select id="filmYear">'+years.map(y=>'<option '+(y===filmYear?'selected':'')+'>'+y+'</option>').join('')+'</select>'):''}
 ${filmType==='best'?'<p class="muted">До 15 снимков с самыми высокими оценками дня или настроения.</p>':''}
 <p>Кадров — ${a.length}</p>
 ${a.length?`${field('Темп','<select id="tempo"><option value="200">5 фото в секунду</option><option value="500">2 фото в секунду</option><option value="1000" selected>1 фото в секунду</option><option value="2000">2 секунды на фото</option></select>')}
 ${field('Музыка с устройства · необязательно','<input type="file" id="track" accept="audio/*">')}
 <div class="inline wrap">${button('movie play','Смотреть','play','btn')}${button('movie save','Создать видео','download','primary')}</div>`:'<p class="muted">За этот период ещё нет фото дня.</p>'+button('go album','В календарь','calendar','btn wide')}</div></div></div>`
}
handlers.filmType=v=>{filmType=v;render()};
document.addEventListener('change',e=>{
 if(e.target.id==='filmYear'){filmYear=+e.target.value;render()}
 if(e.target.id==='filmMonth'&&e.target.checkValidity()&&e.target.value){filmMonth=e.target.value;render()}
});
handlers.movie=async mode=>{
 let exportVideo=mode==='save',a=filmDays(),ms=+$('#tempo').value,file=$('#track').files[0];
 if(exportVideo&&(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream))return toast('Для экспорта открой дневник в Chrome');
 popup(`<h2>${exportVideo?'Создаём видео':'Мой фильм'}</h2><canvas width="1080" height="1350"></canvas><div id="progress"></div><div id="movieControls" class="inline wrap">${button('close','Закрыть','','btn')}</div>`,'movie');
 let canvas=$('canvas',modal),g=canvas.getContext('2d'),audio,ctx,url,stream,rec,chunks=[],stopped=false,heartbeat;
 unbind=()=>{stopped=true;clearInterval(heartbeat);if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());audio?.pause();if(url)URL.revokeObjectURL(url);ctx?.close();handlers.getMovie=null};
 try{
 if(exportVideo)stream=canvas.captureStream(25);
 if(file){
   url=URL.createObjectURL(file);audio=new Audio(url);audio.loop=true;
   if(exportVideo){
     ctx=new AudioContext();await ctx.resume();
     let src=ctx.createMediaElementSource(audio),dst=ctx.createMediaStreamDestination();src.connect(dst);stream.addTrack(dst.stream.getAudioTracks()[0])
   }
   await audio.play();audio.pause();audio.currentTime=0;
 }
 if(stopped)return;
 if(exportVideo){
   let mimeType=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
   rec=new MediaRecorder(stream,mimeType?{mimeType,videoBitsPerSecond:4500000}:undefined);
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onstop=()=>{
     if(stopped)return;
     let type=rec.mimeType||chunks[0]?.type||'video/webm',b=new Blob(chunks,{type});
     if(!b.size)return toast('Не удалось записать видео');
     $('#progress').textContent='Видео готово · '+(b.size<1048576?Math.ceil(b.size/1024)+' КБ':(b.size/1048576).toFixed(1)+' МБ');
     handlers.getMovie=()=>download(b,'Было-'+today+(type.includes('mp4')?'.mp4':'.webm'));
     $('#movieControls').innerHTML=button('getMovie','Скачать видео','download','primary')
   }
 }
 const load=async k=>createImageBitmap(await vault.photo(db[k].photo));
 let next=load(a[0]);
 for(let i=0;i<a.length;i++){
   let img=await next;if(stopped){img.close();return}
   if(i+1<a.length)next=load(a[i+1]);
   let sc=Math.max(1080/img.width,1350/img.height),w=img.width*sc,h=img.height*sc;
   g.drawImage(img,(1080-w)/2,(1350-h)/2,w,h);img.close();
   let gradient=g.createLinearGradient(0,1040,0,1350);gradient.addColorStop(0,'#0000');gradient.addColorStop(1,'#18120bca');g.fillStyle=gradient;g.fillRect(0,1040,1080,310);
   g.fillStyle='white';g.font='54px Lora,serif';g.fillText(full(a[i]),58,1268);
   g.font='bold 62px Caveat,cursive';g.fillText('Было',890,1268);
   if(i===0){rec?.start(1000);
     if(rec)heartbeat=setInterval(()=>{g.fillStyle='#25211d';g.fillRect(0,1349,1,1);stream.getVideoTracks()[0].requestFrame?.()},90);
     if(audio)await audio.play()}
   if(stopped)return;
   $('#progress').textContent=(i+1)+' / '+a.length+(exportVideo?' · Оставь вкладку открытой':'');
   await new Promise(r=>setTimeout(r,ms));if(stopped)return
 }
 clearInterval(heartbeat);audio?.pause();if(rec)rec.stop();
 else $('#movieControls').innerHTML=button('movie play','Ещё раз','play','btn')+button('movie save','Создать видео','download','primary')
 }catch(e){if(!stopped){closeNow();toast(file?'Не удалось собрать фильм. Проверь аудиофайл.':'Не удалось собрать фильм в этом браузере.')}console.warn(e)}
}

