# 0.16: lista do treino, cronômetro, encerrar como treino rápido e Sertão claro. 1.0: segurança das perguntas, toque sem querer, apagar com volta, cópia estragada, primeiro dia, volta, pular, troca de lado
import asyncio,datetime,json
from playwright.async_api import async_playwright
D=datetime.datetime
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);ab=[]
    async def novo(x='{}',lg='{}',t=D(2027,1,6,14),w=390,h=844,cru=0,esq='light'):
      while ab:await ab.pop().close()
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo',accept_downloads=True,color_scheme=esq);ab.append(c);pg=await c.new_page();pg.set_default_timeout(9000);pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      if cru:return pg
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-20';s.tour='visto';s.modoT='serie';s.ap={tema:'painel',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:45,dias:[1,3,5],verPeso:'sim',altura:178,peso:80,sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao'};s.hist=[{d:'2027-01-04',ok:true,plano:1,tipo:'A',nome:'Corpo todo',min:32,itens:[]}];Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1');await limpa(pg);return pg
    async def limpa(pg):
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    est=lambda pg:pg.evaluate("()=>MOTOR.triagem(window._t.S.r).estado")
    H=lambda pg:pg.inner_text('h1')

    async def foto(pg,n):await pg.wait_for_timeout(320);await pg.screenshot(path='/tmp/v16_%s.png'%n)
    async def kg(pg):
      if await pg.locator('dialog[open] [data-a=kgN]').count():await pg.click('[data-a=kgN]')
    async def abre(x='{}',**k):
      pg=await novo(x,**k);await pg.click('[data-a=abre]');await pg.click('[data-a=treinar]');return pg
    linhas=lambda pg:pg.locator('.lt').count()
    async def cabe(pg):assert await pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),'passou da largura'
    # lista aparece ao iniciar, com o tempo correndo; abre fora de ordem
    pg=await abre("{modoT:'ex'}");n=await S(pg,'s.atual.s.itens.length');q=await S(pg,'s.atual.s.aq.length>0');z=await S(pg,'s.atual.s.fi.length>0');assert await linhas(pg)==n+q+z
    assert await pg.inner_text('#tt')=='0:00';await pg.clock.fast_forward(65000);assert await pg.inner_text('#tt')=='1:05',await pg.inner_text('#tt');await foto(pg,'lista');await cabe(pg)
    N=await S(pg,'s.atual.s.itens.map(i=>EX[i.id].nome)') if await pg.evaluate("()=>typeof EX!=='undefined'") else await S(pg,'s.atual.s.itens.map(i=>DADOS.EX[i.id].nome)')
    await pg.click('.ltx [data-v=ex2]');assert await H(pg)==N[2];assert await pg.locator('#tt').count();await foto(pg,'ex');await pg.click('[data-a=serie]');await kg(pg)
    L=pg.locator('.ltx [data-v=ex2]');assert 'Concluído' in await L.inner_text() and await pg.locator('.lt.ok').count()==1;assert await S(pg,'JSON.stringify(s.atual.ok)')=='{"ex2":1}';await foto(pg,'lista2')
    # abrir e voltar sem fazer não conclui; aquecimento segue opcional
    await pg.click('.ltx [data-v=ex0]');await pg.click('[data-a=verLista]');assert await pg.locator('.lt.ok').count()==1
    # tirar de hoje e voltar a fazer
    await pg.evaluate("()=>{const a=window._t.S.atual,id=a.s.itens[1].id;a.fora[id]=1;a.tirou={[id]:1}}");await pg.click('.ltx [data-v=ex0]');await pg.click('[data-a=verLista]');assert await pg.locator('.lt.fr').count()==1;await foto(pg,'tirado');await pg.click('[data-a=devolve]');assert not await pg.locator('.lt.fr').count()
    # corrigir um já feito
    await pg.click('.ltx [data-v=ex2]');await pg.click('.ajx summary');await pg.click('[data-a=aju][data-v="rp+"]');await pg.click('[data-a=serie]');await kg(pg);assert await S(pg,'s.atual.feito[2][0]===s.atual.s.itens[2].alvo+1') and await pg.locator('.lt.ok').count()==1
    # fechar e reabrir mantém a lista e o tempo
    await pg.reload();await pg.wait_for_selector('[data-a=continuar]');await pg.click('[data-a=continuar]');assert await linhas(pg)==n+q+z and await pg.locator('.lt.ok').count()==1
    # aquecimento: inicia, conclui e segue; nada de pausar ou pular exercício
    await pg.click('.ltx [data-v=aq]');h1=await H(pg);await pg.click('[data-a=inicia]');assert await pg.inner_text('.rod')=='Concluir';await foto(pg,'aq');await pg.click('[data-a=segue]');assert await H(pg)!=h1 and await pg.locator('[data-a=tvolta]').count();await foto(pg,'aq2');assert not await pg.get_by_text('Pular').count() and not await pg.get_by_text('Pausar').count();await pg.click('[data-a=verLista]')
    # encerrar mais cedo: voltar e depois contar como treino rápido
    await pg.click('[data-a=sair]');t=await pg.inner_text('dialog');assert 'treino rápido' in t and f'1 de {n}' in t,t;await foto(pg,'sair');await pg.click('dialog [data-a=fechar]');assert await linhas(pg)
    await pg.click('[data-a=sair]');await pg.click('[data-a=encerrar]');assert await pg.locator('#fimT').count();await pg.click('[data-a=fOk]');assert await S(pg,"s.hist.at(-1).ok&&s.hist.at(-1).cedo===1&&s.hist.at(-1).plano===3"),await S(pg,'JSON.stringify(s.hist.at(-1))');assert 'treino rápido' in await pg.inner_text('#app');await foto(pg,'resumo')
    assert await S(pg,"MOTOR.hoje(s).feitoHoje&&MOTOR.hoje(s).feitos")==2
    # nada feito: sai sem registrar
    pg=await abre("{modoT:'ex'}");await pg.click('[data-a=sair]');assert 'Nenhuma série' in await pg.inner_text('dialog');await pg.click('[data-a=encerrar]');assert await S(pg,'s.hist.length')==1 and not await S(pg,'s.atual')
    # todos feitos, de trás para frente, conclui sozinho quando não há alongamento
    pg=await abre("{modoT:'ex',r:{...s.r,extras:'nada'}}");n=await S(pg,'s.atual.s.itens.length')
    for i in reversed(range(n)):
      await pg.click(f'.ltx [data-v=ex{i}]');await pg.click('[data-a=serie]');await kg(pg)
    assert await pg.locator('#fimT').count();await pg.click('[data-a=fOk]');assert await S(pg,"s.hist.at(-1).ok&&!s.hist.at(-1).cedo&&s.hist.at(-1).itens.length")==n
    # com alongamento: dá para concluir sem ele, sem virar treino rápido
    pg=await abre("{modoT:'ex',r:{...s.r,extras:'al'}}");n=await S(pg,'s.atual.s.itens.length')
    for i in range(n):
      await pg.click('.rod [data-a=vai]');await pg.click('[data-a=serie]');await kg(pg)
    assert 'alongamento' in await pg.inner_text('.rod');await pg.click('[data-a=sair]');assert await pg.locator('#fimT').count();await pg.click('[data-a=fOk]');assert await S(pg,"s.hist.at(-1).ok&&!s.hist.at(-1).cedo")
    # série por série: troca no meio, retoma na série certa, descanso corre na lista
    pg=await abre("{modoT:'serie',r:{...s.r,extras:'nada'}}");await pg.click('.ltx [data-v=ex1]');k=await S(pg,'s.atual.s.itens[1].series');await pg.click('[data-a=serie]');await kg(pg);assert await pg.locator('[data-a=segue]').count();await foto(pg,'descanso')
    await pg.click('[data-a=verLista]');assert await pg.locator('#dsc #rel').count() and f'1 de {k} séries' in await pg.locator('.ltx [data-v=ex1]').inner_text();await foto(pg,'lista3');await pg.click('.ltx [data-v=ex0]');await pg.click('[data-a=serie]');await kg(pg);await pg.click('[data-a=verLista]')
    await pg.click('.ltx [data-v=ex1]');assert f'Série 2 de {k}' in await pg.inner_text('#app')
    for x in range(2,k+1):
      await pg.click('[data-a=serie]');await kg(pg)
      if x<k:await pg.click('[data-a=segue]')
    assert await pg.locator('.lt.ok').count()==1 and await pg.locator('#dsc #rel').count() and 'Mais um feito' in await pg.inner_text('#app');await foto(pg,'lista4')
    await pg.clock.fast_forward(200000);assert 'Descanso concluído' in await pg.inner_text('#dsc')
    await pg.click('.ltx [data-v=ex0]');assert 'Série 2' in await pg.inner_text('#app');await pg.click('[data-a=tvolta]');assert 'Série 1' in await pg.inner_text('#app');await pg.click('[data-a=mal]');await pg.click('dialog [data-a=fechar]');await pg.click('[data-a=verLista]');await pg.click('[data-a=mal]');await pg.click('[data-a=mal4]');await pg.locator('[data-a=onde]').first.click();await pg.click('[data-a=segueDor]');assert await pg.locator('.ltx').count()
    # treino aberto na versão anterior, sem os campos novos
    pg=await novo();await pg.evaluate("()=>{const t=window._t;t.S.atual={s:{tipo:'A',nome:'Corpo todo',aq:[],fi:[],itens:['CO6','CO6','CO6'].map(id=>({id,series:2,alvo:20,topo:30,desc:10}))},i:5,ini:Date.now()-6e5,feito:[[20,20],[20],[]],fb:[{},{},{}],fora:{},kg:[0,0,0]};t.S=t.S;t.ir('inicio')}");await pg.click('[data-a=continuar]');assert 'Série 2 de 2' in await pg.inner_text('#app') or await pg.locator('.cabT').count();assert await S(pg,'s.atual.ok.ex0')==1
    # 320 px, letra dos temas e Sertão claro com o celular no escuro
    for tm in['painel','claro','fliper','sertao']:
      pg=await abre("{modoT:'ex',ap:{tema:'%s',cor:'',boneco:'lango'}}"%tm,w=320,h=640,esq='dark');await pg.click('.ltx [data-v=ex1]');await pg.click('[data-a=serie]');await kg(pg);await pg.evaluate("()=>{window._t.S.atual.ini-=4e6}");await pg.wait_for_timeout(50);await pg.clock.fast_forward(1000);await cabe(pg);await foto(pg,'p_'+tm)
      bg=await pg.evaluate("()=>document.documentElement.style.getPropertyValue('--bg')")
      if tm=='sertao':
        for cor in await pg.evaluate("()=>Object.keys(TEMAS.T.sertao.cores)"):assert await pg.evaluate("c=>{const t=TEMAS.aplica({tema:'sertao',cor:c});return !t.esc&&parseInt(t.bg.slice(1,3),16)>230}",cor),cor
    print('v16 ok');await b.close()
asyncio.run(main())
