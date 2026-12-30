// Armazenamento local, lembretes, backup com senha e tela ligada.
(function(G){ const CH='treino.estado', cap=()=>G.Capacitor&&G.Capacitor.isNativePlatform&&G.Capacitor.isNativePlatform(), pl=n=>G.Capacitor&&G.Capacitor.Plugins&&G.Capacitor.Plugins[n];
const b64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}, un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function chave(senha,sal){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:sal,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
let tela_;const nat=()=>cap()?(tela_=tela_||G.Capacitor.registerPlugin('Tela')):null;
const idb=(m,f)=>new Promise((ok,er)=>{const o=indexedDB.open('upei',1);o.onupgradeneeded=()=>o.result.createObjectStore('fotos');o.onerror=()=>er(o.error);o.onsuccess=()=>{const t=o.result.transaction('fotos',m),q=f(t.objectStore('fotos'));t.oncomplete=()=>{ok(q.result);o.result.close()};t.onerror=()=>er(t.error)}});
G.NATIVO={
 cor(hex,claro){try{if(nat())nat().cor({hex,claro}).catch(()=>{})}catch(e){}},
 async ler(){ let t=null;try{t=localStorage.getItem(CH)}catch(e){} if(!t&&cap()&&pl('Preferences'))try{t=(await pl('Preferences').get({key:CH})).value}catch(e){} try{return t?JSON.parse(t):null}catch(e){return null}},
 gravar(o){const t=JSON.stringify(o);try{localStorage.setItem(CH,t)}catch(e){} if(cap()&&pl('Preferences'))pl('Preferences').set({key:CH,value:t}).catch(()=>{})},
 async apagar(){try{localStorage.removeItem(CH)}catch(e){} if(cap()&&pl('Preferences'))await pl('Preferences').remove({key:CH});await this.fotosTodas();await this.lembretes(null)},
 async fechar(estado,senha){const sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),d=await crypto.subtle.encrypt({name:'AES-GCM',iv},await chave(senha,sal),new TextEncoder().encode(JSON.stringify(estado)));return JSON.stringify({app:'upei',v:1,sal:b64(sal),iv:b64(iv),dados:b64(d)})},
 async abrir(texto,senha){const j=JSON.parse(texto);if(!j.dados||!j.sal)throw Error('arquivo');try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(j.iv)},await chave(senha,un(j.sal)),un(j.dados))))}catch(e){throw Error('senha')}},
 async compartilhar(nome,texto){ if(cap()){const r=await pl('Filesystem').writeFile({path:nome,data:btoa(texto),directory:'CACHE'});await pl('Share').share({title:'Backup do Upei',files:[r.uri]});return}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:'application/json'}));a.download=nome;a.click()},
 async lembretes(r,reg){ const L=pl('LocalNotifications');if(!cap()||!L)return'web'; const p=await L.getPending();if(p.notifications.length)await L.cancel({notifications:p.notifications.map(n=>({id:n.id}))});
   const N=[]; if(r&&r.lembrete&&r.lembrete!=='nao'&&r.hora&&(r.dias||[]).length){const[h,m]=r.hora.split(':').map(Number),ant=+r.lembrete;
    r.dias.forEach(d=>{let t=h*60+m-ant,w=d%7+1;if(t<0){t+=1440;w=w===1?7:w-1}N.push({id:100+d,channelId:'treino',title:ant?`Treino daqui a ${ant} minutos`:'Hora do treino',body:'Seu treino de hoje já está pronto.',schedule:{on:{weekday:w,hour:Math.floor(t/60),minute:t%60},allowWhileIdle:true}})})}
   if(reg){const at=new Date(reg+'T10:00'),ag=new Date();if(at<=ag){at.setFullYear(ag.getFullYear(),ag.getMonth(),ag.getDate());if(at<=ag)at.setDate(at.getDate()+1)}N.push({id:200,channelId:'treino',title:'Hora de registrar',body:'Que tal anotar como está a sua evolução?',schedule:{at,allowWhileIdle:true}})}
   if(!N.length)return'desligado'; if((await L.requestPermissions()).display!=='granted')return'negado';
   await L.createChannel({id:'treino',name:'Lembretes',importance:4}); await L.schedule({notifications:N}); return'ok'},
 // fotos: só na pasta interna do app, nunca na galeria
 async fotoSalva(n,b64){if(cap()){await pl('Filesystem').writeFile({path:'fotos/'+n,data:b64,directory:'DATA',recursive:true});this.fotoTemp()}else await idb('readwrite',s=>s.put(b64,n))},
 async fotoLe(n){return'data:image/jpeg;base64,'+(cap()?(await pl('Filesystem').readFile({path:'fotos/'+n,directory:'DATA'})).data:await idb('readonly',s=>s.get(n)))},
 async fotoApaga(n){try{if(cap())await pl('Filesystem').deleteFile({path:'fotos/'+n,directory:'DATA'});else await idb('readwrite',s=>s.delete(n))}catch(e){}},
 // a câmera deixa um arquivo temporário na pasta privada do app
 async fotoTemp(){if(!cap())return;try{const F=pl('Filesystem'),r=await F.readdir({path:'Pictures',directory:'EXTERNAL'});for(const f of r.files)await F.deleteFile({path:'Pictures/'+f.name,directory:'EXTERNAL'}).catch(()=>{})}catch(e){}},
 async fotosTodas(){try{if(cap())await pl('Filesystem').rmdir({path:'fotos',directory:'DATA',recursive:true});else await idb('readwrite',s=>s.clear())}catch(e){}this.fotoTemp()},
 tela(on){try{if(nat())nat().manter({ligada:!!on}).catch(()=>{});else if(navigator.wakeLock){if(on)navigator.wakeLock.request('screen').then(w=>G._wl=w).catch(()=>{});else if(G._wl){G._wl.release();G._wl=null}}}catch(e){}},
 voltar(fn){const A=pl('App');if(cap()&&A)A.addListener('backButton',fn)}, sair(){const A=pl('App');if(A)A.minimizeApp()}
}; if(typeof module!=='undefined')module.exports=G.NATIVO;
})(typeof window!=='undefined'?window:globalThis);
