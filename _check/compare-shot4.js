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
  const shot = async name => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('_shots/' + name + '.png', Buffer.from(s.result.data, 'base64')); };
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const [lec, name] of [['02','compare-l02d'], ['03','compare-l03d']]) {
    await send('Page.navigate', { url: 'http://127.0.0.1:8765/?v=5#/lecture/' + lec });
    await sleep(1200);
    console.log(lec, 'count', await ev("document.querySelectorAll('.compare').length"), 'overflow', await ev("JSON.stringify([...document.querySelectorAll('.compare pre')].map(p=>[p.clientWidth,p.scrollWidth]))"));
    await ev("document.querySelectorAll('.compare')[0].scrollIntoView({block:'center', behavior:'instant'})");
    await sleep(400); await shot(name);
  }
  await send('Emulation.clearDeviceMetricsOverride');
  ws.close();
})().catch(e => { console.error(e); process.exit(1); });
