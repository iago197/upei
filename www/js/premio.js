// Pesitos e evolução do Upalango. Funções puras; cada ganho tem uma chave por dia ou semana, então nunca conta duas vezes.
(function(G){
const L=G.LANGO,V={exercicio:2,treino:5,checkin:2,semana:5,semanaMin:25,inicio:10,fase:[0,40,60,80,130],volta:20,protege:10,registro:5,missao:2};
const novo=()=>({nome:'Upalango',v:'m',med:{},pg:{},sem:{},par:{},tem:[],usa:{},quer:'',visto:0,ver:null,mis:{},misN:0,pre:[],viu:0});
// a primeira cor de uma peça custa o preço cheio; cada outra cor sai por 10 a 25.
// preço só pode baixar: o saldo é recalculado com o preço de hoje, então subir deixaria gente no negativo
const base=k=>k.split(':')[0],meia=p=>p<=35?10:p<=60?15:p<=90?20:25,total=l=>Object.values(l.pg).reduce((a,b)=>a+b,0);
const gasto=l=>{const c={};l.tem.forEach(k=>{const b=base(k);if(L.ITENS[b])c[b]=(c[b]||0)+1});const g=(l.pre||[]).map(base);return Object.entries(c).reduce((a,[b,n])=>a+(g.includes(b)?0:L.ITENS[b].p)+(n-1)*meia(L.ITENS[b].p),0)},saldo=l=>total(l)-gasto(l);
const preco=(l,k)=>{const b=base(k),p=L.ITENS[b].p;return l.tem.some(x=>base(x)===b)?meia(p):p},aberto=(l,k)=>fase(l)>=L.ITENS[base(k)].f||l.tem.some(x=>base(x)===base(k));
const semanas=l=>Object.keys(l.sem).length;
// cada treino do combinado já anda: a semana cumprida vale 1, a que ficou pela metade vale a sua parte. Nunca volta atrás.
const avanco=l=>semanas(l)+Object.entries(l.par||{}).reduce((a,[s,v])=>a+(l.sem[s]?0:v),0);
function anda(l,dia,h){const s=seg(dia);l.par=l.par||{};if(!h.meta||l.sem[s])return;const v=Math.min(1,h.feitos/basta(h.meta));if(v>(l.par[s]||0))l.par[s]=v}
const fase=l=>{const s=avanco(l)+1e-6;let i=0;L.FASES.forEach((x,n)=>{if(s>=x.sem)i=n});return i};
// a pessoa escolhe qual fase desbloqueada quer ver; a evolução e a loja seguem a fase real
const vista=l=>l.ver==null?fase(l):Math.min(l.ver,fase(l));
const falta=l=>{const p=L.FASES[fase(l)+1];return p?Math.ceil(p.sem-avanco(l)-1e-6):0};
function checkin(l,dia){if(l.pg['c'+dia])return 0;return l.pg['c'+dia]=V.checkin}
// a = treino em andamento. Exercício retirado por dor ou mal-estar vale igual: ninguém perde por parar.
function valor(a,ok){const n=a.mal?a.s.itens.length:a.s.itens.filter((i,k)=>(a.fora[i.id]&&!(a.tirou||{})[i.id])||(a.feito[k]||[]).filter(x=>x>0).length>=i.series).length;return n*V.exercicio+(ok?V.treino:0)}
const seg=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-(x.getDay()+6)%7);return G.MOTOR.iso(x)};
// só os treinos do combinado rendem: treinar além da meta fica no histórico, sem pressão para fazer mais
function treino(l,dia,v,cabe=true){const k='t'+dia,ant=l.pg[k]||0;if(v<=ant)return 0;if(!ant&&!cabe)return 0;l.pg[k]=v;return v-ant}
// com 3 ou mais treinos por semana, uma falta não derruba a semana
const basta=meta=>meta>=3?meta-1:meta;
function semana(l,dia,h){const s=seg(dia);if(l.sem[s]||!h.meta||h.feitos<basta(h.meta))return 0;l.sem[s]=1;return l.pg['s'+s]=bonus(h.meta)}
const bonus=meta=>Math.max(V.semanaMin,V.semana*meta),ms=d=>new Date(d+'T12:00').getTime();
// ganho que só vale de tempos em tempos: letra + dia, com intervalo mínimo em dias
function vez(l,c,dia,n,min){if(Object.keys(l.pg).some(k=>k[0]===c&&/^\d/.test(k.slice(1))&&Math.abs(ms(k.slice(1))-ms(dia))<min*864e5))return 0;return l.pg[c+dia]=n}
const inicioSem=(l,dia)=>{const k='w'+seg(dia);return l.pg[k]?0:l.pg[k]=V.inicio},presFase=l=>{let t=0;for(let i=1;i<=fase(l);i++)if(!l.pg['f'+i])t+=l.pg['f'+i]=V.fase[i];return t};
const volta=(l,dia)=>vez(l,'v',dia,V.volta,60),protege=(l,dia)=>vez(l,'p',seg(dia),V.protege,28),registro=(l,dia)=>vez(l,'r',seg(dia),V.registro,7);
// ---------- missões do dia: três, leves, trocam todo dia e somem sem cobrança ----------
const MIS={treino:'Concluir o treino de hoje',alonga:'Alongar por 1 minuto',anda:'Levantar e andar por 2 minutos',postura:'Corrigir a postura por 30 segundos',respira:'Respirar com calma por 1 minuto',agua:'Beber um copo de água',fruta:'Comer uma fruta',tela:'Descansar os olhos da tela por 1 minuto',conhece:'Conhecer um exercício novo',brinca:'Brincar com o Upalango',veste:'Mudar algo no visual do Upalango',medalha:'Ver qual é a próxima medalha'};
const GMIS=[['alonga','anda','postura'],['respira','agua','tela','fruta'],['conhece','brinca','veste','medalha']];
// c = {treino: há treino para hoje, leve: pode se movimentar, cond: tem condição de saúde, tem: já tem peças}
// guarda os dois últimos dias, para um treino que cruza a meia-noite não reabrir as missões do dia novo
function missoes(l,dia,c){let m=l.mis[dia];const n=Math.round(ms(dia)/864e5),pode=k=>!(k==='treino'&&!c.treino)&&!(['alonga','anda','postura'].includes(k)&&!c.leve)&&!(['agua','fruta'].includes(k)&&c.cond)&&!(k==='veste'&&!c.tem);
 if(!m){m=l.mis[dia]={f:[],l:GMIS.map((g,j)=>{const q=g.filter(pode);return q.length?q[(n+j)%q.length]:null})};if(c.treino)m.l[0]='treino';const D=Object.keys(l.mis).sort();while(D.length>2)delete l.mis[D.shift()]}
 // a que deixou de caber (dor, bloqueio, semana protegida) dá lugar a uma tranquila
 m.l=m.l.map((k,j)=>k&&(m.f.includes(k)||pode(k))?k:['tela','respira','brinca','conhece','medalha'].find(x=>!m.l.includes(x)&&!m.l.slice(0,j).includes(x))||k).filter((k,j,a)=>k&&a.indexOf(k)===j);
 return m.l.map(k=>({k,t:MIS[k],ok:m.f.includes(k)}))}
