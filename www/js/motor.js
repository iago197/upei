// Regras do treino e da segurança (docs/metodo.md). Funções puras.
(function(G){
const {EX}=G.DADOS, DIA=864e5;
const REG={pesc:'Pescoço',omb:'Ombro',cot:'Cotovelo',pun:'Punho ou mão',lom:'Lombar',qua:'Quadril',joe:'Joelho',tor:'Tornozelo ou pé'};
const tem=(v,x)=>Array.isArray(v)&&v.includes(x);
const imc=r=>r.peso&&r.altura?r.peso/((r.altura/100)**2):null;
// ---------- triagem ----------
function triagem(r){ const v=[],a=[],proib=new Set(),bloq={},limReg={}; let max=5;
  if(r.faixa==='u18')return{estado:'fora',motivos:['Esta versão é só para maiores de 18 anos.'],proib,bloq,limReg,max:0};
  if(r.gestante==='sim')return{estado:'fora',motivos:['Esta versão ainda não monta treinos para gestação ou pós-parto de até 6 meses. É um limite do app: converse com quem acompanha você sobre os exercícios indicados.'],proib,bloq,limReg,max:0};
  const S={peito:'Dor, aperto ou pressão no peito',desmaio:'Desmaio ou perda de equilíbrio por tontura',ar:'Falta de ar fora do comum ou coração disparado',lesao:'Sinal de lesão durante o treino'};
  for(const k in S)if(tem(r.sinais,k))v.push(S[k]);
  const superv=tem(r.sinais,'superv'); if(superv)v.push('Orientação de treinar só com supervisão');
  if(r.emag==='sim')v.push('Emagrecimento sem querer nos últimos 6 meses');
  const cond=(r.cond||[]).filter(x=>x!=='nada'); if(cond.length){ if(r.liberado!=='sim')v.push('Condição de saúde sem liberação para treinar em casa'); else a.push('Condição de saúde liberada')}
  if(r.cirurgia==='semalta')v.push('Cirurgia recente sem alta para exercício');
  const dor=r.dor||{},reg=(r.regioes||[]).filter(x=>x!=='nada'); let fortes=0;
  reg.forEach(k=>{const n=dor[k]??5;if(n>=4){bloq[k]=1;fortes++}else if(n>=1)limReg[k]=2;if(n>=7)v.push('Dor forte: '+REG[k].toLowerCase());if(n>=1)a.push('Dor em '+REG[k].toLowerCase())});
  if(fortes>=3)v.push('Dor em três ou mais regiões');
  if(reg.length&&(r.lesao||[]).some(x=>x!=='nada'))v.push('Sinal de lesão que precisa de avaliação');
  if(reg.length&&r.tratamento==='em'){ if(r.liberado!=='sim')v.push('Lesão em tratamento sem liberação'); reg.forEach(k=>bloq[k]=1)}
  const i=imc(r); if(i>=35)a.push('IMC'); if(r.faixa==='65')a.push('65 anos ou mais'); if(r.faixa==='45'&&(r.ativo==='parado'||r.ativo==='vezes'))a.push('Retorno após os 45 anos');
  const c=x=>cond.includes(x);
  if(c('coracao')||c('pressao')){proib.add('iso').add('cab');max=Math.min(max,3)} if(c('diabetes'))proib.add('imp'); if(c('osteo')){proib.add('imp').add('flex').add('equi')} if(c('labir')){proib.add('cab').add('equi').add('chao');['EH8','EH9','EH10','QU12'].forEach(x=>proib.add(x))}
  if(c('hernia'))['CO5','CO6','CO7','CO8','CO9','PH1','PH4','PH6','PH9','JO10','JO13','QU11','QU12','QU13','EV8','EH14','CO10','CO11','QU6','JO12','JO14'].forEach(x=>proib.add(x)); if(c('pulmao'))['CA7','CA8','CA6'].forEach(x=>proib.add(x));
  if(r.chao&&r.chao!=='sim')proib.add('chao'); if(r.salto==='nao')proib.add('imp');
  let estado='verde'; if(a.length){estado='amarelo';proib.add('imp');max=Math.min(max,3)} if(r.faixa==='65')max=Math.min(max,2);
  if(v.length){ if(r.avaliado&&!superv&&!sinalNovo(r))estado='amarelo'; else estado='vermelho' ; proib.add('imp');max=Math.min(max,3)}
  return{estado,motivos:v,avisos:a,proib,bloq,limReg,max,superv}}
const sinalNovo=r=>!!(r.travaEm&&(!r.avaliado||r.travaEm>r.avaliado));
const teto=r=>{let t={nunca:2,m6:3,m24:4,mais:5}[r.forca]||2;if(r.ativo==='parado'||r.ativo==='vezes')t=Math.min(t,2);return t};
const temItem=(r,k)=>k.split('|').some(x=>tem(r.equip,x)), temEq=(e,r)=>!e.eq||e.eq.split('+').every(k=>temItem(r,k)), faltaEq=(e,r)=>e.eq?e.eq.split('+').filter(k=>!temItem(r,k)):[];
// com pesos livres ou máquinas a dificuldade vem da carga, então vale a experiência, não o nível no peso do corpo
const GYM=['olimpica','supinoM','ombroM','pulley','remadaM','polia','leg','extensora','flexora'],comPeso=r=>['halter',...GYM].some(k=>tem(r.equip,k)),academia=r=>GYM.filter(k=>tem(r.equip,k)).length>=3;
const nivelDe=(e,E)=>{const n=E.nivel[e.pad]||1;return e.peso&&comPeso(E.r)?Math.max(n,Math.min(4,teto(E.r))):n};
const nota=(e,E)=>e.dif+(e.peso&&comPeso(E.r)?100+((teto(E.r)<3)===!!e.maq?20:0)+(e.base?30:0):0);
function pode(e,r,t,nivel){ if(!temEq(e,r))return false; if(t.proib.has(e.id)||e.tags.some(x=>t.proib.has(x)||t.bloq[x]))return false;
  let m=Math.min(t.max,nivel||5); e.tags.forEach(x=>{if(t.limReg[x])m=Math.min(m,t.limReg[x])}); return e.dif<=m}
// ---------- dose ----------
const DOSE={massa:[3,8,15,75],forca:[3,5,8,120],peso:[3,10,15,50],gordura:[3,10,15,50],definir:[3,8,15,65],folego:[2,10,15,30],saude:[2,8,12,60],costas:[3,8,12,60],mobil:[2,8,12,45],aprender:[3,5,8,100]};
const TEMPO={10:[2,3,2,0,30],15:[3,4,2,1,30],20:[4,5,2,1,40],30:[5,5,3,2,40],45:[6,6,3,3,60],60:[7,7,3,4,90],75:[8,7,3,8,90],90:[8,9,4,12,90]};
const adaptando=(r,h)=>(r.ativo==='parado'||r.ativo==='vezes')&&h.filter(x=>x.ok&&x.tipo!=='LEVE').length<12;
// ---------- semana ----------
const seg=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x};
const iso=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function semana(r,niveis){ // dia da semana 1=seg..7=dom -> tipo
  const dias=[...(r.dias||[])].sort((a,b)=>a-b),med=comPeso(r)?Math.max(med_(niveis),Math.min(3,teto(r))):med_(niveis),o={}; let n=0,ult=-9,alt=0;
  if(academia(r)&&r.faixa!=='65'&&teto(r)>=4&&dias.length>=5){const T=dias.length===5?['EMP','PUX','PER','SUP','INF']:['EMP','PUX','PER','EMP','PUX','PER'];dias.forEach((d,i)=>o[d]=T[i]||'LEVE');return o}
  const dividido=med>=3&&dias.length>=4, maxF=med<3?3:4;
  dias.forEach(d=>{ if(n>=maxF||(!dividido&&d-ult===1)||(!dividido&&d===7&&o[1]&&'AB'.includes(o[1])))o[d]='LEVE';
    else{o[d]=dividido?(alt%2?'INF':'SUP'):(alt%2?'B':'A');alt++;n++;ult=d}});
  return o}
// dias sugeridos para cada quantidade de treinos por semana
const PADRAO={1:[1],2:[1,4],3:[1,3,5],4:[1,3,5,6],5:[1,2,3,5,6],6:[1,2,3,4,5,6]};
// treinos da semana sem repetir: Treino 1, Treino 2...
function treinos(E){const w=semana(E.r,E.nivel),L=[];Object.keys(w).map(Number).sort((a,b)=>a-b).forEach(d=>{const x=L.find(z=>z.tipo===w[d]);x?x.dias.push(d):L.push({tipo:w[d],dias:[d]})});L.forEach((x,i)=>x.n=i+1);return L}
const med_=nv=>{const a=['EH','EV','PV','JO','QU','CF','CL'].map(k=>(nv||{})[k]||1).sort((x,y)=>x-y);return a[3]};
const NOME={A:'Corpo todo A',B:'Corpo todo B',SUP:'Parte de cima',INF:'Parte de baixo',EMP:'Empurrar: peito, ombros e tríceps',PUX:'Puxar: costas e bíceps',PER:'Pernas e abdômen',CORE:'Abdômen e mobilidade',LEVE:'Dia leve'};
const VAGAS={A:['JO','EH','PH','QU','CF','PA','CL'],B:['QU','EV','PV','JO','CL','EH','CF'],SUP:['EH','PH','EV','CF','PV','CL','EH'],INF:['JO','QU','JO','QU','PA','CL','CF'],CORE:['CF','CL','QU','CF'],LEVE:[],EMP:['EH','EV','EH','EL','TR','TR','CF'],PUX:['PV','PH','PV','BI','PH','BI','CL'],PER:['JO','QU','JO','QU','PA','CF','CL']};
const VAGG={A:['JO','EH','PH','QU','TR','CF','PA','EL','BI'],B:['QU','EV','PV','JO','BI','CF','EH','PH','TR'],SUP:['EH','PH','EV','PV','EL','BI','TR','EH','PH'],INF:['JO','QU','JO','QU','PA','CF','CL','JO','QU'],EMP:['EH','EV','EH','EL','TR','TR','CF','EH','CL'],PUX:['PV','PH','PV','BI','PH','BI','CL','PV','CF'],PER:['JO','QU','JO','QU','PA','CF','CL','JO','QU']};
const PARENTE={PV:['PH','EV','EL'],PH:['PV','EV'],BI:['PH','PV'],TR:['EH','EV'],EL:['EV'],EH:['TR','EV'],EV:['EL','EH'],JO:['QU','PA'],QU:['JO','PA'],PA:['JO','QU'],CF:['CL'],CL:['CF','QU'],CA:['JO']};
const SUBS={BI:['PH','PV'],TR:['EH'],EL:['EV','PV'],EH:['PV','CF'],EV:['EH','PV'],PV:['PH','CL','CF'],PH:['PV','CL'],JO:['QU','CF'],QU:['JO','CF'],PA:['QU','CL'],CF:['CL','QU'],CL:['CF','QU'],CA:[]};
function escolhe(pad,r,t,E,usados){ const L=Object.values(EX).filter(e=>e.pad===pad&&!usados.has(e.id)&&!tem(E.evitar,e.id)&&pode(e,r,t,nivelDe(e,E))),melhor=L=>L.reduce((a,b)=>nota(b,E)>nota(a,E)?b:a);
  if(!L.length)return null; const pref=E.prefere&&L.find(e=>e.id===E.prefere[pad]&&(!comPeso(r)||e.peso)), e=pref||melhor(L), x=EX[(E.trocas||{})[e.id]]; if(!x||tem(E.evitar,x.id)||!pode(x,r,t,5))return e; if(!usados.has(x.id))return x; const L2=L.filter(y=>y.id!==e.id); return L2.length?melhor(L2):null}
const dur=(it)=>{const e=EX[it.id],x=e.tipo==='seg'?it.alvo+4:it.alvo*4;return it.series*(x*(e.lado?2:1)+it.desc)};
function sessao(E,tipo,op={}){ const r=E.r,t=triagem(r),h=E.hist||[]; if(t.estado==='vermelho'||t.estado==='fora')return{erro:'bloqueio',t};
  const min=+r.tempo||20,T=TEMPO[min]||TEMPO[20],obj=r.principal||(r.obj||[])[0]||'saude',D=DOSE[obj]||DOSE.saude,ad=adaptando(r,h),us=new Set(),itens=[];
  const mo=(ids)=>ids.map(i=>EX[i]).filter(e=>pode(e,r,t,5)); let series=Math.min(T[2],D[0]+(min>=90&&D[0]>2?1:0)); if(ad||tipo==='CORE')series=Math.min(series,2); if(op.leve)series=Math.max(1,Math.floor(series/2)); else if(op.menos)series=Math.max(1,series-1);
  const [lo,hi]=ad&&obj==='forca'?[8,12]:[D[1],D[2]], desc=min<=20?T[4]:Math.min(D[3],T[4]);
  let max=obj==='forca'&&min<30?3:T[1]; const cond=['peso','gordura','definir','folego'].some(x=>tem(r.obj,x)||obj===x);
  const poe=(e,extra)=>{us.add(e.id);const c=(E.carga||{})[e.id]||{},s=e.tipo==='seg',iso=['BI','TR','EL','PA'].includes(e.pad),l=iso?Math.max(8,lo):lo,h=iso?Math.max(12,hi):hi,a=s?Math.min(45,c.alvo||15):Math.min(e.peso?h:Math.max(h,20),Math.max(l,c.alvo||l));itens.push({id:e.id,series,alvo:a,topo:s?30:h,desc,...extra})};
  if(tipo==='LEVE'){ const cs=Object.values(EX).filter(e=>e.pad==='CA'&&!e.eq&&e.tipo==='seg'&&e.dif<=2&&!tem(E.evitar,e.id)&&pode(e,r,t,2)),ms=mo(['MO2','MO4','MO3','MO9','MO1','MO6']); const n=Math.max(3,Math.min(8,Math.round((min-3)/2)));
    const mix=[];for(let i=0;mix.length<n&&i<8;i++){if(cs[i%Math.max(1,cs.length)]&&i<cs.length)mix.push(cs[i]);if(ms[i]&&mix.length<n)mix.push(ms[i])} mix.forEach(e=>itens.push({id:e.id,series:min>=30?2:1,alvo:e.pad==='CA'?60:40,topo:60,desc:20,leve:1}))}
  else{ const V=[...(comPeso(r)&&VAGG[tipo]||VAGAS[tipo])]; if(r.foco){const F={peito:'EH',costas:tipo==='B'?'PV':'PH',ombros:'EV',abd:'CF',gluteos:'QU',pernas:'JO'}[r.foco];if(F&&V.includes(F)&&!(tipo==='CORE')){V.splice(V.indexOf(F),1);V.unshift(F)}}
    if(r.faixa==='65')itens.push(...mo(['MO9']).map(e=>({id:e.id,series:2,alvo:20,topo:30,desc:20,leve:1})));
    for(const p of V){ if(us.size>=max)break; let e=escolhe(p,r,t,E,us); if(!e)for(const q of SUBS[p]){e=escolhe(q,r,t,E,us);if(e)break} if(e)poe(e)}
    if(us.size<3&&!(tipo==='CORE'))for(const p of['QU','CF','CL','PV','JO','EH','EV','PA']){let e;while(us.size<3&&(e=escolhe(p,r,t,E,us)))poe(e)}
    if(us.size<(tipo==='CORE'?2:3))return{erro:'poucos',t};
    const total=()=>T[0]*60+T[3]*60+itens.reduce((s,i)=>s+dur(i),0);
    while(total()>min*60*1.08&&itens.some(i=>i.series>2))itens.filter(i=>i.series>2).pop().series--;
    while(total()>min*60*1.08&&us.size>3){const i=itens.pop();us.delete(i.id)}
    if(cond&&(r.obj||[]).length&&min>=20&&!op.leve){const L=Object.values(EX).filter(e=>e.pad==='CA'&&!['CA9','CA10'].includes(e.id)&&e.tipo==='seg'&&!tem(E.evitar,e.id)&&pode(e,r,t,Math.min(5,(E.nivel.CA||1)+1))).sort((a,b)=>b.dif-a.dif)[0];const sobra=min*60*1.08-total();if(L&&sobra>=90)itens.push({id:L.id,series:Math.min(op.menos?2:6,Math.floor(sobra/60)),alvo:30,topo:30,desc:30,cond:1})}
  }
  // trocas também valem para aeróbico e dia leve
  itens.filter(i=>i.cond||i.leve).forEach(i=>{const x=EX[(E.trocas||{})[i.id]];if(x&&!itens.some(z=>z.id===x.id)&&!tem(E.evitar,x.id)&&pode(x,r,t,5))i.id=x.id});
  const pads=new Set(itens.map(i=>EX[i.id].pad)),mao=itens.some(i=>EX[i.id].tags.includes('pun'));
  const apar=T[0]>=3&&tipo!=='LEVE'?mo(['CA10','CA9']).slice(0,1):[];
  const aq=[...(apar.length?apar.map(e=>({id:e.id,alvo:120})):mo(tipo==='LEVE'?[]:['CA1','CA2']).slice(0,1).map(e=>({id:e.id,alvo:60}))),...(tipo==='LEVE'?[]:mo([...(mao?['MO5']:[]),'MO1',...(pads.has('JO')||pads.has('PA')?['MO3']:[]),'MO2','MO4']).slice(0,Math.max(1,T[0]*2-(apar.length?4:2))).map(e=>({id:e.id,alvo:30})))];
  const fi=mo([...(pads.has('EH')?['MO7']:[]),...(pads.has('JO')?['MO6']:[]),'MO8']).slice(0,Math.max(0,Math.min(3,T[3]*2))).map(e=>({id:e.id,alvo:30}));
  const s={tipo,nome:NOME[tipo],aq,itens,fi,t}; s.min=Math.max(5,Math.round((aq.concat(fi).reduce((x,i)=>x+i.alvo+5,0)+itens.reduce((x,i)=>x+dur(i),0))/60)); return s}
const porque=(it,E)=>{const e=EX[it.id],F={EH:'trabalha peito e tríceps',EV:'fortalece os ombros',PV:'cuida das costas e da postura',PH:'fortalece as costas',JO:'trabalha as coxas',QU:'fortalece glúteos e a parte de trás das coxas',PA:'fortalece as panturrilhas',CF:'fortalece o abdômen',BI:'fortalece o bíceps',TR:'fortalece o tríceps',EL:'fortalece a lateral dos ombros',CL:'dá estabilidade ao tronco',CA:'melhora o fôlego',MO:'melhora a mobilidade'};return (F[e.pad])+(it.leve||e.pad==='MO'?'.':', no seu nível atual.')};
// ---------- hoje ----------
function hoje(E,agora=new Date()){ const w=semana(E.r,E.nivel),d0=seg(agora),dn=(new Date(agora).getDay()+6)%7+1,dIso=iso(agora),feitos=(E.hist||[]).filter(x=>x.ok&&x.d>=iso(d0)&&x.d<=iso(+d0+6*DIA+DIA/12));
  const feitoHoje=feitos.some(x=>x.d===dIso),fim=feitos.filter(x=>x.plano).map(x=>x.plano),dias=Object.keys(w).map(Number).sort((a,b)=>a-b);
  // o que falta nunca passa da meta, mesmo se os dias mudarem no meio da semana
  const falta=dias.filter(d=>!fim.includes(d)),ini=[E.inicio,E.volta].filter(x=>x&&x>=iso(d0)&&x<=dIso).sort().pop(),meta=ini?Math.max(1,dias.filter(d=>iso(+d0+(d-1)*DIA)>=ini).length):dias.length,antes=d=>+(!!ini&&iso(+d0+(d-1)*DIA)<ini),vale=d=>feitoHoje?d>dn:d>=dn,livres=[...falta.filter(vale),...falta.filter(d=>!vale(d)).sort((a,b)=>antes(a)-antes(b)||a-b)].slice(0,Math.max(0,meta-fim.length)),pend=falta.filter(d=>livres.includes(d)), atras=pend.filter(d=>d<dn&&iso(+d0+(d-1)*DIA)>=(ini||E.inicio||'')), out={w,dn,feitos:fim.length,meta,curta:!!ini&&meta<dias.length,feitoHoje,livres};
  if(!feitoHoje){ if(pend.includes(dn))out.dia=dn; else if(atras.length)out.dia=atras[0],out.atrasado=true; else if(ini&&pend.length&&!pend.some(d=>d>dn))out.dia=livres[0] } if(out.dia)out.tipo=w[out.dia];
  out.prox=pend.find(d=>d>dn)||null; out.depois=out.prox||(fim.length>=meta?dias[0]:dias.find(d=>d>dn)||(dn<7?dn+1:dias[0])); return out}
// ---------- progressão ----------
function avaliar(E,id){ const L=[];for(const s of(E.hist||[]))for(const i of(s.itens||[]))if(i.id===id&&!i.leve)L.unshift(i); const[a,b]=L; if(!a)return'manter'; if((a.dor||0)>=3)return'trocar';
  const ok=i=>i&&i.feito.length>=i.series&&i.feito.every(x=>x>=i.topo)&&i.esf!=='dificil'&&(i.dor||0)<=1, ruim=i=>i&&(i.esf==='dificil'||i.feito.filter(x=>x<i.piso).length>=2);
  if(ok(a)&&ok(b)&&(a.kg||0)===(b.kg||0))return'subir'; if(ruim(a)&&ruim(b))return'descer'; return'manter'}
// quem está parado ou começou agora só passa do nível 2 depois de 12 treinos; a cada 36, o teto sobe um nível
const tetoVivo=E=>{const n=(E.hist||[]).filter(x=>x.ok&&x.tipo!=='LEVE').length,b={nunca:2,m6:3,m24:4,mais:5}[E.r.forca]||2;return Math.min(5,(n<12?teto(E.r):b)+Math.floor(n/36))};
function proximo(E,id,dir){ const e=EX[id],t=triagem(E.r),L=Object.values(EX).filter(x=>x.pad===e.pad&&!x.peso&&(dir>0?x.dif===e.dif+1&&x.dif<=tetoVivo(E):x.dif<e.dif)&&pode(x,E.r,t,5)); if(!L.length)return null; return L.reduce((a,b)=>dir>0?(b.dif<a.dif?b:a):(b.dif>a.dif?b:a))}
function alvoNovo(i){ const s=EX[i.id].tipo==='seg',m=i.feito.length?Math.min(...i.feito):i.alvo; if(i.esf==='dificil')return Math.max(s?10:4,Math.min(i.alvo,m)); return Math.min(s?45:EX[i.id].peso?Math.max(i.topo,i.alvo):20,Math.max(i.alvo,m+(m>=i.alvo?(s?5:1):0)))}
function trocas(E,id){ const e=EX[id],t=triagem(E.r);return Object.values(EX).filter(x=>x.pad===e.pad&&x.id!==id&&pode(x,E.r,t,nivelDe(x,E)+1)).sort((a,b)=>a.dif-b.dif).map(x=>({e:x,acima:x.dif>nivelDe(x,E)}))}
// três sugestões: uma sem equipamento e duas com equipamentos diferentes; primeiro o que a pessoa tem
function opcoes(E,id,fora=[]){ const e=EX[id],t=triagem(E.r),out=[],tudo={...E.r,equip:[...new Set(Object.values(EX).flatMap(x=>x.eq?x.eq.split(/[+|]/):[]))]},Et={...E,r:tudo};
  const serve=x=>x.id!==id&&!fora.includes(x.id)&&!tem(E.evitar,x.id)&&pode(x,tudo,t,nivelDe(x,Et)+1), perto=(a,b)=>(a.dif>nivelDe(a,Et))-(b.dif>nivelDe(b,Et))||(!!a.iso!==!!e.iso)-(!!b.iso!==!!e.iso)||(e.peso?(b.base||0)-(a.base||0):0)||Math.abs(a.dif-e.dif)-Math.abs(b.dif-e.dif)||b.dif-a.dif;
  const poe=x=>{if(x&&!out.some(o=>o.e.id===x.id))out.push({e:x,acima:x.dif>nivelDe(x,Et),falta:faltaEq(x,E.r)})};
  const mesmo=Object.values(EX).filter(x=>x.pad===e.pad&&serve(x)).sort(perto),livre=L=>L.filter(x=>!x.eq);
  let sem=livre(mesmo)[0];if(!sem)for(const p of PARENTE[e.pad]||[]){sem=livre(Object.values(EX).filter(x=>x.pad===p&&serve(x))).sort(perto)[0];if(sem)break}
  const usados=new Set([e.eq||'']);for(const temos of[1,0])for(const x of mesmo.filter(x=>x.eq&&!!temEq(x,E.r)===!!temos).sort((p,q)=>temos?0:p.eq.split('+').length-q.eq.split('+').length)){if(out.length>=2)break;if(usados.has(x.eq))continue;usados.add(x.eq);poe(x)}
  if(sem)out.push({e:sem,acima:sem.dif>nivelDe(sem,Et),falta:[]});
  const irmaos=(PARENTE[e.pad]||[]).flatMap(p=>livre(Object.values(EX).filter(x=>x.pad===p&&serve(x))).sort(perto));
  for(const x of[...mesmo.filter(x=>temEq(x,E.r)),...mesmo,...irmaos]){if(out.length>=3)break;poe(x)}
  return out}
// próxima carga: passos pequenos
const maisKg=k=>!k?0:k<10?k+1:k<40?k+2:Math.max(k+2.5,Math.round(k*1.05/2.5)*2.5), menosKg=k=>!k?0:k<=1?k/2:k<=5?k-.5*Math.ceil(k*.2):Math.max(1,k<20?Math.min(k-1,Math.round(k*.9)):Math.floor(k*.9/2.5)*2.5);
// ---------- meta de peso ----------
function meta(r){ const i=imc(r),m=+r.pesoMeta;if(!m||!i)return{ok:true}; const h=(r.altura/100)**2,im=m/h,dif=(m-r.peso)/r.peso*100;
  if(dif<0){ if(i<18.5)return{ok:false,msg:'Seu peso já está abaixo da faixa usual. Converse com um profissional antes de pensar em perder.'}; if(r.faixa==='65')return{ok:false,msg:'A partir dos 65 anos, a meta de perda de peso deve ser feita com um profissional. O treino segue normalmente.'}; if(im<18.5)return{ok:false,msg:`Essa meta fica abaixo da faixa usual para a sua altura. O mínimo aceito é ${Math.ceil(18.5*h)} kg.`};
    const p=Math.min(10,-dif),et=-dif>10?Math.round(r.peso*.9*10)/10:m; return{ok:true,msg:(-dif>10?`Vamos por etapas. A primeira é chegar a ${String(et).replace('.',',')} kg`:'Boa meta. O prazo mínimo sugerido')+(-dif>10?', em':' é de')+` pelo menos ${Math.ceil(26*p/10)} semanas.`}}
  if(dif>0){ if(im>=30)return{ok:false,msg:'Essa meta fica acima da faixa que o app aceita. Escolha um valor menor.'}; if(dif>5)return{ok:true,msg:`Vamos por etapas. A primeira é chegar a ${String(Math.round(r.peso*1.05*10)/10).replace('.',',')} kg, em pelo menos 26 semanas.`}}
  return{ok:true}}
function pausa(E,agora=new Date()){const h=(E.hist||[]).filter(x=>x.ok);if(!h.length)return 0;return Math.floor((new Date(iso(agora)+'T12:00')-new Date(h[h.length-1].d+'T12:00'))/DIA)}
G.MOTOR={tetoVivo,temEq,faltaEq,comPeso,academia,nivelDe,opcoes,maisKg,menosKg,PADRAO,treinos,triagem,teto,pode,semana,sessao,hoje,avaliar,proximo,alvoNovo,trocas,meta,imc,porque,pausa,iso,REG,NOME}; if(typeof module!=='undefined')module.exports=G.MOTOR;
})(typeof window!=='undefined'?window:globalThis);
