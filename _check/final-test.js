const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const list = await (await fetch('http://127.0.0.1:9333/json/list')).json();
  const target = list.find(x => x.url.startsWith('http://127.0.0.1:8765'));
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let seq = 0, errors = []; const pending = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description || ''));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value || a.description || '').join(' '));
  };
  const send = (method, params) => new Promise(res => { const id = ++seq; pending.set(id, res); ws.send(JSON.stringify({ id, method, params: params || {} })); });
  const ev = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.text); return r.result.result ? r.result.result.value : r.result; };
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:8765/?v=7#/' });
  await sleep(1200);
  console.log('home h1:', await ev("document.querySelector('h1').textContent"));
  for (const id of ['00','01','02','03','04','05','06','07']) {
    await ev(`location.hash='#/lecture/${id}'`); await sleep(450);
    const info = await ev(`JSON.stringify({h1:document.querySelector('.lecture-h1, h1')?.textContent.trim(), sims:document.querySelectorAll('[data-sim]').length, compares:document.querySelectorAll('.compare').length, q:document.querySelectorAll('.q').length, ex:document.querySelectorAll('.exercise').length})`);
    console.log(id, info);
  }
  await ev("location.hash='#/exam'"); await sleep(500);
  console.log('exam questions:', await ev("document.querySelectorAll('.q').length"), 'retry hidden:', await ev("document.querySelector('[data-retry]').hidden"));
  await ev("location.hash='#/progress'"); await sleep(500);
  console.log('progress rows:', await ev("document.querySelectorAll('.mastery-table tbody tr').length"));
  await ev("location.hash='#/lecture/00'"); await sleep(500);
  await ev("document.querySelector('.q[data-q=\"1\"] .q-opt[data-opt=\"2\"]').click()");
  await ev("document.querySelector('[data-submit]').click()"); await sleep(500);
  console.log('quiz result:', await ev("document.querySelector('.quiz-result').textContent.trim()"));
  console.log('quiz explanations:', await ev("document.querySelectorAll('.q-explain:not([hidden])').length"));
  await ev("location.hash='#/lecture/01'"); await sleep(500);
  const sol = await ev("window.OOP_DATA.lectures.find(l=>l.id==='01').exercises[0].solution");
  await ev(`(function(){var ta=document.querySelector('.exercise textarea');ta.value=${JSON.stringify(sol)};ta.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await ev("document.querySelector('.exercise [data-run]').click()");
  let status = '';
  for (let i = 0; i < 40; i++) { await sleep(500); status = await ev("document.querySelector('.exercise [data-status]').textContent.trim()"); if (/Tất cả|Không đạt|Lỗi|Không chạy/.test(status)) break; }
  console.log('exercise status:', status);
  console.log('errors:', errors.length ? errors : 'none');
  await send('Emulation.clearDeviceMetricsOverride');
  ws.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
