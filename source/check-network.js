const {JsonRpcProvider}=require("ethers");
async function check(){
 const rpc=new JsonRpcProvider(process.env.BSC_RPC||'https://data-seed-prebsc-1-s1.bnbchain.org:8545',97,{staticNetwork:true});
 try{
 if(BigInt(await rpc.send("eth_chainId",[]))!==97n) throw Error("Expected BSC testnet");
 for(const [,name,address] of require("fs").readFileSync('contracts/Loop.sol','utf8').matchAll(/(\w+Address):(0x[\da-fA-F]{40})/g)){
 if(await rpc.getCode(address)==='0x') throw Error('No code for '+name);
 console.log(name,address,'code present');
 }
 }finally{rpc.destroy()}
}
check().catch(e=>{console.error(e.message);process.exitCode=1});
