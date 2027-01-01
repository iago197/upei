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
  if(c('hernia'))['CO5','CO6','CO7','CO8','CO9','PH1','PH4','PH6','PH9','JO10','JO13','QU11','QU12','QU13','EV8','EH14','CO10','CO11','QU6','JO12','JO14','EH5','EH6','EH7','TR2','CA5','CA6','EV2','EV5','PH3','PV12','EH15','CO12','CO13','QU18'].forEach(x=>proib.add(x)); if(c('pulmao'))['CA7','CA8','CA6'].forEach(x=>proib.add(x));
  if(r.chao&&r.chao!=='sim')proib.add('chao'); if(r.salto==='nao')proib.add('imp');
  let estado='verde'; if(a.length){estado='amarelo';proib.add('imp');max=Math.min(max,3)} if(r.faixa==='65'){max=Math.min(max,2);proib.add('cab')}
  if(v.length){ if(r.avaliado&&!superv&&!sinalNovo(r))estado='amarelo'; else estado='vermelho' ; proib.add('imp');max=Math.min(max,3)}
  return{apoio:c('osteo')&&!c('labir'),estado,motivos:v,avisos:a,proib,bloq,limReg,max,superv}}
const sinalNovo=r=>!!(r.travaEm&&(!r.avaliado||r.travaEm>r.avaliado));
const teto=r=>{let t={nunca:2,m6:3,m24:4,mais:5}[r.forca]||2;if(r.ativo==='parado'||r.ativo==='vezes')t=Math.min(t,2);return t};
const temItem=(r,k)=>k.split('|').some(x=>tem(r.equip,x)), temEq=(e,r)=>!e.eq||e.eq.split('+').every(k=>temItem(r,k)), faltaEq=(e,r)=>e.eq?e.eq.split('+').filter(k=>!temItem(r,k)):[];
// com pesos livres ou máquinas a dificuldade vem da carga, então vale a experiência, não o nível no peso do corpo
const GYM=['olimpica','supinoM','ombroM','pulley','remadaM','polia','leg','extensora','flexora'],comPeso=r=>['halter',...GYM].some(k=>tem(r.equip,k)),academia=r=>GYM.filter(k=>tem(r.equip,k)).length>=3;
const nivelDe=(e,E)=>{let n=E.nivel[e.pad]||1;if(n<2&&e.pad==='PH'&&!pode(EX.PH1,E.r,triagem(E.r),1))n=Math.min(2,teto(E.r));return e.peso&&comPeso(E.r)?Math.max(n,Math.min(4,teto(E.r))):n};
const nota=(e,E)=>e.dif+(e.peso&&comPeso(E.r)?100+((teto(E.r)<3)===!!e.maq?20:0)+(e.base?30:0):0)-(e.iso?60:0);
function pode(e,r,t,nivel){ if(!temEq(e,r))return false; if(t.proib.has(e.id)||e.tags.some(x=>(t.proib.has(x)&&!(x==='equi'&&t.apoio&&['MO9','MO10'].includes(e.id)))||t.bloq[x]))return false;
  let m=Math.min(t.max,nivel||5); e.tags.forEach(x=>{if(t.limReg[x])m=Math.min(m,t.limReg[x])}); return e.dif<=m}
// ---------- dose ----------
const DOSE={massa:[3,8,15,75],forca:[3,5,8,120],peso:[3,10,15,50],gordura:[3,10,15,50],definir:[3,8,15,65],folego:[2,10,15,30],saude:[2,8,12,60],costas:[3,8,12,60],mobil:[2,8,12,45],aprender:[3,5,8,100]};
const TEMPO={10:[2,3,2,0,30],15:[3,4,2,1,30],20:[4,5,2,1,40],30:[5,5,3,2,40],45:[6,6,3,3,60],60:[7,7,3,4,90],75:[8,7,3,8,90],90:[8,9,4,12,90]};
// massa e definição com carga: 8 a 12 nos compostos, 10 a 15 nos isolados. O alvo nunca passa do topo da faixa
const PESADO=['EH9','EV8','PH9','JO13','QU11','QU12'],GRANDE=['peito','costas','coxas','glúteos'];
// minutos reservados para o objetivo, antes de montar a força
const BLOCO={folego:{15:3,20:6,30:12,45:20,60:28,75:34,90:40},peso:{15:2,20:3,30:5,45:7,60:9,75:10,90:12},mobil:{15:3,20:4,30:8,45:10,60:12,75:13,90:15}};BLOCO.gordura=BLOCO.peso;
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
const PADRAO={1:[1],2:[1,4],3:[1,3,5],4:[1,3,5,6],5:[1,2,3,5,6],6:[1,2,3,4,5,6],7:[1,2,3,4,5,6,7]};
// ---------- várias rotinas ----------
// cada rotina tem os próprios campos; saúde, histórico e cargas são da pessoa
const CAMPOS=['freq','dias','tempo','equip','obj','principal','foco','extras','hora','lembrete','salto','sete','atv'];
const comR=(r,x)=>{const o={...r};for(const k of CAMPOS)if(x[k]==null)delete o[k];else o[k]=x[k];return o};
// os dados vistos por outra rotina
function visao(E,id){if(!E.rot||id===E.ra)return E;const x=E.rot.find(z=>z.id===id);return x?{...E,r:comR(E.r,x.r),nivel:x.nivel||{},prefere:x.prefere||{},trocas:x.trocas||{},medido:x.medido||{},ra:id}:E}
// a rotina com pesos manda; depois, a ordem da lista. Devolve as que vêm antes desta
function antesDe(E){if(!E.rot||E.rot.length<2||E.r.atv)return[];const L=E.rot.map((x,i)=>({id:x.id,i,r:x.id===E.ra?E.r:comR(E.r,x.r)})).filter(x=>!x.r.atv).sort((a,b)=>comPeso(b.r)-comPeso(a.r)||a.i-b.i),n=L.findIndex(x=>x.id===E.ra);return n<1?[]:L.slice(0,n).map(x=>x.id)}
// com outra rotina de força depois desta, um quarto do limite fica para ela
const PARTE=12,limG=E=>{if(!E.rot||E.rot.length<2||E.r.atv)return MAXG;return E.rot.some(x=>x.id!==E.ra&&!(x.r||{}).atv&&antesDe(visao(E,x.id)).includes(E.ra))?PARTE:MAXG};
// quanto as rotinas anteriores já usam de cada músculo, no total da semana e por dia
let memo={k:'',v:null};
function ocupa(E){const A_=antesDe(E);if(!A_.length)return null;const k=JSON.stringify([A_,E.ra,E.r,E.nivel,E.rot,(E.hist||[]).length,E.evitar,E.volta]);if(memo.k===k)return memo.v;const tot={},dia={};
 for(const id of A_){const V=visao(E,id),w=semE(V);for(const d in w){dia[d]=dia[d]||{};if(w[d]==='LEVE')continue;for(const i of sessao(V,w[d],{simples:1,dia:+d}).itens||[]){const g=GR[EX[i.id].pad];if(!g||i.leve||i.cond)continue;tot[g]=(tot[g]||0)+i.series;dia[d][g]=(dia[d][g]||0)+i.series}}}
 memo={k,v:{tot,dia}};return memo.v}
