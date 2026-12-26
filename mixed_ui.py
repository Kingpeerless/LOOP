import os
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv("CHROME_PATH"),args=['--no-sandbox'])
 for width in [1366]:
  p=b.new_page(viewport={'width':width,'height':850})
  p.set_default_timeout(15000)
  errors=[]
  p.on('console',lambda s:print(s.text[:200]) if s.type=='error' else None)
  p.on('pageerror',lambda e:errors.append(str(e)))
  def go(page):
   p.goto('http://127.0.0.1:8791/'+page+'.html')
   assert p.evaluate('document.body.scrollWidth')==width
  go('dashboard')
  assert '₦350,000' in p.inner_text('#totals')
  p.screenshot(path='/tmp/dashboard'+str(width)+'.png',full_page=True)
  p.click('#add');p.click('#add')
  assert p.locator('#bills input').count()==6 and p.is_disabled('#add')
  for i in range(3):p.click('#remove')
  assert '₦300,000' in p.inner_text('#totals')
  p.set_input_files('#file',{'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
  p.click('#check');p.wait_for_selector('text=Not verified',state='visible')
  go('create')
  for i in range(3):p.click('#add')
  assert p.locator('.addr').count()==6 and 'F / owes A' in p.inner_text('aside')
  p.click('#remove');assert 'E / owes A' in p.inner_text('aside')
  p.add_init_script("""window.ethereum={request:async({method,params})=>{
   const group=Array.from({length:6},(_,i)=>ethers.getAddress('0x'+String(i+1).repeat(40)));
   const a=window.fixture||=await (await fetch('/currency.json')).json();
   if(method==='eth_chainId')return '0x61';
   if(method==='eth_blockNumber')return '0x1234';
   if(method.includes('ccounts'))return [group[0]];
   if(method==='eth_getCode')return a.deployedBytecode;
   if(method==='eth_call'){
    const abi=new ethers.Interface(a.abi),t=abi.parseTransaction(params[0]);
    const usd=params[0].to.toLowerCase().startsWith('0x975b');
    const v={currency:usd?'USD':'USDC',decimals:usd?2:6,party:group[t.args.length?Number(t.args[0]):0],size:6,submitted:63,revision:1,approved:window.done?63:0,closed:!!window.done,cancelled:false,original:ethers.zeroPadValue('0x02',32),due:ethers.zeroPadValue('0x01',32)};
    return abi.encodeFunctionResult(t.name,[v[t.name]])}
   throw Error(method)
  }}""")
  p.route('**/sdk.js',lambda r:r.fulfill(content_type='text/javascript',body="""export function make(){return {decryption:{decryptValues:async v=>Object.fromEntries(v.map(x=>[x.encryptedValue,BigInt(x.encryptedValue)*100n]))}}}"""))
  go('desk')
  p.click('#review');p.wait_for_selector('#roster .row')
  assert p.locator('#roster .row').count()==6
  p.click('#review');p.wait_for_selector('#dispute')
  assert 'USD 1' in p.inner_text('#values')
  p.evaluate('window.done=true');p.click('#refresh');p.wait_for_selector('#proof')
  assert p.is_hidden('#dispute')
  go('dashboard');p.evaluate('''()=>{window.done=true;remember("0x"+"9".repeat(40),defaultNames)}''');p.click('#live');p.click('#reveal')
  p.wait_for_selector('#erase')
  assert 'USD 1' in p.inner_text('#totals') and 'USDC 0.000100' in p.inner_text('#totals')
  assert p.locator('#totals section').count()==2
  p.click('#erase');assert not p.inner_text('#totals')
  assert not errors,errors
  print('Plus UI passed',width)
