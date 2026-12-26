const original='0x975b71e065E87EBd4faFB06571023569b781B743';
const explorer='https://testnet.bscscan.com/';
const params=new URLSearchParams(location.hash.slice(1));
const defaultNames=['Restaurant','Farmer','Logistics'];
function link(addr,labels){return 'desk.html#'+new URLSearchParams({circle:addr,...(labels?{labels:JSON.stringify(labels)}:{})})}
function local(){try{const rows=JSON.parse(localStorage.getItem('loop.v2')||'[]');return rows.filter(r=>r&&ethers.isAddress(r.addr)&&validLabels(r.labels)&&Array.isArray(r.events)&&r.events.every(e=>e&&/^0x[a-f0-9]{64}$/i.test(e.tx)&&typeof e.step==='string'))}catch{return []}}
function remember(addr,labels,tx,step,state){
 const all=local(),prev=all.find(r=>r.addr===addr)||{addr,events:[]};
 prev.labels=labels;prev.state=state||prev.state||'Created';
 if(tx&&!prev.events.some(r=>r.tx===tx))prev.events.unshift({tx,step});
 try{localStorage.setItem('loop.v2',JSON.stringify([prev,...all.filter(r=>r.addr!==addr)].slice(0,50)))}catch{}
}
function record(el,url,label,info){
 const a=document.createElement('a');a.className='record';a.href=url;
 const d=document.createElement('div'),s=document.createElement('span');d.textContent=label;s.textContent=info;d.append(s);a.append(d,'→');el.append(a)
}
function historyList(){
 const target=document.getElementById('recent');
 for(const r of local()){
 if(!ethers.isAddress(r.addr))continue;
 record(target,link(r.addr,r.labels),r.labels.join(' / '),r.state+' · '+r.addr.slice(0,10)+'…');
 for(const e of r.events)record(target,explorer+'tx/'+e.tx,e.step,e.tx.slice(0,16)+'…');
 }
 if(!target.children.length)target.textContent='Your connected circles will appear here on this device.'
}
function download(name,data){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
 a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function validLabels(list){
 return Array.isArray(list)&&list.length>=3&&list.length<=6&&list.every(s=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<=24&&!/[\p{Cc}\p{Cf}]/u.test(s))&&new Set(list.map(s=>s.normalize('NFKC').toLowerCase())).size===list.length;
}
