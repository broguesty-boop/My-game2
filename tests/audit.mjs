import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {webcrypto} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const golden=JSON.parse(read('content/answers.v7.3.json')).expected;
const pages={'text':['rounds'],'game2':['CASES','QUIZ_QUESTIONS'],'game3':['gameCases'],'game4':['cases'],'qarjy_quest_deluxe':['missions']};
function array(s,n){const m=new RegExp('const '+n+'\\s*=\\s*\\[').exec(s);assert(m,n);const start=s.indexOf('[',m.index);let depth=0,q=false,escape=false;for(let i=start;i<s.length;i++){const c=s[i];if(q){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')q=false;continue;}if(c==='"')q=true;else if(c==='[')depth++;else if(c===']'&&!--depth)return JSON.parse(s.slice(start,i+1));}throw Error(n+' not closed');}
let checked=0, scripts=0, links=0;
for(const [base,keys] of Object.entries(pages))for(const suffix of ['.html','-kk.html'])for(const key of keys){const a=array(read(base+suffix),key);const v=a.map(x=>x.correct??(x.choices||x.options).findIndex(o=>o.correct===true||o.outcome==='good'));assert.deepEqual(v,golden[key],base+suffix+' '+key);checked+=v.length;}
for(const f of fs.readdirSync(root)){
  if(f.endsWith('.js')){new vm.Script(read(f),{filename:f});scripts++;}
  if(!f.endsWith('.html'))continue;const s=read(f);
  for(const m of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/\bsrc=/.test(m[1])){new vm.Script(m[2],{filename:f});scripts++;}
  for(const m of s.matchAll(/(?:href|src)="([^"#${]+)"/g)){const p=m[1].split(/[?#]/)[0];if(/^(https?:|data:|mailto:|tel:|\/)/.test(p)||! /\.(html|js|css|svg|webp|png|jpg)$/.test(p))continue;assert(fs.existsSync(path.join(root,p)),f+' missing '+p);links++;}
}
assert.equal(checked,68);
const data=new Map();const localStorage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
const ctx={window:{},document:{documentElement:{lang:'ru'}},localStorage,crypto:webcrypto,setTimeout,clearTimeout,AbortController,Response,fetch:()=>new Promise(()=>{})};
vm.createContext(ctx);vm.runInContext(read('config.js'),ctx);
assert.equal(ctx.window.QARJY_CONFIG.collectPersonalData,false);
assert.equal(ctx.window.QG_localProfile(false),null);
const p=ctx.window.QG_localProfile(true);assert(p?.guest);assert.equal(ctx.window.QG_localProfile(true).id,p.id);
await assert.rejects(ctx.window.QG_fetch('https://example.invalid',{},20),/timeout/i);
ctx.fetch=async()=>new Response(JSON.stringify([{alias:'test',score:1}]),{status:200});
assert.equal((await (await ctx.window.QG_fetch('https://example.invalid',{},100)).json())[0].score,1);
console.log(JSON.stringify({answerKeys:checked,syntaxChecks:scripts,localLinks:links,guestProfile:'passed',timeout:'passed',schoolPrivacy:'passed'}));
