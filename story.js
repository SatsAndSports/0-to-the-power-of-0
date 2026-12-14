const $ = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const blue='#68baff', orange='#ffab6e', mint='#70efc9';
const sections=[...document.querySelectorAll('section')];
sections.forEach((s,j)=>{
  const name=`0${j+1}　${s.dataset.name}`;
  for(const id of ['menu','dots']){
    const a=document.createElement('a');
    a.href='#'+s.id;
    a.title=name;
    a.setAttribute('aria-label',name);
    if(id==='menu')a.textContent=name;
    $(id).append(a);
  }
  if(j)s.firstElementChild.insertAdjacentHTML('afterbegin',`<div class="eyebrow">Chapter 0${j+1}</div>`);
});
function showMenu(open){
  $('menu').hidden=!open;
  $('chapters').setAttribute('aria-expanded',open);
}
document.addEventListener('click',e=>showMenu($('chapters').contains(e.target)&&$('menu').hidden));
document.addEventListener('keydown',e=>{if(e.key==='Escape')showMenu(false)});
let audio;
$('sound').onclick=()=>{
  if(!audio){
    audio=new AudioContext();
    [146.83,220,293.66,369.99,440.4].forEach((f,j)=>{
      const tone=audio.createOscillator(),gain=audio.createGain(),pulse=audio.createOscillator(),depth=audio.createGain();
      tone.frequency.value=f;
      gain.gain.value=.021;
      pulse.frequency.value=.035+j*.014;
      depth.gain.value=.016;
      pulse.connect(depth).connect(gain.gain);
      tone.connect(gain).connect(audio.destination);
      pulse.start();tone.start();
    });
  }
  const on=$('sound').getAttribute('aria-pressed')==='false';
  $('sound').setAttribute('aria-pressed',on);
  on?audio.resume():audio.suspend();
};
for(const b of $('choices').children)b.onclick=()=>{
  for(const other of $('choices').children)other.setAttribute('aria-pressed',b===other);
  $('feedback').textContent='Let’s test that idea. Scroll down to begin.';
  $('recap').textContent=`Your first thought was “${b.textContent}”. Has it changed?`;
};

function canvas(id){
  const el=$(id),d=Math.min(2,devicePixelRatio),w=el.clientWidth,h=el.clientHeight;
  if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){
    el.width=Math.round(w*d);el.height=Math.round(h*d);
  }
  const c=el.getContext('2d');
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  return {c,w,h};
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function glow(c,x,y,r,color,alpha){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,`rgba(${color},${alpha})`);g.addColorStop(1,`rgba(${color},0)`);
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
const stars=Array.from({length:660},()=>[Math.random(),Math.random(),Math.random()]);
function sky(t){
  const {c,w,h}=canvas('waves');
  c.save();
  for(let x=w/2%32;x<w;x+=32)for(let y=16;y<h;y+=32)c.fillStyle='#b0bfff17',c.fillRect(x,y,1,1);
  c.globalCompositeOperation='lighter';
  for(let [x,y,a] of stars){
    if(Math.abs(x-.5)<(w<600?.35:.2)&&y>.2&&y<.8)continue;
    const color=x<.5?'81,163,255':'255,157,94';
    if(a>.945)glow(c,x*w,y*h,a*10,color,.23);
    dot(c,x*w,y*h,.35+a**6*1.35,`rgba(${color},${.24+a*.38+.2*Math.sin(t*2+72*y)})`);
  }
  for(let side=0;side<2;side++){
    c.save();if(side){c.translate(w,0);c.scale(-1,1)}
    const rgb=side?'255,112,42':'36,133,255',light=side?'255,165,83':'68,176,255';
    const size=w<600?.39:.46;
    const point=(u,v)=>{
      const phase=t*.58+side*2;
      const y=.53+.24*u+.12*Math.sin(6*u-1.6+side*.36+.18*Math.sin(phase))
        +v*(.18*Math.cos(5*u+.15)+.045)+.055*Math.sin(v*3.3+u*7+phase*.6)*(.9-u*.7);
      return [u*w*size,h*y];
    };
    glow(c,0,h*.54,Math.min(w*.35,h*.55),rgb,.14);
    const grad=c.createLinearGradient(0,0,size*w,0);
    [1,.75,.22,0].forEach((a,i)=>grad.addColorStop(i/3,`rgba(${light},${a})`));
    c.strokeStyle=grad;
    for(let i=0;i<=55;i++){
      const v=i/27.5-1;
      c.globalAlpha=.25+.32*(1-Math.abs(v));c.lineWidth=.75;
      c.beginPath();
      for(let j=0;j<=110;j++)c.lineTo(...point(j/110,v));
      c.stroke();
    }
    c.globalAlpha=1;
    for(const [u,v,r] of [[.11,-.62,3.8],[.31,-.27,5],[.45,.38,2.4],[.59,.66,3.1],[.18,.85,2]]){
      const [x,y]=point(u+.024*Math.sin(t*.52+v*5),v);
      glow(c,x,y,r*8,rgb,.24);glow(c,x,y,r*3.5,light,.68);dot(c,x,y,r,'#fff');
    }
    c.restore();
  }
  c.restore();
}
let frame=0,last=-100;
function animateSky(ms){
  frame=0;
  if(ms-last>40){sky(ms/1000);last=ms}
  if(!reduced&&$('question').getBoundingClientRect().bottom>0)frame=requestAnimationFrame(animateSky);
}

