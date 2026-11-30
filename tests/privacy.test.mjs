import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const addressOf = (user, domain) => `${user}${'@'}${domain}`;
const unixPath = (...parts) => ['', ...parts].join('/');
const personal = addressOf('alice', 'mail.example-isp.net');
const mailbox = addressOf('Alice', ['Gmail', 'com'].join('.'));
const noreply = addressOf('1+a', 'users.noreply.github.com');

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'privacy-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const env = { ...process.env, HOME: dir, GIT_CONFIG_NOSYSTEM: '1', GIT_TERMINAL_PROMPT: '0' };
  for (const name of Object.keys(env)) if (name.startsWith('GIT_') && !['GIT_CONFIG_NOSYSTEM', 'GIT_TERMINAL_PROMPT'].includes(name)) delete env[name];
  const repo = path.join(dir, 'repo');
  const run = (args, { as = noreply, committer = as, input, cwd = repo, extra = {} } = {}) => spawnSync('git', args, {
    cwd, input, encoding: 'utf8',
    env: { ...env, GIT_AUTHOR_NAME: 'T', GIT_COMMITTER_NAME: 'T', GIT_AUTHOR_EMAIL: as, GIT_COMMITTER_EMAIL: committer, ...extra },
  });
  const ok = (...a) => {
    const result = run(...a);
    assert.equal(result.status, 0, result.stderr);
  };
  ok(['init', '-q', '--bare', '-b', 'main', path.join(dir, 'remote.git')], { cwd: dir });
  ok(['clone', '-q', path.join(dir, 'remote.git'), repo], { cwd: dir });
  fs.cpSync(path.join(root, 'tools/privacy.sh'), path.join(repo, 'tools/privacy.sh'));
  fs.cpSync(path.join(root, 'tools/hooks'), path.join(repo, 'tools/hooks'), { recursive: true });
  ok(['add', 'tools']);
  ok(['commit', '-q', '-m', 'old history with a personal address'], { as: personal });
  ok(['push', '-q', 'origin', 'main']);
  ok(['config', 'core.hooksPath', 'tools/hooks']);
  const write = (name, text) => {
    fs.mkdirSync(path.dirname(path.join(repo, name)), { recursive: true });
    fs.writeFileSync(path.join(repo, name), text);
    ok(['add', '--', name]);
  };
  return { repo, run, write };
}

const skip = process.platform === 'win32' && 'the hooks run in bash on macOS and Linux';

const files = [
  ['a home path', unixPath('home', 'alice', '.config'), false],
  ['a Windows home path', ['C:', 'Users', 'alice', 'x'].join('\\'), false],
  ['a Git Bash home path', unixPath('c', 'Users', 'alice', 'x'), false],
  ['a compiler flag', `-I${unixPath('home', 'alice', 'include')}`, false],
  ['an escaped JSON string', `"a\\n${unixPath('home', 'alice')}"`, false],
  ['a lower-case macOS home path', unixPath('users', 'alice'), false],
  ['an ASP.NET Home folder', 'Views/Home/Index.cshtml', true],
  ['a file URL', `file://${unixPath('Users', 'alice', 'x')}`, false],
  ['a personal mailbox', `contact: ${mailbox}.`, false],
  ['a home path after a URL in minified JSON', `{"u":"https://a.example/x","p":"${unixPath('home', 'alice', '.ssh')}"}`, false],
  ['a home path after a URL and a comma', `https://a.example/x,${unixPath('home', 'alice')}`, false],
  ['a file URL with a host', `file://localhost${unixPath('home', 'alice', 'x')}`, false],
  ['a file URL with an encoded name', `file://${unixPath('home', '%C3%A9lise', 'x')}`, false],
  ['a printf format after a home folder', `printf '${unixPath('home', '%s')}'`, true],
  ['a Windows home path without a drive', ['', 'Users', 'alice', 'secret'].join('\\'), false],
  ['a home path after a URL in a table', `|https://a.example/x|${unixPath('home', 'alice', 'k')}|`, false],
  ['a home folder in a WSL share', ['', '', 'wsl$', 'Ubuntu', 'home', 'alice'].join('\\'), false],
  ['an upper-case web URL with a home-like path', 'HTTPS://github.com/o/r/blob/main/root/README', true],
  ['a web URL with an IPv6 host', 'http://[::1]:8080/api/home/settings', true],
  ['a web URL with parentheses in its path', 'https://github.com/o/r/blob/main/app/(auth)/home/page.tsx', true],
  ['a home path after a Markdown link', `[d](https://a.example/x)${unixPath('home', 'alice')}`, false],
  ['a web URL with a home-like path', 'https://github.com/o/r/blob/main/portable/root/README', true],
  ['test data with an address', addressOf('a', 'x.io'), true],
  ['a Tuta mailbox', addressOf('alice', 'tuta.com'), false],
  ['a NetEase mailbox', addressOf('alice', '163.com'), false],
  ['an AT&T mailbox in a mailmap', `Alice <${addressOf('alice', 'att.net')}>`, false],
  ['a HEY mailbox', addressOf('alice', 'hey.com'), false],
  ['a quoted Windows profile with a space', `"${['C:', 'Users', 'Bob Smith', 'x'].join('\\')}"`, false],
  ['a Git Bash profile with a space', `"${unixPath('c', 'Users', 'Bob Smith', 'x')}"`, false],
  ['a Linux home path in prose', `the ${unixPath('home', 'alice')} folder`, false],
  ['a personal mailbox with a Unicode local part', addressOf('josé', 'gmail.com'), false],
  ['the shared and public system folders', `${unixPath('Users', 'Shared', 'tool')} ${['C:', 'Users', 'Public', 'Desktop'].join('\\')}`, true],
  ['a personal mailbox before a file extension', `token_${addressOf('alice', 'gmail.com')}.json`, false],
  ['a Linux home folder with a system folder name', unixPath('home', 'default', '.ssh'), false],
];
for (const [name, text, passes] of files) {
  test(`pre-commit ${passes ? 'accepts' : 'stops'} ${name}`, { skip }, (t) => {
    const { run, write } = setup(t);
    write('f.txt', `${text}\n`);
    assert.equal(run(['commit', '-q', '-m', 'f']).status === 0, passes);
  });
}

