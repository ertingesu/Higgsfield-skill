#!/usr/bin/env node
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {parse,join,resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {fromText,normalizeProject,render,listShots} from '../jingchang-previs/scripts/studio.mjs';
import {compile,draft,timeline} from '../jingchang-previs/scripts/delivery.mjs';
import {handoff} from '../jingchang-previs/scripts/book.mjs';

const usage = `镜场 · 三维导演分镜与提示词
  node scripts/v3.mjs init 剧本.txt 项目.json [--aspect 9:16]
  node scripts/v3.mjs inspect 项目.json
  node scripts/v3.mjs render 项目.json 输出目录 [--shot 场ID/镜号] [--size 1920]
  node scripts/v3.mjs draft 项目.json 待写提示词.json
  node scripts/v3.mjs check 项目.json [提示词.json]
  node scripts/v3.mjs video 项目.json 提示词.json
  node scripts/v3.mjs pack 项目.json 提示词.json 输出目录 [--size 1920]
  node scripts/v3.mjs pack 项目.json 提示词.json 已有灰模目录 --reuse
  node scripts/v3.mjs pack 项目.json 提示词.json 输出目录 --text-only
输出均保留旧版。模板的初始分组需导演核对，详细用法见 jingchang-previs/SKILL.md。`;
const read=f=>readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const json=f=>JSON.parse(read(f));
const log=x=>console.log(JSON.stringify(x,null,2));
const save=(f,x)=>writeFileSync(f,JSON.stringify(x,null,2)+'\n',{flag:'wx'});

async function main(){
  const {positionals:[cmd,file,out,folder,...rest],values:v}=parseArgs({
    allowPositionals:true,options:{aspect:{type:'string'},shot:{type:'string'},size:{type:'string'},
      reuse:{type:'boolean'},'text-only':{type:'boolean'},help:{type:'boolean'}}
  });
  if(!cmd||v.help)return console.log(usage);
  const args={init:[2],inspect:[1],render:[2],draft:[2],check:[1,2],video:[2],pack:[3]};
  if(!Object.hasOwn(args,cmd)||!args[cmd].includes([file,out,folder].filter(Boolean).length)||rest.length)throw Error(usage);
  const allowed={init:['aspect'],render:['shot','size'],pack:['size','reuse','text-only']};
  for(const opt of Object.keys(v))if(!allowed[cmd]?.includes(opt))throw Error(cmd+' 不支持 --'+opt);
  const size=Number(v.size??1920);
  if(cmd==='init')return save(out,fromText(read(file),parse(file).name,v.aspect));
  const project=normalizeProject(json(file));
  if(cmd==='inspect')return log(listShots(project).map(({key,file,shot,scene})=>({
    key,file,shot:shot.name,duration:shot.duration??null,scene:scene.name,location:scene.assetId,
    camera:{pos:shot.pos,to:shot.to,lens:shot.lens,roll:shot.roll},
    cast:scene.items.filter(i=>i.kind==='actor').map(({id,name,color,assetId})=>({id,name,color,assetId}))
  })));
  if(cmd==='render')return log(await render(project,out,{shot:v.shot,size}));
  if(cmd==='draft')return save(out,draft(project));
  if(cmd==='check'&&!out)return log(timeline(project));
  const {groups,cards,warnings}=compile(project,json(out),{videoOnly:cmd==='video'});
  for(const warning of warnings)console.warn(warning);
  if(cmd==='video')return console.log(cards.map(c=>[c.title,c.ref,c.body].join('\n\n')).join('\n\n---\n\n'));
  if(cmd==='check')return log({prompts:cards.length,groups});
  if(v.reuse&&v['text-only'])throw Error('--reuse 与 --text-only 不能同时使用');
  const html=resolve(folder,'提示词.html');
  if(existsSync(html))throw Error('提示词手册已存在，请换新输出目录');
  const frames=cards.filter(c=>c.file);
  if(v['text-only'])for(const c of frames)delete c.file;
  else if(v.reuse){
    const [aw,ah]=project.aspect.split(':').map(Number);
    for(const c of frames){
      const png=readFileSync(join(folder,c.file));
      if(png.length<45||!png.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))||
         png.toString('ascii',12,16)!=='IHDR'||png.toString('ascii',png.length-8,png.length-4)!=='IEND')
        throw Error('无效 PNG '+c.file);
      const w=png.readUInt32BE(16),h=png.readUInt32BE(20);
      if(!w||!h||Math.abs(w*ah-h*aw)>Math.max(aw,ah)*0.51)throw Error(c.file+' 的画幅与项目不一致');
    }
  }else await render(project,folder,{size});
  mkdirSync(folder,{recursive:true});
  writeFileSync(html,handoff(project.name,cards),{flag:'wx'});
  log({html,prompts:cards.length,grayPNGs:v['text-only']?0:frames.length,source:v.reuse?'沿用已有文件':v['text-only']?'仅文字':'镜场渲染',groups});
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
