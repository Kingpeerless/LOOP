const q=s=>document.querySelector(s), fields=[...document.querySelectorAll('input')], out=q('#results');
const money=n=>'₦'+n.toLocaleString('en-US');
const sliders=fields.map((field,i)=>{
 const slider=document.createElement('input');
 slider.type='range';slider.min=0;slider.max=1000000;slider.step=1000;
 slider.setAttribute('aria-label',defaultNames[i]+' invoice');
 field.parentNode.after(slider);
 slider.oninput=()=>{field.value=slider.value;update()};
 field.oninput=update;
 return slider
});
function update(){
 const v=fields.map(f=>Number(f.value));
 const invalid=fields.map(f=>!/^\d{1,12}$/.test(f.value));
 fields.forEach((f,j)=>f.setAttribute('aria-invalid',invalid[j]));
 out.replaceChildren();q('#chart').hidden=invalid.some(Boolean);
 if(q('#chart').hidden){
 q('#savings').textContent='Check the invoices';q('#summary').textContent='Enter a nonnegative whole number for each invoice.';return
 }
 const m=Math.min(...v),sum=v.reduce((a,b)=>a+b),pct=sum?300*m/sum:0;
 q('#savings').textContent=money(m*3)+' offset';
 q('#pct').textContent=Number(pct.toFixed(1))+'% offset';
 q('#left').textContent=money(sum-3*m)+' left';
 q('.meter i').style.width=pct+'%';
 q('#summary').textContent='Of '+money(sum)+' owed, each business can offset '+money(m)+' against what it is owed.';
 v.forEach((n,j)=>{
 const slider=sliders[j];
 slider.max=Math.max(1000000,Math.ceil(n/100000)*100000);slider.step=n%1000?1:1000;slider.value=n;
 slider.style.setProperty('--filled',(100*n/slider.max)+'%');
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