test('pre-commit stops a non-ASCII home folder name in the C locale', { skip }, (t) => {
  const { run, write } = setup(t);
  write('f.txt', `${unixPath('Users', 'élise', 'secret')}\n`);
  assert.notEqual(run(['commit', '-q', '-m', 'f'], { extra: { LC_ALL: 'C', LANG: 'C' } }).status, 0);
});

test('the index check stops when git grep fails', { skip }, (t) => {
  const { repo, run, write } = setup(t);
  const real = spawnSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout.trim();
  const shim = path.join(repo, '..', 'shim');
  fs.mkdirSync(shim);
  fs.writeFileSync(path.join(shim, 'git'), `#!/bin/sh\n[ "$1" = grep ] && exit 128\nexec '${real}' "$@"\n`, { mode: 0o755 });
  write('f.txt', 'x\n');
  const result = spawnSync('bash', ['tools/privacy.sh', 'index'], { cwd: repo, env: { ...process.env, PATH: `${shim}${path.delimiter}${process.env.PATH}` } });
  assert.equal(result.status, 2);
});

test('pre-commit stops a symbolic link, home folders and mailboxes in path names', { skip }, (t) => {
  const { repo, run, write } = setup(t);
  fs.symlinkSync(os.tmpdir(), path.join(repo, 'link'));
  run(['add', 'link']);
  assert.notEqual(run(['commit', '-q', '-m', 'link']).status, 0);
  run(['rm', '-q', '--cached', 'link']);
  write(['backup', 'Users', 'élise', 'f'].join('/'), 'x\n');
  assert.notEqual(run(['commit', '-q', '-m', 'names']).status, 0);
  run(['rm', '-rq', '--cached', 'backup']);
  write(`notes-${mailbox}.txt`, 'x\n');
  assert.notEqual(run(['commit', '-q', '-m', 'names']).status, 0);
  run(['rm', '-q', '--cached', `notes-${mailbox}.txt`]);
  write(`notes-${personal}.txt`, 'x\n');
  assert.notEqual(run(['commit', '-q', '-m', 'names']).status, 0);
});

test('pre-push reads the real commits and not replacement objects', { skip }, (t) => {
  const { run } = setup(t);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'x'], { as: personal }).status, 0);
  const tree = run(['rev-parse', 'HEAD^{tree}']).stdout.trim();
  const clean = run(['commit-tree', tree, '-p', 'HEAD~1', '-m', 'x']).stdout.trim();
  assert.equal(run(['replace', 'HEAD', clean]).status, 0);
  assert.notEqual(run(['push', '-q', 'origin', 'HEAD:refs/heads/replaced']).status, 0);
});

