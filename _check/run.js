const fs = require('fs');
const vm = require('vm');
const cp = require('child_process');
const ctx = { window: { OOP_DATA: { lectures: [] } }, console };
vm.createContext(ctx);
for (const f of fs.readdirSync('data').sort()) {
  if (!/^lecture\d+\.js$/.test(f)) continue;
  vm.runInContext(fs.readFileSync('data/' + f, 'utf8'), ctx, { filename: f });
}
const lectures = ctx.window.OOP_DATA.lectures;
let pass = 0, fail = 0;
for (const l of lectures) {
  for (const ex of (l.exercises || [])) {
    if (ex.manual) continue;
    const file = `_check/${l.id}-${ex.id}.py`;
    fs.writeFileSync(file, ex.solution + '\n\n' + ex.tests + '\n');
    try {
      cp.execFileSync('python', [file], { stdio: 'pipe', timeout: 15000 });
      console.log('PASS', l.id, ex.id);
      pass++;
    } catch (e) {
      console.log('FAIL', l.id, ex.id);
      console.log((e.stderr || '').toString().split('\n').slice(-12).join('\n'));
      fail++;
    }
  }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
