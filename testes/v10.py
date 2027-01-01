# 1.0: segurança das perguntas, toque sem querer, apagar com volta, cópia estragada, primeiro dia, volta, pular, troca de lado
import asyncio,datetime,json
from playwright.async_api import async_playwright
D=datetime.datetime
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);ab=[]
    async def novo(x='{}',lg='{}',t=D(2027,1,6,14),w=390,h=844,cru=0):
      while ab:await ab.pop().close()
      c=await b.new_context(viewport={'width':w,'height':h},timezone_id='America/Sao_Paulo',accept_downloads=True);ab.append(c);pg=await c.new_page();pg.set_default_timeout(9000);pg.on('pageerror',lambda e:print('ERRO JS',e));await pg.clock.install(time=t);await pg.goto('file:///home/claude/upei/www/index.html');await pg.wait_for_selector('h1')
      if cru:return pg
      await pg.evaluate("()=>{const s=window._t.S;s.inicio=s.triagemEm='2026-12-20';s.tour='visto';s.modoT='serie';s.ap={tema:'painel',cor:'verde',boneco:'lango'};s.r={nome:'Iago',faixa:'30',genero:'m',obj:['massa'],principal:'massa',foco:'',freq:3,equip:[...DADOS.PRESETS.completa[1]],tempo:45,dias:[1,3,5],verPeso:'sim',altura:178,peso:80,sinais:['nada'],cond:['nada'],cirurgia:'nao',emag:'nao',regioes:['nada'],ativo:'muito',forca:'mais',chao:'sim',salto:'nao'};s.hist=[{d:'2027-01-04',ok:true,plano:1,tipo:'A',nome:'Corpo todo',min:32,itens:[]}];Object.assign(s,"+x+");Object.assign(s.lango,"+lg+");window._t.S=s}");await pg.reload();await pg.wait_for_selector('h1');await limpa(pg);return pg
    async def limpa(pg):
      while await pg.locator('dialog[open] [data-a=fecharFesta]').count():await pg.click('[data-a=fecharFesta]')
    S=lambda pg,x:pg.evaluate("()=>{const s=window._t.S,l=s.lango;return "+x+"}")
    est=lambda pg:pg.evaluate("()=>MOTOR.triagem(window._t.S.r).estado")
    H=lambda pg:pg.inner_text('h1')
    # A1: sinal marcado e app fechado no meio: trava; A2: voltar anda uma pergunta
    pg=await novo("{r:{...s.r,avaliado:5,liberado:'sim'}}");await pg.click('nav [data-v=perfil]');await pg.click('[data-a=saude]')
    q=[]
    while 'situações' not in await H(pg):q.append(await H(pg));await pg.click('[data-a=qok]')
    at=await H(pg);await pg.click('[data-a=qvolta]');assert await H(pg)==q[-1];await pg.click('[data-a=qok]');assert await H(pg)==at
    await pg.click('[data-a=varios][data-v=peito]');await pg.click('[data-a=qok]');assert await est(pg)=='vermelho';await pg.reload();await pg.wait_for_selector('h1');assert await est(pg)=='vermelho' and 'procure uma avaliação' in await H(pg)
    # A6: toque sem querer volta ao treino; fechar a folha encerra
    async def treina(x='{}'):
      pg=await novo(x);await pg.click('[data-a=abre]');await pg.click('[data-a=treinar]')
      while await S(pg,'window._t.fila(s.atual.s)[s.atual.i].k')!='ex':await pg.click('[data-a=tpula]')
      return pg
    pg=await treina();r=await S(pg,'JSON.stringify(s.r)');i=await S(pg,'s.atual.i');await pg.click('[data-a=mal]');await pg.click('[data-a=mal1]');assert '192' in await pg.inner_text('dialog') and await est(pg)=='vermelho';await pg.click('[data-a=toca]');await pg.click('[data-a=malSim]');assert await S(pg,'JSON.stringify(s.r)')==r and await S(pg,'s.atual.i')==i and not await S(pg,'s.atual.mal');assert await S(pg,"window._t.tela")=='treino'
    await pg.click('[data-a=mal]');await pg.click('[data-a=mal1]');await pg.keyboard.press('Escape');await pg.wait_for_timeout(200);assert not await S(pg,'s.atual') and await est(pg)=='vermelho'
    # B8: só a série, mais tarde e tirar de hoje
    pg=await treina();N=await S(pg,'s.atual.s.itens.map(i=>i.id)');await pg.fill('#kg','22,25');await pg.click('[data-a=serie]');assert '22,25 kg' in await pg.inner_text('.px');await pg.click('[data-a=segue]');assert await pg.input_value('#kg')=='22,25' and 'com a barra' in await pg.inner_text('.kg')
    await pg.click('[data-a=tpula]');await pg.click('[data-a=pulaD]');assert N[1:2]==[await S(pg,'window._t.fila(s.atual.s)[s.atual.i].id')];assert (await S(pg,'s.atual.s.itens.map(i=>i.id)'))==N[1:]+N[:1] and await S(pg,'s.atual.feito.at(-1).length')==1
    await pg.click('[data-a=tpula]');await pg.click('[data-a=pulaT]');assert await S(pg,'window._t.fila(s.atual.s)[s.atual.i].id')==N[2]
    await pg.click('[data-a=tpula]');await pg.click('[data-a=pulaS]');assert await S(pg,'window._t.fila(s.atual.s)[s.atual.i].x')==2
    vis=[]
    for _ in range(120):
      if await S(pg,'window._t.tela')!='treino':break
      z=await S(pg,'window._t.fila(s.atual.s)[s.atual.i]')
      if z['k']=='ex':
        vis.append((z['id'],z['x']));await pg.click('[data-a=serie]')
        if await pg.locator('dialog[open] [data-a=kgN]').count():await pg.click('[data-a=kgN]')
      else:await pg.click('[data-a=segue]' if z['k']=='desc' else '[data-a=tpula]')
    assert vis[-1][0]==N[0] and (N[0],1) not in vis and (N[0],2) in vis,vis
    await pg.click('[data-a=fDor][data-v="2"]');assert 'deu para seguir' in await pg.inner_text('#app');await pg.click('[data-a=fDor][data-v="0"]');await pg.click('[data-a=fOk]');assert await S(pg,'s.hist.at(-1).ok')
    # A5: apagar registro e desfazer
    pg=await novo("{corpo:[{d:'2027-01-01',peso:80},{d:'2027-01-03',peso:79}]}");await pg.click('nav [data-v=evolucao]');await pg.click('[data-a=registros]');await pg.locator('[data-a=regX]').first.click();assert await S(pg,'s.corpo.length')==1;await pg.click('[data-a=desfazReg]');assert await S(pg,'s.corpo.map(x=>x.peso).join()')=='80,79'
    # A3/A4: cópia boa volta, estragada não mexe em nada, HTML não roda, e dá para desfazer
    pg=await novo();faz="async o=>{const t=await NATIVO.fechar({...window._t.S,...o},'segredo');return t}"
    async def rest(o):
      t=await pg.evaluate(faz,o);await pg.click('nav [data-v=perfil]');await pg.set_input_files('#arq',{'name':'c.json','mimeType':'application/json','buffer':t.encode()});await pg.fill('#sn','segredo');await pg.click('[data-a=verSenha]');assert await pg.get_attribute('#sn','type')=='text';await pg.click('[data-a=restS]');await pg.wait_for_timeout(900)
    await rest({'corpo':'','lango':5,'ap':{'tema':'x'},'hist':[{'d':'<b>','itens':[]},{'d':'2027-01-02','ok':True,'min':5,'nome':'<img src=x onerror=window.mau=1>','itens':[{'id':'ZZ','feito':[1]},{'id':'EH1','feito':[8],'series':1}]}]})
    assert 'restaurada' in await pg.inner_text('dialog');assert await S(pg,'s.hist.length')==1;await pg.click('dialog [data-a=fechar]')
    for v in['evolucao','perfil','treinos','lango','inicio']:await pg.click(f'nav [data-v={v}]')
    await pg.evaluate("()=>window._t.ir('historico')");assert '<img' in await pg.inner_text('#app') and not await pg.evaluate('()=>window.mau')
    await rest({'hist':[]});await pg.click('[data-a=desfazR]');assert await S(pg,'s.hist.length')==1
    await rest({'r':5});assert 'não é um backup' in await pg.inner_text('#erS') and await S(pg,"s.r.nome")=='Iago'
    # dado gravado com defeito: abre pela cópia anterior; as duas ruins, tela de socorro sem apagar nada
    pg=await novo();await pg.evaluate("()=>{const o=JSON.parse(localStorage['treino.estado']);localStorage['treino.estado.ant']=JSON.stringify({...o,_t:1});localStorage['treino.estado']=JSON.stringify({...o,r:{...o.r,dias:7,equip:3},hist:[null,5],_t:9e15})}");await pg.reload();await pg.wait_for_selector('nav')
    # C1: primeiro dia em folga
    for d,q in((5,3),(7,5)):
      pg=await novo("{hist:[],inicio:'2027-01-0%d',triagemEm:'2027-01-0%d'}"%(d,d),t=D(2027,1,d,18));assert 'Seu primeiro treino está pronto' in await pg.inner_text('.pr');L=[await e.inner_text() for e in await pg.locator('.dias div').all()];assert 'A' not in L[0].replace('SEG','').replace('Seg',''),L
      await pg.click('[data-a=abre]');assert await S(pg,'window._t.A.dia')==q;await pg.click('[data-a=ir][data-v=treinos]');await pg.click('[data-a=rapido]');await pg.click('[data-a=rap][data-v="10"]');assert await S(pg,'window._t.A.dia')==q
      await pg.evaluate("()=>window._t.ir('inicio')");await pg.click('[data-a=adiaE]');assert 'folga' in await pg.inner_text('.pr')
    pg=await novo(t=D(2027,1,5,18));assert 'primeiro treino' not in await pg.inner_text('.pr')
    # C2: volta depois de 3 semanas, em dia de folga
    pg=await novo("{hist:[{d:'2026-12-14',ok:true,plano:1,itens:[],min:9,nome:'A',tipo:'A'}],inicio:'2026-11-01'}",t=D(2027,1,5,18));assert 'Que bom ter você de volta' in await pg.inner_text('.pr');await pg.click('.pr [data-a=rap]');assert await S(pg,'window._t.A.dia')
    # C5/C6: continuar de onde parou; voltar no visual, no nome e no teste
    pg=await novo(cru=1);await pg.click('[data-a=comecar]');await pg.click('[data-a=qok]');await pg.click('[data-v="30"]');await pg.click('[data-v=m]');h=await H(pg);await pg.reload();await pg.click('[data-a=retoma]');assert await H(pg)==h
    # D13
    for k in['peso','massa','forca','definir']:await pg.click(f'[data-a=varios][data-v={k}]')
    assert 'até três' in await pg.inner_text('#erro') and await S(pg,'s.r.obj.length')==3
    # B7: na metade, cinco segundos para trocar de lado
    pg=await novo("{r:{...s.r,equip:['nada']}}");await pg.evaluate("()=>{const t=window._t;t.S.atual={s:{tipo:'A',nome:'x',aq:[],fi:[],itens:[{id:'CO7',series:1,alvo:20,topo:30,desc:30}]},i:0,ini:Date.now(),plano:null,feito:[[]],fb:[{esf:'bem',dor:0}],fora:{},kg:[0]};t.ir('inicio')}");await pg.click('[data-a=continuar]');await pg.click('[data-a=crono]');await pg.clock.run_for(4400);await pg.clock.run_for(20400);assert 'Troque de lado' in await pg.inner_text('#lado');await pg.clock.run_for(5000);assert 'outro lado' in await pg.inner_text('#lado');await pg.clock.run_for(21000);assert await S(pg,"s.atual&&s.atual.feito[0][0]")==20
    # evolução: antes e depois, e o avanço do dia
    pg=await novo("{hist:[{d:'2026-12-28',ok:true,plano:1,tipo:'A',nome:'A',min:30,itens:[{id:'EH1',series:1,feito:[8],topo:12,piso:8,alvo:8}]}]}",lg="{sem:{a:1,b:1},visto:0,par:{}}");await pg.evaluate("()=>{const t=window._t;t.S.atual={s:{tipo:'A',nome:'Corpo todo',aq:[],fi:[],itens:[{id:'EH1',series:1,alvo:10,topo:12,desc:30}]},i:0,ini:Date.now()-6e5,plano:3,feito:[[]],fb:[{esf:'bem',dor:0}],fora:{},kg:[0]};t.ir('inicio')}");await pg.click('[data-a=continuar]');await pg.click('[data-a=serie]');await pg.click('[data-a=fOk]');t=await pg.inner_text('#app');assert '10 repetições, antes 8' in t and 'evoluiu' in t;assert await pg.locator('.evd svg').count()==2 and await pg.locator('.ev3>span').count()==3;await pg.screenshot(path='/tmp/v10_evo.png',full_page=True)
    # loja: o que cabe no saldo vem por seção
    pg=await novo(lg="{pg:{a:2000},sem:{a:1,b:1,c:1},visto:1}");await pg.evaluate("()=>window._t.ir('loja')");await pg.click('.dalev');assert await pg.locator('.lvg').count()>=6 and not await pg.locator('.lvg .loja').count();await pg.locator('.lvg summary').first.click();assert await pg.locator('.lvg .loja button[data-a=item]').count()==6;await pg.screenshot(path='/tmp/v10_leva.png');await pg.click('.lvg [data-a=todas]');assert await pg.locator('.lvg .loja button[data-a=item]').count()>6
    # tour curto: seis passos
    pg=await novo("{tour:''}");await pg.click('[data-a=tourSim]');n=0
    while await pg.locator('#tour').count():
      n+=1;g=await pg.evaluate("()=>{const c=document.querySelector('.tc').getBoundingClientRect();return c.top>=0&&c.bottom<=innerHeight+1}");assert g;await pg.click('#tour [data-t=vai]')
    assert n==6 and await S(pg,"window._t.tela")=='inicio'
    # medalha mais perto e exercício novo da missão
    pg=await novo();await pg.evaluate("()=>window._t.ir('medalhas')");assert 'Mais perto:' in await pg.inner_text('#app')
    # só o Upalango responde ao toque; a fala fica abaixo dele e os efeitos à vista
    for w,h in((390,844),(320,568)):
      pg=await novo("{}","{visto:1,viu:99}",w=w,h=h);await pg.click('nav [data-v=lango]');await pg.wait_for_timeout(200)
      R=await pg.evaluate("()=>{const r=document.querySelector('.toque').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}");on="()=>document.querySelector('#fala').classList.contains('on')"
      await pg.mouse.click(12,R[1]+R[3]/2);await pg.mouse.click(R[0]+R[2]-3,R[1]+3);assert not await pg.evaluate(on),'toque fora contou'
      await pg.evaluate("()=>{window._t.A.rx=['he']}");await pg.mouse.click(R[0]+R[2]/2-6,R[1]+R[3]*.4);assert await pg.evaluate(on),'toque nele não contou'
      await pg.wait_for_timeout(300);F=await pg.evaluate("()=>{const f=document.querySelector('#fala').getBoundingClientRect(),c=document.querySelector('.cBot').getBoundingClientRect();return [f.top,f.bottom,c.top]}")
      assert F[0]>R[1]+R[3]*.85 and F[1]<=F[2],(F,R);assert await pg.locator('#flu i').count()==6
    # 0.13: pergunta o jeito de treinar uma vez; exercício por exercício mostra cada um uma vez só
    pg=await novo();await pg.evaluate("()=>{delete window._t.S.modoT}");await pg.click('[data-a=abre]');n=await S(pg,'1')
    await pg.click('[data-a=extra][data-v=aq]');await pg.click('[data-a=extra][data-v=al]');assert await S(pg,'s.r.extras')=='nada'
    await pg.click('[data-a=treinar]');assert 'prefere treinar' in await pg.inner_text('dialog h1');await pg.click('[data-a=modo][data-v=ex]')
    N=await S(pg,'s.atual.s.itens.length');q=await pg.evaluate("()=>window._t.fila(window._t.S.atual.s).map(x=>x.k)");assert q==['ex']*N,q
    V=[]
    for i in range(N):
      V.append(await H(pg));await pg.click('[data-a=serie]')
      if await pg.locator('dialog[open] [data-a=kgN]').count():await pg.click('[data-a=kgN]')
      assert not await pg.locator('[data-a=mais15]').count()
    assert len(set(V))==N and await pg.locator('#fimT').count();await pg.click('[data-a=fOk]');assert await S(pg,'s.hist.at(-1).ok&&s.hist.at(-1).itens.every(i=>i.feito.length===i.series)')
    await pg.evaluate("()=>window._t.ir('perfil')");await pg.click('[data-a=modo][data-v=serie]');assert await S(pg,'s.modoT')=='serie'
    # fez menos, deixou para depois e tirou de hoje
    pg=await novo("{modoT:'ex',r:{...s.r,extras:'nada'}}");await pg.click('[data-a=abre]');await pg.click('[data-a=treinar]');a=await H(pg);await pg.click('[data-a=tpula]');assert not await pg.locator('[data-a=pulaS]').count();await pg.click('[data-a=pulaD]');assert await H(pg)!=a
    await pg.click('.ajx summary');assert await pg.locator('.ajx[open]').count();await pg.click('[data-a=aju][data-v="sr-"]');await pg.click('[data-a=aju][data-v="rp+"]');await pg.click('[data-a=serie]')
    if await pg.locator('dialog[open] [data-a=kgN]').count():await pg.click('[data-a=kgN]')
    assert await S(pg,'s.atual.feito[0].length===s.atual.s.itens[0].series-1&&s.atual.feito[0][0]===s.atual.s.itens[0].alvo+1')
    await pg.reload();await pg.wait_for_selector('h1');assert await S(pg,'s.atual.s.modo')=='ex'
    # medidas: escolher, período, registrar com data, gráfico com várias linhas, instruções sem perder o que digitou
    pg=await novo("{corpo:[{d:'2026-12-01',peso:82,cintura:93}],r:{...s.r}}");await pg.click('nav [data-v=evolucao]');await pg.click('[data-a=escMed]');await pg.click('[data-a=escT][data-v=braco]');await pg.click('[data-a=escF][data-v="1"]');await pg.click('[data-a=escOk]');assert await S(pg,'JSON.stringify(s.reg)')=='{"freq":1,"med":["peso","cintura","braco"]}',await S(pg,'JSON.stringify(s.reg)')
    await pg.click('[data-a=registro]');assert await pg.locator('[data-m]').count()==3;await pg.fill('#rd','2026-12-20');await pg.fill('[data-m=peso]','81,2');await pg.click('dialog [data-a=info][data-v=braco]');assert 'braço' in await pg.inner_text('dialog h1');await pg.click('[data-a=infoV]');assert await pg.input_value('#rd')=='2026-12-20' and await pg.input_value('[data-m=peso]')=='81,2'
    await pg.fill('[data-m=cintura]','92');await pg.click('[data-a=registroS]');await limpa(pg);assert await S(pg,"s.corpo.at(-1).d==='2026-12-20'&&s.corpo.at(-1).cintura===92");assert await pg.locator('.lgd div').count()==2;await pg.click('[data-a=met][data-v=peso]');assert not await pg.locator('.lgd').count() and await pg.locator('.gr .gv').count()
    # data da foto: a escolhida vale, e dá para corrigir
    await pg.click('[data-a=novaFoto]');await pg.fill('#fd','2026-11-10');px=__import__('base64').b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
    async with pg.expect_file_chooser() as fc:await pg.click('[data-a=gal]')
    await (await fc.value).set_files({'name':'a.png','mimeType':'image/png','buffer':px});await pg.wait_for_function("()=>window._t.S.fotos.length");await limpa(pg);assert await S(pg,'s.fotos[0].d')=='2026-11-10';await pg.click('[data-a=foto]');await pg.fill('[data-fd]','2026-11-12');await pg.dispatch_event('[data-fd]','change');assert await S(pg,'s.fotos[0].d')=='2026-11-12'
    # loja: ícones, seção fixa no alto e cada tema com suas cores
    pg=await novo("{}","{saldo:300,viu:99}");await pg.evaluate("()=>window._t.ir('loja')");await pg.click('[data-a=lojaG][data-v=visual]');assert await pg.locator('.bLg .icg').count()==8 and await pg.locator('.bLs .icg').count()==5;await pg.evaluate("()=>scrollTo(0,700)");await pg.click('[data-a=grupo][data-v=roupa]');assert await pg.evaluate("()=>document.querySelector('.bL').getBoundingClientRect().top")<2
    await pg.click('nav [data-v=perfil]');assert [x.strip() for x in await pg.locator('.tm button').all_inner_texts()]==['Painel','Claro','Fliperama','Sertão']
    for t in('painel','claro','fliper','sertao'):await pg.click(f'[data-a=tema][data-v={t}]');assert await pg.locator('[data-a=corT]').count()>=4;assert await pg.locator('[data-a=corT][aria-pressed=true]').count()==1
    print('v10 ok')
asyncio.run(main())
