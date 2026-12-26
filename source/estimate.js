const {JsonRpcProvider,ContractFactory,Wallet}=require("ethers");
const {abi,bytecode}=require("./artifacts/contracts/Loop.sol/Loop.json");
(async()=>{
 const rpc=new JsonRpcProvider(process.env.BSC_RPC||"https://data-seed-prebsc-1-s1.bnbchain.org:8545",97,{staticNetwork:true});
 try{
 if(BigInt(await rpc.send('eth_chainId',[]))!==97n) throw Error('wrong network');
 const accounts=Array.from({length:3},()=>Wallet.createRandom().address);
 const tx=await new ContractFactory(abi,bytecode).getDeployTransaction(accounts);
 console.log('estimated gas',String(await rpc.estimateGas(tx)));
 }finally{rpc.destroy()}
})().catch(e=>{console.error(e.message.slice(0,260));process.exitCode=1});
