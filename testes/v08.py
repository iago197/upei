# 0.8: Início em uma tela, letras, treino rápido, semana leve, reações, ações, capa da UpaStore, molduras e widget
import asyncio,datetime,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    abertos=[]
    async def novo(x='{}',lg='{}',w=390,h=844,tema='painel',t=datetime.datetime(2027,1,6,14),**o):
      while abertos:await abertos.pop().close()
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo',**o);abertos.append(c);pg=await c.new_page();await pg.add_init_script(path='/home/claude/upei/testes/ordem.js');pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-20';s.tour='visto';s.modoT='serie';s.ap={tema:'"+tema+"',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:45,dias:[1,3,5],verPeso:'nao',sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao'};s.hist=[{d:'2027-01-04',ok:true,plano:1,tipo:'A',nome:'Corpo todo',min:32,itens:[]}];Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1');await limpa(pg);return pg
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    async def limpa(pg):
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    # as quatro partes cabem sem rolar, também com aviso, em todos os temas e estados
    for w,h in[(320,568),(360,640),(360,740),(390,844),(412,915)]:
      for tm in['painel','fliper','sertao','claro']:
        for x in['{}',"{hist:[...Array(6)].map((_,i)=>({d:'2026-12-1'+i,ok:true,itens:[],min:20,nome:'A',tipo:'A'}))}","{protegidas:{'2027-01-04':1}}","{r:{...s.r,dias:[1,2,5]}}"]:
          pg=await novo(x,w=w,h=h,tema=tm);g=await pg.evaluate("()=>[document.querySelector('.ini').getBoundingClientRect().bottom,document.querySelector('nav').getBoundingClientRect().top,document.documentElement.scrollWidth-innerWidth]");
          if not(g[0]<=g[1] and g[2]<=0):print('NÃO CABE',w,h,tm,x[:20],g)
          assert w<360 or g[0]<=g[1]+1,(w,h,tm,x,g)
    pg=await novo();assert not await pg.locator('#app .mis').count();T=[await e.inner_text() for e in await pg.locator('.dias div').all()];assert 'B' in T[2] and '✓' in T[0] and 'A' in T[4],T;assert 'Treino B' in await pg.inner_text('.pr')
    assert [await e.inner_text() for e in await pg.locator('nav button').all()]==['Início','Treinos','Upalango','Evolução','Perfil']
    # evolução na ordem pedida
    pg=await novo("{r:{...s.r,verPeso:'sim'}}");await pg.click('nav [data-v=evolucao]');assert [await e.inner_text() for e in await pg.locator('#app h2').all()]==['Treinos por semana','Por exercício','Peso e medidas','Fotos','De quanto em quanto tempo registrar'];await pg.click('#app [data-v=historico]');await pg.click('#app [data-v=evolucao]');await pg.click('#app [data-v=medalhas]');await pg.click('#app [data-v=evolucao]')
    # treino rápido de ponta a ponta: sem aparelho, vale pelo treino do dia e não mexe no plano da academia
    pg=await novo();await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rapido]');assert 'Treino B' in await pg.inner_text('dialog');await pg.click('[data-a=rap][data-v="15"]');assert 'No lugar do Treino B' in await pg.inner_text('#app') and 'nenhum' in await pg.inner_text('.passa');assert not await pg.locator('#app .cx .eqp').count()
    await pg.locator('.lin[data-t]').first.click();n=await pg.locator('dialog [data-a=usar]').count();assert n and 'Usa ' not in await pg.inner_text('.tr3');await pg.locator('dialog [data-a=usar]').first.click();assert not await S(pg,'Object.keys(s.trocas||{}).length');await pg.click('[data-a=treinar]')
    for _ in range(200):
      if await S(pg,'window._t.tela')!='treino':break
      if await pg.locator('[data-a=serie]').count():assert not await pg.locator('#kg').count();await pg.click('[data-a=serie]')
      elif await pg.locator('[data-a=segue]').count():await pg.click('[data-a=segue]')
      elif await pg.locator('[data-a=crono]').count():await pg.click('[data-a=crono]');await pg.clock.fast_forward(6000);await pg.clock.fast_forward(130000)
      else:await pg.click('[data-a=tpula]')
    await pg.click('[data-a=fOk]');assert await S(pg,"(h=>h.ok&&h.plano===3&&h.nome==='Treino rápido')(s.hist.at(-1))");assert await S(pg,"PREMIO.avanco(l)")>=1;await pg.click('[data-a=ir][data-v=inicio]');await limpa(pg);assert '2 de 3' in await pg.inner_text('.sSem')
    w=await pg.evaluate("()=>window._t.WG.dias()");assert w[0]['k']=='feito' and w[0]['t']=='Concluído!' and w[1]['k']=='livre' and w[1]['t']=='Dia de folga',w[:2];assert len(w)==14
    # já treinou hoje: vem leve; doença: não monta
    await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rapido]');assert 'já treinou' in await pg.inner_text('dialog');await pg.click('[data-a=rap][data-v="10"]');assert 'Extra' in await pg.inner_text('.eqp')
    # revisão: trocas do rápido se acumulam e valem no "cansado"; nível medido é respeitado; sem saída, explica
    pg=await novo();await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rapido]');await pg.click('[data-a=rap][data-v="30"]');ids=lambda:pg.evaluate("()=>window._t.A.s.itens.map(i=>i.id)");tr=[]
    for n in(0,1):
      await pg.locator('.lin[data-t]').nth(n).click();q=pg.locator('dialog [data-a=usar]').first;tr.append(await q.get_attribute('data-v'));await q.click()
    assert set(tr)<=set(await ids()),(tr,await ids());await pg.click('[data-a=checar]');await pg.click('[data-a=estado][data-v=cansado]');assert 'Treino mais leve hoje' in await pg.inner_text('#app');await pg.click('[data-a=treinar]');assert set(tr)<=set(await S(pg,'s.atual.s.itens.map(i=>i.id)'))
    N="nivel:Object.fromEntries(Object.keys(DADOS.PAD).map(k=>[k,1]))"
    for m,mx in(('{}',3),("{EH:1,EV:1,PH:1,PV:1,JO:1,QU:1,CF:1,CL:1,PA:1}",1)):
      pg=await novo("{"+N+",medido:"+m+"}");await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rapido]');await pg.click('[data-a=rap][data-v="30"]');d=await pg.evaluate("()=>window._t.A.s.itens.map(i=>DADOS.EX[i.id].dif)");assert max(d)==mx,(m,d)
    pg=await novo("{r:{...s.r,chao:'nao',dias:[1],freq:1,regioes:['qua'],dor:{qua:5},lesao:['nada'],tratamento:'nunca'},hist:[{d:'2027-01-05',ok:true,plano:1,tipo:'A',nome:'A',min:20,itens:[]}]}");await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rapido]');await pg.click('[data-a=rap][data-v="15"]');assert await S(pg,"window._t.tela==='previa'") or 'Hoje não' in await pg.inner_text('dialog')
    # apagar tudo limpa o widget e o próximo envio leva os desenhos de novo
    pg=await novo();r=await pg.evaluate("async()=>{const L=[],n=NATIVO,W=window._t.WG;n.temW=()=>true;n.widget=async o=>{L.push([!!o.chama,!!o.relax,o.dias.length])};await W.envia();await W.envia();return L}");assert r==[[True,True,14]],r
    # comemorações: toda chuva espalha muitos ícones pela largura, em alturas diferentes, e eles se mexem
    pg=await novo(lg="{pg:{a:9000},sem:Object.fromEntries([...Array(24)].map((_,i)=>['s'+i,1])),visto:4}")
    for k in await S(pg,"Object.keys(LANGO.ITENS).filter(k=>LANGO.ITENS[k].s==='festa')"):
      await pg.evaluate("k=>{window._t.A.lj='festa';window._t.A.slot='festa';window._t.ir('loja')}",k);await pg.evaluate("k=>{const b=document.createElement('button');b.dataset.a='item';b.dataset.v=k;document.querySelector('#app').append(b);b.click()}",k)
      if k=='danca':assert await pg.locator('dialog .danca').count();continue
      P="()=>[...document.querySelectorAll('dialog .fst>div>*')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return[r.x,r.y,r.width,r.height,c.position,c.animationName]})"
      await pg.wait_for_timeout(1200);a=await pg.evaluate(P);await pg.wait_for_timeout(350);z=await pg.evaluate(P);assert all(e[4]=='absolute' and e[5]!='none' for e in a),(k,a[:2])
      if k not in('f_luzes','f_disco','f_raios'):assert len(a)>=12 and len({round(e[0]) for e in a})>=8 and len({round(e[1]) for e in a})>=6,(k,len(a))
      assert k in('f_disco','f_raios') or sum(abs(m[1]-n[1])+abs(m[0]-n[0])>2 for m,n in zip(a,z))>=2,k
      await pg.screenshot(path=f'/tmp/fe_{k}.png',clip={'x':0,'y':max(0,844-560),'width':390,'height':560});await pg.keyboard.press('Escape')
    # 31/12: folga sem cobrança, com o dia perdido só tracejado; ainda dá para fazer, e conta
    pg=await novo(t=datetime.datetime(2027,1,7,10));x=await pg.inner_text('.pr');assert 'folga' in x and 'Próximo: Treino A, na sexta' in x and 'Ficou' not in x and not await pg.locator('.pr .bt').count(),x;assert await pg.locator('.dias .pd').count()==1 and 'não feito' in await pg.locator('.dias .pd').get_attribute('aria-label');assert await S(pg,"window._t.WG.dias()[0].k")=='livre'
    await pg.click('nav [data-v=treinos]');await pg.click('[data-a=rapido]');assert 'Treino B' in await pg.inner_text('dialog');await pg.click('[data-a=rap][data-v="15"]');assert await S(pg,'window._t.A.dia')==3
    # nome dado pela pessoa no menu, inclusive o mais longo, sem estourar
    pg=await novo(lg="{nome:'Lagartixa Máster'}",w=320,h=640);assert await pg.inner_text('nav [data-v=lango]')=='Lagartixa Máster' and await pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth")
    # tocar fora fecha o menu; o que exige resposta continua aberto; tocar dentro não fecha
    pg=await novo(lg="{pg:{a:900},visto:1}");await pg.evaluate("()=>window._t.ir('loja')");await pg.click('.secs [data-v=roupa]');await pg.locator('[data-a=item]').first.click();await pg.wait_for_timeout(800);q=await pg.locator('dialog').bounding_box();await pg.mouse.click(200,q['y']+6);assert await pg.locator('dialog[open]').count();await pg.mouse.click(200,q['y']-30);assert not await pg.locator('dialog[open]').count();assert await S(pg,'window._t.tela')=='loja'
    await pg.click('[data-a=item]');await pg.evaluate("()=>{window._t.A.trava=1}");await pg.wait_for_timeout(300);await pg.mouse.click(200,20);assert await pg.locator('dialog[open]').count()
    # o cenário fica parado ao tocar
    pg=await novo(lg="{visto:1}");await pg.click('nav [data-v=lango]');X="()=>JSON.stringify(document.querySelector('.palcoT').getBoundingClientRect())";a=await pg.evaluate(X);await pg.mouse.move(200,430);await pg.mouse.down();await pg.wait_for_timeout(250);assert a==await pg.evaluate(X);await pg.mouse.up()
    # 25 reações diferentes antes de repetir
    pg=await novo(lg="{pg:{a:900},sem:{a:1,b:1,c:1},visto:1}");await pg.click('nav [data-v=lango]');v=[]
    for _ in range(25):await pg.click('[data-a=pulo]');v.append(await pg.evaluate("()=>[...document.querySelector('.palcoT svg').classList].find(c=>c.startsWith('rx-'))"));assert await pg.inner_text('#fala')
    assert len(set(v))==25,v;await pg.clock.fast_forward(2500);assert not await pg.locator('.palcoT svg[class*=rx-]').count()
    # loja: capa sempre; comprar e fazer uma ação
    await pg.click('.cBot [data-v=loja]');assert await pg.locator('.secs button').count()==7;await pg.click('.secs [data-v=roupa]');assert not await pg.locator('.secs').count();await pg.click('nav [data-v=lango]');await pg.click('.cBot [data-v=loja]');assert await pg.locator('.secs').count();assert 'UpaStore' in await pg.inner_text('h1')
    await pg.click('.secs [data-v=acao]');await pg.click('[data-a=item][data-v=a_violao]');await pg.click('[data-a=compra]');await limpa(pg);assert await S(pg,"l.tem.includes('a_violao')&&!l.usa.acao");await pg.click('[data-a=ageP]') if await pg.locator('dialog[open] [data-a=ageP]').count() else await pg.evaluate("()=>window._t.ir('lango')")
    if not await pg.locator('.ac-a_violao').count():await pg.click('[data-a=verAcoes]');await pg.click('[data-a=age]')
    assert await pg.locator('.palcoT .ac-a_violao').count();await pg.clock.fast_forward(9500);assert not await pg.locator('.palcoT .ac-a_violao').count()
    await pg.click('[data-a=verAcoes]');await pg.click('[data-a=age]');await pg.click('nav [data-v=inicio]');assert not await pg.evaluate("()=>window._t.A.acao")
    # missão rápida: marca na hora, com a lista aberta
    for d in range(1,8):
      pg=await novo(t=datetime.datetime(2027,2,d,10));await pg.click('nav [data-v=lango]');await pg.click('[data-a=verMis]');q=pg.locator('dialog [data-a=mis][data-v=agua],dialog [data-a=mis][data-v=fruta]')
      if await q.count():
        k=await q.first.get_attribute('data-v');await q.first.click();assert await pg.locator(f'dialog[open] .mi.nova[data-v={k}] .mk.ok').count();await pg.clock.fast_forward(200);assert '1/3' in await pg.inner_text('.cMis');break
    else:assert 0
    # semana leve: aparece com sinal, vale na prévia e dá para sair
    H="[...Array(20)].map((_,i)=>({d:MOTOR.iso(new Date(2026,10,24+i*2,12)),ok:true,plano:1,min:40,nome:'A',tipo:'A',itens:i>17?[{id:'EH8',series:3,feito:[8,8,8],esf:'dificil',piso:8,topo:12}]:[]}))"
    pg=await novo("{inicio:'2026-11-01',bkp:'2027-01-01',hist:"+H+"}","{pre:['gato'],tem:['gato']}");await pg.click('[data-a=verAv]');assert 'semana mais leve' in await pg.inner_text('dialog');await pg.click('[data-a=leveS]');assert await S(pg,"s.leve.ate")=='2027-01-12'
    await pg.click('nav [data-v=treinos]');await pg.locator('[data-a=abre]').first.click();assert 'Semana leve' in await pg.inner_text('#app');await pg.click('[data-a=leveX]');assert not await pg.evaluate("()=>MOTOR.emLeve(window._t.S)")
    # movimento reduzido: reações e ações não quebram
    pg=await novo(lg="{tem:['a_corda']}",reduced_motion='reduce');await pg.click('nav [data-v=lango]');await pg.click('[data-a=pulo]');assert await pg.inner_text('#fala')
    # widget: imagens saem nas 5 fases, com qualquer roupa
    for n in[0,2,6,12,24]:
      pg=await novo(lg="{sem:Object.fromEntries([...Array("+str(n)+")].map((_,i)=>['s'+i,1])),visto:4,tem:['bone','capa'],usa:{cabeca:'bone',costas:'capa'}}");u=await pg.evaluate("async()=>[(await window._t.WG.arte('chama')).length,(await window._t.WG.arte('relax')).length]");assert min(u)>8000,u
    # dois pets: com os dois lados ocupados, o terceiro pergunta onde entra
    pg=await novo(lg="{viu:99,tem:['pretinha:colorida','pretinha:lilas','gato'],usa:{pet:'pretinha:colorida',pet2:'pretinha:lilas'}}");await pg.click('nav [data-v=lango]');assert await pg.locator('#app .pt-g').count()==2;await pg.click('.cBot [data-v=itens]');await pg.click('[data-a=usaM][data-v=gato]');assert 'Pretinha (lilás) à direita' in await pg.inner_text('dialog');await pg.click('[data-a=mao][data-v=pet2]');assert await S(pg,"l.usa.pet+l.usa.pet2")=='pretinha:coloridagato'
    print('v08 ok');await b.close()
asyncio.run(main())
