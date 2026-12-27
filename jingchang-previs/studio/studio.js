const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(act,label,ic='',css='',title='')=>'<button data-act="'+esc(act)+'" class="'+css+'" title="'+esc(title||label)+'">'+(ic?icon(ic):'')+esc(label)+'</button>';
const ib=(act,ic,title)=>btn(act,'',ic,'icon',title);
const opts=(map,value)=>Object.entries(map).map(([v,label])=>'<option value="'+esc(v)+'" '+(String(value)===v?'selected':'')+'>'+esc(label)+'</option>').join('');
const select=(id,map,value)=>'<select id="'+id+'">'+opts(map,value)+'</select>';
const row=(label,control='')=>'<div class="between"><strong>'+esc(label)+'</strong>'+control+'</div>';
const textIn=(key,v)=>'<input type="text" maxlength="70" class="name" data-field="'+key+'" value="'+esc(v)+'">';
const assetIn=(key,v,placeholder)=>'<input type="text" maxlength="128" data-field="'+key+'" placeholder="'+placeholder+'" value="'+esc(v)+'">';
const number=(key,v,min,max,step=.01,label='',suffix='')=>'<label class="field"><span>'+label+'</span><input type="number" data-field="'+key+'" value="'+metres(v)+'" min="'+min+'" max="'+max+'" step="'+step+'">'+suffix+'</label>';
const range=(key,v,min,max,step=1)=>'<input type="range" data-field="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" style="--p:'+(100*(v-min)/(max-min))+'%">';
const check=(id,label,checked)=>'<label class="checkbox"><input type="checkbox" id="'+id+'" '+(checked?'checked':'')+'>'+esc(label)+'</label>';
const propSelect=(key,m,v)=>'<select data-field="'+key+'">'+opts(m,v)+'</select>';
const xyz=(key,p)=>'<div class="row xyz">'+p.map((v,i)=>number(key+i,v,i===1&&key==='pos'?.05:-99,99,.001,'XYZ'[i])).join('')+'</div>';
const group=txt=>'<section class="group">'+txt+'</section>';
const KEY='jingchang.project.v3', undoStack=[],redoStack=[];
let project,sceneN=0,shotN=0,selected='',panel='shot',plan=false,grid=false,clay=true,empty=false,display,drag=null,renderId=0,thumbToken=0,toastId,autosaveId,wheelEnd=0;
const sc=()=>project.scenes[sceneN],shot=()=>sc().shots[shotN],baseObj=()=>sc().items.find(i=>i.id===selected),item=()=>baseObj()?effective(baseObj(),shot()):null,aspect=()=>aspectList[project.aspect];
const toast=msg=>{clearTimeout(toastId);$('toast').hidden=false;$('toast').textContent=msg;toastId=setTimeout(()=>$('toast').hidden=true,3200)};
function persist(){
 clearTimeout(autosaveId);
 try{localStorage.setItem(KEY,JSON.stringify({project,sceneN,shotN}));$('saveState').innerHTML=icon('check',14)+'已存本地'}catch{$('saveState').textContent='请手动保存项目'}
}
function snapshot(){return JSON.stringify({project,sceneN,shotN})}
function pushHistory(){
 undoStack.push(snapshot());if(undoStack.length>45)undoStack.shift();redoStack.length=0;updateArrows();
}
function updateArrows(){
 $('undo').disabled=!undoStack.length;$('redo').disabled=!redoStack.length;
 document.querySelector('[data-act=prev]').disabled=shotN===0;
 document.querySelector('[data-act=next]').disabled=shotN===sc().shots.length-1;
}
function travel(from,to){
 if(!from.length)return;
 to.push(snapshot());({project,sceneN,shotN}=JSON.parse(from.pop()));panel='shot';selected='';refresh(true);
}
function invalidate(){
 cancelAnimationFrame(renderId);
 renderId=requestAnimationFrame(draw);
}
function draw(){
 const area=$('monitor'),frame=$('frame'),q=shot();let w=area.clientWidth-(plan?0:36),h=area.clientHeight-(plan?0:14);
 if(!plan){w=Math.min(w,h*aspect());h=w/aspect()}
 if(w<2||h<2)return;
 frame.style.width=w+'px';frame.style.height=h+'px';
 const scale=Math.min(1.75,window.devicePixelRatio||1,1800/w,1350/h);
 display=drawFrame($('surface'),sc(),q,w*scale,h*scale,{plan,clay,empty,planCam:drag?.planCam});
 $('guides').hidden=!grid||plan;
 $('markers').innerHTML=plan?markers(w,h,display.cam):'';
 $('inset').hidden=!plan;
 if(plan){
  const insetWidth=Math.min(230,w*.245,h*.38*aspect());
  $('inset').style.width=insetWidth+'px';
  $('liveTitle').textContent='镜 '+q.shotId+' · '+q.lens+' mm';
  drawFrame($('live'),sc(),q,Math.round(insetWidth*1.4),Math.round(insetWidth*1.4/aspect()),{clay,empty});
 }
 $('loading').hidden=true;
}
function markers(w,h,cam){
 const q=shot(),scene=sc(),r=w/(cam.right-cam.left);
 const screen=(x,z)=>[w/2+x*r,h/2+z*r];
 const [x,y]=screen(q.pos[0],q.pos[2]),[u,v]=screen(q.to[0],q.to[2]);
 const theta=Math.atan2(v-y,u-x),half=Math.atan(18*Math.min(aspect(),1)/q.lens),l=Math.max(100,Math.hypot(u-x,v-y)*1.32);
 const P=a=>[x+l*Math.cos(theta+a),y+l*Math.sin(theta+a)].join(',');
 let s='<svg width="100%" height="100%"><rect x="'+(w-r*scene.w)/2+'" y="'+(h-r*scene.d)/2+'" width="'+r*scene.w+'" height="'+r*scene.d+'" stroke="#d9dfe790" stroke-width="2" fill="none"/>';
 if(!['street','empty'].includes(scene.type)){
  const W=r*scene.w,D=r*scene.d;
  s+='<g stroke-width="5" stroke="#92d7ed"><path d="M'+(w/2-W*.4375)+' '+(h/2-D*.5)+'h'+(W*.425)+'M'+(w/2-W*.5)+' '+(h/2+D*.4375)+'v-'+(D*.425)+'"/></g>';
  s+='<path stroke="#e6b283" stroke-width="6" d="M'+(w/2+W*.5)+' '+(h/2+D*.275-.74*r)+'v'+(1.48*r)+'M'+(w/2+W*.31-.74*r)+' '+(h/2+D*.5)+'h'+(1.48*r)+'"/>';
 }
 s+='<path d="M'+P(-half)+'L'+x+','+y+'L'+P(half)+'" fill="#f7c35923" stroke="#ffcc6d" stroke-width="1.3"/><path d="M'+x+' '+y+'L'+u+' '+v+'" fill="none" stroke="#ffda88" stroke-dasharray="4 3"/>';
 let tags='';
 for(const i of resolvedItems(scene,q)){
  if(!i.hidden&&Object.hasOwn(segmentWidth,i.kind)){
   const [sx,sy]=screen(i.x,i.z),a=rad(i.rot),L=i.width*i.scale*r/2;
   const dx=Math.cos(a)*L,dz=-Math.sin(a)*L;
   const stroke=i.kind==='door'?'#e6b283':i.kind==='window'?'#92d7ed':'#e3e6eb';
   s+='<path stroke="'+stroke+'" stroke-width="4" d="M'+(sx-dx)+' '+(sy-dz)+'L'+(sx+dx)+' '+(sy+dz)+'"/>';
   if(i.kind==='door'){
    const open=a-rad(i.openAngle);
    s+='<path stroke="'+stroke+'" stroke-width="2" d="M'+(sx-dx)+' '+(sy-dz)+'l'+2*L*Math.cos(open)+' '+(-2*L*Math.sin(open))+'"/>';
   }
  }
  if(i.hidden||(empty&&i.kind==='actor')||(i.kind!=='actor'&&i.id!==selected))continue;
  const [a,b]=screen(i.x,i.z);
  if(i.kind==='actor')s+='<path d="M'+a+' '+b+'l'+(Math.sin(rad(i.rot))*31)+' '+(Math.cos(rad(i.rot))*31)+'" stroke="#fff9" stroke-width="2"/>';
  s+='<circle cx="'+a+'" cy="'+b+'" r="15" fill="none" stroke="'+(i.id===selected?'#ffce63':i.kind==='actor'?i.color:'#ffffffab')+'" stroke-width="2"/>';
  tags+='<span class="tag" style="left:'+a+'px;top:'+(b-12)+'px">'+esc(i.name)+'</span>';
 }
 const pin=(id,a,b,ic,title)=>'<span data-pin="'+id+'" class="pin '+id+'" style="left:'+a+'px;top:'+b+'px" title="'+title+'">'+icon(ic,19)+'</span>';
 return s+'</svg>'+tags+pin('aim',u,v,'focus','拖动取景目标')+pin('cam',x,y,'camera','拖动摄影机');
}
const thumbCache=new Map();
function thumbs(force=false){
 const token=++thumbToken;
 const queue=[];
 function add(canvas,scene,q,isScene){
  if(!canvas)return;
  const key=JSON.stringify([scene.id,scene.time,scene.w,scene.d,scene.items,q,project.aspect,clay,empty,isScene]);
  const hit=thumbCache.get(key);
  if(hit){canvas.width=hit.width;canvas.height=hit.height;canvas.getContext('2d').drawImage(hit,0,0);return}
  queue.push(()=>{
    const w=aspect()<1?126:292;
    drawFrame(canvas,scene,q,w,w/aspect(),{clay,empty});
    const saved=canvas.cloneNode();saved.getContext('2d').drawImage(canvas,0,0);thumbCache.set(key,saved);if(thumbCache.size>80)thumbCache.delete(thumbCache.keys().next().value);
  })
 }
 sc().shots.forEach((q,i)=>add($('sht'+i),sc(),q,false));
 project.scenes.forEach((scene,i)=>add($('scn'+i),scene,scene.shots[0],true));
 function step(){if(token!==thumbToken||!queue.length)return;if(!drag&&!$('dialog').open)queue.shift()();if(queue.length)setTimeout(step,$('dialog').open?320:28)}
 if(queue.length)setTimeout(step,force?60:240);
}
function sceneList(){
 $('sceneCount').textContent=project.scenes.length;
 $('scenes').innerHTML=project.scenes.map((s,i)=>'<button class="scene '+(i===sceneN?'active':'')+'" data-act="scene:'+i+'" title="'+esc(s.name)+'"><canvas id="scn'+i+'"></canvas><span><strong>'+esc(s.name)+'</strong><small>'+times[s.time]+'　·　'+s.shots.length+' 镜</small></span></button>').join('');
}
function itemList(){
 $('itemCount').textContent=sc().items.length;
 $('items').innerHTML=sc().items.map(i=>{
  i=effective(i,shot());
  const color=i.kind==='actor'?' style="--role:'+esc(i.color)+'"':'';
  return '<div class="item '+(selected===i.id?'active ':'')+(i.kind==='actor'?'actor ':'')+(i.hidden?'off':'')+'"'+color+'><button data-act="item:'+i.id+'" title="'+esc([i.name,i.assetId].filter(Boolean).join(' · '))+'">'+icon(objectIcon(i.kind),16)+'<span>'+esc(i.name)+'</span></button>'+ib('eye:'+i.id,i.hidden?'hide':'eye',i.hidden?'显示':'隐藏')+'</div>';
 }).join('')||'<div class="group muted">点击上方 ＋ 添加人物或道具</div>';
}
function shotList(){
 $('shotCount').textContent=sc().shots.length;
 $('shots').innerHTML=sc().shots.map((q,i)=>'<button data-act="shot:'+i+'" class="shot '+(i===shotN?'active':'')+'" title="'+esc(q.shotId+' · '+q.name)+'"><span class="thumb"><canvas id="sht'+i+'"></canvas><span class="no">'+esc(q.shotId)+'</span></span><span class="caption">'+(q.duration?'<small>'+q.duration+' s</small>':'')+esc(q.name)+'</span></button>').join('');
}
function shotInfo(){
 $('shotNo').textContent='镜 '+shot().shotId;
 $('lensRead').textContent=shot().lens+' mm';
 $('previewMode').textContent=[clay?'首帧灰模':'材质预览',empty?'空场':'',shot().blocking?'本镜独立':''].filter(Boolean).join(' · ');
 $('hint').textContent=plan?'拖动人物、道具、摄影机或取景目标':'左键环绕　 右键平移　 滚轮变焦';
 for(const [id,state] of Object.entries({planTab:plan,camTab:!plan,grid,clay,empty,expand:document.body.classList.contains('focus')}))$(id).classList.toggle('active',state);
 $('grid').disabled=plan;
}
const heading=(key,title,actions='')=>'<div class="heading">'+icon(key)+title+'<div class="spacer"></div>'+actions+'</div>';
function isolationControl(){
 const enabled=!!shot().blocking;
 return check('isolated','本镜独立调度',enabled)+'<p class="note">'+(enabled?'人物、道具位置及动作只在本镜调整。取消将恢复共享布局。':'本场共用站位。勾选后可单独调度本镜的人物和道具。')+'</p>';
}
function shotInspector(){
 const q=shot();
 const preset=btn('preset','预设机位','focus','smallAction');
 const lens=[24,35,50,85,105].map(f=>btn('lens:'+f,f,'','chip '+(q.lens===f?'active':''),f+' mm')).join('');
 return heading('camera','机位设置',ib('dupShot','copy','复制机位')+ib('delShot','trash','删除机位'))+
 group(row('镜头名称',preset)+textIn('shotName',q.name)+
 '<div class="row shotMeta"><label>镜号<input type="text" maxlength="72" data-field="shotId" value="'+esc(q.shotId)+'"></label>'+
 '<label>镜长 · 秒<input type="number" data-field="duration" step="0.001" min="0.001" placeholder="待定" value="'+(q.duration??'')+'"></label></div>'+
 '<div class="mt"></div>'+check('breakAfter','本镜后结束视频任务',!!q.breakAfter)+
 (q.duration>15?'<p class="note gold">超过 15 秒，请安排切点或分段续接。</p>':'')+
 (q.desc?'<p class="note">'+esc(q.desc)+'</p>':''))+
 group(row('焦距',number('lens',q.lens,12,200,1,'','mm'))+range('lens',q.lens,12,200)+'<div class="chips">'+lens+'</div>')+
 group(row('摄影机位置','<small>米</small>')+xyz('pos',q.pos)+
 '<div class="mt"></div>'+row('取景目标',btn('target','对准元素','focus','smallAction'))+xyz('to',q.to)+
 '<div class="mt"></div>'+row('画面旋转',number('roll',q.roll,-180,180,1,'','°'))+range('roll',q.roll,-180,180))+
 group(isolationControl())+
 group('<div class="row">'+btn('earlier','前移','left','outline')+btn('later','后移','right','outline')+'</div>');
}
function roleControls(it){
 return group(row('识别色','<div class="roleColor"><input type="color" data-field="color" value="'+it.color+'">'+
 '<input type="text" data-field="hexColor" maxlength="7" aria-label="角色十六进制颜色" value="'+it.color+'"></div>')+
 '<p class="note">'+(it.assetId?'按角色主编号跨场同步颜色。':'未关联编号时同名人物共用颜色。')+'</p>'+
 row('角色造型',btn('matchCast','同步造型','','smallAction'))+propSelect('variant',{0:'白衫 · 红裙',1:'深蓝西装',2:'绿衫 · 金裙',3:'棕色西装'},it.variant)+
 '<div class="mt"></div>'+row('姿势')+propSelect('pose',actorPoses,it.pose)+
 '<div class="mt"></div>'+row('俯仰 · 正值低头',number('lookDown',it.lookDown,-25,35,1,'','°'))+range('lookDown',it.lookDown,-25,35));
}
function propControls(it){
 if(Object.hasOwn(segmentWidth,it.kind)){
  return group(row('墙段宽度 · 共用',number('width',it.width,.2,32,.01,'','m'))+
   (it.kind==='door'?row('开门角度',number('openAngle',it.openAngle,0,110,.1,'','°'))+range('openAngle',it.openAngle,0,110,.1):''));
 }
 if(['pen','agreement'].includes(it.kind)){
  const cast=actorsOf(sc()).map(i=>[i.id,[i.name,i.assetId].filter(Boolean).join(' · ')]);
  const cue=it.kind==='pen'?'坐姿执笔':'右手持纸、迈步或俯身放纸';
  return group(row('持物角色')+propSelect('heldBy',Object.fromEntries([['','独立摆放'],...cast]),it.heldBy||'')+
   '<p class="note">人物处于'+cue+'姿势时随右手定位。其他姿势使用下方摆放位置。</p>');
 }
 return '';
}
function itemInspector(){
 const it=item(),actor=it.kind==='actor',i=sc().items.indexOf(baseObj());
 return heading(objectIcon(it.kind),'元素设置',ib('dupItem','copy','复制')+ib('delItem','trash','移除')+ib('return','x','返回机位设置'))+
 group(row(labels[it.kind],ib('eye:'+it.id,it.hidden?'hide':'eye','显隐'))+textIn('itemName',it.name)+
 '<div class="mt"></div>'+row('原资产编号')+assetIn('assetId',it.assetId,actor?'如 CHAR-001':'如 PROP-001'))+
 group(isolationControl())+(actor?roleControls(it):propControls(it))+
 group(row('位置','<small>米</small>')+xyz('obj',[it.x,it.y,it.z])+'<div class="mt"></div>'+row('朝向',number('rot',it.rot,-180,180,1,'','°'))+range('rot',it.rot,-180,180)+row('缩放',number('scale',it.scale,.1,5,.01,'','×'))+range('scale',it.scale,.1,5,.01))+
 group('<div class="row">'+btn('look:'+i,'镜头对准','focus','outline')+btn('plan','俯视布置','plan','outline')+'</div>');
}
function sceneInspector(){
 const s=sc();
 return heading('settings','场景设置',ib('dupScene','copy','复制场景')+ib('delScene','trash','删除场景')+ib('return','x','返回机位设置'))+
 group(row('场景名称')+textIn('sceneName',s.name)+'<div class="mt"></div>'+row('原地点编号')+assetIn('sceneAssetId',s.assetId,'如 LOC-001')+'<div class="mt"></div>'+row('布景模板',esc(types[s.type]))+'<div class="mt"></div>'+row('时段')+propSelect('time',times,s.time))+
 group(row('场地尺寸','<small>米</small>')+'<div class="row">'+number('w',s.w,5,32,.1,'宽')+number('d',s.d,4,32,.1,'深')+'</div><p class="note">调整边界保留人物和道具的世界坐标。</p>')+
 group(row('剧本原文')+'<p class="note">'+esc(s.text||'手动搭建的场景')+'</p>');
}
function inspector(){
 if(panel==='item'&&!item())panel='shot';
 $('inspector').innerHTML=panel==='item'?itemInspector():panel==='scene'?sceneInspector():shotInspector();
}
function showCurrent(){
 for(const [area,cls] of [['scenes','.scene.active'],['shots','.shot.active']]){
 const box=$(area),el=box.querySelector(cls);if(!el)continue;
 const parent=box.getBoundingClientRect(),rect=el.getBoundingClientRect();
 if(area==='scenes'){if(rect.top<parent.top)box.scrollTop+=rect.top-parent.top-2;if(rect.bottom>parent.bottom)box.scrollTop+=rect.bottom-parent.bottom+4}
 else{if(rect.left<parent.left)box.scrollLeft+=rect.left-parent.left-16;if(rect.right>parent.right)box.scrollLeft+=rect.right-parent.right+16}
 }
}
function refresh(reveal=false){
 document.body.classList.toggle('portrait',aspect()<1);
 $('title').textContent=project.name;$('aspect').value=project.aspect;
 sceneList();itemList();shotList();inspector();shotInfo();updateArrows();if(reveal)showCurrent();invalidate();thumbs(true);persist();
}
function selectShot(n){
 if(n<0||n>=sc().shots.length)return;
 shotN=n;selected='';panel='shot';refresh(true);
}
function selectItem(id){selected=id;panel=id?'item':'shot';itemList();inspector();invalidate()}
function changeItem(i,k,v){
 const q=shot();
 if(q.blocking&&shotFields.includes(k)){
  (q.blocking[i.id]??={})[k]=v;
 }else i[k]=v;
}
function updateIdentity(it,field,value){
 if(it.kind!=='actor'){it[field]=value;return}
 const previous=actorKey(it);it[field]=value;
 if(actorKey(it)===previous)return;
 const peers=project.scenes.flatMap(actorsOf).filter(a=>a!==it);
 const linked=peers.find(a=>actorKey(a)===actorKey(it));
 if(linked)it.color=linked.color;
 else if(peers.some(a=>a.color===it.color))it.color=nextCastColor(new Set(peers.map(a=>a.color)));
}
function updateColor(it,color){
 const peers=project.scenes.flatMap(actorsOf),key=actorKey(it);
 color=color.toUpperCase();
 if(!/^#[0-9A-F]{6}$/.test(color))return toast('请按 #RRGGBB 输入六位颜色');
 const conflict=peers.find(a=>actorKey(a)!==key&&a.color===color);
 if(conflict)return toast('此颜色已分配给「'+conflict.name+'」');
 for(const actor of peers)if(actorKey(actor)===key)actor.color=color;
}
function changeMode(value){plan=value;shotInfo();invalidate()}
function setFromControl(el){
 const k=el.dataset.field,q=shot(),s=sc();
 let v=el.value;
 if(k==='duration'){
  if(!el.validity.valid)toast('镜长最小 0.001 秒，最多三位小数，尚未确定时可留空');
  else if(!v)delete q.duration;else q.duration=el.valueAsNumber;
  return refresh();
 }
 if(k==='shotId'){
  v=v.trim();
  if(!usableShotId(v))toast('请输入有效镜号，不能使用路径符号');
  else if(project.scenes.some(scene=>scene.shots.some(other=>other!==q&&fileKey(frameFilename(scene,other))===fileKey(frameFilename(s,{shotId:v})))))toast('该镜号与现有画面重名，请填写其他编号');
  else q.shotId=v;
  return refresh();
 }
 if(k==='color'||k==='hexColor'){updateColor(baseObj(),v.trim());return refresh()}
 if(k==='assetId'||k==='sceneAssetId'){
  v=v.trim();
  if(/[\u0000-\u001f]/.test(v))toast('资产编号含无效字符');
  else if(k==='sceneAssetId')s.assetId=v;
  else updateIdentity(baseObj(),'assetId',v);
  return refresh();
 }
 if(el.type==='number'||el.type==='range'){
  if(!Number.isFinite(el.valueAsNumber)){inspector();return}
  v=metres(clamp(el.valueAsNumber,Number(el.min),Number(el.max)));el.value=v;
 }else if(el.type==='text'){v=v.trim();if(!v){inspector();return}}
 else if(k==='variant')v=Number(v);
 if(k==='shotName')q.name=v;
 else if(k==='sceneName')s.name=v;
 else if(k==='itemName'){updateIdentity(baseObj(),'name',v);return refresh()}
 else if(['w','d','time'].includes(k))s[k]=v;
 else if(['rot','scale','variant','pose','heldBy','width','openAngle','lookDown'].includes(k))changeItem(baseObj(),k,v);
 else if(k.startsWith('obj'))changeItem(baseObj(),'xyz'[+k[3]],v);
 else if(/^(pos|to)[0-2]$/.test(k))q[k.slice(0,-1)][Number(k.slice(-1))]=v;
 else if(['lens','roll'].includes(k))q[k]=v;
 for(const twin of document.querySelectorAll('[data-field="'+k+'"]')){
  if(twin!==el)twin.value=v;
  if(twin.type==='range')twin.style.setProperty('--p',(v-twin.min)/(twin.max-twin.min)*100+'%');
 }
 if(k==='lens')document.querySelectorAll('.chip').forEach(b=>b.classList.toggle('active',b.textContent===String(v)));
 if(el.type!=='range'){sceneList();shotList();itemList();showCurrent()}
 shotInfo();invalidate();if(el.type!=='range'){thumbs();persist()}
}
$('inspector').addEventListener('input',e=>{
 const el=e.target;if(el.type!=='range')return;
 if(!el.dataset.started){pushHistory();el.dataset.started=1;thumbToken++}setFromControl(el);
});
$('inspector').addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='isolated'){
  pushHistory();if(el.checked)shot().blocking=Object.fromEntries(sc().items.map(i=>[i.id,blockingOf(i)]));else delete shot().blocking;refresh();
 }else if(el.id==='breakAfter'){
  pushHistory();shot().breakAfter=el.checked;persist();
 }else if(el.type==='range'){delete el.dataset.started;thumbs();persist()}
 else if(el.dataset.field){pushHistory();setFromControl(el)}
});
$('aspect').onchange=e=>{pushHistory();project.aspect=e.target.value;refresh();toast('画幅已更新，机位保留原坐标。可用预设机位重新构图。')};
$('shots').onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();$('shots').scrollLeft+=e.deltaY}};