const pushes = [
  ['a vendor co-author trailer', { message: `x\n\nCo-Authored-By: Bot <${addressOf('noreply', 'anthropic.com')}>` }, true],
  ['a package tag in the message', { message: 'Update package@next and node@v20.1' }, true],
  ['a personal Signed-off-by trailer', { message: `x\n\nSigned-off-by: A <${personal}>` }, false],
  ['a noreply address of a private domain', { message: `x\n\nCo-authored-by: A <${addressOf('noreply', 'corp-mail.net')}>` }, false],
  ['a personal author', { as: personal, committer: noreply }, false],
  ['a personal committer', { committer: personal }, false],
  ['a home path in the message', { message: `see ${unixPath('Users', 'alice', 'notes')}` }, false],
  ['a personal address in the ref name', { ref: `refs/heads/${personal}` }, false],
  ['an SSH remote in the message', { message: `Push to ${addressOf('git', 'github.com')}:o/r.git` }, true],
  ['an ssh URL in the message', { message: `Clone ssh://${addressOf('git', 'github.com')}/o/r.git` }, true],
  ['a personal address after an SSH remote and a comma', { message: `See ${addressOf('git', 'github.com')}:o/r.git,${personal}` }, false],
  ['a generic type in a trailer', { message: 'x\n\nCaused-by: List<String> change' }, true],
  ['a GitHub web-flow committer', { committer: addressOf('web-flow', 'github.com') }, true],
  ['a personal address that ends in -git before a colon', { message: `Ask ${addressOf('team-git', 'corp-mail.net')}: now` }, false],
  ['two angle values in a sign-off', { message: `x\n\nSigned-off-by: A <${addressOf('alice', 'myhost')}> <${noreply}>` }, false],
  ['a subdomain of a reserved example domain', { message: `Mail ${addressOf('a', 'mail.example.com')}` }, true],
  ['a pre-release package version', { message: 'bump pkg@v1.0.0-rc.alpha and @scope/pkg@1.0.0-canary.abc' }, true],
  ['an image size and a systemd unit', { message: 'Add logo@2x.png, logo@2X.PNG and enable wg-quick@wg0.service' }, true],
  ['a GitLab noreply author', { as: addressOf('1-a', 'users.noreply.gitlab.com') }, true],
  ['a branch name with a users folder', { ref: ['refs', 'heads', 'feat', 'users', 'login'].join('/') }, true],
  ['an upper-case noreply domain', { as: addressOf('1+a', 'USERS.NOREPLY.GITHUB.COM') }, true],
  ['a git author on a private domain', { as: addressOf('git', 'corp-mail.net') }, false],
  ['a personal address in the author name', { extra: { GIT_AUTHOR_NAME: `A ${personal}` } }, false],
  ['a co-author trailer with a Unicode domain suffix', { message: `x\n\nCo-authored-by: A <${addressOf('noreply', 'anthropic.com')}。中国>` }, false],
  ['a bot author address with a Unicode domain suffix', { as: `${addressOf('noreply', 'anthropic.com')}。中国` }, false],
  ['an HTTPS URL with a user and a path that starts with a plus', { message: `Clone https://${addressOf('dev', 'git.example-corp.net')}/+team/repo.git` }, true],
  ['a personal author domain that starts with a bot domain', { as: `${addressOf('noreply', 'anthropic.com')}ü.personal-isp.de` }, false],
  ['an author field with a public and a personal address', { as: `${noreply} ${personal}` }, false],
  ['a bare upper-case sign-off', { message: `x\n\nSIGNED-OFF-BY: ${personal}` }, false],
  ['a pasted personal mailbox with an https prefix', { message: `Contact https://${mailbox}` }, false],
  ['a pasted personal mailbox with an https prefix and a slash', { message: `Contact https://${mailbox}/` }, false],
  ['a pasted personal mailbox with an https prefix in a Markdown autolink', { message: `Contact <https://${mailbox}/>` }, false],
  ['a personal address at the start of the path of a URL with a user', { message: `See https://${addressOf('dev', 'git.example-corp.net')}/${addressOf('a', 'personal-isp.de')}` }, false],
  ['an HTTPS URL with a user and a path that starts with two slashes', { message: `Clone https://${addressOf('dev', 'git.example-corp.net')}//team/repo.git` }, true],
  ['HTTPS URLs with a user, a Unicode host or a port', { message: `Clone https://${addressOf('dev', 'git.例え.jp')}/team/repo.git or https://${addressOf('dev', 'git.example-corp.net')}:8443` }, true],
  ['a personal address with a Unicode domain', { message: `Ask ${addressOf('alice', 'gmüx.example-isp.de')} for details` }, false],
  ['a personal address with a Unicode local part', { message: `Ask ${addressOf('josé', 'personal-isp.de')}` }, false],
  ['a personal address after a URL query', { message: `See https://example.com?x=${addressOf('alice', 'personal-isp.de')}` }, false],
  ['a personal address after a URL and a comma', { message: `See https://github.com,${addressOf('bob', 'personal-isp.de')}` }, false],
];
for (const [name, { message = 'x', ref = 'refs/heads/feature', ...who }, passes] of pushes) {
  test(`pre-push ${passes ? 'accepts' : 'stops'} ${name}`, { skip }, (t) => {
    const { run } = setup(t);
    assert.equal(run(['commit', '-q', '--allow-empty', '-m', message], who).status, 0);
    assert.equal(run(['push', '-q', 'origin', `HEAD:${ref}`]).status === 0, passes);
  });
}

