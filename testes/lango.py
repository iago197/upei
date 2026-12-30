# folha com as fases e as roupas do Upalango
import asyncio
from playwright.async_api import async_playwright
H='''<meta charset=utf-8><body style="margin:0;background:#151A21;color:#fff;font:14px sans-serif;--cena:#151A21;--chao:#28313B"><script src="file:///home/claude/upei/www/js/lango.js"></script><div id=a style="display:grid;grid-template-columns:repeat(5,250px)"></div><div id=b style="display:grid;grid-template-columns:repeat(8,156px)"></div><script>
a.innerHTML=[0,1,2,3,4].map(f=>'<div>'+LANGO.desenha({fase:f,cena:1})+LANGO.FASES[f].n+'</div>').join('');
b.innerHTML=Object.entries(LANGO.ITENS).map(([k,[s,n,p]],i)=>'<div>'+LANGO.desenha({fase:[2,0,3,1,4][i%5],usa:{[s]:k},cena:1})+n+' '+LANGO.pesito(14)+p+'</div>').join('')</script>'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);pg=await b.new_page(viewport={'width':1250,'height':1050});open('/tmp/lango.html','w').write(H);await pg.goto('file:///tmp/lango.html');await pg.screenshot(path='/tmp/lango.png',full_page=True);await b.close()
asyncio.run(main())
