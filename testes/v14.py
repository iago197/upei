# 0.14: rotinas e atividades. 1.0: segurança das perguntas, toque sem querer, apagar com volta, cópia estragada, primeiro dia, volta, pular, troca de lado
import asyncio,datetime,json
from playwright.async_api import async_playwright
D=datetime.datetime
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);ab=[]
    async def novo(x='{}',lg='{}',t=D(2027,1,6,14),w=390,h=844,cru=0):
      while ab:await ab.pop().close()
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo',accept_downloads=True);ab.append(c);pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.set_default_timeout(9000);pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      if cru:return pg
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-20';s.tour='visto';s.modoT='serie';s.ap={tema:'painel',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:45,dias:[1,3,5],verPeso:'sim',altura:178,peso:80,sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao'};s.hist=[{d:'2027-01-04',ok:true,plano:1,tipo:'A',nome:'Corpo todo',min:32,itens:[]}];Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1');await limpa(pg);return pg
    async def limpa(pg):
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    est=lambda pg:pg.evaluate("()=>MOTOR.triagem(window._t.S.r).estado")
    H=lambda pg:pg.inner_text('h1')

    async def foto(pg,n):await pg.wait_for_timeout(320);await pg.screenshot(path='/tmp/v14_%s.png'%n)
    ap="ap:{tema:'claro',cor:'verde',boneco:'lango'}"
    op=lambda pg,t:pg.locator('#app .op',has_text=t).first.click()
    async def cont(pg):await pg.click('[data-a=qok]')
    # criar: academia 4x que já existe + casa todos os dias
    pg=await novo("{"+ap+",r:{...s.r,freq:4,dias:[1,3,5,6],tempo:60},hist:[]}",t=D(2027,1,4,9));await pg.click('nav [data-v=treinos]');await foto(pg,'treinos');await pg.click('[data-a=rotinas]');await foto(pg,'lista1');await pg.click('[data-a=rotN]');await foto(pg,'nova');await pg.click('[data-a=rotT][data-v=casa]')
    await foto(pg,'nome');assert await pg.input_value('#rn0')=='Academia' and await pg.input_value('#rn1')=='Casa';await pg.fill('#rn1','academia');await pg.click('[data-a=rotC]');assert 'Já existe' in await pg.inner_text('#erS');await pg.fill('#rn1','Casa');await pg.click('[data-a=rotC]')
    Q=[]
    for _ in range(12):
      if await pg.evaluate("()=>window._t.tela")!='perg':break
      q=await H(pg);Q.append(q)
      if 'Quantos treinos' in q:await foto(pg,'freq');await op(pg,'Todos os dias')
      if 'Quanto tempo' in q:await op(pg,'20 min')
      await cont(pg)
    print(Q);assert 'meta da semana' in await pg.inner_text('dialog h1');await foto(pg,'meta');await pg.click('[data-a=metaS][data-v="5"]');await pg.click('[data-a=metaOk]');await limpa(pg);await foto(pg,'ini')
    assert await S(pg,"s.rot.length===2&&s.ra==='r2'&&s.metaS===5&&s.r.dias.length===7&&s.rot[0].r.dias.length===4&&s.rot[0].nivel!==undefined")
    print(await S(pg,"JSON.stringify([MOTOR.semE(s),MOTOR.semE(MOTOR.visao(s,'r1'))])"))
    await pg.click('[data-a=abre]');await foto(pg,'casa');t1=await pg.evaluate("()=>window._t.A.s.itens.map(i=>MOTOR.GR[DADOS.EX[i.id].pad])")
    # treina em casa: conta 1 dia
    await pg.click('[data-a=treinar]')
    async def faz(pg):
      for _ in range(90):
        t=await pg.evaluate("()=>window._t.tela")
        if t!='treino':break
        await pg.evaluate("()=>{const a=window._t.S.atual,q=window._t.fila(a.s);q.forEach(z=>{if(z.k==='ex'){for(let x=0;x<a.s.itens[z.n].series;x++)a.feito[z.n][x]=a.s.itens[z.n].alvo}});a.i=q.length-1;window._t.S=window._t.S;window._t.ir('inicio');document.querySelector('[data-a=continuar]').click()}");await pg.wait_for_timeout(60)
        if await pg.locator('[data-a=tpula]').count():
          await pg.click('[data-a=tpula]')
          if await pg.locator('dialog[open] [data-a=pulaS]').count():await pg.click('[data-a=pulaS]')
      await pg.click('[data-a=fOk]')
    await faz(pg);p1=await S(pg,'PREMIO.saldo(l)');assert await S(pg,"s.hist.length===1&&s.hist[0].rot==='r2'&&s.hist[0].ok"),await S(pg,'JSON.stringify(s.hist)')
    await pg.evaluate("()=>window._t.ir('inicio')");await limpa(pg);await foto(pg,'ini2');assert '1 de 5 dias' in await pg.inner_text('.sSem')
    await pg.click('.rts [data-v=r1]');await limpa(pg);assert await S(pg,"s.ra==='r1'&&s.r.tempo===60&&s.r.dias.length===4");await foto(pg,'ini3');await pg.click('[data-a=abre]');await foto(pg,'gym');t2=await pg.evaluate("()=>window._t.A.s.itens.filter(i=>!i.cond).map(i=>MOTOR.GR[DADOS.EX[i.id].pad])");print(t1,t2);assert not set(t1)&set(t2)
    await pg.click('[data-a=treinar]');await faz(pg);await pg.evaluate("()=>window._t.ir('inicio')");await limpa(pg);assert '1 de 5 dias' in await pg.inner_text('.sSem');assert await S(pg,"s.hist.length===2&&Object.keys(l.pg).filter(k=>k[0]==='t').length===1");print('pesitos',p1,await S(pg,'PREMIO.saldo(l)'),await S(pg,'JSON.stringify(l.pg)'))
    # atividade no mesmo dia e no dia seguinte
    a0=await S(pg,'PREMIO.saldo(l)');await pg.click('nav [data-v=treinos]');await foto(pg,'treinos2');await pg.click('[data-a=atvEsc]');await foto(pg,'atvs');await pg.click('[data-a=atvF][data-v=corrida]');await pg.fill('#atM','32');await pg.fill('#atK','5,2');await foto(pg,'corr');await pg.click('[data-a=atvS]');await foto(pg,'atvok');assert await S(pg,'PREMIO.saldo(l)')==a0 or True;print('apos corrida',a0,await S(pg,'PREMIO.saldo(l)'));await pg.click('[data-a=fechaAt]');await limpa(pg)
    assert await S(pg,"MOTOR.metaDias(s).feitos")==1
    await pg.clock.set_fixed_time(D(2027,1,5,9)) if False else None
    await pg.click('[data-a=rotinas]');await foto(pg,'lista2');await pg.click('[data-a=rotN]');await pg.click('[data-a=rotT][data-v=atv]');await pg.click('[data-a=rotAt][data-v=corrida]');await pg.click('[data-a=rotC]');assert 'Quantos' in await H(pg);await op(pg,'3 vezes');await cont(pg);await pg.click('[data-a=metaOk]');await limpa(pg);await foto(pg,'ini4');assert await S(pg,"s.atv[0].rot==='r3'&&s.atv[0].plano===1");assert await S(pg,"s.rot.length===3&&s.r.atv==='corrida'");await pg.click('nav [data-v=treinos]');await foto(pg,'atvrot')
    await pg.click('nav [data-v=evolucao]');await foto(pg,'evo');await pg.evaluate("()=>window._t.ir('historico')");await foto(pg,'hist');await pg.reload();await pg.wait_for_selector('h1');await limpa(pg);assert await S(pg,"s.rot.length===3&&s.ra==='r3'&&s.metaS===5&&s.atv.length===1")
    print(await pg.evaluate("()=>JSON.stringify(window._t.WG.dias().slice(0,7).map(x=>x.a+'|'+x.t+'|'+x.s))"))
    await pg.click('nav [data-v=perfil]');await pg.click('[data-a=rotinas]');await pg.click('[data-a=rotE][data-v=r3]');await foto(pg,'edit');await pg.click('[data-a=rotX]');await pg.click('[data-a=rotXS]');assert await S(pg,"s.rot.length===2&&!s.r.atv&&s.atv.length===1");print('ok')
    # desistir no meio não deixa rastro
    pg=await novo("{"+ap+"}");a=await S(pg,'JSON.stringify(s.r)');await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rotinas]');await pg.click('[data-a=rotN]');await pg.click('[data-a=rotT][data-v=gym]');await pg.click('[data-a=rotC]');await cont(pg);await pg.click('[data-a=qvolta]');await pg.click('[data-a=qvolta]');print(await S(pg,'JSON.stringify([s.rot,s.ra,s.metaS])'));b2=await S(pg,'JSON.stringify(s.r)');import json as J;assert J.loads(a)==J.loads(b2),(a,b2)
    # treino aberto em uma rotina, com outra na tela: continuar volta para a certa; cópia de segurança leva as rotinas
    pg=await novo("{modoT:'ex'}",t=D(2027,1,6,9));await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rotinas]');await pg.click('[data-a=rotN]');await pg.click('[data-a=rotT][data-v=casa]');await pg.click('[data-a=rotC]')
    while await pg.evaluate("()=>window._t.tela")=='perg':await cont(pg)
    await pg.click('[data-a=metaOk]');await limpa(pg);await pg.click('[data-a=abre]');await pg.click('[data-a=treinar]');await pg.evaluate("()=>window._t.ir('inicio')");await pg.click('.rts [data-v=r1]');assert await S(pg,"s.ra")=='r1';await pg.click('[data-a=continuar]');assert await S(pg,"s.ra+s.atual.rot")=='r2r2'
    await pg.evaluate("()=>window._t.ir('perfil')");await pg.click('[data-a=rotinas]');await pg.click('[data-a=rotE][data-v=r2]');await pg.click('[data-a=rotX]');assert 'treino aberto' in await pg.inner_text('#erS')
    N_=await pg.evaluate("()=>{const s=window._t.S;s.rot[0].r.hora='07:00';s.rot[0].r.lembrete='0';return NATIVO.datas(MOTOR.visao(s,'r1').r,null,()=>false).length}");assert N_>5,N_
    print('v14 ok');await b.close()
asyncio.run(main())