const TODOSG=['peito','costas','ombros','bíceps','tríceps','coxas','glúteos','panturrilhas','abdômen'];
// semana da rotina que complementa: em cada dia, o que a outra não treina; sem espaço, dia leve
const semE=E=>planoE(E).o;
let memo2={oc:null,k:'',v:null};
function planoE(E){const r=E.r,o={};if(r.atv){(r.dias||[]).forEach(d=>o[d]='ATV');return{o}}const oc=ocupa(E);if(!oc)return{o:semana(r,E.nivel)};const k2=JSON.stringify([r,E.nivel]);if(memo2.oc===oc&&memo2.k===k2)return memo2.v;
 const dias=[...(r.dias||[])].sort((a,b)=>a-b),rem=Object.fromEntries(TODOSG.map(g=>[g,MAXG-(oc.tot[g]||0)])),meu={},nota_={},q=2,em=(d,g)=>(oc.dia[d]||{})[g]||(meu[d]||{})[g];
 for(const d of dias){let b=null;for(const t of['A','B','SUP','INF','CORE']){const V=vagas(r,t),G=[...new Set(V.map(p=>GR[p]))],L=G.filter(g=>!(oc.dia[d]||{})[g]&&rem[g]>=2),nv=V.filter(p=>L.includes(GR[p])).length;if(nv<3||L.length<2||!L.some(g=>GRANDE.includes(g)))continue;
   const x=L.reduce((a,g)=>a+Math.min(rem[g],4)*(em(d-1||7,g)?.35:1)*((oc.dia[d%7+1]||{})[g]?.7:1)*(GRANDE.includes(g)?1.5:1),0)*L.length/G.length;if(!b||x>b[0]+.01)b=[x,t,L]}
  if(!b||b[0]<4){o[d]='LEVE';continue}o[d]=b[1];nota_[d]=b[0];meu[d]={};b[2].forEach(g=>{meu[d][g]=q;rem[g]-=q})}
 // sete dias seguidos de esforço, não: o dia que menos acrescenta vira leve
 const pesado=d=>Object.keys(oc.dia[d]||{}).length>0||(o[d]&&o[d]!=='LEVE');if([1,2,3,4,5,6,7].every(pesado)){const c=dias.filter(d=>o[d]!=='LEVE'&&!Object.keys(oc.dia[d]||{}).length).sort((a,b)=>nota_[a]-nota_[b])[0];if(c)o[c]='LEVE'}
 memo2={oc,k:k2,v:{o,meu}};return memo2.v}
// músculos que esta rotina deve deixar de fora no dia: os que a outra treina e os que já chegaram ao limite
function veta(E,tipo,op){const oc=ocupa(E);if(!oc)return null;const{o:w,meu}=planoE(E),d=op.dia&&w[op.dia]===tipo?op.dia:Object.keys(w).map(Number).find(x=>w[x]===tipo),v=new Set(TODOSG.filter(g=>d?!(meu[d]||{})[g]:MAXG-(oc.tot[g]||0)<2));
 if(op.hj)for(const h of E.hist||[])if(h.d===op.hj&&(h.rot||'r1')!==E.ra)for(const i of h.itens||[]){const g=EX[i.id]&&GR[EX[i.id].pad];if(g&&!i.leve&&(i.feito||[]).length>1)v.add(g)}return v}
