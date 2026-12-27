// 优先复用两个共享模块。独立模式只使用给定的风格内容。
import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const flow = join(root, 'assets', '制作阶段.json');
const usage = [
  'node scripts/kickoff.mjs paths | menu',
  'node scripts/kickoff.mjs init <项目目录> --optimize A|B|audit --style <名称或编号> [--menu-id <菜单码>] --aspect A|B --mode A|B --range 1-5',
  '无共享模块时 --style 传风格文字，或改传 --style-file <风格 JSON 文件>。',
  'node scripts/kickoff.mjs show|style <项目目录>',
  'node scripts/kickoff.mjs update <项目目录> [--script-version <采用的版本>] [--optimize A|B|audit] [--style <名称>] [--range 3] [--mode B]',
].join('\n');

function providers() {
  const home = process.env.CODEX_HOME || join(homedir(), '.codex');
  const dirs = [join(home, 'skills'), dirname(root)];
  for (const dir of dirs) {
    const kickoff = resolve(dir, 'project-kickoff-cn');
    const styles = resolve(dir, 'project-style-presets-cn');
    const cli = join(kickoff, 'scripts', 'kickoff.mjs');
    const files = [cli, join(styles, 'scripts', 'style-presets.mjs'),
      join(kickoff, 'SKILL.md'), join(styles, 'SKILL.md')];
    if (files.every(file => existsSync(file))) return { kickoff, styles, cli };
  }
  return { mode: 'standalone', kickoff: null, styles: null, cli: null };
}

function shared(cli, args) {
  const result = spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || '共享开工模块执行失败。');
  if (result.stderr) process.stderr.write(result.stderr);
  return result.stdout;
}

// 缺少配套模块时，冻结创作者给定的风格。编号只在真实共享菜单中有效。
const localProvider = 'higgsfield-local-v3';
const { stages } = JSON.parse(readFileSync(flow, 'utf8'));
const digest = content => createHash('sha256').update(content).digest('hex');
const localMenuId = digest(JSON.stringify([localProvider, stages]));

function localMenu() {
  return [
    'menu-id=' + localMenuId,
    '独立模式 · 请提供自己的风格描述，或含 imageStyle、videoStyle 的 JSON 文件（无预设编号）。',
    '画幅 A. 9:16 竖屏    B. 16:9 横屏',
    '模式 A. 全自动    B. 人工确认',
    ...stages.map((name, i) => (i + 1) + '. ' + name),
  ].join('\n');
}

const jsonFile = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const settingsFile = project => resolve(project, 'production', 'project-settings.json');

function readFrozen(project, snapshot) {
  if (!/^v\d+$/.test(snapshot?.revision)) throw new Error('风格版本无效。');
  const expected = 'production/style-preset-' + snapshot.revision + '.json';
  if (snapshot.path !== expected) throw new Error('请核对项目风格快照路径。');
  const raw = readFileSync(join(project, expected), 'utf8');
  if (digest(raw) !== snapshot.sourceSha256) throw new Error('风格快照已变化，请先核对原版。');
  return { ...JSON.parse(raw), ...snapshot };
}

function newStyle(opts) {
  const file = opts['style-file'];
  if (opts.style && file) throw new Error('--style 与 --style-file 二选一。');
  if (file) {
    const { title, imageStyle, videoStyle } = jsonFile(file);
    if (![imageStyle, videoStyle].every(s => typeof s === 'string' && s.trim())) {
      throw new Error('风格 JSON 需要非空的 imageStyle 和 videoStyle 文本。');
    }
    return { title: typeof title === 'string' && title.trim() ? title.trim() : basename(file),
      sourceFile: basename(file), imageStyle, videoStyle };
  }
  const text = opts.style?.trim();
  if (!text || /^\d+$/.test(text)) throw new Error('独立模式需要实际风格内容，不能使用预设编号。');
  return { title: '自定义风格', sourceFile: null, imageStyle: text, videoStyle: text };
}

function standalone(cmd, project, opts, choice, version, existing) {
  const creating = cmd === 'init';
  if (!creating && existing?.provider !== localProvider) {
    throw new Error('未找到独立模式记录。旧项目请沿用原设置，共享项目请恢复原共享模块。');
  }
  const style = !creating && readFrozen(project, existing.styleSnapshot);
  if (cmd === 'show') return existing;
  if (cmd === 'style') return style;
  if (!statSync(project).isDirectory()) throw new Error('项目目录无效。');
  const dir = resolve(project, 'production');
  if (creating && (existing || existsSync(join(project, '项目选择.md')))) {
    throw new Error('已有项目记录，请用 show 或 update 续做。');
  }
  if (opts['menu-id'] && opts['menu-id'] !== localMenuId) throw new Error('菜单已失效，请重新核对。');
  const settings = existing ?? { provider: localProvider, kickoffVersion: 1, styleHistory: [], assetAspectRatio: '16:9' };
  if (creating || opts.aspect) {
    const ratio = new Map([['a','9:16'],['b','16:9'],['9:16','9:16'],['16:9','16:9']]).get(opts.aspect?.toLowerCase());
    if (!ratio) throw new Error('请确认 --aspect A 或 B。');
    settings.filmAspectRatio = ratio;
  }
  if (creating || opts.mode) {
    const mode = new Map([['a','auto'],['b','manual'],['auto','auto'],['manual','manual']]).get(opts.mode?.toLowerCase());
    if (!mode) throw new Error('请确认 --mode A 或 B。');
    settings.runMode = mode;
  }
  if (creating || opts.range) {
    const match = /^([1-5])(?:[-–]([1-5]))?$/.exec(opts.range === 'all' ? '1-5' : opts.range);
    if (!match || Number(match[1]) > Number(match[2])) throw new Error('请确认 --range 1 到 5 中的单项、连续区间或 all。');
    const from = Number(match[1]), to = Number(match[2] || match[1]);
    settings.stageRange = { from, to, names: stages.slice(from - 1, to) };
  }
  let created;
  if (creating || opts.style || opts['style-file']) {
    const custom = newStyle(opts);
    if (settings.styleSnapshot) settings.styleHistory.push(settings.styleSnapshot);
    const revision = 'v' + String(settings.styleHistory.length + 1).padStart(3, '0');
    const path = 'production/style-preset-' + revision + '.json';
    const raw = JSON.stringify(custom, null, 2) + '\n';
    settings.styleSnapshot = { path, revision, sourceSha256: digest(raw) };
    mkdirSync(dir, { recursive: true });
    created = join(project, path);
    writeFileSync(created, raw, { flag: 'wx' });
  }
  try { saveChoice(project, settings, choice, version, creating); }
  catch (error) {
    if (created) unlinkSync(created);
    throw error;
  }
  return settings;
}