const bot = addressOf('noreply', 'anthropic.com');
const cLocale = [
  ['a bot address in curly quotes and an HTTPS clone URL with a user', `“${bot}” and https://${addressOf('org', 'dev.azure.com')}/org/p/_git/r`, true],
  ['a bot address between non-ASCII punctuation', `by —${bot}。`, true],
  ['a personal address with an ideographic full stop in the domain', `Ask ${addressOf('alice', 'personal-isp\u3002co.uk')}`, false],
  ['a personal address after a bot address and an em dash', `by ${bot}—${addressOf('alice', 'personal-isp.de')}`, false],
  ['a personal domain that starts with a bot domain', `Ask ${bot}ü.personal-isp.de`, false],
  ['a pasted personal mailbox with an https prefix and a slash in curly quotes', `Contact “https://${addressOf('alice', 'gmail.com')}/”`, false],
  ['a bot address in curly quotes before an em dash and a file name', `Use “${bot}”—README.md has details`, true],
  ['example addresses with a non-ASCII last letter before non-ASCII text', `“${addressOf('josé', 'example.com')}” and ${addressOf('josé', 'example.com')}です`, true],
  ['a personal domain with an iteration mark', `Ask ${addressOf('alice', '試々験.jp')}`, false],
  ['a bot address after a Japanese sentence and a full stop', `確認しました。${bot}`, true],
  ['a personal domain with a Catalan middle dot', `Ask ${addressOf('alice', 'col·legi.cat')}`, false],
  ['a personal domain with a Unicode label after an ideographic full stop', `Ask ${addressOf('alice', 'dept。例え.jp')}`, false],
  ['a bot address before a full stop and more text', `by ${bot}。確認 and ${bot}を使う。次に`, true],
  ['an @mention before a full stop and more text', '担当@tanakaさん。よろしく', true],
  ['a personal address after a bot address and a non-ASCII letter', `${addressOf('noreply', 'github.com')}と${addressOf('josé', 'personal-isp.de')}`, false],
];
for (const [name, message, passes] of cLocale) {
  test(`pre-push ${passes ? 'accepts' : 'stops'} ${name} in the C locale`, { skip }, (t) => {
    const { run } = setup(t);
    assert.equal(run(['commit', '-q', '--allow-empty', '-m', message]).status, 0);
    const push = run(['push', '-q', 'origin', 'HEAD:refs/heads/feature'], { extra: { LC_ALL: 'C' } });
    assert.equal(push.status === 0, passes, push.stderr);
  });
}

test('pre-commit ignores the files of a submodule with submodule.recurse on', { skip }, (t) => {
  const { repo, run, write } = setup(t);
  const module = path.join(path.dirname(repo), 'module');
  assert.equal(run(['init', '-q', '-b', 'main', module]).status, 0);
  fs.writeFileSync(path.join(module, 'README'), `${unixPath('home', 'alice', 'notes')}\n`);
  assert.equal(run(['add', 'README'], { cwd: module }).status, 0);
  assert.equal(run(['-c', 'core.hooksPath=/dev/null', 'commit', '-q', '-m', 'module'], { cwd: module }).status, 0);
  assert.equal(run(['-c', 'protocol.file.allow=always', 'submodule', '--quiet', 'add', '../module', 'module']).status, 0);
  write('f.txt', 'clean\n');
  const commit = run(['-c', 'submodule.recurse=true', 'commit', '-q', '-m', 'module']);
  assert.equal(commit.status, 0, commit.stderr);
});

test('pre-push accepts a branch deletion in a SHA-256 repository', { skip }, (t) => {
  const { repo, run } = setup(t);
  const dir = path.dirname(repo);
  const clone = path.join(dir, 'sha256');
  assert.equal(run(['init', '-q', '--bare', '--object-format=sha256', '-b', 'main', path.join(dir, 'sha256.git')], { cwd: dir }).status, 0);
  assert.equal(run(['clone', '-q', path.join(dir, 'sha256.git'), clone], { cwd: dir }).status, 0);
  fs.cpSync(path.join(repo, 'tools'), path.join(clone, 'tools'), { recursive: true });
  assert.equal(run(['config', 'core.hooksPath', 'tools/hooks'], { cwd: clone }).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'sha256'], { cwd: clone }).status, 0);
  assert.equal(run(['-c', 'core.hooksPath=/dev/null', 'push', '-q', 'origin', 'HEAD:refs/heads/main', 'HEAD:refs/heads/gone'], { cwd: clone }).status, 0);
  const deletion = run(['push', '-q', 'origin', '--delete', 'gone'], { cwd: clone });
  assert.equal(deletion.status, 0, deletion.stderr);
});

test('the printed list command runs and names the file', { skip }, (t) => {
  const { repo, write } = setup(t);
  write('f.txt', `${unixPath('home', 'alice')}\n`);
  const check = spawnSync('bash', ['tools/privacy.sh', 'index'], { cwd: repo, encoding: 'utf8' });
  const command = check.stderr.split('list them with ')[1].split('\n')[0];
  const listed = spawnSync('bash', ['-c', command], { cwd: repo, encoding: 'utf8' });
  assert.equal(listed.status, 0, listed.stderr);
  assert.match(listed.stdout, /^f\.txt:1:/);
});

