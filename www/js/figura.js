// Boneco neutro. Juntas em cm, y para cima, sempre virado para a direita.
(function(G){
const R=Math.PI/180, C={c:'#B9C6DA',l:'#8E9FBA',ln:'#3A4C6B',m1:'#F2542D',m2:'#FFB52E'};
const pol=(p,a,l)=>[p[0]+l*Math.cos(a*R),p[1]+l*Math.sin(a*R)];
const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t;
function ik(a,b,l1,l2,s){const dx=b[0]-a[0],dy=b[1]-a[1];let d=Math.hypot(dx,dy);d=Math.min(l1+l2-.01,Math.max(d,Math.abs(l1-l2)+.01));
  const t=Math.atan2(dy,dx)+s*Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d));return[a[0]+l1*Math.cos(t),a[1]+l1*Math.sin(t)]}
const f=n=>n.toFixed(1);
function cena(T){ const P=p=>[T.x+p[0]*T.k,T.y-p[1]*T.k],k=T.k; let o='';
  const cap=(a,b,r1,r2,cor)=>{const[x1,y1]=P(a),[x2,y2]=P(b);r1*=k;r2*=k;const d=Math.hypot(x2-x1,y2-y1);
    if(d<=Math.abs(r1-r2)+.5){o+=`<circle cx="${f(x1)}" cy="${f(y1)}" r="${f(Math.max(r1,r2))}" fill="${cor}" stroke="${C.ln}" stroke-width="${f(.6*k)}"/>`;return}
    const t=Math.atan2(y2-y1,x2-x1),c=Math.acos((r1-r2)/d),q=(x,y,r,n)=>f(x+r*Math.cos(n))+' '+f(y+r*Math.sin(n));
    o+=`<path d="M${q(x1,y1,r1,t+c)}L${q(x2,y2,r2,t+c)}A${f(r2)} ${f(r2)} 0 ${r1>=r2?0:1} 0 ${q(x2,y2,r2,t-c)}L${q(x1,y1,r1,t-c)}A${f(r1)} ${f(r1)} 0 ${r1>=r2?1:0} 0 ${q(x1,y1,r1,t+c)}Z" fill="${cor}" stroke="${C.ln}" stroke-width="${f(.6*k)}" stroke-linejoin="round"/>`};
  const bola=(p,r,cor,op,st)=>{const[x,y]=P(p);o+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*k)}" fill="${cor}"${op?` opacity="${op}"`:''}${st?` stroke="${C.ln}" stroke-width="${f(.6*k)}"`:''}/>`};
  const oval=(a,b,t0,t1,off,w,cor,op)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=[(b[0]-a[0])/L,(b[1]-a[1])/L],t=(t0+t1)/2*L,c=P([a[0]+u[0]*t-u[1]*off,a[1]+u[1]*t+u[0]*off]);
    o+=`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(L*(t1-t0)/2*k)}" ry="${f(w*k)}" fill="${cor}" opacity="${op}" transform="rotate(${f(-Math.atan2(u[1],u[0])/R)} ${f(c[0])} ${f(c[1])})"/>`};
  return{cap,bola,oval,out:()=>o,add:s=>o+=s,P,k}}
