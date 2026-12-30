// Temas de cor. pr = ação principal; per = perigo; m1/m2 = músculos no boneco.
(function(G){
const PA={bg:'#0E1116',cx:'#1B2129',tx:'#F3F6F8',sb:'#A3AFBB',ln:'#36414D',prs:'#242E39',av:'#33301F',cena:'#151A21',chao:'#28313B',par:'#46525F',obj:'#6B7683',moch:'#7E6BD1',ela:'#4CC3E8',toa:'#E8EDF2',bar:'#AEBAC6',per:'#FFC04D',pers:'#3A2F16',r1:'10px',r2:'12px',fd:'"Barlow Condensed"',fw:700,ft:'Barlow',esc:1,b:['#8492A3','#5A6776','#0E1116'],m1:'#FF4A4A',m2:'#FFC53D'};
const T={
painel:{n:'Painel',d:'Escuro, como o painel de um carro à noite',cores:{vermelho:{n:'Vermelho',pr:'#DF2439',prt:'#FFFFFF',lk:'#FF7482'},rosa:{n:'Rosa',pr:'#D6246F',prt:'#FFFFFF',lk:'#FF86B8'},verde:{n:'Verde',pr:'#137A43',prt:'#FFFFFF',lk:'#4FDC92'},azul:{n:'Azul',pr:'#1F63E0',prt:'#FFFFFF',lk:'#86B6FF'}},...PA},
fliper:{n:'Fliperama',d:'Videogame: cada treino é uma fase',bg:'#160C33',cx:'#25164F',tx:'#F6F1FF',sb:'#BBAEE0',ln:'#4F3A96',pr:'#FFD400',prt:'#160C33',lk:'#FFD400',prs:'#35206F',av:'#4A2E5E',cena:'#1E1244',chao:'#36236E',par:'#5B45A0',obj:'#6D55B8',moch:'#FF8A3D',ela:'#3DE8FF',toa:'#F6F1FF',bar:'#BBAEE0',per:'#FF9CC2',pers:'#4D1A45',r1:'5px',r2:'6px',fd:'"Space Grotesk"',fw:700,ft:'"Space Grotesk"',esc:1,b:['#9C8BE0','#6A57B5','#160C33'],m1:'#FF4FA0',m2:'#3DE8FF'},
sertao:{n:'Sertão',d:'Terra quente e sombra. Escurece à noite',bg:'#FFEBD2',cx:'#FFF8EE',tx:'#3A1A10',sb:'#7A4A38',ln:'#E3BC93',pr:'#B5361A',prt:'#FFFFFF',lk:'#A32E14',prs:'#FBD6A8',av:'#FFE3A0',cena:'#FBDDB8',chao:'#E9B98A',par:'#D49B66',obj:'#9A6A48',moch:'#0B6E6D',ela:'#0B6E6D',toa:'#FFF8EE',bar:'#5E2A18',per:'#8E1230',pers:'#FAD0CC',r1:'16px',r2:'22px',fd:'"Bricolage Grotesque Variable"',fw:800,ft:'"Bricolage Grotesque Variable"',esc:0,b:['#F0C9A4','#C98C62','#5E2A18'],m1:'#C1280F',m2:'#0B8C8A',
 noite:{bg:'#24120B',cx:'#351D13',tx:'#FFEBD2',sb:'#DDB99F',ln:'#5E3A28',pr:'#FFC43D',prt:'#3A1A10',lk:'#FFC43D',prs:'#4E2A19',av:'#4F3A14',cena:'#2E1810',chao:'#4A2A1B',par:'#6E4630',obj:'#8A5E42',bar:'#DDB99F',ela:'#38B8B5',moch:'#1E8F8C',per:'#FFA294',pers:'#52201B',esc:1,b:['#D9A67E','#A87450','#24120B'],m1:'#FF5A36',m2:'#38C6C2'}}};
const LANGO={c:'#36C98F',l:'#1B8E63',ln:'#0B3D2A'};
function aplica(ap={}){ let t={...(T[ap.tema]||T.painel)};if(t.cores)t={...t,...(t.cores[ap.cor]||t.cores.vermelho)};if(t.noite&&matchMedia('(prefers-color-scheme:dark)').matches)t={...t,...t.noite};
  const s=document.documentElement.style;for(const k of['bg','cx','tx','sb','ln','pr','prt','lk','prs','av','cena','chao','par','obj','moch','ela','toa','bar','per','pers','r1','r2','fd','fw','ft'])s.setProperty('--'+k,t[k]);s.colorScheme=t.esc?'dark':'light';
  const L=ap.boneco==='lango';Object.assign(G.FIG.C,L?LANGO:{c:t.b[0],l:t.b[1],ln:t.b[2]},{lango:L,m1:t.m1,m2:t.m2});
  if(G.NATIVO)G.NATIVO.cor(t.bg,!t.esc); return t}
G.TEMAS={T,aplica,LANGO}; if(typeof module!=='undefined')module.exports=G.TEMAS;
})(typeof window!=='undefined'?window:globalThis);
