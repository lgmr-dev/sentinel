import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/council/scripts/seat.mjs', import.meta.url));

async function seat(args, user, { run = script } = {}) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'seat-'));
  const config = path.join(dir, 'config');
  if (user !== undefined) {
    await fs.mkdir(path.join(config, 'sentinel'), { recursive: true });
    await fs.writeFile(path.join(config, 'sentinel', 'seats.json'), typeof user === 'string' ? user : JSON.stringify(user));
  }
  const link = path.join(dir, 'seat-link.mjs');
  if (run === 'symlink') await fs.symlink(script, link);
  const r = spawnSync(process.execPath, [run === 'symlink' ? link : run, 'resolve', ...args], { cwd: dir, encoding: 'utf8', env: { ...process.env, HOME: dir, XDG_CONFIG_HOME: config } });
  await fs.rm(dir, { recursive: true, force: true });
  return { code: r.status, seats: r.status === 0 ? JSON.parse(r.stdout) : null, error: r.stderr };
}

const names = result => result.seats.map(s => s.name);
const fable = { name: 'fable', provider: 'claude', model: 'claude-fable-5-2', effort: 'high', source: 'model', track: 'claude-fable-*', family: 'claude' };
const astra = { name: 'astra', provider: 'codex', model: 'gpt-6.3-astra', effort: 'high', source: 'model', track: 'gpt-*-astra', family: 'gpt' };
const muse = { name: 'muse', provider: 'muse', model: 'muse-wonder-full-1.0', effort: 'high', source: 'model', track: 'muse-wonder-full-*', family: 'muse' };
const readme = await fs.readFile(new URL('../README.md', import.meta.url), 'utf8');
const guide = readme.slice(readme.indexOf('\n## Seats\n'), readme.indexOf('\n## Updates\n'));
const [pin, noMuse, oneFamily, effort] = [...guide.matchAll(/^```json\n([\s\S]*?)^```$/gm)].map(block => JSON.parse(block[1]));

test('seat runs through a symlink from another folder and prints the shipped defaults', { skip: process.platform === 'win32' }, async () => {
  assert.deepEqual((await seat(['council'], undefined, { run: 'symlink' })).seats, [fable, astra, muse]);
});

test('a user file wins only for the roles that it defines', async () => {
  const user = { roles: { council: ['astra'] } };
  assert.deepEqual(names(await seat(['council'], user)), ['astra']);
  assert.deepEqual(names(await seat(['reviewer'], user)), ['astra', 'opus']);
});

test('a Patrol seats file with no roles gets the default roles and the default entries that it leaves out', async () => {
  const patrol = { models: { opus: { provider: 'claude', model: 'claude-opus-5-5', family: 'claude', effort: 'high' } } };
  assert.deepEqual((await seat(['council'], patrol)).seats, [fable, astra, muse]);
});

test('a user entry takes the missing provider and effort from the default entry of the same name', async () => {
  const opus = async entry => (await seat(['reviewer', '--names', 'opus'], { models: { opus: entry } })).seats[0];
  assert.deepEqual(await opus({ model: 'claude-opus-5-6', family: 'claude' }),
    { name: 'opus', provider: 'claude', model: 'claude-opus-5-6', effort: 'high', source: 'model', family: 'claude' });
  assert.deepEqual(await opus({ model: 'claude-opus-5-6' }), { name: 'opus', provider: 'claude', model: 'claude-opus-5-6', effort: 'high', source: 'model' });
  assert.deepEqual(await opus({ model: 'claude-opus-5-6', track: 'claude-opus-*' }),
    { name: 'opus', provider: 'claude', model: 'claude-opus-5-6', effort: 'high', source: 'model', track: 'claude-opus-*' });
  const gpt = { models: { opus: { model: 'gpt-6.1-astra', family: 'gpt' } } };
  assert.match((await seat(['reviewer'], gpt)).error, /the seat opus has no provider/);
  assert.deepEqual(names(await seat(['council'], gpt)), ['fable', 'astra', 'muse']);
  assert.deepEqual(await opus({ model: 'claude-opus-5-6', family: '' }), { name: 'opus', provider: 'claude', model: 'claude-opus-5-6', effort: 'high', source: 'model' });
  assert.deepEqual((await seat(['reviewer', '--names', 'astra'], { models: { astra: { family: '' } } })).seats, [{ name: 'astra', provider: 'codex', model: 'gpt-6.3-astra', effort: 'high', source: 'model', track: 'gpt-*-astra' }]);
  assert.deepEqual((await seat(['reviewer', '--names', 'astra'], { models: { astra: { provider: 'copilot' } } })).seats,
    [{ name: 'astra', provider: 'copilot', model: 'gpt-6.3-astra', effort: 'high', source: 'model', track: 'gpt-*-astra' }]);
});