test('the printed link command lists a staged link', { skip }, (t) => {
  const { repo, run } = setup(t);
  fs.symlinkSync('target', path.join(repo, 'link'));
  run(['add', 'link']);
  const check = spawnSync('bash', ['tools/privacy.sh', 'index'], { cwd: repo, encoding: 'utf8' });
  const command = check.stderr.split('list them with ')[1].split('\n')[0];
  assert.match(spawnSync('bash', ['-c', command], { cwd: repo, encoding: 'utf8' }).stdout, /\tlink$/m);
});

function signingKey(repo) {
  const key = path.join(repo, '..', 'key');
  assert.equal(spawnSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', key]).status, 0);
  return ['-c', 'gpg.format=ssh', '-c', `user.signingkey=${key}`];
}

test('pre-push checks the tagger of each merged signed tag', { skip }, (t) => {
  const { repo, run } = setup(t);
  const signing = signingKey(repo);
  for (const [branch, tagger] of [['first', noreply], ['second', personal]]) {
    run(['checkout', '-q', '-b', branch, 'main']);
    assert.equal(run(['commit', '-q', '--allow-empty', '-m', branch]).status, 0);
    assert.equal(run([...signing, 'tag', '-s', `${branch}-tag`, '-m', branch], { committer: tagger }).status, 0);
  }
  run(['checkout', '-q', 'main']);
  assert.equal(run(['merge', '-q', '--no-ff', '--no-edit', 'first-tag', 'second-tag']).status, 0);
  assert.notEqual(run(['push', '-q', 'origin', 'HEAD:refs/heads/merged']).status, 0);
});

test('pre-push accepts a signed commit when log.showSignature is on', { skip }, (t) => {
  const { repo, run } = setup(t);
  const signing = signingKey(repo);
  assert.equal(run([...signing, 'commit', '-q', '-S', '--allow-empty', '-m', 'signed']).status, 0);
  assert.equal(run(['-c', 'log.showSignature=true', 'push', '-q', 'origin', 'HEAD:refs/heads/signed']).status, 0);
});

test('pre-push accepts a clean push from a stale clone of a published topic branch', { skip }, (t) => {
  const { repo, run } = setup(t);
  assert.equal(run(['checkout', '-q', '-b', 'topic']).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'published personal'], { as: personal }).status, 0);
  assert.equal(run(['-c', 'core.hooksPath=/dev/null', 'push', '-q', 'origin', 'topic']).status, 0);
  const other = path.join(repo, '..', 'other');
  assert.equal(run(['clone', '-q', '--branch', 'topic', path.join(repo, '..', 'remote.git'), other], { cwd: path.dirname(repo) }).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'moved'], { cwd: other }).status, 0);
  assert.equal(run(['tag', '-a', 'v9', '-m', 'release'], { cwd: other }).status, 0);
  assert.equal(run(['-c', 'core.hooksPath=/dev/null', 'push', '-q', 'origin', 'topic', 'v9'], { cwd: other }).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'clean child']).status, 0);
  assert.equal(run(['push', '-q', 'origin', 'HEAD:refs/heads/child']).status, 0);
});

test('pre-push in a partial clone fetches no file contents for its retry', { skip }, (t) => {
  const { repo, run } = setup(t);
  const remote = path.join(repo, '..', 'remote.git');
  run(['config', 'uploadpack.allowFilter', 'true'], { cwd: remote });
  assert.equal(run(['checkout', '-q', '-b', 'topic']).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'published personal'], { as: personal }).status, 0);
  assert.equal(run(['-c', 'core.hooksPath=/dev/null', 'push', '-q', 'origin', 'topic']).status, 0);
  const partial = path.join(repo, '..', 'partial');
  assert.equal(run(['clone', '-q', '--filter=blob:none', '--branch', 'topic', `file://${remote}`, partial], { cwd: path.dirname(repo) }).status, 0);
  fs.cpSync(path.join(repo, 'tools'), path.join(partial, 'tools'), { recursive: true });
  run(['config', 'core.hooksPath', 'tools/hooks'], { cwd: partial });
  fs.writeFileSync(path.join(repo, 'large.bin'), Buffer.alloc(1 << 20, 7));
  run(['add', 'large.bin']);
  assert.equal(run(['commit', '-q', '-m', 'moved with a large file']).status, 0);
  assert.equal(run(['-c', 'core.hooksPath=/dev/null', 'push', '-q', 'origin', 'topic']).status, 0);
  const large = run(['rev-parse', 'HEAD:large.bin']).stdout.trim();
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'clean child'], { cwd: partial }).status, 0);
  assert.equal(run(['push', '-q', 'origin', 'HEAD:refs/heads/child'], { cwd: partial }).status, 0);
  assert.notEqual(run(['cat-file', '-e', large], { cwd: partial, extra: { GIT_NO_LAZY_FETCH: '1' } }).status, 0);
});

