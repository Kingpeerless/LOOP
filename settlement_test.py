import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox'])
 for width in [1366,390]:
  p=b.new_page(viewport={'width':width,'height':820})
  p.set_default_timeout(2500)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:errors.append(r.url) if not r.url.startswith('http://127.0.0.1:8791/') else None)
  for route in ['demo','history','desk']:
   p.goto('http://127.0.0.1:8791/'+route+'.html')
   if route=='desk':
    assert not p.locator('.guideLaunch').count()
    p.evaluate("""()=>{let el=document.querySelector('#values');el.hidden=false;settlementGuide(el,[{from:'You',to:'Farmer',amount:200000n}])}""")
   p.click('.guideLaunch')
   assert '200,000' in p.inner_text('.dues')
   assert p.locator('.dues button').count()==(1 if route=='desk' else 2)
   if route!='desk':p.locator('.dues button').last.click()
   for i,j in enumerate([1,0,1]):
    btn=p.locator('.choices button')
    btn.nth(1-j).click()
    assert not p.is_visible('.next') and not p.is_visible('.finish')
    btn.nth(j).click()
    assert p.eval_on_selector('dialog','el=>el.scrollWidth<=el.clientWidth')
    if i==0 and route=='demo':p.screenshot(path='/tmp/guide'+str(width)+'.png')
    if i<2:p.click('.next')
   assert p.is_visible('.finish')
   assert p.get_attribute('.finish a','href')=='https://anomapay.app/'
   if route=='desk':
    p.evaluate("document.querySelector('#values').replaceChildren()")
    assert not p.locator('dialog').count()
   else:p.keyboard.press('Escape')
   if route=='demo':
    p.click('#equal')
    assert not p.locator('.guideLaunch').count()
    p.click('#broken')
    assert '500,000' in p.locator('.dues').text_content()
    p.locator('input').first.fill('')
    assert not p.locator('dialog').count()
   assert not errors,errors
  print('guide passed',width)