function ladder(){
  const n=+$('base').value;
  const b=n===0?0:n<50?+(10**((n-50)/12)).toFixed(4):1+(n-50)/10;
  $('baseValue').value=b;
  const power=k=>b===0&&k===0?'?':Number((b**k).toPrecision(6));
  $('ladder').innerHTML=[3,2,1,0].map(k=>`<div><strong>${b}</strong><sup>${k}</sup> ${k>1&&b%1?'≈':'='} ${power(k)}</div>`).join(`<small>↓　÷ ${b}</small>`);
  $('whyOne').textContent=b?'Every nonzero base raised to zero gives 1. Can the pattern survive one more step?':'To get from 0¹ to 0⁰ we’d have to divide 0 by 0. Division by zero is undefined, so the rule stops here.';
}
function product(){
  const n=+$('exp').value;
  const e=n===0?0:n<60?+(10**((n-60)/15)).toFixed(4):1+Math.floor((n-60)/10);
  $('expValue').value=e;
  $('product').innerHTML=`<div>${Number.isInteger(e)?Array(e).fill('0').join(' × '):''}</div>0<sup><i>${e}</i></sup> = ${e?'0':'?'}`;
  $('whyZero').textContent=e?'Slide the exponent down towards zero. How small can it get before the answer changes?':'At zero there are no factors left. We can’t point to a single zero in the product anymore.';
}
$('base').oninput=ladder;$('exp').oninput=product;ladder();product();

