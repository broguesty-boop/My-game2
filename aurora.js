(()=>{
'use strict';
const d=document,root=d.documentElement,home=d.body.classList.contains('qg-home'),kk=root.lang==='kk',tr=(ru,k)=>kk?k:ru;
const motion=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
const light=()=>motion.matches||root.classList.contains('qg-lite')||d.body.classList.contains('qg-lite');
const visibility=()=>d.body.classList.toggle('qg5-paused',d.hidden);
d.addEventListener('visibilitychange',visibility);visibility();
if(!home)return;
const hero=d.querySelector('.hero-art');if(hero&&!hero.querySelector('.case-figure')&&!hero.querySelector('.hero-number')&&!hero.querySelector('.qg-orbit')){const orbit=d.createElement('div');orbit.className='qg-orbit';orbit.setAttribute('aria-hidden','true');hero.prepend(orbit);}
const by=id=>d.getElementById(id),cards=[...d.querySelectorAll('#catalog .game')],sections=['catalog','practice','register','leaders','awards'].map(by).filter(Boolean),nav=[...d.querySelectorAll('.qg-nav a[href^="#"],.qg5-dock a[href^="#"]')];
const cfg=window.QARJY_CONFIG||{},mode=cfg.collectPersonalData===true&&cfg.supabaseUrl&&cfg.publicKey?'online':'demo';
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}};
function updateProgress(){
 const profile=read('qarjy-participants-v2:'+mode,{}),id=Array.isArray(profile.players)?profile.players.find(p=>p&&p.id===profile.active&&p.confirmed)?.id:null;
 const records=read('qarjy-certificates-v1:'+mode,[]);const completed=new Set(id&&Array.isArray(records)?records.filter(x=>x&&x.id===id).map(x=>x.game):[]);
 let count=0;
 for(const card of cards){
  const link=card.querySelector('.play'),name=link?.getAttribute('href')?.split('?')[0].replace(/-kk\.html$/,'.html');
  const yes=completed.has(name);if(yes)count++;
  let badge=card.querySelector('.qg5-complete');
  if(yes&&!badge){badge=d.createElement('span');badge.className='qg5-complete';badge.textContent=tr('✓ Игра завершена','✓ Ойын аяқталды');card.querySelector('.content').prepend(badge)}
  if(!yes&&badge)badge.remove();
 }
 const bar=by('qg5Progress'),value=by('qg5Count'),hint=by('qg5Hint');
 if(bar)bar.value=count;
 if(value)value.textContent=count+' / '+cards.length;
 if(hint)hint.textContent=id?(count===cards.length?tr('Все игры завершены! Открой свою почётную грамоту.','Барлық ойын аяқталды! Мақтау қағазыңды аш.'):tr('Завершай игры и собирай учебные сертификаты.','Ойындарды аяқтап, оқу сертификаттарын жина.')):tr('Зарегистрируйся, чтобы видеть свой прогресс.','Жетістіктеріңді көру үшін тіркел');
}
updateProgress();window.addEventListener('pageshow',updateProgress);window.addEventListener('storage',updateProgress);
const profile=by('profile');if(profile&&'MutationObserver'in window)new MutationObserver(updateProgress).observe(profile,{attributes:true,attributeFilter:['hidden']});
if('IntersectionObserver'in window){
 const io=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;if(!light()&&!e.target.classList.contains('game'))e.target.classList.add('qg5-reveal');io.unobserve(e.target)}},{threshold:.12});
 for(const el of [...cards,by('register'),by('awards'),by('leaders'),d.querySelector('.qg5-progress')].filter(Boolean))io.observe(el);
}
let pending=false;
function scrollUpdate(){pending=false;const y=window.scrollY,max=Math.max(1,root.scrollHeight-innerHeight),bar=by('qg5Scroll');if(bar)bar.style.transform='scaleX('+Math.min(1,Math.max(0,y/max))+')';let current='register';for(const sec of sections){if(sec.getBoundingClientRect().top<=Math.min(200,innerHeight*.35))current=sec.id}for(const a of nav){if(a.hash==='#'+current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
function queue(){if(!pending&&!d.hidden){pending=true;requestAnimationFrame(scrollUpdate)}}
window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});queue();
if(fine.matches&&!hero?.querySelector('.case-figure')&&!hero?.querySelector('.hero-number'))for(const card of cards){let frame=0,pt=null;function reset(){pt=null;if(frame)cancelAnimationFrame(frame);frame=0;for(const k of ['--rx','--ry','--sx','--sy'])card.style.removeProperty(k)}card.addEventListener('pointermove',e=>{if(light()||e.pointerType!=='mouse')return;pt={x:e.clientX,y:e.clientY};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!pt)return;const r=card.getBoundingClientRect(),x=Math.max(-.5,Math.min(.5,(pt.x-r.left)/r.width-.5)),y=Math.max(-.5,Math.min(.5,(pt.y-r.top)/r.height-.5));card.style.setProperty('--rx',(-y*6).toFixed(2)+'deg');card.style.setProperty('--ry',(x*6).toFixed(2)+'deg');card.style.setProperty('--sx',(x*12).toFixed(1)+'px');card.style.setProperty('--sy',(y*12).toFixed(1)+'px')})},{passive:true});card.addEventListener('pointerleave',reset);card.addEventListener('pointercancel',reset)}

})();