import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox'])
 for width in (390,1366):
  p=b.new_page(viewport={'width':width,'height':850})
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(4000)
  for page in ('create','dashboard','demo'):
   p.goto('http://127.0.0.1:8791/'+page+'.html')
   assert p.locator('#unit option').count()==10
   p.select_option('#unit','USDC')
   if page!='create':
    f=p.locator('input[inputmode=decimal]').first
    f.fill('500000.000001')
    assert '200,000.000001' in p.inner_text('body')
    p.select_option('#unit','USD')
    assert 'decimal places' in p.inner_text('body')
    f.fill('500000.25')
    assert 'USD 200,000.25' in p.inner_text('body')
    p.screenshot(path='/tmp/'+page+str(width)+'.png',full_page=True)
   assert p.evaluate('document.body.scrollWidth')==width
   assert not errors,errors