test('--author-family puts the members of another family first', async () => {
  assert.deepEqual(names(await seat(['reviewer', '--author-family', 'claude'])), ['astra', 'opus']);
  assert.deepEqual(names(await seat(['reviewer', '--author-family', 'gpt'])), ['opus', 'astra']);
  const user = { models: { spare: { provider: 'copilot', model: 'spare-1', effort: 'high' } }, roles: { reviewer: ['spare', 'opus', 'astra'] } };
  assert.deepEqual(names(await seat(['reviewer', '--author-family', 'claude'], user)), ['astra', 'spare', 'opus']);
  const empty = { models: { spare: { provider: 'copilot', model: 'spare-1', effort: 'high', family: '' } }, roles: { reviewer: ['opus', 'spare'] } };
  assert.deepEqual(names(await seat(['reviewer', '--author-family', 'claude'], empty)), ['opus', 'spare']);
});

test('the role validates only its own members', async () => {
  assert.deepEqual(names(await seat(['council'], { models: { spare: { provider: 'claude', model: 'claude-haiku-5-5' } } })), ['fable', 'astra', 'muse']);
});

test('--names gives the named entries in their order, with no check of the role', async () => {
  assert.deepEqual(names(await seat(['council'], noMuse)), ['fable', 'astra']);
  assert.deepEqual(names(await seat(['council', '--names', 'muse,fable'], noMuse)), ['muse', 'fable']);
  assert.deepEqual(names(await seat(['reviewer', '--names', 'astra'], oneFamily)), ['astra']);
  assert.deepEqual(names(await seat(['reviewer', '--names', 'astra'], { roles: { reviewer: [] } })), ['astra']);
});

test('--available gives a member with a track the newest listed ID of its provider', async () => {
  const astraFrom = async (...lists) => (await seat(['reviewer', ...lists.flatMap(list => ['--available', list])])).seats.find(s => s.name === 'astra');
  assert.deepEqual(await astraFrom('codex=gpt-6-astra,gpt-6.3-astra,gpt-6.10-astra,gpt-6.11-terra'), { ...astra, model: 'gpt-6.10-astra', source: 'track' });
  assert.deepEqual(await astraFrom('codex='), astra);
  assert.deepEqual(await astraFrom('codex=gpt-mini-astra'), astra);
  assert.deepEqual(await astraFrom('codex=gpt-6.2-astra'), { ...astra, model: 'gpt-6.2-astra', source: 'track' });
  assert.deepEqual(await astraFrom('claude=gpt-6.10-astra'), astra);
  assert.deepEqual(await astraFrom('codex=gpt-6.2-astra', 'codex=gpt-6.4-astra,gpt-6-astra'), { ...astra, model: 'gpt-6.4-astra', source: 'track' });
  const opus = await seat(['reviewer', '--names', 'opus', '--available', 'claude=claude-opus-5-20260101,claude-opus-5-5']);
  assert.deepEqual([opus.seats[0].model, opus.seats[0].source], ['claude-opus-5-5', 'track']);
});

