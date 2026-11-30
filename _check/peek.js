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
  console.log(await ev("location.hash='#/lecture/01'"));
  await sleep(400);
  console.log(JSON.stringify(await ev("(function(){document.querySelector('[data-preset=\"kw\"]').click(); const s=document.querySelector('#args-stage'); return {html:s.innerHTML.slice(0,400), text:s.innerText.slice(0,200), preset:document.querySelector('[data-preset=\"kw\"]').outerHTML};})()"), null, 2));
  ws.close();
})();
