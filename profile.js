const toggle=(key,on,label)=>button('toggle '+key,'<i></i>','','switch','role="switch" aria-label="'+label+'" aria-checked="'+!!on+'"');
const option=(label,action,hint='')=>`<div class="row option"><div><b>${label}</b>${hint?'<p>'+hint+'</p>':''}</div>${action}</div>`;
function bestStreak(){
 let last,n=0,best=0;
 for(let k of days()){n=last&&shift(last,1)===k?n+1:1;best=Math.max(n,best);last=k}return best
}
function profilePage(){
 const p=prefs(),best=bestStreak();
 return `<div class="container page profile"><section class="postcard"><div class="profileIntro"><label class="avatar">${p.avatar?'<img alt="" src="'+esc(p.avatar)+'">':''}<input type="file" id="avatar" aria-label="Изменить фото профиля" accept="image/*"></label>
 <div><h1>${esc(p.name||'Мой профиль')}</h1>${button('rename',p.name?'Изменить имя':'Добавить имя','pen','writeLink')}</div></div></section>
 <div class="profileGrid">
 <div class="stack">
 <section class="paper"><h2>Серия и достижения</h2><p>Сейчас — ${plural(streak())} подряд. Рекорд — ${plural(best)}.</p>
 <div class="awards">${[7,30,100,365,1000].map(n=>'<div class="'+(best>=n?'won':'')+'">'+ic(best>=n?'sparkle':'lock',18)+'<b>'+n+'</b></div>').join('')}</div>
 <p class="muted">Отмечай состояние или делай записи каждый день, чтобы продлить серию.</p></section>
 <section class="paper"><h2>Оформление</h2>
 ${option('Тёмная тема',toggle('dark',dark(),'Тёмная тема'))}
 ${option('Звуки нажатий',toggle('sound',p.sound,'Звук'))}
 ${option('Анимации',toggle('motion',root.dataset.motion!=='off','Анимации'))}
 ${option('Заставка при входе',toggle('intro',localStorage.intro!=='off','Заставка'))}
 ${motion()?button('replay','Посмотреть заставку','play','textBtn'):''}</section>
 <section class="paper"><h2>Напоминания</h2>
 ${field('Время каждый день','<input type="time" id="reminder" value="'+esc(p.reminder||'21:00')+'">')}
 <p class="muted">В открытом дневнике появится напоминание. Для уведомлений при закрытом сайте добавь событие в календарь устройства.</p>
 <div class="inline wrap">${button('remind','Сохранить','bell','btn small')}${button('ical','В календарь','calendar','btn small')}${p.reminder?button('remind off','Отключить','','textBtn'):''}</div>${p.reminder?'<p>Напоминание включено · '+esc(p.reminder)+'</p>':''}</section></div>
 <div class="stack">
 <section class="paper"><h2>Приложение</h2><p id="offline" class="muted"></p>${button('install',portable?'Локальная версия':installed?'Установлено':'Установить «Было»',installed?'check':'download','primary')}</section>
 <section class="paper"><h2>Защита дневника</h2>
 <p>Фотографии и записи зашифрованы и хранятся только в этом браузере. Без PIN-кода дневник открывается автоматически.</p>
 <div class="inline wrap">${button('pin',vault.locked?'Изменить PIN':'Задать PIN-код','lock','btn small')}${vault.locked?button('lock','Заблокировать','','textBtn'):''}</div></section>
 <section class="paper"><h2>Резервная копия</h2><p>Скачай весь дневник с фотографиями на случай потери устройства или очистки данных браузера. Автоматической синхронизации нет.</p>
 <div class="inline wrap">${button('backup','Скачать копию','download','btn small')}${button('restore','Восстановить','refresh','btn small')}</div></section>
 </div></div></div>`
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='avatar'||!e.target.files[0])return;
 try{const img=await shrink(e.target.files[0],480);await setPrefs({avatar:img.thumb});render()}catch(x){toast(x.message)}
});
function offlineLabel(){
 if($('#offline'))$('#offline').textContent=portable?'Этот файл работает отдельно от сайта. Перенести записи можно через резервную копию.':offline?'Дневник готов к работе без сети.':'Офлайн-режим пока не подтверждён. Для первого запуска нужен интернет.'
}
function install(){
 if(portable)return toast('Файл уже скачан');
 if(installed)return toast('«Было» уже установлено');
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
 popup(`<div class="inline"><img src="icon.svg" class="appIcon" alt=""><h2>Установить «Было»</h2></div>
 <p>Открывай фотодневник с главного экрана в отдельном окне.</p>
 <div id="nativeInstall"></div>
 <div class="quote">${ios?'<b>На iPhone или iPad</b><p>Открой сайт в Safari. Нажми «Поделиться» и выбери «На экран Домой».</p>':'<b>Chrome на Android</b><p>Открой эту страницу в Chrome. В меню ⋮ выбери «Установить и создать ярлык» или «Добавить на главный экран», затем «Установить».</p><b>На компьютере</b><p>Нажми значок установки в адресной строке Chrome или открой меню ⋮ и выбери установку страницы как приложения.</p>'}</div>
 <details class="portable"><summary>${ic('download')}Скачать сайт одним файлом</summary><p>Для компьютера. Сохрани файл и открывай его в Chrome без интернета. Это отдельный дневник без записей и автоматических обновлений. Перенести записи можно через резервную копию в профиле.</p>${button('getApp','Скачать HTML-файл','download','btn standalone')}</details>
 ${button('copyUrl','Скопировать ссылку','','btn wide')}`);
 window.installReady()
}
window.installReady=()=>{
 if(!active||portable)return;
 if(installed){if($('#nativeInstall'))closeNow();render();return}
 if($('#nativeInstall'))$('#nativeInstall').innerHTML=installEvent?button('native','Установить сейчас','download','primary wide'):''
};
const secret=(id,label,pin=false)=>field(label,`<input type="password" id="${id}" ${pin?'inputmode="numeric"':''} autocomplete="off" maxlength="128">`);
function guard(){
 if(modal.open)closeNow();
 active=false;db={};vault.forget();$('header').innerHTML='';
 main.innerHTML=`<div class="gate"><section class="paper"><img class="appIcon" src="icon.svg" alt=""><h1>Было</h1>
 ${secret('password','PIN-код или пароль копии')}<p role="alert" id="wrong"></p>${button('unlock','Открыть дневник','lock','primary wide')}</section></div>`;
 $('#password').onkeydown=e=>{if(e.key==='Enter')handlers.unlock()}
}
async function load(pass){
 db=await vault.unlock(pass);
 active=true;route=Object.hasOwn(titles,location.hash.slice(1))?location.hash.slice(1):'today';
 render();if($('#intro').hidden)enterPage()
}
Object.assign(handlers,{
 install,lock:guard,
 getApp:async()=>{
  let el=$('[data-act=getApp]');el.textContent='Готовлю файл…';el.disabled=true;
  try{
   let r=await fetch('./bylo.html');if(!r.ok)throw Error();
   let data=await r.blob();if(data.size<500000)throw Error();
   download(data,'Bylo.html');toast('Файл подготовлен')
  }catch{toast('Для загрузки файла подключись к интернету')}
  finally{el.textContent='Скачать HTML-файл';el.disabled=false}
 },
 unlock:async()=>{
   if(busy)return;busy=true;
   try{await load($('#password').value)}catch{$('#wrong').textContent='Код не подошёл. Проверь ввод.'}finally{busy=false}
 },
 copyUrl:async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);toast('Ссылка скопирована')}catch{popup('<h2>Ссылка на дневник</h2><input readonly value="'+esc(location.origin+location.pathname)+'">');$('input',modal).select()}},
 native:async()=>{if(!installEvent)return install();let e=installEvent;installEvent=null;await e.prompt();let r=await e.userChoice;if(r.outcome==='accepted')closeNow();else window.installReady()},
 rename:()=>popup('<h2>Имя в дневнике</h2><input id="name" aria-label="Имя" maxlength="35" placeholder="Твоё имя" value="'+esc(prefs().name)+'">'+button('setName','Сохранить','','primary wide')),
 setName:async()=>{await setPrefs({name:$('#name').value.trim()});closeNow();render()},
 toggle:async key=>{
   if(key==='dark')return handlers.theme();
   if(key==='motion')root.dataset.motion=localStorage.motion=root.dataset.motion==='off'?'on':'off';
   if(key==='intro')localStorage.intro=localStorage.intro==='off'?'on':'off';
   if(key==='sound'){await setPrefs({sound:!prefs().sound});tap()}
   render()
 },
 replay:()=>intro(true),
 pin:()=>popup(`<h2>PIN-код</h2><p>Код понадобится при входе и через пять минут в фоне. Без него восстановить доступ к записям можно только из резервной копии.</p>
 ${vault.locked?secret('old','Текущий PIN или пароль'):''}
 ${secret('new','Новый PIN · от 6 до 16 цифр',true)}${secret('repeat','Повтори PIN',true)}
 ${button('setPin','Сохранить','lock','primary wide')}${vault.locked?button('setPin remove','Отключить PIN','','btn wide'):''}`),
 setPin:async remove=>{
   const pin=remove?'':$('#new').value;
   if(!remove&&(!/^\d{6,16}$/.test(pin)||pin!==$('#repeat').value))return toast('Введи одинаковый PIN из 6–16 цифр');
   busy=true;
   try{await vault.changePin($('#old')?.value,pin);closeNow();render();toast(remove?'PIN отключён':'PIN сохранён')}finally{busy=false}
 },
 backup:()=>popup(`<h2>Скачать копию</h2><p>В копию войдут все записи, фото, письма и желания. Сохрани пароль отдельно. Он понадобится для восстановления.</p>
 ${secret('pass','Пароль копии · от 8 символов')}${secret('repeat','Повтори пароль')}${button('transfer export','Скачать .bylo','download','primary wide')}<p id="pct"></p>`),
 restore:()=>popup(`<h2>Восстановить дневник</h2><p>Копия заменит все данные дневника на этом устройстве. После переноса используй пароль копии для входа, затем задай свой PIN-код.</p>
 <input type="file" id="archive" accept=".bylo,application/octet-stream">${secret('pass','Пароль копии')}${button('transfer import','Восстановить','refresh','primary wide')}<p id="pct"></p>`),
 transfer:async mode=>{
  let p=$('#pass').value,file=$('#archive')?.files[0],out=mode==='export';
  if(out&&(p.length<8||p!==$('#repeat').value))return toast('Пароли должны совпадать и содержать от 8 символов');
  if(!out&&(!file||!p))return toast('Выбери копию и укажи пароль');
  if(!out&&!confirm('Заменить текущий дневник содержимым копии?'))return;
  busy=true;
  const show=x=>$('#pct').textContent=Math.round(x*100)+' %';show(0);
  try{
   if(out){let b=await vault.backup(p,show);download(b,'Было-'+today+'.bylo');closeNow();toast('Копия подготовлена')}
   else{await vault.restore(file,p,show);closeNow();guard();toast('Готово. Введи пароль копии')}
  }catch(e){$('#pct').textContent=out?'Не удалось создать копию. Проверь свободное место.':'Проверь пароль, файл копии и свободное место.'}finally{busy=false}
 },
 remind:async off=>{
  let v=off?'':$('#reminder').value;if(!off&&!v)return toast('Выбери время');
  await setPrefs({reminder:v});render();toast(off?'Напоминание отключено':'Время сохранено')
 },
 ical:()=>{
  let t=$('#reminder').value;if(!t)return toast('Выбери время');
  let stamp=new Date().toISOString().replaceAll(/[-:]/g,'').slice(0,15)+'Z';
  let data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bylo//Journal//RU','BEGIN:VEVENT','UID:bylo-'+crypto.randomUUID()+'@bylo','DTSTAMP:'+stamp,'DTSTART:'+today.replaceAll('-','')+'T'+t.replace(':','')+'00','DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:Было — сохранить день','URL:'+location.origin+location.pathname,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Время для записи','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  download(new Blob([data],{type:'text/calendar'}),'Было.ics');toast('Импортируй файл в календарь устройства')
 }
});
let hiddenAt=0,reminded;
function tick(){
 if(!active||document.hidden||busy)return;
 if(hiddenAt&&Date.now()-hiddenAt>=300000&&vault.locked){hiddenAt=0;guard();return}
 hiddenAt=0;
 if(today!==now()&&!modal.open){today=now();month=today.slice(0,7);weekOffset=0;render()}
 const v=prefs().reminder,dt=new Date();
 if(v&&reminded!==today&&v===pad(dt.getHours())+':'+pad(dt.getMinutes())){
  reminded=today;toast('Время сохранить сегодняшний день')
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else tick()});
setInterval(tick,12000);
async function start(){
 try{
  intro();
  if(await vault.init())guard();else await load();
 }catch(e){
  console.error(e);main.innerHTML=blank('lock','Не удалось открыть дневник','Открой сайт в обычной вкладке Chrome и разреши хранение данных сайта.',button('refresh','Повторить','refresh','btn'))
 }
 if(!portable&&'serviceWorker' in navigator){
   try{
    await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
    await navigator.serviceWorker.ready;offline=true;offlineLabel()
   }catch(e){console.warn(e)}
 }
}
handlers.refresh=()=>location.reload();
start()

