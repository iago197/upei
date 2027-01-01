import asyncio,sys,json,os
from playwright.async_api import async_playwright
O='/tmp/telas';os.makedirs(O,exist_ok=True);U='file:///home/claude/upei/www/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    async def nova(**k):
      c=await b.new_context(viewport={'width':390,'height':844},locale='pt-BR',timezone_id='America/Sao_Paulo',**k);pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.erros=[]
      pg.on('pageerror',lambda e:pg.erros.append(str(e)));pg.on('console',lambda m:m.type=='error' and pg.erros.append(m.text));await pg.clock.install();await pg.goto(U);await pg.wait_for_selector('h1');return pg
    n=[0]
    async def foto(pg,t): n[0]+=1;await pg.evaluate("()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>0)))");await pg.screenshot(path=f'{O}/{n[0]:02d}_{t}.png')
    T=lambda pg,t:pg.get_by_text(t,exact=True).first.click()
    async def jeito(pg):
      if await pg.locator('dialog[open] [data-a=modo]').count():await foto(pg,'jeito');await pg.click('dialog [data-a=modo][data-v=serie]')
    async def responde(pg,r,fotos=False):
      vistas=[]
      for _ in range(45):
        q=await pg.evaluate("()=>window._t.tela")
        if q!='perg':break
        h=await pg.inner_text('h1');vistas.append(h)
        for k,v in r.items():
          if k in h:break
        else: raise Exception('sem resposta: '+h)
        if fotos and any(x in h for x in['busca','Quantos treinos','vai treinar']):await foto(pg,'perg')
        if v is None:await pg.click('[data-a=qok]')
        elif isinstance(v,list):
          for x in v:await pg.locator('#app button',has_text=x).first.click()
          if fotos and 'busca' in h:await foto(pg,'gordura')
          await pg.click('[data-a=qok]')
        elif isinstance(v,tuple):
          if v[0]=='dor':await pg.evaluate("v=>document.querySelectorAll('[data-dor]').forEach(i=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))})",v[1])
          else:await pg.fill('#in',v[1])
          await pg.click('[data-a=qok]')
          if await pg.locator('#aviso .av').count() and h==await pg.inner_text('h1'):await pg.click('[data-a=qok]')
        else:await pg.locator('#app button.op',has_text=v).first.click()
        if await pg.locator('[data-a=qok]').count() and h==await pg.inner_text('h1'):await pg.click('[data-a=qok]')
      return vistas
    base={'aquecimento e alongamento':'Quero os dois','chamado':('t','Iago'),'faixa':'30 a 44','gênero':'Masculino','grávida':'Não','busca':['Perder peso','Reduzir gordura','Ganhar massa'],'mais importante':'Ganhar massa','região merece':'Abdômen','Quantos treinos':'3 vezes','Quanto tempo':'20 min','vai treinar':['Equipamentos caseiros'],'melhor horário':('t','14:00'),'lembrete':'15 min','peso faz bem':'Sim','altura':('t','178'),'peso atual':('t','85,5'),'meta':('t','70'),'emagreceu':'Não','situações':['Nenhuma'],'condições':['Nenhuma'],'cirurgia':'Não','dor ou tem':['Nenhuma'],'dói ao':('dor',5),'sinais?':['Nenhum'],'tratou':'Sim','liberou':'Sim','deitar':'Sim','saltar':'Não','3 meses':'1 a 2 vezes','treino de força':'De 6 meses'}
    # 1. fluxo completo
    pg=await nova();await foto(pg,'boas');await pg.click('[data-a=comecar]');v=await responde(pg,base,True);assert not any('grávida' in x for x in v),'homem viu gestante';print('perguntas',len(v))
    await foto(pg,'visual');await pg.click('[data-a=tema][data-v=sertao]');await foto(pg,'visual_sertao');await pg.click('[data-a=tema][data-v=painel]');await pg.click('[data-a=boneco][data-v=lango]');await pg.click('[data-a=visualOk]');await pg.click('[data-a=batiza]');await foto(pg,'nivel');await pg.click('[data-a=teste]');await foto(pg,'teste')
    for i in range(12):
      if await pg.evaluate("()=>window._t.tela")!='teste':break
      await pg.click('[data-a=tsim]' if i%3<2 else '[data-a=tnao]')
    print('nivel',await pg.evaluate("()=>window._t.S.nivel"));assert 'conhecer' in await pg.inner_text('dialog');await foto(pg,'oferta');await pg.click('[data-a=tourNao]');await foto(pg,'inicio');await pg.click('nav [data-v=treinos]');await foto(pg,'treinos')
    await pg.locator('[data-a=abre]').first.click();await foto(pg,'previa');await pg.locator('.lin[data-t]').first.click();await foto(pg,'detalhe');await pg.locator('dialog [data-a=fechar]').click()
    await pg.click('[data-a=checar]');await foto(pg,'checar');await pg.click('dialog [data-a=fechar]');await pg.click('[data-a=treinar]');await jeito(pg);await foto(pg,'aquec')
    async def treina(pg,fotos=False,parar=None):
      vis=set()
      for k in range(200):
        t=await pg.evaluate("()=>window._t.tela")
        if t=='fim':
          if parar=='fim':return False
          if fotos:await foto(pg,'fim')
          await pg.click('[data-a=fOk]');continue
        if t!='treino':return True
        d=await pg.evaluate("()=>{const a=window._t.S.atual;return window._t.fila(a.s)[a.i]}")
        if parar and d['k']==parar:return False
        if fotos and d['k'] not in vis and (d['k']!='desc'):vis.add(d['k']);await foto(pg,'treino_'+d['k'])
        if d['k'] in('aq','fi'):await pg.click('[data-a=tpula]')
        elif d['k']=='ex':
          if await pg.locator('[data-a=serie]').count():await pg.click('[data-a=mais]');await pg.click('[data-a=serie]');await pg.click('dialog[open] [data-a=kgN]') if await pg.locator('dialog[open] [data-a=kgN]').count() else None
          else:
            await pg.click('[data-a=crono]');await pg.clock.fast_forward(6000);await pg.clock.fast_forward(130000)
            assert (await pg.evaluate("()=>window._t.S.atual&&window._t.S.atual.i"))!=None
        else:
          if fotos and 'f' not in vis:vis.add('f');await foto(pg,'descanso')
          await pg.click('[data-a=segue]')
      raise Exception('treino não termina')
    i0=await pg.evaluate("()=>window._t.S.atual.i");await pg.clock.fast_forward(90000);assert i0==await pg.evaluate("()=>window._t.S.atual.i"),'começou sozinho'
    await pg.click('[data-a=inicia]');await foto(pg,'aquec_rodando');await pg.clock.fast_forward(5000);await pg.clock.fast_forward(90000);assert await pg.evaluate("()=>window._t.S.atual.i")==i0+1;assert await pg.locator('[data-a=inicia]').count()==1
    await treina(pg,parar='ex');i=await pg.evaluate("()=>window._t.S.atual.i");await pg.reload();await pg.wait_for_selector('[data-a=continuar]');await pg.click('[data-a=continuar]');assert i==await pg.evaluate("()=>window._t.S.atual.i");print('retomou ok')
    await treina(pg,True);await foto(pg,'resumo');print('hist',await pg.evaluate("()=>JSON.stringify(window._t.S.hist).slice(0,300)"))
    await pg.click('[data-a=ir]');await foto(pg,'inicio_depois')
    for t in['biblioteca','historico','perfil']:await pg.evaluate("v=>window._t.ir(v)",t);await foto(pg,t)
    ov=await pg.evaluate("()=>document.documentElement.scrollWidth>innerWidth");assert not ov
    r=await pg.evaluate("async()=>{const t=await NATIVO.fechar(window._t.S,'segredo1');const a=await NATIVO.abrir(t,'segredo1');let e='';try{await NATIVO.abrir(t,'errada1')}catch(x){e=x.message}return [a.r.nome,e,t.includes('Iago')]}");assert r==['Iago','senha',False],r;print('backup ok',pg.erros);assert not pg.erros
    # 2. dor durante o treino
    async def pronto(r2={},**k):
      pg=await nova(**k);await pg.click('[data-a=comecar]');v=await responde(pg,{**base,**r2});return pg,v
    todos={'Quantos treinos':'6 vezes','Quanto tempo':'30 min'}
    async def abre(pg):
      await pg.click('[data-a=visualOk]');await pg.click('[data-a=batiza]');await pg.click('[data-a=pular]');await pg.click('[data-a=tourNao]');await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]');await jeito(pg);await treina(pg,parar='fim')
    pg,_=await pronto(todos);await abre(pg);await T(pg,'Média');await pg.click('[data-a=fOk]');assert 'qual exercício' in await pg.inner_text('#erro');await pg.locator('[data-a=fQual]').first.click();await pg.click('[data-a=fOk]');assert 'onde' in await pg.inner_text('#erro');await pg.locator('[data-a=fReg]').first.click();await foto(pg,'fim_dor');rg=await pg.locator('[data-a=fReg][aria-pressed=true]').get_attribute('data-v');await pg.click('[data-a=fOk]');await foto(pg,'resumo_dor')
    print('dor',rg,await pg.evaluate("()=>[MOTOR.triagem(window._t.S.r).estado,window._t.S.hist[0].itens.filter(i=>i.dor==5).length,window._t.tela]"),pg.erros)
    pg,_=await pronto(todos);await abre(pg);await T(pg,'Forte');await T(pg,'Não sei dizer');await pg.locator('[data-a=fReg]').first.click();await pg.click('[data-a=fOk]');print('forte',await pg.evaluate("()=>[MOTOR.triagem(window._t.S.r).estado,window._t.S.atual,window._t.S.hist[0].ok]"));await foto(pg,'bloqueio')
    await pg.click('[data-a=avaliado]');await pg.click('[data-a=avaliadoS]');print('liberado',await pg.evaluate("()=>MOTOR.triagem(window._t.S.r).estado"),pg.erros)
    pg,_=await pronto(todos);await pg.click('[data-a=visualOk]');await pg.click('[data-a=batiza]');await pg.click('[data-a=pular]');await pg.click('[data-a=tourNao]');await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]');await jeito(pg);await pg.click('[data-a=mal]');await foto(pg,'mal');await pg.click('[data-a=mal1]');await foto(pg,'192');print('mal1',await pg.evaluate("()=>MOTOR.triagem(window._t.S.r).estado"),pg.erros)
    # 3. perfis
    pg,v=await pronto({'gênero':'Feminino'});assert any('grávida' in x for x in v);print('mulher ok',pg.erros)
    pg,v=await pronto({'gênero':'Feminino','grávida':'Sim'});await foto(pg,'gestante');print('gestante',len(v),await pg.evaluate("()=>window._t.tela"),await pg.locator('[data-a=abre]').count())
    pg,v=await pronto({'faixa':'Menos de 18'});await foto(pg,'menor');print('menor',len(v),await pg.locator('[data-a=abre]').count())
    pg,v=await pronto({'dor ou tem':['Joelho']});await pg.click('[data-a=visualOk]');await pg.click('[data-a=batiza]');await pg.click('[data-a=pular]');await pg.click('[data-a=tourNao]');await foto(pg,'joelho');print('joelho',len(v),pg.erros)
    pg,v=await pronto({},color_scheme='dark');await pg.click('[data-a=tema][data-v=fliper]');await foto(pg,'visual_fliper');await pg.click('[data-a=visualOk]');await pg.click('[data-a=batiza]');await pg.click('[data-a=pular]');await pg.click('[data-a=tourNao]');await foto(pg,'escuro');await pg.click('nav [data-v=treinos]');await pg.click('#app [data-v=biblioteca]');await pg.locator('.lin').nth(2).click();await foto(pg,'escuro_det');await pg.locator('dialog [data-a=fechar]').click()
    # 4. editar saúde e retorno
    await pg.click('nav [data-v=perfil]');await pg.click('[data-a=saude]');await responde(pg,{**base,'situações':['Nenhuma']});print('saude',await pg.evaluate("()=>window._t.tela"),pg.erros)
    await pg.evaluate("()=>{const s=window._t.S;s.hist=[{d:'2026-11-01',ok:1,itens:[],min:10,nome:'A',tipo:'A'}];window._t.S=s;window._t.ir('inicio')}");print('volta',await pg.inner_text('h1'))
    await b.close()
asyncio.run(main())
