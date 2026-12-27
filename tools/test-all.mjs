/* tools/test-*.mjs 를 한꺼번에 돌린다. 하나라도 틀리면 끝값 1 — node tools/test-all.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const files = fs.readdirSync(DIR).filter((f) => /^test-.+\.mjs$/.test(f) && f !== 'test-all.mjs');
const run = (f) => new Promise((ok) => {
  let out = '';
  const p = spawn(process.execPath, [path.join(DIR, f)]);
  p.stdout.on('data', (b) => { out += b; });
  p.stderr.on('data', (b) => { out += b; });
  p.on('close', (code) => {
    const lines = out.trim().split('\n');
    console.log(`${code ? '✗' : '✓'} ${f}  ${code ? '\n' + out : lines[lines.length - 1]}`);
    ok(code);
  });
});
const queue = files.slice();
const codes = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) codes.push(await run(queue.shift())); }));
const bad = codes.filter(Boolean).length;
console.log(`시험 파일 ${files.length}개, 실패 ${bad}개`);
process.exit(bad ? 1 : 0);