// [segmento, início, fim, afastamento, largura]
const LADO={peito:['t',.62,.98,-4.6,4],abd:['t',.1,.56,-4.4,3.1],obl:['t',.12,.5,-.5,3.4],lombar:['t',.05,.45,5,2.4],dorsal:['t',.42,.85,4.4,3.2],trap:['t',.78,1.08,5.4,2.6],ombro:['b',-.1,.3,0,3.4],triceps:['b',.15,.9,-1.6,2.2],biceps:['b',.2,.9,1.6,2.1],gluteo:['g'],quad:['c',.1,.92,3,3.1],post:['c',.15,.9,-3.2,2.5],adut:['c',.1,.6,0,2.4],pant:['p',.08,.6,-1.6,2.3],antebr:['a',.1,.8,0,1.6]};
const FRENTE={peito:1,abd:1,ombro:1,quad:1,gluteo:1,trap:1,obl:1,dorsal:1,pant:1,adut:1,biceps:1,triceps:1};
function lado(c,j,m1,m2,e){ const op=f(.72+.28*e)>=1?1:(.72+.28*e).toFixed(2);
  const mus=[...m2.map(x=>[x,C.m2]),...m1.map(x=>[x,C.m1])], pinta=(seg,a,b)=>mus.forEach(([n,cor])=>{const d=LADO[n];if(d&&d[0]===seg)c.oval(a,b,d[1],d[2],d[3],d[4],cor,op)});
  const co2=j.co2||j.co,pu2=j.pu2||j.pu,jo2=j.jo2||j.jo,to2=j.to2||j.to,pe2=j.pe2||j.pe,cal=j.cal||j.to,cal2=j.cal2||(j.pe2?j.to2:cal),om2=j.om2||j.om,qu2=j.qu2||j.qu;
  c.cap(om2,co2,4.3,3.5,C.l);c.cap(co2,pu2,3.6,2.5,C.l);c.bola(pu2,2.8,C.l,0,1);
  c.cap(jo2,to2,5,3.1,C.l);c.cap(cal2,pe2,3.2,2.2,C.l);c.cap(qu2,jo2,7.6,5.4,C.l);
  c.cap(j.pesc||j.om,j.ca,4,4,C.c);
  if(j.me){c.cap(j.qu,j.me,8.2,8.6,C.c);c.cap(j.me,j.om,8.6,9.2,C.c);const[x,y]=c.P(j.me);c.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(8.2*c.k)}" fill="${C.c}"/>`)}
  else c.cap(j.qu,j.om,8.2,9.4,C.c);
  c.bola(j.ca,9.3,C.c,0,1); pinta('t',j.qu,j.om);
  c.cap(j.jo,j.to,5.4,3.3,C.c);pinta('p',j.jo,j.to);c.cap(cal,j.pe,3.4,2.5,C.c);c.cap(j.qu,j.jo,8.3,5.8,C.c);pinta('c',j.qu,j.jo);
  mus.forEach(([n,cor])=>{if(n==='gluteo'){const L=Math.hypot(j.om[0]-j.qu[0],j.om[1]-j.qu[1])||1,u=[(j.om[0]-j.qu[0])/L,(j.om[1]-j.qu[1])/L];c.bola([j.qu[0]-u[1]*3.2,j.qu[1]+u[0]*3.2],5.4,cor,op)}});
  c.cap(j.co,j.pu,3.8,2.6,C.c);pinta('a',j.co,j.pu);c.cap(j.om,j.co,5.2,3.9,C.c);pinta('b',j.om,j.co);c.bola(j.pu,3,C.c,0,1)}
function frente(c,j,m1,m2,e){ const op=(.72+.28*e).toFixed(2),mus=[...m2.map(x=>[x,C.m2]),...m1.map(x=>[x,C.m1])],tem=n=>(mus.find(x=>x[0]===n)||[])[1];
  const M=(n,fn)=>{const cor=tem(n);if(cor)fn(cor)}, om=[(j.om[0][0]+j.om[1][0])/2,(j.om[0][1]+j.om[1][1])/2],qu=[(j.qu[0][0]+j.qu[1][0])/2,(j.qu[0][1]+j.qu[1][1])/2];
  if(j.bracoAtras)braco(); 
  [0,1].forEach(i=>{const s=i?1:-1;c.cap(j.jo[i],j.to[i],5.6,3.4,C.c);M('pant',q=>c.oval(j.jo[i],j.to[i],.08,.6,0,3,q,op));c.cap(j.to[i],j.pe?j.pe[i]:[j.to[i][0]+s*4,j.to[i][1]-4.5],3.4,3,C.c);c.cap(j.qu[i],j.jo[i],8.2,5.8,C.c);
    M('quad',q=>c.oval(j.qu[i],j.jo[i],.12,.9,0,3.6,q,op));M('adut',q=>c.oval(j.qu[i],j.jo[i],.1,.6,i?-3.4:3.4,2,q,op));M('gluteo',q=>c.oval(j.qu[i],j.jo[i],-.08,.16,i?4.6:-4.6,3,q,op))});
  c.cap([om[0],om[1]],j.ca,4.4,4.2,C.c);
  const[a,b,d,g]=[j.om[0],j.om[1],j.qu[1],j.qu[0]].map(c.P),w=f(9*c.k);
  c.add(`<path d="M${a.map(f)}L${b.map(f)}L${d.map(f)}L${g.map(f)}Z" fill="${C.ln}" stroke="${C.ln}" stroke-width="${f(14*c.k+1.2*c.k)}" stroke-linejoin="round"/><path d="M${a.map(f)}L${b.map(f)}L${d.map(f)}L${g.map(f)}Z" fill="${C.c}" stroke="${C.c}" stroke-width="${f(14*c.k)}" stroke-linejoin="round"/>`);
  const mid=(u,v,t)=>mix(u,v,t);
  M('trap',q=>[0,1].forEach(i=>c.oval(om,j.om[i],.1,.95,i?5:-5,2.2,q,op)));
  M('peito',q=>[0,1].forEach(i=>{const p=mid(om,j.om[i],.52);c.oval([p[0]-1,p[1]-8],[p[0]+1,p[1]-8],-3.2,4.2,0,4.6,q,op)}));
  M('dorsal',q=>[0,1].forEach(i=>c.oval(j.om[i],j.qu[i],.22,.75,i?-1:1,3.6,q,op)));
  M('abd',q=>c.oval(om,qu,.42,.98,0,5,q,op));M('obl',q=>[0,1].forEach(i=>c.oval(j.om[i],j.qu[i],.5,.98,0,2.8,q,op)));
  c.bola(j.ca,9.3,C.c,0,1); if(!j.bracoAtras)braco();
  function braco(){[0,1].forEach(i=>{c.cap(j.co[i],j.pu[i],3.8,2.6,C.c);c.cap(j.om[i],j.co[i],5.2,3.9,C.c);M('ombro',q=>c.oval(j.om[i],j.co[i],-.1,.32,0,3.4,q,op));M('triceps',q=>c.oval(j.om[i],j.co[i],.25,.9,0,2.3,q,op));M('biceps',q=>c.oval(j.om[i],j.co[i],.25,.9,0,2.3,q,op));c.bola(j.pu[i],3,C.c,0,1)})}}
