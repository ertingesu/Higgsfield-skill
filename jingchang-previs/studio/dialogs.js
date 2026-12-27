const dlg=$('dialog');
let submitHandler,previewInput='',busy=false;
function modal(title,content,primary,handler,big=false){
 dlg.classList.toggle('big',big);
 dlg.querySelector('h2').textContent=title;
 $('content').innerHTML=content+'<div id="formError" role="alert" class="error"></div>';
 $('actions').innerHTML=primary?btn('close','取消')+btn('ok',primary,'','primary'):btn('close','完成','','outline');
 submitHandler=handler;
 if(!dlg.open)dlg.showModal();
}
function err(msg){$('formError').textContent=msg}
function options(map,act,ic=''){return '<div class="options">'+Object.entries(map).map(([k,v])=>btn(act+':'+k,v,ic==='auto'?objectIcon(k):ic,'option')).join('')+'</div>'}
function openDialog(key){
 const s=sc(),q=shot(),people=actorsOf(s);
 switch(key){
 case 'project':
  modal('项目管理',row('项目名称')+'<input id="projectName" maxlength="60" value="'+esc(project.name)+'"><p class="note">'+project.scenes.length+' 场 · '+project.scenes.reduce((n,i)=>i.shots.length+n,0)+' 个机位　更换浏览器或移动目录前建议保存项目文件。</p><div class="row">'+btn('saveProject','保存项目','save','outline')+btn('openProject','打开项目','folder','outline')+'</div><div class="row">'+btn('blank','新建空项目','plus','outline')+'</div><h3>示例项目</h3><div class="row">'+(typeof penDemo==='function'?btn('penDemo','载入《停笔》','film','outline'):'')+btn('demo','载入《落日来信》','film','outline')+'</div>', '确定',()=>{
    const name=$('projectName').value.trim();if(!name)return err('请输入项目名称');pushHistory();project.name=name;dlg.close();refresh();
  });break;
 case 'script':scriptDialog();break;
 case 'export':exportDialog();break;
 case 'addScene':{
  modal('新建场景',row('布景模板')+select('type',types,'living')+row('场景名称')+'<input id="newName" placeholder="默认使用布景名称" maxlength="55">'+row('时段')+select('time',times,'day')+row('人物')+'<input id="names" placeholder="可留空，多人用顿号分开" maxlength="128">','搭建场景',()=>{
   const type=$('type').value,names=$('names').value.trim().split(/[\s、,，]+/).filter(Boolean);
   pushHistory();project.scenes.push(makeScene({type,time:$('time').value,name:$('newName').value.trim()||types[type],actors:names},aspect(),castMap(project.scenes)));assignActorColors(project);sceneN=project.scenes.length-1;dlg.close();plan=false;empty=false;selectShot(0);
  });break;
 }
 case 'addItem':
  modal('添加场景元素','<h3>人物</h3>'+options({0:'白衫红裙',1:'深蓝西装',2:'女装造型二',3:'男装造型二'},'newActor','person')+'<h3>道具与陈设</h3>'+options(Object.fromEntries(Object.entries(labels).filter(([k])=>k!=='actor')),'newProp','auto')+'<p class="note">新元素会出现在场地中心附近。可以在俯视图里拖动定位。</p>',null,null,true);break;
 case 'target':
  modal('对准场景元素',s.items.length?options(Object.fromEntries(s.items.map((i,j)=>[j,i.name])),'aim','focus')+'<p class="note">摄影机位置不变，取景中心对准所选元素当前所在的位置。</p>':'请先添加人物或道具。',null,null,true);break;
 case 'addShot':case 'preset':{
  const edit=key==='preset';
  modal(edit?'应用预设机位':'添加分镜机位',
   row('取景方式')+select('presetKind',kinds,edit?q.kind:'wide')+row('拍摄主体')+select('subject',{'-1':'自动选择',...Object.fromEntries(people.map((a,i)=>[i,a.name]))},-1)+
   row('镜头名称')+'<input id="shotName" maxlength="60" placeholder="按取景方式命名" value="'+(edit?esc(q.name):'')+'">'+
   '<p class="note">按当前人物站位计算初始构图。需要指定前景人物时，可在俯视图里微调机位。</p>',edit?'应用到本镜':'添加机位',()=>{
    const k=$('presetKind').value,subj=+$('subject').value;
    const fresh=placeCamera(s,k,subj,null,aspect(),q);
    fresh.name=$('shotName').value.trim()||kinds[k];pushHistory();
    if(edit){Object.assign(q,fresh,{id:q.id,desc:q.desc})}
    else{s.shots.splice(++shotN,0,fresh);fillShotIds(s)}
    plan=false;dlg.close();selectShot(shotN);
  });break;
 }
 case 'help':
  modal('使用镜场','<h3>从剧本开始</h3><p class="note">选择「导入剧本」，粘贴场次、人物和分镜。剧本通过本机关键词匹配生成初始布景。导入前可以核对识别出的场次。</p>'+
  '<h3>布置场景</h3><p class="note">在俯视图拖动人物、道具、黄色摄影机和圆形取景目标。坐标单位为米，X 左右、Y 高度、Z 前后。选择空场地可摆放独立的墙、门和窗。按原角色编号设置识别色，角色不同状态共用主号的颜色。</p>'+
  '<h3>逐镜调度</h3><p class="note">勾选「本镜独立调度」后再调整人物姿势、道具位置、门的开合或持物角色。协议和钢笔各自只需一件，选中它们后指定持物角色。镜号随机位保留，镜长按实际秒数填写。</p>'+
  '<h3>架设机位</h3><p class="note">选择「添加机位」或复制镜头。画面上左键拖动环绕，右键平移，中键前后移动，滚轮改变焦距。按方向键切换镜头，G 显示三分线，F 放大工作区。场景外侧靠近摄影机的墙自动隐藏。</p>'+
  '<h3>交付</h3><p class="note">导出每镜首帧灰模 PNG。多镜 ZIP 可附只读清单。点击左上项目名称另存可编辑 JSON。所有操作在本机完成，建议定期保存项目副本。</p>',null,null,true);break;
 }
}
function replaceConfirm(next){
 modal('切换项目','<p class="note">当前工作区会被替换。可以先在「项目管理」保存为 JSON，也可以切换后按 Ctrl+Z 撤销。</p>','切换',()=>{
 normalizeProject(next);
 pushHistory();project=next;sceneN=0;plan=grid=empty=false;clay=true;dlg.close();selectShot(0);
 });
}
function modalAction(key,arg){
 if(busy)return;
 if(key==='ok'){submitHandler?.();return}
 if(key==='newActor'||key==='newProp'){
  const s=sc(),actor=key==='newActor',n=actor?actorsOf(s).length:0;
  const it=actor?obj('actor',.2,.82,0,'人物 '+(n+1),+arg):obj(arg);
  pushHistory();s.items.push(it);assignActorColors(project);selected=it.id;panel='item';plan=true;if(actor)empty=false;dlg.close();refresh();$('items').scrollTop=$('items').scrollHeight;return;
 }
 if(key==='aim'){dlg.close();act('look:'+arg);return}
 if(key==='fileText'){$('textFile').click();return}
 if(key==='example'){$('scriptBox').value=demoText;review();return}
 if(key==='clearText'){$('scriptBox').value='';review();$('scriptBox').focus();return}
 if(key==='saveProject'){
  const projectName=$('projectName').value.trim()||project.name;
  if(projectName!==project.name){pushHistory();project.name=projectName;refresh()}
  download(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}),safeName(project.name)+'.json');dlg.close();return
 }
 if(key==='openProject'){$('openFile').click();return}
 if(key==='blank')replaceConfirm({version:1,name:'未命名项目',aspect:project.aspect,scenes:[makeScene({type:'empty'},aspect())]});
 if(key==='demo')replaceConfirm(newDemo());
 if(key==='penDemo'&&typeof penDemo==='function')replaceConfirm(penDemo());
}
function removeDialog(key){
 const s=sc(),isScene=key==='delScene',isItem=key==='delItem',what=isScene?'场景':isItem?'元素':'机位';
 if(isScene&&project.scenes.length===1||!isScene&&!isItem&&s.shots.length===1)return toast('请至少保留一个'+what);
 modal('删除'+what,'将删除「'+esc(isScene?s.name:isItem?item().name:shot().name)+'」'+(isScene?'和本场所有机位。':'。'),'删除',()=>{
   pushHistory();
   if(isScene){project.scenes.splice(sceneN,1);sceneN=Math.min(sceneN,project.scenes.length-1);shotN=0}
   else if(isItem){
    s.items=s.items.filter(it=>it.id!==selected);
    for(const it of s.items)if(it.heldBy===selected)delete it.heldBy;
    for(const q of s.shots)if(q.blocking){
     delete q.blocking[selected];
     for(const part of Object.values(q.blocking))if(part.heldBy===selected)part.heldBy='';
    }
   }
   else{s.shots.splice(shotN,1);shotN=Math.min(shotN,s.shots.length-1)}
   dlg.close();selectShot(shotN);
 });
}
function scriptDialog(){
 modal('导入剧本',row('分行填写场次、人物和镜头', '<div>'+btn('fileText','读取 TXT','folder','smallAction')+btn('example','填入示例','','smallAction')+btn('clearText','清空','','smallAction')+'</div>')+
 '<textarea id="scriptBox" spellcheck="false" maxlength="150000" placeholder="场景一：公寓客厅 · 黄昏&#10;人物：林夏、周远&#10;镜头1：双人全景 32mm&#10;镜头2：过肩拍林夏 50mm&#10;镜头3：反打周远 50mm"></textarea><div id="summary" class="muted scroll"></div><p class="note">按格式与关键词识别，未匹配的地点从空场开始。未标明分镜时生成基础机位。人物的动作和道具位置需手动调整。</p>'+
 '<div class="row">'+select('importMode',{append:'追加到当前项目',replace:'替换当前项目中的场景'},'append')+select('importRatio',Object.fromEntries(Object.keys(aspectList).map(k=>[k,k+' 画幅'])),project.aspect)+'</div>', '生成场景',()=>{
  const parts=review();if(!parts.length)return err('请先输入剧本。');
  if(parts.some(p=>p.actors.length>50||p.shots.length>300)||parts.length>100)return err('该剧本较长，请按集或场次拆分导入。');
  const ratio=$('importRatio').value;
  const cast=castMap($('importMode').value==='append'?project.scenes:[]);
  let scenes;
  try{
   scenes=parts.map(a=>makeScene(a,aspectList[ratio],cast));
   normalizeProject({...project,scenes:$('importMode').value==='replace'?scenes:project.scenes.concat(scenes)});
  }catch(e){return err(e.message)}
  pushHistory();
  project.aspect=ratio;if($('importMode').value==='replace')project.scenes=[];
  sceneN=project.scenes.length;project.scenes.push(...scenes);
  previewInput=$('scriptBox').value;plan=empty=false;clay=true;dlg.close();selectShot(0);toast('已生成 '+scenes.length+' 个场景，共 '+scenes.reduce((n,s)=>n+s.shots.length,0)+' 个机位');
 },true);
 $('scriptBox').value=previewInput;let reviewTimer;
 $('scriptBox').oninput=()=>{clearTimeout(reviewTimer);reviewTimer=setTimeout(()=>{if($('summary'))review()},180)};
 $('scriptBox').focus();review();
}
function review(){
 const parts=parseScript($('scriptBox').value);
 $('summary').innerHTML=parts.length?parts.map((a,i)=>'<div><b class="gold">'+pad(i+1)+'　'+esc(a.name)+'</b>　'+types[a.type]+' · '+times[a.time]+' · '+a.actors.length+' 人 · '+(a.shots.length?a.shots.length+' 镜':'默认机位')+'</div>').join(''):'可填入示例查看支持的剧本格式。';
 return parts;
}
$('textFile').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;if(file.size>600000)return err('请按集拆分文本后再导入。');$('scriptBox').value=await file.text();review()};
$('openFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{replaceConfirm(normalizeProject(JSON.parse(await file.text())))}
 catch(e){err(e instanceof SyntaxError?'请选择镜场保存的可编辑项目 JSON 文件。':e.message)}
};
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
function safeName(name){return String(name).replace(/[\\/:*?"<>|\u0000-\u001F]/g,'_').trim().slice(0,52).replace(/[. ]+$/,'')||'未命名'}
function dimensions(a,longSide){
 return a>=1?[longSide,Math.round(longSide/a)]:[Math.round(longSide*a),longSide];
}
function exportDialog(){
 const output={0:'当前机位 · PNG',1:'当前场景全部机位 · ZIP',2:'整个项目全部机位 · ZIP'};
 const sizes=Object.fromEntries([1280,1920,3840].map(size=>[size,dimensions(aspect(),size).join(' × ')+' px']));
 modal('导出首帧灰模','<canvas id="exportPreview"></canvas><div class="between"><strong>'+esc(sc().name)+' / 镜 '+esc(shot().shotId)+' / '+esc(shot().name)+'</strong><small>'+project.aspect+'</small></div>'+
 row('导出范围')+select('scope',output,0)+row('分辨率')+select('size',sizes,1920)+
 '<div class="mt" id="withManifest">'+check('includeManifest','附带只读机位清单',false)+'</div><p class="note" id="progress"></p>', '开始导出',exportFrames);
 const preview=()=>{
  const [w,h]=dimensions(aspect(),560);
  drawFrame($('exportPreview'),sc(),shot(),w,h,{clay:true,empty:false});
  const n=exportQueue().length;
  $('withManifest').hidden=$('scope').value==='0';
  $('progress').textContent='共 '+n+' 张首帧灰模，保留人物识别色。构图线、界面和空场预览不影响导出。'+
   ($('withManifest').hidden?'\n'+frameFilename(sc(),shot()):'');
 };
 $('scope').onchange=preview;
 preview();
}
function exportQueue(){
 const scope=+$('scope').value;
 return project.scenes.flatMap((s,i)=>scope<2&&sceneN!==i?[]:s.shots.flatMap((q,j)=>!scope&&shotN!==j?[]:[{s,q,i,j}]));
}
dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
async function exportFrames(){
 if(busy)return;
 busy=true;dlg.querySelectorAll('input,select,button').forEach(i=>i.disabled=true);
 const arr=exportQueue(),canvas=document.createElement('canvas'),[w,h]=dimensions(aspect(),+$('size').value);
 const options={clay:true,empty:false},files=[],manifest=[];
 try{
  normalizeProject(project);
  for(const {s,q,i} of arr){
   $('progress').textContent='正在渲染 '+(files.length+1)+' / '+arr.length+'　'+q.name;
   await new Promise(r=>requestAnimationFrame(r));
   drawFrame(canvas,s,q,w,h,options);
   const data=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('画面编码失败，请降低分辨率')),'image/png'));
   const stem=pad(i+1)+'_'+safeName(s.name),fname=frameFilename(s,q);
   if($('scope').value==='0'){download(data,fname);break}
   files.push({name:stem+'/'+fname,data});
   if($('includeManifest').checked)manifest.push({file:stem+'/'+fname,scene:s.name,sceneId:s.id,assetId:s.assetId,time:s.time,shot:q.name,shotId:q.shotId,id:q.id,duration:q.duration,breakAfter:q.breakAfter,description:q.desc,position:q.pos,target:q.to,focalLengthMM:q.lens,rollDeg:q.roll,items:resolvedItems(s,q).filter(i=>!i.hidden)});
  }
  if(files.length){
   if(manifest.length)files.push({name:'镜头清单.json',data:JSON.stringify({project:project.name,aspect:project.aspect,width:w,height:h,units:'m',...options,shots:manifest},null,2)});
   $('progress').textContent='正在打包画面…';download(await packZip(files),safeName(project.name)+'_'+($('scope').value==='1'?safeName(sc().name):'全部场景')+'.zip');
  }
  dlg.close();toast('已生成 '+arr.length+' 张画面，请查看浏览器下载');
 }catch(e){err('导出失败，'+e.message)}
 finally{busy=false;dlg.querySelectorAll('input,select,button').forEach(i=>i.disabled=false);invalidate()}
}
function init(){
 try{
  const saved=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem('jingchang.project.v1'));
  if(saved){
   project=normalizeProject(saved.project);sceneN=clamp(Math.trunc(+saved.sceneN)||0,0,project.scenes.length-1);shotN=clamp(Math.trunc(+saved.shotN)||0,0,sc().shots.length-1);
  }
 }catch{}
 if(!project)project=normalizeProject(typeof penDemo==='function'?penDemo():newDemo());
 $('aspect').innerHTML=opts(Object.fromEntries(Object.keys(aspectList).map(k=>[k,k])),project.aspect);
 refresh(true);
}
init();