// meta escolhida em dias: o dia conta uma vez, com uma rotina, com duas ou com uma atividade
function metaDias(E,agora=new Date()){const d0=seg(agora),a=iso(d0),b=iso(+d0+6*DIA+DIA/12),hj=iso(agora),D=new Set([...(E.hist||[]),...(E.atv||[])].filter(x=>x.ok&&x.d>=a&&x.d<=b).map(x=>x.d)),ini=[E.inicio,E.volta].filter(x=>x&&x>=a&&x<=hj).sort().pop(),cabe=ini?7-Math.round((new Date(ini+'T12:00')-new Date(a+'T12:00'))/DIA):7,m=E.metaS||1;return{feitos:D.size,meta:Math.min(m,cabe),curta:cabe<m,fezHoje:D.has(hj)}}
// treinos da semana sem repetir: Treino 1, Treino 2...
function treinos(E){const w=semE(E),L=[];Object.keys(w).map(Number).sort((a,b)=>a-b).forEach(d=>{const x=L.find(z=>z.tipo===w[d]);x?x.dias.push(d):L.push({tipo:w[d],dias:[d]})});L.forEach((x,i)=>x.n=i+1);return L}
const med_=nv=>{const a=['EH','EV','PV','JO','QU','CF','CL'].map(k=>(nv||{})[k]||1).sort((x,y)=>x-y);return a[3]};
const NOME={A:'Corpo todo, foco em coxas e peito',B:'Corpo todo, foco em glúteos e costas',SUP:'Parte de cima',INF:'Parte de baixo',EMP:'Empurrar: peito, ombros e tríceps',PUX:'Puxar: costas e bíceps',PER:'Pernas e abdômen',CORE:'Abdômen e mobilidade',LEVE:'Dia leve'};
const VAGAS={A:['JO','EH','PH','QU','CF','PA','CL'],B:['QU','EV','PV','JO','CL','EH','CF'],SUP:['EH','PH','EV','CF','PV','CL','EH'],INF:['JO','QU','JO','QU','PA','CL','CF'],CORE:['CF','CL','QU','CF'],LEVE:[],EMP:['EH','EV','EH','EL','TR','TR','CF'],PUX:['PV','PH','PV','BI','PH','BI','CL'],PER:['JO','QU','JO','QU','PA','CF','CL']};
const VAGG={A:['JO','EH','PH','QU','TR','CF','PA','EL','BI'],B:['QU','EV','PV','JO','BI','CF','EH','PH','TR'],SUP:['EH','PH','EV','PV','EL','BI','TR','EH','PH'],INF:['JO','QU','JO','QU','PA','CF','CL','JO','QU'],EMP:['EH','EV','EH','EL','TR','TR','CF','EH','CL'],PUX:['PV','PH','PV','BI','PH','BI','CL','PV','CF'],PER:['JO','QU','JO','QU','PA','CF','CL','JO','QU']};
// com poucas vagas, o abdômen entra antes de repetir coxa e glúteo
const CURTO={B:n=>n<=3?['QU','PV','CL','EV','JO']:n<=5?['QU','EV','PV','CL','JO']:null,A:n=>n===4?['JO','EH','PH','CF','QU']:null,INF:n=>n<=5?['JO','QU','CF','JO','QU']:null,PER:n=>n<=5?['JO','QU','CF','JO','QU']:null,SUP:n=>n===5?['EH','PH','EV','PV','CF','EL']:null};
// grupo muscular de cada movimento, para o teto semanal de séries
const GR={EH:'peito',PH:'costas',PV:'costas',EV:'ombros',EL:'ombros',BI:'bíceps',TR:'tríceps',JO:'coxas',QU:'glúteos',PA:'panturrilhas',CF:'abdômen',CL:'abdômen'},MAXG=16;
const FOCO={peito:['EH'],costas:['PH','PV'],ombros:['EV','EL'],abd:['CF','CL'],gluteos:['QU'],pernas:['JO','PA']},FOCOT={peito:'peito',costas:'costas',ombros:'ombros e braços',abd:'abdômen',gluteos:'glúteos',pernas:'pernas'},ISO=['BI','TR','EL','PA'];
const nEx=r=>(r.principal||(r.obj||[])[0])==='forca'&&(+r.tempo||20)<30?3:(TEMPO[+r.tempo]||TEMPO[20])[1];
const vagas=(r,tipo)=>[...((CURTO[tipo]&&CURTO[tipo](nEx(r)))||(comPeso(r)&&VAGG[tipo])||VAGAS[tipo]||[])];
// quantas séries de cada grupo cabem neste treino sem passar do teto da semana
function cota(E){const c={},w=semE(E),oc=ocupa(E);for(const d in w){if(w[d]==='ATV')continue;const bruto=sessao(E,w[d],{cru:1}),g=new Set([...(bruto.itens||[]).filter(i=>!i.leve).map(i=>GR[EX[i.id].pad]).filter(Boolean),...vagas(E.r,w[d]).slice(0,(TEMPO[+E.r.tempo]||TEMPO[20])[1]+2).map(p=>GR[p])]);if(E.r.foco&&!['LEVE','CORE'].includes(w[d]))(FOCO[E.r.foco]||[]).forEach(p=>vagas(E.r,w[d]).includes(p)&&g.add(GR[p]));g.forEach(x=>c[x]=(c[x]||0)+1)}const fg=(FOCO[E.r.foco]||[]).map(p=>GR[p]);for(const g in c)c[g]=Math.max(2,Math.floor((Math.min(limG(E),fg.length&&!fg.includes(g)?14:MAXG)-(oc?oc.tot[g]||0:0))/c[g]));return c}
const PARENTE={PV:['PH','EV','EL'],PH:['PV','EV'],BI:['PH','PV'],TR:['EH','EV'],EL:['EV'],EH:['TR','EV'],EV:['EL','EH'],JO:['QU','PA'],QU:['JO','PA'],PA:['JO','QU'],CF:['CL'],CL:['CF','QU'],CA:['JO']};
const SUBS={BI:['PH','PV'],TR:['EH'],EL:['EV','PV'],EH:['PV','CF'],EV:['EH','PV'],PV:['PH','CL','CF'],PH:['PV','CL'],JO:['QU','CF'],QU:['JO','CF'],PA:['QU','CL'],CF:['CL','QU'],CL:['CF','QU'],CA:[]};
// acessórios em rodízio a cada 6 semanas para quem já treina com peso; o primeiro exercício de cada movimento fica fixo
const RODA=['BI','TR','EL'],MANUAL=['TR5'];
function escolhe(pad,r,t,E,usados,tipo){ // corpo todo: agachamento com barra no A, terra romeno no B; nunca dois agachamentos com peso de pé no mesmo treino
  if(comPeso(r)&&teto(r)>=3){const fora=[...(tipo==='A'?['QU11','QU6']:tipo==='B'&&r.principal!=='forca'?['JO13','JO12']:[]),...(usados.has('JO13')?['JO12']:[])].filter(i=>EX[i].pad===pad);if(fora.length&&!Object.values(E.prefere||{}).some(i=>fora.includes(i))&&!Object.values(E.trocas||{}).some(i=>fora.includes(i))&&Object.values(EX).some(e=>e.pad===pad&&e.peso&&!fora.includes(e.id)&&!usados.has(e.id)&&!tem(E.evitar,e.id)&&pode(e,r,t,nivelDe(e,E))))E={...E,evitar:[...(E.evitar||[]),...fora]}}
  if(pad==='JO'&&r.faixa==='65'&&(E.nivel.JO||1)<2&&!usados.has('JO1')&&!tem(E.evitar,'JO1')&&!(E.trocas||{}).JO1&&!(E.prefere||{}).JO&&pode(EX.JO1,r,t,2))return EX.JO1;
  const seg2=[...usados].some(i=>EX[i].pad===pad);
  if(comPeso(r)&&teto(r)>=3&&(RODA.includes(pad)||(seg2&&['EH','PH','PV','QU','JO'].includes(pad)))){const C=Object.values(EX).filter(e=>e.pad===pad&&e.peso&&!MANUAL.includes(e.id)&&!usados.has(e.id)&&!tem(E.evitar,e.id)&&!(E.trocas||{})[e.id]&&!((E.prefere||{})[pad]===e.id)&&pode(e,r,t,nivelDe(e,E))).sort((a,b)=>nota(b,E)-nota(a,E)||(a.id<b.id?-1:1)).slice(0,3),n=(E.hist||[]).filter(x=>x.ok&&x.tipo!=='LEVE').length,b=Math.floor(n/(6*Math.max(1,(r.dias||[]).length)));if(C.length>1&&!Object.keys(E.trocas||{}).some(k=>EX[k]&&EX[k].pad===pad)&&!(E.prefere||{})[pad])return C[b%C.length]}
  const L=Object.values(EX).filter(e=>e.pad===pad&&!MANUAL.includes(e.id)&&!usados.has(e.id)&&!tem(E.evitar,e.id)&&pode(e,r,t,nivelDe(e,E))),melhor=L=>L.reduce((a,b)=>nota(b,E)>nota(a,E)?b:a);
  if(!L.length)return null; const pref=E.prefere&&L.find(e=>e.id===E.prefere[pad]&&(!comPeso(r)||e.peso)), e=pref||melhor(L), x=EX[(E.trocas||{})[e.id]]; if(!x||tem(E.evitar,x.id)||!pode(x,r,t,5))return e; if(!usados.has(x.id))return x; const L2=L.filter(y=>y.id!==e.id); return L2.length?melhor(L2):null}