test('pre-push accepts a branch when the remote main moved on', { skip }, (t) => {
  const { repo, run } = setup(t);
  const other = path.join(repo, '..', 'other');
  assert.equal(run(['clone', '-q', path.join(repo, '..', 'remote.git'), other], { cwd: path.dirname(repo) }).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'moved'], { cwd: other }).status, 0);
  assert.equal(run(['-c', 'core.hooksPath=/dev/null', 'push', '-q', 'origin', 'main'], { cwd: other }).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'feature']).status, 0);
  assert.equal(run(['push', '-q', 'origin', 'HEAD:refs/heads/feature']).status, 0);
});

test('the UTF-16 check ignores grep and color preferences', { skip }, (t) => {
  const { repo, run } = setup(t);
  run(['config', 'grep.patternType', 'fixed']);
  run(['config', 'color.ui', 'always']);
  fs.writeFileSync(path.join(repo, 'u.txt'), Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(`p=${unixPath('home', 'alice', 'x')}\r\n`, 'utf16le')]));
  run(['add', 'u.txt']);
  assert.notEqual(run(['commit', '-q', '-m', 'u']).status, 0);
});

test('pre-push accepts a clean push from a shallow clone', { skip }, (t) => {
  const { repo, run } = setup(t);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'second']).status, 0);
  assert.equal(run(['push', '-q', 'origin', 'HEAD:refs/heads/topic']).status, 0);
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'third']).status, 0);
  assert.equal(run(['push', '-q', 'origin', 'HEAD:refs/heads/topic']).status, 0);
  const shallow = path.join(repo, '..', 'shallow');
  assert.equal(run(['clone', '-q', '--depth', '1', '--branch', 'topic', `file://${path.join(repo, '..', 'remote.git')}`, shallow], { cwd: path.dirname(repo) }).status, 0);
  fs.cpSync(path.join(repo, 'tools'), path.join(shallow, 'tools'), { recursive: true });
  run(['config', 'core.hooksPath', 'tools/hooks'], { cwd: shallow });
  assert.equal(run(['commit', '-q', '--allow-empty', '-m', 'feature'], { cwd: shallow }).status, 0);
  assert.equal(run(['push', '-q', 'origin', 'HEAD:refs/heads/feature'], { cwd: shallow }).status, 0);
});

function signedCommit(run, header) {
  const tree = run(['rev-parse', 'HEAD^{tree}']).stdout.trim();
  const parent = run(['rev-parse', 'HEAD']).stdout.trim();
  const now = `${Math.floor(Date.now() / 1000)} +0000`;
  const body = [`tree ${tree}`, `parent ${parent}`, `author T <${noreply}> ${now}`, `committer T <${noreply}> ${now}`,
    ...header(parent, now), '', 'signed', ''].join('\n');
  return run(['hash-object', '-t', 'commit', '-w', '--stdin'], { input: body }).stdout.trim();
}

const certificate = () => Buffer.from(`\u0000\u0001subject emailAddress\u0016${personal}\u0000`).toString('base64');

const sshString = (value) => {
  const bytes = Buffer.from(value);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(bytes.length);
  return Buffer.concat([size, bytes]);
};

const securityKeySignature = (application) => Buffer.concat([Buffer.from('SSHSIG'), Buffer.from([0, 0, 0, 1]),
  sshString(Buffer.concat([sshString('sk-ssh-ed25519@openssh.com'), sshString(Buffer.alloc(32, 1)), sshString(application)])),
  sshString('git'), sshString(''), sshString('sha512'), sshString('x')]).toString('base64');

test('pre-push checks the addresses in S/MIME and PGP signatures', { skip }, (t) => {
  const { run } = setup(t);
  const smime = signedCommit(run, () => ['gpgsig -----BEGIN SIGNED MESSAGE-----', ` ${certificate()}`, ' -----END SIGNED MESSAGE-----']);
  assert.notEqual(run(['push', '-q', 'origin', `${smime}:refs/heads/smime`]).status, 0);
  const pgp = signedCommit(run, () => ['gpgsig -----BEGIN PGP SIGNATURE-----', ' ', ` ${certificate()}`, ' =AbCd', ' -----END PGP SIGNATURE-----']);
  assert.notEqual(run(['push', '-q', 'origin', `${pgp}:refs/heads/pgp`]).status, 0);
  const comment = signedCommit(run, () => ['gpgsig -----BEGIN PGP SIGNATURE-----', ` Comment: ${personal}`, ' ', ` ${Buffer.from('plain').toString('base64')}`, ' -----END PGP SIGNATURE-----']);
  assert.notEqual(run(['push', '-q', 'origin', `${comment}:refs/heads/comment`]).status, 0);
});

