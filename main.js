const $ = selector => document.querySelector(selector);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const preview = new URLSearchParams(location.search).get('preview') === '1';
const midnight = Date.parse('2027-01-01T00:00:00+02:00');
const target = preview ? Date.now()+5000 : midnight;
const pad = n => String(n).padStart(2,'0');
const values = [...document.querySelectorAll('#values text')];
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
history.scrollRestoration = 'manual';

// The snow stays behind the letter and photographs throughout the story.
const canvas = $('#snow'), ctx = canvas.getContext('2d');
let w,h,flakes=[],pieces=[],sparks=[],last=0,started=0,burstTime=0;
const random = (a,b) => a+Math.random()*(b-a);
const pick = list => list[Math.floor(Math.random()*list.length)];
function resize(){
  const dpr=Math.min(devicePixelRatio||1,2);
  w=canvas.clientWidth;h=canvas.clientHeight;
  canvas.width=w*dpr;canvas.height=h*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const k=Math.min(1.25,Math.max(.72,w/530));
  flakes=Array.from({length:Math.min(520,Math.round(w*h/2300/k/k))},()=>({
    x:random(0,w),y:random(0,h),r:random(.65,2.85)*k,
    v:random(8,29)*k,a:random(.12,.57),phase:random(0,6.28)
  }));
  if(reduce.matches) paint(performance.now());
}
function confetti(){
  if(reduce.matches) return;
  started=performance.now();
  burstTime=0;
  const colors=['#f1d28a','#fff6e2','#b41532','#ffe2d2','#db5868','#d4ae5a'];
  const scale=Math.min(1.35,Math.max(.64,w/560));
  pieces=Array.from({length:Math.min(1000,Math.floor(w*h/680/scale/scale))},()=>({
    x:random(-20,w+20),y:random(-h*1.22,0),v:random(.19,.38)*h,phase:random(0,6.28),
    r:random(0,6),spin:random(-5,5),width:random(2,6)*scale,
    length:(Math.random()>.9?random(17,40):random(4,13))*scale,color:pick(colors)
  }));
}
function paint(t){
  const dt=Math.min(.05,(t-last)/1000)||0;last=t;
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='#f3c9d4';
  for(const f of flakes){
    f.y+=f.v*dt;
    if(f.y>h+4){f.y=-4;f.x=random(0,w)}
    ctx.globalAlpha=f.a*(.8+.2*Math.sin(t*.001+f.phase));
    ctx.beginPath();ctx.arc(f.x+Math.sin(t*.0006+f.phase)*10,f.y,f.r,0,Math.PI*2);ctx.fill();
  }
  if(started){
    const age=(t-started)/1000;
    if(age>burstTime && age<4){
      const x=burstTime?random(w*.1,w*.9):w*.5, y=random(.18,.56)*h;
      for(let n=0;n<92;n++){
        const ang=random(0,Math.PI*2),v=random(35,155);
        sparks.push({x,y,dx:Math.cos(ang)*v,dy:Math.sin(ang)*v,life:random(.38,1.2),r:random(.6,1.9)});
      }
      burstTime=age+random(.48,.85);
    }
    ctx.fillStyle='#ffebc0';
    for(const p of sparks){
      p.life-=dt;p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=dt*65;p.dx*=.992;
      ctx.globalAlpha=Math.max(0,Math.min(1,p.life)*random(.5,1));
      ctx.fillRect(p.x,p.y,p.r,p.r);
    }
    sparks=sparks.filter(p=>p.life>0);
    ctx.globalAlpha=Math.min(1,Math.max(0,(5.46-age)*2));
    for(const p of pieces){
      p.y+=dt*p.v;p.r+=dt*p.spin;
      if(p.y< -40||p.y>h+40) continue;
      ctx.save();ctx.translate(p.x+35*Math.sin(age*1.6+p.phase),p.y);
      ctx.rotate(p.r);ctx.fillStyle=p.color;
      ctx.fillRect(-p.width*.5,-p.length*.5,p.width*Math.cos(p.phase+age*4),p.length);
      ctx.restore();
    }
    if(age>5.46){pieces=[];sparks=[];started=0}
  }
  ctx.globalAlpha=1;
}
function animate(t){
  if(!reduce.matches && t-last>1000/55)paint(t);
  requestAnimationFrame(animate);
}
resize();addEventListener('resize',resize);requestAnimationFrame(animate);
let previous=-1;
function tick(){
  const left=Math.max(0,Math.ceil((target-Date.now())/1000));
  if(previous!==left){
    previous=left;
    const parts=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60];
    values.forEach((v,i)=>v.textContent=pad(parts[i]));
    $('#dial').setAttribute('aria-label',parts.map((n,i)=>n+' '+['days','hours','minutes','seconds'][i]).join(', ')+' until 2027');
  }
  if(left===0) celebrate();
  else setTimeout(tick,Math.min(1000,Math.max(40,(target-Date.now())%1000+10)));
}
async function celebrate(){
  await wait(500);
  confetti();
  $('#countdown').classList.add('fade');
  await wait(740);
  $('#countdown').hidden=true;
  $('#party').hidden=false;
  await wait(reduce.matches?2000:3500);
  $('#party').classList.add('fade');
  await wait(reduce.matches?50:680);
  $('#party').hidden=true;
  $('#gift').hidden=false;
  if (document.activeElement !== document.body) $('#open').focus({preventScroll:true});
}
$('#open').addEventListener('click',async()=>{
  startMusic();
  $('#gift').classList.add('opening');
  await wait(reduce.matches?10:430);
  $('#gift').hidden=true;
  $('#story').hidden=false;
  window.scrollTo(0,0);
  $('.letter').focus({preventScroll:true});
},{once:true});

const track=$('#track'),seek=$('#seek'),play=$('#play');
const timeString = s=>Math.floor(s/60)+':'+pad(Math.floor(s%60));
function progress(){
  const duration=track.duration||84;
  seek.max=duration;
  seek.value=track.currentTime;
  seek.style.setProperty('--played',100*track.currentTime/duration+'%');
  $('#elapsed').textContent=timeString(track.currentTime);
  $('#duration').textContent=timeString(duration);
  seek.setAttribute('aria-valuetext',timeString(track.currentTime)+' / '+timeString(duration));
}
track.addEventListener('timeupdate',progress);
track.addEventListener('loadedmetadata',progress);
progress();
seek.oninput=()=>{track.currentTime=Number(seek.value);progress()};
function startMusic(){
  track.play().catch(()=>{play.setAttribute('aria-label','اضغطي لتشغيل الموسيقى')});
}
play.onclick=()=>{if(track.paused)startMusic();else track.pause()};
function playback(){
  $('#playShape').setAttribute('d',track.paused?'M6 3v18l15-9z':'M5 4h5v16H5zM14 4h5v16h-5z');
  play.setAttribute('aria-label',track.paused?'تشغيل الموسيقى':'إيقاف الموسيقى مؤقتًا');
}
track.onplay=track.onpause=track.onended=playback;
$('#mute').onclick=()=>{
  track.muted=!track.muted;
  $('#mute').setAttribute('aria-label',track.muted?'تشغيل الصوت':'كتم الصوت');
  $('#volumeShape').setAttribute('d',track.muted?'M15 9l6 6m0-6l-6 6':'M15 8q4 4 0 8M18 5q7 7 0 14');
};
$('#reread').onclick=()=>{
  window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});
  $('.letter').focus({preventScroll:true});
};
tick();