const dur=(it)=>{const e=EX[it.id],x=e.tipo==='seg'?it.alvo+(e.lado?6:4):it.alvo*4;return it.series*(x*(e.lado?2:1)+it.desc)};
function sessao(E,tipo,op={}){ const r=E.r,t=triagem(r),h=E.hist||[]; if(t.estado==='vermelho'||t.estado==='fora')return{erro:'bloqueio',t};
  const min=+r.tempo||20,T=[...(TEMPO[min]||TEMPO[20])],semA=['al','nada'].includes(r.extras),semF=['aq','nada'].includes(r.extras),obj=r.principal||(r.obj||[])[0]||'saude',D=DOSE[obj]||DOSE.saude,ad=adaptando(r,h),us=new Set(),itens=[];
  // sem aquecimento ou alongamento, o tempo deles vai para os exercícios
  if(semA)T[0]=0;if(semF)T[3]=0;
  const mo=(ids)=>ids.map(i=>EX[i]).filter(e=>pode(e,r,t,5)); let series=Math.min(T[2],D[0]+(min>=90&&D[0]>2?1:0)); const ret=!!E.volta&&(Date.now()-new Date(E.volta+'T12:00'))/DIA<14;if(ad||ret||tipo==='CORE')series=Math.min(series,2); if(op.leve)series=Math.max(1,Math.ceil(series/2)); else if(op.menos)series=Math.max(1,series-1);
  const [lo,hi]=ad&&obj==='forca'?[8,12]:[D[1],D[2]], desc=obj==='forca'?(min>=45?150:min>=30?120:min>=20?75:45):min<=20?T[4]:Math.min(D[3],T[4]);
  let max=obj==='forca'&&min<30?3:T[1]; const cond=['peso','gordura','definir','folego'].some(x=>tem(r.obj,x)||obj===x);
  const poe=(e,extra)=>{us.add(e.id);const c=(E.carga||{})[e.id]||{},s=e.tipo==='seg',iso=ISO.includes(e.pad)||!!e.iso,abd=['CF','CL'].includes(e.pad),mv=e.peso&&(obj==='massa'||obj==='definir'),l=mv?(iso||abd?10:8):iso?Math.max(8,lo):lo,h=mv?(iso||abd?15:12):iso||!e.peso?Math.max(12,hi):hi,a=s?Math.min(30,c.alvo||15):Math.min(h,Math.max(l,c.alvo||l));itens.push({id:e.id,series,alvo:a,topo:s?30:h,desc:iso||abd?Math.min(desc,60):PESADO.includes(e.id)&&obj!=='forca'&&min>=45?90:desc,...extra})};
  if(tipo==='LEVE'){ const cs=Object.values(EX).filter(e=>e.pad==='CA'&&!e.eq&&e.tipo==='seg'&&e.dif<=2&&!tem(E.evitar,e.id)&&pode(e,r,t,2)),ms=mo(['MO2','MO4','MO3','MO9','MO1','MO6']); const n=Math.max(3,Math.min(8,Math.round((min-3)/2)));
    const mix=[];for(let i=0;mix.length<n&&i<8;i++){if(cs[i%Math.max(1,cs.length)]&&i<cs.length)mix.push(cs[i]);if(ms[i]&&mix.length<n)mix.push(ms[i])} mix.forEach(e=>itens.push({id:e.id,series:min>=30?2:1,alvo:e.pad==='CA'?60:40,topo:60,desc:20,leve:1}))}
  else{ const vt=op.cru?null:veta(E,tipo,op),V=vagas(r,tipo).filter(p=>!vt||!vt.has(GR[p])),livre=p=>!vt||!vt.has(GR[p]);if(tipo==='A'&&comPeso(r)&&max<=6&&V[4]==='TR'&&h.filter(x=>x.ok&&x.tipo==='A').length%2)V[4]='PA';if(tipo==='A'&&r.foco==='ombros')V.splice(1,0,'EV');const FP=(tipo!=='CORE'&&FOCO[r.foco]||[]).filter(p=>V.includes(p)),cf=op.cru?{}:cota(E),nd=i=>FP.includes(EX[i.id].pad),gs=g=>itens.reduce((x,i)=>x+(!i.leve&&GR[EX[i.id].pad]===g?i.series:0),0);
    // foco de verdade: a região abre o treino e ganha um segundo exercício direto
    if(FP.length){V.splice(V.indexOf(FP[0]),1);const q=V.indexOf(FP[1]||FP[0]);if(q>=0)V.splice(q,1);V.unshift(FP[0],FP[1]||FP[0])}
    if(r.faixa==='65')itens.push(...mo([h.filter(x=>x.ok).length%2?'MO10':'MO9']).map(e=>({id:e.id,series:2,alvo:20,topo:30,desc:20,leve:1})));
    for(const p of V){ if(us.size>=max)break; let e=escolhe(p,r,t,E,us,tipo); if(!e)for(const q of SUBS[p].filter(livre)){e=escolhe(q,r,t,E,us,tipo);if(e)break} if(e)poe(e)}
    if(us.size<3&&!(tipo==='CORE'))for(const p of['QU','CF','CL','PV','JO','EH','EV','PA'].filter(livre)){let e;while(us.size<3&&(e=escolhe(p,r,t,E,us,tipo)))poe(e)}
    if(vt&&us.size<2)return{...sessao(E,'LEVE',{...op,dia:0}),trocou:1};
    if(us.size<(tipo==='CORE'||vt?2:3))return{erro:'poucos',t};
    if(op.cru)return{itens};
    const solto=!ret&&!op.leve&&!op.menos&&!ad&&t.estado==='verde'&&r.faixa!=='65';
    if(FP.length&&solto)itens.filter(nd).forEach(i=>i.series++);
    // teto semanal de séries por grupo
    for(const g of new Set(Object.values(GR)))while(gs(g)>(cf[g]||MAXG/2)){const L=itens.filter(i=>!i.leve&&GR[EX[i.id].pad]===g),x=L.filter(i=>i.series>2).pop();if(x)x.series--;else if(L.length>1&&us.size>3){const y=L[L.length-1];itens.splice(itens.indexOf(y),1);us.delete(y.id)}else{const z=L.filter(i=>i.series>1).pop();if(!z)break;z.series--}}
    const res=Math.round(((BLOCO[obj]||{})[min]||0)*60*(op.leve||op.menos?.5:1)),total=()=>res+T[0]*60+T[3]*60+itens.reduce((s,i)=>s+dur(i),0),lim=min*60*1.08,passa=()=>total()>lim;
    // para caber no tempo: encurta o descanso dos isolados, depois tira séries, depois o exercício mais repetido
    if(passa())itens.filter(i=>ISO.concat('CF','CL').includes(EX[i.id].pad)).forEach(i=>i.desc=Math.min(i.desc,40));
    while(passa()&&itens.some(i=>i.series>2)){const L=itens.filter(i=>i.series>2);(L.filter(i=>!nd(i)).pop()||L.pop()).series--}
    // ainda não coube: 10 por lado, depois sai o repetido, depois abdômen e braços. Peito, costas, coxas ou glúteos só saem se outro treino da semana cobrir
    if(passa())itens.filter(i=>!i.leve&&EX[i.id].lado&&EX[i.id].tipo==='rep').forEach(i=>{i.topo=Math.min(i.topo,10);i.alvo=Math.min(i.alvo,10)});
    if(passa()&&us.size>3){const g=i=>GR[EX[i.id].pad],cob={};if(!op.simples){const w=semE(E);for(const d in w)if(w[d]!==tipo&&w[d]!=='LEVE')(sessao(E,w[d],{simples:1}).itens||[]).forEach(i=>{if(!i.leve&&!i.cond)cob[g(i)]=(cob[g(i)]||0)+i.series})}
      while(passa()&&us.size>3){const L=itens.filter(i=>us.has(i.id)),n=x=>L.filter(i=>g(i)===x).length,so=L.filter(i=>!nd(i)),tira=L=>L[L.length-1];
        const y=tira(so.filter(i=>n(g(i))>1))||tira(so.filter(i=>!GRANDE.includes(g(i))&&cob[g(i)]>=2))||tira(so.filter(i=>!GRANDE.includes(g(i))))||tira(L.filter(i=>cob[g(i)]>=2));if(!y&&!op.simples)break;const z=y||tira(L);itens.splice(itens.indexOf(z),1);us.delete(z.id)}}
    // sobrou tempo e a pessoa está liberada: mais séries e exercícios, sem passar do teto
    if(solto&&tipo!=='CORE'&&min>=30){const falta=()=>total()<min*60*.94,cabe=g=>gs(g)+1<=(cf[g]||MAXG/2)&&!(g==='peito'&&r.foco!=='peito'&&V.some(p=>GR[p]==='costas')&&gs('peito')>=gs('costas'));let mudou=true;
      const novos=[...V,...V].filter((p,i,a)=>a.indexOf(p)!==i||!itens.some(z=>EX[z.id].pad===p));
      while(falta()&&mudou){mudou=false;for(const i of itens.filter(i=>!i.leve&&i.series<(nd(i)?5:4)).sort((a,b)=>nd(b)-nd(a))){if(!falta())break;const g=GR[EX[i.id].pad];if(cabe(g)&&total()+dur({...i,series:1})<=lim){i.series++;mudou=true}}
        for(const p of novos){if(!falta()||us.size>=T[1]+2)break;if(gs(GR[p])+2>(cf[GR[p]]||MAXG/2)||!cabe(GR[p]))continue;const e=escolhe(p,r,t,E,us,tipo);if(!e)continue;poe(e);const n=itens[itens.length-1];n.series=2;if(passa()){itens.pop();us.delete(e.id);continue}mudou=true;break}}}
    // bloco do objetivo: aeróbico (na esteira ou bicicleta, se houver) ou mobilidade
    if(res&&obj!=='mobil'){const bk=mo(['CA10','CA9']).find(e=>!tem(E.evitar,e.id)),n=Math.max(1,Math.round(res/60)),nv=Math.min(tetoVivo(E),2+Math.floor(h.filter(x=>x.ok&&(x.itens||[]).some(i=>EX[i.id]&&EX[i.id].pad==='CA')).length/16)),L=Object.values(EX).filter(e=>e.pad==='CA'&&!e.eq&&e.tipo==='seg'&&!tem(E.evitar,e.id)&&pode(e,r,t,nv)).sort((a,b)=>b.dif-a.dif);
      if(bk&&n>=2)itens.push({id:bk.id,series:1,alvo:n*60,topo:n*60,desc:0,cond:1});else{const q=n>=4&&L.length>1?2:1;for(let k=0;k<q;k++)if(L[k])itens.push({id:L[k].id,series:k?Math.floor(n/q):Math.ceil(n/q),alvo:30,topo:30,desc:30,cond:1})}}
    else if(res){const L=mo(['MO2','MO4','MO3','MO6','MO7','MO8','MO1']).filter(e=>!tem(E.evitar,e.id));for(let q=Math.floor(res/50),k=0;q>0&&L.length;q--,k++){const e=L[k%L.length],z=itens.find(i=>i.id===e.id);z?z.series++:itens.push({id:e.id,series:1,alvo:40,topo:40,desc:10,leve:1,mob:1})}}
    if(!res&&cond&&(r.obj||[]).length&&min>=20&&!op.leve){const L=Object.values(EX).filter(e=>e.pad==='CA'&&!['CA9','CA10'].includes(e.id)&&e.tipo==='seg'&&!tem(E.evitar,e.id)&&pode(e,r,t,Math.min(tetoVivo(E),2+Math.floor(h.filter(x=>x.ok&&x.tipo!=='LEVE'&&(x.itens||[]).some(i=>EX[i.id]&&EX[i.id].pad==='CA')).length/8)))).sort((a,b)=>b.dif-a.dif)[0];const sobra=min*60*1.08-total();if(L&&sobra>=90)itens.push({id:L.id,series:Math.min(op.menos?2:6,Math.floor(sobra/60)),alvo:30,topo:30,desc:30,cond:1})}
  }
  // trocas também valem para aeróbico e dia leve
  itens.filter(i=>i.cond||i.leve).forEach(i=>{const x=EX[(E.trocas||{})[i.id]];if(x&&!itens.some(z=>z.id===x.id)&&!tem(E.evitar,x.id)&&pode(x,r,t,5)){i.id=x.id;
    // aparelho é contínuo; sem aparelho, intervalos de 30 segundos
    const ap=['CA9','CA10'].includes(x.id);if(i.cond&&!ap&&i.alvo>60){i.series=Math.round(i.alvo/60);i.alvo=i.topo=i.desc=30}else if(i.cond&&ap&&i.series>1){i.alvo=i.topo=i.series*60;i.series=1;i.desc=0}}});
  if(op.leve&&tipo!=='LEVE')itens.forEach(i=>{i.alvo=Math.max(EX[i.id].tipo==='seg'?10:4,i.alvo-(EX[i.id].tipo==='seg'?5:2));i.poupa=1});
  const pads=new Set(itens.map(i=>EX[i.id].pad)),mao=itens.some(i=>EX[i.id].tags.includes('pun'));
  const apar=T[0]>=3&&tipo!=='LEVE'?mo(['CA10','CA9']).slice(0,1):[];
  const aq=semA?[]:[...(apar.length?apar.map(e=>({id:e.id,alvo:120})):mo(tipo==='LEVE'?[]:['CA1','CA2']).slice(0,1).map(e=>({id:e.id,alvo:60}))),...(tipo==='LEVE'?[]:mo([...(mao?['MO5']:[]),'MO1',...(pads.has('JO')||pads.has('PA')?['MO3']:[]),'MO2','MO4']).slice(0,Math.max(1,T[0]*2-(apar.length?4:2))).map(e=>({id:e.id,alvo:30})))];
  const fi=semF?[]:mo([...(pads.has('EH')?['MO7']:[]),...(pads.has('JO')?['MO6']:[]),'MO8']).slice(0,Math.max(0,Math.min(3,T[3]*2))).map(e=>({id:e.id,alvo:30}));
  const s={tipo,nome:nomeT(E,tipo,itens),aq,itens,fi,t}; s.pedido=min;s.adapta=ad; s.min=Math.max(5,Math.round((aq.concat(fi).reduce((x,i)=>x+i.alvo+5,0)+itens.reduce((x,i)=>x+dur(i),0))/60)); s.curto=tipo!=='LEVE'&&tipo!=='CORE'&&!op.leve&&!op.menos&&s.min<min*.8; return s}