test('pre-push checks the signature of a merged tag', { skip }, (t) => {
  const { run } = setup(t);
  const merged = signedCommit(run, (parent, now) => [`mergetag object ${parent}`, ' type commit', ' tag v1', ` tagger T <${noreply}> ${now}`, ' ', ' release',
    ' -----BEGIN SIGNED MESSAGE-----', ` ${certificate()}`, ' -----END SIGNED MESSAGE-----']);
  assert.notEqual(run(['push', '-q', 'origin', `${merged}:refs/heads/merged`]).status, 0);
});

test('pre-push checks the key ID and the principals of an SSH certificate signature', { skip }, (t) => {
  const { repo, run } = setup(t);
  const keys = path.join(repo, '..', 'keys');
  fs.mkdirSync(keys);
  const keygen = (...args) => assert.equal(spawnSync('ssh-keygen', ['-q', ...args], { cwd: keys }).status, 0);
  keygen('-t', 'ed25519', '-N', '', '-f', 'ca');
  for (const [name, clean, certificate, type = 'ed25519'] of [
    ['clean', true, ['-I', 'build', '-n', 'deploy', '-O', 'extension:login@github.com=a']],
    ['key-id', false, ['-I', personal, '-n', 'deploy']],
    ['principal', false, ['-I', 'build', '-n', `deploy,${personal}`]],
    ['key-id-line', false, ['-I', `build\n${personal}`, '-n', 'deploy']],
    ['rsa-principal', false, ['-I', 'build', '-n', `deploy,${personal}`], 'rsa'],
  ]) {
    keygen('-t', type, '-N', '', '-f', name);
    keygen('-s', 'ca', ...certificate, `${name}.pub`);
    const signed = run(['-c', 'gpg.format=ssh', '-c', `user.signingKey=${path.join(keys, `${name}-cert.pub`)}`, 'commit', '-q', '-S', '--allow-empty', '-m', name]);
    assert.equal(signed.status, 0, signed.stderr);
    const push = run(['push', '-q', 'origin', `HEAD:refs/heads/${name}`]);
    assert.equal(push.status === 0, clean, `${name}: ${push.stderr}`);
    run(['reset', '-q', '--hard', 'origin/main']);
  }
  for (const [name, clean] of [['clean', true], ['key-id', false]]) {
    assert.equal(run(['checkout', '-q', '-b', `side-${name}`, 'origin/main']).status, 0);
    assert.equal(run(['commit', '-q', '--allow-empty', '-m', `side ${name}`]).status, 0);
    assert.equal(run(['-c', 'gpg.format=ssh', '-c', `user.signingKey=${path.join(keys, `${name}-cert.pub`)}`, 'tag', '-s', '-m', 'release', `ssh-${name}`]).status, 0);
    const tag = run(['push', '-q', 'origin', `ssh-${name}`]);
    assert.equal(tag.status === 0, clean, `tag ${name}: ${tag.stderr}`);
    assert.equal(run(['checkout', '-q', '-B', 'main', 'origin/main']).status, 0);
    assert.equal(run(['merge', '-q', '--no-ff', '-m', 'merge', `ssh-${name}`]).status, 0);
    const merged = run(['push', '-q', 'origin', `HEAD:refs/heads/merged-${name}`]);
    assert.equal(merged.status === 0, clean, `merged tag ${name}: ${merged.stderr}`);
    run(['reset', '-q', '--hard', 'origin/main']);
  }
  const armorOf = (name) => {
    const signed = run(['-c', 'gpg.format=ssh', '-c', `user.signingKey=${path.join(keys, `${name}-cert.pub`)}`, 'commit', '-q', '-S', '--allow-empty', '-m', name]);
    assert.equal(signed.status, 0, signed.stderr);
    const lines = run(['cat-file', 'commit', 'HEAD']).stdout.split('\n');
    run(['reset', '-q', '--hard', 'origin/main']);
    return lines.slice(lines.findIndex((line) => line.startsWith('gpgsig ')), lines.findIndex((line) => line.endsWith('-----END SSH SIGNATURE-----')) + 1);
  };
  const personalArmor = armorOf('key-id');
  const cleanArmor = armorOf('clean');
  assert.match(cleanArmor[1], /^ U1NIU0lHAAAAAQ/);
  for (const [label, header] of [
    ['crlf', personalArmor.map((line) => `${line}\r`)],
    ['open-block', [...personalArmor.slice(0, -1), cleanArmor[0].replace(/^gpgsig /, ' '), ...cleanArmor.slice(1)]],
    ['no-end', personalArmor.slice(0, -1)],
    ['begin-suffix', personalArmor.map((line, index) => (index === 0 ? `${line} x` : line))],
    ['version-2', cleanArmor.map((line, index) => (index === 1 ? line.replace('U1NIU0lHAAAAAQ', 'U1NIU0lHAAAAAg') : line))],
  ]) {
    const commit = signedCommit(run, () => header);
    assert.notEqual(run(['push', '-q', 'origin', `${commit}:refs/heads/${label}`]).status, 0, label);
  }
  for (const [label, header] of [
    ['clean-crlf', cleanArmor.map((line) => `${line}\r`)],
    ['clean-spaces', cleanArmor.map((line, index) => (index === 1 ? `${line}\t\f\v` : index === cleanArmor.length - 1 ? `${line} ` : line))],
  ]) {
    const commit = signedCommit(run, () => header);
    const pushed = run(['push', '-q', 'origin', `${commit}:refs/heads/${label}`]);
    assert.equal(pushed.status, 0, `${label}: ${pushed.stderr}`);
  }
  for (const [application, clean] of [['ssh:', true], [`ssh:${personal}`, false]]) {
    const commit = signedCommit(run, () => ['gpgsig -----BEGIN SSH SIGNATURE-----', ` ${securityKeySignature(application)}`, ' -----END SSH SIGNATURE-----']);
    const pushed = run(['push', '-q', 'origin', `${commit}:refs/heads/security-key-${clean}`]);
    assert.equal(pushed.status === 0, clean, `${application}: ${pushed.stderr}`);
  }
  const empty = signedCommit(run, () => ['gpgsig -----BEGIN SSH SIGNATURE-----', ' -----END SSH SIGNATURE-----']);
  assert.notEqual(run(['push', '-q', 'origin', `${empty}:refs/heads/empty`]).status, 0);
  assert.equal(run(['tag', '-a', 'notes', '-m', 'notes\n-----END SSH SIGNATURE-----']).status, 0);
  const notes = run(['push', '-q', 'origin', 'notes']);
  assert.equal(notes.status, 0, notes.stderr);
});

