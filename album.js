let month=today.slice(0,7),albumMode='calendar',filterText='',listLimit=30;
const noDays=()=>blank('book','Здесь будут твои записи','Добавь снимок, запиши пару мыслей или отметь настроение.',button('edit '+today,'Сделать запись','plus','primary'));
const seg=(action,items,current)=>'<div class="seg">'+items.map(([v,name,ico])=>button(action+' '+v,name,ico,'','aria-pressed="'+(v===current)+'"')).join('')+'</div>';
function albumPage(){
 const date=month+'-01',base=dateOf(date),offset=(base.getDay()+6)%7,total=new Date(base.getFullYear(),base.getMonth()+1,0).getDate();
 const calendar=`<section class="paper calendar"><div class="pager row">${iconBtn('month -1','left','Предыдущий месяц')}
 <label class="monthSelect">${cap(fmt(date,{month:'long'}))} ${month.slice(0,4)} ${ic('down',18)}<input type="month" value="${month}" min="1900-01" max="${today.slice(0,7)}" aria-label="Выбрать месяц" id="month"></label>
 ${iconBtn('month 1','right','Следующий месяц','iconBtn',month>=today.slice(0,7)?'disabled':'')}</div>
 <div class="calendarGrid">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<span>'+x+'</span>').join('')}${'<i></i>'.repeat(offset)}
 ${Array.from({length:total},(_,idx)=>{
 const k=month+'-'+pad(idx+1),d=db[k],pic=d?.thumb;
 return button((d?'view ':'edit ')+k,`${pic?'<img alt="" loading="lazy" src="'+esc(pic)+'">':''}<b>${idx+1}</b>${d?.mood!=null?face(d.mood):d?ic('book',19):''}`,'','cell'+(k===today?' current':'')+(pic?' withPic':'')+(d?' filled':''),'aria-label="'+full(k)+'" '+(k>today?'disabled':''))
 }).join('')}</div>
 <div class="row wrap"><span class="muted">${plural(days().filter(k=>k.startsWith(month)).length)} с записями</span>${button('month 0','Сегодня','today','textBtn')}</div></section>`;
 return `<div class="container page">${heading('album','Воспоминания')}
 <div class="row wrap toolbar">${seg('albumMode',[['calendar','Календарь','calendar'],['list','Лента','list']],albumMode)}
 <div class="inline wrap">${button('shuffle','Наугад','shuffle','btn small')}${button('compare','Сравнить','album','btn small')}${button('go film','Фильм','film','btn small')}</div></div>
 ${albumMode==='calendar'?calendar:`<input type="search" id="search" aria-label="Поиск" placeholder="Поиск по тексту, дате, месту или песне" value="${esc(filterText)}"><div id="list">${listHtml()}</div>`}</div>`
}
function listHtml(){
 let keys=days().reverse().filter(k=>[k,full(k),db[k].text,db[k].answer,db[k].song,db[k].place,moods[db[k].mood]].join(' ').toLowerCase().includes(filterText.toLowerCase().trim()));
 return keys.length?'<div class="memGrid">'+keys.slice(0,listLimit).map(k=>{
   let d=db[k];
   return button('view '+k,`<div class="memCover">${d.thumb?'<img alt="" loading="lazy" src="'+esc(d.thumb)+'">':d.mood!=null?face(d.mood):ic('book',44)}</div><div><h3>${full(k)}</h3><p>${esc(d.text||d.answer||d.place||d.song||moods[d.mood]||'Запись дня')}</p></div>`,'','memCard')
 }).join('')+'</div>'+(keys.length>listLimit?button('loadMore','Показать ещё','plus','btn wide'):''):filterText?blank('search','Совпадений нет','Измени поисковый запрос.'):noDays()
}
function bindSearch(){
 let q=$('#search'),m=$('#month');
 if(q)q.oninput=()=>{filterText=q.value;listLimit=30;$('#list').innerHTML=listHtml()};
 if(m){
   m.onclick=()=>{try{m.showPicker()}catch{}};
   m.onchange=()=>{if(m.value&&m.checkValidity()){let direction=m.value>month?1:-1;month=m.value;render();changePanel('.calendarGrid',direction)}};
   swipe($('.calendarGrid'),n=>{if(n<0||month<today.slice(0,7))handlers.month(n)})
 }
}
function compare(){
 const a=photos();if(a.length<2)return popup('<h2>Сравнение</h2>'+blank('album','Нужно два снимка','Сохрани фото дня за две разные даты. Можно добавить прошлые дни в календаре.',button('go album','В календарь','calendar','btn')));
 const select=(name,k)=>field(name,'<select>'+a.map(v=>'<option value="'+v+'" '+(v===k?'selected':'')+'>'+full(v)+'</option>').join('')+'</select>');
 const end=a.at(-1),start=(Number(end.slice(0,4))-1)+end.slice(4);
 popup(`<h2>Тогда и сейчас</h2><div class="compare">${[a.includes(start)?start:a[0],end].map((k,i)=>'<div><img alt="Фото дня" src="'+esc(db[k].thumb)+'">'+select(i?'Вторая дата':'Первая дата',k)+'</div>').join('')}</div><p id="apart"></p>`,'reader');
 let els=$$('select',modal);
 function refresh(){
  $('#apart').textContent='Между снимками — '+plural(Math.abs(dayNum(els[0].value)-dayNum(els[1].value)));
  els.forEach(el=>$('img',el.closest('div')).src=db[el.value].thumb)
 }
 els.forEach(el=>el.onchange=refresh);refresh()
}
Object.assign(handlers,{
 albumMode:v=>{albumMode=v;render();changePanel(v==='list'?'#list':'.calendar',v==='list'?1:-1)},
 month:n=>{let base=dateOf(month+'-01');base.setMonth(base.getMonth()+(+n));if(base.getFullYear()>=1900)month=+n===0?today.slice(0,7):iso(base).slice(0,7);render();changePanel('.calendarGrid',+n)},
 loadMore:()=>{listLimit+=30;$('#list').innerHTML=listHtml()},
 shuffle:()=>{let a=days();if(!a.length)return popup(noDays());view(a[Math.floor(Math.random()*a.length)])},
 compare
});
let period='30',startDate=shift(today,-29),endDate=today,statKey='mood',year=Number(today.slice(0,4)),heatYear=year;
const metricValue=(k,m)=>db[k]?.[m]==null?null:m==='mood'?db[k][m]+1:db[k][m];
const mean=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toLocaleString('ru-RU',{maximumFractionDigits:1}):'—';
function chart(keys){
 const records=keys.filter(k=>metricValue(k,statKey)!=null);
 if(!records.length)return blank('stats','Пока нет отметок','Выбери другой показатель или отметь своё состояние.',button('state','Отметить','sliders','btn'));
 let max=statKey==='mood'?5:10,points=records.map(k=>[records.length===1?50:3+(dayNum(k)-dayNum(startDate))*94/Math.max(1,dayNum(endDate)-dayNum(startDate)),(max-metricValue(k,statKey))*90/(max-1)+5]);
 const line=points.map(p=>p.join(',')).join(' ');
 return `<div class="plot"><div class="lines">${[max,Math.ceil(max/2),1].map(n=>'<span style="top:'+((max-n)*90/(max-1)+5)+'%">'+n+'</span>').join('')}</div>
 <svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#f27245" stop-opacity=".28"/><stop offset="100%" stop-color="#f27245" stop-opacity="0"/></linearGradient></defs>
 <polygon points="${points[0][0]},100 ${line} ${points.at(-1)[0]},100" fill="url(#fade)"/>
 <polyline vector-effect="non-scaling-stroke" fill="none" stroke="var(--accent)" stroke-linejoin="round" stroke-width="3" points="${line}"/></svg>
 ${points.map(([x,y],i)=>button('view '+records[i],'','','dot','style="left:'+x+'%;top:'+y+'%;animation-delay:'+Math.round(45+4*x)+'ms" title="'+full(records[i])+' · '+metricValue(records[i],statKey)+' из '+max+'" aria-label="'+full(records[i])+'"')).join('')}</div>
 <div class="row muted"><span>${full(startDate)}</span><span>${full(endDate)}</span></div>`
}
function heat(y){
 let start=y+'-01-01',len=dayNum((y+1)+'-01-01')-dayNum(start),gap=(dateOf(start).getDay()+6)%7;
 return `<div class="row pager">${iconBtn('heat -1','left','Предыдущий год')}<h3>${y}</h3>${iconBtn('heat 1','right','Следующий год','iconBtn',y>=+today.slice(0,4)?'disabled':'')}</div><div class="heatScroll"><div class="heat">${'<i></i>'.repeat(gap)}${Array.from({length:len},(_,i)=>{
 const k=shift(start,i),d=db[k];return button((d?'view ':'edit ')+k,'','','','style="background:'+(colors[d?.mood]||'var(--soft)')+'" aria-label="'+full(k)+'" title="'+full(k)+' · '+(moods[d?.mood]||'Нет отметки')+'" '+(k>today?'disabled':''))
 }).join('')}</div></div><div class="legend">${colors.map((c,i)=>'<span><i style="background:'+c+'"></i>'+moods[i]+'</span>').join('')}</div>`
}
function statsPage(){
 let keys=days().filter(k=>k>=startDate&&k<=endDate),all={mood:'Настроение',...metrics};
 return `<div class="container page">${heading('stats','Статистика')}
 <div class="toolbar row wrap">${seg('period',[['7','Неделя'],['30','30 дней'],['365','Год'],['custom','Период']],period)}${button('go year','Итоги года','spark','btn small')}</div>
 ${period==='custom'?'<div class="range">'+field('С','<input id="start" type="date" max="'+endDate+'" value="'+startDate+'">')+field('По','<input type="date" id="end" min="'+startDate+'" max="'+today+'" value="'+endDate+'">')+button('range','Применить','','btn')+'</div>':''}
 <section class="paper"><div class="row wrap"><h2>${all[statKey]}</h2><span class="muted">${plural(keys.length)} с записями</span></div>
 ${chart(keys)}<div class="miniStats">${Object.entries(all).map(([m,title])=>button('metric '+m,'<span>'+title+'</span><b>'+mean(keys.map(k=>metricValue(k,m)).filter(x=>x!=null))+' <small>/ '+(m==='mood'?5:10)+'</small></b>','','metric '+(statKey===m?'current':''))).join('')}</div></section>
 <section class="paper"><h2>Календарь настроения</h2>${heat(heatYear)}</section></div>`
}
function yearPage(){
 let keys=days().filter(k=>k.startsWith(year)),mo=Array.from({length:12},(_,i)=>keys.filter(k=>+k.slice(5,7)===i+1&&db[k].mood!=null).map(k=>db[k].mood));
 let avgs=mo.map(a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:-1),best=avgs.indexOf(Math.max(...avgs));
 let top=keys.filter(k=>db[k].score).sort((a,b)=>db[b].score-db[a].score)[0];
 let count=colors.map((_,i)=>keys.filter(k=>db[k].mood===i).length),fav=count.indexOf(Math.max(...count));
 let words=new Map();
 for(let k of keys)for(let w of ((db[k].text||'')+' '+(db[k].answer||'')).toLowerCase().match(/[а-яёa-z]{4,}/g)||[]){
   if(!'сегодня вчера очень было была были этот меня тебе себя просто если потом когда потому чтобы этом после'.split(' ').includes(w))words.set(w,(words.get(w)||0)+1)
 }
 let bestWords=[...words].sort((a,b)=>b[1]-a[1]).slice(0,7);
 return `<div class="container page"><div class="postcard"><div class="label">${ic('spark')} Итоги года</div><h1>${year}</h1><p>${plural(keys.length)} с записями · Селфи — ${keys.filter(k=>db[k].photo).length}</p></div>
 <div class="pager row">${iconBtn('year -1','left','Прошлый год')}<h2>${year}</h2>${iconBtn('year 1','right','Следующий год','iconBtn',year>=+today.slice(0,4)?'disabled':'')}</div>
 ${keys.length?`<div class="tileGrid">
 <div class="paper"><p>Лучшее настроение</p><h2>${avgs[best]>=0?cap(fmt(year+'-'+pad(best+1)+'-01',{month:'long'})):'—'}</h2></div>
 <div class="paper"><p>Частая эмоция</p><h2 class="inline">${count[fav]?face(fav)+moods[fav]:'—'}</h2></div>
 <div class="paper"><p>Лучшая оценка дня</p>${top?button('view '+top,short(top)+' · '+db[top].score+'/10','sparkle','textBtn'):'—'}</div>
 <div class="paper"><p>Частые слова</p><div class="badges">${bestWords.map(([w,n])=>'<span>'+esc(w)+' · '+n+'</span>').join('')||'—'}</div></div></div>
 <div class="inline wrap">${button('highlights','Лучшие моменты','film','primary')}${button('compare','Сравнить селфи','album')}</div>`:noDays()}</div>`
}
Object.assign(handlers,{
 period:p=>{period=p;if(p!=='custom'){startDate=shift(today,1-Number(p));endDate=today}render()},
 metric:m=>{statKey=m;render()},
 heat:n=>{heatYear+=+n;render();changePanel('.heat',+n)},
 range:()=>{let a=$('#start').value,b=$('#end').value;if(!a||!b||b>today||a>b)return toast('Проверь даты периода');startDate=a;endDate=b;render()},
 year:n=>{year+=+n;render();changePanel('.tileGrid',+n)},
 highlights:()=>{filmType='best';filmYear=year;go('film')}
})
