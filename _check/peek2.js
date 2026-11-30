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
  console.log(await ev("location.hash='#/lecture/03'"));
  await sleep(600);
  console.log(JSON.stringify(await ev("(function(){const d=document.querySelectorAll('.diagram-wrap'); const r=d[0]?d[0].getBoundingClientRect():null; return {count:d.length, rect:r?{top:r.top,height:r.height,width:r.width}:null, scrollY:window.scrollY, diagH:d[0]?d[0].querySelector('.diagram').getBoundingClientRect().height:null, html:d[0]?d[0].innerHTML.slice(0,200):null, errors:window.__err||null};})()"), null, 2));
  console.log(JSON.stringify(await ev("(function(){const d=document.querySelector('.diagram-wrap'); if(!d) return 'no diagram'; d.scrollIntoView({block:'center'}); return {scrollY:window.scrollY, top:d.getBoundingClientRect().top};})()")));
  await sleep(300);
  console.log(JSON.stringify(await ev("({scrollY:window.scrollY, top:document.querySelector('.diagram-wrap').getBoundingClientRect().top})")));
  ws.close();
})();
