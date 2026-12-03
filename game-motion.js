(()=>{
'use strict';
const d=document,root=d.documentElement,body=d.body;
if(!body||!body.classList.contains('qg5-game'))return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const allow=()=>!d.hidden&&!reduced.matches&&!root.classList.contains('qg-lite');
const motion=new WeakMap(),frames=new Map();
function reveal(el){
 if(!el||!allow()||typeof el.animate!=='function'||el.hidden||!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')return;
 motion.get(el)?.cancel();
 const a=el.animate([{opacity:.78,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:340,easing:'cubic-bezier(.22,1,.36,1)',fill:'none'});
 motion.set(el,a);
}
function schedule(el){if(!el||frames.has(el)||!allow())return;frames.set(el,requestAnimationFrame(()=>{frames.delete(el);reveal(el)}))}
const page=location.pathname.split('/').pop().replace('game2-kk.html','game2.html');
const childIds={
 'text.html':['screen'],'text-kk.html':['screen'],'game2.html':['choices-container','quiz-choices'],'game3.html':['answers','finalStats'],'game4.html':['gameContent'],'qarjy_quest_deluxe.html':['choices','report']
}[page]||[];
const screenIds={
 'game2.html':['screen-start','screen-game','screen-quiz','screen-end'],'game3.html':['startScreen','gameScreen','endScreen'],'qarjy_quest_deluxe.html':['home','game','end']
}[page]||[];
if('MutationObserver'in window){
 for(const id of childIds){const el=d.getElementById(id);if(el)new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length))schedule(el)}).observe(el,{childList:true})}
 for(const id of screenIds){const el=d.getElementById(id);if(el)new MutationObserver(()=>schedule(el)).observe(el,{attributes:true,attributeFilter:['class','hidden','style']})}
}
d.addEventListener('visibilitychange',()=>{if(d.hidden){for(const frame of frames.values())cancelAnimationFrame(frame);frames.clear()}});
})();