const $=id=>document.getElementById(id);
const currencyPicker=picker('unit',simulate);
const names=[...defaultNames,'Market','Mill','Bakery'];
const bills=[500000,400000,300000,350000];
function row(host,key,value){
 const d=document.createElement('div'),b=document.createElement('b');
 d.className='result';b.textContent=value;d.append(key,b);host.append(d);
}
function show(gross,left,label,u){
 const cash=n=>displayBill(n,u);
 const host=document.createElement('section');
 $('totals').append(host);
 host.innerHTML='<small></small><strong></strong><div class="meter"><i></i></div>';
 host.querySelector('small').textContent=label;
 host.querySelector('strong').textContent=cash(left);
 host.querySelector('i').style.width=(gross?Number((gross-left)*10000n/gross)/100:0)+'%';
 row(host,'Original outgoing bills',cash(gross));
 row(host,'Outgoing obligations offset',cash(gross-left));
 $('detail').textContent='Offset estimates the outgoing cash no longer required. No cash was transferred.';
}
function simulate(){
 $('book').replaceChildren();
 $('totals').replaceChildren();
 const u=unit(currencyPicker.value);
 const values=bills.map(v=>parseBill(v,u));
 if(values.includes(null)){
  $('totals').textContent='Check amounts. Maximum decimal places for '+u.code+' is '+u.digits+'.';$('detail').textContent='';return;
 }

 const offset=values.reduce((a,b)=>a<b?a:b);
 const sum=values.reduce((a,b)=>a+b);
 show(sum,sum-BigInt(values.length)*offset,'Remaining across the circle · '+u.code,u);
 values.forEach((v,i)=>row($('book'),names[i]+' → '+names[(i+1)%values.length],displayBill(v-offset,u)));
}
function draw(){
 $('bills').replaceChildren();
 bills.forEach((v,i)=>{
   const label=document.createElement('label'),input=document.createElement('input');
   input.value=v;input.inputMode='decimal';input.maxLength=27;
   input.oninput=()=>{bills[i]=input.value;simulate()};
   label.append(names[i]+' → '+names[(i+1)%bills.length],input);
   $('bills').append(label);
 });
 $('add').disabled=bills.length===6;$('remove').disabled=bills.length===3;
 simulate();
}
$('add').onclick=()=>{if(bills.length<6)bills.push(250000);draw()};
$('remove').onclick=()=>{if(bills.length>3)bills.pop();draw()};
let epoch=0;
function wipe(){
 epoch++;
 for(const id of ['totals','detail','book','feedback'])$(id).replaceChildren();
 $('erase').hidden=true;
}
function mode(live){
 wipe();
 $('saved').hidden=!live;$('lab').hidden=live;
 $('scope').textContent=live?'Private totals stay in memory. Your wallet may request a one-day Zama permission.':'Practice circle · synthetic invoices only.';
 if(!live)draw();
}
$('practice').onclick=()=>mode(false);
$('live').onclick=()=>mode(true);
$('erase').onclick=wipe;
historyList();draw();
window.addEventListener('pagehide',wipe);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
for(const event of ['accountsChanged','chainChanged']) window.ethereum?.on?.(event,wipe);
async function loadTotals(){
 const wallet=window.ethereum;
 if(!wallet)throw Error('Open in a browser with Rabby.');
 const [account]=await wallet.request({method:'eth_requestAccounts'});
 if(BigInt(await wallet.request({method:'eth_chainId'}))!==97n)
  await wallet.request({method:'wallet_switchEthereumChain',params:[{chainId:'0x61'}]});
 if($('saved').hidden)return;
 const run=epoch;
 const provider=new ethers.BrowserProvider(wallet);
 if((await provider.getNetwork()).chainId!==97n)throw Error('Select BSC testnet.');
 const modern=await (await fetch('/currency.json')).json();
 const plus=await (await fetch('/plus.json')).json();
 const unique=new Set(local().map(x=>ethers.getAddress(x.addr)));
 const block=await provider.getBlockNumber(),options={blockTag:block};
 let skipped=0,client;
 const groups=new Map();
 const rows=[];
 for(const address of unique){
   if(run!==epoch)return;
   const code=await provider.getCode(address,block);
   const current=code===modern.deployedBytecode;
   if(!current&&code!==plus.deployedBytecode){skipped++;continue}
   const c=new ethers.Contract(address,current?modern.abi:plus.abi,provider);
   const u=current?await chainUnit(c,options):legacyUnit;
   const size=Number(await c.size(options));
   const people=await Promise.all(Array.from({length:size},(_,i)=>c.party(i,options)));
   const i=people.indexOf(ethers.getAddress(account));
   if(i<0||await c.cancelled(options)||!(Number(await c.submitted(options))&(1<<i))){skipped++;continue}
   const closed=await c.closed(options);
   const handles=await Promise.all([c.original(i,options),c.due(i,options)]);
   if(run!==epoch)return;
   if(!client)client=(await import('/sdk.js')).make(wallet);
   const amounts=await client.decryption.decryptValues([...new Set(handles)].map(encryptedValue=>({encryptedValue,contractAddress:address})));
   const [before,after]=handles.map(h=>BigInt(amounts[h]));
   const group=groups.get(u.code)||{gross:0n,left:0n,u:unit(u.code)};
   const factor=10n**BigInt(group.u.digits-u.digits);
   group.gross+=before*factor;group.left+=after*factor;
   groups.set(u.code,group);
   rows.push({address,closed,before,after,u});
 }
 if((await wallet.request({method:'eth_accounts'}))[0]?.toLowerCase()!==account.toLowerCase()||run!==epoch)return;
 $('feedback').textContent=rows.length+' included · '+skipped+' excluded (legacy, unrelated, cancelled or unsubmitted). Block '+block;
 if(!rows.length)return;
 for(const {gross,left,u} of groups.values())show(gross,left,u.code+' outstanding · '+account.slice(0,8)+'…',u);
 for(const r of rows)record($('book'),link(r.address),r.closed?'Cleared':'Open',r.address+' · '+displayBill(r.before,r.u)+' → '+displayBill(r.after,r.u));
 $('erase').hidden=false;
}
$('reveal').onclick=async()=>{
 wipe();$('reveal').disabled=true;
 try{await loadTotals()}catch{$('feedback').textContent='Totals unavailable. Check Rabby, network and decryption permission, then retry.'}
 finally{$('reveal').disabled=false}
};
$('file').onchange=()=>{$('result').textContent=$('tx').textContent='';$('tx').removeAttribute('href')};
$('check').onclick=async()=>{
 const f=$('file').files[0];
 $('file').onchange();
 if(!f||f.size>4096){$('result').textContent='Select a LOOP Plus receipt under 4 KB.';return}
 $('file').disabled=$('check').disabled=true;
 $('result').textContent='Checking chain records…';
 let provider;
 try{
  const file=JSON.parse(await f.text());
  if(!['LOOP-Plus-1','LOOP-Currency-1'].includes(file.format)||file.chain!==97||!ethers.isAddress(file.address))throw Error();
  provider=new ethers.JsonRpcProvider('https://data-seed-prebsc-1-s1.bnbchain.org:8545',97);
  const artifact=await (await fetch(file.format==='LOOP-Plus-1'?'/plus.json':'/currency.json')).json();
  const expected=await clearingProof(ethers,provider,artifact,file.address,97,file.transaction);
  if(!matchesProof(expected,file))throw Error();
  $('result').textContent='Verified · '+(expected.currency||'NGN')+' · '+expected.participants+' approvals · block '+expected.block+' · '+expected.address;
  $('tx').href=explorer+'tx/'+expected.transaction;$('tx').textContent='View clearing transaction ↗';
 }catch{$('result').textContent='Not verified. Check the file and network availability.'}
 finally{provider?.destroy();$('file').disabled=$('check').disabled=false}
};