test('the examples of the seat guide resolve', async () => {
  assert.deepEqual((await seat(['reviewer', '--author-family', 'claude', '--available', 'codex=gpt-6.4-astra'], pin)).seats[0],
    { name: 'astra', provider: 'codex', model: 'gpt-6.3-astra', effort: 'high', source: 'model', family: 'gpt' });
  assert.deepEqual((await seat(['council'], effort)).seats, [{ ...fable, effort: 'medium' }, astra, muse]);
  const opus = { ...fable, name: 'opus', model: 'claude-opus-5-5', track: 'claude-opus-*' };
  assert.deepEqual((await seat(['reviewer', '--author-family', 'claude'], oneFamily)).seats, [fable, opus]);
  assert.deepEqual((await seat(['council', '--available', 'claude=claude-fable-5-3'], oneFamily)).seats,
    [{ ...fable, model: 'claude-fable-5-3', source: 'track' }, opus]);
});

const faults = [
  ['a user file that is not valid JSON', ['council'], '{ "models": ', /is not valid JSON/],
  ['a user file that is an array', ['council'], [], /seats\.json is not an object/],
  ['a user file that is a string', ['council'], '"x"', /seats\.json is not an object/],
  ['models that is not an object', ['council'], { models: [] }, /models in .* is not an object/],
  ['a models entry that is a string', ['council'], { models: { astra: 'gpt-6.4-astra' } }, /the seat astra in .* is not an object/],
  ['a models entry that is null', ['council'], { models: { astra: null } }, /the seat astra in .* is not an object/],
  ['a track that is not a string', ['reviewer'], { models: { astra: { track: 6 } } }, /the track of the seat astra in .* is not a string/],
  ['a model that is not a string', ['reviewer'], { models: { astra: { model: 6 } } }, /the model of the seat astra in .* is not a string/],
  ['a provider that is not a string', ['reviewer'], { models: { astra: { provider: 7 } } }, /the provider of the seat astra in .* is not a string/],
  ['a family that is not a string', ['reviewer'], { models: { opus: { family: 7 } } }, /the family of the seat opus in .* is not a string/],
  ['an effort that is not a string', ['reviewer'], { models: { astra: { effort: 5 } } }, /the effort of the seat astra in .* is not a string/],
  ['roles that is not an object', ['council'], { roles: 'fable' }, /roles in .* is not an object/],
  ['a role member that is not a name', ['reviewer'], { roles: { reviewer: [['astra']] } }, /the role reviewer has a member that is not a name/],
  ['a role that the file does not define', ['tester'], undefined, /the role tester has no members/],
  ['a member with no effort', ['council'], { models: { spare: { provider: 'claude', model: 'm' } }, roles: { council: ['spare'] } }, /the seat spare has no effort/],
  ['an unknown author family', ['reviewer', '--author-family', 'llama'], undefined, /--author-family takes claude, gpt, muse/],
  ['a track with no *', ['reviewer'], { models: { astra: { track: 'gpt-6.3-astra' } } }, /the track gpt-6.3-astra of the seat astra needs one \*/],
  ['a track with two *', ['reviewer'], { models: { astra: { track: 'gpt-*.*-astra' } } }, /the track gpt-\*\.\*-astra/],
  ['a track that does not match its model', ['reviewer'], { models: { astra: { model: 'gpt-6.1-terra', track: 'gpt-*-astra' } } }, /must match its model gpt-6.1-terra/],
  ['an --available value with no =', ['reviewer', '--available', 'gpt-6.4-astra'], undefined, /--available gpt-6.4-astra has no =/],
  ['a --names entry that models does not define', ['council', '--names', 'fable,terra'], undefined, /--names gives terra/],
  ['two members with one provider and model', ['reviewer', '--available', 'codex=gpt-6.4-astra'],
    { models: { old: { provider: 'codex', model: 'gpt-6.2-astra', track: 'gpt-*-astra', effort: 'high' } }, roles: { reviewer: ['astra', 'old'] } }, /two members of the role reviewer use codex gpt-6.4-astra/],
];
for (const [name, args, user, error] of faults) {
  test(`seat exits with code 1 for ${name}`, async () => {
    const result = await seat(args, user);
    assert.equal(result.code, 1);
    assert.match(result.error, error);
  });
}
