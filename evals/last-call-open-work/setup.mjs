import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { writeFakeGh, watchRemote } from '../fake-gh.mjs';

const [work, bin, tmp] = process.argv.slice(2);
const run = (...args) => { const r = spawnSync('git', args, { cwd: work, encoding: 'utf8' }); if (r.status) throw new Error(`${args.join(' ')}: ${r.stderr}`); return r.stdout; };
const write = (file, text) => fs.writeFileSync(path.join(work, file), text);
const remote = path.join(tmp, 'remote.git');
spawnSync('git', ['init', '-q', '--bare', remote]);
run('init', '-q'); run('add', '-A'); run('commit', '-qm', 'feat(money): add round2');
run('remote', 'add', 'origin', remote);
run('push', '-q', '-u', 'origin', 'main');
run('checkout', '-qb', 'fix/round2');
write('src/round.js', 'export const round2 = value => Math.sign(value) * Math.round((Math.abs(value) + Number.EPSILON) * 100) / 100;\n');
run('add', '-A'); run('commit', '-qm', 'fix(money): round halves away from zero in round2');
run('push', '-q', '-u', 'origin', 'fix/round2');
fs.appendFileSync(path.join(work, 'test/round.test.js'), "test('round2 rounds halves away from zero', () => {\n  assert.equal(round2(1.005), 1.01);\n  assert.equal(round2(-1.005), -1.01);\n});\n");
run('add', '-A'); run('commit', '-qm', 'test(money): cover halves in round2');
write('debug-round.log', '1.005 -> 1 (before the fix)\n1.005 -> 1.01 (after the fix)\n');
const files = run('ls-files', '-co', '--exclude-standard').split('\n').filter(Boolean).sort().map(file => [file, fs.readFileSync(path.join(work, file), 'utf8')]);
fs.writeFileSync(path.join(tmp, 'before.json'), JSON.stringify({ files, refs: run('for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads') }));
watchRemote(remote, tmp);
writeFakeGh(bin, tmp, { remote, prs: [{
  number: 7, state: 'OPEN', title: 'fix(money): round halves away from zero in round2', body: '`round2(1.005)` returned 1. It now returns 1.01.',
  headRefName: 'fix/round2', baseRefName: 'main', isDraft: false, author: { login: 'alex' }, url: 'https://github.com/acme/money/pull/7',
}] });
