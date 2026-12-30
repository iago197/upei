// Movimento de cada exercício. f(p,s): p = 0 (início) a 1 (ponto alto); s = lado.
(function(G){ const {pol,mix,ik}=G.FIG, P={};
const add=(id,f,m1,m2,modo='rep',vista='lado')=>P[id]={f,m1,m2,modo,vista};
const pechao=x=>({pe:[x+17,2.6],cal:[x-3,3.6]});
// corpo reto apoiado na ponta dos pés ou nos joelhos
function reta(h,o={}){ const jk=o.joelho,b=jk?[0,5.5]:[0,11],L=jk?93:136,a=Math.asin((h-b[1])/L)/Math.PI*180,om=pol(b,a,L),qu=pol(b,a,jk?43:86),jo=jk?b:pol(b,a,43),to=jk?[-38,17]:b;
  return{om,qu,jo,to,pe:jk?[-46,25]:[4,2.6],cal:jk?[-37,18]:[-1,11],ca:pol(om,a-3,20)}}
function flex(h,hx,o){const j=reta(h,o);j.pu=[hx,3.2];j.co=ik(j.om,j.pu,30,28,-1);j.pu2=[hx+3,4];j.co2=ik(j.om,j.pu2,30,28,-1);return j}
function antebraco(j){j.co=[j.om[0]-1,4.5];j.pu=[j.om[0]+26,3.5];j.co2=[j.co[0]+3,5];j.pu2=[j.pu[0]+2,4.5];return j}
// em pé: x do tornozelo, avanço da canela, flexão, tronco, braços
function pe(o){ const to=[o.x||0,8+(o.sobe||0)],jo=pol(to,o.c??90,43),qu=pol(jo,o.q??90,43),om=pol(qu,o.t??88,50),co=pol(om,o.b1??-88,29),pu=pol(co,o.b2??-84,27);
  const j={to,jo,qu,om,co,pu,ca:pol(om,o.n??(o.t??88),21),...pechao(o.x||0)}; if(o.sobe)j.cal=[(o.x||0)-3,3.6+o.sobe*1.25]; return j}
const mao=(j,p,s=-1)=>{j.pu=p;j.co=ik(j.om,p,29,27,s);return j};
const perna2=(j,to,pes,s=1)=>{j.to2=to;j.jo2=ik(j.qu,to,43,43,s);j.pe2=pes||[to[0]+17,2.6];j.cal2=[to[0]-3,to[1]-4.4];return j};
const perna1=(j,to,pes,cal,s=1)=>{j.to=to;j.jo=ik(j.qu,to,43,43,s);j.pe=pes;j.cal=cal||to;return j};
const troca=(j,s)=>{if(!s)return j;const k={...j};[['co','co2'],['pu','pu2'],['jo','jo2'],['to','to2'],['pe','pe2'],['cal','cal2']].forEach(([a,b])=>{k[a]=j[b]||j[a];k[b]=j[a]});return k};
// deitado de costas, cabeça à esquerda
const deit=(o={})=>{const om=o.om||[0,10],qu=o.qu||[50,10];return{om,qu,ca:o.ca||[-20,10],co:[28,5],pu:[54,3.5],...o}};
const quad=(o={})=>{const qu=[43,47],om=[92,50];return{qu,om,jo:[43,5.5],to:[2,5],pe:[-10,4],cal:[2,5],co:[92,26],pu:[92,3.2],co2:[95,26],pu2:[95,4],ca:[112,53],...o}};
// de frente
function fr(o={}){ const x=o.x||0,h=o.h??94,L=o.ls??19,yo=h+46+(o.o||0),om=[[x-L+(o.gx||0),yo],[x+L+(o.gx||0),yo]],qu=[[x-9.5,h],[x+9.5,h]],pes=o.pes||[-11,11],yp=o.yp||[8,8],br=o.br||[-100,-95,-80,-85];
  const to=pes.map((v,i)=>[v,yp[i]]),jo=to.map((t,i)=>ik(qu[i],t,43,43,i?1:-1)),co=[pol(om[0],br[0],29),pol(om[1],br[2],29)],pu=[pol(co[0],br[1],27),pol(co[1],br[3],27)];
  return{om,qu,to,jo,co,pu,ca:[x+(o.gx||0)*1.2,yo+21]}}
const PAR=98;
add('EH1',p=>{const j=pe({c:mix(79,68,p),q:mix(79,68,p),t:mix(79,68,p)});j.parede=88;return mao(j,[84,133],-1)},['peito','triceps'],['ombro','abd']);
add('EH4',p=>flex(mix(59,21,p),84,{joelho:1}),['peito','triceps'],['abd']);
add('EH5',p=>flex(mix(60,21,p),128),['peito','triceps'],['abd','ombro']);
add('EH7',(p,s)=>{const d=(s?1:-1)*30*p,y=mix(52,25,p),om=[[d-19,y],[d+19,y]],pu=[[-66,3],[66,3]];return{om,qu:[[d*.6-9,y-4],[d*.6+9,y-4]],jo:[[d*.3-8,y*.6],[d*.3+8,y*.6]],to:[[-7,10],[7,10]],pe:[[-7,4],[7,4]],pu,co:[ik(om[0],pu[0],30,28,-1),ik(om[1],pu[1],30,28,1)],ca:[d,y+9]}},['peito','triceps'],['abd'],'alt','frente');
add('EV1',p=>fr({br:[mix(180,118,p),mix(92,84,p),mix(0,62,p),mix(88,96,p)]}),['ombro','trap'],['dorsal'],'rep','frente');
add('EV4',p=>{const om=mix([82,40],[95,23],p),qu=mix([50,78],[66,63],p),pu=[121,3.2],to=[0,10];return{om,qu,to,jo:ik(qu,to,43,43,1),pe:[8,2.6],cal:[-3,9],pu,co:ik(om,pu,30,28,1),ca:pol(om,mix(-58,-62,p),19)}},['ombro','triceps'],['trap','abd']);
const brucos=(o)=>({qu:[50,10],om:[100,11+(o.s||0)],jo:[8,9],to:[-34,7],pe:[-46,4],ca:[121,12+(o.s||0)*1.5],...o});
add('PV1',p=>brucos({s:3*p,co:mix([128,8],[127,22],p),pu:mix([155,4],[152,33],p)}),['trap','ombro'],['lombar']);
add('PV2',p=>({...fr({pes:[-12,12],br:[mix(112,215,p),mix(100,95,p),mix(68,-35,p),mix(80,85,p)]}),bracoAtras:0}),['dorsal'],['trap','biceps'],'rep','cima');
const ag=(p,o={})=>pe({c:90-6-25*p,q:96+82*p,t:86-42*p,b1:-8+6*p,b2:-2+6*p,n:86-22*p,...o});
add('JO3',p=>ag(p),['quad','gluteo'],['post','abd']);
add('JO9',p=>{const j=ag(p*.5);j.parede=66;return mao(j,[62,mix(118,104,p)],-1)},['quad','gluteo'],['post']);
const passo=(p,par)=>{const qu=[mix(2,2,p),mix(80,52,p)],om=[qu[0]+3,qu[1]+50],j={qu,om,ca:[om[0]+1,om[1]+21],to:[34,8],...pechao(34)};j.jo=ik(qu,j.to,43,43,1);j.to2=[-44,14];j.jo2=ik(qu,j.to2,43,43,1);j.pe2=[-36,3];j.cal2=[-46,15];return j};
add('JO4',p=>{const j=passo(p);j.parede=72;mao(j,[68,mix(112,92,p)]);j.co2=pol(j.om,-95,29);j.pu2=pol(j.co2,-85,27);return j},['quad','gluteo'],['post','pant']);
add('JO6',(p,s)=>{const qu=mix([0,93],[-14,52],p),om=[qu[0]+2+4*p,qu[1]+50],j={qu,om,ca:[om[0]+2,om[1]+21],to:[0,8],...pechao(0),co:pol(om,-95,29)};j.pu=pol(j.co,-60,27);j.jo=ik(qu,[0,8],43,43,1);j.to2=[mix(0,-58,p),8+6*p+16*Math.sin(Math.PI*p)];j.jo2=ik(qu,j.to2,43,43,1);j.pe2=[mix(17,-50,p),mix(2.6,3,p)+16*Math.sin(Math.PI*p)];j.cal2=[j.to2[0]-2,j.to2[1]-3*(1-p)];return troca(j,s)},['quad','gluteo'],['post','abd'],'alt');
const ponte=(p)=>{const om=[0,10],qu=pol(om,1+27*p,50),to=[85,8];return{om,qu,ca:[-20,10],co:[28,5],pu:[54,3.5],to,jo:ik(qu,to,43,43,1),...pechao(85),cal:[82,3.6]}};
add('QU1',p=>ponte(p),['gluteo'],['post','abd']);
add('QU5',(p,s)=>{const j=ponte(1);j.jo2=pol(j.qu,mix(22,100,p),43);j.to2=pol(j.jo2,mix(-82,-20,p),43);j.pe2=pol(j.to2,mix(-18,50,p),14);j.cal2=j.to2;return troca(j,s)},['gluteo'],['post','abd'],'alt');
add('QU7',p=>{const j=ponte(p),a=mix(30,28,p);j.jo2=pol(j.qu,a,43);j.to2=pol(j.jo2,a,43);j.pe2=pol(j.to2,a+80,13);j.cal2=j.to2;return j},['gluteo','post'],['abd']);
add('QU2',p=>{const j=pe({x:0,c:mix(90,97,p),q:mix(90,113,p),t:mix(88,32,p),n:mix(88,34,p)});j.parede=-33;j.pu=pol(j.qu,mix(20,40,p),9);j.co=ik(j.om,j.pu,29,27,-1);return j},['gluteo','post'],['lombar']);
add('QU3',p=>{const j=pe({t:84});j.parede=62;mao(j,[58,118]);j.jo2=j.jo;j.to2=j.to;j.pe2=j.pe;j.cal2=j.cal;j.jo=pol(j.qu,mix(-90,-118,p),43);j.to=pol(j.jo,mix(-90,-120,p),43);j.pe=[j.to[0]+mix(17,12,p),j.to[1]-mix(5.4,11,p)];j.cal=[j.to[0]-3,j.to[1]-3];return j},['gluteo'],['post','lombar']);
add('QU4',p=>{const qu=[88,13],om=[136,18],a=180-34*p;const jo=pol(qu,a,43),to=pol(jo,a,43);return{qu,om,ca:[156,26],jo2:[45,8],to2:[2,7],pe2:[-9,9],cal2:[2,7],jo,to,pe:pol(to,a-25,13),cal:to,co:[122,38],pu:[100,22],co2:[146,5],pu2:[164,14]}},['gluteo'],['obl']);
add('QU8',p=>{const j=pe({c:mix(90,86,p),q:mix(90,99,p),t:mix(88,10,p),n:mix(88,12,p),b1:mix(-88,-88,p),b2:mix(-84,-86,p)}),a=mix(-92,-176,p);j.jo2=j.jo;j.to2=j.to;j.pe2=j.pe;j.cal2=j.cal;j.jo=pol(j.qu,a,43);j.to=pol(j.jo,a-mix(3,2,p),43);j.pe=pol(j.to,mix(-18,-95,p),14);j.cal=pol(j.to,-100,3);return j},['post','gluteo'],['lombar','abd']);
const pant=(p,um)=>{const j=pe({sobe:9*p});j.parede=58;mao(j,[54,120+9*p]);if(um){j.jo2=pol(j.qu,-78,43);j.to2=pol(j.jo2,-165,43);j.pe2=pol(j.to2,-110,13);j.cal2=j.to2}return j};
add('PA1',p=>pant(p),['pant'],[]); add('PA2',p=>pant(p,1),['pant'],['gluteo']);
const mesa=(a=88,b=2)=>{const j=deit();j.jo=pol(j.qu,a,43);j.to=pol(j.jo,b,43);j.pe=pol(j.to,b+75,13);j.cal=j.to;return j};
add('CO1',(p,s)=>{const j=mesa();j.jo2=pol(j.qu,mix(88,48,p),43);j.to2=pol(j.jo2,mix(2,-50,p),43);j.pe2=pol(j.to2,mix(77,30,p),13);j.cal2=j.to2;return troca(j,!s)},['abd'],[],'alt');
add('CO4',(p,s)=>{const j=mesa();j.co=pol(j.om,88,29);j.pu=pol(j.co,90,27);j.jo2=pol(j.qu,mix(88,10,p),43);j.to2=pol(j.jo2,mix(2,4,p),43);j.pe2=pol(j.to2,mix(77,80,p),13);j.cal2=j.to2;j.co2=pol(j.om,mix(88,168,p),29);j.pu2=pol(j.co2,mix(90,172,p),27);
  if(s){[j.co,j.co2]=[j.co2,j.co];[j.pu,j.pu2]=[j.pu2,j.pu]}else{for(const k of['jo','to','pe','cal'])[j[k],j[k+'2']]=[j[k+'2'],j[k]]}return j},['abd'],['quad'],'alt');
add('CO2',p=>{const a=mix(78,72,p),j=pe({c:a,q:a,t:a});j.parede=68;j.co=[62,118];j.pu=[62,144];j.co2=[63,120];j.pu2=[63,146];return j},['abd'],['ombro'],'seg');
add('CO5',p=>antebraco(reta(mix(24,34,p),{joelho:1})),['abd'],['obl','ombro'],'seg');
add('CO6',p=>antebraco(reta(mix(25,34,p))),['abd'],['obl','gluteo'],'seg');
const lat=(p,jk)=>{const om=[jk?93:136,34],b=[0,8],qu=mix([jk?45:88,10],mix(b,om,jk?.47:.63),p),j={om,qu,ca:[om[0]+18,mix(44,42,p)]};
  if(jk){j.jo=[0,8];j.to=[-14,9];j.pe=[-18,9];j.cal=[-14,9]}else{j.to=b;j.jo=ik(qu,b,43,44,p>.98?1:-1);j.jo=mix(qu,b,.5);j.pe=[-7,14];j.cal=b}
  j.co2=[om[0]-1,5];j.pu2=[om[0]+7,4];j.pu=[qu[0]+3,qu[1]+7];j.co=ik(om,j.pu,29,27,-1);return j};
add('CO7',p=>lat(p,1),['obl'],['gluteo'],'seg'); add('CO8',p=>lat(p),['obl'],['gluteo'],'seg');
add('CO9',p=>{const om=pol([50,9],mix(179,164,p),50),j={qu:[50,9],om,ca:pol(om,mix(180,158,p),20)};const a=mix(2,18,p);j.jo=pol(j.qu,a,43);j.to=pol(j.jo,a,43);j.pe=pol(j.to,a+35,13);j.cal=j.to;j.co=pol(om,mix(176,150,p),29);j.pu=pol(j.co,mix(178,152,p),27);return j},['abd'],['quad'],'seg');
add('CO3',(p,s)=>{const j=quad();j.jo2=j.jo;j.to2=j.to;j.pe2=j.pe;j.cal2=j.cal;const a=mix(-90,-182,p);j.jo=pol(j.qu,a,43);j.to=pol(j.jo,mix(-180,-182,p),43);j.pe=pol(j.to,mix(-175,-100,p),13);j.cal=j.to;j.co2=pol(j.om,mix(-88,4,p),mix(24,29,p));j.pu2=pol(j.co2,mix(-90,5,p),mix(23,27,p));
  if(s){for(const k of['jo','to','pe','cal','co','pu'])[j[k],j[k+'2']]=[j[k+'2'],j[k]]}return j},['lombar','gluteo'],['abd','ombro'],'alt');
const marcha=(p,s,alto)=>{const j=pe({});j.jo2=j.jo;j.to2=j.to;j.pe2=j.pe;j.cal2=j.cal;j.jo=pol(j.qu,mix(-90,alto,p),43);j.to=pol(j.jo,mix(-90,-95,p),43);j.pe=[j.to[0]+17,j.to[1]-4];j.cal=[j.to[0]-3,j.to[1]-4.4];j.co=pol(j.om,mix(-90,-125,p),29);j.pu=pol(j.co,mix(-60,-40,p),27);j.co2=pol(j.om,mix(-90,-55,p),29);j.pu2=pol(j.co2,mix(-60,35,p),27);return troca(j,s)};
add('CA1',(p,s)=>marcha(p,s,-12),['quad'],['abd','gluteo'],'rapido');
add('CA2',(p,s)=>{const j=pe({x:0,c:84,q:98,t:86});j.to2=[-24,8];j.jo2=ik(j.qu,j.to2,43,43,1);j.pe2=[-7,2.6];j.cal2=[-27,4];j.co=pol(j.om,mix(-60,-3,p),29);j.pu=pol(j.co,mix(70,1,p),27);j.co2=pol(j.om,-60,29);j.pu2=pol(j.co2,70,27);if(s){[j.co,j.co2]=[j.co2,j.co];[j.pu,j.pu2]=[j.pu2,j.pu]}return j},['ombro'],['triceps','abd'],'rapido');
add('CA3',(p,s)=>{const d=s?1:-1,x=d*20*p;return fr({x,h:94-5*Math.sin(Math.PI*p),pes:d>0?[mix(-11,mix(-11,14,p),p),mix(11,34,p)]:[mix(-11,-34,p),mix(11,mix(11,-14,p),p)],br:[-112-15*p,-60,-68+15*p,-120]})},['quad','gluteo'],['pant'],'alt','frente');
add('CA4',(p,s)=>fr({x:(s?1:-1)*6*p,h:93-4*p,pes:s?[-11,mix(11,40,p)]:[mix(-11,-40,p),11],br:[mix(-100,-220,p),mix(-95,-240,p),mix(-80,40,p),mix(-85,60,p)]}),['ombro','quad'],['gluteo'],'alt','frente');
add('CA7',p=>{const a=Math.sin(Math.PI*p)*9;return fr({h:93-9*p+a,pes:[mix(-9,-36,p),mix(9,36,p)],yp:[8+a,8+a],br:[mix(-100,-232,p),mix(-95,-248,p),mix(-80,52,p),mix(-85,68,p)]})},['ombro','quad'],['pant','gluteo'],'rapido','frente');
add('CA6',p=>{const A={qu:[0,94],om:[3,144],ca:[4,165],pu:[8,86],to:[0,8]},B={qu:[-14,88],om:[26,56],ca:[36,39],pu:[42,3.2],to:[0,8]},D=reta(60);const sh=p=>[p[0]-0,p[1]];const C1={qu:sh(D.qu),om:sh(D.om),ca:sh(D.ca),pu:[128,3.2],to:[0,11]};const t=p*2,[a,b,q]=t<1?[A,B,t]:[B,C1,t-1],j={};for(const k in a)j[k]=mix(a[k],b[k],q);const estica=(o,q,r)=>{const d=Math.hypot(q[0]-o[0],q[1]-o[1]);return[o[0]+(q[0]-o[0])/d*r,o[1]+(q[1]-o[1])/d*r]};if(t>=1){j.qu=estica(j.to,j.qu,85);j.om=estica(j.qu,j.om,50)}j.jo=ik(j.qu,j.to,43,43,1);j.co=ik(j.om,j.pu,30,28,t<1?-1:-1);j.pe=t<1?[17,2.6]:mix([17,2.6],[4,2.6],q);j.cal=t<1?[-3,3.6]:mix([-3,3.6],[-1,11],q);return j},['abd','ombro'],['post','peito']);
add('CA8',(p,s)=>{const j=flex(60,128);j.jo2=j.jo;j.to2=j.to;j.pe2=j.pe;j.cal2=j.cal;const to=mix([0,11],[72,14],p);to[1]+=20*Math.sin(Math.PI*p);j.to=to;j.jo=ik(j.qu,to,43,43,1);j.pe=[to[0]+5,to[1]-9];j.cal=to;return troca(j,s)},['abd'],['ombro','quad'],'rapido');
add('MO1',p=>{const a=p*2*Math.PI;return fr({o:4.5*Math.sin(a),ls:19-2.2*Math.cos(a)+1})},['trap','ombro'],[],'rep','frente');
add('MO2',p=>{const b=mix(-9,11,p);return quad({me:[68,48+b],ca:[mix(113,110,p),mix(60,38,p)]})},[],[]);
add('MO3',p=>{const qu=mix([-22,82],[-10,78],p),om=[qu[0]+8,qu[1]+49],j={qu,om,ca:[om[0]+3,om[1]+21],to:[14,8],...pechao(14),parede:mix(58,58,p)};j.jo=ik(qu,j.to,43,43,1);j.to2=[-62,12];j.jo2=ik(qu,j.to2,43,43,1);j.pe2=[-48,3];j.cal2=[-64,11];return mao(j,[54,112])},['pant'],[]);
add('MO4',(p,s)=>{const g=(s?1:-1)*p;const j=fr({ls:19-7*p,gx:g*4});j.co=[[j.om[0][0]-13+g*12,j.om[0][1]-13],[j.om[1][0]+13+g*12,j.om[1][1]-13]];j.pu=[[g*20+9,j.om[0][1]-10],[g*20-9,j.om[0][1]-10]];return j},['obl'],['dorsal'],'alt','frente');
add('MO5',p=>{const d=mix(-9,13,p),j=quad();for(const k of['qu','om','ca'])j[k]=[j[k][0]+d,j[k][1]-(k==='qu'?Math.abs(d)*.12:Math.abs(d)*.1)];j.co=mix(j.om,j.pu,.5);j.co2=mix(j.om,j.pu2,.5);return j},[],['antebr']);
add('MO6',p=>{const qu=mix([-6,50],[8,46],p),om=[qu[0]+1,qu[1]+50],j={qu,om,ca:[om[0]+1,om[1]+21],to:[38,8],...pechao(38),jo2:[-26,6],to2:[-68,6],pe2:[-80,5],cal2:[-68,6]};j.jo=ik(qu,j.to,43,43,1);j.pu=[j.jo[0]-4,j.jo[1]+7];j.co=ik(om,j.pu,29,27,-1);return j},['quad'],['gluteo'],'seg');
add('MO7',p=>{const x=mix(0,7,p),j=fr({x,br:[-100,-95,0,90]});j.co[1]=[48,j.om[1][1]-2];j.pu[1]=[48,j.om[1][1]+25];j.parede=53;return j},['peito'],['ombro'],'seg','frente');
add('MO8',p=>{const qu=[0,9],om=pol(qu,mix(92,52,p),50),j={qu,om,ca:pol(om,mix(90,44,p),20),jo:[43,9],to:[86,8],pe:[89,22],cal:[86,7]};j.pu=mix([42,17],[78,20],p);j.co=ik(om,j.pu,29,27,-1);return j},['post'],['lombar'],'seg');
add('MO9',(p,s)=>{const j=marcha(p,0,-25);j.parede=50;mao(j,[46,122]);j.co2=pol(j.om,-95,29);j.pu2=pol(j.co2,-80,27);return j},['gluteo','pant'],['abd'],'seg');
// ===== com equipamento =====
const cx=(x0,x1,h)=>({t:'caixa',x0,x1,h}), incl=(b,a,hx,hy,o)=>{const om=pol(b,a,136),j={om,qu:pol(b,a,86),jo:pol(b,a,43),to:b,pe:[b[0]+4,b[1]-8.4],cal:[b[0]-1,b[1]],ca:pol(om,a-3,20),pu:[hx,hy],pu2:[hx+3,hy+.8]};j.co=ik(om,j.pu,30,28,-1);j.co2=ik(om,j.pu2,30,28,-1);j.obj=o;return j};
add('EH2',p=>incl([0,11],mix(60,49,p),103,84,[cx(95,128,80)]),['peito','triceps'],['ombro','abd']);
add('EH3',p=>incl([0,11],mix(38,24,p),129,48,[cx(120,166,44)]),['peito','triceps'],['abd']);
add('EH6',p=>incl([0,51],mix(3,-12,p),128,3.2,[cx(-32,12,42)]),['peito','triceps'],['ombro','abd']);
add('EV2',p=>{const j=mao(pe({c:88,q:90,t:90}),mix([19,149],[8,199],p),-1);j.obj=[{t:'mochila',p:j.pu,fr:1}];return j},['ombro','triceps'],['trap']);
const pike=(p,to,h0,h1,a0,a1,m,o)=>{const qu=mix(h0,h1,p),om=pol(qu,mix(a0,a1,p),50),j={qu,om,to,jo:ik(qu,to,43,43,1),pe:[to[0]+8,to[1]-7.4],cal:[to[0]-3,to[1]-1],pu:m,co:ik(om,m,30,28,1),ca:pol(om,mix(a0,a1,p)-14,19),obj:o};return j};
add('EV3',p=>pike(p,[0,10],[40,86],[50,80],-20,-33,[132,48],[cx(122,168,44)]),['ombro','triceps'],['abd']);
add('EV5',p=>pike(p,[0,51],[70,100],[77,88],-58,-74,[110,3.2],[cx(-32,12,42)]),['ombro','triceps'],['trap','abd']);
const sentado=(m,o)=>{const j={qu:[0,9],om:[2,59],ca:[3,80],jo:[43,10],to:[86,8],pe:[89,22],cal:[86,7],pu:m};j.co=ik(j.om,m,29,27,-1);j.obj=[{t:o,a:m,b:[89,15],w:o==='toalha'?3:1.6,fr:1}];return j};
add('PH1',p=>sentado(mix([36,36],[27,37],p),'toalha'),['dorsal','biceps'],['trap'],'seg');
add('PH2',p=>sentado(mix([54,38],[20,36],p),'elastico'),['dorsal','biceps'],['trap']);
const remada=(p,t,um)=>{const j=pe({c:97,q:113,t,n:t+3}),b=[j.om[0]+2,j.om[1]-54];j.pu=mix(b,[j.qu[0]+16,j.qu[1]+3],p);j.co=ik(j.om,j.pu,29,27,-1);if(um){j.pu2=[j.jo[0]+6,j.jo[1]+7];j.co2=ik(j.om,j.pu2,29,27,-1)}j.obj=[{t:'mochila',p:j.pu,fr:1}];return j};
add('PH3',p=>remada(p,30,1),['dorsal','biceps'],['trap']); add('PH4',p=>remada(p,34),['dorsal','biceps'],['trap','lombar']);
const invert=(p,jk)=>{const br=[14,97],j={};if(jk){j.om=mix([2,41],[8,75],p);j.qu=mix([52,39],[56,58],p);j.to=[104,8];j.jo=ik(j.qu,j.to,43,43,1);j.pe=[120,2.6];j.cal=[101,3.6]}else{const a=180-mix(14,30,p);j.to=[136,8];j.jo=pol(j.to,a,43);j.qu=pol(j.to,a,86);j.om=pol(j.to,a,136);j.pe=[139,21];j.cal=[136,7]}
  const u=Math.atan2(j.om[1]-j.qu[1],j.om[0]-j.qu[0])/Math.PI*180;j.ca=pol(j.om,u-4,20);j.pu=br;j.co=ik(j.om,br,30,28,-1);j.obj=[{t:'barra',a:[14,97],b:[14,0],w:1.6},{t:'barra',p:br,fr:1}];return j};
add('PH5',p=>invert(p,1),['dorsal','biceps'],['trap']); add('PH6',p=>invert(p),['dorsal','biceps'],['trap','abd']);
const ela=(j)=>{j.obj=[{t:'elastico',a:j.pu[0],b:j.pu[1],w:1.6}];return j};
add('PV3',p=>{const j=fr();const y=j.om[0][1];j.co=[mix([-22,y-9],[-47,y-2],p),mix([22,y-9],[47,y-2],p)];j.pu=[mix([-12,y-6],[-73,y-1],p),mix([12,y-6],[73,y-1],p)];return ela(j)},['trap','ombro'],['dorsal'],'rep','frente');P.PV3.costas=1;
add('PV4',p=>ela(fr({br:[mix(118,186,p),mix(100,140,p),mix(62,-6,p),mix(80,40,p)]})),['dorsal'],['trap','biceps'],'rep','frente');P.PV4.costas=1;
const barra=(y,larg)=>{const h=y-46,j=fr({h,pes:[-8,8],yp:[h-83,h-83]});j.pu=[[-larg,216],[larg,216]];j.co=[ik(j.om[0],j.pu[0],30,28,1),ik(j.om[1],j.pu[1],30,28,-1)];j.pe=[[-9,h-94],[9,h-94]];j.obj=[{t:'barra',a:[-62,216],b:[62,216],w:3}];return j};
const bar=(id,f,m1,m2,m)=>{add(id,f,m1,m2,m,'frente');P[id].costas=1};
bar('PV5',p=>{const j=barra(mix(163,170,p),27);return j},['trap'],['dorsal']);
bar('PV6',p=>barra(mix(200,163,p),29),['dorsal','biceps'],['trap']); bar('PV7',p=>barra(mix(163,200,p),18),['dorsal','biceps'],['trap']); bar('PV8',p=>barra(mix(163,200,p),32),['dorsal'],['biceps','trap']);
const senta=(p,q1,t1,o={})=>{const qu=mix([0,93],q1,p),a=88-(88-t1)*Math.sin(Math.PI*Math.min(1,p*.62+(p>.9?0:0))),om=pol(qu,a,50),j={qu,om,ca:pol(om,a,21),to:[0,8],...pechao(0),obj:[cx(-68,-26,42)]};j.jo=ik(qu,j.to,43,43,1);j.co=pol(om,mix(-70,-8,p),29);j.pu=pol(j.co,mix(-60,0,p),27);if(o.um){j.to2=mix([4,16],[56,34],p);j.jo2=ik(qu,j.to2,43,43,1);j.pe2=mix([18,12],[62,47],p);j.cal2=j.to2}return j};
add('JO1',p=>senta(p,[-42,51],58),['quad','gluteo'],['post']); add('JO2',p=>senta(p,[-39,55],48),['quad','gluteo'],['post','abd']); add('JO8',p=>senta(p,[-39,52],46,{um:1}),['quad','gluteo'],['post','abd']);
add('JO5',(p,s)=>{const qu=mix([-8,92],[34,117],p),om=[qu[0]+mix(8,2,p),qu[1]+49.5],j={qu,om,ca:[om[0]+2,om[1]+21],to:[32,32],pe:[49,26.6],cal:[29,27.6],obj:[cx(14,62,24)]};j.jo=ik(qu,j.to,43,43,1);j.to2=mix([-16,8],[26,32],p);j.to2[1]+=14*Math.sin(Math.PI*p);j.jo2=ik(qu,j.to2,43,43,1);j.pe2=[j.to2[0]+17,j.to2[1]-5.4];j.cal2=[j.to2[0]-3,j.to2[1]-4.4];j.co=pol(om,-100,29);j.pu=pol(j.co,-55,27);return troca(j,s)},['quad','gluteo'],['post','pant'],'alt');
add('JO7',p=>{const qu=mix([-6,91],[-16,55],p),om=[qu[0]+mix(3,9,p),qu[1]+49],j={qu,om,ca:[om[0]+3,om[1]+21],to:[16,8],...pechao(16),to2:[-70,51],pe2:[-82,46],cal2:[-70,51],obj:[cx(-106,-60,42)]};j.jo=ik(qu,j.to,43,43,1);j.jo2=ik(qu,j.to2,43,43,1);j.co=pol(om,-95,29);j.pu=pol(j.co,-70,27);return j},['quad','gluteo'],['post']);
add('QU6',p=>{const j=pe({c:mix(90,97,p),q:mix(90,113,p),t:mix(88,20,p),n:mix(88,22,p)});j.pu=[mix(12,j.om[0]-2,p),j.om[1]-54];j.co=ik(j.om,j.pu,29,27,-1);j.obj=[{t:'mochila',p:j.pu,fr:1}];return j},['post','gluteo'],['lombar']);
add('QU9',p=>{const j=ponte(mix(.8,.45,p)),x=mix(86,126,p);j.to=[x,8];j.jo=ik(j.qu,j.to,43,43,1);j.pe=[x+4,21];j.cal=[x,6];j.obj=[{t:'toalha',a:[x-12,1.6],b:[x+12,1.6],w:3}];return j},['post','gluteo'],['abd']);
add('CA5',(p,s)=>{const j=incl([0,11],58,106,84,[cx(98,130,80)]);j.jo2=j.jo;j.to2=j.to;j.pe2=j.pe;j.cal2=j.cal;const to=mix([0,11],[42,42],p);j.to=to;j.jo=ik(j.qu,to,43,43,1);j.pe=[to[0]+7,to[1]-9];j.cal=to;return troca(j,s)},['abd'],['ombro','quad'],'alt');
G.POSES=P; if(typeof module!=='undefined')module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
