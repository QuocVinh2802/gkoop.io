const fs = require('fs'); const vm = require('vm');
const ctx = { window: { OOP_DATA: { lectures: [] } }, console, document: {} };
vm.createContext(ctx);
for (const f of fs.readdirSync('data').sort()) if (/^lecture\d+\.js$/.test(f)) vm.runInContext(fs.readFileSync('data/'+f,'utf8'), ctx, {filename:f});
vm.runInContext(fs.readFileSync('js/sims.js','utf8'), ctx, {filename:'sims.js'});
const L = ctx.window.OOP_DATA.lectures; const SIMS = ctx.window.SIMS;
let errs = 0; const err = m => { console.log('ERR', m); errs++; };
console.log('lectures', L.length, 'sims', Object.keys(SIMS).length, 'questions', L.reduce((n,l)=>n+l.quiz.length,0), 'exercises', L.reduce((n,l)=>n+(l.exercises||[]).length,0));
for (const l of L) {
  if (!/^\d\d$/.test(l.id)) err('bad id '+l.id);
  const ids = new Set(); let sims = 0, compares = 0;
  for (const s of l.sections) {
    if (ids.has(s.id)) err(`dup section ${l.id}/${s.id}`); ids.add(s.id);
    if (!s.blocks || !s.blocks.length) err('empty section '+l.id+'/'+s.id);
    for (const b of s.blocks) {
      if (b.t === 'sim') { sims++; if (!SIMS[b.id]) err(`missing sim ${b.id} in ${l.id}/${s.id}`); }
      if (b.t === 'compare') compares++;
      if (b.t === 'code' && typeof b.code !== 'string') err('bad code '+l.id);
      if (b.t === 'table' && (!b.head || !b.rows || b.rows.some(r=>r.length!==b.head.length))) err('bad table '+l.id+'/'+s.id);
    }
  }
  l.quiz.forEach((q,i) => {
    const where = `${l.id} q${i+1}`;
    if (!q.why) err('no why '+where);
    if (q.type === 'input') { if (!q.accept || !q.accept.length) err('no accept '+where); }
    else {
      if (!q.options || q.options.length < 2) err('no options '+where);
      if (!q.type || q.type === 'mcq') { if (!(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)) err('bad answer '+where); }
      if (q.type === 'multi') { if (!Array.isArray(q.answer) || q.answer.some(a=>a<0||a>=q.options.length)) err('bad multi '+where); }
    }
  });
  const exIds = new Set();
  for (const ex of (l.exercises||[])) {
    if (exIds.has(ex.id)) err('dup exercise '+l.id+'/'+ex.id); exIds.add(ex.id);
    if (!ex.manual && (!ex.tests || !ex.solution || !ex.starter)) err('incomplete exercise '+l.id+'/'+ex.id);
  }
  console.log(l.id, l.title, '| sections', l.sections.length, 'sims', sims, 'compares', compares, 'quiz', l.quiz.length, 'ex', (l.exercises||[]).length);
  // internal links
  const raw = fs.readFileSync('data/lecture'+l.id+'.js','utf8');
  for (const m of raw.matchAll(/#\/lecture\/(\d\d)/g)) if (!L.find(x=>x.id===m[1])) err('bad link '+m[0]+' in '+l.id);
}
console.log(errs ? `${errs} errors` : 'no errors');
process.exit(errs?1:0);
