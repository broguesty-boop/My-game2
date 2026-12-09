import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const host='http://127.0.0.1:8765';
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<40;i++){try{if((await fetch(host)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true});
 for(const viewport of [{width:360,height:800},{width:1280,height:900}]){
 const context=await browser.newContext({viewport,acceptDownloads:true});
 await context.route('**/*',route=>route.request().url().startsWith(host)||route.request().url().startsWith('data:')?route.continue():route.abort());
 const page=await context.newPage();page.on('dialog',dialog=>dialog.accept());const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const go=async p=>{await page.goto(host+'/'+p,{waitUntil:'domcontentloaded'});await page.waitForTimeout(80);};
 for(const kk of [false,true]){
  const suffix=kk?'-kk.html':'.html',lang=kk?'kk':'ru';
  await go('index'+suffix);
  assert.equal(await page.locator('#catalog .game').count(),5);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'homepage horizontal overflow '+lang);
  await page.locator('#refreshLeader').click();await page.waitForFunction(()=>!document.getElementById('refreshLeader').disabled);
  assert(await page.locator('#leaderRows tr').count()>0);
  for(let i=0;i<6;i++){await page.locator('#practiceAnswers button').first().click();await page.locator('#practiceNext').click();}
  assert((await page.locator('.practice-result').textContent()).includes('/ 6'));
  await page.locator('#practiceNext').click();assert.equal(await page.locator('#practiceAnswers button').count(),3);
  for(const [game,start,choice] of [['text','#startBtn','.opt'],['game2','#btn-start','#choices-container button'],['game3','#startBtn','#answers button'],['game4',null,'#choices button'],['qarjy_quest_deluxe','#start','#clues button']]){
    await go(game+suffix);if(start)await page.locator(start).click();await page.locator(choice).first().waitFor({state:'visible',timeout:5000});assert(await page.locator(choice).first().isVisible(),game+suffix);
  }
  await go('game4'+suffix);
  for(let i=0;i<6;i++){
    const options=page.locator('#choices button');
    assert.equal(await options.count(),4);
    const correct=page.locator('#choices button[data-choice-index="1"]');
    await correct.click();
    assert(await correct.evaluate(b=>b.classList.contains('correct')));
    assert.equal(await page.locator('#choices button.correct').count(),1);
    await page.locator('#nextBtn').click();
  }
  await page.waitForSelector('#qgCertLink');
  await go('text'+suffix);await page.locator('#startBtn').click();
  for(let i=0;i<8;i++){await page.locator('.opt').first().click();await page.locator('#nextBtn').click();}
  await page.waitForSelector('#qgCertLink');
  await go('certificate.html?lang='+lang+'&game=text.html');
  await page.locator('#certDownload').waitFor({state:'visible'});
  await page.waitForFunction(()=>!document.getElementById('certDownload').disabled);
  const download=page.waitForEvent('download');await page.locator('#certDownload').click();assert((await download).suggestedFilename().endsWith('.png'));
 }
 assert.deepEqual(errors,[],JSON.stringify(errors));
 console.log('Browser smoke passed: '+viewport.width+'px / RU+KK / 5 games / practice / direct guest / certificate PNG');
 await context.close();
 }
}finally{await browser?.close();server.kill();}
