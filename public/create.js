const $=id=>document.getElementById(id), fields=[...document.querySelectorAll('.addr')];
let plan,hash;
const units=picker('unit',()=>{reset();$('status').textContent='Currency changed. Estimate again.'});
function reset(){plan=null;$('send').disabled=true}
document.querySelectorAll('input').forEach(x=>x.oninput=()=>{reset();$('status').textContent='Review all addresses before connecting.'});
for(const e of ['chainChanged','accountsChanged'])window.ethereum?.on?.(e,reset);

function resize(delta=0){
 if(delta===1&&fields.length<6){
   const row=fields[0].closest('label').cloneNode(true);
   const key='ABCDEF'[fields.length];
   row.querySelector('.name').value='Business '+key;
   row.querySelector('.addr').value='';
   for(const el of row.querySelectorAll('input')){
     el.setAttribute('aria-label',el.getAttribute('aria-label').slice(0,-1)+key);
     el.oninput=reset;
   }
   $('add').parentNode.before(row);
   fields.push(row.querySelector('.addr'));
 }else if(delta===-1&&fields.length>3)fields.pop().closest('label').remove();
 fields.forEach((el,i)=>el.closest('label').firstChild.textContent='ABCDEF'[i]+' / owes '+'ABCDEF'[(i+1)%fields.length]);
 $('add').disabled=fields.length>=6;
 $('remove').disabled=fields.length<=3;
 reset();
}
resize();
$('add').onclick=()=>resize(1);
$('remove').onclick=()=>resize(-1);
async function run(send){
 units.disabled=true;const selected=units.value;
 $('add').disabled=$('remove').disabled=true;
 $('review').disabled=$('send').disabled=true;
 document.querySelectorAll('input').forEach(x=>x.disabled=true);
 try{
 const labels=Array.from(document.querySelectorAll('.name'),f=>f.value.trim());
 if(!validLabels(labels))throw Error('Give each business a distinct label.');
 const p=fields.map(x=>ethers.getAddress(x.value.trim()));
 if(new Set(p).size!==fields.length||p.includes(ethers.ZeroAddress))throw Error('Use different nonzero addresses.');
 if(!window.ethereum)throw Error('No browser wallet detected.');
 const wallet=window.ethereum;
 const onTestnet=async()=>BigInt(await wallet.request({method:'eth_chainId'}))===97n;
 if(!send){
   plan=null;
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
 const {abi,bytecode}=await (await fetch('/currency.json')).json();
 const tx=await new ethers.ContractFactory(abi,bytecode).getDeployTransaction(p,selected);
 const id=signer.address+tx.data+JSON.stringify(labels);
 if(!send){
 const gas=await signer.estimateGas(tx);
 const bal=await provider.getBalance(signer.address);
 $('status').textContent=selected+' · Signer '+signer.address+'\nBalance '+ethers.formatEther(bal)+' tBNB\nEstimated gas '+gas+' units. Check fees in wallet.';
 if(!bal)throw Error('The signer needs testnet tBNB for gas.');
 plan=id;
 }else{
 if(plan!==id)throw Error('Review the circle again.');
 const sent=await signer.sendTransaction({...tx,chainId:97});
 hash=sent.hash;
 $('receipt').href='https://testnet.bscscan.com/tx/'+hash;
 $('receipt').textContent='View transaction on BscScan';
 $('status').textContent='Waiting for confirmation…';
 const r=await sent.wait();
 const c=new ethers.Contract(r.contractAddress,abi,provider);
 for(let i=0;i<p.length;i++)if(await c.party(i)!==p[i])throw Error('Party mismatch');
 if((await chainUnit(c)).code!==selected)throw Error('Unexpected currency');
 remember(r.contractAddress,labels,hash,'Deployment');
 $('open').href=link(r.contractAddress,labels);$('open').hidden=false;
 $('status').textContent='Deployed and all addresses verified. Save this contract address.\n'+r.contractAddress;
 }
 }catch(e){reset();$('status').textContent=(hash?'Check the submitted transaction before retrying. ':'')+(Number(e.code)===4001?'Wallet request declined. Click Connect & estimate to retry.': [4200,-32601].includes(Number(e.code))?'Switch to BSC testnet (97) manually in your wallet and retry.':e.shortMessage||e.message)}
 finally{units.disabled=!!hash;$("add").disabled=!!hash||fields.length>=6;$("remove").disabled=!!hash||fields.length<=3;$('review').disabled=!!hash;$('send').disabled=!plan||!!hash;document.querySelectorAll('input').forEach(x=>x.disabled=!!hash)}
}
$('review').onclick=()=>run(false);$('send').onclick=()=>run(true);
