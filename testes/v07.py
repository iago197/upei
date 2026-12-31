# 0.7: página do Upalango em tela cheia, distintivo e escolha da fase, itens do cenário, Meus itens e missões do dia
import asyncio,datetime
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def novo(x='{}',lg='{}',w=390,h=844,tema='painel',t=datetime.datetime(2027,1,6,14)):
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo');pg=await c.new_page();pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-20';s.tour='visto';s.ap={tema:'"+tema+"',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:30,dias:[1,3,5],verPeso:'nao',sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao'};for(const k in DADOS.PAD)s.nivel[k]=3;Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1');await limpa(pg);return pg
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    f=lambda pg,t,**k:pg.screenshot(path=f'/tmp/k_{t}.png',**k)
    async def limpa(pg):
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    LG="{pg:{a:900},sem:{a:1,b:1,c:1,d:1,e:1,f:1},visto:2,tem:['churrasco','ipe','som','isopor','balao','campinho','camisa10','bola','caramelo','bola:azul'],pre:['caramelo'],usa:{ob1:'churrasco',ob2:'ipe',ob4:'som',ob3:'isopor',ceu:'balao',fundo:'campinho',corpo:'camisa10',esq:'bola',pet:'caramelo'}}"
    pg=await novo();await f(pg,'inicio',full_page=True);await pg.click('nav [data-v=lango]');await f(pg,'vazio');assert not await pg.evaluate("()=>document.documentElement.scrollHeight>innerHeight+1");await pg.click('[data-a=pulo]',position={'x':200,'y':400});await pg.wait_for_timeout(300);await f(pg,'fala')
    pg=await novo(lg=LG);await pg.click('nav [data-v=lango]');await f(pg,'cheia')
    # fase escolhida: o visual muda, o nível não
    await pg.click('[data-a=nivel]');await f(pg,'nivel');assert await pg.locator('[data-a=ver][disabled]').count()==2;await pg.click('[data-a=ver][data-v="0"]');assert await S(pg,'l.ver===0&&PREMIO.vista(l)===0&&PREMIO.fase(l)===2');await f(pg,'filhote');assert 'Atleta' in await pg.inner_text('.dist');await pg.click('nav [data-v=inicio]');assert 'Nível 3' in await pg.inner_text('.lgc');await pg.reload();await pg.wait_for_selector('nav');await limpa(pg);assert await S(pg,'l.ver')==0
    await pg.click('nav [data-v=lango]');await pg.click('[data-a=nivel]');await pg.click('[data-a=ver][data-v="2"]');assert await S(pg,'l.ver===null')
    # meus itens
    await pg.click('.cBot [data-v=itens]');await f(pg,'itens');await pg.click('[data-a=usaM][data-v=camisa10]');assert not await S(pg,'l.usa.corpo');await pg.click('[data-a=usaM][data-v=camisa10]');await pg.click('[data-a=usaM][data-v=som]');await f(pg,'posicao');await pg.click('[data-a=mao][data-v=ob1]');assert await S(pg,"l.usa.ob1==='som'&&!l.usa.ob4&&!Object.values(l.usa).includes('churrasco')")
    await pg.click('[data-a=meuG][data-v=cena]');await f(pg,'itens2');await pg.click('[data-a=guardaT]');assert await S(pg,"!l.usa.ob1&&!l.usa.fundo&&!l.usa.ceu&&l.usa.corpo==='camisa10'")
    # loja: comprar item de cenário já posiciona
    await pg.click('[data-a=ir][data-v=loja] >> nth=-1');await f(pg,'loja');await pg.click(':is([data-a=grupo],[data-a=lojaG])[data-v=cena]');await pg.click('[data-a=slot][data-v=objeto]');await f(pg,'objetos',full_page=True);await pg.click('[data-a=item][data-v=fogueira]');await f(pg,'ficha');await pg.click('[data-a=compra]');await limpa(pg);assert await S(pg,"l.usa.ob1")=='fogueira'
    await pg.click('[data-a=slot][data-v=ceu]');await f(pg,'ceu',full_page=True)
    # missões: três por dia, uma vez cada, trocam no dia seguinte
    pg=await novo();m=await S(pg,"(window._t.ir('lango'),document.querySelector('[data-a=verMis]').click(),[...document.querySelectorAll('.mis [data-a=mis]')].map(b=>b.dataset.v))");print('missões',m);assert len(m)==3 and m[0]=='treino'
    vistas=set()
    for d in range(1,13):
      pg=await novo("{r:{...s.r,dias:[7],freq:1}}",t=datetime.datetime(2027,2,d,10));L=await S(pg,"(window._t.ir('lango'),document.querySelector('[data-a=verMis]').click(),[...document.querySelectorAll('.mis [data-a=mis]')].map(b=>b.dataset.v))");assert len(set(L))==3
      for k in L:
        if k in vistas or k=='treino':continue
        vistas.add(k);a=await S(pg,'PREMIO.total(l)');await pg.evaluate("()=>{document.querySelector('dialog').close();window._t.ir('lango')}");await pg.wait_for_timeout(100);await limpa(pg);await pg.click('[data-a=verMis]');await pg.click(f'[data-a=mis][data-v={k}]')
        if k in('alonga','anda','postura','respira','tela'):
          await f(pg,'m_'+k);await pg.click('[data-a=misT]');await pg.clock.fast_forward(5000);await pg.click('dialog [data-a=verMis]');await pg.clock.fast_forward(200000);assert not await S(pg,f"l.mis[Object.keys(l.mis).sort().pop()].f.includes('{k}')"),k+' sem fazer'
          await pg.click(f'[data-a=mis][data-v={k}]');await pg.click('[data-a=misT]');await pg.clock.fast_forward(125000);await pg.wait_for_timeout(300)
        elif k in('agua','fruta'):await f(pg,'m_'+k)
        elif k=='conhece':await pg.locator('#app .lin').first.click();await pg.locator('dialog [data-a=fechar]').first.click()
        await pg.wait_for_timeout(50);assert await S(pg,f"l.mis[Object.keys(l.mis).sort().pop()].f.includes('{k}')"),k;await pg.clock.fast_forward(1600);await limpa(pg);assert await S(pg,'PREMIO.total(l)')-a in(2,5),k
    print('feitas',sorted(vistas));assert len(vistas)>=9
    await pg.evaluate("()=>{document.querySelector('dialog').close();window._t.ir('lango')}");await pg.click('[data-a=verMis]');await f(pg,'missoes')
    # bloqueado: sem missões de movimento; condição de saúde: sem água e fruta
    pg=await novo("{r:{...s.r,sinais:['peito']}}");L=await S(pg,"(window._t.ir('lango'),l.mis[Object.keys(l.mis).sort().pop()].l)");print('bloqueado',L);assert not set(L)&{'treino','alonga','anda','postura'}
    for d in range(1,8):
      pg=await novo("{r:{...s.r,cond:['diabetes'],liberado:'sim'}}",t=datetime.datetime(2027,2,d,10));await pg.evaluate("()=>window._t.ir('lango')");assert not set(await S(pg,'l.mis[Object.keys(l.mis).sort().pop()].l'))&{'agua','fruta'}
    for w,h,tm in[(320,568,'fliper'),(360,640,'sertao'),(412,915,'painel')]:
      pg=await novo(lg=LG.replace("visto:2","visto:2,nome:'WWWWWWWWWWWWWWWW'"),w=w,h=h,tema=tm);await pg.click('nav [data-v=lango]');assert await pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth");await f(pg,f't{w}')
      g=await pg.evaluate("()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return[r('.cTop').bottom,r('.cLado').top,r('.cLado').bottom,r('.cBot').top]}");print(w,[round(x) for x in g]);assert g[0]<=g[1]+1 and g[2]<=g[3]
    # revisão: bloqueio no meio do dia, semana protegida, meia-noite, cor de objeto e cena cheia
    pg=await novo();await pg.evaluate("()=>{const s=window._t.S;s.r.sinais=['peito'];s.r.cond=['diabetes'];window._t.S=s;window._t.ir('lango')}");assert not set(await S(pg,'l.mis["2027-01-06"].l'))&{'treino','alonga','anda','postura','agua','fruta'}
    pg=await novo();await pg.evaluate("()=>{const s=window._t.S;s.protegidas['2027-01-04']=1;window._t.S=s;window._t.ir('lango')}");assert not set(await S(pg,'l.mis["2027-01-06"].l'))&{'treino','alonga','anda','postura'}
    pg=await novo("{hist:[{d:'2027-01-06',ok:true,plano:3,itens:[],min:20,nome:'B',tipo:'B'}]}");await pg.evaluate("()=>window._t.ir('lango')");assert 'treino' not in await S(pg,'l.mis["2027-01-06"].l')
    pg=await novo("{r:{...s.r,dias:[7],freq:1}}",t=datetime.datetime(2027,2,3,23,59,30));await pg.click('nav [data-v=lango]');await pg.click('[data-a=verMis]');L=await S(pg,'l.mis["2027-02-03"].l');k=[x for x in L if x in('alonga','anda','postura','respira','tela')][0];await pg.click(f'[data-a=mis][data-v={k}]');await pg.click('[data-a=misT]');await pg.clock.fast_forward(125000);await pg.wait_for_timeout(300);assert await S(pg,"l.pg['d2027-02-03']")==2;assert not await pg.locator('.mi[disabled]').count()
    pg=await novo(lg=LG);await pg.evaluate("()=>window._t.ir('loja')");await pg.click(':is([data-a=grupo],[data-a=lojaG])[data-v=cena]');await pg.click('[data-a=slot][data-v=objeto]');await pg.click('[data-a=item][data-v=isopor]');await pg.click('[data-a=corP][data-v="isopor:verde"]');await pg.click('[data-a=compra]');await limpa(pg);assert await S(pg,"l.usa.ob3==='isopor:verde'&&l.usa.ob1==='churrasco'")
    await pg.click('[data-a=item][data-v=fogueira]');assert '${' not in await pg.inner_text('dialog');await pg.click('[data-a=compra]');assert 'Onde colocar' in await pg.inner_text('dialog');assert await S(pg,"l.usa.ob1==='churrasco'")
    for w,h in[(320,568),(360,640),(390,844)]:
      pg=await novo(lg=LG.replace('f:1}','f:1,'+','.join(f'z{i}:1' for i in range(20))+'}').replace("visto:2","visto:4").replace("ob3:'isopor'","ob3:'guardasol'").replace("'isopor',","'isopor','guardasol',"),w=w,h=h);await pg.click('nav [data-v=lango]');await f(pg,f'L{w}');g=await pg.evaluate("()=>[document.querySelector('.cHud').getBoundingClientRect().bottom,document.querySelector('.palcoT .lg-hd').getBoundingClientRect().top]");print(w,g);assert '${' not in await pg.inner_html('.palcoT')
    print('v07 ok');await b.close()
asyncio.run(main())