// a rotina que complementa diz o que treina de fato
function nomeT(E,tipo,itens){if(['LEVE','CORE'].includes(tipo)||!itens||!antesDe(E).length)return NOME[tipo];const c={};itens.forEach(i=>{const g=GR[EX[i.id].pad];if(g&&!i.leve&&!i.cond)c[g]=(c[g]||0)+i.series});const L=Object.entries(c).sort((a,b)=>GRANDE.includes(b[0])-GRANDE.includes(a[0])||b[1]-a[1]).slice(0,2).map(x=>x[0]),t=L.join(' e ');return t?t[0].toUpperCase()+t.slice(1):NOME[tipo]}
const nome=(E,tipo,dia)=>antesDe(E).length&&!['LEVE','CORE','ATV'].includes(tipo)?sessao(E,tipo,{dia}).nome||NOME[tipo]:NOME[tipo];
// "Seu plano, e por quê": as decisões do app em frases curtas
function plano(E){const r=E.r,t=triagem(r),L=[],cp=antesDe(E).length,w=Object.values(semE(E)),n=w.filter(x=>x!=='LEVE').length,lv=w.length-n,o=r.principal||(r.obj||[])[0]||'saude',D=DOSE[o]||DOSE.saude,ad=adaptando(r,E.hist||[]),dv=w.some(x=>['EMP','PUX'].includes(x))?'empurrar, puxar e pernas':w.includes('SUP')?'parte de cima e parte de baixo':'corpo todo',p=(a,b)=>L.push({t:a,x:b});
  if(cp)p('Complementa sua outra rotina',`Em cada dia, esta rotina treina o que a outra deixou livre. As duas juntas respeitam o limite de ${MAXG} séries por músculo na semana.${lv?` ${lv===1?'Um dia é leve':`${lv} dias são leves`}, para recuperar.`:''}`);else p(n===1?'1 treino por semana':`${n} treinos por semana`,`${dv==='corpo todo'?'Cada treino passa pelo corpo todo':`Divididos em ${dv}`}, para cada músculo trabalhar e descansar.${lv?` ${lv===1?'Um dia é leve':`${lv} dias são leves`}, para recuperar.`:''}`);
  p({massa:'Ganhar massa',forca:'Ganhar força',peso:'Perder peso',gordura:'Reduzir gordura',definir:'Definir o corpo',folego:'Melhorar o fôlego',saude:'Mais saúde e disposição',costas:'Costas e postura',mobil:'Mais mobilidade',aprender:'Aprender movimentos'}[o]||'Seu objetivo',o==='forca'?(ad?'Você começa com 8 a 12 repetições. As mais pesadas vêm depois de 12 treinos.':'Poucas repetições e descanso maior, para levantar mais.'):o==='mobil'?'Força mais curta e um bloco de mobilidade em todo treino.':o==='folego'?'O aeróbico ganha a maior parte que couber no tempo. A força fica mais curta.':['peso','gordura'].includes(o)?'Força para o corpo todo e um aeróbico garantido em todo treino.':o==='definir'?`De ${D[1]} a ${D[2]} repetições, descansos menores e um aeróbico no fim quando couber.`:`De ${D[1]} a ${D[2]} repetições, parando quando faltarem 2 ou 3.`);
  if(FOCOT[r.foco]){const g=FOCO[r.foco].map(x=>GR[x]),tem_=[...new Set(w)].some(x=>(sessao(E,x).itens||[]).some(i=>g.includes(GR[EX[i.id].pad])));p('Foco em '+FOCOT[r.foco],!tem_?'Não achei exercício seguro para essa região com o que você tem hoje. Mudar os equipamentos pode ajudar.':ad||t.estado!=='verde'||r.faixa==='65'?'Essa região abre o treino.':'Essa região abre o treino e recebe mais séries, sem deixar o resto de fora.')}
  (r.regioes||[]).filter(k=>REG[k]).forEach(k=>{const no={pesc:'o pescoço',omb:'o ombro',cot:'o cotovelo',pun:'o punho ou a mão',lom:'a lombar',qua:'o quadril',joe:'o joelho',tor:'o tornozelo ou o pé'}[k];if(t.bloq[k])p('Protegendo '+no,'Tirei os exercícios que exigem essa região.');else if(t.limReg[k])p('Protegendo '+no,'Uso só versões mais fáceis para essa região.')});
  if((r.cond||[]).some(x=>x!=='nada'))p('Sua condição de saúde','Deixei de fora os exercícios que não combinam com ela e limitei a dificuldade.');
  if(r.faixa==='65')p('Equilíbrio e segurança','Exercícios de equilíbrio no treino e dificuldade controlada.');
  if(t.proib.has('imp'))p('Sem saltos',r.salto==='nao'?'Você preferiu treinar sem pular.':'Pelas suas respostas de saúde, o treino fica sem impacto.');if(t.proib.has('chao')&&r.chao&&r.chao!=='sim')p('Nada no chão','Só exercícios em pé, sentados ou apoiados.');
  if(ad)p('Primeiros 12 treinos','Menos séries, para o corpo se acostumar.');
  if((+r.tempo||20)<=20)p('Treinos curtos','Bons para manter a força e criar o hábito. Para ganhar mais, 30 minutos rendem melhor.');
  p('Limite por semana',`No máximo ${MAXG} séries para cada músculo. Mais que isso costuma só cansar.`);return L}
