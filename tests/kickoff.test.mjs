import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../scripts/kickoff.mjs', import.meta.url));
const flow = new URL('../assets/制作阶段.json', import.meta.url);
const { stages } = JSON.parse(readFileSync(flow, 'utf8'));

function invoke(script, args, ok = true) {
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status === 0, ok, result.stderr || result.stdout);
  return ok ? result.stdout : result.stderr;
}
const run = (...args) => JSON.parse(invoke(cli, args));
const reject = (...args) => invoke(cli, args, false);
const menu = invoke(cli, ['menu']);
const menuId = menu.match(/^menu-id=([a-f0-9]+)/)?.[1];
const styles = join(run('paths').styles, 'scripts', 'style-presets.mjs');
const { presets } = JSON.parse(invoke(styles, ['list']));
const options = ['--style', '01', '--menu-id', menuId, '--aspect', 'A', '--mode', 'A'];

function project(name, check) {
  test(name, () => {
    const tmp = realpathSync(tmpdir());
    const dir = mkdtempSync(join(tmp, 'Higgsfield 开工测试-'));
    try {
      check(dir);
    } finally {
      assert.equal(dirname(realpathSync(dir)), tmp);
      rmSync(dir, { recursive: true, force: true });
    }
  });
}

test('一次展示剧本选择、共享风格完整清单和五个交付阶段', () => {
  assert.ok(menuId);
  assert.match(menu, /tig-scene-engine/);
  assert.match(menu, /9:16.*16:9/);
  assert.match(menu, /全自动.*人工确认/);
  assert.doesNotMatch(menu, /视频生成入口|生成入口和清晰度/);
  let start = 0;
  for (const { title, description } of presets) {
    const titleAt = menu.indexOf(title, start);
    assert.ok(titleAt >= start, title);
    const descAt = menu.indexOf(description, titleAt);
    assert.ok(descAt >= titleAt, description);
    start = descAt + description.length;
  }
  assert.equal(stages.length, 5);
  stages.forEach((stage, i) => assert.ok(menu.includes((i + 1) + '. ' + stage)));
});

project('缺少剧本决定、风格编号失效或范围无效时不创建项目记录', dir => {
  assert.match(reject('init', dir, ...options, '--range', 'all'), /optimize/);
  reject('init', dir, '--optimize', 'B', '--aspect', 'A', '--mode', 'A', '--range', 'all');
  const stale = options.map(v => v === menuId ? 'expired' : v);
  reject('init', dir, ...stale, '--optimize', 'B', '--range', 'all');
  reject('init', dir, ...options, '--optimize', 'B', '--range', '0-3');
  assert.equal(existsSync(join(dir, 'production')), false);
});

project('只审不改和跳过之间切换时保留指定的来稿版本与快照', dir => {
  const first = run('init', dir, '--style', presets[0].sourceFile, '--aspect', 'B', '--mode', 'manual',
    '--range', '4-5', '--optimize', 'audit', '--script-version', '原稿 v3');
  assert.equal(first.filmAspectRatio, '16:9');
  assert.deepEqual(first.stageRange.names, stages.slice(3));
  const next = run('update', dir, '--optimize', 'B');
  assert.equal(next.scriptVersion, '原稿 v3');
  assert.equal(next.scriptOptimization, 'skip');
  assert.deepEqual(next.styleSnapshot, first.styleSnapshot);
  assert.equal(run('update', dir, '--optimize', 'A').scriptVersion, null);
});

project('做到第 3 阶段、选定改稿、只做第 3 阶段并恢复同一份风格快照', dir => {
  const first = run('init', dir, ...options, '--optimize', 'A', '--range', '1–3');
  assert.equal(first.scriptOptimization, 'optimize');
  assert.equal(first.scriptVersion, null);
  assert.equal(first.filmAspectRatio, '9:16');
  assert.equal(first.assetAspectRatio, '16:9');
  assert.equal(first.runMode, 'auto');
  assert.deepEqual(first.stageRange, { from: 1, to: 3, names: stages.slice(0, 3) });
  const style = run('style', dir);
  assert.equal(style.sourceFile, presets[0].sourceFile);
  assert.ok(style.imageStyle && style.videoStyle);
  assert.equal(style.sourceSha256, first.styleSnapshot.sourceSha256);
  run('update', dir, '--script-version', 'v2');
  const next = run('update', dir, '--mode', 'B', '--range', '3');
  assert.equal(next.runMode, 'manual');
  assert.equal(next.scriptVersion, 'v2');
  assert.equal(next.scriptOptimization, 'optimize');
  assert.deepEqual(next.stageRange, { from: 3, to: 3, names: [stages[2]] });
  assert.deepEqual(next.styleSnapshot, first.styleSnapshot);
  reject('init', dir, ...options, '--optimize', 'B', '--range', 'all');
  assert.deepEqual(run('show', dir), next);
});

project('跳过优化和只审不改均保留原稿，换版保留历史，拒绝损坏的快照', dir => {
  const first = run('init', dir, ...options, '--optimize', 'B', '--range', 'all');
  assert.equal(first.scriptOptimization, 'skip');
  assert.deepEqual(first.stageRange.names, stages);
  const path = join(dir, first.styleSnapshot.path);
  const original = readFileSync(path);
  const next = run('update', dir, '--optimize', 'audit', '--style', presets.at(-1).sourceFile);
  assert.equal(next.scriptOptimization, 'audit');
  assert.equal(next.scriptVersion, first.scriptVersion);
  assert.equal(next.styleSnapshot.revision, 'v002');
  assert.deepEqual(next.styleHistory, [first.styleSnapshot]);
  assert.deepEqual(readFileSync(path), original);
  appendFileSync(join(dir, next.styleSnapshot.path), '模拟损坏');
  reject('show', dir);
  reject('style', dir);
});
