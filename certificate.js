(()=>{
const cfg=window.QARJY_CONFIG||{},mode=cfg.supabaseUrl&&cfg.publicKey?'online':'demo',pk='qarjy-participants-v2:'+mode,ck='qarjy-certificates-v1:'+mode;
const names={'text.html':['Быстрая викторина','Жедел викторина'],'game2.html':['Академия детектива','Детектив академиясы'],'game3.html':['Деньги под защитой','Ақша қорғауда'],'game4.html':['Финансовый вызов','Қаржылық сын-қатер'],'qarjy_quest_deluxe.html':['Досье финансового детектива','Қаржы детективінің деректері']};
function read(k,f){try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}}
function current(){const s=read(pk,{});return s.players?.find(p=>p.id===s.active&&p.confirmed)}
function lang(){try{return document.documentElement.lang==='kk'||localStorage.getItem('qarjy-lang')==='kk'?1:0}catch{return 0}}
const tr=(ru,kk)=>lang()?kk:ru;
function certificates(){const p=current();return p?read(ck,[]).filter(x=>x.id===p.id&&names[x.game]):[]}
function record(game,score){const p=current();if(!p||!names[game]||!Number.isSafeInteger(score)||score<0)return;const list=read(ck,[]);const old=list.find(x=>x.id===p.id&&x.game===game);if(!old||score>old.score){const row={id:p.id,game,score,at:new Date().toISOString()};try{localStorage.setItem(ck,JSON.stringify(list.filter(x=>!(x.id===p.id&&x.game===game)).concat(row)))}catch{ return }}setTimeout(()=>{if(document.getElementById('qgCertLink'))return;const link=document.createElement('a');link.id='qgCertLink';link.className='qg-action qg-cert-float';link.href='certificate.html?game='+encodeURIComponent(game);link.textContent=tr('🏅 Сертификат','🏅 Сертификат');document.body.append(link)},0)}
window.QG_certificateRecord=record;
function certificatePage(){const list=document.getElementById('certificateList');if(!list)return;const p=current(),rows=certificates();const back=document.getElementById('certBack');back.href=lang()?'index-kk.html':'index.html';
const k=lang(),params=new URLSearchParams(location.search),awardPage=params.get('type')==='award';document.documentElement.lang=k?'kk':'ru';const sampleTitle=document.getElementById('sampleTitle'),sampleNote=document.getElementById('sampleNote');if(sampleTitle)sampleTitle.textContent=tr('Образец оформления','Рәсімдеу үлгісі');if(sampleNote)sampleNote.textContent=tr('Пример дизайна, не выданный участнику документ.','Дизайн үлгісі, қатысушыға берілген құжат емес.');if(awardPage){document.getElementById('sampleImage').src='award-preview.svg?v=6.0';}document.getElementById('certTitle').textContent=awardPage?tr('Моя грамота','Менің мақтау қағазым'):tr('Мои сертификаты и грамоты','Менің сертификаттарым мен мақтау қағаздарым');document.getElementById('certDescription').textContent=tr('Учебные сертификаты за завершённые игры. Сохраняются в этом браузере.','Аяқталған ойындар үшін оқу сертификаттары. Осы браузерде сақталады.');document.getElementById('certBack').textContent=tr('← Все игры','← Барлық ойындар');document.getElementById('certDownload').textContent=tr('Скачать PNG','PNG жүктеу');document.getElementById('certPrint').textContent=tr('Печать / PDF','Басып шығару / PDF');document.getElementById('certLang').value=k?'kk':'ru';
document.getElementById('certLang').addEventListener('change',e=>{try{localStorage.setItem('qarjy-lang',e.target.value)}catch{} location.reload()});
if(awardPage&&rows.length!==5){list.textContent=tr('Грамота доступна после завершения всех пяти игр. Твой прогресс: ','Мақтау қағазы бес ойынды аяқтағаннан кейін беріледі. Сенің нәтижең: ')+rows.length+' / 5';return}if(!p||!rows.length){list.textContent=tr('Зарегистрируйся и заверши хотя бы одну игру.','Тіркеліп, кемінде бір ойынды аяқта.');return}
const selection=new URLSearchParams(location.search).get('game'),select=document.getElementById('certGame');rows.forEach(r=>{const o=document.createElement('option');o.value=r.game;o.textContent=names[r.game][k];select.append(o)});if(rows.length===5){const o=document.createElement('option');o.value='all';o.textContent=tr('Сертификат за все пять игр','Бес ойынның сертификаты');select.append(o);const award=document.createElement('option');award.value='award';award.textContent=tr('Почётная грамота за 5 игр','Бес ойын үшін мақтау қағазы');select.append(award)}if(awardPage)select.value='award';else if([...select.options].some(o=>o.value===selection))select.value=selection;
const panel=document.getElementById('certPanel'),canvas=document.getElementById('certCanvas'),ctx=canvas.getContext('2d');panel.hidden=false;const emblem=new Image();const download=document.getElementById('certDownload');download.disabled=true;emblem.onload=()=>{draw();download.disabled=false};emblem.onerror=()=>{draw();download.disabled=false};emblem.src='afm-emblem.svg?v=1';
function draw(){
 const row=rows.find(r=>r.game===select.value),award=select.value==='award',all=select.value==='all'||award;
 if(!row&&!all)return;
 const when=all?new Date(Math.max(...rows.map(r=>Date.parse(r.at)))):new Date(row.at);
 ctx.setTransform(2,0,0,2,0,0);const W=1600,H=1120,navy='#15234e',gold='#b88a35',pale='#f8f3e6';
 const line=(x1,y1,x2,y2,color=gold,width=2)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
 const text=(value,y,size,color=navy,weight='',font='Georgia, serif',max=1300)=>{ctx.fillStyle=color;ctx.font=(weight?weight+' ':'')+size+'px '+font;ctx.fillText(value,W/2,y,max)};
 const polygon=(pts,fill,stroke,width=2)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}};
 ctx.clearRect(0,0,W,H);ctx.fillStyle=pale;ctx.fillRect(0,0,W,H);
 const paper=ctx.createRadialGradient(800,580,50,800,580,940);paper.addColorStop(0,'#fffef9');paper.addColorStop(1,'#e9dcc1');ctx.fillStyle=paper;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle=navy;ctx.lineWidth=28;ctx.strokeRect(24,24,W-48,H-48);
 ctx.strokeStyle=gold;ctx.lineWidth=6;ctx.strokeRect(46,46,W-92,H-92);
 ctx.strokeStyle='#d4b269';ctx.lineWidth=2;ctx.strokeRect(62,62,W-124,H-124);
 // Decorative corner lines and a restrained geometric watermark.
 ctx.save();ctx.globalAlpha=.065;ctx.strokeStyle=gold;ctx.lineWidth=6;
 for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(800,630,150+i*73,0,Math.PI*2);ctx.stroke()}
 for(let i=0;i<8;i++){ctx.save();ctx.translate(800,630);ctx.rotate(i*Math.PI/4);ctx.strokeRect(-215,-215,430,430);ctx.restore()}ctx.restore();
 for(const [x,y,rx,ry] of [[80,80,1,1],[1520,80,-1,1],[80,1040,1,-1],[1520,1040,-1,-1]]){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.strokeStyle=gold;ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(0,100);ctx.quadraticCurveTo(10,10,100,0);ctx.quadraticCurveTo(35,35,0,100);ctx.stroke();ctx.restore()
 }
 ctx.beginPath();ctx.moveTo(66,66);ctx.lineTo(1534,66);ctx.lineTo(1534,246);ctx.bezierCurveTo(1220,205,1050,330,800,315);ctx.bezierCurveTo(550,330,380,205,66,246);ctx.closePath();
 const banner=ctx.createLinearGradient(0,66,0,315);banner.addColorStop(0,'#0c173b');banner.addColorStop(1,'#233963');ctx.fillStyle=banner;ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.stroke();
 ctx.textAlign='center';ctx.textBaseline='middle';
 text('QARJY GAMES',142,52,'#f2d58e','bold');
 text(tr('ФИНАНСОВАЯ ГРАМОТНОСТЬ','ҚАРЖЫЛЫҚ САУАТТЫЛЫҚ'),196,25,'#e6e9f0','bold','system-ui, sans-serif');
 if(emblem.complete&&emblem.naturalWidth){ctx.drawImage(emblem,722,231,156,156)}else{ctx.beginPath();ctx.arc(800,309,55,0,Math.PI*2);ctx.fillStyle=navy;ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.stroke();text('Q',309,52,'#f2d58e','bold')}
 text(award?tr('ПОЧЁТНАЯ ГРАМОТА','МАҚТАУ ҚАҒАЗЫ'):'СЕРТИФИКАТ',421,award?72:92,navy,'bold');
 line(280,480,1320,480,'#bd984e',3);polygon([[800,470],[810,480],[800,490],[790,480]],gold);
 text(award?tr('Награждается участник','Оқу ойындарының қатысушысы'):tr('Настоящий учебный сертификат подтверждает, что','Осы оқу сертификаты'),523,30);
 polygon([[200,560],[1400,560],[1368,618],[1400,676],[200,676],[232,618]],navy,'#c59c48',5);
 const name=p.last+' '+p.first;let fs=61;
 while(fs>22){ctx.font='bold '+fs+'px Georgia, serif';if(ctx.measureText(name).width<=1120)break;fs-=2}
 text(name,620,fs,'#f8dc91','bold','Georgia, serif',1120);
 text(award?tr('За успешное завершение цикла обучающих игр','Оқу ойындарының толық циклін аяқтағаны үшін'):all?tr('завершил(а) весь цикл обучающих игр','оқу ойындарының толық циклін аяқтағанын растайды'):tr('завершил(а) обучающую игру','оқу ойынын аяқтағанын растайды'),731,33);
 text(all?tr('Все пять игр QARJY GAMES','QARJY GAMES бес ойыны'):names[row.game][k],788,40,navy,'bold','Georgia, serif',1350);
 text(all?tr('Пройдено: 5 из 5','Аяқталды: 5 / 5'):tr('Игровые очки: ','Ойын ұпайы: ')+row.score,853,31,navy,'bold','system-ui, sans-serif');
 text(tr('Дата: ','Күні: ')+when.toLocaleDateString(k?'kk-KZ':'ru-RU'),901,28);
 line(290,943,1310,943,'#bd984e',2);
 text(tr('Учебный результат из браузера · не является официальным документом','Браузердегі оқу нәтижесі · ресми құжат емес'),977,22,'#665b47','','system-ui, sans-serif');
 text('QARJY GAMES  /  FINANCIAL LITERACY',1020,21,navy,'bold','system-ui, sans-serif');
}
select.addEventListener('change',draw);draw();document.getElementById('certDownload').addEventListener('click',()=>{canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=select.value==='award'?'QARJY-award.png':'QARJY-certificate.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)},'image/png')});document.getElementById('certPrint').addEventListener('click',()=>window.print());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',certificatePage);else certificatePage();
})();