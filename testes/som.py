# conta as notas tocadas pelo cronômetro e fotografa em tela pequena
import asyncio,datetime
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':320,'height':640});pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e))
    await pg.clock.install(time=datetime.datetime(2026,12,28,14));await pg.add_init_script("window.notas=0;const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){window.notas++;return o.call(this)}")
    await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
    await pg.evaluate("()=>{const s=window._t.S;s.tour='visto';s.modoT='serie';s.inicio=s.triagemEm='2026-12-20';s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:['mochila'],tempo:20,dias:[1,3,5],sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'regular',forca:'m24',chao:'sim',salto:'nao'};for(const k in DADOS.PAD)s.nivel[k]=2;window._t.S=s;window._t.ir('inicio')}")
    await pg.add_style_tag(content='nav button{font-size:15px!important}');await pg.screenshot(path='/tmp/p1.png');print('menu cabe',await pg.evaluate("()=>[...document.querySelectorAll('nav button')].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=320})"))
    await pg.click('nav [data-v=treinos]');await pg.screenshot(path='/tmp/p2.png');await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]')
    N=lambda:pg.evaluate("()=>{const n=window.notas;window.notas=0;return n}")
    await N();await pg.clock.fast_forward(60000);print('parado',await N());await pg.click('[data-a=inicia]')
    for _ in range(62):
      await pg.clock.fast_forward(1000)
      if await pg.locator('[data-a=inicia]').count():break
    n=await N();print('bipes + fim',n);assert n==14
    await b.close()
asyncio.run(main())
