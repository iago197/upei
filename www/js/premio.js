// Pesitos e evolução do Upalango. Funções puras; cada ganho tem uma chave por dia ou semana, então nunca conta duas vezes.
(function(G){
const L=G.LANGO,V={exercicio:2,treino:5,checkin:2,semana:5},MAXSEM=6;
const novo=()=>({nome:'Upalango',med:{},pg:{},sem:{},tem:[],usa:{},visto:0});
const total=l=>Object.values(l.pg).reduce((a,b)=>a+b,0),saldo=l=>total(l)-l.tem.reduce((a,k)=>a+(L.ITENS[k]?L.ITENS[k][2]:0),0);
const semanas=l=>Object.keys(l.sem).length;
const fase=l=>{const s=semanas(l);let i=0;L.FASES.forEach((x,n)=>{if(s>=x.sem)i=n});return i};
const falta=l=>{const p=L.FASES[fase(l)+1];return p?p.sem-semanas(l):0};
function checkin(l,dia){if(l.pg['c'+dia])return 0;return l.pg['c'+dia]=V.checkin}
// a = treino em andamento. Exercício retirado por dor ou mal-estar vale igual: ninguém perde por parar.
function valor(a,ok){const n=a.mal?a.s.itens.length:a.s.itens.filter((i,k)=>a.fora[i.id]||(a.feito[k]||[]).filter(x=>x>0).length>=i.series).length;return n*V.exercicio+(ok?V.treino:0)}
const seg=d=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-(x.getDay()+6)%7);return G.MOTOR.iso(x)};
function treino(l,dia,v){const k='t'+dia,ant=l.pg[k]||0;if(v<=ant)return 0;if(!ant&&Object.keys(l.pg).filter(x=>x[0]==='t'&&seg(x.slice(1))===seg(dia)).length>=MAXSEM)return 0;l.pg[k]=v;return v-ant}
function semana(l,dia,h){const s=seg(dia);if(l.sem[s]||!h.meta||h.feitos<h.meta)return 0;l.sem[s]=1;return l.pg['s'+s]=V.semana*h.meta}
function compra(l,k){const i=L.ITENS[k];if(!i||l.tem.includes(k)||saldo(l)<i[2])return false;l.tem.push(k);l.usa[i[0]]=k;return true}
function veste(l,k){const s=L.ITENS[k][0];if(!l.tem.includes(k))return;l.usa[s]===k?delete l.usa[s]:l.usa[s]=k}
G.PREMIO={V,MAXSEM,novo,saldo,total,semanas,fase,falta,checkin,valor,treino,semana,compra,veste}; if(typeof module!=='undefined')module.exports=G.PREMIO;
})(typeof window!=='undefined'?window:globalThis);
