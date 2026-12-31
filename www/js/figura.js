// Boneco neutro. Juntas em cm, y para cima, sempre virado para a direita.
(function(G){
const R=Math.PI/180, C={c:'#B9C6DA',l:'#8E9FBA',ln:'#3A4C6B',m1:'#F2542D',m2:'#FFB52E',claro:'#DDFBEA',crista:'#FF5C7A',lango:false};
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
  // fita de largura variável (cauda)
  const fita=(L,w,cor)=>{const Q=[L[0],...L,L[L.length-1]],pt=[];for(let i=1;i<Q.length-2;i++)for(let n=0;n<8;n++){const t=n/8;pt.push([0,1].map(j=>.5*(2*Q[i][j]+(Q[i+1][j]-Q[i-1][j])*t+(2*Q[i-1][j]-5*Q[i][j]+4*Q[i+1][j]-Q[i+2][j])*t*t+(3*Q[i][j]-Q[i-1][j]-3*Q[i+1][j]+Q[i+2][j])*t*t*t)))}pt.push(L[L.length-1]);
    const A=[],B=[];pt.forEach((p,i)=>{const a=pt[Math.max(0,i-1)],b=pt[Math.min(pt.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,r=mix(w[0],w[1],i/(pt.length-1)),n=[-(b[1]-a[1])/d*r,(b[0]-a[0])/d*r];A.push(P([p[0]+n[0],p[1]+n[1]]));B.unshift(P([p[0]-n[0],p[1]-n[1]]))});
    o+=`<path d="M${A.concat(B).map(p=>p.map(f).join(' ')).join('L')}Z" fill="${cor}" stroke="${C.ln}" stroke-width="${f(.6*k)}" stroke-linejoin="round"/>`};
  return{cap,bola,oval,fita,out:()=>o,add:s=>o+=s,P,k}}
const uni=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/d,(b[1]-a[1])/d]};
function cauda(c,qu,om){const u=uni(qu,om),n=[-u[1],u[0]],d=[-u[0]*.8+n[0]*.62,-u[1]*.8+n[1]*.62],ch=p=>[p[0],Math.max(3,p[1])],a=[qu[0]+n[0]*3,qu[1]+n[1]*3],b=ch([a[0]+d[0]*22,a[1]+d[1]*22]),e=ch([b[0]+d[0]*20,b[1]+d[1]*12+3]),g=ch([e[0]+d[0]*9,e[1]+13]);c.fita([a,b,e,g],[6.4,.9],C.l)}
function cabeca(c,ca,om){const u=uni(om,ca);let F=[u[1],-u[0]],s=.135;for(let i=0;i<9&&ca[1]+F[1]*17-Math.abs(F[0])*5<2;i++){const a=Math.atan2(F[1],F[0]),b=Math.atan2(u[1],u[0]);let q=b-a;q=Math.atan2(Math.sin(q),Math.cos(q));const z=a+q*.2;F=[Math.cos(z),Math.sin(z)]}
  const U=[-F[1],F[0]],[x,y]=c.P(ca),k=s*c.k,m=[F[0]*k,-F[1]*k,-U[0]*k,U[1]*k,x,y].map(v=>v.toFixed(3)).join(' ');
  c.add(`<g transform="matrix(${m})"><path d="M-62 8C-66 -48 -26 -76 18 -66C44 -60 60 -42 88 -34C120 -25 128 4 104 18C76 34 24 44 -12 44C-44 44 -60 32 -62 8Z" fill="${C.c}" stroke="${C.ln}" stroke-width="5"/><path d="M114 4C110 13 108 16 104 18C76 34 24 44 -12 44C-26 44 -38 41 -46 36C-6 34 60 24 114 4Z" fill="${C.claro}"/><circle cx="24" cy="-22" r="13" fill="#141B26"/><circle cx="29" cy="-27" r="4.5" fill="#fff"/><circle cx="103" cy="-13" r="4" fill="${C.ln}"/><path d="M58 22Q84 20 102 4" fill="none" stroke="${C.ln}" stroke-width="6" stroke-linecap="round"/></g>`)}
function cristaLado(c,qu,om){const u=uni(qu,om),n=[-u[1],u[0]],L=Math.hypot(om[0]-qu[0],om[1]-qu[1]);[.34,.58,.82].forEach(t=>{const o=[qu[0]+u[0]*L*t+n[0]*7.4,qu[1]+u[1]*L*t+n[1]*7.4];if(o[1]<7)return;const q=[[o[0]-u[0]*4,o[1]-u[1]*4],[o[0]+n[0]*6,o[1]+n[1]*6],[o[0]+u[0]*4,o[1]+u[1]*4]].map(c.P);c.add(`<path d="M${q.map(p=>p.map(f).join(' ')).join('L')}Z" fill="${C.crista}" stroke="${C.crista}" stroke-width="${f(1.2*c.k)}" stroke-linejoin="round"/>`)})}
function rosto(c,ca,costas){const[x,y]=c.P(ca),k=c.k;c.add(costas?`<ellipse cx="${f(x)}" cy="${f(y-2*k)}" rx="${f(9.6*k)}" ry="${f(12*k)}" fill="${C.c}" stroke="${C.ln}" stroke-width="${f(.6*k)}"/><path d="M${f(x-2.4*k)} ${f(y+4*k)}L${f(x)} ${f(y-1*k)}L${f(x+2.4*k)} ${f(y+4*k)}Z" fill="${C.crista}"/>`
  :`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(10.6*k)}" ry="${f(10*k)}" fill="${C.c}" stroke="${C.ln}" stroke-width="${f(.6*k)}"/><path d="M${f(x-9*k)} ${f(y+3*k)}Q${f(x)} ${f(y+7*k)} ${f(x+9*k)} ${f(y+3*k)}Q${f(x+6*k)} ${f(y+9.6*k)} ${f(x)} ${f(y+9.6*k)}Q${f(x-6*k)} ${f(y+9.6*k)} ${f(x-9*k)} ${f(y+3*k)}Z" fill="${C.claro}" opacity=".45"/><path d="M${f(x-6*k)} ${f(y+4.4*k)}Q${f(x)} ${f(y+7.4*k)} ${f(x+6*k)} ${f(y+4.4*k)}" fill="none" stroke="${C.ln}" stroke-width="${f(.9*k)}" stroke-linecap="round"/><circle cx="${f(x-5.4*k)}" cy="${f(y-2*k)}" r="${f(1.9*k)}" fill="#141B26"/><circle cx="${f(x+5.4*k)}" cy="${f(y-2*k)}" r="${f(1.9*k)}" fill="#141B26"/>`)}
// [segmento, início, fim, afastamento, largura]
const LADO={peito:['t',.62,.98,-4.6,4],abd:['t',.1,.56,-4.4,3.1],obl:['t',.12,.5,-.5,3.4],lombar:['t',.05,.45,5,2.4],dorsal:['t',.42,.85,4.4,3.2],trap:['t',.78,1.08,5.4,2.6],ombro:['b',-.1,.3,0,3.4],triceps:['b',.15,.9,-1.6,2.2],biceps:['b',.2,.9,1.6,2.1],gluteo:['g'],quad:['c',.1,.92,3,3.1],post:['c',.15,.9,-3.2,2.5],adut:['c',.1,.6,0,2.4],pant:['p',.08,.6,-1.6,2.3],antebr:['a',.1,.8,0,1.6]};
const FRENTE={peito:1,abd:1,ombro:1,quad:1,gluteo:1,trap:1,obl:1,dorsal:1,pant:1,adut:1,biceps:1,triceps:1};
function lado(c,j,m1,m2,e){ const op=f(.72+.28*e)>=1?1:(.72+.28*e).toFixed(2);
  const mus=[...m2.map(x=>[x,C.m2]),...m1.map(x=>[x,C.m1])], pinta=(seg,a,b)=>mus.forEach(([n,cor])=>{const d=LADO[n];if(d&&d[0]===seg)c.oval(a,b,d[1],d[2],d[3],d[4],cor,op)});
  const co2=j.co2||j.co,pu2=j.pu2||j.pu,jo2=j.jo2||j.jo,to2=j.to2||j.to,pe2=j.pe2||j.pe,cal=j.cal||j.to,cal2=j.cal2||(j.pe2?j.to2:cal),om2=j.om2||j.om,qu2=j.qu2||j.qu,LG=C.lango; if(LG)cauda(c,j.qu,j.me||j.om);
  c.cap(om2,co2,4.3,3.5,C.l);c.cap(co2,pu2,3.6,2.5,C.l);c.bola(pu2,2.8,C.l,0,1);
  c.cap(jo2,to2,5,3.1,C.l);c.cap(cal2,pe2,3.2,2.2,C.l);c.cap(qu2,jo2,7.6,5.4,C.l);
  c.cap(j.pesc||j.om,j.ca,4,4,C.c);if(LG&&!j.me)cristaLado(c,j.qu,j.om);
  if(j.me){c.cap(j.qu,j.me,8.2,8.6,C.c);c.cap(j.me,j.om,8.6,9.2,C.c);const[x,y]=c.P(j.me);c.add(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(8.2*c.k)}" fill="${C.c}"/>`)}
  else c.cap(j.qu,j.om,8.2,9.4,C.c);
  LG?cabeca(c,j.ca,j.om):c.bola(j.ca,9.3,C.c,0,1); pinta('t',j.qu,j.om);
  c.cap(j.jo,j.to,5.4,3.3,C.c);pinta('p',j.jo,j.to);c.cap(cal,j.pe,3.4,2.5,C.c);c.cap(j.qu,j.jo,8.3,5.8,C.c);pinta('c',j.qu,j.jo);
  mus.forEach(([n,cor])=>{if(n==='gluteo'){const L=Math.hypot(j.om[0]-j.qu[0],j.om[1]-j.qu[1])||1,u=[(j.om[0]-j.qu[0])/L,(j.om[1]-j.qu[1])/L];c.bola([j.qu[0]-u[1]*3.2,j.qu[1]+u[0]*3.2],5.4,cor,op)}});
  c.cap(j.co,j.pu,3.8,2.6,C.c);pinta('a',j.co,j.pu);c.cap(j.om,j.co,5.2,3.9,C.c);pinta('b',j.om,j.co);c.bola(j.pu,3,C.c,0,1)}
function frente(c,j,m1,m2,e,costas){ const op=(.72+.28*e).toFixed(2),mus=[...m2.map(x=>[x,C.m2]),...m1.map(x=>[x,C.m1])],tem=n=>(mus.find(x=>x[0]===n)||[])[1];
  const M=(n,fn)=>{const cor=tem(n);if(cor)fn(cor)}, om=[(j.om[0][0]+j.om[1][0])/2,(j.om[0][1]+j.om[1][1])/2],qu=[(j.qu[0][0]+j.qu[1][0])/2,(j.qu[0][1]+j.qu[1][1])/2];
  if(C.lango)c.fita([[qu[0],qu[1]+2],[qu[0]+17,qu[1]-14],[qu[0]+30,qu[1]-24],[qu[0]+36,qu[1]-10]],[6,.9],C.l);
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
  C.lango?rosto(c,j.ca,costas):c.bola(j.ca,9.3,C.c,0,1); braco();
  function braco(){[0,1].forEach(i=>{c.cap(j.co[i],j.pu[i],3.8,2.6,C.c);c.cap(j.om[i],j.co[i],5.2,3.9,C.c);M('ombro',q=>c.oval(j.om[i],j.co[i],-.1,.32,0,3.4,q,op));M('triceps',q=>c.oval(j.om[i],j.co[i],.25,.9,0,2.3,q,op));M('biceps',q=>c.oval(j.om[i],j.co[i],.25,.9,0,2.3,q,op));c.bola(j.pu[i],3,C.c,0,1)})}}
const cache={}, W=640,H=480,Y=404;
function pontos(j){const o=[];(function r(v){if(Array.isArray(v)){if(typeof v[0]==='number')o.push(v);else v.forEach(r)}})(Object.keys(j).filter(k=>k!=='parede'&&k!=='obj').map(k=>j[k]));return o}
function enquadra(id,p){ const ch0=id+C.lango; if(cache[ch0])return cache[ch0]; let a=1e9,b=-1e9,t=0,ch=1e9;
  for(const s of[0,1])for(const q of[0,.25,.5,.75,1]){const j=p.f(q,s);pontos(j).forEach(v=>{a=Math.min(a,v[0]);b=Math.max(b,v[0]);t=Math.max(t,v[1]);ch=Math.min(ch,v[1])});if(j.parede!=null){b=Math.max(b,j.parede+4);a=Math.min(a,j.parede+6)}(j.obj||[]).forEach(o=>(o.a?[o.a,o.b]:o.p?[[o.p[0]-(o.r||0),o.p[1]],[o.p[0]+(o.r||0),o.p[1]]]:o.t==='torre'?[[o.x-7,o.h||200],[o.x+7,0]]:[[o.x0,0],[o.x1,o.h]]).forEach(v=>{a=Math.min(a,v[0]);b=Math.max(b,v[0]);t=Math.max(t,v[1]-6)}))}
  if(C.lango){a-=id==='MO8'?34:9;b+=9;t+=['EV4','EV5','EV10'].includes(id)?34:3}
  a-=12;b+=12;t+=13;const topo=p.vista==='cima',k=topo?Math.min((W-40)/(b-a),(H-50)/(t-ch+26)):Math.min(3.5,(W-40)/(b-a),(Y-24)/t);
  return cache[ch0]={k,x:W/2-(a+b)/2*k,y:topo?H/2+(t+ch-0)/2*k:Y}}
const COR={caixa:'var(--obj,#A89F8E)',mochila:'var(--moch,#5B4B8A)',elastico:'var(--ela,#1FA2C9)',toalha:'var(--toa,#E9E4DA)',barra:'var(--bar,#5A6270)',linha:'var(--bar,#5A6270)',cabo:'var(--bar,#5A6270)',pad:'var(--obj,#A89F8E)'};
function objetos(c,L){const k=c.k;return L.map(o=>{ if(o.t==='caixa'){const a=c.P([o.x0,o.h]),b=c.P([o.x1,0]);return`<rect x="${f(a[0])}" y="${f(a[1])}" width="${f(b[0]-a[0])}" height="${f(b[1]-a[1])}" rx="${f(2.5*k)}" fill="${COR.caixa}" stroke="${C.ln}" stroke-width="${f(.6*k)}"/>`}
  if(o.t==='pad'&&o.a){const a=c.P(o.a),b=c.P(o.b),d=`M${a.map(f)}L${b.map(f)}`;return`<path d="${d}" stroke="${C.ln}" stroke-width="${f(((o.w||7)+1.2)*k)}" stroke-linecap="round"/><path d="${d}" stroke="${COR.pad}" stroke-width="${f((o.w||7)*k)}" stroke-linecap="round"/>`}
  if(o.t==='anilha'||o.t==='rolo'){const p=c.P(o.p),q=o.r||17;return o.t==='rolo'?`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(q*k)}" fill="${COR.pad}" stroke="${C.ln}" stroke-width="${f(.6*k)}"/>`:`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(q*k)}" fill="#2C333D" stroke="#8994A1" stroke-width="${f(1.1*k)}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(q*.62*k)}" fill="none" stroke="#5B6674" stroke-width="${f(.9*k)}"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(2.4*k)}" fill="#C9D1DA"/>`}
  if(o.t==='halter'){const p=c.P(o.p),R=(x,y,w,h,q,z)=>`<rect x="${f(p[0]+x*k)}" y="${f(p[1]+y*k)}" width="${f(w*k)}" height="${f(h*k)}" rx="${f(q*k)}" fill="${z}" stroke="#8994A1" stroke-width="${f(.6*k)}"/>`;return`<g transform="rotate(${o.g||0} ${f(p[0])} ${f(p[1])})">${R(-10,-1.6,20,3.2,1,'#AEBAC6')}${R(-14,-6.5,6,13,2,'#2C333D')}${R(8,-6.5,6,13,2,'#2C333D')}</g>`}
  if(o.t==='kettle'){const p=c.P(o.p),g=o.g||0;return`<g transform="rotate(${g} ${f(p[0])} ${f(p[1])})"><path d="M${f(p[0]-5.5*k)} ${f(p[1]+8*k)}Q${f(p[0]-6*k)} ${f(p[1]-2.5*k)} ${f(p[0])} ${f(p[1]-2.5*k)}Q${f(p[0]+6*k)} ${f(p[1]-2.5*k)} ${f(p[0]+5.5*k)} ${f(p[1]+8*k)}" fill="none" stroke="#5B6674" stroke-width="${f(3*k)}"/><circle cx="${f(p[0])}" cy="${f(p[1]+13*k)}" r="${f(8.5*k)}" fill="#2C333D" stroke="#8994A1" stroke-width="${f(.8*k)}"/></g>`}
  if(o.t==='torre'){const a=c.P([o.x-7,o.h||200]),b=c.P([o.x+7,0]);return`<rect x="${f(a[0])}" y="${f(a[1])}" width="${f(b[0]-a[0])}" height="${f(b[1]-a[1])}" rx="${f(2*k)}" fill="none" stroke="${COR.barra}" stroke-width="${f(2*k)}"/>${[0,1,2,3,4,5].map(i=>{const q=c.P([o.x-5,40-i*6]);return`<rect x="${f(q[0])}" y="${f(q[1])}" width="${f(10*k)}" height="${f(5*k)}" fill="#2C333D" stroke="#8994A1" stroke-width="${f(.4*k)}"/>`}).join('')}`}
  if(o.a){const a=c.P(o.a),b=c.P(o.b);return`<path d="M${a.map(f)}L${b.map(f)}" stroke="${COR[o.t]}" stroke-width="${f((o.w||2)*k)}" stroke-linecap="round"/>`}
  const p=c.P(o.p);if(o.t==='barra')return`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(2.6*k)}" fill="${COR.barra}" stroke="${C.ln}" stroke-width="${f(.6*k)}"/>`;
  return`<path d="M${f(p[0]-3*k)} ${f(p[1]+2*k)}Q${f(p[0])} ${f(p[1]-4*k)} ${f(p[0]+3*k)} ${f(p[1]+2*k)}" fill="none" stroke="${C.ln}" stroke-width="${f(1.4*k)}"/><rect x="${f(p[0]-8*k)}" y="${f(p[1]+1.5*k)}" width="${f(16*k)}" height="${f(20*k)}" rx="${f(4.5*k)}" fill="${COR.mochila}" stroke="${C.ln}" stroke-width="${f(.6*k)}"/><rect x="${f(p[0]-5*k)}" y="${f(p[1]+11*k)}" width="${f(10*k)}" height="${f(7*k)}" rx="${f(2*k)}" fill="none" stroke="${C.ln}" stroke-width="${f(.6*k)}"/>`}).join('')}
function desenha(id,p,s,musculos=true,fundo=true){ const e=G.POSES[id],T=enquadra(id,e),c=cena(T),j=e.f(p,s||0),cima=e.vista==='cima';
  const ao=e.vista&&e.vista!=='lado'?frente:lado,ob=j.obj||[],tras=objetos(c,ob.filter(o=>!o.fr)); ao(c,j,musculos?e.m1:[],musculos?e.m2:[],p,e.costas||cima);
  const par=j.parede!=null?`<rect x="${f(T.x+j.parede*T.k)}" y="0" width="${f(10*T.k)}" height="${T.y}" fill="var(--par,#D3CBBB)"/>`:'';
  if(!fundo)return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${tras}${c.out()}${objetos(c,ob.filter(o=>o.fr))}</svg>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Demonstração do movimento"><rect x="${-W}" width="${W*3}" height="${H}" fill="var(--cena,#F3F0EA)"/>${cima?`<rect x="${W*.12}" y="14" width="${W*.76}" height="${H-28}" rx="22" fill="var(--chao,#E2DCD1)"/>`:`<rect x="${-W}" y="${T.y}" width="${W*3}" height="${H-T.y}" fill="var(--chao,#E2DCD1)"/>`}${par}${tras}${c.out()}${objetos(c,ob.filter(o=>o.fr))}</svg>`}
// tempo (s) -> [fase 0..1, lado]
const sm=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
function fase(modo,t){ if(modo==='gira')return[t/1.5%1,0]; if(modo==='seg'){const c=t%6;return[c<1.2?sm(c/1.2):c<4.6?1:sm((6-c)/1.4),0]}
  const D=modo==='alt'?3.4:modo==='rapido'?1.1:4.8,n=Math.floor(t/D),x=t%D,s=modo==='rep'||modo==='umso'?0:n%2;
  if(modo==='rapido')return[sm(x<D/2?x/(D/2):(D-x)/(D/2)),s];
  if(modo==='alt')return[x<1.4?sm(x/1.4):x<1.8?1:x<3?sm((3-x)/1.2):0,s];
  if(modo==='umso')return[x<2.2?sm(x/2.2):x<2.8?1:x<4.2?sm((4.2-x)/1.4):0,x<2.2?0:x<2.8?sm((x-2.2)/.6):x<4.3?1:sm((4.8-x)/.5)];
  return[x<2.2?sm(x/2.2):x<2.7?1:x<4.2?sm((4.2-x)/1.5):0,s]}
G.FIG={pol,mix,ik,desenha,fase,C};
})(typeof window!=='undefined'?window:globalThis);
if(typeof module!=='undefined')module.exports=globalThis.FIG;
