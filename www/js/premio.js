// Pesitos e evolução do Upalango. Funções puras; cada ganho tem uma chave por dia ou semana, então nunca conta duas vezes.
(function(G){
const L=G.LANGO,V={exercicio:2,treino:5,checkin:2,semana:5},MAXSEM=6;
const novo=()=>({nome:'Upalango',v:'m',med:{},pg:{},sem:{},tem:[],usa:{},quer:'',visto:0});
// a primeira cor de uma peça custa o preço cheio; cada outra cor, metade
const base=k=>k.split(':')[0],meia=p=>Math.ceil(p/10)*5,total=l=>Object.values(l.pg).reduce((a,b)=>a+b,0);
const gasto=l=>{const c={};l.tem.forEach(k=>{const b=base(k);if(L.ITENS[b])c[b]=(c[b]||0)+1});return Object.entries(c).reduce((a,[b,n])=>a+L.ITENS[b].p+(n-1)*meia(L.ITENS[b].p),0)},saldo=l=>total(l)-gasto(l);
const preco=(l,k)=>{const b=base(k),p=L.ITENS[b].p;return l.tem.some(x=>base(x)===b)?meia(p):p},aberto=(l,k)=>fase(l)>=L.ITENS[base(k)].f||l.tem.some(x=>base(x)===base(k));
const semanas=l=>Object.keys(l.sem).length;
const fase=l=>{const s=semanas(l);let i=0;L.FASES.forEach((x,n)=>{if(s>=x.sem)i=n});return i};
const falta=l=>{const p=L.FASES[fase(l)+1];return p?p.sem-semanas(l):0};
function checkin(l,dia){if(l.pg['c'+dia])return 0;return l.pg['c'+dia]=V.checkin}
// a = treino em andamento. Exercício retirado por dor ou mal-estar vale igual: ninguém perde por parar.
function valor(a,ok){const n=a.mal?a.s.itens.length:a.s.itens.filter((i,k)=>a.fora[i.id]||(a.feito[k]||[]).filter(x=>x>0).length>=i.series).length;return n*V.exercicio+(ok?V.treino:0)}
const seg=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-(x.getDay()+6)%7);return G.MOTOR.iso(x)};
function treino(l,dia,v){const k='t'+dia,ant=l.pg[k]||0;if(v<=ant)return 0;if(!ant&&Object.keys(l.pg).filter(x=>x[0]==='t'&&seg(x.slice(1))===seg(dia)).length>=MAXSEM)return 0;l.pg[k]=v;return v-ant}
function semana(l,dia,h){const s=seg(dia);if(l.sem[s]||!h.meta||h.feitos<h.meta)return 0;l.sem[s]=1;return l.pg['s'+s]=V.semana*h.meta}
function compra(l,k){if(!L.pega(k)||l.tem.includes(k)||!aberto(l,k)||saldo(l)<preco(l,k))return false;l.tem.push(k);if(l.quer===k)l.quer='';veste(l,k,1);return true}
// itens de mão vão para a esquerda, a direita ou as duas: lado = 'esq', 'dir', '2' ou '0' (guardar)
function veste(l,k,lado){if(!l.tem.includes(k))return;const s=L.ITENS[base(k)].s,u=l.usa;if(s!=='maos'){if(u[s]===k&&lado!==1)delete u[s];else u[s]=k;return}
 if(lado===1)lado=!u.dir?'dir':!u.esq?'esq':'dir';if(lado==='0'){for(const m of['esq','dir'])if(u[m]===k)delete u[m];return}if(lado==='2'){u.esq=u.dir=k;return}const o=lado==='esq'?'dir':'esq';if(u[o]===k)delete u[o];u[lado]=k}
const usando=(l,k)=>Object.values(l.usa).includes(k);
// dados até a 0.4: a mão virou duas, e a munhequeira ganhou lugar próprio
function migra(l){const m=l.usa&&l.usa.mao;if(m){if(m==='munheq')l.usa.pulso=m;else l.usa.dir=m;delete l.usa.mao}l.v=l.v||'m';return l}
const nomeFase=(l,n=fase(l))=>L.FASES[n][l.v==='f'?'nf':'n'];
G.PREMIO={V,MAXSEM,novo,saldo,total,semanas,fase,falta,checkin,valor,treino,semana,compra,veste,usando,preco,aberto,meia,base,migra,nomeFase}; if(typeof module!=='undefined')module.exports=G.PREMIO;
})(typeof window!=='undefined'?window:globalThis);
