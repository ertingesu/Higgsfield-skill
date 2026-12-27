const frame=$('frame');
frame.oncontextmenu=e=>e.preventDefault();
frame.onpointerdown=e=>{
 if(drag||!display||e.button>2)return;
 e.preventDefault();
 const rect=frame.getBoundingClientRect(),cam=display.cam;
 const ndc={x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height};
 const pin=e.target.closest('[data-pin]')?.dataset.pin;
 if(!pin){
   display.wr=syncWorld(sc(),shot(),empty,clay,plan);
   display.wr.world.updateMatrixWorld(true);
 }
 const id=!pin?pickObject(display,ndc):null;
 const mode=plan?pin||(id?'item':'none'):e.button===2||e.shiftKey?'pan':e.button===1?'dolly':'orbit';
 if(plan&&mode==='item')selectItem(id);
 if(plan&&pin)selectItem('');
 drag={x:e.clientX,y:e.clientY,start:copy(shot()),mode,id,moved:false,rect,cam,planCam:plan?cam:null,initial:copy(item()),pointer:e.pointerId};
 frame.setPointerCapture(e.pointerId);
};
frame.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.pointer)return;
 const {x,y,start,mode,cam,initial,rect}=drag,dx=e.clientX-x,dy=e.clientY-y;
 if(mode==='none'||(!drag.moved&&Math.abs(dx)+Math.abs(dy)<3))return;
 if(!drag.moved){pushHistory();thumbToken++;drag.moved=true}
 const q=shot();
 if(plan){
  const m=(cam.right-cam.left)/rect.width;
  if(mode==='item'){
   changeItem(baseObj(),'x',metres(clamp(initial.x+dx*m,-99,99)));changeItem(baseObj(),'z',metres(clamp(initial.z+dy*m,-99,99)));
  }else{
   const k=mode==='cam'?'pos':'to';q[k][0]=metres(start[k][0]+dx*m);q[k][2]=metres(start[k][2]+dy*m);
  }
 }else{
  const target=new T.Vector3(...start.to),p=new T.Vector3(...start.pos),offset=p.clone().sub(target),r=Math.max(.05,offset.length());
  if(mode==='orbit'){
    const a=new T.Spherical().setFromVector3(offset);
    a.theta-=dx*.007;a.phi=clamp(a.phi-dy*.007,.025,Math.PI-.025);a.radius=r;
    p.setFromSpherical(a).add(target);
  }else if(mode==='pan'){
    const m=2*r*Math.tan(rad(cam.fov)/2)/rect.height;
    const shift=new T.Vector3(-dx*m,dy*m,0).applyQuaternion(cam.quaternion);
    p.add(shift);target.add(shift);
  }else p.copy(target).add(offset.multiplyScalar(clamp(Math.exp(dy*.007),.02,8)));
  p.y=Math.max(.05,p.y);
  q.pos=p.toArray().map(v=>metres(clamp(v,-99,99)));q.to=target.toArray().map(v=>metres(clamp(v,-99,99)));
 }
 invalidate();if(panel!=='scene')syncCoords();
};
function syncCoords(){
 const q=shot(),i=item(),map={pos:q.pos,to:q.to,obj:i?[i.x,i.y,i.z]:[]};
 document.querySelectorAll('.xyz input').forEach(el=>{const k=el.dataset.field;el.value=metres(map[k.slice(0,-1)][+k.slice(-1)])});
}
function finishDrag(e){
 if(!drag||e.pointerId!==drag.pointer)return;
 const {moved,mode,id}=drag;drag=null;
 if(moved){inspector();invalidate();thumbs();persist()}
 else if(!plan||mode==='none')selectItem(id||'');
}
frame.onpointerup=frame.onpointercancel=frame.onlostpointercapture=finishDrag;
frame.onwheel=e=>{
 if(plan||drag)return;e.preventDefault();
 const now=performance.now();if(now>wheelEnd)pushHistory();wheelEnd=now+380;
 shot().lens=clamp(shot().lens+Math.sign(-e.deltaY)*(e.shiftKey?1:2),12,200);
 if(panel==='shot')inspector();shotInfo();invalidate();thumbs();clearTimeout(autosaveId);autosaveId=setTimeout(persist,290);
};
function act(action){
 const [key,arg]=action.split(':'),s=sc(),q=shot();
 if(key==='close'){$('dialog').close();return}
 if($('dialog').open){modalAction(key,arg);return}
 switch(key){
 case 'undo':travel(undoStack,redoStack);return;
 case 'redo':travel(redoStack,undoStack);return;
 case 'camera':changeMode(false);selectItem('');return;
 case 'plan':changeMode(true);return;
 case 'grid':grid=!grid;break;
 case 'clay':clay=!clay;break;
 case 'empty':empty=!empty;break;
 case 'expand':document.body.classList.toggle('focus');break;
 case 'scene':if(+arg===sceneN){panel='scene';selected='';itemList();inspector();return}sceneN=+arg;selectShot(0);return;
 case 'shot':selectShot(+arg);return;
 case 'prev':case 'next':selectShot(shotN+(key==='next'?1:-1));return;
 case 'item':selectItem(arg);return;
 case 'matchCast':{
  const actor=item();pushHistory();let num=0;
  for(const scene of project.scenes)for(const a of actorsOf(scene)){
    if(actorKey(a)===actorKey(actor)){a.variant=actor.variant;num++}
  }
  toast('已统一 '+num+' 个「'+actor.name+'」的造型，站位保持不变');break;
 }
 case 'return':selectItem('');return;
 case 'eye':{
  pushHistory();const i=s.items.find(it=>it.id===arg);changeItem(i,'hidden',!effective(i,q).hidden);break;
 }
 case 'lens':pushHistory();q.lens=Number(arg);break;
 case 'sceneSettings':panel='scene';selected='';break;
 case 'dupShot':{
  pushHistory();const n=copy(q);n.id=uid();delete n.shotId;n.name+=' 副本';s.shots.splice(shotN+1,0,n);fillShotIds(s);selectShot(shotN+1);return;
 }
 case 'dupScene':{
  pushHistory();const n=copy(s);n.id=uid();n.name+=' 副本';n.shots.forEach(a=>a.id=uid());project.scenes.splice(++sceneN,0,n);selectShot(0);return;
 }
 case 'dupItem':{
  pushHistory();const n=copy(item());n.id=uid();n.name+=' 副本';n.x=round(n.x+.66);
  delete n.assetId;delete n.color;delete n.heldBy;
  s.items.push(n);assignActorColors(project);selected=n.id;break;
 }
 case 'delScene':case 'delItem':case 'delShot':removeDialog(key);return;
 case 'earlier':case 'later':{
  const index=shotN+(key==='earlier'?-1:1);if(index<0||index>=s.shots.length){toast('已在分镜列表边缘');return}
  pushHistory();s.shots.splice(shotN,1);s.shots.splice(index,0,q);selectShot(index);return;
 }
 case 'look':pushHistory();q.to=aimAt(resolvedItems(s,q)[+arg]).map(metres);plan=false;selected='';panel='shot';break;
 default:openDialog(key);return;
 }
 refresh();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(b&&!b.disabled)act(b.dataset.act);
});
document.addEventListener('keydown',e=>{
 if($('dialog').open)return;
 if(e.target.matches('input,select,textarea')){if(e.key==='Enter')e.target.blur();return}
 let action;
 if(e.ctrlKey||e.metaKey){
  action={z:e.shiftKey?'redo':'undo',y:'redo',s:'project'}[e.key.toLowerCase()];
 }else action={ArrowLeft:'prev',ArrowRight:'next',g:'grid',f:'expand',Escape:document.body.classList.contains('focus')?'expand':'return'}[e.key];
 if(action){e.preventDefault();act(action)}
});
window.addEventListener('pagehide',()=>{if(project)persist()});
new ResizeObserver(invalidate).observe($('monitor'));
