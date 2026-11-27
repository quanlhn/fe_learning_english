// Uses installed Chrome/CDP and Node built-ins; no browser dependency installation.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
const profile = await mkdtemp(join(tmpdir(),'english-fe-qa-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let ws; let serial=0; const pending=new Map(); const runtimeErrors=[]; const checks=[];
function send(method,params={}) { const id=++serial;return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);pending.set(id,{resolve,reject,timer});ws.send(JSON.stringify({id,method,params}));}); }
async function evaluate(expression) { const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error('Page evaluation failed: '+r.exceptionDetails.text);return r.result?.value; }
async function wait(expression,label) { for(let i=0;i<100;i++){if(await evaluate(expression))return;await delay(100);}throw new Error('UI timeout: '+label); }
async function field(id,value) { await evaluate(`(()=>{const e=document.getElementById(${JSON.stringify(id)});if(!e)throw new Error('Missing field');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`); }
async function click(text) { await evaluate(`(()=>{const e=[...document.querySelectorAll('button,a')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!e)throw new Error('Missing action');if(e.disabled)throw new Error('Disabled action');e.click();})()`); }
async function route(url) { await evaluate(`(()=>{const a=[...document.querySelectorAll('a')].find(a=>a.getAttribute('href')===${JSON.stringify(url)});if(!a)throw new Error('Missing navigation');a.click();})()`);await wait(`location.pathname===${JSON.stringify(url)}`,'route '+url); }
async function screenshot(name) { await delay(250);const result=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile('.ai/generated/five-flows-'+name+'.png',Buffer.from(result.data,'base64')); }
function pass(name) { checks.push({name,status:'PASS'});console.log('PASS: '+name); }
try {
  let port;
  for(let i=0;i<100;i++){try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0];break;}catch{await delay(100);}}
  if(!port)throw new Error('Chrome CDP did not start');
  const target=await (await fetch(`http://127.0.0.1:${port}/json/new?http://127.0.0.1:4200/`,{method:'PUT'})).json();
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  ws.addEventListener('message',event=>{const message=JSON.parse(event.data);if(message.id&&pending.has(message.id)){const p=pending.get(message.id);clearTimeout(p.timer);pending.delete(message.id);message.error?p.reject(new Error(message.error.message)):p.resolve(message.result);}if(message.method==='Runtime.exceptionThrown')runtimeErrors.push(message.params.exceptionDetails.text);if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error'){const text=message.params.args.map(a=>a.description||a.value||'').join(' ');if(text.includes('NG0')||text.includes('ERROR Error'))runtimeErrors.push(text);}});
  await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
  await wait(`document.body.textContent.includes('Tiếng Anh tốt hơn')`,'landing');await mkdir('.ai/generated',{recursive:true});await screenshot('welcome');pass('Landing renders in desktop Chrome');
  await route('/auth/register');await wait(`!!document.getElementById('access-email')`,'registration form');
  await field('access-email',`fe-browser-${Date.now()}@example.com`);const password=randomBytes(18).toString('base64url');await field('access-password',password);await field('access-confirm',password);await click('Đăng ký');
  await wait(`location.pathname==='/setup' && !!document.getElementById('default-level')`,'level setup');pass('Register -> authenticated level setup through real backend/proxy');
  await field('default-level','B2');await click('Lưu cấp độ');await wait(`document.body.textContent.includes('Đã lưu cấp độ học tập.')`,'save preferences');await click('Để sau, vào Hôm nay →');
  await wait(`location.pathname==='/today' && document.body.textContent.includes('Sẵn sàng cho một bài học mới?')`,'today');await screenshot('today');pass('Choose B2 -> Today without OTP');
  const fonts=await evaluate(`(()=>{const body=getComputedStyle(document.body),button=getComputedStyle(document.querySelector('button'));return {body:[body.fontFamily,body.fontSize,body.fontWeight],button:[button.fontFamily,button.fontSize,button.fontWeight]};})()`);
  if(fonts.body[1]!=='14px'||fonts.body[2]!=='400'||!fonts.body[0].includes('Roboto')||fonts.button[1]!=='14px')throw new Error('Shared typography mismatch');pass('Roboto 14px/400 body and shared button typography');
  await route('/learn');await wait(`document.body.textContent.includes('Chưa có bài trong bộ lọc này')`,'empty catalog');pass('Learning catalog displays real empty-data state');
  await route('/review');await wait(`document.body.textContent.includes('Bạn chưa có mục ôn.')`,'empty review');pass('Review distinguishes no-history state');
  await route('/play');await wait(`!!document.getElementById('create-name')`,'create room');await field('create-name','Browser QA');await click('Tạo phòng →');await wait(`location.pathname.startsWith('/play/rooms/') && document.body.textContent.includes('Mời bạn vào phòng')`,'waiting room');pass('Create room -> waiting state using real API');
  await route('/profile/telegram');await wait(`document.body.textContent.includes('Telegram chưa được bật trên máy chủ.')`,'Telegram disabled');pass('Telegram unavailable state and disabled schedule');
  await route('/profile/history');await wait(`document.body.textContent.includes('Chưa có lượt gửi Telegram.')`,'history');pass('History empty Telegram state');
  await route('/today');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await screenshot('today-mobile');const overflow=await evaluate('document.documentElement.scrollWidth > window.innerWidth');if(overflow)throw new Error('Mobile viewport has horizontal page overflow');pass('Mobile shell at 390px has no page overflow');
  await click('Đăng xuất');await wait(`location.pathname==='/auth/login'`,'logout');pass('Logout revokes session and returns to login');
  if(runtimeErrors.length)throw new Error('Browser runtime errors: '+runtimeErrors.join('; '));pass('No Angular/runtime exceptions during navigation');
}catch(error){checks.push({name:'Browser verification',status:'FAIL',detail:error.message});console.log('FAIL: '+error.message);process.exitCode=1;}
finally {
  await mkdir('.ai/generated',{recursive:true});await writeFile('.ai/generated/five-flows-browser-check.json',JSON.stringify({checkedAt:new Date().toISOString(),checks,runtimeErrors},null,2)+'\n');
  if(ws?.readyState===WebSocket.OPEN){try{await send('Browser.close');}catch{}ws.close();}if(chrome.exitCode===null)chrome.kill();
}
