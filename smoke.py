import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("CHROME_PATH"),args=['--no-sandbox'])
 errors=[]
 for width in [1366,390]:
  p=b.new_page(viewport={'width':width,'height':820})
  p.on('pageerror',lambda e: errors.append(str(e)))
  for route in ['index','demo','history','circles','create','desk']:
   p.goto('http://127.0.0.1:8791/'+route+'.html')
   print(width,route,p.evaluate('document.body.scrollWidth'))
   if route=='index':p.screenshot(path='/tmp/home'+str(width)+'.png',full_page=True)
   if route=='demo':
    assert '900,000' in p.inner_text('#savings')
    p.locator('input').first.fill('0')
    assert '₦0 offset' in p.inner_text('#savings')
   if route=='circles':
    p.fill('#contract','0x'+'1'*40)
    p.click('#join button')
    p.wait_for_selector('#invite',timeout=3000)
    assert '111111' in p.inner_text('#address')
 assert not errors,errors
