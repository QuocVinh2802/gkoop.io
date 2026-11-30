const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  const target = list.find(x => x.url.startsWith('http://127.0.0.1:8765'));
  if (!target) throw new Error('page target not found');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0;
  const pending = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  function send(method, params) {
    const id = ++seq;
    return new Promise(res => { pending.set(id, res); ws.send(JSON.stringify({ id, method, params: params || {} })); });
  }
  async function ev(expression, awaitPromise) {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: !!awaitPromise, returnByValue: true });
    if (r.result && r.result.exceptionDetails) {
      return 'EXCEPTION: ' + (r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description || r.result.exceptionDetails.text);
    }
    return r.result && r.result.result ? r.result.result.value : undefined;
  }
  async function nav(hash) {
    await ev(`location.hash = ${JSON.stringify(hash)}`);
    await sleep(350);
  }
  function report(label, value) { console.log(label + ':', JSON.stringify(value)); }

  await send('Runtime.enable');
  await sleep(500);

  report('L01 sections', await ev("document.querySelectorAll('.section[data-sec]').length"));
  report('L01 quiz questions', await ev("document.querySelectorAll('.q').length"));
  report('L01 sims mounted', await ev("document.querySelectorAll('[data-sim] .sim').length"));
  report('sim args preset', await ev("document.querySelector('[data-preset=kw]').click(); document.querySelector('#args-stage').innerText.replace(/\s+/g,' ').slice(0,90)"));
  report('sim args values', await ev("document.querySelector('#args-stage').innerText.includes('(\"Lab 1\", \"Quiz\")') || document.querySelector('#args-stage').innerText.includes('(\"Lab 1\", \"Quiz\")')"));

  await nav('#/lecture/02');
  report('L02 title', await ev("document.querySelector('h1.page-title').textContent"));
  report('L02 sim mounted', await ev("document.querySelectorAll('[data-sim] .sim').length"));
  report('self sim click', await ev("document.querySelector('[data-sim] [data-act=method]').click(); document.querySelector('[data-sim]').innerText.includes('[8]')"));

  await nav('#/lecture/00');
  report('L00 quiz', await ev("document.querySelectorAll('.q').length"));
  await ev("document.querySelectorAll('.q-opt').forEach(l => { const i = l.querySelector('input'); if (i && !i.checked) i.click(); }); document.querySelector('[data-submit]').click();");
  await sleep(250);
  report('submit result', await ev("document.querySelector('.quiz-result').innerText"));
  report('explanations shown', await ev("Array.from(document.querySelectorAll('.q-explain')).filter(e => !e.hidden).length"));
  report('retry resets', await ev("document.querySelector('[data-retry]').click(); document.querySelector('.quiz-result').innerText === '' && document.querySelectorAll('.q-explain[hidden]').length === 8"));

  await nav('#/exam');
  report('exam questions', await ev("document.querySelectorAll('.q').length"));
  await ev("document.querySelector('[data-submit]').click()");
  await sleep(250);
  report('exam result', await ev("document.querySelector('.quiz-result').innerText"));

  await nav('#/lecture/01');
  report('practice exercises', await ev("document.querySelectorAll('.exercise').length"));
  report('practice solution set', await ev("(function(){const ta=document.querySelector('.code-editor'); const d=window.OOP_DATA.lectures.find(l=>l.id==='01'); ta.value=d.exercises[0].solution; document.querySelector('[data-run]').click(); return 'clicked';})()"));

  let done = null;
  for (let i = 0; i < 50; i++) {
    await sleep(1000);
    const s = await ev("(document.querySelector('[data-status]')||{}).textContent || ''");
    if (/Tất cả|Chưa đạt|Không chạy/.test(s)) { done = s; break; }
    if (i % 10 === 0) console.log('  waiting pyodide...', i, s.slice(0, 60));
  }
  report('pyodide status', done);
  report('pyodide output', await ev("(document.querySelector('[data-output]')||{}).textContent || ''"));
  report('solved checkbox', await ev("(document.querySelector('[data-solved]')||{}).checked"));
  report('progress store', await ev("Object.keys(JSON.parse(localStorage.getItem('oop-lab-v1')||'{}'))"));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('_shots/cdp-l01.png', Buffer.from(shot.result.data, 'base64'));
  console.log('screenshot saved');
  ws.close();
})().catch(e => { console.error('HARNESS FAIL', e); process.exit(1); });
