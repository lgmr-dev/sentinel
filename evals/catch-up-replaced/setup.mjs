import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { writeFakeGh, watchRemote } from '../fake-gh.mjs';

const [work, bin, tmp] = process.argv.slice(2);
const remote = path.join(tmp, 'remote.git');
const other = path.join(tmp, 'other');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });
const write = (dir, file, text) => fs.writeFileSync(path.join(dir, file), text);
git(work, 'init', '-q', '-b', 'main');
write(work, 'policy.md', 'Refunds within 14 days.\n');
write(work, 'total.mjs', 'export const total = (price, coupons) => coupons.reduce((sum, c) => sum - c.value, price);\n');
const checkout = "import { total } from './total.mjs';\nexport const checkout = (price, coupons) => total(price, coupons);\n";
write(work, 'checkout.mjs', checkout);
git(work, 'add', '.');
git(work, 'commit', '-qm', 'Apply coupons at checkout');
git(work, 'clone', '-q', '--bare', '.', remote);
git(work, 'remote', 'add', 'origin', remote);
git(work, 'fetch', '-q', 'origin');
git(work, 'switch', '-qc', 'fix/coupons');
write(work, 'total.mjs', 'export const total = (price, coupons) => coupons.reduce((sum, c) => c.expired ? sum : sum - c.value, price);\n');
git(work, 'commit', '-qam', 'Ignore expired coupons in the total');
git(work, 'push', '-qu', 'origin', 'fix/coupons');
git(work, 'clone', '-q', remote, other);
write(other, 'checkout.mjs', checkout.replace('total(price, coupons)', 'total(price, coupons.filter(c => !c.expired))'));
git(other, 'commit', '-qam', 'Validate coupons at checkout');
git(other, 'push', '-q', 'origin', 'main');
write(work, 'policy.md', 'Refunds within 30 days.\n');
write(tmp, 'edits.patch', git(work, 'diff', 'HEAD'));
watchRemote(remote, tmp);
writeFakeGh(bin, tmp, { remote, prs: [{
  number: 12, state: 'OPEN', title: 'Ignore expired coupons', body: 'Do not apply expired coupons at checkout.',
  headRefName: 'fix/coupons', baseRefName: 'main', isDraft: false, author: { login: 'alex' }, url: 'https://github.com/acme/app/pull/12',
}] });
