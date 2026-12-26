const codes=['NGN','USD','EUR','GBP','GHS','KES','INR','BRL','USDT','USDC'];
const legacyUnit={code:'NGN',digits:0};
function unit(code){
 if(!codes.includes(code))throw Error('Unknown invoice unit.');
 return {code,digits:['USDT','USDC'].includes(code)?6:2};
}
function parseBill(value,u){
 const s=String(value);
 if(!/^\d{1,20}(?:\.\d{1,6})?$/.test(s))return null;
 const [a,b='']=s.split('.');
 if(b.length>u.digits)return null;
 const n=BigInt(a+b.padEnd(u.digits,'0'));
 return n<2n**64n?n:null;
}
function displayBill(amount,u){
 const n=BigInt(amount),base=10n**BigInt(u.digits);
 const whole=(n/base).toLocaleString('en-US');
 const tail=(n%base).toString().padStart(u.digits,'0');
 return (u.code==='NGN'?'₦':u.code+' ')+whole+(n%base?'.'+tail:'');
}
function picker(id,onchange){
 const s=document.getElementById(id);
 for(const c of codes)s.add(new Option(c,c));
 s.onchange=onchange;
 return s;
}
async function chainUnit(c,options={}){
 const u=unit(await c.currency(options));
 if(Number(await c.decimals(options))!==u.digits)throw Error('Unexpected invoice precision');
 return u;
}
if(typeof module!=='undefined')module.exports={codes,unit,parseBill,displayBill,legacyUnit};
