import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1366,'height':820})
 p.goto('http://127.0.0.1:8791/')
 p.click('#motion')
 for i,label in enumerate(['₦200k','₦100k','₦0','₦50k']):
  p.locator('.tag').nth(i).click()
  assert p.inner_text('.focus strong')==label
 p.locator('.tag').last.click()
 assert p.inner_text('.focus strong')=='77.42%'
 p.click('#motion')
 p.screenshot(path='/tmp/plus.png',full_page=True)
 p.goto('http://127.0.0.1:8791/demo.html')
 p.screenshot(path='/tmp/sim.png',full_page=True)
 for k,v in [('equal','100%'),('broken','0%'),('reset','75%')]:
  p.click('#'+k)
  assert p.inner_text('#pct').startswith(v)
 p.locator('input[type=range]').last.press('Home')
 assert p.inner_text('#pct')=='0% offset'
 p.locator('input').first.fill('bad')
 assert not p.is_visible('#chart')
 p.click('#reset')
 p.set_viewport_size({'width':390,'height':844})
 assert p.evaluate('document.body.scrollWidth')==390
 print('All UI actions passed')
