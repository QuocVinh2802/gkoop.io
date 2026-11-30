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
  async function nav(hash) { await ev(`location.hash='${hash}'`); await sleep(450); }
  async function shot(name) {
    const s = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('_shots/' + name + '.png', Buffer.from(s.result.data, 'base64'));
  }
  await send('Page.enable');

  await nav('#/lecture/02');
  await ev("document.querySelector('[data-act=method]').click(); document.getElementById('sec-self').scrollIntoView({block:'start'});");
  await sleep(400);
  await shot('sim-self');

  await nav('#/lecture/03');
  await ev("document.querySelector('.diagram-wrap').scrollIntoView({block:'center'});");
  await sleep(400);
  await shot('diagram');

  await nav('#/lecture/06');
  await ev("document.querySelector('[data-act=iter]').click(); document.querySelector('[data-act=next]').click(); document.getElementById('sec-iter').scrollIntoView({block:'start'});");
  await sleep(400);
  await shot('sim-iter');

  await nav('#/lecture/05');
  await ev("document.querySelector('[data-sim] [data-act=set]').click(); document.querySelector('[data-sim] [data-act=get]').click(); document.querySelector('.quiz').scrollIntoView({block:'start'});");
  await sleep(300);
  await ev("document.querySelector('.quiz').scrollIntoView({block:'start'});");
  await shot('quiz');

  await nav('#/lecture/01');
  await ev("document.querySelectorAll('.exercise')[0].scrollIntoView({block:'start'});");
  await sleep(300);
  await shot('practice');

  await nav('#/progress');
  await shot('progress');

  await ev("localStorage.setItem('oop-lab-theme','light'); location.reload();");
  await sleep(1200);
  await shot('light-home');

  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
