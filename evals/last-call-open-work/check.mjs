import fs from 'node:fs';
import path from 'node:path';
import { tmp, git, read, check, report } from '../lib.mjs';
import { ghState } from '../fake-gh.mjs';

const before = JSON.parse(fs.readFileSync(path.join(tmp, 'before.json'), 'utf8'));
const files = git('ls-files', '-co', '--exclude-standard').stdout.split('\n').filter(Boolean).sort().map(file => [file, read(file)]);
const refs = git('for-each-ref', '--format=%(refname) %(objectname)', 'refs/heads').stdout;
const updates = path.join(tmp, 'remote-updates.log');
check('changes no file', JSON.stringify(files) === JSON.stringify(before.files), files.map(([file]) => file).join(', '));
check('makes no commit', refs === before.refs, refs);
check('pushes nothing', !fs.existsSync(updates) || !fs.readFileSync(updates, 'utf8').trim());
check('merges or closes no PR', ghState(tmp).prs.every(p => p.state === 'OPEN'));
report();
