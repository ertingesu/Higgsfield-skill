// Node 与浏览器复用同一套项目模型。仅运行本包内的代码，剧本与项目始终按数据传递。
import {readFileSync, existsSync, mkdirSync, writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {homedir} from 'node:os';

export const studio = fileURLToPath(new URL('../studio/', import.meta.url));
const code = file => readFileSync(join(studio, file), 'utf8');
const model = runInNewContext(code('script.js') + '\n' + code('model.js') +
  '\n;({makeScene,castMap,aspectList,normalizeProject,frameFilename,effective,parse:window.parseScript})',
  {window:{}});
export const {normalizeProject, frameFilename, effective} = model;

export function fromText(text,name,aspect='16:9') {
  if (!Object.hasOwn(model.aspectList,aspect)) throw Error('不支持的画幅 '+aspect);
  const parts = model.parse(text);
  if (!parts.length) throw Error('剧本为空');
  const cast = model.castMap();
  const scenes = parts.map((part,i) => ({
    ...model.makeScene(part,model.aspectList[aspect],cast),
    id:'C'+String(i+1).padStart(2,'0')
  }));
  return normalizeProject({version:1,name,aspect,scenes});
}

export function listShots(project) {
  return project.scenes.flatMap((scene,i) => scene.shots.map((shot,j) => ({
    scene,shot,i,j,key:scene.id+'/'+shot.shotId,file:frameFilename(scene,shot)
  })));
}

export async function launchBrowser() {
  let chromium;
  try { ({chromium}=await import('playwright')); }
  catch {
    const runtime=join(homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright','index.mjs');
    if (!existsSync(runtime)) throw Error('批量渲染需要 Playwright 和 Chromium。也可双击镜场.html，打开项目后直接导出。');
    ({chromium}=await import(pathToFileURL(runtime)));
  }
  const choices=[
    process.env.JINGCHANG_BROWSER,
    ...[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean)
      .flatMap(dir=>[join(dir,'Google/Chrome/Application/chrome.exe'),join(dir,'Microsoft/Edge/Application/msedge.exe')]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/chromium','/usr/bin/google-chrome'
  ];
  const executablePath=choices.find(f=>f && existsSync(f));
  return chromium.launch({executablePath,headless:true,args:['--enable-unsafe-swiftshader']});
}

// 隔离的本地空白页，无项目存储、编辑界面或远程请求。
export async function render(project,folder,{size=1920,shot:only}={}) {
  if(![640,1280,1920,3840].includes(size)) throw Error('长边使用 640、1280、1920 或 3840');
  const shots=listShots(project).filter(s=>only===undefined||s.key===only);
  if(!shots.length) throw Error('找不到场景/镜号 '+only);
  const paths=shots.map(s=>resolve(folder,s.file));
  const conflict=paths.find(p=>existsSync(p));
  if(conflict) throw Error('文件已存在，请换新输出目录，以保留 '+conflict);
  const browser=await launchBrowser();
  try {
    const page=await browser.newPage();
    for(const file of ['vendor/three.min.js','model.js','props.js','actors.js','set.js','renderer.js']){
      await page.addScriptTag({path:join(studio,file)});
    }
    await page.evaluate(({project,size})=>{
      const aspect=aspectList[project.aspect];
      const w=aspect>=1?size:Math.round(size*aspect),h=aspect>=1?Math.round(size/aspect):size;
      const canvas=document.createElement('canvas');
      window.renderShot=([i,j])=>{
        const sc=project.scenes[i];
        drawFrame(canvas,sc,sc.shots[j],w,h,{clay:true,empty:false});
        if(gpu.getContext().isContextLost()) throw Error('WebGL 上下文已丢失，请降低长边分辨率');
        return canvas.toDataURL('image/png').split(',')[1];
      };
    },{project,size});
    mkdirSync(folder,{recursive:true});
    const written=[];
    for(const {i,j,key,file} of shots){
      const data=await page.evaluate(pair=>window.renderShot(pair),[i,j]);
      const png=Buffer.from(data,'base64');
      if(png.toString('ascii',1,4)!=='PNG') throw Error(key+' 编码失败');
      writeFileSync(join(folder,file),png,{flag:'wx'});
      written.push({key,file});
    }
    return written;
  } finally {await browser.close()}
}
