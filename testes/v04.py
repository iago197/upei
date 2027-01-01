# 0.4: listas de equipamento, carga, três trocas, fim do treino, registros, fotos, gráficos e medalhas
import asyncio,datetime,base64,io
from PIL import Image
from playwright.async_api import async_playwright
im=io.BytesIO();Image.new('RGB',(2400,3200),'#7aa').save(im,'JPEG');open('/tmp/foto.jpg','wb').write(im.getvalue())
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def novo(tema='painel',cor='vermelho',r='{}',x='{}',w=390,t=datetime.datetime(2027,1,4,14)):
      c=await b.new_context(viewport={'width':w,'height':844},timezone_id='America/Sao_Paulo');pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{const s=window._t.S;s.tour='visto';s.modoT='serie';s.inicio=s.triagemEm='2026-12-01';s.ap={tema:'"+tema+"',cor:'"+cor+"',boneco:'neutro'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:45,dias:[1,3,5],verPeso:'sim',altura:178,peso:85,sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao',..."+r+"};for(const k in DADOS.PAD)s.nivel[k]=3;Object.assign(s,"+x+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('nav')
      if await pg.locator('[data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
      return pg
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}");n=[0]
    async def f(pg,t):n[0]+=1;await pg.wait_for_timeout(60);await pg.screenshot(path=f'/tmp/v_{n[0]:02d}{t}.png')
    pg=await novo();await pg.click('nav [data-v=treinos]');await f(pg,'treinos');await pg.click('.eqb');await f(pg,'equip');await pg.click('[data-a=preset][data-v=semi]');assert await S(pg,"s.r.equip.includes('leg')&&!s.r.equip.includes('rack')")
    await pg.click('.eqg summary >> nth=1');await pg.click('[data-a=varios][data-v=rack]');assert await S(pg,"s.r.equip.includes('rack')");assert await pg.locator('.eqg[open]').count()==1;await f(pg,'equip2');await pg.click('[data-a=preset][data-v=completa]');await pg.click('[data-a=qok]');assert await pg.inner_text('h1')=='Treinos'
    # trocas na prévia
    await pg.locator('[data-a=abre]').first.click();await f(pg,'previa');await pg.locator('.lin[data-t]').nth(1).click();await f(pg,'troca');assert await pg.locator('.tr3 button').count()==3;assert 'Sem equipamento' in await pg.inner_text('.tr3');v=await pg.locator('.tr3 button').first.get_attribute('data-v');await pg.locator('.tr3 button').first.click();assert await pg.locator(f'.lin[data-v={v}][data-t]').count()==1
    # treino com carga
    await pg.click('[data-a=treinar]')
    async def anda(foto=0,kg=None,ate='fim'):
      for k in range(200):
        t=await S(pg,'window._t.tela')
        if t==ate or t!='treino':return
        d=await S(pg,'window._t.fila(s.atual.s)[s.atual.i]')
        if d['k'] in('aq','fi'):await pg.click('[data-a=tpula]')
        elif d['k']=='desc':
          if foto and d['x']==1 and d['n']==0:await f(pg,'descanso')
          await pg.click('[data-a=segue]')
        elif await pg.locator('[data-a=crono]').count():await pg.click('[data-a=crono]');await pg.clock.fast_forward(6000);await pg.clock.fast_forward(130000)
        else:
          if kg and await pg.locator('#kg').count():await pg.fill('#kg',kg)
          if foto and d['n']==0 and d['x']==1:
            await f(pg,'carga');await pg.click('[data-a=kgm][data-v="1"]');assert await pg.input_value('#kg')=='25';await pg.click('[data-a=kgm][data-v="-1"]');await pg.click('[data-a=trocar]');await f(pg,'troca_treino');assert await pg.locator('.tr3 button').count()==3;await pg.locator('dialog [data-a=fechar]').click()
          for _ in range(20):
            if int(await pg.inner_text('#rep'))>=d.get('z',99):break
            z=await S(pg,'s.atual.s.itens['+str(d['n'])+'].topo')
            if int(await pg.inner_text('#rep'))>=z:break
            await pg.click('[data-a=mais]')
          await pg.click('[data-a=serie]');await pg.click('dialog[open] [data-a=kgN]') if await pg.locator('dialog[open] [data-a=kgN]').count() else None
    await anda(1,'22,5');await f(pg,'fim');await pg.get_by_text('Difícil demais').click();await f(pg,'fim2');await pg.get_by_text('Na medida').click();await pg.click('[data-a=fOk]');await f(pg,'resumo');assert await S(pg,'s.hist[0].itens.some(i=>i.kg===22.5)');assert await pg.locator('.mdn').count()
    # troca de verdade no meio do treino, fechar na tela final e voltar horas depois
    p2=pg;pg=await novo();await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]')
    while await pg.locator('[data-a=trocar]').count()==0:await pg.click('[data-a=tpula]')
    await pg.fill('#kg','700');await pg.click('[data-a=serie]');assert '600' in await pg.inner_text('#erK')
    await pg.click('[data-a=trocar]');v=await pg.locator('.tr3 button').last.get_attribute('data-v');await pg.locator('.tr3 button').last.click();assert await S(pg,'s.atual.s.itens[0].id')==v;assert await pg.locator('dialog[open]').count()==0
    await anda();await pg.reload();await pg.wait_for_selector('[data-a=continuar]');await pg.clock.fast_forward(13*3600000);await pg.evaluate("()=>window._t.ir('inicio')");assert await S(pg,'s.hist[0].ok===true&&Object.keys(s.carga).length>2')
    pg=p2
    # segundo treino igual sugere mais carga
    await pg.evaluate("()=>{const s=window._t.S;s.hist[0].d='2027-01-01';window._t.S=s;window._t.ir('treinos')}");await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]');assert await S(pg,'s.atual.kg.some(k=>k===22.5)');await anda();await pg.click('[data-a=fOk]');assert await pg.get_by_text('Hora de subir a carga').count();await f(pg,'subir');await pg.locator('[data-a=sug]').first.click();assert await S(pg,'Object.values(s.carga).some(c=>c.kg===24.5)&&s.subiu===1')
    if await pg.locator('[data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    # equipamento fora da lista
    pg=await novo(r="{equip:['nada']}");await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await pg.locator('.lin[data-t]').first.click();await f(pg,'troca_nada');nv=await pg.locator('.tr3 button',has_text='Fora da sua lista').first.get_attribute('data-v');await pg.locator('.tr3 button',has_text='Fora da sua lista').first.click();await f(pg,'temisso');await pg.click('[data-a=usarS]');assert await S(pg,"s.r.equip.length>=1&&!s.r.equip.includes('nada')");assert await pg.locator(f'.lin[data-t][data-v={nv}]').count()==1;assert await pg.locator('.eqp').count()>1
    # evolução
    C="{corpo:[['2026-12-03',87.2,96],['2026-12-10',86.8,95],['2026-12-17',86.9,95],['2026-12-26',86.1,94]].map(x=>({d:x[0],peso:x[1],cintura:x[2]})),hist:[...Array(14)].map((_,i)=>({d:MOTOR.iso(new Date(2026,11,2+i*2,12)),ok:true,plano:1+i%3*2,tipo:'A',nome:'Corpo todo A',min:42,itens:[{id:'EH8',series:3,piso:8,topo:12,alvo:10,feito:[10,10,9+i%3],kg:16+Math.floor(i/3)*2,esf:'bem',dor:0,leve:0},{id:'JO3',series:3,piso:8,topo:15,alvo:10,feito:[10,12,12],esf:'bem',dor:0,leve:0}]}))}"
    pg=await novo(x=C);await f(pg,'inicio');await pg.click('nav [data-v=evolucao]');await f(pg,'evol');await pg.click('[data-a=registro]');await pg.fill('[data-m=peso]','400');await pg.click('[data-a=registroS]');assert 'entre 30 e 300' in await pg.inner_text('#erS');await pg.fill('[data-m=peso]','85,4');await f(pg,'registro');await pg.click('[data-a=registroS]');assert await S(pg,'s.corpo.length===5&&s.r.peso===85.4')
    if await pg.locator('[data-a=fecharFesta]').count():await f(pg,'festa');await pg.click('[data-a=fecharFesta]')
    await pg.click('[data-a=registros]');await pg.locator('[data-a=regEd]').first.click();await pg.fill('#rd','2027-01-02');await pg.click('[data-a=registroS]');assert await S(pg,"s.corpo.length===5&&s.corpo[4].d==='2027-01-02'&&s.corpo[4].peso===85.4")
    if await pg.locator('[data-a=fecharFesta]').count():await f(pg,'festa');await pg.click('[data-a=fecharFesta]')
    for a in['frente','frente','lado']:
      await pg.click('[data-a=novaFoto]');await pg.click(f'[data-a=nang][data-v={a}]');await pg.set_input_files('#gal','/tmp/foto.jpg');await pg.wait_for_selector('dialog[open]',state='detached') if 0 else await pg.wait_for_timeout(700)
      if await pg.locator('[data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    assert await S(pg,'s.fotos.length')==3;w=await pg.evaluate("async()=>{const i=new Image();i.src=await NATIVO.fotoLe(window._t.S.fotos[0].f);await i.decode();return [i.width,i.height]}");assert w==[960,1280],w
    await pg.evaluate("()=>document.querySelector('.fts').scrollIntoView({block:'center'})");await f(pg,'fotos');await pg.click('[data-a=compara]');await f(pg,'compara');await pg.click('dialog [data-a=fechar]');await pg.locator('[data-a=foto]').first.click();await pg.click('[data-a=fotoX]');assert 'Não dá para desfazer' in await pg.inner_text('dialog');assert await S(pg,'s.fotos.length')==3;await pg.click('[data-a=fotoXS]');await pg.wait_for_timeout(400);assert await S(pg,'s.fotos.length')==2
    await pg.click('[data-a=freqReg][data-v="7"]');await pg.evaluate("()=>document.querySelector('.gb').closest('.cx').scrollIntoView({block:'start'})");await f(pg,'evol2');await pg.evaluate("()=>window._t.ir('medalhas')");await f(pg,'medalhas');await pg.click('[data-a=verMd][data-v=treinos]');await f(pg,'medalha');await pg.click('dialog [data-a=fechar]')
    await pg.clock.fast_forward(8*86400000);await pg.evaluate("()=>window._t.ir('inicio')");await pg.click('[data-a=verAv]');assert 'Hora de registrar' in await pg.inner_text('dialog');await pg.click('[data-a=adiaReg]');await pg.click('[data-a=verAv]');assert 'Hora de registrar' not in await pg.inner_text('dialog');await pg.keyboard.press('Escape')
    g=await pg.evaluate("async()=>{const a=JSON.stringify(window._t.S.lango.pg);const n=MEDALHAS.confere(window._t.S).length;return n}");assert g==0
    # sem peso
    pg=await novo(r="{verPeso:'nao'}",x=C);await pg.click('nav [data-v=evolucao]');assert not await pg.get_by_text('Peso e medidas').count();await pg.evaluate("()=>window._t.ir('medalhas')");assert not await pg.locator('[data-v=registros]').count()
    for w,te in((320,'sertao'),(390,'fliper')):
      pg=await novo(te,x=C,w=w)
      for t in['inicio','evolucao','medalhas','treinos']:
        await pg.evaluate("t=>window._t.ir(t)",t);assert await pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"),(w,t);await f(pg,te+t)
    print('0.4 ok');await b.close()
asyncio.run(main())
