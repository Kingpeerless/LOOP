const {ethers,fhevm}=require("hardhat");
const {FhevmType}=require("@fhevm/hardhat-plugin");
const assert=require("node:assert/strict");
describe("LOOP",function(){
 this.timeout(90000);
 let p,c,a;
 beforeEach(async()=>{
  p=(await ethers.getSigners()).slice(0,4);
  c=await ethers.deployContract("Loop",[p.slice(0,3).map(x=>x.address)]);
  await c.waitForDeployment(); a=await c.getAddress();
 });
 async function submit(i,n){
  const enc=await fhevm.createEncryptedInput(a,p[i].address).add64(n).encrypt();
  await (await c.connect(p[i]).submit(i,enc.handles[0],enc.inputProof)).wait();
 }
 async function read(i,j){
  return BigInt(await fhevm.userDecryptEuint(FhevmType.euint64,await c.due(i),a,p[j]));
 }
 async function approve(i){await (await c.connect(p[i]).approve(i)).wait()}
 for(const amounts of [[500000n,400000n,300000n],[0n,2n,8n],[9n,9n,9n],[2n**64n-1n,4n,9n]]){
  it('preserves net positions '+amounts,async()=>{
   for(let i=0;i<3;i++) await submit(i,amounts[i]);
   await approve(1); await approve(0);
   assert.equal(await c.closed(),false);
   await approve(2); assert.equal(await c.closed(),true);
   let r=[];
   for(let i=0;i<3;i++) r.push(await read(i,i));
   assert(r.includes(0n));
   for(let i=0;i<3;i++){
    const j=(i+2)%3;
    assert.equal(r[j]-r[i],amounts[j]-amounts[i]);
   }
   await assert.rejects(approve(0),/finished/);
  });
 }
 it('limits invoice access to its counterparties',async()=>{
  await submit(0,50n);
  assert.equal(await read(0,1),50n);
  await assert.rejects(read(0,2),/allow|authoriz|permission|ACL/i);
 });
 it('rejects incomplete cycles, edits, strangers and cancelled rounds',async()=>{
  await submit(0,10n);
  await assert.rejects(approve(1),/incomplete/);
  await assert.rejects(submit(0,999n),/locked/);
  await assert.rejects(c.connect(p[3]).cancel(1),/wrong party/);
  await submit(1,5n); await submit(2,1n);
  await approve(1); await assert.rejects(approve(1),/already approved/);
  await (await c.connect(p[2]).cancel(2)).wait();
  await assert.rejects(approve(0),/finished/);
 });
});
