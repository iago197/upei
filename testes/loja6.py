# upastore: grupos, novidades, filtro, presente do 4º treino, pets, comemoração e conjuntos
import asyncio,datetime
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def novo(x='{}',lg='{}',w=390,h=844,tema='painel'):
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo');pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=datetime.datetime(2027,1,6,14));await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-20';s.tour='visto';s.modoT='serie';s.ap={tema:'"+tema+"',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:30,dias:[1,3,5],verPeso:'nao',sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao'};for(const k in DADOS.PAD)s.nivel[k]=3;Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1');return pg
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    f=lambda pg,t,**k:pg.screenshot(path=f'/tmp/y_{t}.png',**k)
    async def limpa(pg):
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    H="[...Array(4)].map((_,i)=>({d:'2026-12-2'+(i+4),ok:true,itens:[],min:20,nome:'A',tipo:'A'}))"
    pg=await novo("{hist:"+H+"}","{pg:{a:400},sem:{a:1,b:1},visto:1}");await limpa(pg);await f(pg,'ini');a=await S(pg,'PREMIO.saldo(l)');await pg.click('[data-a=verAv]');await pg.click('[data-a=presente]');await f(pg,'presente');await pg.click('[data-a=dapet][data-v=gato]');await limpa(pg);assert await S(pg,"l.usa.pet")=='gato';z=await S(pg,'PREMIO.saldo(l)');assert z>=a,(a,z);assert await S(pg,"PREMIO.preco(l,'gato:preto')<60&&PREMIO.saldo(l)>=0")
    await f(pg,'loja',full_page=True);await pg.click('nav [data-v=inicio]');assert 'Um amigo' not in await pg.inner_text('#app');await pg.evaluate("()=>window._t.ir('loja')")
    await pg.click('[data-a=viNovas]');assert not await pg.locator('.nvs').count();await pg.click('[data-a=lojaG][data-v=leva]');assert await S(pg,"[...document.querySelectorAll('#loja [data-a=item]')].every(b=>LANGO.ITENS[b.dataset.v].p<=PREMIO.saldo(l))");await f(pg,'leva',full_page=True)
    await pg.click(':is([data-a=grupo],[data-a=lojaG])[data-v=pet]');await f(pg,'pets',full_page=True);await pg.click('[data-a=item][data-v=capivara]');await f(pg,'pet');await pg.click('[data-a=compra]');await limpa(pg)
    await pg.click(':is([data-a=grupo],[data-a=lojaG])[data-v=cena]')
    for s in['fundo','aura','festa']:
      if s=='aura':await pg.click(':is([data-a=grupo],[data-a=lojaG])[data-v=festa]')
      await pg.click(f'[data-a=slot][data-v={s}]');await f(pg,'c_'+s,full_page=True)
    await pg.click('[data-a=item][data-v=confete]');await pg.wait_for_timeout(700);await f(pg,'confete');await pg.click('[data-a=compra]');await limpa(pg);assert not await S(pg,"Object.values(LANGO.ITENS).some(i=>i.s==='moldura')")
    # conjunto completo e fim de treino com festa
    await pg.evaluate("()=>{const s=window._t.S,l=s.lango;l.tem.push('camisa10','chuteira','bola','fogos');Object.assign(l.usa,{corpo:'camisa10',pes:'chuteira',esq:'bola',festa:'fogos',fundo:'campinho'});l.tem.push('campinho');window._t.S=s;window._t.ir('lango')}");assert 'Craque' in await pg.inner_text('.cNome');await f(pg,'conj');await pg.click('nav [data-v=inicio]');await f(pg,'ini2')
    await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]')
    for _ in range(200):
      if await S(pg,'window._t.tela')!='treino':break
      if await pg.locator('dialog[open] [data-a=kgN]').count():await pg.click('[data-a=kgN]')
      elif await pg.locator('[data-a=serie]').count():await pg.click('[data-a=serie]')
      elif await pg.locator('[data-a=segue]').count():await pg.click('[data-a=segue]')
      elif await pg.locator('[data-a=crono]').count():await pg.click('[data-a=crono]');await pg.clock.fast_forward(6000);await pg.clock.fast_forward(130000)
      else:await pg.click('[data-a=tpula]')
    await pg.click('[data-a=fOk]');assert await pg.locator('.ft-fogos').count();await pg.wait_for_timeout(300);await f(pg,'fim')
    for tm in['sertao','fliper']:
      pg=await novo(lg="{pg:{a:400},sem:{a:1,b:1},visto:1,tem:['caramelo','ouro'],usa:{pet:'caramelo',moldura:'ouro'},pre:['caramelo']}",tema=tm,w=320 if tm=='fliper' else 390);await limpa(pg);assert await S(pg,"PREMIO.saldo(l)>=400&&!l.tem.includes('ouro')&&!l.usa.moldura");await pg.evaluate("()=>window._t.ir('loja')");assert 'molduras' in await pg.inner_text('#app');assert await pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth");await f(pg,tm,full_page=True)
    print('loja6 ok');await b.close()
asyncio.run(main())
