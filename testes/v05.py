# 0.5: tour, loja com cores e fases, "Quero este", mãos, estreia, gravação segura e carga em branco
import asyncio,datetime
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def novo(x='{}',lg='{}',w=390,h=844,tema='painel',t=datetime.datetime(2027,1,6,14)):
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo');pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-01';s.tour='visto';s.modoT='serie';s.ap={tema:'"+tema+"',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:30,dias:[1,3,5],verPeso:'nao',sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao'};for(const k in DADOS.PAD)s.nivel[k]=3;Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1');return pg
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    f=lambda pg,t:pg.screenshot(path=f'/tmp/w_{t}.png')
    async def limpa(pg):
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    # tour: oferta única, todos os passos cabem na tela e não cobrem o destaque
    for w,h in[(390,844),(320,568)]:
      pg=await novo("{tour:''}",w=w,h=h);await f(pg,f'oferta{w}');await pg.click('[data-a=tourSim]');n=0
      while await pg.locator('#tour').count():
        n+=1;await pg.wait_for_timeout(260);await f(pg,f'tour{w}_{n:02d}')
        g=await pg.evaluate("()=>{const a=document.querySelector('.tf').getBoundingClientRect(),c=document.querySelector('.tc').getBoundingClientRect();return{t:document.querySelector('#tourT').textContent,ok:c.top>=0&&c.bottom<=innerHeight+1&&c.right<=innerWidth,cobre:a.width>5&&!(c.top>=a.bottom||c.bottom<=a.top),al:a.width}}")
        if not g['ok'] or g['cobre']:print('  ',w,n,g)
        await pg.click('#tour [data-t=vai]')
      print('passos',n);assert await S(pg,"s.tour")=='visto' and await S(pg,"window._t.tela")=='inicio'
      await pg.reload();await pg.wait_for_selector('nav');assert not await pg.locator('dialog[open] [data-a=tourSim]').count()
    pg=await novo("{tour:''}");await pg.click('[data-a=tourNao]');await limpa(pg);await pg.click('nav [data-v=perfil]');await pg.click('[data-a=tour][data-v=lango]');await pg.click('[data-t=vai]');await pg.click('[data-t=volta]');await pg.click('[data-t=sai]');assert await S(pg,'window._t.tela')=='perfil'
    # loja
    G={'cabelo':'visual','cabeca':'visual','rosto':'visual','bochecha':'visual','pele':'visual','corpo':'roupa','baixo':'roupa','pes':'roupa','pulso':'roupa','costas':'roupa','maos':'maos','pet':'pet','fundo':'cena','objeto':'cena','ceu':'cena','aura':'festa','moldura':'festa','festa':'festa','acao':'acao'}
    async def lugar(pg,s):
      await pg.click(f':is([data-a=grupo],[data-a=lojaG])[data-v={G[s]}]')
      if await pg.locator(f'[data-a=slot][data-v={s}]').count():await pg.click(f'[data-a=slot][data-v={s}]')
    pg=await novo(lg="{pg:{a:300},sem:{a:1,b:1},visto:1,viu:6}");await limpa(pg);await f(pg,'ini');await pg.evaluate("()=>window._t.ir('loja')");await f(pg,'loja');await lugar(pg,'maos');await pg.evaluate("()=>document.querySelector('.loja').scrollIntoView()");await f(pg,'maos')
    await pg.click('[data-a=item][data-v=halter]');await pg.click('[data-a=corP][data-v="halter:azul"]');await f(pg,'cores');a=await S(pg,'PREMIO.saldo(l)');await pg.click('[data-a=compra]');await limpa(pg);assert await S(pg,"l.usa.dir")=='halter:azul'
    await pg.click('[data-a=item][data-v=halter]');await pg.click('[data-a=corP][data-v="halter"]');await pg.click('[data-a=compra]');await limpa(pg);assert await S(pg,"PREMIO.preco(l,'halter:verde')")==15
    await pg.click('[data-a=item][data-v=halter]');await pg.click('[data-a=corP][data-v="halter:azul"]');await f(pg,'maoesc');await pg.click('[data-a=mao][data-v="2"]');assert await S(pg,"l.usa.esq===l.usa.dir&&l.usa.dir==='halter:azul'")
    await pg.click('[data-a=todas]');await pg.click('[data-a=item][data-v=trofeu]');await f(pg,'trancada');assert not await pg.locator('dialog[open] [data-a=compra]').count();await pg.click('[data-a=quer]');await f(pg,'quer');await pg.click('[data-a=lojaG]');await f(pg,'ini_quer');assert 'Lendário' in await pg.inner_text('.qr')
    await pg.evaluate("()=>window._t.ir('loja')");await lugar(pg,'pele');await pg.click('[data-a=item][data-v=p_azul]');await pg.click('[data-a=compra]');await limpa(pg);await f(pg,'pele');assert await pg.evaluate("()=>FIG.C.c")=='#46B1F7';await pg.evaluate("()=>window._t.ir('lango')");await pg.click('[data-a=nivel]');await pg.wait_for_timeout(100);await f(pg,'fases')
    await pg.evaluate("()=>{document.querySelector('#dlg').open&&document.querySelector('#dlg').close();window._t.ir('lango')}");await pg.click('[data-a=renomeia]');await pg.click('[data-a=versao][data-v=f]');await f(pg,'versao');await pg.click('[data-a=batiza]');assert 'Esperta' in await pg.inner_text('.dist');await pg.evaluate("()=>window._t.ir('loja')")
    for s in await S(pg,'Object.keys(LANGO.SLOT)'):await lugar(pg,s);await pg.screenshot(path=f'/tmp/w_s_{s}.png',full_page=True)
    # carga em branco avisa uma vez; estreia ganha medalha; resumo mostra o próximo
    pg=await novo("{inicio:'2027-01-06'}");await limpa(pg);await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]');av=0
    for _ in range(200):
      if await S(pg,'window._t.tela')!='treino':break
      if await pg.locator('dialog[open] [data-a=kgN]').count():
        av+=1;await f(pg,'kg');await pg.fill('#kgQ','abc');await pg.click('[data-a=kgS]');assert 'Digite' in await pg.inner_text('#erQ');await pg.fill('#kgQ','12,5');await pg.click('[data-a=kgS]')
      elif await pg.locator('[data-a=serie]').count():await pg.click('[data-a=serie]')
      elif await pg.locator('[data-a=segue]').count():await pg.click('[data-a=segue]')
      elif await pg.locator('[data-a=crono]').count():await pg.click('[data-a=crono]');await pg.clock.fast_forward(6000);await pg.clock.fast_forward(130000)
      else:await pg.click('[data-a=tpula]')
    await pg.click('[data-a=fOk]');await limpa(pg);await pg.screenshot(path='/tmp/w_resumo.png',full_page=True);t=await pg.inner_text('#app');assert av==1,av;assert await S(pg,"Object.values(s.carga).some(c=>c.kg===12.5)");assert 'Primeiro treino' in t and 'Próximo treino: ' in t,t
    # gravação: cópia corrompida cai para a anterior; memória cheia avisa
    pg=await novo(lg="{nome:'Zé'}");await limpa(pg);await pg.reload();await pg.wait_for_selector('nav');await pg.evaluate("()=>localStorage.setItem('treino.estado','{\"r\":{\"no')");await pg.reload();await pg.wait_for_selector('nav');assert await S(pg,'l.nome')=='Zé'
    await pg.evaluate("()=>{Storage.prototype.setItem=()=>{throw Error('cheio')}}");await limpa(pg);await pg.click('[data-a=checkin]');assert 'Não consegui salvar' in await pg.inner_text('body')
    # quem vem da 0.4
    pg=await novo("{tour:undefined}",lg="{tem:['halter','munheq','coroa'],usa:{mao:'halter',cabeca:'coroa'},v:undefined}");assert await pg.locator('dialog[open] [data-a=tourSim]').count();assert await S(pg,"l.usa.dir")=='halter' and await S(pg,"l.v")=='m';await pg.click('[data-a=tourNao]');await limpa(pg);await f(pg,'da04')
    for tm in['sertao','fliper']:
      pg=await novo(lg="{pg:{a:300},sem:{a:1,b:1},visto:1,quer:'fone'}",tema=tm);await limpa(pg);await f(pg,tm+'_ini');await pg.evaluate("()=>window._t.ir('loja')");await f(pg,tm+'_lango')
    pg=await novo(lg="{pg:{a:300}}",w=320,h=600);await limpa(pg);await pg.evaluate("()=>window._t.ir('loja')");assert await pg.evaluate("()=>document.documentElement.scrollWidth<=320");await f(pg,'peq')
    # revisão: Esc conta como recusa; bloqueado e pausa longa não veem passos fora da tela; versão só muda ao salvar
    pg=await novo("{tour:''}");await pg.keyboard.press('Escape');await pg.wait_for_timeout(100);assert await S(pg,'s.tour')=='pulado'
    await limpa(pg);await pg.evaluate("()=>window._t.ir('lango')");await pg.click('[data-a=renomeia]');await pg.click('[data-a=versao][data-v=f]');await pg.click('.lk[data-v=lango]');assert await S(pg,'l.v')=='m'
    await pg.click('nav [data-v=perfil]');await pg.click('[data-a=tour][data-v=completo]');await pg.keyboard.press('Escape');assert not await pg.locator('#tour').count() and not await pg.evaluate("()=>document.querySelector('#nav').inert")
    pg=await novo("{tour:'',r:{...s.r,sinais:['peito']}}");assert not await pg.locator('dialog[open] [data-a=tourSim]').count();await pg.click('nav [data-v=perfil]');assert not await pg.locator('[data-a=tour][data-v=treinos]').count();await pg.click('[data-a=tour][data-v=completo]');k=0
    while await pg.locator('#tour').count():
      k+=1;x=await pg.inner_text('#tourT');assert x in('Pronto!','O cantinho do Upalango') or await pg.evaluate("()=>document.querySelector('.tf').offsetWidth>10"),x;await pg.click('#tour [data-t=vai]')
    print('bloqueado',k)
    pg=await novo("{tour:'',hist:[{d:'2026-08-01',ok:true,itens:[],min:9,nome:'A',tipo:'A'}],triagemEm:'2026-08-01'}");assert 'Bom ter' in await pg.inner_text('h1') and not await pg.locator('dialog[open] [data-a=tourSim]').count()
    # sábado, 26 dias parado: tem treino para fazer, conta na meta e a volta fica gravada
    pg=await novo("{hist:[{d:'2026-12-14',ok:true,plano:1,itens:[],min:9,nome:'A',tipo:'A'}]}",t=datetime.datetime(2027,1,9,10));await limpa(pg);assert await pg.locator('[data-a=abre]').count(),await pg.inner_text('#app');assert await pg.evaluate("()=>JSON.parse(localStorage['treino.estado']).volta")=='2027-01-09';await f(pg,'volta')
    for tm in['sertao','fliper']:
      pg=await novo(lg="{nome:'WWWWWWWWWWWWWWWW'}",w=320,tema=tm);await limpa(pg);assert await pg.evaluate("()=>document.documentElement.scrollWidth<=320");await f(pg,'nome_'+tm);await pg.evaluate("()=>window._t.ir('loja')");assert await pg.evaluate("()=>document.documentElement.scrollWidth<=320")
    print('v05 ok');await b.close()
asyncio.run(main())
