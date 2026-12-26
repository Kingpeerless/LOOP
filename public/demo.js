const q=s=>document.querySelector(s), fields=[...document.querySelectorAll('input')], out=q('#results');
const choice=picker('unit',update);
const sliders=fields.map((field,i)=>{
 const slider=document.createElement('input');
 slider.type='range';slider.min=0;slider.max=1000000;slider.step=1000;
 slider.setAttribute('aria-label',defaultNames[i]+' invoice');
 field.parentNode.after(slider);
 slider.oninput=()=>{field.value=Number(slider.value).toFixed(unit(choice.value).digits);update()};
 field.oninput=update;
 return slider
});
function update(){
 const u=unit(choice.value),money=n=>displayBill(n,u);
 const v=fields.map(f=>parseBill(f.value,u));
 const invalid=v.map(n=>n===null);
 fields.forEach((f,j)=>f.setAttribute('aria-invalid',invalid[j]));
 let guide=q('#guide');
 if(!guide){guide=document.createElement('div');guide.id='guide';out.after(guide)}
 guide.replaceChildren();
 out.replaceChildren();q('#chart').hidden=invalid.some(Boolean);
 if(q('#chart').hidden){
 q('#savings').textContent='Check the invoices';q('#summary').textContent='Use positive amounts or zero with up to '+u.digits+' decimal places.';return
 }
 const m=v.reduce((a,b)=>a<b?a:b),sum=v.reduce((a,b)=>a+b),pct=sum?Number((30000n*m+sum/2n)/sum)/100:0;
 settlementGuide(guide,v.map((n,j)=>({from:defaultNames[j],to:defaultNames[(j+1)%3],amount:n-m,unit:u})));
 q('#savings').textContent=money(m*3n)+' offset';
 q('#pct').textContent=Number(pct.toFixed(1))+'% offset';
 q('#left').textContent=money(sum-3n*m)+' left';
 q('.meter i').style.width=pct+'%';
 q('#summary').textContent='Of '+money(sum)+' owed, each business can offset '+money(m)+' against what it is owed.';
 v.forEach((n,j)=>{
 const slider=sliders[j];
 const approx=Number(fields[j].value);
 slider.max=Math.max(1000000,Math.ceil(approx/100000)*100000);slider.step=approx%1000?'any':1000;slider.value=approx;
 slider.style.setProperty('--filled',(100*approx/slider.max)+'%');
 slider.setAttribute('aria-valuetext',money(n));
 const row=document.createElement('div'),b=document.createElement('b'),d=document.createElement('span'),old=document.createElement('span');
 b.textContent=money(n-m);old.textContent=money(n)+' → ';old.className='old';d.append(old,b);
 row.className='result';row.append(defaultNames[j],d);out.append(row)
 });
}
for(const [id,values] of Object.entries({reset:[500000,400000,300000],equal:[400000,400000,400000],broken:[500000,400000,0]})){
 q('#'+id).onclick=()=>{fields.forEach((f,i)=>f.value=values[i]);update()}
}
update()
