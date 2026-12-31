const test=require('node:test'),as=require('node:assert');
require('../www/js/lango.js');require('../www/js/figura.js');require('../www/js/poses.js');
const G=globalThis,d=o=>G.LANGO.desenha(o);
test('1.0 Pretinha: o anel castanho pisca junto com o olho',()=>{const s=d({fase:1,usa:{pet:'pretinha'}});for(const m of s.matchAll(/#6E4A2C/g)){const a=s.lastIndexOf('<g class="lg-ol">',m.index);as.ok(a>=0&&!s.slice(a,m.index).includes('</g>'))}as.ok(s.includes('#6E4A2C'))});
test('1.0 corda: uma na frente e outra atrás em todas as fases',()=>{for(let f=0;f<5;f++){const s=d({fase:f,acao:'a_corda',vivo:1});as.ok(s.includes('lg-cd cf')&&s.includes('lg-cd ct'));as.ok(s.indexOf('lg-cd ct')<s.indexOf('lg-hd')&&s.indexOf('lg-cd cf')>s.indexOf('lg-hd'));as.ok(!/NaN|undefined/.test(s))}});
test('1.0 item na mão tem versão sem item para as reações',()=>{for(let f=0;f<5;f++){const s=d({fase:f,usa:{dir:'trofeu',esq:'coco'}});as.equal(s.split('it-m"').length-1,2);as.equal(s.split('it-n"').length-1>=2,true)}});
test('1.0 chinelo: as tiras se encontram na ponta do pé',()=>{const s=d({fase:1,usa:{pes:'chinelo'}});as.ok(s.includes('M3 10Q-6 -4'));as.ok(!s.includes('M0 -4L-16 12'))});
test('1.0 panturrilha: sobe com os dois pés e desce com um',()=>{as.equal(G.FIG.fase('umso',1)[1],0);as.equal(G.FIG.fase('umso',3.4)[1],1);const P=G.POSES.PA5;as.ok(!P.f(.5,0).to2);as.ok(Math.abs(P.f(.5,.01).to2[1]-P.f(.5,.01).to[1])<1);as.ok(P.f(.5,1).to2[1]>P.f(.5,1).to[1]+20)});
test('1.0 flexão pike: a cabeça não atravessa o chão',()=>{for(const id of['EV4','EV5','EV10'])for(let p=0;p<=1;p+=.1)as.ok(G.POSES[id].f(p,0).ca[1]>=9,id+' '+p)});
