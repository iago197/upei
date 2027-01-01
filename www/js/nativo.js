// Armazenamento local, lembretes, backup com senha e tela ligada.
(function(G){ const CH='treino.estado', cap=()=>G.Capacitor&&G.Capacitor.isNativePlatform&&G.Capacitor.isNativePlatform(), pl=n=>G.Capacitor&&G.Capacitor.Plugins&&G.Capacitor.Plugins[n];
const b64=u=>{let s='';const a=new Uint8Array(u);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}, un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function chave(senha,sal){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(senha),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:sal,iterations:250000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const FR=['Seu treino de hoje já está pronto.','O Upalango já está aquecendo.','É só abrir e começar. O resto eu organizo.','Um treino de cada vez. Vamos?'];
let ult=0;let tela_;const nat=()=>cap()?(tela_=tela_||G.Capacitor.registerPlugin('Tela')):null;
const idb=(m,f)=>new Promise((ok,er)=>{const o=indexedDB.open('upei',1);o.onupgradeneeded=()=>o.result.createObjectStore('fotos');o.onerror=()=>er(o.error);o.onsuccess=()=>{const t=o.result.transaction('fotos',m),q=f(t.objectStore('fotos'));t.oncomplete=()=>{ok(q.result);o.result.close()};t.onerror=()=>er(t.error)}});
G.NATIVO={
 cor(hex,claro,base){try{if(nat())nat().cor({hex,claro,base:base||hex}).catch(()=>{})}catch(e){}},
 // três cópias: a atual, a da abertura anterior e a nativa. Devolve as íntegras, da mais recente para a mais antiga.
 async ler(){const L=[],le=t=>{try{const o=t&&JSON.parse(t);if(o&&typeof o==='object'&&o.r&&Array.isArray(o.hist))L.push(o)}catch(e){}};for(const k of[CH,CH+'.ant'])try{le(localStorage.getItem(k))}catch(e){}
  if(cap()&&pl('Preferences'))for(const k of[CH,CH+'.ant'])try{le((await pl('Preferences').get({key:k})).value)}catch(e){}
  L.sort((a,b)=>(b._t||0)-(a._t||0));ult=L.length?L[0]._t||0:0;const v=new Set();return L.filter(o=>!v.has(o._t)&&v.add(o._t))},
 // só depois que o app abriu bem é que a cópia da abertura anterior é trocada
 firme(o){const t=JSON.stringify(o);try{localStorage.setItem(CH+'.ant',t)}catch(e){}if(cap()&&pl('Preferences'))pl('Preferences').set({key:CH+'.ant',value:t}).catch(()=>{})},
 gravar(o){ult=o._t=Math.max(Date.now(),ult+1);const t=JSON.stringify(o),nativo=cap()&&pl('Preferences');let ok=true;try{localStorage.setItem(CH,t)}catch(e){ok=false;try{localStorage.removeItem(CH+'.ant');localStorage.setItem(CH,t);ok=true}catch(x){}}
  if(nativo)pl('Preferences').set({key:CH,value:t}).catch(()=>{if(!ok&&this.falhou)this.falhou()});else if(!ok&&this.falhou)this.falhou()},
 async apagar(){for(const k of[CH,CH+'.ant']){try{localStorage.removeItem(k)}catch(e){} if(cap()&&pl('Preferences'))await pl('Preferences').remove({key:k}).catch(()=>{})}try{await this.fotosTodas()}catch(e){}try{await this.lembretes(null)}catch(e){}this.semDescanso();try{if(nat())await nat().widget({json:'',chama:'',relax:''})}catch(e){}},
 async fechar(estado,senha){const sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),d=await crypto.subtle.encrypt({name:'AES-GCM',iv},await chave(senha,sal),new TextEncoder().encode(JSON.stringify(estado)));return JSON.stringify({app:'upei',v:1,sal:b64(sal),iv:b64(iv),dados:b64(d)})},
 async abrir(texto,senha){const j=JSON.parse(texto);if(!j.dados||!j.sal)throw Error('arquivo');try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(j.iv)},await chave(senha,un(j.sal)),un(j.dados))))}catch(e){throw Error('senha')}},
 async compartilhar(nome,texto){ if(cap()){const r=await pl('Filesystem').writeFile({path:nome,data:btoa(texto),directory:'CACHE'});await pl('Share').share({title:'Backup do Upei',files:[r.uri]});return}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:'application/json'}));a.download=nome;a.click()},
 // um aviso por data, pelas próximas 4 semanas. Refeito ao abrir o app e depois de cada treino, então pula o que já foi feito.
 // pede = pode mostrar o pedido de permissão do Android
 async lembretes(r,reg,o={}){ const L=pl('LocalNotifications');if(!cap()||!L)return'web'; const p=await L.getPending(),v=p.notifications.filter(n=>n.id!==300);if(v.length)await L.cancel({notifications:v.map(n=>({id:n.id}))});
   const N=this.datas(r,reg,o.pula).concat(...(o.mais||[]).map((x,i)=>this.datas(x.r,null,x.pula).map(n=>({...n,id:n.id+300+i*40,title:n.title==='Hora do treino'?`Hora do treino: ${x.nome}`:n.title})))),fim=async()=>(await L.checkPermissions()).display;if(!N.length)return'desligado'; let q=await fim();if(q==='prompt'||(o.pede&&q!=='granted'))q=(await L.requestPermissions()).display;if(q!=='granted')return'negado';
   await L.createChannel({id:'treino',name:'Lembretes',importance:4}); await L.schedule({notifications:N}); return'ok'},
 datas(r,reg,pula=()=>false,ag=new Date()){const N=[],iso=G.MOTOR.iso;if(r&&r.lembrete&&r.lembrete!=='nao'&&r.hora&&(r.dias||[]).length){const[h,m]=r.hora.split(':').map(Number),ant=+r.lembrete;let ul=4;
    for(let i=0;i<=28;i++){const d=new Date(ag.getFullYear(),ag.getMonth(),ag.getDate()+i,h,m);if(!r.dias.includes((d.getDay()+6)%7+1)||pula(iso(d)))continue;const at=new Date(d-ant*6e4);if(at<=ag)continue;
     // aviso a mais de 10 dias quer dizer que o app não foi mais aberto: um por semana, sem cobrança
     const longe=i>10;if(longe){if(i-ul<7)continue;ul=i}const x=longe?['Quando quiser voltar','Tem um treino de 10 minutos esperando. No seu ritmo.']:[ant?`Treino daqui a ${ant} minutos`:'Hora do treino',FR[d.getDate()%FR.length]];N.push({id:100+i,channelId:'treino',title:x[0],body:x[1],schedule:{at,allowWhileIdle:true}})}}
   if(reg){const at=new Date(reg+'T10:00');if(at<=ag){at.setFullYear(ag.getFullYear(),ag.getMonth(),ag.getDate());if(at<=ag)at.setDate(at.getDate()+1)}N.push({id:200,channelId:'treino',title:'Hora de registrar',body:'Que tal anotar como está a sua evolução?',schedule:{at,allowWhileIdle:true}})}
   return N},
 // fim do descanso com o app em segundo plano. em = hora de término; sem hora, avisa já
 async descanso(em,prox){const L=pl('LocalNotifications');if(!cap()||!L)return;try{if((await L.checkPermissions()).display!=='granted')return;await L.createChannel({id:'descanso',name:'Fim do descanso',importance:5});await L.schedule({notifications:[{id:300,channelId:'descanso',title:'Descanso concluído',body:prox?`Agora: ${prox}`:'Vamos para a próxima série.',...(em?{schedule:{at:new Date(em),allowWhileIdle:true}}:{})}]})}catch(e){}},
 async semDescanso(){const L=pl('LocalNotifications');if(!cap()||!L)return;try{await L.cancel({notifications:[{id:300}]});await L.removeDeliveredNotifications({notifications:[{id:300,title:'',body:''}]})}catch(e){}},
 async pedeAviso(){const L=pl('LocalNotifications');if(cap()&&L)try{if((await L.checkPermissions()).display==='prompt')await L.requestPermissions()}catch(e){}},
 temW(){return!!nat()}, async widget(o){const n=nat();if(n)await n.widget({json:JSON.stringify({dias:o.dias,bg:o.bg,tx:o.tx,sb:o.sb,lk:o.lk}),chama:o.chama||'',relax:o.relax||''})},
 async wPino(){try{return!!(await nat().pino()).ok}catch(e){return false}},
 ajustes(){try{if(nat())nat().ajustes().catch(()=>{})}catch(e){}},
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
