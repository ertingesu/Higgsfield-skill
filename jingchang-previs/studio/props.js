/* 原创布景道具。米制，+Y 朝上，+Z 朝前。所有零部件在局部坐标下按材质合批。 */
(function (T) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, half = PI / 2;
  const walnut = 0x80472e, oak = 0xaf7041, dark = 0x432b26, wood = 0x60372a;
  const gold = 0xc49453, iron = 0x333539, cream = 0xefe1ca, teal = 0x286160;
  const volumes = [0x9d4934, 0x354c4d, 0x95a390, 0xddbc90, 0xb98142, 0x6a382b, 0x294454, 0x85543c];
  const both = [-1, 1];
  const V = (x,y,z) => new T.Vector3(x,y,z);
  function surface(cols, idx) {
    const g = new T.BufferGeometry();
    for (const k in cols) g.setAttribute(k, new T.Float32BufferAttribute(cols[k], k === 'uv' ? 2 : 3));
    g.setIndex(idx);
    if (!cols.normal) g.computeVertexNormals();
    return g;
  }
  // 圆角区域单独分段，中央平面不需要额外的细分。
  function bevel(w,h,d,r) {
    if (!r) return new T.BoxGeometry(w,h,d);
    r = Math.min(r, w/2, h/2, d/2);
    const n = r < .02 ? 3 : 5;
    const g = new T.BoxGeometry(w,h,d,n,n,n);
    const { position:p, normal:N, uv } = g.attributes;
    const core = V(w/2-r,h/2-r,d/2-r);
    function axis(t,b) {
      const v = Math.abs(t)*n;
      return Math.sign(t)*(b + (v < 1.1 ? 0 : v < n-.1 ? .45*r : r));
    }
    const point = V(), base = V(), norm = V(), lower = core.clone().negate();
    for (let i = 0; i < p.count; i++) {
      point.set(axis(p.getX(i)/w*2,core.x),axis(p.getY(i)/h*2,core.y),axis(p.getZ(i)/d*2,core.z));
      base.copy(point).clamp(lower,core);
      norm.subVectors(point,base).normalize();
      point.copy(base).addScaledVector(norm,r);
      const x = point.x/w+.5, y = point.y/h+.5, z = point.z/d+.5;
      uv.setXY(i,N.getX(i) ? z : x, N.getY(i) ? z : y);
      p.setXYZ(i,point.x,point.y,point.z);
      N.setXYZ(i,norm.x,norm.y,norm.z);
    }
    return g;
  }
  function softMap() {
    const res = 64, data = new Uint8Array(res*res*4);
    for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) {
      const r2 = ((i-31.5)/31.5)**2 + ((j-31.5)/31.5)**2;
      data.set([255,255,255,Math.round(200*Math.max(0,1-r2)**2)],(j*res+i)*4);
    }
    const tex = new T.DataTexture(data,res,res);
    tex.magFilter = tex.minFilter = T.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }
  // 手绘平织地毯。纹样由几何线条、菱花、经纬纱和种子固定的杂色组成。
  function kilim() {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas'), k = c.getContext('2d');
    if (!k) return null;
    c.width = 1400; c.height = 1000;
    const sand='#d5b993', clay='#aa5a41', indigo='#385154', ivory='#ecd9b0', camel='#bd885a';
    const rect=(x,y,w,h,col)=>{ k.fillStyle=col; k.fillRect(x,y,w,h); };
    const rhombus=(x,y,r,col,stretch=1)=>{
      k.fillStyle=col; k.beginPath(); k.moveTo(x,y-r);
      k.lineTo(x-r*stretch,y); k.lineTo(x,y+r); k.lineTo(x+r*stretch,y);
      k.closePath(); k.fill();
    };
    [indigo,camel,ivory,clay,sand,indigo,ivory,camel,clay,sand].forEach((a,i)=>{
      const b = [0,12,20,26,39,46,101,107,122,130][i];
      rect(b,b,1400-2*b,1000-2*b,a);
    });
    function border(x,y,i) {
      rhombus(x,y,25, i%2 ? clay : ivory);
      rhombus(x,y,14, i%2 ? sand : camel);
      rhombus(x,y,6,indigo);
    }
    for (let i=0;i<26;i++) {border(75+50*i,74,i);border(75+50*i,926,i);}
    for (let i=1;i<17;i++) {border(74,75+50*i,i);border(1326,75+50*i,i);}
    for (let row=-1;row<=1;row++) for (let col=-1;col<=1;col++) {
      const x=700+col*357,y=500+row*236, big=row===0;
      const sc = big ? 1 : .69;
      k.save(); k.translate(x,y); k.scale(sc,sc);
      for (const a of both) for (const b of both) {
        rhombus(141*a,92*b,13,indigo);
        rhombus(100*a,102*b,7,clay);
      }
      [clay,ivory,camel,indigo,sand,clay,ivory].forEach((s,i)=>{
        rhombus(0,0,[149,136,126,97,62,53,23][i],s,1.12);
      });
      for(let j=0;j<4;j++) {
        k.rotate(half);
        rhombus(0,80,12,ivory);
        rect(-7,25,14,11,ivory);
        for (let i=0;i<4;i++) rhombus(16+i*15,93-i*15,7,clay);
      }
      k.restore();
    }
    for (let i=0;i<1400;i+=3) rect(i,0,1,1000,'#462e2421');
    for (let i=0;i<1000;i+=4) rect(0,i,1400,1,'#fff7d032');
    let n=918;
    const random=()=>((n=n*16807%2147483647)/2147483647);
    for (let i=0;i<22000;i++) rect(1400*random(),1000*random(),2+random()*11,2,i%2?'#673c2c18':'#fbeaca1f');
    const map = new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
    return map;
  }
  function material(style) {
    const common = {vertexColors:true};
    switch (style) {
      case 'metal': return new T.MeshStandardMaterial({...common,metalness:.33,roughness:.34});
      case 'light': return new T.MeshStandardMaterial({...common,emissive:0xffb350,emissiveIntensity:.72,side:T.DoubleSide});
      case 'cloth': return new T.MeshLambertMaterial({...common,map:kilim()});
      case 'leaves':return new T.MeshLambertMaterial({...common,side:T.DoubleSide});
      case 'shade': return new T.MeshBasicMaterial({color:0x211307,map:softMap(),transparent:true,depthWrite:false,opacity:.41});
      default: return new T.MeshStandardMaterial({...common,roughness:.8});
    }
  }

  function createProp(kind,options={}) {
    const result = new T.Group(), batches = new Map();
    result.name=kind;
    let seed = 7331;
    const rnd = () => ((seed=seed*16807%2147483647)/2147483647);
    const pick = a => a[Math.floor(rnd()*a.length)];
    let frame = new T.Matrix4();
    function group(x,y,z,rx,ry,rz,fn) {
      const prev = frame;
      const local = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
      frame=frame.clone().multiply(local);
      fn();
      frame=prev;
    }
    function add(g,col,x=0,y=0,z=0,style='solid') {
      if (!batches.has(style)) batches.set(style, {position:[],normal:[],color:[],uv:[],index:[]});
      const b=batches.get(style), offset=b.position.length/3;
      g.translate(x,y,z); g.applyMatrix4(frame);
      const {position,normal,uv,color}=g.attributes;
      const c=new T.Color(col);
      for (let i=0;i<position.count;i++) {
        b.position.push(position.getX(i),position.getY(i),position.getZ(i));
        b.normal.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        const tint=color ? color.getX(i) : 1;
        b.color.push(c.r*tint,c.g*tint,c.b*tint);
        b.uv.push(uv ? uv.getX(i) : 0,uv ? uv.getY(i) : 0);
      }
      if (g.index) for (const i of g.index.array) b.index.push(offset+i);
      else for (let i=0;i<position.count;i++) b.index.push(offset+i);
      g.dispose();
    }
    function finish() {
      for (const [style,{index,...cols}] of batches) {
        const mesh = new T.Mesh(surface(cols,index),material(style));
        mesh.name=kind+'-'+style;
        if (style==='shade') {
          mesh.userData.isShadow=true;
          mesh.raycast=()=>{};
        } else {
          mesh.castShadow=style!=='light' && !['rug','wall','window','door'].includes(kind);
          mesh.receiveShadow=style!=='light';
          if(kind==='agreement'||kind==='sheet')mesh.userData.clayColor=style==='metal'?0x666666:0xd2d2d2;
          if(kind==='deskBare')mesh.userData.clayColor=0x9e9e9e;
          if(kind==='pen')mesh.userData.clayColor=style==='metal'?0x898989:0x616161;
          if(style==='frame')mesh.userData.clayColor=0x818181;
          if(style==='pane')mesh.userData.clayColor=0xf0f0f0;
          if(kind==='door'&&style==='leaf')mesh.userData.clayColor=0x9b9b9b;
        }
        result.add(mesh);
      }
      return result;
    }
    function box(x,y,z,w,h,d,c,r=0,m) { add(bevel(w,h,d,r),c,x,y,z,m); }
    function cyl(x,y,z,r,h,c,top=r,m,sides=24) {
      add(new T.CylinderGeometry(top,r,h,sides),c,x,y,z,m);
    }
    function ball(x,y,z,w,h,d,c,m,n=16) { add(new T.SphereGeometry(1,n,Math.max(6,n/2)).scale(w/2,h/2,d/2),c,x,y,z,m); }
    function rod(a,b,r,c,top=r,m,sides=10) {
      const d=V(...b).sub(V(...a)), pos=V(...a).add(V(...b)).multiplyScalar(.5);
      const g=new T.CylinderGeometry(top,r,d.length(),sides);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
      add(g,c,pos.x,pos.y,pos.z,m);
    }
    function ring(x,y,z,r,t,c,m) {add(new T.TorusGeometry(r,t,6,28).rotateX(half),c,x,y,z,m);}
    function shadow(x,z,w,d,y=.014) {
      add(new T.PlaneGeometry(w,d).rotateX(-half),0xffffff,x,y,z,'shade');
    }
    function feet(x,z,h,r=.032,slant=.034) {
      for(const a of both) for(const b of both) {
        const xx=a*(x+slant), zz=b*(z+slant);
        shadow(xx,zz,6*r,5*r);
        rod([xx,0,zz],[a*x,h,b*z],r*.72,wood,r*1.18);
        cyl(xx,.018,zz,r*.8,.036,gold,r*.8,'metal',12);
      }
    }
    function mug(x,y,z,paint=cream) {
      shadow(x,z,.195,.19,y+.001);
      cyl(x,y+.008,z,.082,.014,paint,.088);
      ring(x,y+.016,z,.083,.003,gold,'metal');
      cyl(x,y+.054,z,.032,.078,paint,.052);
      cyl(x,y+.094,z,.046,.002,0x422719);
      ring(x,y+.096,z,.048,.003,paint);
      add(new T.TorusGeometry(.025,.006,6,16),paint,x+.051,y+.057,z);
    }
    function books(x,y,z,w=.22,n=3) {
      shadow(x,z,w*1.75,w*1.25,y+.001);
      for (let i=0;i<n;i++) {
        const h=.026+.017*rnd(), c=volumes[(i+1)%volumes.length];
        group(x,y,z,0,(rnd()-.5)*.45,0,()=>{
          box(0,h/2,0,w-.01,h-.006,w*.73,0xe8d5b1);
          for (const side of [0,h-.003]) box(0,side+.0015,0,w,.003,w*.77,c);
          box(0,h/2,w*.375,w,h,.012,c,.004);
          box(-w*.25,h/2,w*.405,w*.27,.005,.002,gold);
        });
        y+=h;
        w*=.93;
      }
    }
    function pillow(x,y,z,w,h,paint,pattern,roll=0,pitch=-.24) {
      const d=w*.43;
      group(x,y,z,pitch,0,roll,()=>{
        box(0,0,0,w,h,d,paint,d*.48);
        if (pattern) {
          for(const a of both) for(const b of [.15,.205])
            box(a*b*w,0,d/2,w*(b < .18 ? .034 : .015),h*.77,.003,pattern);
          group(0,0,d/2,0,0,PI/4,()=>{
            box(0,0,.001,w*.14,w*.14,.003,pattern);
            box(0,0,.003,w*.079,w*.079,.003,paint);
          });
        }
      });
    }
    function vase(x,y,z,s,paint) {
      shadow(x,z,.29*s,.29*s,y+.001);
      cyl(x,y+.05*s,z,.055*s,.1*s,paint,.095*s);
      cyl(x,y+.138*s,z,.095*s,.076*s,paint,.042*s);
      cyl(x,y+.208*s,z,.042*s,.064*s,paint,.038*s);
      ring(x,y+.235*s,z,.04*s,.005*s,gold,'metal');
      cyl(x,y+.241*s,z,.032*s,.003*s,dark);
    }
    // 弧形叶片由中脉向两边翘起，前后都能承接光线。
    function leaf(x,y,z,angle,len,width,rise,droop,c) {
      const position=[],color=[],idx=[];
      for(let i=0;i<=6;i++){
        const f=i/6, s=.018+.982*Math.sin(PI*f)**.79;
        for(const side of [-1,0,1]) {
          const u=side*width*s*.5, v=len*f;
          const H=rise*f+droop*f*(1-f)*3.6-Math.abs(u)*.4;
          position.push(x+v*Math.cos(angle)-u*Math.sin(angle),y+H,z+v*Math.sin(angle)+u*Math.cos(angle));
          const t=(!side?1.33:.79)+f*.1;
          color.push(t,t,t);
        }
        const j=i*3;
        if (i<6) idx.push(j,j+1,j+3,j+1,j+4,j+3,j+1,j+2,j+4,j+2,j+5,j+4);
      }
      add(surface({position,color},idx),c,0,0,0,'leaves');
    }
    function greens(x,y,z,s) {
      for (let i=0;i<16;i++) {
        const a=i*2.399;
        leaf(x,y,z,a,(.07+.065*rnd())*s,.043*s,(i*.01-.032)*s,.046*s,pick([0x436439,0x608656,0x386c50]));
      }
    }
    switch (kind) {
      case 'sofa': {
        shadow(0,0,2.99,1.27); shadow(0,0,2.58,.94);
        feet(1.105,.305,.191,.041);
        box(0,.181,0,2.39,.085,.84,wood,.022);
        box(0,.229,0,2.49,.134,.914,0x984525,.045);
        box(0,.252,.448,2.35,.008,.02,0xc67a44,.004);
        box(0,.542,-.368,2.47,.643,.18,0xa44e28,.064);
        for(const side of both) {
          box(side*1.143,.457,.009,.21,.489,.906,0xb65d30,.071);
          box(side*1.143,.675,.01,.2,.071,.875,0xc36c39,.035);
          box(side*1.143,.653,.439,.156,.01,.016,0xdc8a54,.005);
        }
        for(let i=-1;i<=1;i++){
          const x=i*.69;
          box(x,.36,.078,.686,.171,.761,0xc8733c,.054);
          box(x,.398,.458,.594,.006,.007,0xe09a5c,.003);
          group(x,.658,-.245,-.149,0,0,()=>{
            box(0,0,0,.69,.564,.232,0xc36a37,.078);
            for (const a of both) {
              ball(.148*a,.028,.112,.035,.035,.012,0x95502c);
              ball(.148*a,.028,.118,.022,.022,.008,0xd38350);
            }
          });
        }
        pillow(-.798,.635,.056,.46,.457,0x204b4c,0xc39d65,.235);
        pillow(.788,.648,.01,.45,.49,0xe9cda1,0x914935,-.204);
        pillow(.55,.566,.152,.409,.284,0x496c62,0,.108);
        break;
      }
      case 'coffeeTable': {
        shadow(0,0,1.68,.927);
        feet(.515,.197,.352,.033,.046);
        box(0,.196,0,1.071,.027,.42,walnut,.009);
        for (const a of both) box(0,.314,.197*a,1.057,.087,.031,wood,.006);
        box(0,.368,0,1.315,.049,.622,wood,.023);
        box(0,.386,0,1.35,.038,.66,oak,.018);
        books(-.334,.405,.004,.311);
        mug(.289,.405,.095,teal);
        mug(.038,.405,-.107);
        break;
      }
      case 'rug': {
        box(0,.004,0,3.476,.008,2.494,0xa77e5d,.003);
        add(new T.PlaneGeometry(3.472,2.49).rotateX(-half),0xffffff,0,.0095,0,'cloth');
        for (const side of both) for(let i=0;i<92;i++)
          box(side*1.751,.003,-1.206+i*.0265,.049+rnd()*.027,.005,.019,0xd3b588);
        break;
      }
      case 'armchair': {
        shadow(0,0,1.1,1.024);
        feet(.331,.283,.36,.036,.048);
        box(0,.315,0,.791,.088,.721,wood,.028);
        box(0,.397,.042,.701,.154,.728,0x2a6662,.055);
        group(0,.643,-.285,-.225,0,0,()=>{
          box(0,0,-.064,.739,.614,.107,walnut,.049);
          box(0,0,.022,.682,.62,.185,teal,.071);
          for (const a of both) ball(a*.131,.105,.113,.035,.035,.014,0x204544);
        });
        for(const a of both){
          const x=a*.369;
          rod([x,.327,.294],[x,.635,.237],.032,walnut,.027);
          rod([x,.282,-.231],[x,.635,-.294],.034,walnut,.026);
          box(x,.63,0,.103,.062,.722,oak,.029);
          cyl(x,.59,.242,.032,.027,gold,.032,'metal');
        }
        pillow(.036,.593,-.009,.497,.267,0xe3b779,0x9f533b,.037);
        break;
      }
      case 'floorLamp': {
        shadow(0,0,.682,.682);
        cyl(0,.027,0,.206,.054,iron,.18,'metal');
        ring(0,.05,0,.169,.007,gold,'metal');
        cyl(0,.807,0,.018,1.536,gold,.014,'metal',16);
        cyl(0,.228,0,.033,.344,wood,.027);
        cyl(0,1.256,0,.038,.185,walnut,.033);
        ball(0,1.346,0,.101,.13,.101,0xffedb8,'light');
        cyl(0,1.515,0,.252,.379,0xffd996,.19,'light',48);
        for(let i=0;i<40;i++){
          const a=i*TAU/40,x=Math.cos(a),z=Math.sin(a);
          rod([.251*x,1.332,.251*z],[.19*x,1.702,.19*z],.0025,0xe1b47d,.002,'light',4);
        }
        ring(0,1.326,0,.25,.006,gold,'metal');
        ring(0,1.704,0,.19,.005,gold,'metal');
        cyl(.096,1.244,0,.0022,.221,gold,.0022,'metal',6);
        ball(.096,1.127,0,.019,.036,.019,gold,'metal');
        break;
      }
      case 'plant': {
        shadow(0,0,.722,.697);
        cyl(0,.029,0,.176,.057,0x84442f,.18);
        cyl(0,.218,0,.155,.342,0xb66545,.209);
        cyl(0,.374,0,.217,.066,0xc47a55,.22);
        cyl(0,.408,0,.193,.004,0x382820);
        for(const h of [.128,.143,.302,.354]) ring(0,h,0,.155+(h-.044)*.16,.004,0xdf9c6b);
        const shades=[0x35674f,0x537c50,0x3c794d,0x639254,0x305d43];
        for(let i=0;i<7;i++) {
          const a=i*2.4,H=.82+.115*i,x=.149*Math.cos(a),z=.149*Math.sin(a);
          rod([x*.28,.387,z*.28],[x,H,z],.011,0x496544,.005,'solid',7);
          for(let j=0;j<6;j++) {
            const f=.44+.109*j;
            const y=.387+(H-.387)*f, b=a+(j%2?1:-1)*(.55+rnd()*.647);
            const c=pick(shades), L=.17+.114*rnd();
            leaf(x*(.28+.72*f),y,z*(.28+.72*f),b,L,.102+rnd()*.057,.008+.035*j,.068,c);
          }
        }
        break;
      }
      case 'shelf': {
        shadow(0,0,1.947,.71);
        box(0,1.114,-.166,1.588,2.113,.044,0x47312b);
        box(0,.062,0,1.49,.124,.322,wood);
        for(const a of both) box(.774*a,1.137,0,.052,2.122,.369,walnut,.009);
        box(0,1.13,-.008,.036,2.126,.337,walnut,.005);
        for(let j=0;j<6;j++) {
          const y=.143+j*.407;
          box(0,y-.023,0,1.602,.046,.382,walnut,.007);
          box(0,y-.015,.189,1.575,.007,.007,oak);
          if (j===5) break;
          for (const a of both) {
            const x=.38*a;
            if (j===0) {
              box(x,y+.189,.021,.716,.361,.319,wood,.01);
              box(x,y+.189,.181,.675,.307,.012,walnut,.005);
              for(let i=0;i<20;i++) box(x-.316+i*.033,y+.189,.189,.008,.297,.007,wood);
              ball(x-.281*a,y+.287,.206,.034,.034,.042,gold,'metal');
            } else if ((j===2 && a===1) || (j===3 && a===-1)) {
              vase(x-.144*a,y,.022,1.295,a===1?cream:0x87a594);
              books(x+.147*a,y,.02,.277,4);
            } else if(j===4 && a===1) {
              vase(x+.091,y,.009,.82,0xc67f50);
              greens(x+.091,y+.183,.009,1.55);
              vase(x-.127,y,.006,.636,0xb65c3c);
            } else {
              let q=-.343;
              const stop = (j===1 && a===1) ? .107 : .322;
              while(q<stop) {
                const w=.032+rnd()*.047,h=.195+rnd()*.135,d=.169+rnd()*.086;
                const c=pick(volumes),u=x+q+w*.5;
                box(u,y+h/2,.004,w-.002,h,d,c);
                box(u,y+h*.714,d/2+.005,w*.6,h*.086,.003,0xdfca9b);
                for(const f of [.104,.161]) box(u,y+h*f,d/2+.005,w-.003,.005,.003,gold);
                q+=w;
              }
              if (stop<.2) group(x+q+.021,y+.008,.005,0,0,-.39,()=>{
                box(0,.156,0,.046,.31,.218,0x9a6447);
                box(0,.224,.11,.027,.06,.002,cream);
              });
            }
          }
        }
        break;
      }
      case 'wall':
      case 'window':
      case 'door': {
        // The inside plane is z=0. Adjacent segments share their endpoints.
        const w=options.width||({wall:1,window:3,door:1.2})[kind],h=3.55;
        const panel=(x,y,width,height)=>box(x,y,-.06,width,height,.12,0xe3d8c4);
        const mould=(x,y,width,height)=>box(x,y,.009,width,height,.042,trimColor,.003,'frame');
        const trimColor=0x6f5845;
        if(kind==='door'){
          const width=w-.144,top=2.28;
          panel(0,(top+h)/2,w,h-top);
          for(const side of both)box(side*(w/2-.036),top/2,-.05,.072,top,.174,wood,.007,'frame');
          box(0,top+.036,-.05,w,.072,.174,wood,.006,'frame');
          group(-width/2,0,.007,0,-(options.openAngle||0)*PI/180,0,()=>{
            box(width/2,top/2,-.021,width-.008,top-.014,.042,walnut,.006,'leaf');
            for(const side of both){
              box(width-.085,1.05,-.021+side*.026,.05,.128,.012,iron,.004,'metal');
              rod([width-.085,1.05,-.021],[width-.085,1.05,-.021+side*.087],.016,gold,.016,'metal');
              box(width-.14,1.05,-.021+side*.087,.142,.029,.028,gold,.011,'metal');
            }
          });
          // A shallow threshold and a strip of corridor beyond the open door.
          box(0,-.058,-.8,w,.115,1.6,0x917961);
          box(0,.002,-.06,w,.004,.14,gold,.001,'metal');
        }else{
          if(kind==='window'){
            const lower=.77,upper=2.86,mid=(lower+upper)/2;
            panel(0,lower/2,w,lower);
            panel(0,(h+upper)/2,w,h-upper);
            box(0,mid,-.079,w,upper-lower,.014,0xb6d8e7,0,'pane');
            const panes=Math.max(1,Math.round(w/.85));
            for(let i=0;i<=panes;i++)mould((i/panes-.5)*(w-.048),mid,.048,upper-lower);
            for(const level of [lower,2.41,upper])mould(0,level,w,.048);
            box(0,lower-.035,.018,w,.047,.234,oak,.005,'frame');
          }else panel(0,h/2,w,h);
          mould(0,.07,w,.14);
        }
        mould(0,h-.06,w,.12);
        break;
      }
      case 'agreement':
      case 'sheet': {
        // Local y=0 is the lower face. +Z points towards the top of the page.
        const stack=kind==='agreement';
        box(0,stack?.0016:.0005,0,.21,stack?.0032:.001,.297,cream,.0003);
        if(stack){
          // Bent spring clip folded over the upper right corner.
          box(-.079,.004,.136,.027,.0016,.028,iron,.0007,'metal');
          box(-.079,.002,.15,.027,.005,.003,iron,.0008,'metal');
          for(const x of [-.085,-.073])rod([x,.005,.14],[x,.006,.11],.001,gold,.001,'metal');
          rod([-.085,.006,.11],[-.073,.006,.11],.001,gold,.001,'metal');
        }
        break;
      }
      case 'pen': {
        // Origin at the writing point. The shaft rests in the web of a
        // right hand; its local axis is shared with the writing grip.
        const axis=V(-.42,.66,-.62).normalize();
        shadow(0,0,.017,.009,.0002);
        const p=s=>axis.clone().multiplyScalar(s).toArray();
        rod(p(0),p(.021),.00045,gold,.0043,'metal',16);
        rod(p(.021),p(.055),.0043,iron,.006,'solid',22);
        rod(p(.055),p(.058),.0065,gold,.0065,'metal',22);
        rod(p(.058),p(.129),.006,iron,.0052,'solid',22);
        rod(p(.129),p(.132),.0052,gold,.0039,'metal',22);
        break;
      }
      case 'deskBare':
      case 'desk': {
        shadow(0,0,2.012,1.034);
        box(0,.716,0,1.656,.068,.759,walnut,.014);
        box(0,.666,-.27,1.502,.106,.056,wood,.007);
        for(const a of both) box(-.728,.346,.293*a,.078,.692,.078,wood,.011);
        box(-.728,.112,0,.053,.06,.593,wood);
        box(.526,.351,0,.491,.654,.675,wood,.011);
        for(let i=0;i<3;i++) {
          const y=.16+i*.199;
          box(.526,y,.343,.473,.187,.02,walnut,.007);
          box(.526,y+.044,.363,.14,.018,.029,gold,.007,'metal');
        }
        if(kind==='deskBare')break;
        // 笔记本电脑、信纸和可调阅读灯
        group(-.09,.75,-.031,0,.084,0,()=>{
          shadow(0,0,.531,.442,.001);
          box(0,.007,0,.39,.014,.259,0x8f9090,.006,'metal');
          box(0,.015,-.033,.337,.002,.126,0x29303a);
          box(0,.015,.078,.116,.002,.062,0x697378);
          group(0,.015,-.122,-.238,0,0,()=>{
            box(0,.121,0,.39,.242,.013,iron,.006);
            box(0,.121,.007,.371,.215,.002,0x486976);
            box(-.073,.124,.009,.162,.167,.002,0xb9cdc9);
            for(let j=0;j<8;j++) box(-.08,.183-j*.018,.011,.109,.003,.002,0x598087);
          });
        });
        group(.439,.75,.083,0,-.209,0,()=>{
          box(0,.011,0,.287,.022,.31,0x9c5936,.006);
          box(.01,.028,0,.219,.011,.284,cream);
          for(let i=0;i<8;i++) box(-.012,.034,-.103+i*.018,.13,.002,.0025,0xa6a39b);
          rod([.068,.04,.088],[.11,.04,-.052],.005,iron);
        });
        cyl(-.61,.768,-.151,.106,.036,teal,.094);
        rod([-.61,.777,-.151],[-.649,1.109,-.138],.012,gold,.012,'metal');
        rod([-.649,1.109,-.138],[-.427,1.218,-.078],.011,gold,.011,'metal');
        ball(-.649,1.109,-.138,.054,.054,.054,teal);
        group(-.427,1.218,-.078,-.143,0,.335,()=>{
          cyl(0,-.052,0,.113,.119,teal,.04);
          cyl(0,-.113,0,.104,.005,0xffd796,.104,'light');
          ring(0,-.111,0,.109,.004,gold,'metal');
        });
        mug(-.579,.75,.122);
        break;
      }
      case 'chair': {
        shadow(0,0,.748,.732);
        feet(.185,.176,.397,.027);
        box(0,.388,0,.498,.059,.467,walnut,.026);
        box(0,.43,.018,.461,.063,.432,0xa75532,.028);
        for (const a of both) {
          rod([a*.184,.384,-.175],[a*.206,.89,-.25],.023,walnut,.022);
          rod([a*.201,.19,-.196],[a*.201,.19,.197],.014,walnut);
        }
        group(0,.788,-.226,-.142,0,0,()=>{
          box(0,0,0,.497,.221,.059,walnut,.027);
          box(0,.009,.021,.396,.168,.044,0xb46c45,.021);
        });
        break;
      }
      case 'bed': {
        shadow(0,0,2.318,2.671);
        feet(.748,.86,.217,.057,.018);
        box(0,.265,0,1.83,.244,2.086,wood,.056);
        box(0,.702,-1.006,1.849,1.208,.131,wood,.045);
        for (let i=-3;i<=3;i++) box(i*.248,.873,-.922,.245,.776,.119,teal,.054);
        box(0,.461,.053,1.784,.232,1.947,cream,.077);
        box(0,.592,.387,1.831,.143,1.369,0xddd0b8,.067);
        box(0,.645,-.201,1.823,.114,.302,0xefe1cd,.056);
        for(const a of both) {
          group(a*.442,.682,-.621,.206,0,0,()=>box(0,0,0,.814,.213,.568,cream,.105));
          pillow(a*.387,.802,-.487,.626,.432,0xc48b52,cream,.033*a,-.56);
          box(a*.885,.452,.4,.064,.352,1.313,0xddd0b8,.03);
        }
        box(0,.673,.674,1.855,.048,.496,0x537974,.023);
        for(const a of both) {
          box(a*.916,.499,.674,.039,.352,.496,0x537974,.017);
          for(const b of [.142,.182]) box(0,.698,.674+a*b,1.84,.004,.011,0xdcc8a7);
        }
        break;
      }
      case 'nightstand': {
        shadow(0,0,.72,.651);
        feet(.188,.152,.168,.029,.019);
        box(0,.347,0,.524,.397,.457,wood,.016);
        box(0,.553,0,.546,.036,.485,walnut,.012);
        for (const h of [.254,.44]) {
          box(0,h,.227,.496,.17,.028,walnut,.01);
          ball(0,h,.257,.039,.039,.043,gold,'metal');
        }
        vase(-.049,.571,-.033,.921,teal);
        cyl(-.049,.82,-.033,.016,.108,gold,.016,'metal');
        cyl(-.049,.945,-.033,.169,.198,0xffdd98,.101,'light');
        ring(-.049,.845,-.033,.166,.004,gold,'metal');
        break;
      }
      case 'cafeTable': {
        shadow(0,0,.953,.953);
        cyl(0,.034,0,.293,.068,iron,.23,'metal');
        cyl(0,.37,0,.062,.661,iron,.044,'metal');
        for (const y of [.094,.626]) cyl(0,y,0,.076,.048,gold,.073,'metal');
        cyl(0,.69,0,.396,.059,wood,.426,'solid',40);
        cyl(0,.733,0,.426,.027,0xb67b50,.426,'solid',40);
        ring(0,.712,0,.425,.006,gold,'metal');
        mug(.221,.747,.018); mug(-.206,.747,.074,teal);
        vase(.006,.747,-.149,.59,cream);
        greens(.006,.882,-.149,.85);
        break;
      }
      case 'counter': {
        shadow(0,0,3.59,1.17);
        box(0,.516,0,3.051,1.032,.638,wood,.018);
        for (let i=-28;i<=28;i++) box(i*.053,.552,.33,.039,.898,.039,walnut,.009);
        box(0,.094,.322,3.077,.057,.047,gold,.009,'metal');
        box(0,1.038,0,3.209,.085,.739,0xd2b08c,.027);
        box(0,.976,.343,3.12,.032,.036,gold,.009,'metal');
        // 咖啡机、把手、杯碟和小盆栽
        box(-.736,1.121,-.035,.69,.081,.493,iron,.013);
        box(-.736,1.292,-.185,.688,.347,.19,0x748287,.032,'metal');
        box(-.736,1.446,-.062,.718,.158,.457,teal,.035);
        for (const x of [-.923,-.55]) {
          cyl(x,1.344,.074,.062,.052,iron,.068,'metal');
          rod([x,1.343,.089],[x+.062,1.343,.249],.019,wood,.024);
          mug(x,1.162,.065);
          ball(x,1.456,.175,.054,.054,.047,gold,'metal');
          mug(x,1.526,-.047);
        }
        for(let i=0;i<3;i++) mug(-.068+i*.197,1.081,.109);
        vase(1.124,1.081,-.058,1.36,0xb86542);
        greens(1.124,1.384,-.058,1.74);
        break;
      }
      case 'bench': {
        shadow(0,0,2.322,.951);
        for(const a of both){
          const x=a*.694;
          for(const b of both)rod([x,0,.266*b],[x,.394,.163*b],.033,iron,.028);
          box(x,.387,0,.06,.071,.578,iron,.01);
          rod([x,.362,-.188],[x,.934,-.314],.026,iron);
          rod([x,.41,.186],[x,.658,.168],.022,iron);
          box(x,.658,-.039,.066,.051,.482,iron,.023);
        }
        for(let i=0;i<5;i++)box(0,.447,-.181+i*.112,1.905,.052,.101,oak,.009);
        group(0,.744,-.231,-.216,0,0,()=>{
          for(let j=-1;j<=1;j++) {
            box(0,j*.127,0,1.903,.114,.046,oak,.009);
            for(const a of both)ball(a*.694,j*.127,.025,.023,.023,.011,iron,'metal');
          }
        });
        break;
      }
      case 'streetLamp': {
        shadow(0,0,.796,.796);
        cyl(0,.082,0,.195,.164,iron,.141,'metal',8);
        cyl(0,.354,0,.123,.431,iron,.091,'metal',8);
        cyl(0,1.718,0,.063,2.395,iron,.043,'metal',12);
        for(const [y,r] of [[.16,.146],[.586,.109],[2.734,.082],[2.871,.152]]) {
          cyl(0,y,0,r,.06,iron,r,'metal');
          ring(0,y+.03,0,r*.96,.009,gold,'metal');
        }
        cyl(0,3.158,0,.139,.524,0xffd791,.213,'light',8);
        for(let i=0;i<8;i++) {
          const x=Math.cos(i*PI/4),z=Math.sin(i*PI/4);
          rod([.141*x,2.893,.141*z],[.216*x,3.419,.216*z],.013,iron);
        }
        cyl(0,3.424,0,.241,.057,iron,.241,'metal',8);
        cyl(0,3.551,0,.244,.211,iron,.036,'metal',8);
        ball(0,3.676,0,.103,.158,.103,iron,'metal');
        break;
      }
      case 'tree': {
        shadow(0,0,1.914,1.914);
        rod([0,0,0],[.06,1.301,.03],.163,wood,.087);
        rod([.06,1.299,.03],[-.06,2.564,-.027],.088,wood,.036);
        for(let i=0;i<14;i++){
          const a=i*2.399,r=.539*(1-i/19),x=r*Math.cos(a),z=r*Math.sin(a),y=1.988+i*.118;
          rod([0,y-.702,0],[x,y,z],.054,wood,.014);
          for(let j=0;j<4;j++){
            const u=x+Math.cos(j*half)*.171,v=z+Math.sin(j*half)*.166;
            const s=.299+rnd()*.13;
            const col=pick([0x486d43,0x487050,0x6e8846,0x7e9851,0x405f3f,0x64814d]);
            add(new T.DodecahedronGeometry(s,0).scale(1,1.12,.94).rotateY(a+j*.5),col,u,y+(.5-rnd())*.36,v);
          }
        }
        break;
      }
      case 'crate': {
        shadow(0,0,.973,.973);
        box(0,.349,0,.618,.691,.618,wood);
        for(let i=0;i<4;i++)group(0,0,0,0,i*half,0,()=>{
          for(let j=0;j<5;j++)box(-.244+j*.122,.348,.313,.116,.657,.027,0xb47a4a);
          for(const a of both){
            box(.296*a,.352,.321,.063,.701,.052,oak,.006);
            box(0,.351+.317*a,.322,.58,.067,.051,oak,.006);
          }
          group(0,.352,.334,0,0,PI/4,()=>box(0,0,0,.778,.064,.029,oak,.005));
        });
        for(let j=0;j<5;j++)box(-.244+j*.122,.692,0,.116,.021,.602,0xb47a4a);
        break;
      }
      default:
        shadow(0,0,1.442,1.442); box(0,.5,0,1,1,1,0xb2b2b2,.009);
    }
    return finish();
  }
  window.createProp = createProp;
})(THREE);