const porque=(it,E)=>{const e=EX[it.id],F={EH:'trabalha peito e tríceps',EV:'fortalece os ombros',PV:'cuida das costas e da postura',PH:'fortalece as costas',JO:'trabalha as coxas',QU:'fortalece glúteos e a parte de trás das coxas',PA:'fortalece as panturrilhas',CF:'fortalece o abdômen',BI:'fortalece o bíceps',TR:'fortalece o tríceps',EL:'fortalece a lateral dos ombros',CL:'dá estabilidade ao tronco',CA:'melhora o fôlego',MO:'melhora a mobilidade'};return (F[e.pad])+(it.leve||e.pad==='MO'?'.':', no seu nível atual.')};
// ---------- hoje ----------
function hoje(E,agora=new Date()){ const w=semE(E),mt=E.rot&&E.rot.length>1,d0=seg(agora),dn=(new Date(agora).getDay()+6)%7+1,dIso=iso(agora),feitos=(E.r.atv?E.atv||[]:E.hist||[]).filter(x=>x.ok&&(!mt||(x.rot||'r1')===E.ra)&&x.d>=iso(d0)&&x.d<=iso(+d0+6*DIA+DIA/12));
  const feitoHoje=feitos.some(x=>x.d===dIso),fim=feitos.filter(x=>x.plano).map(x=>x.plano),dias=Object.keys(w).map(Number).sort((a,b)=>a-b);
  // o que falta nunca passa da meta, mesmo se os dias mudarem no meio da semana
  const falta=dias.filter(d=>!fim.includes(d)),ini=[E.inicio,E.volta].filter(x=>x&&x>=iso(d0)&&x<=dIso).sort().pop(),meta=ini?Math.max(1,dias.filter(d=>iso(+d0+(d-1)*DIA)>=ini).length):dias.length,antes=d=>+(!!ini&&iso(+d0+(d-1)*DIA)<ini),vale=d=>feitoHoje?d>dn:d>=dn,livres=[...falta.filter(vale),...falta.filter(d=>!vale(d)).sort((a,b)=>antes(a)-antes(b)||a-b)].slice(0,Math.max(0,meta-fim.length)),pend=falta.filter(d=>livres.includes(d)), atras=pend.filter(d=>d<dn&&iso(+d0+(d-1)*DIA)>=(ini||E.inicio||'')), out={w,dn,feitos:fim.length,meta,curta:!!ini&&meta<dias.length,feitoHoje,livres};
  // treino perdido não vira cobrança: só fica marcado na semana, e ainda vale se a pessoa quiser fazer
  out.perdidos=atras;
  if(!feitoHoje){ if(pend.includes(dn))out.dia=dn; else if(dias.includes(dn)&&atras.length)out.dia=atras[0]; else if(ini===dIso&&pend.length&&!pend.some(d=>d>dn))out.dia=livres[0] } if(out.dia)out.tipo=w[out.dia];
  out.prox=pend.find(d=>d>dn)||null; out.depois=out.prox||(fim.length>=meta?dias[0]:dias.find(d=>d>dn)||dias[0]); return out}
