/* Coordinates are in metres. +Z faces the front wall. Angles are in degrees. */
const types = {living:'公寓客厅',cafe:'咖啡馆',office:'办公室',bedroom:'卧室',street:'城市街道',empty:'空场地'};
const times = {day:'日间',dusk:'黄昏',night:'夜晚'};
const labels = {actor:'人物',sofa:'沙发',coffeeTable:'茶几',rug:'地毯',armchair:'单人沙发',floorLamp:'落地灯',plant:'绿植',shelf:'书架',desk:'办公桌',chair:'木椅',bed:'双人床',nightstand:'床头柜',cafeTable:'咖啡桌',counter:'吧台',bench:'长椅',streetLamp:'路灯',tree:'树木',crate:'木箱',box:'灰模方块'};
Object.assign(labels,{deskBare:'净面办公桌',agreement:'协议',sheet:'书写纸',pen:'钢笔',wall:'墙段',window:'窗墙',door:'门和门框'});
const actorPoses={stand:'站姿',sit:'坐姿',carry:'右手持纸',stride:'右脚迈步持纸',place:'俯身放纸',write:'坐姿执笔'};
const segmentWidth={wall:1,window:3,door:1.2};
const kinds = {wide:'环境全景',two:'双人中景',ots:'过肩正拍',reverse:'过肩反打',medium:'单人中景',close:'人物特写',high:'高位俯拍',low:'低位仰拍',side:'侧面全景',back:'背面全景',detail:'道具近景'};
const aspectList = {'16:9':16/9,'9:16':9/16,'2.39:1':2.39,'1:1':1,'4:3':4/3};
const uid=()=>Math.random().toString(36).slice(2,11);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rad=a=>a*Math.PI/180, round=n=>Math.round(n*100)/100;
const metres=n=>Math.round(n*1000)/1000;
const pad=n=>String(n).padStart(2,'0');
const copy=x=>JSON.parse(JSON.stringify(x));
const demoText = `场景一：公寓客厅 · 黄昏
人物：林夏、周远
落日照进客厅。林夏站在沙发前，抬头望向周远。
镜头1：双人全景 32mm
镜头2：过肩拍林夏 50mm
镜头3：反打周远 50mm
镜头4：林夏特写 85mm
镜头5：高位俯拍 28mm

场景二：街角咖啡馆 · 日
人物：林夏、周远
两人在咖啡桌旁碰面。
镜头1：环境全景 28mm
镜头2：周远中景 50mm
镜头3：林夏特写 85mm

场景三：林荫街道 · 夜
人物：林夏
林夏独自站在路灯下。
镜头1：环境全景 28mm
镜头2：林夏中景 50mm
镜头3：背面全景 35mm`;
const layouts = {
 living:[['sofa',.46,-2.64],['coffeeTable',.45,-1.38],['rug',.44,-1.26],['armchair',-2.62,-1.5,40],['floorLamp',-1.32,-2.75],['plant',-3.58,-2.64],['shelf',3.17,-3.33],['plant',3.45,-1.25],['floorLamp',3.9,2.45,-55]],
 bedroom:[['bed',.45,-2.35],['nightstand',1.75,-2.9],['nightstand',-.86,-2.9],['rug',.5,-1.33],['shelf',-3.98,-1.75,90],['plant',3.55,-2.84],['armchair',2.94,-1.69,-35],['floorLamp',-2.2,-2.85]],
 cafe:[['counter',1.85,-2.05],['shelf',1.58,-3.34],['plant',-3.68,-2.76],['cafeTable',-2.42,-1.72],['chair',-3.09,-1.38,116],['chair',-1.82,-2.13,-52],['plant',3.97,-1],['cafeTable',2.98,.5],['chair',2.91,-.25,0],['chair',3.08,1.18,185],['cafeTable',-3.25,1.47],['chair',-3.29,.78],['chair',-3.48,2.23,160]],
 office:[['desk',.32,-1.38,180],['rug',.36,-1.45],['chair',.34,-2.22],['shelf',3,-3.32],['plant',-3.43,-2.75],['floorLamp',-1.53,-2.89],['sofa',-3.7,-.55,90],['plant',3.47,-1]],
 street:[['bench',-.55,-1.38],['tree',-3.58,-1.89],['streetLamp',1.98,-1.27],['tree',3.65,-1.95],['streetLamp',-5.4,-1.29],['bench',5.1,-1.24],['plant',-2.26,-1.56],['crate',4.08,1.32,14]],
 empty:[]
};
function obj(kind,x=0,z=0,rot=0,name=labels[kind],variant=0) {
 const item={id:uid(),kind,name,x,z,y:0,rot,scale:1,hidden:false,variant,pose:'stand'};
 if(kind==='actor')item.lookDown=0;
 if(['agreement','pen'].includes(kind))item.heldBy='';
 if(Object.hasOwn(segmentWidth,kind))item.width=segmentWidth[kind];
 if(kind==='door')item.openAngle=0;
 return item;
}
function actorsOf(sc){return sc.items.filter(i=>i.kind==='actor')}
const shotFields=['x','y','z','rot','scale','pose','hidden','openAngle','heldBy','lookDown'];
function effective(item,shot){
 const overrides=shot?.blocking?.[item.id];
 return overrides?{...item,...overrides}:item;
}
function resolvedItems(scene,shot){
 const items=scene.items.map(i=>effective(i,shot));
 return typeof renderItem==='function'?items.map(i=>renderItem(i,items)):items;
}
function eye(it){return it.y+it.scale*(['sit','write'].includes(it.pose)?(it.variant%2?1.3:1.23):(it.variant%2?1.682:1.555))}
function blockingOf(i){return Object.fromEntries(shotFields.filter(k=>k in i).map(k=>[k,i[k]]))}
function aimAt(it){return [it.x, it.kind==='actor'?eye(it):it.y+it.scale*({tree:1.5,streetLamp:2,shelf:1,rug:.02,coffeeTable:.46,cafeTable:.76,desk:.8,deskBare:.8,agreement:0,sheet:0,pen:0,wall:1.5,door:1.1,window:1.5,plant:.67,chair:.5,bed:.57,floorLamp:1.2}[it.kind]??.63),it.z]}
function placeCamera(sc,kind,subject=-1,lens=null,aspect=16/9,prev=null,description=''){
 let people=actorsOf(sc).map(i=>effective(i,prev));
 let idx=subject<0?(kind==='reverse'?1:0):subject;
 let a=people[idx]||people[0]||obj('actor',0,0), b=people.find(it=>it.id!==a.id);
 const center=people.length?people.reduce((p,i)=>[p[0]+i.x/people.length,p[1]+i.z/people.length],[0,0]):[0,-.65];
 const [x,z]=center, ay=eye(a), floor=a.y, k=a.scale;
 const face=[Math.sin(rad(a.rot)),Math.cos(rad(a.rot))];
 const f=clamp(lens||({wide:32,medium:50,two:45,close:85,high:28,low:30,back:35,side:32,detail:65}[kind]||50),12,200);
 const portrait=aspect<1, af=Math.max(1,aspect/1.78);
 const spread=Math.max(1.1,...people.map(i=>Math.hypot(i.x-x,i.z-z)));
 let pos, to, d;
 switch(kind){
 case 'medium': case 'close': {
   const m=kind==='medium',ang=rad(a.rot*(b ? .75 : 1));
   d=f/36*(portrait?(m?.89:.49):(m?1.98:.99)*aspect/1.78)*k;
   pos=[a.x+Math.sin(ang)*d,ay+.025*k,a.z+Math.cos(ang)*d];to=[a.x,ay-(m?.25:.084)*k,a.z];break;
 }
 case 'ots': case 'reverse': {
    let dx=b?b.x-a.x:face[0]*2, dz=b?b.z-a.z:face[1]*2;
    let len=Math.hypot(dx,dz)||1; dx/=len;dz/=len;
    const side=dx>=0?1:-1, width=Math.max(.65,len*1.52*36/f*(portrait?.5625:1));
    const off=clamp(width*.29,.4,.9), back=Math.max(.78,len*.46);
    pos=[a.x+dx*(len+back)-dz*off*side,(b?eye(b):ay)+.025,a.z+dz*(len+back)+dx*off*side];
    to=[a.x+dz*side*width*.12,ay-(portrait?.19:.2)*k,a.z-dx*side*width*.12];break;
 }
 case 'detail': {
    const props=resolvedItems(sc,prev).filter(i=>i.kind!=='actor'&&!i.hidden);
    const p=props.find(i=>description.includes(i.name))||props.find(i=>['coffeeTable','desk','bed','cafeTable','bench'].includes(i.kind))||props[0];
    to=p?aimAt(p):[x,.8,z]; d=f/36*1.24;pos=[to[0]+.37*d,to[1]+.57*d,to[2]+.87*d];break;
 }
 case 'high':pos=[x+1.7,5.55,z+2.31];to=[x,.63,z-.24];break;
 case 'low':pos=[x-.4,.34,z+4.18];to=[x,1.23,z];break;
 case 'side':pos=[x+4.75,1.55,z+.85];to=[x,1,z];break;
 case 'back':pos=[x-.5,1.51,z-4.56];to=[x,1.07,z];break;
 default:
   const wide=kind==='wide';
   d=wide?Math.max(5.16,2*spread+2.2)*f/36*af:Math.max(2*spread+.99,2.8)*f/36;
   if(portrait) d=Math.max(d*.8,(people.length>1?spread*2+1.02:1.6)*f/20.25);
   pos=[x+(wide?.32:0),wide?1.45:1.55,z+d]; to=[x,wide?(people.length?1.04:1.12):1.27,z];
 }
 return {id:uid(),name:kinds[kind],kind,subject:people.length?Math.min(idx,people.length-1):-1,pos:pos.map(round),to:to.map(round),lens:f,roll:0,desc:description,...(prev?.blocking?{blocking:copy(prev.blocking)}:{})};
}
function castMap(scenes=[]){
 const cast=new Map();
 cast.ids=new Map();
 for(const scene of scenes)for(const actor of actorsOf(scene)){
  cast.set(actor.name,actor.variant);
  if(!cast.ids.has(actor.name))cast.ids.set(actor.name,actor.assetId);
  else if(cast.ids.get(actor.name)!==actor.assetId)cast.ids.set(actor.name,null);
 }
 return cast;
}
function makeScene(source,aspect=16/9,cast=castMap()) {
 const {type='living',time='day',name=types[type],actors=[],text='',props=[],shots=[]}=source;
 const items=actors.map((n,i)=>{
   const [x,z,r]=actors.length===1?[0,.24,12]:[[-1.05,.24,88],[1.05,.1,-82],[-1.75,1.12,105],[1.86,1.21,-108]][i]||[(i%5-2)*1.25,1.8+Math.floor((i-4)/5)*.85,180];
   if(!cast.has(n))cast.set(n,cast.size%4);
   const actor=obj('actor',x,z,r,n,cast.get(n));
   if(cast.ids?.get(n))actor.assetId=cast.ids.get(n);
   return actor;
 });
 layouts[type].forEach(p=>items.push(obj(...p)));
 props.filter(p=>labels[p]&&!items.some(i=>i.kind===p)).forEach((p,i)=>items.push(obj(p, (i%2?1:-1)*(type==='empty'?1.7:3.55), (type==='empty'?-2.5:1.46)+Math.floor(i/2)*.83)));
 const sc={id:uid(),name,type,time,text,w:type==='street'?13:8.8,d:type==='street'?10:7.2,items,shots:[]};
 const set=shots.length?shots:(actors.length>1?['wide','ots','reverse','close']:actors.length?['wide','medium','close']:['wide','high','back']).map(kind=>({kind}));
 sc.shots=set.map(s=>{
   const q=placeCamera(sc,s.kind,s.subject,s.lens,aspect,null,s.text);
   q.name=s.name||q.name;
   if(s.shotId)q.shotId=s.shotId;
   if(s.duration!==undefined)q.duration=s.duration;
   return q;
 });
 fillShotIds(sc);
 return sc;
}
function newDemo(){
 const cast=castMap(),scenes=parseScript(demoText).map(s=>makeScene(s,16/9,cast));
 const names=['双人全景','林夏 · 过肩','周远 · 反打','林夏 · 特写','高位俯拍'];
 scenes[0].shots.forEach((s,i)=>s.name=names[i]||s.name);
 return normalizeProject({version:1,name:'落日来信',aspect:'16:9',scenes});
}

