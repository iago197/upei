// Tour guiado: destaca cada parte da tela e explica. A pessoa pode sair quando quiser.
(function(G){
const T={
inicio:['Início',[
 {t:'Bem-vindo ao Upei',x:'Eu mostro cada parte do app. Dá para sair quando quiser.'},
 {s:'.lgc',t:'Seu Upalango',x:'Faça o check-in uma vez por dia, até no descanso, e ganhe pesitos. Toque no desenho para ver o cantinho dele.'},
 {s:'#app .dias',t:'Sua semana',x:'A letra é o treino daquele dia: Treino A, B, C. Quando você conclui, ela vira um visto. Se um dia passar, fica só tracejado, sem cobrança.'},
 {s:'#app .sPro',t:'Seu progresso',x:'O resumo do que você já fez. Os detalhes ficam na aba Evolução.'},
 {s:'#app .pr',t:'O que fazer hoje',x:'Aqui aparece o treino do dia, ou a folga, que também faz parte do plano.'}]],
treinos:['Treinos',[
 {s:'.eqb',t:'Equipamentos',x:'Conte com o que vai treinar. Há listas prontas, de academia completa a nenhum equipamento.'},
 {s:'.rapb',t:'Treino rápido',x:'Não deu para ir à academia? Escolha o tempo, e eu monto um treino sem aparelhos na hora.'},
 {s:'#app [data-a=rotinas]',t:'Rotinas',x:'Dá para ter até cinco, como academia e casa, cada uma com seus dias. Elas dividem o limite de cada músculo, e o dia conta uma vez só.'},
 {s:'#app [data-a=atvEsc]',t:'Outras atividades',x:'Correu, pedalou ou nadou? Anote aqui, e o dia entra na sua meta.'},
 {s:'.todb',t:'Todos os exercícios',x:'Procure qualquer exercício e veja a animação e o passo a passo.'},
 {s:'.tr[data-a=abre]',t:'Seus treinos',x:'Cada cartão mostra os dias, o tempo, o nível e os músculos. Toque para ver os exercícios.'},
 {s:'#app [data-v=dias]',t:'Mude quando quiser',x:'Os dias e o tempo podem ser trocados aqui, e o treino se ajusta.'},
 {v:'previa',s:'.lin[data-t]',t:'Ver e trocar exercícios',x:'Toque em um exercício para ver a animação, o passo a passo e três opções de troca.'},
 {v:'previa',t:'Durante o treino',x:'Uma lista mostra todos os exercícios, e você faz na ordem que quiser. O tempo de treino corre no alto da tela. Se precisar sair antes, encerre, e ele conta como treino rápido. Se algo doer ou você passar mal, use "Dor ou mal-estar", no alto da tela.'}]],
lango:['Upalango',[
 {t:'O cantinho do Upalango',x:'Enfeite este espaço como quiser. Cada treino do seu plano faz o Upalango evoluir, e ele nunca volta atrás. Toque nele para ver as reações.'},
 {s:'.dist',t:'Nível e visual',x:'O distintivo mostra o seu nível. Toque nele para escolher qual fase liberada quer ver.'},
 {s:'.cMis',t:'Missões do dia',x:'São três por dia, leves e rápidas, e cada uma rende pesitos.'},
 {s:'.cAc',t:'Ações',x:'Violão, bateria, skate: aqui ele faz as ações que você comprar.'},
 {s:'.cBot',t:'UpaStore e Meus itens',x:'Na UpaStore você compra roupas, pets, cenários e objetos. Em Meus itens, monta o visual com um toque.'},
 {v:'loja',s:'.secs',t:'Seções da loja',x:'Toque em uma peça para ver as cores e provar. Algumas só abrem nas fases mais altas. Com "Quero este", a capa da loja mostra quanto falta.'}]],
evolucao:['Evolução',[
 {s:'.duo',t:'Histórico e medalhas',x:'Tudo o que você já treinou e conquistou.'},
 {s:'.duo ~ h2',t:'Seus gráficos',x:'Treinos por semana e o avanço em cada exercício. Peso, medidas e fotos ficam logo abaixo.'}]],
perfil:['Perfil',[
 {s:'.tm',t:'Do seu jeito',x:'Troque o tema, as cores e quem mostra os exercícios: o boneco ou o Upalango.'},
 {s:'#app details',t:'Suas respostas',x:'Mudou o objetivo, a rotina ou a saúde? Ajuste aqui, e o treino acompanha.'},
 {s:'#app [data-a=backup]',t:'Guarde uma cópia',x:'Tudo fica só neste aparelho. Salve um backup de vez em quando, para não perder nada.'}]]};
// na primeira vez, só o que ajuda a fazer o primeiro treino; o resto fica no tour completo
const CURTO=[
 {v:'inicio',s:'#app .pr',t:'Seu treino de hoje',x:'Tudo começa aqui. Quando houver treino, toque em Ver treino.'},
 {v:'inicio',s:'#app .dias',t:'Sua semana',x:'Cada letra é um treino. Feito, ela vira um visto. Se um dia passar, sem cobrança.'},
 {v:'previa',s:'.lin[data-t]',t:'Troque o que quiser',x:'Toque em um exercício para ver como se faz ou trocar por outro.'},
 {v:'previa',t:'No seu ritmo',x:'O tempo só corre quando você toca em Iniciar. Se doer, use "Dor ou mal-estar", no alto da tela.'},
 {v:'lango',s:'.cBot',t:'Seu Upalango',x:'Ele cresce com os seus treinos. Com os pesitos, você compra roupas, pets e objetos na UpaStore.'}];
let R=null;const $=s=>document.querySelector(s);
// ir(v) abre a tela; pode(v) diz se ela está disponível; rosto() devolve o desenho
function inicia(qual,o){const P=[];if(qual==='curto')CURTO.forEach(p=>o.pode(p.v)&&P.push(p));else (qual==='completo'?Object.keys(T):[qual]).forEach(k=>T[k][1].forEach(p=>{const v=p.v||k;if(o.pode(v))P.push({...p,v})}));P.push(qual==='curto'?{v:'perfil',s:'#app [data-v=completo]',t:'Pronto!',x:'Aqui em Perfil você muda suas respostas, salva uma cópia e vê o tour completo.'}:{t:'Pronto!',x:'Para ver de novo, abra Perfil e toque em Tutorial.'});R={P,i:0,o};passo()}
function passo(){const{P,o}=R;let i=R.i,p=P[i];for(;;){if(p.v&&o.tela()!==p.v)o.ir(p.v);
 // o que não está na tela agora sai do tour
 if(!p.v||(o.tela()===p.v&&(!p.s||$(p.s))))break;P.splice(i,1);if(R.d<0&&i>0)i--;p=P[i]}R.i=i;fundo(true);let e=$('#tour');if(!e){e=document.createElement('div');e.id='tour';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');document.body.appendChild(e)}
 const a=p.s&&$(p.s);if(a)a.scrollIntoView({block:'center'});
 e.innerHTML=`<div class="tf"></div><div class="tc"><div class="tr0"><span class="tv">${o.rosto()}</span><div><h3 id="tourT" tabindex="-1">${p.t}</h3><p>${p.x}</p></div></div><div class="tb"><span class="sb">${i+1} de ${P.length}</span><button data-t="sai">${i===P.length-1?'':'Sair'}</button>${i?'<button data-t="volta">Voltar</button>':''}<button class="tp" data-t="vai">${i===P.length-1?'Concluir':'Próximo'}</button></div></div>`;
 const f=e.querySelector('.tf'),c=e.querySelector('.tc'),H=innerHeight;if(a){document.body.style.paddingBottom='70vh';let q=a.getBoundingClientRect();if(q.top<c.offsetHeight+30&&H-q.bottom<c.offsetHeight+30)scrollBy(0,q.top-10);const r=a.getBoundingClientRect(),n=$('#nav nav'),fim=n?n.getBoundingClientRect().top:H,y=Math.max(6,r.top-6),h=Math.min(fim-4,r.bottom+6)-y;f.style.cssText=`left:${Math.max(4,r.left-6)}px;top:${y}px;width:${Math.min(innerWidth-8,r.width+12)}px;height:${Math.max(30,h)}px`;const ch=c.offsetHeight,ab=H-(y+h),ac=y;c.style.top=(ab>=ch+20?y+h+12:ac>=ch+20?y-ch-12:Math.max(8,H-ch-14))+'px'}else{f.style.cssText='left:50%;top:40%;width:0;height:0';c.style.top=Math.max(20,(H-c.offsetHeight)/2)+'px'}
 e.querySelector('#tourT').focus({preventScroll:true})}
const fundo=b=>['#app','#nav'].forEach(s=>{const e=$(s);if(e)e.inert=b});
function fim(ok){fundo(false);document.body.style.paddingBottom='';const o=R.o;R=null;const e=$('#tour');if(e)e.remove();o.fim(ok)}
document.addEventListener('click',e=>{if(!R)return;const b=e.target.closest('[data-t]');if(!e.target.closest('#tour'))return;e.stopPropagation();if(!b)return;const t=b.dataset.t;if(t==='sai')return fim(0);R.d=t==='volta'?-1:1;R.i+=R.d;R.i>=R.P.length?fim(1):passo()},true);
document.addEventListener('keydown',e=>{if(R&&e.key==='Escape')fim(0)});
G.TOUR={T,inicia,aberto:()=>!!R,sai:()=>R&&fim(0)};
})(window);
