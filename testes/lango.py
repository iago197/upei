# folha do Upalango: fases, versões, peles e todas as peças. Uso: lango.py fases|pecas
import asyncio,sys
from playwright.async_api import async_playwright
H='''<meta charset=utf-8><body style="margin:0;background:#0E1116;color:#fff;font:13px sans-serif;--cena:#151A21;--chao:#28313B"><script src="file:///home/claude/upei/www/js/lango.js"></script><div id=a style="display:grid;grid-template-columns:repeat(%s,1fr);gap:4px"></div><script>const L=LANGO,D=(o,t)=>'<div>'+L.desenha({cena:1,...o})+t+'</div>';
a.innerHTML=%s</script>'''
J={'fases':(5,"""[...[0,1,2,3,4].map(f=>D({fase:f},L.FASES[f].n)),...[0,1,2,3,4].map(f=>D({fase:f,v:'f'},L.FASES[f].nf))].join('')"""),
'pecas':(10,"""Object.entries(L.ITENS).filter(([k,i])=>i.s!=='pele').map(([k,i],n)=>D({fase:[2,1,3,0,4][n%5],v:n%2?'f':'m',usa:i.s==='maos'?{esq:k,dir:k}:{[i.s]:k}},i.n)).join('')"""),
'peles':(6,"""Object.entries(L.ITENS).filter(([k,i])=>i.s==='pele').map(([k,i],n)=>D({fase:n%5,v:n%2?'f':'m',usa:{pele:k}},i.n)).join('')"""),
'looks':(6,"""[[2,'f',{cabelo:'power',corpo:'top:roxo',baixo:'legging',pes:'tenis:rosa',esq:'halter',dir:'garrafa'}],[2,'m',{cabelo:'topete',corpo:'camiseta:azul',baixo:'short:vermelho',pes:'tenis',esq:'bola',dir:'halter:azul'}],[1,'f',{cabelo:'trancas:preto',corpo:'florida',baixo:'saia',pes:'chinelo',esq:'pandeiro',dir:'coco'}],[3,'m',{cabeca:'couro',corpo:'gibao',baixo:'cinturao',pes:'bota',esq:'kettle:amarelo',dir:'halterao',fundo:'caatinga'}],[4,'f',{cabelo:'longo:roxo',corpo:'kimouro',baixo:'capoeira',costas:'capa:azul',dir:'trofeu',fundo:'podio'}],[4,'m',{pele:'p_noite',costas:'asas',baixo:'short:amarelo',pes:'raio',esq:'anilha:vermelho',dir:'anilha:vermelho',rosto:'escuro',fundo:'estadio'}]].map(([f,v,u])=>D({fase:f,v,usa:u},'')).join('')""")}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    for k in sys.argv[1:]:
      pg=await b.new_page(viewport={'width':1500,'height':700});pg.on('pageerror',lambda e:print('ERRO',e));open('/tmp/l.html','w').write(H%J[k]);await pg.goto('file:///tmp/l.html');await pg.screenshot(path=f'/tmp/l_{k}.png',full_page=True);print(k,'NaN' in await pg.content(),'undefined' in (await pg.inner_html('#a')))
    await b.close()
asyncio.run(main())