// marca uma missão da lista do dia; devolve os pesitos ganhos
function missao(l,dia,k){const m=l.mis[dia];if(!m||!m.l.includes(k)||m.f.includes(k))return 0;m.f.push(k);l.misN=(l.misN||0)+1;l.pg['d'+dia]=(l.pg['d'+dia]||0)+V.missao;return V.missao}
// presente: entra no guarda-roupa sem custar nada
function presente(l,k){if(l.pre.length||!L.pega(k))return false;if(!l.tem.includes(k))l.tem.push(k);l.pre.push(k);veste(l,k,1);return true}
function compra(l,k){if(!L.pega(k)||l.tem.includes(k)||!aberto(l,k)||saldo(l)<preco(l,k))return false;l.tem.push(k);if(l.quer===k)l.quer='';veste(l,k,1);return true}
// itens de mão vão para a esquerda, a direita ou as duas: lado = 'esq', 'dir', '2' ou '0' (guardar)
function veste(l,k,lado){if(!l.tem.includes(k))return;const s=L.ITENS[base(k)].s,u=l.usa;if(s==='acao')return;if(s==='objeto'){const O=['ob1','ob2','ob3','ob4'],em=O.find(m=>u[m]===k);if(lado==='0'){if(em)delete u[em];return}const p=O.includes(lado)?lado:em||O.find(m=>u[m]&&base(u[m])===base(k))||O.find(m=>!u[m]);if(!p)return;if(em&&em!==p)delete u[em];u[p]=k;return}
 // cabem dois pets, um de cada lado; com os dois lugares cheios e sem lado escolhido, troca o da direita
 if(s==='pet'){const em=['pet','pet2'].find(m=>u[m]===k);if(em&&(lado==='0'||lado===undefined)){delete u[em];return}if(lado==='0')return;const p=lado==='pet'||lado==='pet2'?lado:em||(!u.pet?'pet':'pet2');if(em&&em!==p){if(u[p])u[em]=u[p];else delete u[em]}u[p]=k;return}
 if(s!=='maos'){if(u[s]===k&&lado!==1)delete u[s];else u[s]=k;return}
 if(lado===1)lado=!u.dir?'dir':!u.esq?'esq':'dir';if(lado==='0'){for(const m of['esq','dir'])if(u[m]===k)delete u[m];return}if(lado==='2'){u.esq=u.dir=k;return}const o=lado==='esq'?'dir':'esq';if(u[o]===k)delete u[o];u[lado]=k}
const usando=(l,k)=>Object.values(l.usa).includes(k);
// dados até a 0.4: a mão virou duas, e a munhequeira ganhou lugar próprio
function migra(l){const m=l.usa&&l.usa.mao;if(m){if(m==='munheq')l.usa.pulso=m;else l.usa.dir=m;delete l.usa.mao}l.v=l.v||'m';l.pre=l.pre||[];l.mis=l.mis||{};l.par=l.par||{};
 // peça que saiu da loja (as molduras, na 0.8): some do guarda-roupa, e o saldo volta sozinho, porque ele é sempre recalculado
 l.tem=l.tem||[];l.usa=l.usa||{};const fora=l.tem.filter(k=>!L.ITENS[base(k)]);if(fora.length){l.tem=l.tem.filter(k=>L.ITENS[base(k)]);l.pre=l.pre.filter(k=>L.ITENS[base(k)]);l.devolveu=1}
 for(const m in l.usa)if(!L.ITENS[base(l.usa[m])])delete l.usa[m];if(l.quer&&!L.ITENS[base(l.quer)])l.quer='';return l}
const nomeFase=(l,n=fase(l))=>L.FASES[n][l.v==='f'?'nf':'n'];
G.PREMIO={avanco,anda,vista,missao,missoes,basta,inicioSem,presFase,V,bonus,volta,protege,registro,presente,novo,saldo,total,semanas,fase,falta,checkin,valor,treino,semana,compra,veste,usando,preco,aberto,meia,base,migra,nomeFase}; if(typeof module!=='undefined')module.exports=G.PREMIO;
})(typeof window!=='undefined'?window:globalThis);
