const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
canvas.width=canvas.height=1100;ctx.scale(2,2);
let paused=false;let x=0,y=0,px=0,py=0,last=-100;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
canvas.onpointermove=e=>{x=e.offsetX/canvas.clientWidth-.5;y=e.offsetY/canvas.clientHeight-.5};
canvas.onpointerleave=()=>{x=y=0};
function frame(ms){
 if(!paused&&!still)requestAnimationFrame(frame);
 if(ms-last<55||canvas.getBoundingClientRect().bottom<0)return;
 last=ms;px+=(x-px)*.1;py+=(y-py)*.1;
 ctx.clearRect(0,0,550,550);
 const t=ms*.00023,pi=Math.PI;
 ctx.globalCompositeOperation='lighter';
 for(let k=0;k<94;k++){
  const f=k*pi/47;
  ctx.beginPath();
  for(let j=0;j<=220;j++){
   let a=j*pi/110,b=f+4*a+t,z=Math.sin(b),r=159+44*Math.cos(b)+30*Math.cos(a*4+t*.6)+14*Math.sin(b+4*a);
   let u=r*Math.sin(a)+z*27,w=-r*Math.cos(a)+z*35;
   ctx.lineTo(275+u+px*z*35,278+w+py*z*35)
  }
  ctx.lineWidth=k%9===0?1.3:.8;ctx.strokeStyle='hsla('+(13+10*Math.sin(f))+',98%,'+(45+16*Math.cos(f))+'%,.53)';ctx.stroke();
 }
 ctx.globalCompositeOperation='source-over';
}
frame(0)
const motion=document.querySelector('#motion');
motion.hidden=still;
motion.onclick=()=>{
 paused=!paused;motion.classList.toggle('paused',paused);
 motion.textContent=paused?'':' ';
 motion.setAttribute('aria-label',paused?'Play animation':'Pause animation');
 if(!paused)requestAnimationFrame(frame)
};
const chips=[...document.querySelectorAll('.tag')];
chips.forEach((item,j)=>{
 item.onclick=()=>{
 const active=item.getAttribute('aria-pressed')==='true';
 chips.forEach(b=>b.setAttribute('aria-pressed',String(!active&&b===item)));
 const label=document.querySelector('.focus');
 label.querySelector('strong').textContent=active?'77.42%':['₦200k','₦100k','₦0','₦50k'][j];
 label.querySelector('small').textContent=active?'Debt offset':'Owed after';
 }
})
