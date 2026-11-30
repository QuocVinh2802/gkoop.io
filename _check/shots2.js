const fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  const target = list.find(x => x.url.startsWith('http://127.0.0.1:8765'));
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0; const pending = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params) => new Promise(res => { const id = ++seq; pending.set(id, res); ws.send(JSON.stringify({ id, method, params: params || {} })); });
  const ev = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true }); return r.result.result ? r.result.result.value : r.result; };
  async function nav(hash) { await ev(`location.hash='${hash}'`); await sleep(500); }
  async function shot(name) { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('_shots/' + name + '.png', Buffer.from(s.result.data, 'base64')); }
  const go = sel => ev(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:'start', behavior:'instant'}); window.scrollBy(0,-70); 'ok'`);
  await ev("localStorage.setItem('oop-lab-theme','dark')");
  await nav('#/lecture/02');
  await ev("document.querySelector('#sec-self [data-act=method]').click(); document.querySelector('#sec-self [data-act=method]').click();");
  await go('#sec-self [data-sim]'); await sleep(500); await shot('sim-self2');

  await nav('#/lecture/03');
  await go('.diagram-wrap'); await sleep(500); await shot('diagram2');

  await nav('#/lecture/06');
  await ev("document.querySelector('#sec-iter [data-act=iter]').click(); document.querySelector('#sec-iter [data-act=next]').click(); document.querySelector('#sec-iter [data-act=next]').click();");
  await go('#sec-iter [data-sim]'); await sleep(500); await shot('sim-iter2');

  await nav('#/lecture/05');
  await ev("document.querySelector('#sec-property [data-sim] [data-act=set]').click(); document.querySelector('#sec-property [data-sim] [data-act=get]').click();");
  await go('#sec-property [data-sim]'); await sleep(500); await shot('sim-property');

  await nav('#/lecture/07');
  await ev("document.querySelector('#sec-mro [data-sim] [data-act=step]').click(); document.querySelector('#sec-mro [data-sim] [data-act=step]').click(); document.querySelector('#sec-mro [data-sim] [data-act=step]').click();");
  await go('#sec-mro [data-sim]'); await sleep(500); await shot('sim-mro');

  await nav('#/lecture/01');
  await go('.exercise'); await sleep(500); await shot('practice2');

  await nav('#/progress');
  await go('.mastery-table'); await sleep(400); await shot('progress2');

  await ev("localStorage.setItem('oop-lab-theme','light'); location.reload();");
  await sleep(1200); await shot('light-home2');
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
