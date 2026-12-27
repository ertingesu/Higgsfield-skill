// Original, locally generated surfaces. No network or external asset loader.
const T=THREE;
function bitmap(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');let n=17;const rand=()=>((n=n*16807%2147483647)/2147483647);
 paint(c,rand,w,h);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
function skyline(time){
 return bitmap(1024,768,(c,r,w,h)=>{
  const colors={day:['#67acd2','#f6fcff','#d2e2dd','#b1c8cb','#85a1aa'],dusk:['#7686a8','#ffbb83','#ffe6a2','#bf8a77','#765e64'],night:['#091531','#273762','#56627c','#253253','#0c172f']}[time];
  const sky=c.createLinearGradient(0,0,0,h*.68);
  [0,.68,1].forEach((v,i)=>sky.addColorStop(v,colors[i]));
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle=time==='dusk'?'#fff3bb':'#fffae1';c.beginPath();c.arc(325,time==='night'?180:347,time==='night'?31:65,0,Math.PI*2);c.fill();
  for(let j=0;j<3;j++){
   for(let i=0;i<w;){
    let y=400+r()*155+j*55,bw=30+r()*99;
    if(r()>.86)y-=95;
    c.fillStyle=colors[3+Math.round(j*.46)];c.globalAlpha=j===0?.62:1;c.fillRect(i,y,bw,h-y);
    c.fillRect(i+5,y-12,bw*.65,13);
    if(r()>.78)c.fillRect(i+16,y-59,2,60);
    for(let u=i+6;u<i+bw-10;u+=12)for(let v=y+9;v<h;v+=18){
     c.fillStyle=r()<.34&&time!=='day'?'#ffdfa1':'#172538';c.globalAlpha=r()*(time==='night'?.93:.32);c.fillRect(u,v,6,10);
    }
    i+=bw+3;
   }
  }
 });
}
function painting(alt){
 return bitmap(480,540,(c,r,w,h)=>{
  c.fillStyle=alt?'#e2bc88':'#ecd8b4';c.fillRect(0,0,w,h);
  c.fillStyle=alt?'#29494a':'#c35c32';c.beginPath();c.arc(alt?132:310,155,94,0,Math.PI*2);c.fill();
  for(let j=0;j<4;j++){
   c.fillStyle=(alt?['#c77842','#a2492d','#553734','#222b2f']:['#cba268','#7a8c7c','#32615c','#173d41'])[j];
   c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=3)c.lineTo(x,220+65*j+65*Math.cos(x*.009+j*2)+r()*4);
   c.lineTo(w,h);c.fill();
  }
  for(let i=0;i<35000;i++){c.fillStyle=r()>.5?'#fff2':'#0001';c.fillRect(r()*w,r()*h,1,1)}
 });
}
function groundTex(street,empty){
 return bitmap(1024,1024,(c,r,w,h)=>{
   c.fillStyle=street?'#6e6c6b':empty?'#a3a8ad':'#66452e';c.fillRect(0,0,w,h);
   for(let i=0;i<16;i++){
    for(let j=-1;j<5;j++){
     const x=j*256+Math.floor(i%3)*85;
     c.fillStyle=street?'hsl(28,6%,'+(55+r()*9)+'%)':empty?'#c4cad0':'hsl('+(23+r()*6)+',33%,'+(41+r()*8)+'%)';
     c.fillRect(x,i*64,255,62.7);
     if(!street&&!empty) for(let k=0;k<80;k++){
      c.fillStyle=r()>.5?'#fff1':'#23170912';c.fillRect(x+r()*200,i*64+63*r(),24+r()*30,r()*1.6);
     }
    }
   }
   if(street){c.fillStyle='#414551';c.fillRect(0,0,w,231);c.fillRect(0,740,w,290);c.fillStyle='#e2d4ad';for(let x=10;x<w;x+=203){c.fillRect(x,105,127,7);c.fillRect(x,885,127,7)}}
 });
}
function makeSet(sc,world){
 const {w,d,time,type}=sc,street=type==='street',empty=type==='empty',night=time==='night',sunset=time==='dusk';
 const color=night?0x192845:sunset?0xf6c798:0xbdd7e5;
 world.background=new T.Color(color);
 const walls=[],stage=new T.Group();world.add(stage);
 const cuboid=new T.BoxGeometry(),panel=new T.PlaneGeometry();
 const mats=new Map();
 function surface(c){
  if(c.isMaterial)return c;
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.86}));
  return mats.get(c);
 }
 function box(parent,x,y,z,sx,sy,sz,mat){
  const g=new T.Mesh(cuboid,surface(mat));g.position.set(x,y,z);g.scale.set(sx,sy,sz);
  g.receiveShadow=true;parent.add(g);return g;
 }
 function plane(parent,x,y,z,sx,sy,mat){
  const g=new T.Mesh(panel,surface(mat));g.position.set(x,y,z);g.scale.set(sx,sy,1);parent.add(g);return g;
 }
 const floorMat=new T.MeshStandardMaterial({map:groundTex(street,empty),roughness:.68});
 const floor=box(stage,0,-.065,0,w,.13,d,floorMat);
 floor.userData.clayColor=0x999999;
 const brass=0xb68a4d,wood=0x70402c,trim=0x46342a,dark=0x25322f,plaster=0xe1cdb0;
 const scenery=new T.MeshBasicMaterial({map:skyline(time)});
 const glow=new T.MeshBasicMaterial({color:night?0xffc46b:0xffecc3});
 const ceiling=new T.Group();stage.add(ceiling);
 if(!street&&!empty){
  box(ceiling,0,3.595,0,w+8,.1,d+8,0xd6c6ac);
  for(let z of [-d*.36,0,d*.36]){
   box(ceiling,0,3.515,z,w,.061,.1,0x987051);
   for(let x of [-w*.27,w*.27]){
    const body=new T.Mesh(new T.CylinderGeometry(.095,.095,.048,20),surface(0x493828));
    body.position.set(x,3.48,z);ceiling.add(body);
    const light=new T.Mesh(new T.CylinderGeometry(.082,.082,.008,20),glow);
    light.position.set(x,3.454,z);ceiling.add(light);
   }
  }
 }
 const art=[0,1].map(i=>new T.MeshStandardMaterial({map:painting(i)}));
 function frame(g,x,y,z,a,b,i){
  box(g,x,y,z,a,b,.066,trim);box(g,x,y,z+.036,a-.05,b-.05,.016,0xf5e7cf);
  plane(g,x,y,z+.048,a-.145,b-.145,art[i]).receiveShadow=true;
 }
 function windowWall(g,L,x,a){
   const h=3.55;
   const start=x-a/2,end=x+a/2;
   box(g,(start-L/2)/2,h/2,-.06,start+L/2,h,.12,plaster);
   box(g,(end+L/2)/2,h/2,-.06,L/2-end,h,.12,type==='cafe'?0x46675e:plaster);
   box(g,x,.17,-.06,a,.34,.12,plaster);box(g,x,3.37,-.06,a,.36,.12,plaster);
   plane(g,x,1.85,-.245,a+.58,3.45,scenery).userData.clayColor=0xeeeeee;
   for(let i=0;i<5;i++){const bar=box(g,start+i*a/4,1.76,.017,i%4?.047:.093,2.89,.12,dark);bar.castShadow=true}
   for(let y of [.38,1.15,2.68,3.15]){const bar=box(g,x,y,.019,a,.046,.09,dark);bar.castShadow=true}
   box(g,x,.326,.04,a+.16,.094,.23,wood);
   box(g,x,3.23,.12,a+.45,.04,.04,brass);
   for(let side of [-1,1])for(let i=0;i<11;i++){
     const drape=box(g,x+side*(a/2+.18-.049*i),1.652,.128+Math.cos(i*1.55)*.065,.077,3.17,.066,i%3===1?0xc2aa8b:0xe5cfac);
     drape.rotation.y=Math.sin(i*1.55)*.88;
   }
 }
 for(let i=0;i<4&&!empty;i++){
  const L=i%2?d:w,g=new T.Group();stage.add(g);walls.push(g);
  g.rotation.y=-i*Math.PI/2;g.position.set([0,w/2,0,-w/2][i],0,[-d/2,0,d/2,0][i]);
  if(street){
   if(i%2===1) {plane(g,0,2,-.32,L+3,12,scenery);continue}
   for(let j=0;j<5;j++){
    const a=L/5,x=a*(j-2);
    box(g,x,3.4,-.22,a-.015,6.8,.38,[0xa7755c,0x46635c,0xd0b596,0x985345,0x8e7961][(j+i)%5]);
    for(let row=0;row<3;row++){
     let y=1.19+2.13*row;
     box(g,x,y,-.02,a*.87,1.72,.07,0x172832);
     for(let k of [-1,0,1])box(g,x+k*a*.27,y,.019,a*.231,1.51,.02,night&&(j+row+k)%3?glow:0x435566);
     box(g,x,y-.9,.06,a*.93,.08,.22,0x433931);
    }
    const awning=box(g,x,2.33,.22,a*.95,.12,.65,j%2?0x2b524f:0x923a32);awning.rotation.x=.22;
    box(g,x,2.15,.51,a*.95,.17,.055,j%2?0x355c59:0xbb5341);
   }
   continue;
  }
  if(i===0||i===3){
    windowWall(g,L,-L*.225,L*.425);
    if(i===0){
      for(let j=0;j<10;j++)box(g,L*.306+.08*j,1.76,.018,.049,3.5,.064,wood);
      if(type!=='cafe'){frame(g,L*.073,1.99,.062,1.07,1.21,0);frame(g,L*.208,1.99,.062,.88,1.21,1)}
      else{frame(g,L*.11,2.56,.062,1.27,.8,1)}
    }else frame(g,L*.23,1.69,.062,1.13,1.48,1);
  }else {
    box(g,0,1.77,-.071,L,3.54,.14,i===1?0x476864:0xd7c1a3);
    for(let j=0;j<Math.floor(L/.74);j++)box(g,-L/2+.36+j*.74,.5,.025,.032,1,.04,wood);
    box(g,0,1,.02,L,.068,.088,wood);
    const dx=L*(i===1?.275:-.31);
    box(g,dx,1.27,.08,1.54,2.54,.15,trim);box(g,dx,1.22,.161,1.35,2.44,.03,wood);
    for(const y of [.6,1.81]){box(g,dx,y,.18,1.12,1.02,.028,trim);box(g,dx,y,.2,1.04,.945,.026,0x805138)}
    box(g,dx-.5,1.08,.27,.24,.044,.13,brass);
    frame(g,-.2,1.88,.063,1.63,1.24,i===1?1:0);
    for(const x of [-1.45,1.09]){
      box(g,x,1.95,.082,.12,.5,.11,brass);box(g,x,1.98,.158,.086,.37,.1,glow);
    }
  }
  box(g,0,.088,.02,L,.176,.085,trim);box(g,0,3.48,.035,L,.14,.115,wood);
 }
 const ambient=new T.HemisphereLight(night?0xaac5ff:0xfff7ec,night?0x917280:0xc6af9c,night?1.43:1.76);
 const sun=new T.DirectionalLight(night?0x89baff:sunset?0xffd297:0xfff2da,night?1.78:sunset?2.65:2.32);
 sun.position.set(-4.3,sunset?3.4:6,-4.2);
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
 Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:21});sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00028;sun.shadow.normalBias=.012;sun.shadow.radius=3;
 const fill=new T.DirectionalLight(night?0xffc593:0xfff0dd,night?1.12:.92);fill.position.set(4,4,5);
 world.add(ambient,sun,fill);
 const practical=new T.PointLight(0xffaf57,night?20:3.2,6,2);practical.position.set(-1.35,1.97,-2.43);world.add(practical);
 const key=new T.PointLight(0xffbc73,night?16:2,7,2);key.position.set(2.3,2.67,-1.7);world.add(key);
 return {walls,stage,sun,practical,key,ceiling};
}
