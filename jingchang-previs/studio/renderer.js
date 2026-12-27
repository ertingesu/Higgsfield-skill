// Keep the shaded preview and the clay pass independent, including materials
// hidden by a pass when the project or an individual prop is replaced.
const finishes=new WeakMap();
function disposeTree(root) {
 const resources=new Set();
 root.traverse(n=>{
  if(n.geometry) resources.add(n.geometry);
  for(const m of finishes.get(n)||[n.material]) if(m){
   resources.add(m);if(m.map)resources.add(m.map);
  }
  if(n.shadow?.map)resources.add(n.shadow.map);
 });
 resources.forEach(r=>r.dispose());
}
function lensFov(lens,aspect){return 360/Math.PI*Math.atan(18/(lens*Math.max(1,aspect)))}
const viewport=document.createElement('canvas');
const gpu=new T.WebGLRenderer({canvas:viewport,antialias:true,alpha:false,preserveDrawingBuffer:true});
gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap;gpu.shadowMap.autoUpdate=false;
gpu.outputColorSpace=T.SRGBColorSpace;
// Restore the original materials and lights when returning to the art view.
// Only the actors take on a project identification colour. Softer differences
// in value keep the hair, eyes, metal tips, paper edges and floor legible.
function clayPass(world,enabled) {
 world.traverse(n=>{
  if(n.isLight){
   if(!n.userData.lightColor)n.userData.lightColor=n.color.clone();
   if(enabled)n.color.set(0xffffff);
   else n.color.copy(n.userData.lightColor);
   if(n.isHemisphereLight){
    if(!n.userData.ground)n.userData.ground=n.groundColor.clone();
    if(enabled)n.groundColor.set(0xbcbcbc);
    else n.groundColor.copy(n.userData.ground);
   }
  }
  if(!n.isMesh)return;
  let pair=finishes.get(n);
  if(enabled&&!pair){
   const original=n.material, actorColor=n.userData.actorColor;
   let clay;
   if(n.userData.isShadow){
    clay=new T.MeshBasicMaterial({map:original.map,color:0x101010,transparent:true,depthWrite:false,opacity:original.opacity*.8});
   }else{
    const base=actorColor||n.userData.clayColor||0xbcbcbc;
    const color=new T.Color(base);
    if(actorColor)color.multiplyScalar(({hair:.51,leather:.68,cloth:.85,metal:.7,iris:.26})[n.name]||1);
    clay=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.89});
   }
   pair=[original,clay]; finishes.set(n,pair);
  }
  if(pair)n.material=pair[enabled?1:0];
 });
}

