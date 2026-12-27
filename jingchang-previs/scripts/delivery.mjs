import {listShots,effective} from './studio.mjs';

function requireValue(ok,message){if(!ok)throw new Error(message)}
function text(value,label){
  requireValue(typeof value==='string' && value.trim(),label+' 缺少正文');
  return value.trim();
}
const time=ms=>String(ms/1000);
const msOf=(duration,key)=>{
  const n=Math.round(duration*1000);
  requireValue(Number.isFinite(duration)&&Number.isSafeInteger(n)&&n>0&&Math.abs(n-duration*1000)<1e-7,key+' 需要正数镜长，精确到毫秒');
  return n;
};

export function suggestions(project) {
  const groups=[];
  let prev,elapsed=0;
  for(const {scene,shot,key} of listShots(project)){
    const n=msOf(shot.duration,key);
    requireValue(n<=15000,key+' 单镜超过 15 秒，请重新设计切点或单独规划连续延长');
    if(scene!==prev||elapsed+n>15000){
      groups.push([]);elapsed=0;
    }
    groups.at(-1).push(key);
    elapsed+=n;
    prev=shot.breakAfter?null:scene;
  }
  return groups;
}

// 分组由导演定稿。校验后一次计算组内时间和全片时间，避免提示词沿用旧切点。
export function timeline(project,groups=suggestions(project)){
  const shots=listShots(project);
  let cursor=0,global=0;
  requireValue(Array.isArray(groups),'任务应为数组');
  const tasks=groups.map((keys,index)=>{
    const id='T'+String(index+1).padStart(2,'0');
    requireValue(Array.isArray(keys)&&keys.length,id+' 缺少镜头');
    const start=global;
    const cuts=keys.map((key,k)=>{
      const entry=shots[cursor++];
      requireValue(entry&&entry.key===key,id+' 漏镜、重复或顺序不符，应为 '+(entry?.key||'任务结束')+'，实际为 '+key);
      requireValue(!entry.shot.breakAfter||k===keys.length-1,key+' 已指定本镜后结束视频任务，请重新分组');
      const local=global-start;
      global+=msOf(entry.shot.duration,key);
      requireValue(global-start<=15000,id+' 加入 '+key+' 后超过 15 秒，请在自然切点分组');
      return {key,start:time(local),end:time(global-start)};
    });
    return {id,from:time(start),to:time(global),seconds:time(global-start),cuts};
  });
  requireValue(cursor===shots.length,'任务遗漏镜头 '+shots[cursor]?.key);
  return tasks;
}

function listedAssets(scene,shot){
  return [scene.assetId,...scene.items.map(it=>effective(it,shot)).filter(it=>!it.hidden).map(it=>it.assetId)].filter(Boolean);
}

// 只准备待填写的副本。代写角色身份、自动推断出框情况都可能改变剧情。
export function draft(project) {
  const assets=new Map(),frames={};
  for(const {scene,shot,key} of listShots(project)){
    for(const entity of [scene,...scene.items]){
      if(entity.assetId&&!assets.has(entity.assetId))
        assets.set(entity.assetId,{id:entity.assetId,name:entity.name,usage:'',prompt:''});
    }
    frames[key]={refs:[...new Set(listedAssets(scene,shot))],image:'',action:''};
  }
  return {imageStyle:'',videoStyle:'',assets:[...assets.values()],frames,
    tasks:suggestions(project).map(shots=>({shots,scene:'',sound:''}))};
}

function styled(body,style,label){
  const value=text(body,label);
  requireValue(!value.includes(style),label+' 已含项目风格，正文只填主体');
  return value;
}

export function compile(project,book,{videoOnly=false}={}) {
  const videoStyle=text(book.videoStyle,'videoStyle');
  requireValue(Array.isArray(book.tasks)&&book.frames&&typeof book.frames==='object','需要 frames、tasks');
  const groups=timeline(project,book.tasks.map(t=>t.shots));
  const shots=listShots(project);
  requireValue(Object.keys(book.frames).length===shots.length,'首帧条数与镜头不一致');
  const cards=videoOnly?[]:compileImages(book,shots);
  const warnings=[];
  groups.forEach(({id,cuts,seconds},i)=>{
    const t=book.tasks[i];
    const head=styled(t.scene,videoStyle,id+' 场景');
    const inputs=cuts.length===1?'Start from the supplied opening frame.':
      'Use the supplied opening frames in order at '+cuts.map(c=>c.start).join(', ')+' seconds, cutting directly at each change of view.';
    const intro=[head,videoStyle,inputs,t.sound?.trim()].filter(Boolean).join(' ');
    const beats=cuts.map((c,j)=>{
      const action=styled(book.frames[c.key]?.action,videoStyle,c.key+' 动作');
      if((j===0&&/^(?:hard )?cut\b/i.test(action))||(j>0&&/^open\b/i.test(action)))
        warnings.push(id+' '+c.key+' 请复查开场和切镜措辞');
      if(/\bno dialogue\b|无对白/i.test(intro)&&/(?:\bsays?\b|\basks?\b|\bwhispers?\b|\breplies\b|说|问)[^。.!?]*[“"「]/i.test(action))
        throw Error(id+' '+c.key+' 任务写了无对白，但镜中有台词，请核对声音');
      return c.start+'–'+c.end+' s  '+action;
    });
    const body=[intro,...beats].join('\n\n');
    requireValue(body.split(videoStyle).length===2,id+' 视频风格只能出现一次');
    const ref='正式首帧　'+cuts.map(c=>c.start+' 秒 → '+c.key).join('　·　');
    cards.push({type:'视频任务',title:id+'　'+(t.name||'')+'　'+seconds+' 秒',ref,body});
  });
  return {cards,groups,warnings};
}

function compileImages(book,shots){
  const imageStyle=text(book.imageStyle,'imageStyle');
  requireValue(Array.isArray(book.assets),'需要 assets');
  const assets=new Map(),cards=[];
  for(const a of book.assets){
    const id=text(a.id,'资产编号');
    requireValue(!assets.has(id),'资产重复 '+id);
    assets.set(id,a);
    const name=text(a.name,id);
    if(a.prompt?.trim()){
      cards.push({type:'资产图片',title:id+'　'+name,ref:a.usage||'',body:imageStyle+' '+styled(a.prompt,imageStyle,id)});
    }else requireValue(a.existing===true,id+' 应填写资产词，已有图可标 existing');
  }
  for(const {scene,shot,key,file} of shots){
    const f=book.frames[key];
    requireValue(f&&Array.isArray(f.refs)&&new Set(f.refs).size===f.refs.length,key+' 缺首帧或有重复参考');
    if(scene.assetId)requireValue(f.refs.includes(scene.assetId),key+' 缺少本场景参考 '+scene.assetId);
    const cast=new Map(scene.items.filter(it=>it.kind==='actor').map(it=>[it.assetId,it]));
    const available=new Set(listedAssets(scene,shot));
    const references=f.refs.map(id=>{
      const a=assets.get(id);
      requireValue(a,key+' 未登记资产 '+id);
      requireValue(available.has(id)||a.supplement===true,key+' 没有可用的场内资产 '+id);
      return id+' '+a.name+(cast.has(id)?' '+cast.get(id).color:'');
    });
    const body=imageStyle+' '+styled(f.image,imageStyle,key+' 首帧');
    cards.push({type:'逐镜首帧',title:key+'　'+shot.name,ref:'底图 '+file+'　参考 '+references.join(' · '),body,file});
  }
  return cards;
}
