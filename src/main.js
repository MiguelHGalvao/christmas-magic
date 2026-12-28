import { DURATION, render, clamp } from './animation.js';
import { loadAssets } from './assets.js';
const canvas=document.querySelector('#film');
const c=canvas.getContext('2d',{alpha:false});
const replay=document.querySelector('#replay'),toggle=document.querySelector('#toggle'),seek=document.querySelector('#seek'),timeLabel=document.querySelector('#time'),fullscreen=document.querySelector('#fullscreen'),announcement=document.querySelector('#announcement');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let assets=null,ready=false;
let elapsed=reduced.matches?DURATION:0,playing=!reduced.matches,last=null,announced=false,frameId=0;
let quality=1,slowFrames=0;
seek.max=DURATION;
function resize(){
  const ratio=quality*Math.min(devicePixelRatio||1,1.75), rect=canvas.getBoundingClientRect();
  canvas.width=Math.max(1,Math.round(rect.width*ratio));canvas.height=Math.max(1,Math.round(rect.height*ratio));
  paint();
}
function paint(){
  if(!ready){c.fillStyle='#091628';c.fillRect(0,0,canvas.width,canvas.height);return;}
  render(c,canvas.width,canvas.height,elapsed,assets);
  seek.value=elapsed;
  const seconds=Math.floor(elapsed);
  timeLabel.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  if(elapsed>=DURATION&&!announced){announcement.textContent='Feliz Natal!';announced=true;}
  if(elapsed<DURATION)announced=false;
}
function updateButton(){
  toggle.setAttribute('aria-label',playing?'Pausar animação':'Reproduzir animação');
  toggle.title=playing?'Pausar (espaço)':'Reproduzir (espaço)';
  document.querySelector('#play-icon').setAttribute('d',playing?'M9 5v14M15 5v14':'M8 5l11 7-11 7Z');
}
function tick(now){
  frameId=0;
  if(!ready||!playing)return;
  if(last!==null)elapsed=clamp(elapsed+(now-last)/1000,0,DURATION);
  if(last!==null){
    slowFrames=now-last>29?slowFrames+1:Math.max(0,slowFrames-1);
    if(slowFrames>12 && quality>.65){quality=Math.max(.65,quality-.15);slowFrames=0;resize();}
  }
  last=now;paint();
  if(elapsed>=DURATION){playing=false;last=null;updateButton();}
  else frameId=requestAnimationFrame(tick);
}
function setPlaying(value){
  if(value&&elapsed>=DURATION)elapsed=0;
  playing=value;last=null;updateButton();paint();
  if(frameId){cancelAnimationFrame(frameId);frameId=0;}
  if(playing&&!document.hidden)frameId=requestAnimationFrame(tick);
}
replay.addEventListener('click',()=>{elapsed=0;setPlaying(true);});
toggle.addEventListener('click',()=>setPlaying(!playing));
seek.addEventListener('input',()=>{elapsed=Number(seek.value);setPlaying(false);});
fullscreen.hidden=!document.fullscreenEnabled;
fullscreen.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{ /* O recurso é opcional. */ }});
document.addEventListener('fullscreenchange',()=>fullscreen.setAttribute('aria-label',document.fullscreenElement?'Sair de tela cheia':'Tela cheia'));
document.addEventListener('keydown',event=>{
  if(!ready||event.target.closest('button,input')||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.code==='Space'){event.preventDefault();setPlaying(!playing);}
  if(event.key.toLowerCase()==='r'){elapsed=0;setPlaying(true);}
});
document.addEventListener('visibilitychange',()=>{last=null;if(frameId){cancelAnimationFrame(frameId);frameId=0;}if(ready&&!document.hidden&&playing)frameId=requestAnimationFrame(tick);});
reduced.addEventListener('change',event=>{if(ready&&event.matches){elapsed=DURATION;setPlaying(false);}});
new ResizeObserver(resize).observe(canvas);
resize();updateButton();
for(const control of [replay,toggle,seek,fullscreen])control.disabled=true;
const loader=document.querySelector('#loading');
Promise.all([loadAssets(),document.fonts.load('112px ChristmasScript').catch(()=>[])]).then(([loaded])=>{
  assets=loaded;ready=true;playing=!reduced.matches;elapsed=reduced.matches?DURATION:0;last=null;
  loader.hidden=true;for(const control of [replay,toggle,seek,fullscreen])control.disabled=false;
  resize();updateButton();if(playing&&!document.hidden)frameId=requestAnimationFrame(tick);
});

let hideTimer;
function revealControls(){
  document.body.classList.remove('immersive');
  clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>document.body.classList.add('immersive'),2400);
}
for(const event of ['pointermove','pointerdown','keydown'])document.addEventListener(event,revealControls,{passive:true});
revealControls();