const cache={}, W=640,H=480,Y=404;
function pontos(j){const o=[];(function r(v){if(Array.isArray(v)){if(typeof v[0]==='number')o.push(v);else v.forEach(r)}})(Object.keys(j).filter(k=>k!=='parede').map(k=>j[k]));return o}
function enquadra(id,p){ if(cache[id])return cache[id]; let a=1e9,b=-1e9,t=0,ch=1e9;
  for(const s of[0,1])for(const q of[0,.25,.5,.75,1]){const j=p.f(q,s);pontos(j).forEach(v=>{a=Math.min(a,v[0]);b=Math.max(b,v[0]);t=Math.max(t,v[1]);ch=Math.min(ch,v[1])});if(j.parede!=null){b=Math.max(b,j.parede+4);a=Math.min(a,j.parede+6)}}
  a-=12;b+=12;t+=13;const topo=p.vista==='cima',k=topo?Math.min((W-40)/(b-a),(H-50)/(t-ch+26)):Math.min(3.5,(W-40)/(b-a),(Y-24)/t);
  return cache[id]={k,x:W/2-(a+b)/2*k,y:topo?H/2+(t+ch-0)/2*k:Y}}
function desenha(id,p,s,musculos=true){ const e=G.POSES[id],T=enquadra(id,e),c=cena(T),j=e.f(p,s||0),cima=e.vista==='cima';
  const [ao]=[e.vista&&e.vista!=='lado'?frente:lado]; ao(c,j,musculos?e.m1:[],musculos?e.m2:[],p);
  const par=j.parede!=null?`<rect x="${f(T.x+j.parede*T.k)}" y="0" width="${f(10*T.k)}" height="${T.y}" fill="var(--par,#D3CBBB)"/>`:'';
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Demonstração do movimento"><rect width="${W}" height="${H}" fill="var(--cena,#F3F0EA)"/>${cima?`<rect x="${W*.12}" y="14" width="${W*.76}" height="${H-28}" rx="22" fill="var(--chao,#E2DCD1)"/>`:`<rect y="${T.y}" width="${W}" height="${H-T.y}" fill="var(--chao,#E2DCD1)"/>`}${par}${c.out()}</svg>`}
// tempo (s) -> [fase 0..1, lado]
const sm=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
function fase(modo,t){ if(modo==='seg'){const c=t%6;return[c<1.2?sm(c/1.2):c<4.6?1:sm((6-c)/1.4),0]}
  const D=modo==='alt'?3.4:modo==='rapido'?1.1:4.8,n=Math.floor(t/D),x=t%D,s=modo==='rep'?0:n%2;
  if(modo==='rapido')return[sm(x<D/2?x/(D/2):(D-x)/(D/2)),s];
  if(modo==='alt')return[x<1.4?sm(x/1.4):x<1.8?1:x<3?sm((3-x)/1.2):0,s];
  return[x<2.2?sm(x/2.2):x<2.7?1:x<4.2?sm((4.2-x)/1.5):0,s]}
G.FIG={pol,mix,ik,desenha,fase,C};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.FIG;
