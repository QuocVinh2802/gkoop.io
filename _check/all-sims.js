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
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text + ' :: ' + (m.params.exceptionDetails.exception?.description || '').split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error: ' + m.params.args.map(a => a.value || a.description || '').join(' '));
  };
  const send = (method, params) => new Promise(res => { const id = ++seq; pending.set(id, res); ws.send(JSON.stringify({ id, method, params: params || {} })); });
  const ev = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true }); return r.result.result ? r.result.result.value : null; };
  await send('Runtime.enable');
  await send('Page.navigate', { url: 'http://127.0.0.1:8765/?v=8#/lecture/01' });
  await sleep(1200);
  let total = 0;
  for (const id of ['01','02','03','04','05','06','07']) {
    await ev(`location.hash='#/lecture/${id}'`); await sleep(450);
    const n = await ev("document.querySelectorAll('[data-sim]').length");
    for (let i = 0; i < n; i++) {
      errors = [];
      const name = await ev(`document.querySelectorAll('[data-sim]')[${i}].getAttribute('data-sim')`);
      const acts = await ev(`[...document.querySelectorAll('[data-sim]')[${i}].querySelectorAll('button')].map(b=>b.textContent.trim())`);
      await ev(`(function(){var s=document.querySelectorAll('[data-sim]')[${i}]; s.querySelectorAll('button').forEach(b=>b.click());})()`);
      await sleep(250);
      const read = await ev(`document.querySelectorAll('[data-sim]')[${i}].querySelector('.sim-read')?.textContent.trim().slice(0,40) || ''`);
      const log = await ev(`document.querySelectorAll('[data-sim]')[${i}].querySelectorAll('.sim-log > div').length`);
      total++;
      console.log(`${id}/${name} buttons=${acts.length} log=${log} read=${read ? 'yes' : 'NO'} ${errors.length ? 'ERRORS ' + errors.join(' | ') : ''}`);
    }
  }
  console.log('checked', total, 'sims');
  ws.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
