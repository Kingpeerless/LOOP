const {ethers:E,fhevm}=require('hardhat');
const {FhevmType}=require('@fhevm/hardhat-plugin');
const assert=require('node:assert/strict');
const {codes,unit,parseBill,displayBill,legacyUnit}=require('../../public/units');
const {clearingProof,matchesProof}=require('../../public/proof');
const artifact=require('../../public/currency.json');
describe('Currency',function(){
 this.timeout(120000);
 it('matches all precisions, enforces bounds and preserves legacy NGN',async()=>{
  const people=(await E.getSigners()).slice(0,3).map(x=>x.address);
  for(const code of codes){
   const c=await E.deployContract('LoopCurrency',[people,code]);
   assert.equal(await c.currency(),code);
   assert.equal(Number(await c.decimals()),unit(code).digits);
  }
  await assert.rejects(E.deployContract('LoopCurrency',[people,'XYZ']),/unit/);
  assert.equal(displayBill(350000n,legacyUnit),'₦350,000');
  assert.equal(parseBill('184467440737095516.15',unit('USD')),2n**64n-1n);
  for(const invalid of ['1.234','184467440737095516.16','-1','1e2',''])assert.equal(parseBill(invalid,unit('USD')),null);
 });
 for(const code of ['USD','USDC'])it('exact '+code+' clearing and receipt',async()=>{
  const p=(await E.getSigners()).slice(0,4);
  const c=await E.deployContract('LoopCurrency',[p.map(x=>x.address),code]);
  const addr=await c.getAddress();
  const vals=['12.34','8.01','10.02',code==='USD'?'8.02':'8.010001'].map(x=>parseBill(x,unit(code)));
  for(let i=0;i<4;i++){
   const x=await fhevm.createEncryptedInput(addr,p[i].address).add64(vals[i]).encrypt();
   await c.connect(p[i]).submit(i,x.handles[0],x.inputProof);
  }
  for(let i=0;i<4;i++)await c.connect(p[i]).approve(i,0);
  for(let i=0;i<4;i++)assert.equal(BigInt(await fhevm.userDecryptEuint(FhevmType.euint64,await c.due(i),addr,p[i])),vals[i]-vals[1]);
  const r=await clearingProof(E,E.provider,artifact,addr,31337);
  assert.equal(r.currency,code);
  assert(!matchesProof(r,{...r,currency:'EUR'}));
 });
});
