# tela do Upalango: check-in, compra, vestir, nome, meta da semana e evolução
import asyncio,datetime,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def novo(tema='painel',cor='verde',lg='{}',w=390,t=datetime.datetime(2027,1,1,14)):
      c=await b.new_context(viewport={'width':w,'height':844},timezone_id='America/Sao_Paulo');pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{const s=window._t.S;s.tour='visto';s.modoT='serie';s.inicio=s.triagemEm='2026-12-20';s.ap={tema:'"+tema+"',cor:'"+cor+"',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:['mochila'],tempo:20,dias:[1,3,5],sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'regular',forca:'m24',chao:'sim',salto:'nao'};for(const k in DADOS.PAD)s.nivel[k]=2;s.hist=[{d:'2026-12-28',ok:true,plano:1,tipo:'A',nome:'Corpo todo A',min:20,itens:[]},{d:'2026-12-30',ok:true,plano:3,tipo:'B',nome:'Corpo todo B',min:20,itens:[]}];Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('nav')
      if await pg.locator('[data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
      return pg
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    f=lambda pg,n:pg.screenshot(path=f'/tmp/u_{n}.png')
    pg=await novo(lg="{pg:{a:60},sem:{a:1}}");await f(pg,'1ini');assert await S(pg,'!!l.med.pesitos');await pg.click('[data-a=checkin]');assert await S(pg,'l.pg[\"c2027-01-01\"]')==2;assert not await pg.locator('[data-a=checkin]').count()
    await pg.evaluate("()=>window._t.ir('loja')");await f(pg,'2lango');await pg.evaluate("()=>document.querySelector('.loja').scrollIntoView()");await f(pg,'3loja')
    await pg.click(':is([data-a=grupo],[data-a=lojaG])[data-v=visual]');await pg.click('[data-a=slot][data-v=cabeca]');await pg.click('[data-a=todas]');await pg.click('[data-a=item][data-v=coroa]');assert 'Abre na fase' in await pg.inner_text('dialog');assert not await pg.locator('[data-a=compra]').count();await pg.click('dialog [data-a=fechar]')
    await pg.click('[data-a=item][data-v=bone]');await f(pg,'4compra');await pg.click('[data-a=compra]');await pg.click('[data-a=fecharFesta]');assert await S(pg,'PREMIO.saldo(l)')>=22 and await S(pg,'l.usa.cabeca')=='bone';await pg.click('[data-a=item][data-v=bone]');await pg.click('[data-a=vesteP]');assert await S(pg,'l.usa.cabeca||0')==0;await pg.click('[data-a=item][data-v=bone]');await pg.click('[data-a=vesteP]')
    await pg.evaluate("()=>{document.querySelector('#dlg').open&&document.querySelector('#dlg').close();window._t.ir('lango')}");await pg.click('[data-a=renomeia]');await pg.fill('#in','<b>Zé</b>');await pg.click('[data-a=batiza]');assert await pg.inner_text('h1')=='<b>Zé</b>';await pg.click('[data-a=renomeia]');await pg.fill('#in','Zé');await pg.click('[data-a=batiza]');await pg.click('[data-a=pulo]')
    await pg.click('nav [data-v=treinos]');await f(pg,'5treinos');await pg.click('nav [data-v=inicio]');await pg.click('[data-a=abre]');await f(pg,'6previa');await pg.click('[data-a=treinar]');a=0
    for _ in range(90):
      if await S(pg,'window._t.tela')=='fim':await pg.click('[data-a=fOk]')
      if await S(pg,'window._t.tela')!='treino':break
      if await pg.locator('[data-a=serie]').count():await pg.click('[data-a=serie]');await pg.click('dialog[open] [data-a=kgN]') if await pg.locator('dialog[open] [data-a=kgN]').count() else None
      elif await pg.locator('[data-a=segue]').count():
        if not a and await pg.locator('.gan1').count():a=1;await f(pg,'7ex')
        await pg.click('[data-a=segue]')
      elif await pg.locator('[data-a=crono]').count():await pg.click('[data-a=crono]');await pg.clock.fast_forward(6000);await pg.clock.fast_forward(90000)
      else:await pg.click('[data-a=tpula]')
    await f(pg,'8resumo');g=await S(pg,'l.pg');print(g);assert g['s2026-12-28']==25 and g['t2027-01-01']>=11;assert await S(pg,'l.visto')==1 and 'evoluiu' in await pg.inner_text('#app');await pg.click('[data-a=ir]');await f(pg,'9ini')
    await pg.reload();await pg.wait_for_selector('nav');assert await S(pg,'l.usa.cabeca')=='bone'
    pg=await novo('sertao',lg="{pg:{a:900},sem:{a:1,b:1,c:1,d:1,e:1,f:1,g:1},visto:2,tem:['couro','gibao','caatinga','tenis'],usa:{cabeca:'couro',corpo:'gibao',fundo:'caatinga',pes:'tenis'}}");await f(pg,'ainis');await pg.evaluate("()=>window._t.ir('loja')");await f(pg,'bser');await pg.click(':is([data-a=grupo],[data-a=lojaG])[data-v=roupa]');await pg.evaluate("()=>document.querySelector('.loja').scrollIntoView()");await f(pg,'cloja')
    pg=await novo('painel','azul',w=320);await f(pg,'dpeq');await pg.evaluate("()=>window._t.ir('loja')");assert await pg.evaluate("()=>document.documentElement.scrollWidth<=320");await f(pg,'epeq')
    pg=await novo('fliper');await pg.click('nav [data-v=perfil]');await pg.click('[data-a=tema][data-v=painel]');await f(pg,'fperf');print('upalango ok');await b.close()
asyncio.run(main())
