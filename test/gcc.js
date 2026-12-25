/* Compiles C programs with gcc and compares what they print. list = [{ id, c, out }]. Memory and arithmetic checks are on, so undefined behaviour counts as a mistake too. */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync, spawn } = require('child_process');
const gcc = spawnSync('gcc', ['--version']).status === 0;
const run = (cmd, args, env) => new Promise(ok => { const c = spawn(cmd, args, env ? { env } : {}); let out = '', err = ''; c.stdout.on('data', d => out += d); c.stderr.on('data', d => err += d); c.on('close', code => ok({ out, err, code })); });
async function check(list) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-c-')), bad = []; let i = 0;
  const worker = async () => {
    while (i < list.length) {
      const n = i++, x = list[n], f = path.join(dir, 'p' + n); fs.writeFileSync(f + '.c', x.c);
      const r = await run('gcc', ['-std=gnu11', '-w', '-fsanitize=undefined,address', '-fno-sanitize-recover=undefined', '-o', f, f + '.c']); if (r.code) { bad.push(x.id + ' does not compile\n' + r.err + x.c); continue; }
      const z = await run(f, [], { ASAN_OPTIONS: 'detect_leaks=0' }); fs.rmSync(f); if (z.code || z.out.trim() !== String(x.out).trim()) bad.push(`${x.id}: the site says "${x.out}", the program prints "${z.out}" ${z.err.slice(0, 300)}\n${x.c}`);
    }
  };
  await Promise.all(Array.from({ length: Math.max(2, os.cpus().length) }, worker)); fs.rmSync(dir, { recursive: true }); return bad;
}
module.exports = { gcc, check };
