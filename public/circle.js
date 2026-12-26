window.addEventListener('hashchange',()=>location.reload());
const $=id=>document.getElementById(id);
let address;
try{
 address=ethers.getAddress(params.has('circle')?params.get('circle'):original);
 if(address===ethers.ZeroAddress)throw Error();
}catch{
 $('review').hidden=$('invite').hidden=true;
 $('status').textContent='Invalid circle address. Return to Open app and check the invite.';
 $('title').textContent='Invalid invite';
 $('intro').textContent='No wallet request was sent.';
} 
if(address){
let names=defaultNames;
if(address!==original){
 names=['Business A','Business B','Business C'];
 try{
  const labels=JSON.parse(params.get('labels'));
  if(validLabels(labels))names=labels
 }catch{}
}
$('address').href=explorer+'address/'+address;
$('address').textContent=address+' →';
$('invite').onclick=async()=>{
 const href=new URL(link(address,names),location.href).href;
 try{await navigator.clipboard.writeText(href);$('invite').textContent='Copied'}catch{prompt('Copy this invite',href)}
};
const wallet=window.ethereum;
let c,who,i,parties,submitted,approved,closed,cancelled,sdk,busy=false,verified=false;
const say=t=>$('status').textContent=t;
const fmt=n=>'₦'+BigInt(n).toLocaleString('en-NG');
const has=(mask,j)=>!!(mask&(1<<j));
const short=a=>a.slice(0,6)+'…'+a.slice(-4);
let ready=false,reviewEpoch=0;
function lock(){
 ready=false;
 for(const id of ['send','cancel','entry','review'])$(id).hidden=true;
 $('refresh').hidden=false;
}
function hide(){
 reviewEpoch++;
 verified=false;
 $('values').replaceChildren();$('values').hidden=true;
 $('send').hidden=true;
}
async function check(){
 const chain=await wallet.request({method:'eth_chainId'});
 const accounts=await wallet.request({method:'eth_accounts'});
 if(BigInt(chain)!==97n||accounts[0]?.toLowerCase()!==who.toLowerCase())throw Error('Account or network changed. Reload to reconnect.');
}
async function connect(){
 if(!wallet)throw Error('Open LOOP in a browser with Rabby installed.');
 const onTestnet=async()=>BigInt(await wallet.request({method:'eth_chainId'}))===97n;
 {
   
   $('status').textContent='Connect your account in your wallet.';
   await wallet.request({method:'eth_requestAccounts'});
   if(!await onTestnet()){
     $('status').textContent='Approve the switch to BSC testnet (97) in your wallet.';
     const switchChain=()=>wallet.request({method:'wallet_switchEthereumChain',params:[{chainId:'0x61'}]});
     try{await switchChain()}catch(error){
       if(Number(error.code)!==4902)throw error;
       $('status').textContent='Approve adding BSC testnet (97) in your wallet.';
       await wallet.request({method:'wallet_addEthereumChain',params:[{
         chainId:'0x61',chainName:'BNB Smart Chain Testnet',
         nativeCurrency:{name:'Test BNB',symbol:'tBNB',decimals:18},
         rpcUrls:['https://data-seed-prebsc-1-s1.bnbchain.org:8545'],
         blockExplorerUrls:['https://testnet.bscscan.com']
       }]});
       if(!await onTestnet())await switchChain();
     }
   }
 }
 if(!await onTestnet())throw Error('Switch to BSC testnet (97) and estimate again.');
 const provider=new ethers.BrowserProvider(wallet);
 const signer=await provider.getSigner();
 const {abi,deployedBytecode}=await (await fetch('/contract.json')).json();
 if(await provider.getCode(address)!==deployedBytecode)throw Error('The contract does not match this build. No action taken.');
 const contract=new ethers.Contract(address,abi,signer);
 parties=await Promise.all(names.map((_,j)=>contract.party(j)));
 $('members').replaceChildren();
 parties.forEach((a,j)=>record($('members'),explorer+'address/'+a,'ABC'[j]+' · '+names[j],a));
 i=parties.indexOf(signer.address);
 if(i<0)throw Error('Choose a registered participant in Rabby and reconnect.');
 who=signer.address;c=contract;
 for(const event of ['accountsChanged','chainChanged'])wallet.on?.(event,()=>{hide();location.reload()});
 await refresh();
}
async function refresh(){
 hide();lock();await check();
 const data=await Promise.all([c.submitted(),c.approved(),c.closed(),c.cancelled()]);
 [submitted,approved,closed,cancelled]=[Number(data[0]),Number(data[1]),...data.slice(2)];
 await check();ready=true;
 remember(address,names,null,null,closed?'Cleared':cancelled?'Cancelled':submitted===7?'Awaiting approvals':'Collecting invoices');
 $('title').textContent=names[i];
 const count=mask=>[0,1,2].filter(j=>has(mask,j)).length;
 $('progress').hidden=false;
 $('progress').replaceChildren();
 for(const [label,value] of [['Invoices',count(submitted)],['Approvals',count(approved)]]){
  const box=document.createElement('div');
  box.textContent=label+' · '+value+'/3';
  for(let j=0;j<3;j++){const mark=document.createElement('i');if(j<value)mark.className='on';box.append(mark)}
  $('progress').append(box);
 }
 $('intro').textContent=short(who)+'  /  '+(cancelled?'Circle cancelled':closed?'Clearing complete':'You owe '+names[(i+1)%3]+'. '+names[(i+2)%3]+' owes you.');
 $('roster').replaceChildren();
 parties.forEach((a,j)=>{
 const row=document.createElement('div');row.className='row';row.title=a;
 const label=document.createElement('strong'),state=document.createElement('small');
 label.textContent=names[j]+(i===j?' · You':'');
 state.textContent=closed?'Cleared':cancelled?'Cancelled':has(approved,j)?'Approved':has(submitted,j)?'Submitted':'Waiting';
 row.append(label,state);$('roster').append(row);
 });
 $('refresh').hidden=false;$('cancel').hidden=closed||cancelled;
 $('entry').hidden=cancelled||closed||has(submitted,i);
 $('review').hidden=cancelled||(has(submitted,i)&&submitted!==7);
 $('review').textContent=closed?'Reveal remaining balances':submitted===7?'Review both invoices':'Encrypt & submit';
 say(cancelled?'No clearing took place.':closed?'All parties approved. Reveal your two updated balances.':submitted===7?'Decrypt and check both amounts before approving.':has(submitted,i)?'Waiting for all three invoices. Refresh after other submissions.':'Use a synthetic amount. Once submitted, it cannot be edited.');
}
async function cryptoClient(){
 if(!sdk)sdk=(await import('/sdk.js')).make(wallet);
 return sdk;
}
async function transact(method,args){
 await check();
 if(!ready)throw Error('Refresh the circle before continuing.');
 const live=await Promise.all([c.submitted(),c.approved(),c.closed(),c.cancelled()]);
 if(Number(live[0])!==submitted||Number(live[1])!==approved||live[2]||live[3]){
  await refresh();say('The circle changed. Check its new status before continuing.');return
 }
 await check();
 if(method==='approve'&&!verified)throw Error('Review the amounts again.');
 const tx=await c[method](...args,{chainId:97});
 hide();lock();$('amount').value='';
 $('receipt').href='https://testnet.bscscan.com/tx/'+tx.hash;
 $('receipt').textContent='View last transaction →';
 say('Waiting for confirmation. Do not resubmit.');
 try{await tx.wait()}catch{
 throw Error('Confirmation unavailable. Check the linked transaction before retrying.')
 }
 remember(address,names,tx.hash,names[i]+' · '+method);$('amount').value='';await refresh();
}
async function next(){
 if(!c)return connect();
 if(!ready)return refresh();
 await check();
 if(!has(submitted,i)){
 const n=$('amount').value.trim();
 if(!/^[1-9][0-9]{0,19}$/.test(n)||BigInt(n)>=2n**64n)throw Error('Enter a positive whole number below 2⁶⁴.');
 if(!confirm('Submit '+fmt(n)+' owed to '+names[(i+1)%3]+'? This test invoice cannot be edited.'))return;
 say('Encrypting locally. The first key download can take a minute.');
 const out=await (await cryptoClient()).encrypt({contractAddress:address,userAddress:who,values:[{type:'euint64',value:BigInt(n)}]});
 say('Review the encrypted submission in Rabby.');
 return transact('submit',[i,out.encryptedValues[0],out.inputProof]);
 }
 hide();const epoch=reviewEpoch;say('Review the one-day decryption permission in Rabby.');
 const handles=await Promise.all([c.due(i),c.due((i+2)%3)]);
 const amounts=await (await cryptoClient()).decryption.decryptValues(handles.map(encryptedValue=>({encryptedValue,contractAddress:address})));
 await check();
 if(await c.closed()!==closed||await c.cancelled())return refresh();
 await check();if(epoch!==reviewEpoch)return;
 const lines=handles.map((h,j)=>{
 const row=document.createElement('div');
 row.textContent=(j?names[(i+2)%3]+' owes you':'You owe '+names[(i+1)%3])+' · '+fmt(amounts[h]);return row;
 });
 $('values').replaceChildren(...lines);$('values').hidden=false;
 verified=true;$('send').hidden=closed||has(approved,i);
 say(closed?'Remaining obligations after clearing.':has(approved,i)?'You have already approved.':'Check both invoices. The third approval clears the circle.');
}
function bind(id,fn){
 $(id).onclick=async()=>{
 if(busy)return;
 busy=true;const buttons=document.querySelectorAll('aside button');
 buttons.forEach(b=>b.disabled=true);
 try{await fn()}catch(e){
 hide();say(Number(e.code)===4001?'Wallet request declined.':String(e.shortMessage||e.message||'Request failed').slice(0,170)+' · Check the wallet and refresh before retrying.');
 if(c)$('refresh').hidden=false;
 }finally{busy=false;buttons.forEach(b=>b.disabled=false)}
 };
}
bind('review',next);bind('refresh',refresh);
bind('send',async()=>{if(verified&&confirm('Approve both invoices and authorize clearing when everyone agrees?'))await transact('approve',[i])});
bind('cancel',async()=>{if(confirm('Permanently cancel this circle for all three businesses? A new deployment will be required.'))await transact('cancel',[i])});

setInterval(async()=>{
 if(!ready||!c||busy||verified||closed||cancelled||document.hidden)return;
 busy=true;
 try{
 const state=await Promise.all([c.submitted(),c.approved(),c.cancelled()]);
 if(Number(state[0])!==submitted||Number(state[1])!==approved||state[2])await refresh();
 }catch{say('Live refresh unavailable. Check your connection and refresh.')}
 finally{busy=false}
},30000);
const exportBtn=document.createElement('button');
exportBtn.textContent='Save public status';
$('invite').after(exportBtn);
exportBtn.onclick=async()=>{
 if(!c)return say('Connect a registered wallet first.');
 try{
 const block=await c.runner.provider.getBlockNumber();
 const [sub,app,done,voided]=await Promise.all(['submitted','approved','closed','cancelled'].map(k=>c[k]({blockTag:block})));
 download('LOOP-'+address,{chainId:97,address,block,parties:parties.map((wallet,j)=>({wallet,submitted:has(Number(sub),j),approved:has(Number(app),j)})),closed:done,cancelled:voided,explorer:explorer+'address/'+address});
 }catch{say('Could not read a consistent snapshot. Retry after checking Rabby.')}
}

function conceal(){
 hide();$('amount').value='';
 if(c)say('Private values hidden. Refresh to check the latest status.');
}
window.addEventListener('pagehide',conceal);
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
const concealButton=document.createElement('button');
concealButton.textContent='Hide amounts';
concealButton.onclick=conceal;
$('values').after(concealButton);
function syncButton(){concealButton.hidden=$('values').hidden}
new MutationObserver(syncButton).observe($('values'),{attributes:true,attributeFilter:['hidden']});
syncButton();
}
