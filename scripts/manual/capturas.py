"""Capturas do manual: rode na raiz do repositório, com um servidor de teste (TEST_MODE) em localhost:3111. Grava em capturas/."""
from playwright.sync_api import sync_playwright
D='file://' + __import__('os').path.abspath('demo/index.html') + '';O='http://localhost:3111'
CASO='Mulher de 40 anos, triste há 3 meses, sem vontade de sair, acorda às 4 da manhã. Parou de trabalhar. Nega pensar em morrer. Usa losartana.'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--no-proxy-server','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'])
    def novo(u,W=390,H=800,**k):
        g=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,service_workers='block',locale='pt-BR',timezone_id='America/Sao_Paulo',**k).new_page();g.set_default_timeout(6000);g.goto(u);g.wait_for_timeout(1800);return g
    def sh(g,n,t=950): g.mouse.move(1,1);g.wait_for_timeout(t);g.screenshot(path=f'capturas/{n}.png')
    def ent(g,r): g.click(f'[data-a=qlogin][data-p="{r}@demo.com"]');g.wait_for_timeout(900)
    def tent(n,f):
        try: f()
        except Exception as e: print('ERRO',n,str(e)[:160])
    g=novo(D);sh(g,'login');g.click('#psihelp');sh(g,'login_ajuda');g.click('[data-a=psipubx]')
    ent(g,'medico');sh(g,'med_home');g.click('.tb [data-a=guiar]');sh(g,'balao');g.click('#hbox .pri');g.wait_for_timeout(300);g.click('#hbox .pri');sh(g,'balao2');g.evaluate('HELP.close()')
    g.click('[data-a=lvmais]');sh(g,'med_mais');g.evaluate('A.lvhome()')
    g.click('[data-a=psicare][data-p=u5]');sh(g,'pessoa');g.evaluate('A.lvhome()');g.click('[data-a=psicare][data-p=u2]');g.click('[data-a=psiach] >> nth=0');sh(g,'seg1');g.click('.cnp4 button >> nth=1');sh(g,'seg2');g.click('[data-a=psinv] >> nth=2');g.click('[data-a=psicomb] >> nth=0');g.click('[data-a=psicomb] >> nth=2');sh(g,'seg3');g.click('.cnp4 button >> nth=3');g.click('[data-a=psiplo] >> nth=1');g.fill('#psi-pl-sozinho','Caminhar na praça, ouvir música, ligar para a irmã.');g.evaluate('document.activeElement.blur()');sh(g,'seg4');g.click('[data-a=psisave]');g.wait_for_timeout(900);sh(g,'seg5',4200)
    for a in ['iv','rede','hist']: tent(a,lambda:(g.click(f'[data-a=psiarea][data-p={a}]'),sh(g,'area_'+a),g.click(f'[data-a=psiarea][data-p={a}]')))
    tent('esc',lambda:(g.click('[data-a=psiscale][data-p=phq9]'),sh(g,'escala')));
    g.evaluate("A.tpde('u5')");g.wait_for_timeout(400);g.fill('#tpq',CASO);sh(g,'caso0');g.click('.go');g.wait_for_timeout(500);g.wait_for_timeout(1800);sh(g,'caso1');g.evaluate('A.tppensar()');g.wait_for_timeout(2800);sh(g,'caso2');g.click('.tpi >> nth=0');g.click('.tpi >> nth=1');g.click('[data-a=tpcd][data-p="1"]');sh(g,'caso3');g.click('[data-a=tpfim]');g.wait_for_timeout(300);g.click('[data-a=tpdir] >> nth=0');sh(g,'caso4');g.click('[data-a=tpreg]');sh(g,'caso5')
    g.evaluate('A.tpcar()');sh(g,'carteira')
    g.evaluate("A.lvhome()");g.evaluate("A.peer('u2')");sh(g,'chat');g.evaluate('A.psipro("u2")');sh(g,'pront',1500)
    for v in ['agenda','tarefas','notif','grafo','hist','cred','cfg','notas']: g.evaluate('A.lvhome()');g.evaluate(f"A.view('{v}')");sh(g,'v_'+v,1500)
    g.evaluate('A.lvhome()');g.evaluate("A.view('biblioteca')");sh(g,'v_bib');g.evaluate("A.lvhome()");g.evaluate("A.lvacc()");sh(g,'acc');g.evaluate("A.lvhome()");g.evaluate("A.asopen?A.asopen():0")
    g.evaluate("A.lvhome();A.out()");sh(g,'saiu')
    g=novo(D);ent(g,'paciente');sh(g,'pac_home');g.evaluate("A.lvpsi('phq9')");sh(g,'pac_phq');
    for i in range(9): g.click('.psi .lvg.two button >> nth=%d'%(1 if i in(0,2,3) else 0));g.wait_for_timeout(250)
    sh(g,'pac_rev');print(g.inner_text('.psi')[:500]);tent('env',lambda:(g.click('.psi .pbtn'),sh(g,'pac_env')))
    for q in ['iv','ajuda']: g.evaluate('A.lvhome()');g.evaluate(f"A.lvpsi('{q}')");sh(g,'pac_'+q)
    g.evaluate('A.lvhome()');g.fill('#tpq','Hoje dormi mal e fiquei ansiosa antes do trabalho.');g.click('.tph .go');sh(g,'pac_conte');g.evaluate('A.lvhome()');g.evaluate("A.lvcon('pront')");sh(g,'pac_cuid',1500);g.evaluate('A.lvhome()');g.evaluate("A.lvcon('chat')");sh(g,'pac_chat')
    g=novo(D);ent(g,'admin');g.click('[data-a=lvmais]');sh(g,'adm_home');
    for v in ['psi','users','integ','audit','fin','credadm']: g.evaluate('A.lvhome()');g.evaluate(f"A.view('{v}')");sh(g,'a_'+v,1500)
    g.evaluate('A.lvhome()');g.evaluate("A.view('psi')");g.wait_for_timeout(500);g.screenshot(path='capturas/a_psi_full.png',full_page=True)
    g=novo(D,1366,768);ent(g,'medico');sh(g,'d_home');g.evaluate("A.view('agenda')");sh(g,'d_agenda',1500);g.evaluate("A.lvoff()");sh(g,'d_full',2000)
    g=novo(O)
    g.evaluate("(async()=>{await api('/login',{m:'POST',b:{login:'medico@demo.com',password:'demo'}});S.me=await api('/me');await afterLogin();render()})()");g.wait_for_timeout(1500);g.evaluate("(()=>{const m=document.getElementById('tcm');if(m)m.className=''})()");sh(g,'of_home');g.evaluate("A.lvhome();A.view('tele')");sh(g,'of_tele');g.evaluate("A.lvhome()");tent('mic',lambda:(g.click('.tph .mic'),sh(g,'of_mic')))
    g.evaluate("A.lvhome();A.view('cfg')");g.wait_for_timeout(800);g.evaluate("(()=>{document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelector('[data-i=iaok]').scrollIntoView({block:'center'})})()");sh(g,'of_cfg')
    g=novo(O);g.evaluate("(async()=>{await api('/login',{m:'POST',b:{login:'paciente@demo.com',password:'demo'}});S.me=await api('/me');await afterLogin();render()})()");g.wait_for_timeout(1500);g.evaluate("(()=>{const m=document.getElementById('tcm');if(m)m.className='';A.lvmais()})()");g.wait_for_timeout(400);print('pac oficial',g.evaluate("[...document.querySelectorAll('.lvh .lvi')].map(e=>e.innerText.trim())"))
    g=novo(D);ic=g.evaluate("""()=>{const o={};for(const id of VOX.ids()){const c=document.createElement('canvas');c.width=c.height=150;VOX.draw(c,id,{yaw:-.42,t:0,amp:0});o[id]=c.toDataURL()}return o}""");import json;json.dump(ic,open('capturas/ic.json','w'));open('capturas/logo.txt','w').write(g.evaluate("document.querySelector('.login .brand img').src"))
