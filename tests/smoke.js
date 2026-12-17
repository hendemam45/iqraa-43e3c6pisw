#!/usr/bin/env node
/* Smoke test — اقرأ معي
 * Usage: node tests/smoke.js [--url https://...] [--w 390] [--h 844]
 * Requires: google-chrome installed. No npm dependencies (uses Node 20+ fetch/WebSocket).
 * Fails (exit 1) on: console errors, uncaught exceptions, 4xx/5xx responses,
 * visible literal "${" text (a template that never evaluated), or a nav tab that renders nothing.
 */
const { spawn } = require('child_process');
const args = {}; process.argv.slice(2).forEach((v,i,a)=>{ if(v.startsWith('--')) args[v.slice(2)] = a[i+1]; });
const URL_ = args.url || 'https://hendemam45.github.io/iqraa-43e3c6pisw/';
const W = +(args.w||390), H = +(args.h||844);
const PORT = 9500 + Math.floor(Math.random()*300);
const sleep = ms => new Promise(r=>setTimeout(r,ms));

(async () => {
  const chrome = spawn('/usr/bin/google-chrome', ['--headless=new','--no-sandbox','--disable-gpu',
    '--remote-debugging-port='+PORT,'--user-data-dir=/tmp/smoke-'+PORT,'--disable-dev-shm-usage',
    '--no-first-run','--no-default-browser-check','about:blank'], {stdio:['ignore','ignore','ignore']});
  let ws;
  for (let i=0;i<120;i++){ try{ const r=await fetch('http://127.0.0.1:'+PORT+'/json/version'); const j=await r.json(); if(j.webSocketDebuggerUrl){ws=j.webSocketDebuggerUrl;break;} }catch(e){} await sleep(100); }
  if(!ws){ console.error('FAIL: could not start chrome'); process.exit(1); }
  const w = new WebSocket(ws); let id=0; const pend=new Map(); const events=[];
  await new Promise((res,rej)=>{ w.onopen=res; w.onerror=rej; });
  w.onmessage = m => { const d=JSON.parse(m.data); if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);} else if(d.method) events.push(d); };
  const send = (method,params={},sid)=>new Promise(res=>{ const mid=++id; pend.set(mid,res); w.send(JSON.stringify({id:mid,method,params,sessionId:sid})); });
  const { result:{ targetInfos } } = await send('Target.getTargets');
  const page = targetInfos.find(t=>t.type==='page');
  const { result:{ sessionId } } = await send('Target.attachToTarget',{targetId:page.targetId,flatten:true});
  const S = (m,p)=>send(m,p,sessionId);
  await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable'); await S('Network.enable');
  await S('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:true});
  await S('Page.navigate',{url:URL_});
  await sleep(9000);

  const fails = [];
  const consoleErrs = events.filter(e=>e.method==='Runtime.consoleAPICalled'&&e.params.type==='error')
    .map(e=>(e.params.args||[]).map(x=>x.value||x.description||'').join(' ').slice(0,140));
  const exceptions = events.filter(e=>e.method==='Runtime.exceptionThrown')
    .map(e=>((e.params.exceptionDetails.exception||{}).description||'').split('\n')[0].slice(0,140));
  const bad = events.filter(e=>e.method==='Network.responseReceived'&&e.params.response.status>=400)
    .map(e=>e.params.response.status+' '+e.params.response.url);
  if (consoleErrs.length) fails.push('console errors: '+JSON.stringify(consoleErrs.slice(0,3)));
  if (exceptions.length) fails.push('exceptions: '+JSON.stringify(exceptions.slice(0,3)));
  if (bad.length) fails.push('bad responses: '+JSON.stringify(bad.slice(0,3)));

  const probe = await S('Runtime.evaluate',{returnByValue:true,expression:`(()=>{
    const raw=[...document.querySelectorAll('body *')].filter(e=>e.tagName!=='SCRIPT'&&e.children.length===0
      &&getComputedStyle(e).display!=='none'&&e.textContent.includes('\${')).map(e=>e.textContent.trim().slice(0,30));
    const tabs=[...document.querySelectorAll('nav button, [role=tab], .tab')];
    return JSON.stringify({raw:raw.slice(0,3), tabs:tabs.length, title:document.title,
      textLen:(document.body.innerText||'').trim().length});
  })()`});
  const info = JSON.parse(probe.result.result.value||'{}');
  if (info.raw && info.raw.length) fails.push('unevaluated template text visible: '+JSON.stringify(info.raw));
  if (!info.textLen || info.textLen < 40) fails.push('page body is empty (textLen='+info.textLen+')');
  if (!info.title) fails.push('empty document title');

  // walk the main screens: click up to 3 visible buttons and assert nothing breaks
  for (let step=0; step<3; step++){
    const r = await S('Runtime.evaluate',{returnByValue:true,expression:`(()=>{
      const btns=[...document.querySelectorAll('button,a[href],nav button,[role=button]')].filter(b=>{
        const s=getComputedStyle(b); const r=b.getBoundingClientRect();
        return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0&&(b.textContent||'').trim().length>0;
      });
      if(!btns[${step}]) return 'nobtn';
      btns[${step}].click(); return 'clicked:'+(btns[${step}].textContent||'').trim().slice(0,18);
    })()`});
    const res = r.result.result.value;
    if (!res || res === 'nobtn') break;
    await sleep(1200);
    const v = await S('Runtime.evaluate',{returnByValue:true,expression:`(()=>{
      const raw=[...document.querySelectorAll('body *')].filter(e=>e.tagName!=='SCRIPT'&&e.children.length===0
        &&getComputedStyle(e).display!=='none'&&e.textContent.includes('\${')).length;
      return JSON.stringify({len:(document.body.innerText||'').trim().length, raw:raw});
    })()`});
    const st = JSON.parse(v.result.result.value||'{}');
    if (st.raw) fails.push('after "'+res+'" the page shows unevaluated template text');
    if (!st.len || st.len < 40) fails.push('after "'+res+'" the page renders nothing');
    const errs2 = events.filter(e=>e.method==='Runtime.exceptionThrown').length;
    if (errs2 > 0) fails.push('exception after "'+res+'"');
  }

  if (fails.length) { console.error('FAIL '+URL_); fails.forEach(f=>console.error(' - '+f)); chrome.kill(); process.exit(1); }
  console.log('PASS '+URL_+' | title='+info.title+' tabs='+info.tabs+' textLen='+info.textLen+' errors=0 4xx=0');
  chrome.kill(); process.exit(0);
})().catch(e=>{ console.error('FAIL '+URL_+' — '+e.message); process.exit(1); });
