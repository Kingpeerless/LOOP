const {ethers:E,fhevm}=require('hardhat');
const {FhevmType}=require('@fhevm/hardhat-plugin');
const assert=require('node:assert/strict');
const {clearingProof,matchesProof}=require('../../public/proof');
const artifact=require('../../public/plus.json');
describe('Plus',function(){
 this.timeout(180000);
 let p,c,a;
 beforeEach(async()=>{p=await E.getSigners()});
 const deploy=async n=>{
   c=await E.deployContract('LoopPlus',[p.slice(0,n).map(x=>x.address)]);
   await c.waitForDeployment();a=await c.getAddress();
 };
 async function submit(i,v){
   const x=await fhevm.createEncryptedInput(a,p[i].address).add64(BigInt(v)).encrypt();
   await (await c.connect(p[i]).submit(i,x.handles[0],x.inputProof)).wait();
 }
 const read=async(i,j)=>BigInt(await fhevm.userDecryptEuint(FhevmType.euint64,await c.due(i),a,p[j]));
 it('bounds membership and rejects duplicates',async()=>{
   for(const n of [2,7])await assert.rejects(deploy(n),/size/);
   await assert.rejects(E.deployContract('LoopPlus',[[p[0].address,p[1].address,p[0].address]]),/duplicate/);
 });
 for(const n of [3,4,5,6]) it('clears '+n+' and independently verifies receipt',async()=>{
   await deploy(n);
   for(let i=0;i<n;i++)await submit(i,100+i);
   await assert.rejects(c.connect(p[n]).approve(0,0),/wrong party/);
   for(let i=0;i<n;i++)await (await c.connect(p[i]).approve(i,0)).wait();
   for(let i=0;i<n;i++)assert.equal(await read(i,(i+1)%n),BigInt(i));
   await assert.rejects(read(0,2));
   const proof=await clearingProof(E,E.provider,artifact,a,31337);
   assert(matchesProof(proof,JSON.parse(JSON.stringify(proof))));
   for(const k in proof)assert(!matchesProof(proof,{...proof,[k]:'bad'}));
   await assert.rejects(c.dispute(0,0),/finished/);
 });
 it('reopens only the incoming bill, invalidates all prior approvals and permits correction',async()=>{
   await deploy(4);
   for(let i=0;i<4;i++)await submit(i,50);
   await c.connect(p[2]).approve(2,0);
   await assert.rejects(c.connect(p[1]).dispute(0,0),/wrong party/);
   await c.dispute(0,0);
   assert.equal(await c.approved(),0n);assert.equal(await c.submitted(),7n);
   await assert.rejects(c.approve(0,1),/incomplete/);
   await submit(3,40);
   await assert.rejects(c.approve(0,0),/stale/);
   for(let i=0;i<4;i++)await c.connect(p[i]).approve(i,1);
   assert.equal(await read(0,0),10n);
   assert.equal(await read(3,0),0n);
 });
});
