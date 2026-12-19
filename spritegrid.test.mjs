import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

function run(...args) {
  const path = fileURLToPath(new URL('./spritegrid.mjs', import.meta.url));
  return spawnSync(process.execPath, [path, ...args], { encoding: 'utf8' });
}

test('counts frames across rows and preserves margins and gaps', () => {
  const result = run('--image', '74x38', '--cell', '16x16', '--margin', '2', '--gap', '2', '--count', '6');
  assert.equal(result.status, 0, result.stderr);
  const atlas = JSON.parse(result.stdout);
  assert.deepEqual(atlas.image, { width: 74, height: 38 });
  assert.deepEqual([atlas.columns, atlas.rows], [4, 2]);
  assert.deepEqual(atlas.frames.map(f => [f.x, f.y]), [
    [2, 2], [20, 2], [38, 2], [56, 2], [2, 20], [20, 20],
  ]);
  assert.deepEqual(atlas.frames[5], { index: 5, x: 20, y: 20, width: 16, height: 16 });
});

test('omits partial cells at the right and bottom edges', () => {
  const result = run('--image', '23x11', '--cell', '8x4');
  assert.equal(result.status, 0, result.stderr);
  const { frames } = JSON.parse(result.stdout);
  assert.equal(frames.length, 4);
  assert.deepEqual(frames[3], { index: 3, x: 8, y: 4, width: 8, height: 4 });
});

for (const args of [
  ['--count', '5'], ['--count', '0'], ['--margin', '5'], ['--gap', '0.5'],
  ['--gap=-1'], ['--image', '16'], ['--cell', '0x4'], ['--image', '9007199254740992x8'],
]) {
  test(`rejects ${args.join(' ')} before writing JSON`, () => {
    const result = run('--image', '16x16', '--cell', '8x8', ...args);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /spritegrid:/);
  });
}