function line(c,points,color,width=1){
  c.beginPath();for(const p of points)c.lineTo(...p);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function grid(id){
  const {c,w,h}=canvas(id),X=x=>38+x*(w-62),Y=y=>h-34-y*(h-75);
  c.font='14px DM';c.fillStyle='#c9d0e7';
  for(let j=0;j<=10;j++){
    const a=j/10;
    line(c,[[X(a),Y(0)],[X(a),Y(1)]],j?'#ffffff19':orange,j?1:2);
    line(c,[[X(0),Y(a)],[X(1),Y(a)]],j?'#ffffff19':blue,j?1:2);
    if(j===5||j===10){c.fillText(a,X(a)-6,Y(0)+23);c.fillText(a,6,Y(a)+5)}
  }
  c.fillStyle=orange;c.fillText('Exponent',20,24);
  c.fillStyle=blue;c.fillText('Base',X(.72),h-10);
  c.fillStyle='white';c.fillText('?',X(0)-15,Y(0)+16);
  return {c,X,Y};
}
function marker(c,x,y,color){
  c.shadowColor=color;c.shadowBlur=15;dot(c,x,y,7,color);c.shadowBlur=0;dot(c,x,y,3,'white');
}
function collision(){
  const {c,X,Y}=grid('map'),v=+(1-$('progress').value*.00999).toFixed(4);
  for(const [x,y,color] of [[v,0,blue],[0,v,orange]])marker(c,X(x),Y(y),color);
  $('readings').innerHTML=`<strong>${v}<sup>0</sup> = 1</strong><i>0<sup>${v}</sup> = 0</i>`;
}
let manual=false;
$('progress').oninput=()=>{manual=true;collision()};
let saved=new Set(),step=1,timer;
function paths(){
  const {c,X,Y}=grid('curve'),a=$('target').value/100;
  $('chosen').value=a;
  for(const b of new Set([...saved,a])){
    const pts=[];
    for(let j=200;j>0;j--){const y=j/200;pts.push([X(b**(1/y)),Y(y)])}
    line(c,pts,b===a?mint:`hsl(${b*290},90%,74%)`,2);
  }
  const x=a**step;
  marker(c,X(x),Y(1/step),mint);
  const base=step<=3?Number(x.toFixed(6)):`(${a}<sup>${step}</sup>)`;
  $('formula').innerHTML=`${base}<sup>${step===1?1:'1/'+step}</sup> = <em>${a}</em>`;
}
function stop(){clearInterval(timer);step=1;$('trace').textContent='Trace path';paths()}
$('target').oninput=stop;
$('clear').onclick=()=>{saved.clear();$('target').value=50;stop();surface()};
$('trace').onclick=()=>{
  stop();saved.add($('target').value/100);surface();
  const steps=[2,3,4,5,8,12,20,50,100,500,2000];
  $('trace').textContent='Restart';
  timer=setInterval(()=>{
    step=steps.shift();paths();
    if(!steps.length){clearInterval(timer);$('trace').textContent='Trace again'}
  },540);
};

let yaw=.78,tilt=.48,drag;
function surface(){
  const {c,w,h}=canvas('plot'),s=w*.59;
  function project(x,y,z){
    x-=.5;y-=.5;
    return [w/2+s*(x*Math.cos(yaw)-y*Math.sin(yaw)),h/2-s*((x*Math.sin(yaw)+y*Math.cos(yaw))*Math.sin(tilt)+(z-.5)*Math.cos(tilt))];
  }
  for(let j=0;j<=10;j++){
    const u=j/10;
    line(c,[project(u,0,0),project(u,1,0)],'#ffffff26');
    line(c,[project(0,u,0),project(1,u,0)],'#ffffff26');
  }
  // Parameterize by result and exponent so the steep corner remains visible.
  for(let i=40;i>0;i--){
    const z=i/40;
    const pts=[];
    for(let j=0;j<=50;j++){
      const y=j/50;
      pts.push(project(y?z**(1/y):0,y,z));
    }
    line(c,pts,`hsla(${20+z*193},90%,72%,.66)`);
  }
  for(let i=1;i<=25;i++){
    const y=i/25;
    line(c,Array.from({length:61},(_,j)=>project((j/60)**(1/y),y,j/60)),'#c7deff45');
  }
  line(c,[project(0,0,0),project(0,1,0)],orange,3);
  line(c,[project(0,0,1),project(1,0,1)],blue,3);
  for(const z of new Set([.5,...saved])){
    line(c,Array.from({length:81},(_,j)=>project(j?z**(80/j):0,j/80,z)),mint,2);
    marker(c,...project(0,0,z),mint);
  }
  c.font='15px DM';
  for(const [z,color] of [[1,blue],[0,orange]]){
    const [x,y]=project(0,0,z);
    marker(c,x,y,color);c.fillStyle=color;c.fillText(z,x+13,y+6);
  }
  c.fillStyle=blue;c.fillText('Base',w-50,h-10);
  c.fillStyle=orange;c.fillText('Exponent',8,h-10);
}
function rotate(x,y){
  yaw=Math.max(.15,Math.min(1.42,yaw+x));tilt=Math.max(.07,Math.min(1.49,tilt+y));surface();
}
$('plot').onpointerdown=e=>{drag=e;$('plot').setPointerCapture(e.pointerId)};
$('plot').onpointermove=e=>{if(drag){rotate((e.clientX-drag.clientX)/150,(drag.clientY-e.clientY)/150);drag=e}};
$('plot').onlostpointercapture=()=>drag=null;
$('plot').onkeydown=e=>{
  const delta={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowDown:[0,-.1],ArrowUp:[0,.1]}[e.key];
  if(delta){e.preventDefault();rotate(...delta)}
};
$('reset').onclick=()=>{yaw=.78;tilt=.48;surface()};
let active=-1;
function scrollStory(){
  const current=sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.5);
  if(active!==current){
    active=current;
    for(const id of ['menu','dots'])[...$(id).children].forEach((a,i)=>{
      if(i===active)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
    });
  }
  if(!frame&&!reduced&&$('question').getBoundingClientRect().bottom>0)frame=requestAnimationFrame(animateSky);
  const top=$('collision').getBoundingClientRect().top;
  if(!manual&&!reduced&&top<innerHeight&&top>-innerHeight){
    $('progress').value=100*(.7-top/innerHeight);collision();
  }
}
function redraw(){sky(0);collision();paths();surface();scrollStory()}
window.addEventListener('scroll',scrollStory,{passive:true});
window.addEventListener('resize',redraw);
document.fonts.ready.then(redraw);
redraw();

const play=document.createElement('button');
play.id='play';play.textContent='▷  Autoplay tour';$('menu').append(play);
let tour;
function pause(){
  clearInterval(tour);$('pause').hidden=true;
}
for(const event of ['pointerdown','wheel','keydown'])window.addEventListener(event,pause,{passive:true});
$('pause').onclick=pause;
play.onclick=()=>{
  pause();$('pause').hidden=false;
  let t=0;
  const slides=[0,12,36,60,78,108,130];
  function tick(){
    if(slides.includes(t))sections[slides.indexOf(t)].scrollIntoView();
    if(t===12||t===36||t===60||t===78||t===108){
      const el=sections[slides.indexOf(t)].querySelector('.experiment');
      if(innerWidth<=800)setTimeout(()=>{if(!$('pause').hidden)el.scrollIntoView({block:'center'})},4000);
    }
    if(t>=21&&t<=31){$('base').value=(31-t)*6;ladder()}
    if(t>=45&&t<=55){$('exp').value=(55-t)*9;product()}
    if(t>=68&&t<=74){$('progress').value=(t-68)*100/6;collision()}
    if(t===86||t===99){$('target').value=t===86?50:75;$('trace').click()}
    if(t>=117&&t<=126)rotate(.04,.04);
    if(t++===130)pause();
  }
  tick();tour=setInterval(tick,500);
};