// ---------- progressão ----------
function avaliar(E,id){ const L=[];for(const s of(E.hist||[]).slice((E.mudou||{})[id]||0))for(const i of(s.itens||[]))if(i.id===id&&!i.leve)L.unshift(i); const[a,b,c]=L; if(!a)return'manter'; if((a.dor||0)>=3)return'trocar';
  const ok=i=>i&&i.feito.length>=i.series&&i.feito.every(x=>x>=i.topo)&&i.esf!=='dificil'&&(i.dor||0)<=1, ruim=i=>i&&(i.esf==='dificil'||i.feito.filter(x=>x<i.piso).length>=2);
  // quem já tentou subir e voltou precisa de três treinos no topo; marcou "Fácil" com tudo feito, sobe já
  const ig=x=>x&&(x.kg||0)===(a.kg||0),falhou=(E.falhou||{})[id];if(ok(a)&&!falhou&&a.esf==='facil')return'subir';if(ok(a)&&ok(b)&&ig(b)&&(!falhou||(ok(c)&&ig(c))))return'subir'; if(ruim(a)&&ruim(b))return'descer'; return'manter'}
// quem está parado ou começou agora só passa do nível 2 depois de 12 treinos; a cada 36, o teto sobe um nível
const tetoVivo=E=>{const n=(E.hist||[]).filter(x=>x.ok&&x.tipo!=='LEVE').length,b={nunca:2,m6:3,m24:4,mais:5}[E.r.forca]||2;return Math.min(5,(n<12?teto(E.r):b)+Math.floor((n+(E.r.forca==='nunca'||!E.r.forca?18:0))/36))};
const SEGUE={PV6:'PV7'};
function proximo(E,id,dir){ const e=EX[id],t=triagem(E.r),sg=dir>0&&EX[SEGUE[id]],L=sg&&sg.dif<=tetoVivo(E)&&pode(sg,E.r,t,5)?[sg]:Object.values(EX).filter(x=>x.pad===e.pad&&(!x.peso||!comPeso(E.r))&&!tem(E.evitar,x.id)&&!MANUAL.includes(x.id)&&(dir>0?x.dif===e.dif+1&&x.dif<=tetoVivo(E):x.dif<e.dif)&&pode(x,E.r,t,5)); if(!L.length)return null; return L.reduce((a,b)=>dir>0?(b.dif<a.dif?b:a):(b.dif>a.dif?b:a))}
function alvoNovo(i){ const s=EX[i.id].tipo==='seg',m=i.feito.length?Math.min(...i.feito):i.alvo; if(i.esf==='dificil')return Math.max(s?10:4,Math.min(i.alvo,m)); return Math.min(s?30:i.topo||i.alvo,Math.max(i.alvo,m+(m>=i.alvo?(s?5:i.esf==='facil'&&i.feito.length>=i.series?2:1):0)))}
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
// carga nova sem recomeçar do zero: quanto menor o salto, mais perto do topo ela começa
const alvoCarga=(kg,novo,piso,topo)=>kg>0?Math.max(piso,topo-Math.max(3,Math.ceil((novo/kg-1)*100/3))):piso;
// semana leve: só com sinal de cansaço, ou como oferta para quem treina muito há seis semanas
function sinalLeve(E,agora=new Date()){const h=(E.hist||[]).filter(x=>x.ok&&x.tipo!=='LEVE'),l=E.leve||{},hj=iso(agora),dias=d=>(new Date(hj+'T12:00')-new Date(d+'T12:00'))/DIA;
 if(h.length<8||adaptando(E.r,h)||(E.volta&&dias(E.volta)<28)||(l.ini&&dias(l.ini)<28)||(l.nao&&dias(l.nao)<(l.vezes>1?42:7)))return null;
 const u=h.slice(-4),dif=u.filter(x=>(x.itens||[]).some(i=>i.esf==='dificil')).length,can=u.filter(x=>x.menos).length,cai=new Set();for(const x of h.filter(x=>dias(x.d)<=14))for(const i of x.itens||[])if(!i.leve&&EX[i.id]&&avaliar(E,i.id)==='descer')cai.add(EX[i.id].pad);
 if(dif>=2||can>=3||cai.size>=2)return'sinal';const base=l.ini||E.inicio;const sem=Object.keys((E.lango||{}).sem||{}).filter(s=>!base||s>base).length;return(E.r.dias||[]).length>=4&&sem>=6?'oferta':null}
