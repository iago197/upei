# Regressões da revisão: dor nova, liberação antiga, retorno após 90 dias, encerrar, virada do dia, cronômetro, lembretes.
import asyncio,datetime,json
from playwright.async_api import async_playwright
R="{nome:'Ana',faixa:'30',genero:'m',obj:['peso'],principal:'peso',foco:'',freq:3,equip:['nada'],tempo:20,dias:[1,3,5],hora:'14:00',lembrete:'0',verPeso:'nao',sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'regular',forca:'m24',chao:'sim',salto:'sim'}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def novo(r='{}',x='{}',t=datetime.datetime(2026,12,28,14)):
      c=await b.new_context(viewport={'width':390,'height':844},timezone_id='America/Sao_Paulo');pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{window._av=[];NATIVO.lembretes=async r=>{_av.push(r?1:0)}}")
      await pg.evaluate("()=>{const s=window._t.S;s.tour='visto';s.modoT='serie';s.inicio=s.triagemEm='2026-12-20';s.r={extras:'ambos',..."+R+",..."+r+"};for(const k in DADOS.PAD)s.nivel[k]=2;Object.assign(s,"+x+");window._t.S=s;window._t.ir('inicio')}");return pg
    est=lambda pg:pg.evaluate("()=>MOTOR.triagem(window._t.S.r).estado")
    async def perfil(pg,q):await pg.click('nav [data-v=perfil]');await pg.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)");await pg.click(f'[data-a=editar][data-v={q}]')
    op=lambda pg,t:pg.locator('#app .op',has_text=t).first.click()
    ok=lambda pg:pg.click('[data-a=qok]')
    h=lambda pg:pg.inner_text('h1')
    # 1 dor nova
    pg=await novo();await perfil(pg,'regioes');await op(pg,'Joelho');await ok(pg);assert 'Quanto dói' in await h(pg);await pg.evaluate("()=>{document.querySelector('[data-dor]').value=5}");await ok(pg);await op(pg,'Nenhum');await ok(pg);await op(pg,'Nunca');await ok(pg);assert await est(pg)=='amarelo';assert await pg.evaluate("()=>!!MOTOR.triagem(window._t.S.r).bloq.joe")
    pg=await novo();await perfil(pg,'regioes');await op(pg,'Lombar');await pg.click('[data-a=qvolta]');assert await pg.evaluate("()=>window._t.S.r.regioes[0]")=='nada';print('1 ok')
    # 2 volta após 90 dias
    pg=await novo(x="{triagemEm:'2026-09-01',hist:[{d:'2026-09-01',ok:true,itens:[],min:9,nome:'A',tipo:'A'}]}");assert 'Bom ter' in await h(pg);await pg.click('[data-a=saude]')
    for _ in range(12):
      if await pg.evaluate("()=>window._t.tela")!='perg':break
      await ok(pg)
    assert 'Olá' in await h(pg),await h(pg);assert await pg.locator('[data-a=abre]').count();print('2 ok')
    # 3 liberação antiga
    pg=await novo("{cond:['pressao'],liberado:'sim'}");assert await est(pg)=='amarelo';await perfil(pg,'cond');await op(pg,'Problema no coração');await ok(pg);assert 'liberou' in await h(pg);await op(pg,'Não, não sei');await ok(pg);assert await est(pg)=='vermelho'
    pg=await novo("{sinais:['ar'],avaliado:Date.now()-9e8,liberado:'sim'}");assert await est(pg)=='amarelo';await perfil(pg,'sinais');await op(pg,'Dor, aperto');await ok(pg);assert await est(pg)=='vermelho';assert (await pg.evaluate("()=>_av.at(-1)"))==0;print('3 ok')
    # 4 trava sem motivo
    pg=await novo("{sinais:['ar'],avaliado:Date.now()-9e8,liberado:'sim'}");await perfil(pg,'cirurgia');await ok(pg);assert await est(pg)=='amarelo';print('4 ok')
    async def inicia(pg):
      await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]')
      while await pg.locator('[data-a=serie],[data-a=crono]').count()==0:await pg.click('[data-a=tpula]')
    # 6 encerrar, expirar, virada do dia, pular tudo
    pg=await novo();await inicia(pg);await pg.click('[data-a=serie]');await pg.click('[data-a=segue]');await pg.click('[data-a=sair]');await pg.click('[data-a=encerrar]');await pg.click('[data-a=fOk]');assert await pg.evaluate("()=>{const x=window._t.S.hist[0];return x&&x.ok===true&&x.cedo===1}")
    pg=await novo();await inicia(pg);await pg.click('[data-a=serie]');await pg.click('dialog[open] [data-a=kgN]') if await pg.locator('dialog[open] [data-a=kgN]').count() else None
    for _ in range(90):
      if await pg.evaluate("()=>window._t.tela")=='fim':await pg.click('[data-a=fOk]')
      if await pg.evaluate("()=>window._t.tela")!='treino':break
      await pg.click('[data-a=segue]' if await pg.locator('[data-a=segue]').count() else '[data-a=tpula]')
      if await pg.locator('dialog[open] [data-a=pulaT]').count():await pg.click('[data-a=pulaT]')
    assert await pg.evaluate("()=>window._t.S.hist[0].cedo")==1
    pg=await novo();await inicia(pg);await pg.click('[data-a=serie]');await pg.clock.fast_forward(13*3600*1000);await pg.evaluate("()=>window._t.ir('inicio')");assert await pg.evaluate("()=>window._t.S.hist.length")==1
    pg=await novo(r="{dias:[2,5,7]}",x="{inicio:'2026-12-27'}",t=datetime.datetime(2026,12,27,23,50));await inicia(pg);await pg.clock.fast_forward(20*60000)
    for _ in range(90):
      if await pg.evaluate("()=>window._t.tela")=='fim':await pg.click('[data-a=fOk]')
      if await pg.evaluate("()=>window._t.tela")!='treino':break
      for s in['serie','segue','crono','tpula']:
        if await pg.locator(f'[data-a={s}]').count():await pg.click(f'[data-a={s}]');break
      if s=='crono':await pg.clock.fast_forward(6000);await pg.clock.fast_forward(130000)
    assert await pg.evaluate("()=>window._t.S.hist[0].d")=='2026-12-27',await pg.evaluate("()=>window._t.S.hist[0].d");print('6 ok')
    # 7 cronômetro
    pg=await novo(x="{atual:{s:{tipo:'CORE',nome:'t',aq:[],fi:[],itens:[{id:'CO6',series:2,alvo:20,topo:30,desc:10}]},i:0,ini:Date.now(),feito:[[]],fb:[{esf:'bem',dor:0}],fora:{}}}");await pg.click('[data-a=continuar]');await pg.click('[data-a=crono]');await pg.clock.fast_forward(5000);await pg.clock.fast_forward(5000);await pg.click('[data-a=como]');await pg.clock.fast_forward(120000);await pg.locator('dialog [data-a=fechar]').click();await pg.click('[data-a=parar]');v=await pg.evaluate("()=>window._t.S.atual.feito[0][0]");assert 3<=v<=8,v
    await pg.click('[data-a=segue]');await pg.click('[data-a=crono]');await pg.clock.fast_forward(1000);await pg.click('[data-a=parar]');assert await pg.evaluate("()=>window._t.S.atual.feito[0].length")==1;print('7 ok',v)
    # 5 e 10
    pg=await novo();await inicia(pg);await pg.click('[data-a=mal]');await pg.click('[data-a=mal4]');assert await pg.locator('[data-a=onde]').count()==8;k=await pg.locator('[data-a=onde]').first.get_attribute('data-v');await pg.locator('[data-a=onde]').first.click();await pg.click('[data-a=segueDor]');assert await pg.evaluate("k=>{const a=window._t.S.atual,f=window._t.fila(a.s);return !!MOTOR.triagem(window._t.S.r).bloq[k]&&!DADOS.EX[f[a.i].id].tags.includes(k)}",k)
    pg=await novo();await pg.click('nav [data-v=perfil]');await pg.evaluate("()=>scrollTo(0,400)");await pg.click('[data-a=refazer]');await pg.click('[data-a=qvolta]');assert await h(pg)=='Perfil'
    pg=await novo("{genero:'f',gestante:'sim'}");await perfil(pg,'genero') ;await op(pg,'Masculino');await ok(pg);assert await est(pg)=='verde'
    pg=await novo();await inicia(pg);await pg.click('[data-a=mal]');await pg.click('[data-a=mal1]');assert (await pg.evaluate("()=>_av.at(-1)"))==0;print('5 e 10 ok');
    # 0.2: dados da versão anterior continuam valendo
    pg=await novo(r="{modo:'comp',foraDias:[2],foraTipo:'tudo',dias:[1,5],freq:undefined,equip:undefined}",x="{ap:undefined}");await pg.evaluate("()=>{const s=JSON.parse(localStorage['treino.estado']);delete s.ap;delete s.nivel.PH;localStorage['treino.estado']=JSON.stringify(s)}");await pg.reload();await pg.wait_for_selector('nav');assert await pg.evaluate("()=>{const s=window._t.S;return s.r.freq===2&&!s.r.modo&&s.ap.tema==='painel'&&s.nivel.PH===2}");await pg.click('[data-a=verAv]');
    await pg.click('[data-a=editar][data-v=equip]');await op(pg,'Equipamentos caseiros');await ok(pg);assert 'Olá' in await h(pg);await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();assert await pg.locator('.eqp').count()
    # treino extra ou adiantado conta para o próximo dia do mesmo treino
    pg=await novo(t=datetime.datetime(2026,12,29,14),x="{hist:[{d:'2026-12-28',ok:true,plano:1,tipo:'A',nome:'A',min:9,itens:[]}],inicio:'2026-12-28'}");await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre][data-v=B]').click();await pg.click('[data-a=treinar]');assert await pg.evaluate("()=>window._t.S.atual.plano")==3
    # pausa longa vale também na aba Treinos
    pg=await novo(t=datetime.datetime(2026,12,29,14),x="{hist:[{d:'2026-08-03',ok:true,plano:1,tipo:'A',nome:'A',min:9,itens:[]}],inicio:'2026-08-01',triagemEm:'2026-08-01'}");await pg.click('nav [data-v=treinos]');assert 'Bom ter' in await h(pg)
    # treino em andamento não é apagado por outro; dor exige resposta; pausa continua pausada
    pg=await novo(t=datetime.datetime(2026,12,28,14));await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]')
    for _ in range(12):
        if await pg.locator('[data-a=pausa]').count() and await pg.locator('[data-a=segue]').count():break
        if await pg.locator('[data-a=serie]').count():await pg.click('[data-a=serie]');await pg.click('dialog[open] [data-a=kgN]') if await pg.locator('dialog[open] [data-a=kgN]').count() else None
        else:await pg.click('[data-a=tpula]')
    await pg.click('[data-a=pausa]');await pg.click('[data-a=mal]');await pg.click('dialog [data-a=fechar]');a=await pg.inner_text('#rel');await pg.clock.fast_forward(4000);assert a==await pg.inner_text('#rel')
    n=await pg.evaluate("()=>window._t.S.atual.feito.flat().length");await pg.reload();await pg.wait_for_selector('nav');await pg.click('nav [data-v=treinos]');assert await pg.locator('[data-a=continuar]').count();await pg.locator('[data-a=abre]').last.click();assert not await pg.locator('[data-a=treinar]').count();await pg.click('[data-a=continuar]');assert n==await pg.evaluate("()=>window._t.S.atual.feito.flat().length")
    # rever a frequência sem mudar mantém os dias
    pg=await novo(r="{dias:[2,4,6]}");await pg.click('nav [data-v=perfil]');await pg.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)");await pg.click('[data-a=editar][data-v=freq]');await ok(pg);assert await pg.evaluate("()=>window._t.S.r.dias.join()")=='2,4,6'
    print('0.2 ok');await b.close()
asyncio.run(main())