function menu(cli) {
  const [id, ...lines] = (cli ? shared(cli, ['menu', flow]) : localMenu()).trimEnd().split(/\r?\n/);
  if (!id.startsWith('menu-id=')) throw new Error('请核实共享开工模块的菜单格式。');
  console.log(id);
  console.log('00 · 剧本优化（可选前置，不占交付阶段编号）');
  console.log('是否使用 tig-scene-engine 优化剧本？');
  console.log('A. 先审查并提出优化建议，保留原稿    B. 跳过优化，沿用原稿');
  console.log('也可以指定“只审不改”。\n');
  for (const line of lines) {
    if (!line.startsWith('请一次回复')) console.log(line);
  }
  console.log('请一次回复优化、风格、画幅、模式和交付范围。范围可填单阶段、连续区间或全部。');
}

function saveChoice(project, settings, choice, version, creating = false) {
  if (choice && choice !== settings.scriptOptimization) {
    // “跳过”和“只审不改”使用同一份来稿，切换时保留已登记的来稿名称。
    const previous = settings.scriptOptimization;
    if (choice === 'optimize') settings.scriptVersion = null;
    else if (previous === 'optimize' || !settings.scriptVersion) settings.scriptVersion = '原稿';
    settings.scriptOptimization = choice;
  }
  if (version) settings.scriptVersion = version;
  const dest = settingsFile(project);
  if (creating) return writeFileSync(dest, JSON.stringify(settings, null, 2) + '\n', { flag: 'wx' });
  const temp = dest + '.' + randomUUID() + '.tmp';
  writeFileSync(temp, JSON.stringify(settings, null, 2) + '\n', { flag: 'wx' });
  try { renameSync(temp, dest); }
  finally { if (existsSync(temp)) unlinkSync(temp); }
}

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: Object.fromEntries(['style', 'style-file', 'menu-id', 'aspect', 'mode', 'range',
      'optimize', 'script-version'].map(name => [name, { type: 'string' }])),
  });
  const [cmd, project] = positionals;
  const files = providers();
  const mutable = cmd === 'init' || cmd === 'update';
  if (!mutable && Object.keys(values).length) throw new Error(usage);
  if (positionals.length === 1 && cmd === 'paths') return console.log(JSON.stringify(files, null, 2));
  if (positionals.length === 1 && cmd === 'menu') return menu(files.cli);
  if (positionals.length !== 2 || !project?.trim()) throw new Error(usage);
  if ((!mutable && cmd !== 'show' && cmd !== 'style') || Object.values(values).some(v => !v.trim())) throw new Error(usage);

  const { optimize, 'script-version': version, ...opts } = values;
  const choice = new Map([['a', 'optimize'], ['b', 'skip'], ['audit', 'audit']])
    .get(optimize?.trim().toLowerCase());
  if ((cmd === 'init' || optimize !== undefined) && !choice) {
    throw new Error('请确认剧本优化选项 --optimize A（优化）、B（跳过）或 audit（只审不改）。');
  }
  const existing = existsSync(settingsFile(project)) ? jsonFile(settingsFile(project)) : undefined;
  if (cmd === 'update' && !Object.keys(values).some(k => k !== 'menu-id')) throw new Error('请指定要更新的项目设置。');
  if (existing?.provider === localProvider || !files.cli || (cmd === 'init' && opts['style-file'])) {
    const result = standalone(cmd, project, opts, choice, version?.trim(), existing);
    return console.log(JSON.stringify(result, null, 2));
  }
  if (!mutable) return process.stdout.write(shared(files.cli, [cmd, project]));
  if (opts['style-file']) throw new Error('共享项目请用 --style 选择共享预设。');
  const flags = Object.entries(opts).flatMap(([name, value]) => ['--' + name, value]);
  const localOnly = cmd === 'update' && !flags.length;
  if (localOnly && !choice && !version) throw new Error('请指定要更新的项目设置。');
  const args = localOnly ? ['show', project] :
    [cmd, project, ...(cmd === 'init' ? [flow] : []), ...flags];
  const settings = JSON.parse(shared(files.cli, args));
  if (choice || version) {
    if (settings.kickoffVersion !== 1) throw new Error('既有项目请沿用原设置记录。');
    saveChoice(project, settings, choice, version?.trim());
  }
  console.log(JSON.stringify(settings, null, 2));
}

try {
  if (process.argv.length <= 2 || process.argv[2] === '--help') console.log(usage);
  else main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