const emLeve=(E,agora=new Date())=>!!(E.leve&&E.leve.ate&&iso(agora)<=E.leve.ate);
// ponto de partida de quem não fez o teste, e do treino sem aparelhos de quem treina com pesos
const nivelBase=r=>r.ativo==='parado'||r.ativo==='vezes'?1:Math.min(triagem(r).max,{nunca:1,m6:1,m24:2,mais:3}[r.forca]||1);
function pausa(E,agora=new Date()){const h=(E.hist||[]).filter(x=>x.ok);if(!h.length)return 0;return Math.floor((new Date(iso(agora)+'T12:00')-new Date(h[h.length-1].d+'T12:00'))/DIA)}
G.MOTOR={CAMPOS,comR,visao,antesDe,ocupa,semE,metaDias,nome,BLOCO,sinalLeve,emLeve,nivelBase,alvoCarga,GR,MAXG,FOCO,plano,tetoVivo,temEq,faltaEq,comPeso,academia,nivelDe,opcoes,maisKg,menosKg,PADRAO,treinos,triagem,teto,pode,semana,sessao,hoje,avaliar,proximo,alvoNovo,trocas,meta,imc,porque,pausa,iso,REG,NOME}; if(typeof module!=='undefined')module.exports=G.MOTOR;
})(typeof window!=='undefined'?window:globalThis);
