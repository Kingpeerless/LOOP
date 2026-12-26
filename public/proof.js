// Reconstruct from a trusted chain RPC. The imported file is never used as an ABI or URL.
async function clearingProof(E,provider,artifact,address,chain=97,transaction=null) {
  const addr=E.getAddress(address);
  if((await provider.getNetwork()).chainId!==BigInt(chain)) throw Error('Wrong network');
  if(await provider.getCode(addr)!==artifact.deployedBytecode) throw Error('Unexpected LOOP code');
  const c=new E.Contract(addr,artifact.abi,provider);
  const [size,revision,block,done,voided,mask]=await Promise.all([
    c.size(),c.revision(),c.clearedAt(),c.closed(),c.cancelled(),c.approved()
  ]);
  if(!done||voided||mask!==(1n<<size)-1n) throw Error('No unanimous clearing');
  const entries=await Promise.all(Array.from({length:Number(size)},(_,j)=>
    Promise.all([c.party(j),c.original(j),c.due(j)])));
  const abi=E.AbiCoder.defaultAbiCoder();
  const digest=(types,values)=>E.keccak256(abi.encode(types,values));
  let h=digest(['uint256','address','uint64','address[]'],[chain,addr,revision,entries.map(e=>e[0])]);
  const info={format:'LOOP-Plus-1'};
  if(c.interface.hasFunction('currency')){
    info.format='LOOP-Currency-1';
    info.currency=await c.currency();
    info.decimals=Number(await c.decimals());
    h=digest(['uint256','address','uint64','address[]','string','uint8'],
      [chain,addr,revision,entries.map(e=>e[0]),info.currency,info.decimals]);
  }
  for(const [,before,after] of entries) h=digest(['bytes32','bytes32','bytes32'],[h,before,after]);
  let logs;
  if(transaction===null){
    try{
      logs=await c.queryFilter(c.filters.Cleared(h),Number(block),Number(block));
    }catch{
      const b=await provider.getBlock(Number(block),true);
      const candidates=b.prefetchedTransactions.filter(t=>t.to===addr);
      logs=[];
      for(const t of candidates){
        const receipt=await provider.getTransactionReceipt(t.hash);
        if(receipt)logs.push(...receipt.logs.filter(matches));
      }
    }
  }else{
    if(!E.isHexString(transaction,32))throw Error('Invalid transaction');
    const receipt=await provider.getTransactionReceipt(transaction);
    logs=receipt?receipt.logs.filter(matches):[];
  }
  function matches(l){
    return l.address===addr && l.topics[0]===c.interface.getEvent('Cleared').topicHash && l.topics[1]===h;
  }
  if(logs.length!==1||logs[0].removed) throw Error('Missing clearing event');
  const log=logs[0], tx=await provider.getTransactionReceipt(log.transactionHash);
  if(!tx||tx.status!==1||tx.blockHash!==log.blockHash||tx.blockNumber!==Number(block))
    throw Error('Unconfirmed transaction');
  return {...info,chain,address:addr,participants:Number(size),revision:String(revision),
    block:Number(block),blockHash:log.blockHash,transaction:log.transactionHash,commitment:h};
}
function matchesProof(expected,file){
  return !!file && Object.keys(expected).length===Object.keys(file).length &&
    Object.keys(expected).every(k=>expected[k]===file[k]);
}
if(typeof module!=='undefined')module.exports={clearingProof,matchesProof};
