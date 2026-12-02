from playwright.sync_api import sync_playwright
from pathlib import Path
import os
ROOT=Path(__file__).resolve().parents[2]
os.chdir(ROOT)
OUT=ROOT/'verification'/'screenshots'
OUT.mkdir(parents=True,exist_ok=True)
import re,base64,json
html=Path('index.html').read_text()
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+Path(m[1].split('?')[0]).read_text()+'</script>',html)
html=html.replace('<link rel="stylesheet" href="hybrid/style.css?v=20261202-1">','<style>'+Path('hybrid/style.css').read_text()+'</style>')
logo='data:image/svg+xml;base64,'+base64.b64encode(Path('hybrid/logo.svg').read_bytes()).decode()
html=html.replace('hybrid/logo.svg',logo)
stub='''<script>Object.defineProperty(window,"localStorage",{value:{_s:{},getItem(k){return this._s[k]??null},setItem(k,v){this._s[k]=String(v)},removeItem(k){delete this._s[k]}}});Object.defineProperty(window,"indexedDB",{value:null});localStorage.setItem('sculpt.v2.training',JSON.stringify({sessions:[{id:'legacy-test',sessionName:'Legacy Push A',workoutId:'pushA',startedAt:Date.now(),scheduledDate:'2026-12-01',completedSets:1,entries:{pa1:{sets:[{done:true,load:'20',reps:'8',rir:'2'}]}}}],active:null,settings:{unit:'kg'}}));localStorage.setItem('sculpt.v2.nutrition',JSON.stringify({meals:[{id:'legacy-meal',name:'Old eggs',date:'2026-12-02',calories:156,protein:12.6,carbs:1.2,fat:10.6}],savedMeals:[]}));</script>'''
html=html.replace('<script>',stub+'<script>',1)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True)
 page=c.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.set_content(html);page.wait_for_selector('.hero');assert page.evaluate('original().length')==1;assert page.evaluate('oldMeals().length')==1;assert page.evaluate("localStorage.getItem('sculpt.v2.training')===S.legacy['sculpt.v2.training']");print('PASS initial boot / legacy preservation')
 page.screenshot(path=str(OUT/'sculpt-home.png'),full_page=False)
 page.locator('nav [data-go=profile]').click();page.wait_for_selector('[data-clearance=foot]')
 for el in page.locator('[data-clearance]').all():el.check()
 page.locator('[data-act=save-clearance]').click();page.locator('#phase').select_option('2');page.locator('[data-act=save-training]').click()
 page.locator('nav [data-go=train]').click();page.locator('[data-act=day][data-i="0"]').click();page.locator('[data-act=start]').click();page.wait_for_selector('.exercise-title');print('PASS start workout')
 idx=page.evaluate("S.active.entries.findIndex(x=>x.spec.id==='press'&&!x.spec.ramp)")
 page.locator(f'[data-act=jump][data-i="{idx}"]').click();page.locator('[data-row="0"][data-field=load]').fill('30');page.locator('[data-row="0"][data-field=reps]').fill('10');page.locator('[data-row="0"][data-field=rir]').fill('3');page.locator('[data-act=complete][data-i="0"]').click();assert page.evaluate('S.active.entries[S.active.index].rows[0].done');assert page.evaluate('S.timer.duration')==150
 page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(150);page.screenshot(path=str(OUT/'sculpt-workout.png'),full_page=False);print('PASS load/reps/RIR, auto rest')
 page.locator('#timerbar [data-act=timer-stop]').click();page.evaluate('S=JSON.parse(localStorage.getItem(K));route()');page.wait_for_selector('.exercise-title');assert page.evaluate('S.active.entries[S.active.index].rows[0].load')=='30';print('PASS simulated reload / resume')
 idx=page.evaluate("S.active.entries.findIndex(x=>x.spec.id==='wriststretchflex')");page.locator(f'[data-act=jump][data-i="{idx}"]').click();page.locator('[data-act=set-timer][data-i="0"]').click();page.evaluate('S.timer.end=Date.now()-100;tick()');assert page.evaluate('S.active.entries[S.active.index].rows[0].timerElapsed');page.evaluate('S.timer.end=Date.now()-100;tick()');page.evaluate('S.timer.end=Date.now()-100;tick()');assert page.evaluate('S.active.entries[S.active.index].rows[1].timerElapsed');page.locator('#dialog [data-act=close]').click();page.locator('[data-act=complete][data-i="0"]').click();page.locator('[data-act=complete][data-i="1"]').click();page.locator('[data-act=finish]').click();page.wait_for_selector('.hero');assert page.evaluate('S.sessions.length')==1;print('PASS timer sequence and finish')
 page.locator('nav [data-go=food]').click();page.locator('[data-act=catalog-add]').click();page.locator('[data-act=save-meal]').click();assert page.evaluate('S.meals.length')==1;print('PASS nutrition catalog');page.screenshot(path=str(OUT/'sculpt-fuel.png'),full_page=False)
 page.locator('nav [data-go=progress]').click();page.locator('[data-act=metric]').click();page.locator('#metric-value').fill('91.5');page.locator('[data-act=save-metric]').click();assert page.evaluate('S.metrics.length')==1;page.screenshot(path=str(OUT/'sculpt-progress.png'),full_page=False);print('PASS progress')
 page.locator('nav [data-go=library]').click();page.locator('#search').fill('hamstring');assert page.locator('[data-act=ex-detail]').count()>0;page.locator('[data-act=ex-detail]').first.click();page.wait_for_selector('#dialog[open] .motion');page.locator('#dialog [data-act=close]').click();print('PASS library')
 page.evaluate('S=JSON.parse(localStorage.getItem(K));route()');assert page.evaluate('S.sessions.length')==1;print('PASS simulated persistent-state reload')
 assert not errors,errors;print('PASS zero browser JS errors in exercised flows');b.close()
