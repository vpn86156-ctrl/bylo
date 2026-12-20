// Each record and photo has a separate nonce. Re-wrapping the data key does not rewrite photos.
const vault=(()=>{
 const utf=new TextEncoder(), decode=x=>new TextDecoder().decode(x);
 let db,master,raw,header,rev;
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
 const from=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
 const aes={name:'AES-GCM',length:256}, usages=['encrypt','decrypt'];
 const keyFor=r=>crypto.subtle.importKey('raw',r,aes,false,usages);
 async function derive(pass,salt){
   let src=await crypto.subtle.importKey('raw',utf.encode(pass),'PBKDF2',false,['deriveKey']);
   return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:from(salt)},src,aes,false,usages)
 }
 async function seal(k,bytes,id){
   let iv=random(12),data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf.encode(id)},k,bytes);
   return new Blob([iv,data])
 }
 async function open(k,blob,id){
   let b=await blob.arrayBuffer();
   return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:utf.encode(id)},k,b.slice(12))
 }
 async function wrap(bytes,pin){
   let salt=b64(random(16)),local=pin?null:await crypto.subtle.generateKey(aes,false,usages);
   let wrapped=b64(await (await seal(local||await derive(pin,salt),bytes,'bylo-v1')).arrayBuffer());
   return {local,salt,wrapped}
 }
 async function unwrap(h,pin){
   return open(h.local||await derive(pin,h.salt),new Blob([from(h.wrapped)]),'bylo-v1')
 }
 const req=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const read=(store,id)=>req(db.transaction(store).objectStore(store).get(id));
 async function init(){
   let r=indexedDB.open('bylo-local',1);
   r.onupgradeneeded=()=>['meta','media','items'].forEach(s=>r.result.createObjectStore(s));
   db=await req(r);
   if(!await read('meta','head')){
     let candidate=await wrap(random(32));
     let tx=db.transaction('meta','readwrite'),s=tx.objectStore('meta');
     if(!await req(s.get('head'))){s.put(candidate,'head');s.put(0,'rev')}
   }
   header=await read('meta','head');
   return !header.local
 }
 async function unlock(pin){
   header=await read('meta','head');raw=await unwrap(header,pin);master=await keyFor(raw);
   let t=db.transaction(['items','meta']),s=t.objectStore('items');
   let [ids,rows,v]=await Promise.all([req(s.getAllKeys()),req(s.getAll()),req(t.objectStore('meta').get('rev'))]);
   rev=v;
   return Object.fromEntries(await Promise.all(ids.map(async(id,i)=>[id,JSON.parse(decode(await open(master,rows[i],id)))])))
 }
 function commit(ops,newHead=null,reset=false){
   return new Promise((resolve,reject)=>{
     let tx=db.transaction(['meta','items','media'],'readwrite'),m=tx.objectStore('meta'),r=m.get('rev');
     let conflict=false;
     r.onsuccess=()=>{
       if(rev!==r.result){conflict=true;tx.abort();return}
       if(reset){tx.objectStore('items').clear();tx.objectStore('media').clear()}
       for(const [table,id,b] of ops){let o=tx.objectStore(table);b?o.put(b,id):o.delete(id)}
       if(newHead)m.put(newHead,'head');
       m.put(rev+1,'rev')
     };
     tx.oncomplete=()=>{rev++;if(newHead)header=newHead;resolve()};
     tx.onabort=()=>reject(new Error(conflict?'Дневник изменён в другой вкладке. Обнови страницу.':'Запись не сохранена. Проверь свободное место.'))
   })
 }
 async function save(id,value,add={},remove=[]){
   let ops=[['items',id,value?await seal(master,utf.encode(JSON.stringify(value)),id):null]];
   for(let [key,blob] of Object.entries(add))ops.push(['media',key,await seal(master,await blob.arrayBuffer(),key)]);
   for(let key of remove)ops.push(['media',key,null]);
   await commit(ops)
 }
 async function photo(id){
   return new Blob([await open(master,await read('media',id),id)],{type:'image/jpeg'})
 }
 async function changePin(current,pin){
   if(!header.local)try{await unwrap(header,current)}catch{throw Error('Неверный текущий PIN-код')}
   await commit([],await wrap(raw,pin))
 }
 const frame=b=>{let v=new DataView(new ArrayBuffer(4));v.setUint32(0,b.size);return [v,b]};
 async function backup(pass,progress){
   let before=rev,parts=[],ids=[];
   for(let table of ['items','media']){
     for(let id of await req(db.transaction(table).objectStore(table).getAllKeys()))ids.push([table,id])
   }
   let h=await wrap(raw,pass);
   parts.push('BYLO1',...frame(new Blob([JSON.stringify(h)])),...frame(await seal(master,utf.encode(JSON.stringify(ids)),'index')));
   for(let [i,[table,id]] of ids.entries()){
     let data=await read(table,id);parts.push(...frame(data));progress((i+1)/ids.length)
   }
   if(before!==await read('meta','rev'))throw Error('Дневник изменился. Повтори сохранение.');
   return new Blob(parts,{type:'application/octet-stream'})
 }
 async function restore(file,pass,progress){
   let pos=5;
   async function next(){
     let len=new DataView(await file.slice(pos,pos+4).arrayBuffer()).getUint32(0);pos+=4;
     if(!len||pos+len>file.size)throw Error();
     let b=file.slice(pos,pos+len);pos+=len;return b
   }
   if(await file.slice(0,5).text()!=='BYLO1')throw Error();
   let h=JSON.parse(await (await next()).text());h.local=null;
   let bytes=await unwrap(h,pass),k=await keyFor(bytes);
   let ids=JSON.parse(decode(await open(k,await next(),'index'))),ops=[];
   for(let [i,[table,id]] of ids.entries()){
     if(!['items','media'].includes(table)||!/^[a-z0-9:-]+$/.test(id))throw Error();
     let b=await next(),v=await open(k,b,id);
     if(table==='items'){
       let item=JSON.parse(decode(v));
       if(item.id!==id&&id!=='prefs')throw Error();
       if(!/^(?:prefs|\d{4}-\d{2}-\d{2}|(?:letter|wish):[a-f0-9-]{36})$/.test(id))throw Error();
       for(const key of ['thumb','avatar'])if(item[key]&&!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(item[key]))throw Error();
       for(const key of ['date','done','created'])if(item[key]&&!/^\d{4}-\d{2}-\d{2}$/.test(item[key]))throw Error();
       if(item.point&&(!Array.isArray(item.point)||item.point.length!==2||!item.point.every(Number.isFinite)))throw Error();
       for(const key of ['mood','score','energy','health','stress','focus'])if(item[key]!=null&&!Number.isInteger(item[key]))throw Error();
     }
     ops.push([table,id,b]);progress((i+1)/ids.length)
   }
   if(pos!==file.size)throw Error();
   await commit(ops,await wrap(bytes,pass),true)
 }
 return {init,unlock,save,photo,changePin,get locked(){return !header?.local},backup,restore,forget(){master=raw=null}}
})();
