# 0.6: descanso que sobrevive a fechar o app, próximo exercício, botão fixo, foco no título, letra grande, plano explicado, backup mensal
import asyncio,datetime
from playwright.async_api import async_playwright
G="(k)=>{document.documentElement.className=k>=1.6?'g1 g2':k>=1.25?'g1':'';const L=[...document.querySelectorAll('body *')].filter(e=>!e.closest('svg')).map(e=>{e.style.fontSize='';return e}).map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);L.forEach(([e,f])=>e.style.fontSize=f*k+'px')}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def novo(x='{}',lg='{}',r='{}',w=390,h=844,tema='painel',t=datetime.datetime(2027,1,6,14)):
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo');pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-20';s.tour='visto';s.modoT='serie';s.ap={tema:'"+tema+"',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'gluteos',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:45,dias:[1,3,5],verPeso:'nao',sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao',..."+r+"};for(const k in DADOS.PAD)s.nivel[k]=3;Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1')
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
      return pg
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    f=lambda pg,t,**k:pg.screenshot(path=f'/tmp/x_{t}.png',**k)
    pg=await novo(r="{regioes:['joe'],dor:{joe:2},lesao:['nada'],tratamento:'sim'}");await pg.click('nav [data-v=treinos]');assert await pg.evaluate("()=>document.activeElement.tagName+document.activeElement.textContent")=='H1Treinos'
    await pg.locator('summary',has_text='Seu plano').click();await f(pg,'plano',full_page=True);t=await pg.inner_text('.pl');assert 'Protegendo o joelho' in t and 'Foco em glúteos' in t
    pg=await novo();await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await f(pg,'previa');b1=await pg.locator('.rod .bt').bounding_box();assert b1['y']+b1['height']<=844
    await pg.click('[data-a=treinar]')
    while await S(pg,"window._t.fila(s.atual.s)[s.atual.i].k")!='ex':await pg.click('[data-a=tpula]')
    await f(pg,'serie');await pg.fill('#kg','40');await pg.click('[data-a=serie]');await f(pg,'descanso');t=await pg.inner_text('.px');assert 'Série 2 de' in t and '40 kg' in t,t
    a=await pg.inner_text('#rel');await pg.clock.fast_forward(20000);await pg.reload();await pg.wait_for_selector('[data-a=continuar]');await pg.click('[data-a=continuar]');await pg.wait_for_timeout(250);z=await pg.inner_text('#rel');print('descanso',a,z)
    s=lambda x:sum(int(v)*60**i for i,v in enumerate(reversed(x.split(':'))));assert 18<=s(a)-s(z)<=23
    await pg.click('[data-a=pausa]');await pg.clock.fast_forward(60000);await pg.reload();await pg.click('[data-a=continuar]');await pg.wait_for_timeout(250);y=await pg.inner_text('#rel');assert abs(s(z)-s(y))<=2,(z,y);assert await pg.inner_text('[data-a=pausa]')=='Retomar'
    await pg.click('[data-a=pausa]');await pg.click('[data-a=mais15]');i=await S(pg,'s.atual.i');await pg.reload();await pg.clock.fast_forward(600000);await pg.click('[data-a=continuar]');await pg.wait_for_timeout(300);assert await S(pg,'s.atual.i')==i+1
    # treino mais curto que o pedido explica o motivo
    pg=await novo(r="{tempo:90,foco:'',forca:'nunca',ativo:'parado',equip:['nada']}");await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();assert 'em vez de 90' in await pg.inner_text('.av');await f(pg,'curto')
    # backup mensal
    H="[...Array(5)].map((_,i)=>({d:'2027-01-0'+(i+1),ok:true,itens:[],min:20,nome:'A',tipo:'A'}))"
    pg=await novo("{inicio:'2026-11-01',hist:"+H+"}");await pg.click('[data-a=verAv]');assert 'Guarde uma cópia' in await pg.inner_text('dialog');await f(pg,'backup');await pg.click('[data-a=bkpN]');assert not await pg.evaluate("()=>document.querySelector('dialog').open");await pg.click('[data-a=verAv]');assert 'Guarde uma cópia' not in await pg.inner_text('dialog')
    # avisos por data: pula o dia já treinado e a semana protegida
    n=await pg.evaluate("()=>NATIVO.datas({lembrete:'15',hora:'14:00',dias:[1,3,5]},null,d=>d==='2027-01-06'||d>='2027-01-11'&&d<='2027-01-17',new Date('2027-01-06T08:00')).map(x=>MOTOR.iso(x.schedule.at)+x.schedule.at.getHours()+x.schedule.at.getMinutes())");print(n);assert n[0]=='2027-01-081345' and '2027-01-13' not in ' '.join(n) and n[1:]==['2027-01-181345','2027-01-251345','2027-02-011345']
    # letra grande: nada estoura a largura
    for k,w in[(1.3,390),(2,390),(2,360)]:
      pg=await novo("{}",lg="{pg:{a:300}}",w=w)
      for t in['inicio','treinos','lango','biblioteca','perfil','evolucao','medalhas','historico']:
        await pg.evaluate("v=>window._t.ir(v)",t);await pg.evaluate(G,k);m=await pg.evaluate("()=>document.documentElement.scrollWidth");
        if m>w:print('ESTOURA',k,w,t,m)
        if k==2 and w==390:await f(pg,'g_'+t)
      await pg.evaluate("()=>window._t.ir('treinos')");await pg.locator('[data-a=abre]').first.click();await pg.evaluate(G,k);await pg.click('[data-a=treinar]');await pg.evaluate(G,k);await f(pg,'g_aq')
      while await S(pg,"window._t.fila(s.atual.s)[s.atual.i].k")!='ex':await pg.click('[data-a=tpula]')
      await pg.evaluate(G,k);m=await pg.evaluate("()=>document.documentElement.scrollWidth");
      if m>w:print('ESTOURA',k,w,'serie',m)
      await f(pg,'g_serie');await pg.click('[data-a=serie]')
      if await pg.locator('dialog[open] [data-a=kgN]').count():await pg.click('[data-a=kgN]')
      await pg.evaluate(G,k);m=await pg.evaluate("()=>document.documentElement.scrollWidth");
      if m>w:print('ESTOURA',k,w,'descanso',m)
      await f(pg,'g_desc')
    # revisão: semana que já bastava na 0.5 é paga ao abrir; erro visível; refazer a série dá descanso inteiro
    pg=await novo("{hist:[4,5].map(d=>({d:'2027-01-0'+d,ok:true,plano:d===4?1:3,itens:[],min:20,nome:'A',tipo:'A'}))}");assert await S(pg,"l.pg['s2027-01-04']")==25;assert 'já vale' in await pg.inner_text('#app');assert await S(pg,"!l.barato")
    pg=await novo(w=320,h=568);await pg.evaluate("()=>window._t.ir('perfil')");await pg.locator('summary').first.click();await pg.locator('[data-a=editar][data-v=obj]').evaluate("e=>e.click()");await pg.locator('#app button.op[aria-pressed=true]').first.click();await pg.click('[data-a=qok]');b1=await pg.locator('#erro').bounding_box();assert (await pg.inner_text('#erro')) and b1['y']+b1['height']<=568,b1
    pg=await novo(w=320,h=568);await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();await pg.click('[data-a=treinar]')
    while await S(pg,"window._t.fila(s.atual.s)[s.atual.i].k")!='ex':await pg.click('[data-a=tpula]')
    await f(pg,'peq');k=await pg.locator('#kg').bounding_box();r=await pg.locator('.rod').bounding_box();print('carga',k['y']+k['height'],'barra',r['y']);await pg.fill('#kg','900');await pg.click('[data-a=serie]');b1=await pg.locator('#erK').bounding_box();assert b1['y']+b1['height']<=568
    await pg.fill('#kg','40');await pg.click('[data-a=serie]');await pg.clock.fast_forward(20000);await pg.click('[data-a=segue]');await pg.click('[data-a=tvolta]');await pg.click('[data-a=serie]');await pg.wait_for_timeout(250);assert s(await pg.inner_text('#rel'))>=58
    await pg.click('[data-a=mal]');await pg.clock.fast_forward(30000);await pg.locator('dialog [data-a=fechar]').click();await pg.wait_for_timeout(250);x=s(await pg.inner_text('#rel'));await pg.reload();await pg.click('[data-a=continuar]');await pg.wait_for_timeout(250);assert abs(s(await pg.inner_text('#rel'))-x)<=2
    print('v06 ok');await b.close()
asyncio.run(main())
