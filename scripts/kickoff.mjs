// 只补充本流程的剧本选择。风格、画幅、模式、范围和快照交给共享模块。
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const flow = join(root, 'assets', '制作阶段.json');
const usage = [
  'node scripts/kickoff.mjs paths | menu',
  'node scripts/kickoff.mjs init <项目目录> --optimize A|B|audit --style <名称或编号> [--menu-id <菜单码>] --aspect A|B --mode A|B --range 1-5',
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
  throw new Error('找不到配套的 project-kickoff-cn 和 project-style-presets-cn。请检查同级技能目录或 CODEX_HOME/skills。');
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

function menu(cli) {
  const [id, ...lines] = shared(cli, ['menu', flow]).trimEnd().split(/\r?\n/);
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

function saveChoice(project, settings, choice, version) {
  if (choice && choice !== settings.scriptOptimization) {
    // “跳过”和“只审不改”使用同一份来稿，切换时保留已登记的来稿名称。
    const previous = settings.scriptOptimization;
    if (choice === 'optimize') settings.scriptVersion = null;
    else if (previous === 'optimize' || !settings.scriptVersion) settings.scriptVersion = '原稿';
    settings.scriptOptimization = choice;
  }
  if (version) settings.scriptVersion = version;
  const dest = resolve(project, 'production', 'project-settings.json');
  const temp = dest + '.' + randomUUID() + '.tmp';
  writeFileSync(temp, JSON.stringify(settings, null, 2) + '\n', { flag: 'wx' });
  try { renameSync(temp, dest); }
  finally { if (existsSync(temp)) unlinkSync(temp); }
}

function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: Object.fromEntries(['style', 'menu-id', 'aspect', 'mode', 'range',
      'optimize', 'script-version'].map(name => [name, { type: 'string' }])),
  });
  const [cmd, project] = positionals;
  const files = providers();
  const mutable = cmd === 'init' || cmd === 'update';
  if (!mutable && Object.keys(values).length) throw new Error(usage);
  if (positionals.length === 1 && cmd === 'paths') return console.log(JSON.stringify(files, null, 2));
  if (positionals.length === 1 && cmd === 'menu') return menu(files.cli);
  if (positionals.length !== 2 || !project?.trim()) throw new Error(usage);
  if (cmd === 'show' || cmd === 'style') return process.stdout.write(shared(files.cli, [cmd, project]));
  if (!mutable || Object.values(values).some(v => !v.trim())) throw new Error(usage);

  const { optimize, 'script-version': version, ...opts } = values;
  const choice = new Map([['a', 'optimize'], ['b', 'skip'], ['audit', 'audit']])
    .get(optimize?.trim().toLowerCase());
  if ((cmd === 'init' || optimize !== undefined) && !choice) {
    throw new Error('请确认剧本优化选项 --optimize A（优化）、B（跳过）或 audit（只审不改）。');
  }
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
