import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("CHROME_PATH"),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1366,'height':768})
 p.on('pageerror',lambda e:print(e))
 p.goto('http://127.0.0.1:8791/desk.html')
 p.click('#review')
 assert 'Rabby' in p.inner_text('#status')
 p.add_init_script("""window.ethereum={request:async({method,params})=>{
 const group=['0x66F433100DeB6c308807F19B1d5Ee96D0Cb71713','0x46c0eF0052fA213999B35f80c10B8851727c8Db9','0x269BC5e3fdb34C186E5ab63207FBbC5FBD1b7B10'];
 const a=await (await fetch('/contract.json')).json();
 if(method==='eth_chainId')return '0x61';
 if(method.includes('ccounts'))return [group[0]];
 if(method==='eth_getCode')return a.deployedBytecode;
 if(method==='eth_call'){
 const abi=new ethers.Interface(a.abi),t=abi.parseTransaction(params[0]);
 if(window.failRead&&t.name==='submitted')throw Error('Status unavailable');
 const v={party:group[t.args.length?Number(t.args[0]):0],submitted:window.mask||0,approved:0,closed:!!window.done,cancelled:false,due:ethers.zeroPadValue('0x01',32)};
 return abi.encodeFunctionResult(t.name,[v[t.name]])}
 throw Error(method);
}}""")
 p.goto('http://127.0.0.1:8791/desk.html?test=invalid#circle=bad')
 assert p.is_hidden('#review')
 p.goto('http://127.0.0.1:8791/desk.html')
 p.reload()
 p.evaluate("window.failRead=true")
 p.click('#review')
 p.wait_for_function("document.querySelector('#status').textContent.includes('retrying')")
 assert p.is_hidden('#review') and p.is_hidden('#send') and p.is_hidden('#cancel')
 p.evaluate("window.failRead=false")
 p.click('#refresh')
 p.wait_for_selector('#amount')
 p.reload()
 p.click('#review')
 p.wait_for_timeout(800);print(p.inner_text('#status'))
 p.wait_for_selector('#amount',timeout=6000)
 p.screenshot(path='/tmp/desk.png',full_page=True)
 p.fill('#amount','-1')
 p.click('#review')
 p.wait_for_function("document.querySelector('#status').textContent.includes('positive')",timeout=5000)
 p.evaluate('window.mask=7')
 p.click('#refresh')
 p.wait_for_selector('text=Review both invoices')
 assert p.is_hidden('#send')
 p.route('**/sdk.js',lambda r:r.fulfill(content_type='application/javascript',body='export function make(){return {decryption:{decryptValues:async items=>({[items[0].encryptedValue]:200n})}}}'))
 p.click('#review')
 p.wait_for_selector('#send')
 assert '₦200' in p.inner_text('#values')
 p.click('text=Hide amounts')
 assert p.is_hidden('#send') and p.is_hidden('#values')
 assert p.inner_text('#values')==''
 p.evaluate('window.done=true')
 p.click('#refresh')
 p.wait_for_selector('text=Reveal remaining balances')
 p.click('#review')
 p.wait_for_selector('#values')
 assert p.is_hidden('#send') and p.is_hidden('#cancel')
 p.set_viewport_size({'width':390,'height':844})
 assert p.evaluate('document.body.scrollWidth')<=390
 print('Desk checks passed')