test('pre-push accepts a clean commit that is larger than a pipe buffer', { skip }, (t) => {
  const { run } = setup(t);
  assert.equal(run(['commit', '-q', '--allow-empty', '-F', '-'], { input: `large\n\n${`${'x'.repeat(70)}\n`.repeat(4000)}` }).status, 0);
  const push = run(['push', '-q', 'origin', 'HEAD:refs/heads/large']);
  assert.equal(push.status, 0, push.stderr);
});

test('pre-push checks a renamed annotated tag', { skip }, (t) => {
  const { run } = setup(t);
  assert.equal(run(['tag', '-a', personal, '-m', 'release']).status, 0);
  assert.equal(run(['tag', 'clean', personal]).status, 0);
  assert.notEqual(run(['push', '-q', 'origin', 'clean']).status, 0);
});

test('pre-commit and pre-push stop a UTF-16 file with private data', { skip }, (t) => {
  const { repo, run } = setup(t);
  for (const [name, text] of [['home.txt', `p=${unixPath('home', 'alice', 'x')}\r\n`], ['mail.txt', `contact ${mailbox}\r\n`], ['größe.txt', `p=${unixPath('home', 'alice', 'x')}\r\n`], ['index:settings.txt', `p=${unixPath('home', 'alice', 'x')}\r\n`]]) {
    fs.writeFileSync(path.join(repo, name), Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, 'utf16le')]));
    run(['add', name]);
    assert.notEqual(run(['commit', '-q', '-m', name]).status, 0, name);
    assert.equal(run(['commit', '-q', '--no-verify', '-m', name]).status, 0);
    const push = run(['push', '-q', 'origin', 'HEAD:refs/heads/utf16']);
    assert.notEqual(push.status, 0, name);
    assert.match(push.stderr, /UTF-16 file/, name);
    run(['reset', '-q', '--hard', 'origin/main']);
  }
});

test('pre-commit stops a top-level home folder in a name with a tab', { skip }, (t) => {
  const { run, write } = setup(t);
  write(['home', 'alice\tx', 'f'].join('/'), 'x\n');
  assert.notEqual(run(['commit', '-q', '-m', 'names']).status, 0);
});

test('pre-push checks tags and the root commit', { skip }, (t) => {
  const { run } = setup(t);
  assert.equal(run(['tag', '-a', 'v1', '-m', 'notes\ntype tree']).status, 0);
  assert.equal(run(['push', '-q', 'origin', 'v1']).status, 0);
  assert.equal(run(['tag', '-a', 'v2', '-m', 'release'], { committer: personal }).status, 0);
  assert.notEqual(run(['push', '-q', 'origin', 'v2']).status, 0);
  run(['checkout', '-q', '--orphan', 'other']);
  assert.equal(run(['commit', '-q', '-m', 'other']).status, 0);
  assert.notEqual(run(['push', '-q', 'origin', 'HEAD:refs/heads/other']).status, 0);
});