// Attach a separate prop to the actor's hand in local space. A prop whose
// owner is no longer gripping it falls back to its own staged transform.
function renderItem(it,list){
 if(!it.heldBy)return it;
 const holder=list.find(h=>h.kind==='actor'&&h.id===it.heldBy);
 if(!holder)return it;
 const socket=handSocket(holder.pose,it.kind);
 if(!socket)return it;
 const [x,y,z,pitch=0]=socket;
 const a=rad(holder.rot),k=holder.scale;
 return {...it,x:holder.x+k*(x*Math.cos(a)+z*Math.sin(a)),y:holder.y+k*y,
  z:holder.z+k*(z*Math.cos(a)-x*Math.sin(a)),rot:holder.rot,pitch,
  scale:k,hidden:it.hidden||holder.hidden};
}
const worlds=new Map();
function buildWorld(sc){
 const world=new T.Scene(),env=makeSet(sc,world);
 const nodes=new Map(), signature=[sc.type,sc.time,sc.w,sc.d].join('|');
 return {world,env,nodes,signature,last:''};
}
function getWorld(sc){
 let wr=worlds.get(sc.id);
 if(wr&&wr.signature!==[sc.type,sc.time,sc.w,sc.d].join('|')){disposeTree(wr.world);wr=null}
 worlds.delete(sc.id);if(!wr)wr=buildWorld(sc);
 worlds.set(sc.id,wr);
 if(worlds.size>4){const first=worlds.keys().next().value;disposeTree(worlds.get(first).world);worlds.delete(first)}
 return wr;
}
function syncWorld(sc,q,empty,clay,plan){
 const wr=getWorld(sc),{world,env,nodes}=wr;
 const staged=sc.items.map(i=>effective(i,q)),list=staged.map(it=>renderItem(it,staged));
 const ids=new Set(list.map(it=>it.id));
 for(const [id,m] of nodes)if(!ids.has(id)){world.remove(m);disposeTree(m);nodes.delete(id)}
 const stamp=JSON.stringify([list,empty,clay]);
 for(const it of list){
  const tag=[it.kind,it.pose,it.variant,it.color,it.width,it.openAngle,it.lookDown].join('/');let mesh=nodes.get(it.id),actor=it.kind==='actor';
  if(!mesh||mesh.userData.tag!==tag){
   if(mesh){world.remove(mesh);disposeTree(mesh)}
   mesh=actor?createActor(it.variant,it.pose,it.lookDown):createProp(it.kind,it);
   mesh.userData.tag=tag;
   if(actor){
    const contact=bitmap(64,64,c=>{let g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#170e08aa');g.addColorStop(1,'#170e0800');c.fillStyle=g;c.fillRect(0,0,64,64)});
    const shade=new T.Mesh(new T.PlaneGeometry(.82,.64),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}));
    shade.userData.isShadow=true;shade.rotation.x=-Math.PI/2;shade.position.set(0,.012,['sit','write'].includes(it.pose)?.46:.03);mesh.add(shade);
    mesh.traverse(n=>{n.userData.actorColor=it.color||'#D45345'});
   }
   mesh.traverse(n=>{n.userData.itemId=it.id});
   nodes.set(it.id,mesh);world.add(mesh);
  }
  mesh.visible=!it.hidden&&!(actor&&empty);
  mesh.position.set(it.x,it.y,it.z);
  mesh.rotation.set(rad(it.pitch||0),rad(it.rot),0,'YXZ');
  mesh.scale.setScalar(it.scale);
  // A removable stage wall is visible from inside the room. Let the camera
  // shoot through its back when placed just outside, like a built-in wall.
  if(!plan&&['wall','door','window'].includes(it.kind)){
   const side=([x,,z])=>(x-it.x)*Math.sin(rad(it.rot))+(z-it.z)*Math.cos(rad(it.rot));
   if(side(q.pos)<-.01&&side(q.to)>0)mesh.visible=false;
  }
 }
 if(stamp!==wr.last){gpu.shadowMap.needsUpdate=true;clayPass(world,clay);wr.last=stamp}
 const [x,y,z]=q.pos;
 wr.clay=clay;env.ceiling.visible=!plan&&y<3.44;
 env.walls.forEach((g,i)=>{g.visible=plan?false:[z>-sc.d/2+.18,x<sc.w/2-.18,z<sc.d/2-.18,x>-sc.w/2+.18][i]});
 const lamp=list.find(i=>!i.hidden&&(i.kind==='streetLamp'||i.kind==='floorLamp'));
 if(lamp)env.practical.position.set(lamp.x,lamp.y+(lamp.kind==='streetLamp'?2.75:1.51)*lamp.scale,lamp.z+.28);
 env.practical.visible=!!lamp;
 return wr;
}
function camFor(q,ratio){
 const camera=new T.PerspectiveCamera(lensFov(q.lens,ratio),ratio,.025,180);
 camera.position.fromArray(q.pos);camera.lookAt(...q.to);camera.rotateZ(rad(q.roll));camera.updateMatrixWorld();return camera;
}
function planView(sc,q,ratio){
 const width=Math.max(sc.w+1.32,Math.abs(q.pos[0])*2+1.8,Math.abs(q.to[0])*2+1.4);
 const depth=Math.max(sc.d+1.32,Math.abs(q.pos[2])*2+1.8,Math.abs(q.to[2])*2+1.4);
 const span=Math.max(depth,width/ratio),h=span/2,w=h*ratio;
 const cam=new T.OrthographicCamera(-w,w,h,-h,.01,100);
 cam.up.set(0,0,-1);cam.position.set(0,38,0);cam.lookAt(0,0,0);cam.updateMatrixWorld();return cam;
}
function drawFrame(canvas,sc,q,w,h,options={}){
 w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));
 const {plan=false,clay=false,empty=false}=options, ratio=w/h;
 const wr=syncWorld(sc,q,empty,clay,plan),world=wr.world;
 const cam=plan?(options.planCam||planView(sc,q,ratio)):camFor(q,ratio);
 const bg=world.background;
 if(plan||clay)world.background=new T.Color(plan?0x171b20:0x999999);
 if(viewport.width!==w||viewport.height!==h)gpu.setSize(w,h,false);
 gpu.render(world,cam);
 world.background=bg;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const ctx=canvas.getContext('2d');ctx.save();
 ctx.drawImage(viewport,0,0,w,h);ctx.restore();
 if(!plan&&!clay){
  const grad=ctx.createRadialGradient(w*.5,h*.48,.12*h,w*.5,h*.48,.6*Math.hypot(w,h));
  grad.addColorStop(0,'#100d0b00');grad.addColorStop(.65,'#100d0b09');grad.addColorStop(1,'#100d0b55');
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 }
 return {cam,wr};
}
function pickObject(render,ndc){
 const ray=new T.Raycaster();ray.setFromCamera(ndc,render.cam);
 const objects=[...render.wr.nodes.values()].filter(o=>o.visible);
 return ray.intersectObjects(objects,true).find(p=>p.object.visible&&!p.object.userData.isShadow)?.object.userData.itemId;
}