// 场内 id 用于关联模型，资产号沿用制作项目。换装仍取主角色的颜色。
const castPalette=['#D45345','#3478C9','#3B9A76','#EDB129','#9A63CD','#24BFC5','#D568A4','#8B9437'];
const actorKey=it=>it.assetId?'id:'+it.assetId.replace(/-STATE-.+$/i,''):'name:'+it.name;
function nextCastColor(used){
 for(const c of castPalette)if(!used.has(c))return c;
 // 黄金角分散新增角色的色相。
 for(let i=used.size;i<used.size+24;i++){
  const hue=i*137.508%360/60;
  const channels=[5,3,1].map(n=>Math.round(135-82*Math.max(-1,Math.min((n+hue)%6-3,3-(n+hue)%6,1))));
  const c='#'+channels.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
  if(!used.has(c))return c;
 }
 // 色环只有有限的离散颜色，达上限时继续从 RGB 色域取未用色。
 for(let n=used.size;n<used.size+0x1000000;n++){
  const c='#'+((n*0x9e3779)&0xffffff).toString(16).padStart(6,'0').toUpperCase();
  if(!used.has(c))return c;
 }
 throw Error('已达到识别色上限');
}
function assignActorColors(p){
 const cast=p.scenes.flatMap(actorsOf),colors=new Map(),used=new Set();
 for(const it of cast)if(it.color!==undefined){
  if(typeof it.color!=='string'||!/^#[0-9a-f]{6}$/i.test(it.color))throw Error('请按 #RRGGBB 设置角色颜色');
  const key=actorKey(it),color=it.color.toUpperCase();
  if(colors.has(key)&&colors.get(key)!==color)throw Error(it.name+' 的角色颜色前后不一致');
  if(!colors.has(key)&&used.has(color))throw Error(it.name+' 的识别色与其他角色重复');
  colors.set(key,color);used.add(color);
 }
 for(const it of cast){
  const key=actorKey(it),color=colors.get(key)||nextCastColor(used);
  colors.set(key,color);used.add(color);it.color=color;
 }
}

const usableShotId=v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=72&&!/[\\/:*?"<>|\u0000-\u001F]/.test(v);
const fileKey=v=>v.normalize('NFC').toLowerCase();
function fillShotIds(scene){
 const used=new Set();
 for(const q of scene.shots)if(q.shotId!==undefined){
  if(!usableShotId(q.shotId))throw Error('镜号不能为空或含路径符号');
  if(used.has(fileKey(q.shotId)))throw Error(scene.name+' 中的镜号 '+q.shotId+' 重复');
  used.add(fileKey(q.shotId));
 }
 let n=Number.isSafeInteger(scene.nextShot)&&scene.nextShot>0&&scene.nextShot<1e9?scene.nextShot:1;
 for(const id of used)if(/^\d{1,7}$/.test(id))n=Math.max(n,Number(id)+1);
 for(const q of scene.shots)if(q.shotId===undefined){
  while(used.has(pad(n)))n++;
  q.shotId=pad(n++);
 }
 scene.nextShot=n;
}
function frameFilename(scene,q,{clay=true,empty=false}={}){
 if(typeof scene.id!=='string'||!/^[\w-]{1,60}$/.test(scene.id)||!usableShotId(q.shotId))throw Error('请先确认场景 ID 和镜号');
 return scene.id+'_'+q.shotId+(clay?'_灰模':'_预览')+(empty?'_空场':'')+'.png';
}

// 与命令行复用同一份无 DOM 的校验及旧项目升级逻辑。
function normalizeProject(p){
 const str=v=>typeof v==='string',num=v=>Number.isFinite(v)&&Math.abs(v)<=1000;
 const position=a=>Array.isArray(a)&&a.length===3&&a.every(num);
 const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const asset=v=>v===undefined||(str(v)&&v.length<=128&&v===v.trim()&&!/[\u0000-\u001f]/.test(v));
 const ids=(list,label,allowEmpty=false)=>{
  if(!Array.isArray(list)||(!allowEmpty&&!list.length))throw Error(label+'列表缺失或为空');
  const found=new Set();
  for(const v of list){
   if(!record(v)||!str(v.id)||!/^[\w-]{1,60}$/.test(v.id)||v.id in Object.prototype||found.has(v.id)||!str(v.name))throw Error(label+'缺少名称或内部 ID 无效、重复');
   found.add(v.id);
  }
 };
 if(!record(p)||p.version!==1||!str(p.name)||!str(p.aspect)||!Object.hasOwn(aspectList,p.aspect))throw Error('需要版本 1 的可编辑镜场项目 JSON');
 ids(p.scenes,'场景');
 const files=new Set();
 for(const s of p.scenes){
  if(!asset(s.assetId)||!str(s.type)||!Object.hasOwn(types,s.type)||!str(s.time)||!Object.hasOwn(times,s.time)||
     !num(s.w)||s.w<5||!num(s.d)||s.d<4)throw Error(s.name+' 的布景、时间、尺寸或资产编号无效');
  ids(s.items,'元素',true);ids(s.shots,'机位');
  const byId=new Map(s.items.map(it=>[it.id,it]));
  const pose=it=>{
   const ok=[it.x,it.y,it.z,it.rot,it.scale].every(num)&&it.scale>0&&str(it.pose)&&Object.hasOwn(actorPoses,it.pose)&&
    (it.hidden===undefined||typeof it.hidden==='boolean')&&
    (it.lookDown===undefined||num(it.lookDown)&&Math.abs(it.lookDown)<=90)&&
    (it.openAngle===undefined||num(it.openAngle)&&it.openAngle>=0&&it.openAngle<=110)&&
    (it.heldBy===undefined||it.heldBy===''||['agreement','pen'].includes(it.kind)&&byId.get(it.heldBy)?.kind==='actor');
   if(!ok)throw Error(s.name+' 中的 '+it.name+' 位置、姿态或持物关联无效');
  };
  for(const it of s.items){
   if(!asset(it.assetId)||!str(it.kind)||!Object.hasOwn(labels,it.kind)||![0,1,2,3].includes(it.variant))throw Error(it.name+' 的模型或资产编号无效');
   if(Object.hasOwn(segmentWidth,it.kind)){
    it.width??=segmentWidth[it.kind];
    if(!num(it.width)||it.width<.2)throw Error(it.name+' 的宽度应至少为 0.2 米');
   }
   if(it.kind==='door')it.openAngle??=0;
   if(it.kind==='actor')it.lookDown??=0;
   if(it.kind==='agreement'||it.kind==='pen')it.heldBy??='';
   pose(it);
  }
  fillShotIds(s);
  for(const q of s.shots){
   const path=fileKey(frameFilename(s,q));
   if(files.has(path))throw Error('导出文件名冲突，请检查场景 ID 和镜号');
   files.add(path);
   if(!position(q.pos)||!position(q.to)||!num(q.lens)||q.lens<12||q.lens>200||!num(q.roll)||!str(q.kind)||!Object.hasOwn(kinds,q.kind))throw Error(q.shotId+' 的机位参数无效');
   if(q.duration!==undefined&&!(Number.isFinite(q.duration)&&q.duration>0))throw Error(q.shotId+' 的镜长必须是正数');
   if(q.breakAfter!==undefined&&typeof q.breakAfter!=='boolean')throw Error(q.shotId+' 的任务分组标志必须是布尔值');
   if(q.blocking!==undefined){
    if(!record(q.blocking))throw Error(q.shotId+' 的逐镜状态应为对象');
    for(const [id,fields] of Object.entries(q.blocking)){
     if(!byId.has(id)||!record(fields)||Object.keys(fields).some(k=>!shotFields.includes(k)))throw Error(q.shotId+' 引用了未知元素或覆盖字段');
     pose(effective(byId.get(id),q));
    }
   }
  }
 }
 assignActorColors(p);
 return p;
}
function validProject(p){
 try{normalizeProject(copy(p));return true}catch{return false}
}
