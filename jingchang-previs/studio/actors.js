/* Original, metre-scale actors. +Z is forward. Coordinates share the floor
 * origin, including seated actors (put the seat surface at 0.45 m).
 * Geometry is batched by surface finish to keep close-ups inexpensive. */
(() => {
  'use strict';
  const T = THREE, V = T.Vector3, TAU = Math.PI * 2;
  const palettes = [
    ['#ffc298','#352225','#593437','#fff1d7','#aa3836','#70232e','#442726','#d7894c'],
    ['#f4b486','#211d24','#42343a','#243855','#17263e','#34506c','#352429','#a93d37'],
    ['#d98d66','#3a241d','#75412b','#267068','#dc9a47','#713824','#4e3026','#d65a38'],
    ['#b87554','#241b1b','#432c24','#997358','#47403e','#77513f','#322722','#29605b']
  ];
  // A held item and its hand share one socket, in local metres. The actor's
  // right is local -X. Page pitch is applied before the actor's world yaw.
  window.handSocket = (pose,kind) => {
    if(kind==='pen'&&pose==='write')return [-.113,.751,.46];
    if(kind==='agreement'){
      if(pose==='place')return [-.175,.779,.466];
      if(pose==='carry'||pose==='stride')return [-.233,.68,.292,49];
    }
    return null;
  };
  window.createActor = (variant = 0, pose = 'stand',lookDown=0) => {
    const v = Number(variant) & 3, man = !!(v & 1), writing=pose==='write';
    const sit=pose==='sit'||writing, step=pose==='stride', placing=pose==='place';
    const holding=handSocket(pose,'agreement'),pen=handSocket(pose,'pen');
    const trousers=man||(!sit&&(v===0||holding));
    const [skin,hair,streak,shirt,bottom,trim,shoe,accent] = palettes[v];
    const gold='#e9b664', pearl='#fff7e2', white='#faf6ee', ink='#211a22';
    const group = new T.Group(), mats = new Map(), colors = new Map();
    const eye = man ? (sit ? 1.30 : 1.682) : (sit ? 1.23 : 1.555);
    const waist = eye - (man ? .578 : .537), ky = man ? 1.077 : 1;
    const Y = h => waist + h * ky;
    const color = hex => {
      if (hex.isColor) return hex;
      if (!colors.has(hex)) colors.set(hex, new T.Color(hex));
      return colors.get(hex);
    };
    const mix = (a,b,t) => color(a).clone().lerp(color(b),t);
    const lip = mix(skin, man ? '#843c39' : '#a22c36', man ? .63 : .83);
    const shadow = mix(skin,'#a0362c',.47);
    let finish = 'cloth', origin = new V();
    function mesh() {
      if (!mats.has(finish)) mats.set(finish, { pos: [], clr: [], idx: [] });
      return mats.get(finish);
    }
    let torso=false,head=false;
    // Rotate all head details about the base of the skull, then lean the
    // torso about the waist. Keep the shoulder at the matching arm joint.
    function tilt(y,z,angle,pivotY,pivotZ=0){
      const sn=Math.sin(angle),cs=Math.cos(angle);
      return [pivotY+(y-pivotY)*cs-(z-pivotZ)*sn,pivotZ+(y-pivotY)*sn+(z-pivotZ)*cs];
    }
    const lean=placing?.30:writing?.16:0;
    const headPitch=(writing?.35:0)+lookDown*Math.PI/180;
    function point(x,y,z,c) {
      const b=mesh(), rgb=color(c);
      x+=origin.x;y+=origin.y;z+=origin.z;
      if(head&&headPitch)[y,z]=tilt(y,z,headPitch,eye-.085,.01);
      if(torso&&lean)[y,z]=tilt(y,z,lean,waist);
      b.pos.push(x,y,z);
      b.clr.push(rgb.r,rgb.g,rgb.b);
      return b.pos.length/3-1;
    }
    // Smooth rings with a shared seam. Front winding goes from right to up.
    function shell(rows,n,sample,c,flip=false,cap=true) {
      const b=mesh(), base=b.pos.length/3;
      const tri=(a,d,e)=>flip ? b.idx.push(a,e,d) : b.idx.push(a,d,e);
      for(let j=0;j<rows;j++) {
        for(let i=0;i<n;i++) {
          const [x,y,z,tint=c] = sample(j,i*TAU/n);
          const a=point(x,y,z,tint), k=base+j*n+(i+1)%n;
          if(j) {tri(a-n,k-n,a);tri(k-n,k,a);}
        }
      }
      if(cap) for(let i=1;i<n-1;i++) {
        const k=base+n*(rows-1);
        tri(base,base+i+1,base+i);tri(k,k+i,k+i+1);
      }
    }
    // Closed horizontal cross sections [y, half width, half depth, z, x].
    function loft(c,rings,n=16,shape=null) {
      shell(rings.length,n,(j,a)=>{
        const [y,w,d,z=0,x=0]=rings[j], u=Math.sin(a), f=Math.cos(a);
        return shape ? shape(x,y,z,w,d,u,f,a,j) : [x+w*u,y,z+d*f];
      },c);
    }
    function oval(c,x,y,z,w,h,d,n=12) {
      const count = Math.max(6,Math.round(n*.6));
      shell(count+1,n,(j,a)=>{
        const p=(j/count-.5)*(Math.PI-.005), q=Math.cos(p);
        return [x+w*q*Math.sin(a),y+h*Math.sin(p),z+d*q*Math.cos(a)];
      },c);
    }
    // Swept sections [x,y,z,radius X,radius Z], along a curved centre line.
    function tube(c,line,n=10) {
      const path=line.map(p=>new V(...p)), last=line.length-1;
      let side=new V(1,0,0);
      const bases=path.map((p,i)=>{
        const axis=new V().subVectors(path[Math.min(last,i+1)],path[Math.max(0,i-1)]).normalize();
        if(Math.abs(axis.dot(side))>.98) side.set(0,1,0);
        const front=new V().crossVectors(side,axis).normalize();
        side=new V().crossVectors(axis,front).normalize();
        return [side,front];
      });
      shell(line.length,n,(i,a)=>{
        const [s,f]=bases[i],r=line[i][3],d=line[i][4]??r;
        const p=path[i].clone().addScaledVector(s,Math.sin(a)*r).addScaledVector(f,Math.cos(a)*d);
        return [p.x,p.y,p.z];
      },c);
    }
    function patch(c,pts) {
      const b=mesh(), ids=pts.map(p=>point(...p,c));
      for(let j=2;j<ids.length;j++) b.idx.push(ids[0],ids[j-1],ids[j]);
    }
    const signs=[-1,1];
    // Feet, legs, and the two different seated silhouettes.
    for(const s of signs) {
      const ankleX=s*(sit ? (man ? .139 : .075) : (man ? .146 : .115));
      const z=sit ? (man ? .485 : .473)+s*.038 : step?-s*.225:s*.056;
      const kneeY=sit ? (man ? .493 : .464) : (man ? .503 : .466);
      const kneeZ=sit ? (man ? .453 : .402) : step?z*.57+.052:z+.035;
      const kneeX=s*(man ? .125 : .083), W= man ? .053 : .044;
      const L=man ? .136 : .121;
      finish='leather';
      loft('#2c2224',[[.001,W*.97,L*.97,z+.055,ankleX],[.014,W,L,z+.055,ankleX],[.022,W,L,z+.055,ankleX]]);
      loft(shoe,[[.018,W,L,z+.055,ankleX],[.041,W,L,z+.055,ankleX],[.059,W*.9,L*.92,z+.049,ankleX],[.078,W*.85,.078,z+.02,ankleX],[.102,W*.86,.058,z,ankleX],[man?.105:.149,W*.82,.055,z,ankleX]]);
      finish=trousers ? 'cloth' : 'skin';
      if (trousers) {
        tube(bottom,[
          [ankleX,.086,z,.062,.077],[ankleX,.116,z+.009,.067,.079],
          [ankleX,.15,z,.058,.066],[ankleX,.295,z+.004,.072,.073],
          [kneeX,kneeY-.074,kneeZ-.006,.066,.068],[kneeX,kneeY,kneeZ,.071,.079],
          ...(sit ? [[kneeX,.541,kneeZ-.069,.082,.075],[s*.105,.544,.197,.09,.086],[s*.091,.552,.032,.1,.101],[s*.084,.562,-.048,.082,.081]]
                  : [[s*.103,.685,kneeZ*.61,.078,.086],[s*.089,.829,kneeZ*.23,.085,.097],[s*.08,.937,-.012,.084,.096]])
        ],14);
      } else {
        tube(skin,[[ankleX,.123,z,.032,.037],[ankleX,.178,z,.032,.037],[s*.093,.297,sit?.438+s*.012:(z+kneeZ)/2-.015,.047,.054],[kneeX,kneeY-.065,kneeZ+(sit?.016:-.013),.048,.049],[kneeX,kneeY,kneeZ,.05,.054],[kneeX,sit?.523:.57,sit?kneeZ-.047:.024,.059,.062]],12);
      }
    }
    finish='cloth';
    if (trousers) {
      loft(bottom,[[Y(-.2),.092,.081,-.015],[Y(-.164),.16,.102,-.014],[Y(-.103),.166,.111,-.012],[Y(-.05),.147,.10,-.006],[Y(.004),.125,.088]]);
    } else if(sit) {
      tube(bottom,[[0,.305,.444,.214,.081],[0,.327,.447,.215,.083],[0,.448,.434,.212,.086],[0,.506,.401,.213,.091],[0,.535,.349,.209,.074],[0,.538,.228,.201,.081],[0,.546,.105,.188,.091],[0,.547,.028,.183,.094],[0,.56,-.01,.18,.111],[0,.602,-.009,.155,.108],[0,.695,0,.119,.089]],24);
    } else {
      loft(bottom,[[.362,.241,.183],[.378,.24,.182],[.535,.213,.154],[.795,.173,.123,-.013],[.866,.17,.116,-.013],[.935,.149,.103],[1.022,.12,.086]],48,
        (x,y,z,w,d,u,f,a)=>{
          const r=1+Math.max(0,.912-y)*(.046*Math.cos(a*12)+.026*Math.cos(7*a));
          return [x+u*w*r,y+.01*u*(1.02-y),z+d*f*r];
        });
    }
    // Jackets, blouse, neck and collar.
    torso=true;
    finish='skin';
    loft(skin,[[Y(.232),.074,.061,.015],[Y(.33),.066,.064,-.008],[Y(.362),.056,.056,-.004],[Y(.451),man?.061:.049,.057,.003],[Y(.49),.051,.049,.004]],16);
    finish='cloth';
    // Fit each fabric strip to the convex chest, including in profile.
    let chest;
    function strip(c,s,rows,offset) {
      const b=mesh();
      const samples=[rows[0]];
      for(let i=1;i<rows.length;i++){
        const steps=rows[i-1][0]>.3?4:1;
        for(let j=1;j<=steps;j++) samples.push(rows[i].map((x,k)=>x+(rows[i-1][k]-x)*(1-j/steps)));
      }
      samples.forEach(([y,x0,x1],row) => {
        const i=chest.findIndex(([h])=>h>=Y(y));
        const a=chest[i-1],q=chest[i],k=(Y(y)-a[0])/(q[0]-a[0]);
        const lerp = j => (a[j]||0)*(1-k)+(q[j]||0)*k;
        for (let j=0;j<=6;j++) {
          const x=s*(x0+(x1-x0)*j/6),z=lerp(3)+lerp(2)*Math.sqrt(1-(x/lerp(1))**2);
          const id=point(x,Y(y),z+offset,c);
          if(row&&j) {
            if(s>0)b.idx.push(id-8,id-1,id,id-8,id,id-7);
            else b.idx.push(id-8,id,id-1,id-8,id-7,id);
          }
        }
      });
    }
    if(man) {
      chest=[[Y(-.194),.197,.132,-.017],[Y(-.166),.199,.135,-.017],[Y(-.06),.182,.123,-.016],[Y(.031),.167,.119,-.008],[Y(.192),.195,.136,-.008],[Y(.278),.213,.116,-.012],[Y(.308),.21,.099,-.012],[Y(.33),.158,.085,-.01],[Y(.353),.077,.075]];
      loft(shirt,chest,32);
      strip(white,1,[[.353,-.063,.063],[.33,-.074,.074],[.308,-.08,.08],[.278,-.079,.079],[.192,-.055,.055],[.06,-.004,.004]],.002);
      strip(accent,1,[[.32,-.018,.018],[.308,-.021,.021],[.287,-.012,.012],[.278,-.012,.012],[.192,-.019,.019],[.125,-.022,.022],[.062,0,0]],.004);
      for(const s of signs) {
        strip(trim,s,[[.353,.056,.064],[.33,.067,.114],[.308,.073,.136],[.292,.074,.145],[.278,.072,.103],[.255,.064,.135],[.192,.046,.096],[.11,.02,.043],[.041,0,.001]],.006);
        strip('#e1e5e9',s,[[.353,.056,.06],[.33,.021,.073],[.315,.009,.076],[.308,.014,.073],[.278,.029,.057],[.251,.044,.045]],.009);
      }
      patch('#eed9b9',[[.105,Y(.195),.116],[.132,Y(.212),.101],[.153,Y(.195),.089]]);
      tube(trim,[[.093,Y(.193),.119,.005],[.154,Y(.193),.088,.005]],6);
      for(const y of [.025,-.046]) oval('#161a25',0,Y(y),.117,.009,.009,.006);
    } else {
      chest=[[Y(-.016),.116,.08],[Y(.024),.133,.092],[Y(.057),.139,.099],[Y(.086),.133,.098],[Y(.168),.157,.118,.004],[Y(.214),.164,.113,.002],[Y(.271),.178,.094,-.005],[Y(.302),.184,.085,-.013],[Y(.317),.153,.076,-.014],[Y(.342),.073,.062,.001]];
      loft(shirt,chest,32);
      strip(skin,1,[[.342,-.056,.056],[.317,-.042,.042],[.302,-.033,.033],[.271,-.017,.017],[.241,0,0]],.002);
      for(const s of signs) {
        strip(mix(shirt,white,.14),s,[[.342,.052,.065],[.317,.036,.092],[.302,.03,.095],[.271,.014,.084],[.245,.05,.074],[.23,.069,.07]],.005);
        tube(mix(shirt,trim,.23),[[s*.069,Y(.23),.102,.001],[s*.014,Y(.271),.095,.0012],[s*.036,Y(.317),.066,.0012],[s*.052,Y(.342),.05,.001]],6);
      }
      tube(mix(shirt,trim,.12),[[0,Y(.015),.092,.006],[0,Y(.1),.104,.006],[0,Y(.17),.122,.006],[0,Y(.222),.115,.006],[0,Y(.25),.109,.006]],8);
      finish='metal';
      for (const [y,z] of [[.205,.123],[.146,.126],[.087,.11]]) oval(gold,0,Y(y),z,.004,.004,.003,8);
      finish='leather';
      loft(trim,[[Y(-.018),.129,.096],[Y(.015),.132,.094]],24);
      finish='metal';
      oval(gold,0,Y(-.002),.098,.028,.022,.004);
      oval(trim,0,Y(-.002),.101,.018,.012,.004);
    }
    torso=false;
    // Seated forearms rest over the thighs except when gripping a prop.
    // The cuff ends at the wrist and the sleeve follows the flexed elbow.
    function rightSleeve(wrist){
      const [x,y,z]=wrist;
      const [sy,sz]=tilt(Y(.267),-.009,lean,waist);
      const sx=man?-.20:-.166;
      const elbow=writing?[-.277,.849,.118]:placing?[-.271,1.042,.088]:[-.303,1.057,-.055];
      const [ex,ey,ez]=elbow;
      const h=man?.068:.055;
      const fore=(t,r)=>[x+t*(ex-x),y+t*(ey-y),z+t*(ez-z),r*h];
      finish='cloth';
      tube(shirt,[fore(.04,.63),fore(.09,.7),fore(.32,.72),fore(.76,.86),
        fore(.98,.82),[ex,ey+.026,ez,.84*h],
        [(ex+sx)/2,(ey+sy)/2,(ez+sz)/2,.94*h],[sx,sy-.028,sz,h],
        [sx,sy,sz,.98*h],[sx+.009,sy+.033,sz,.76*h],[sx+.025,sy+.05,sz,.44*h]],18);
      tube(white,[fore(0,.57),fore(.045,.61)],16);
      finish='skin';
    }
    function finger(points){
      // Smooth the phalanges without softening the exact tip and pad radii.
      const path=new T.CatmullRomCurve3(points.map(a=>new V(...a)));
      const n=points.length-1,sections=[];
      for(let j=0;j<=n*4;j++){
        const k=Math.min(n-1,Math.floor(j/4)),t=j/4-k;
        const r=points[k][3]+(points[k+1][3]-points[k][3])*t;
        sections.push([...path.getPoint(j/(4*n)).toArray(),r]);
      }
      tube(skin,sections,16);
    }
    function holdingHand(){
      const [x,y,z,pitch=0]=holding;
      function p(u,v,w,r,d=r){
        const [dy,dz]=tilt(v,w,pitch*Math.PI/180,0);
        return [x+u,y+dy,z+dz,r,d];
      }
      rightSleeve(p(-.056,.041,-.208));
      // Hand in a pinch grip. Finger pads support the underside of the
      // paper, while the thumb rests on the top face. Keep the gap below.
      tube(skin,[p(-.056,.045,-.219,.026,.018),p(-.056,.039,-.201,.028,.018),
        p(-.054,.026,-.182,.035,.016),p(-.053,.014,-.165,.039,.015),
        p(-.052,.005,-.157,.037,.011)],20);
      for(let i=0;i<4;i++){
        const u=-.025-i*.018,tip=[-.088,-.083,-.094,-.108][i];
        const k=1-i*.052;
        finger([p(u,.010,-.168,.010*k),p(u,-.004,-.154,.0093*k),
          p(u,-.012,-.144,.0084*k),p(u+.001,-.012,(tip-.143)/2,.0083*k),
          p(u+.002,-.0077,tip-.007,.0077*k),p(u+.002,-.0069,tip-.003,.0064*k),
          p(u+.002,-.0069,tip,.0031*k)]);
      }
      finger([p(-.039,.035,-.188,.016),p(-.021,.029,-.173,.016),
        p(-.011,.023,-.156,.013),p(-.013,.02,-.14,.011),
        p(-.022,.0143,-.12,.011),p(-.025,.0128,-.109,.0097),
        p(-.026,.0135,-.105,.008),p(-.026,.0138,-.102,.004)]);
      tube(mix(skin,pearl,.36),[p(-.021,.025,-.12,.003,.0007),p(-.022,.024,-.117,.006,.001),p(-.025,.022,-.11,.006,.001)],10);
    }
    function writingHand(){
      const [x,y,z]=pen;
      const p=(u,v,w,r,d=r)=>[x+u,y+v,z+w,r,d];
      rightSleeve(p(-.098,.049,-.128));
      tube(skin,[p(-.103,.05,-.136,.028,.018),p(-.095,.049,-.123,.03,.02),
        p(-.086,.042,-.097,.036,.022),p(-.078,.038,-.075,.038,.026),
        p(-.073,.037,-.058,.036,.025),p(-.068,.032,-.043,.031,.023),
        p(-.064,.033,-.036,.026,.017)],24);
      // Three fingers curled underneath the palm.
      for(let i=0;i<3;i++){
        const u=-.051-i*.016,w=-.046-i*.013,k=1-i*.085;
        finger([p(u,.035,w-.007,.014*k),p(u-.003,.026,w+.004,.0125*k),
          p(u+.001,.014,w+.016,.0105*k),p(u+.012,.0093,w+.022,.0092*k),
          p(u+.027,.009,w+.024,.009*k),p(u+.036,.011,w+.025,.008*k),
          p(u+.039,.012,w+.025,.0057*k),p(u+.041,.013,w+.025,.002*k)]);
      }
      // Index and thumb straddle the barrel at its grip, not at the nib.
      finger([p(-.064,.047,-.051,.015),p(-.053,.053,-.035,.0134),
        p(-.042,.049,-.017,.0116),p(-.033,.04,-.009,.0105),
        p(-.026,.031,-.008,.0099),p(-.021,.024,-.008,.0092),
        p(-.019,.021,-.009,.008),p(-.017,.018,-.01,.004)]);
      finger([p(-.069,.04,-.091,.021),p(-.044,.037,-.081,.018),
        p(-.023,.035,-.065,.014),p(-.014,.03,-.049,.0117),
        p(-.006,.024,-.034,.011),p(-.002,.021,-.028,.009),
        p(0,.021,-.025,.004)]);
      tube(mix(skin,pearl,.38),[p(-.029,.034,.001,.0035,.001),p(-.027,.032,.001,.0054,.001),p(-.021,.024,.001,.0054,.001),p(-.020,.023,.001,.003,.001)],14);
    }
    for (const s of signs) {
      if(s===-1&&holding){holdingHand();continue}
      if(s===-1&&writing){writingHand();continue}
      torso=true;
      const shoulder=man?.202:.168, elbow=man?.247:.212;
      const h=man?.073:.059;
      const ex=s*elbow, ey=Y(sit?.034:0), ez=sit?.025:-.042;
      const wx=s*(sit ? (man?.154:.122) : elbow+.017);
      const wy=sit ? (man?.651:.638) : Y(-.242);
      const wz=sit ? (man?.287:.23)+s*.022 : .061+s*.027;
      const cuff = t => [wx+(ex-wx)*t,wy+(ey-wy)*t,wz+(ez-wz)*t];
      finish='cloth';
      tube(shirt,[[...cuff(.055),h*.69],[...cuff(.104),h*.78],[...cuff(.28),h*.74],[...cuff(.62),h*.91],[ex,ey,ez,h*.87],[ex,Y(.106),-.026,h*.91],[s*shoulder,Y(.231),-.008,h],[s*shoulder,Y(.27),-.009,h*.91],[s*(shoulder-.009),Y(.295),-.009,h*.77],[s*(shoulder-.017),Y(.314),-.009,h*.46],[s*(shoulder-.019),Y(.321),-.009,h*.15]],14);
      tube(man ? white : mix(shirt,trim,.1),[[...cuff(0),h*.665],[...cuff(man?.052:.147),h*.67]],12);
      finish='skin';
      const handSize=man?1.05:.94;
      const hand=(t,x,z,r,d=r)=>[wx+s*x,wy+(sit?z:-t)*handSize,wz+(sit?t:z)*handSize,r*handSize,d*handSize];
      tube(skin,[hand(-.02,0,0,.024,.028),hand(.021,0,0,.024,.03),hand(.063,-.003,-.001,.022,.039),hand(.096,-.006,-.004,.019,.033)],12);
      for(let i=0;i<4;i++){
        const k=(i-1.5)*.017, len=[.142,.159,.166,.153][i];
        tube(skin,[hand(.079,-.006,k,.010),hand(.119,-.01,k-.003,.009),hand(len-.008,-.019,k-.01,.007),hand(len,-.024,k-.01,.004)],7);
      }
      tube(skin,[hand(.032,-.01,.024,.014),hand(.063,-.018,.043,.013),hand(.093,-.028,.046,.01),hand(.102,-.033,.044,.004)],8);
    }
    // All head details use the centre of the eye line as their origin.
    head=true;
    torso=true;
    origin.set(0,eye,.017);
    const face=[
      [-.121,.014,.016,.042],[-.116,man?.047:.037,.05,.031],
      [-.102,man?.067:.055,.068,.022],[-.087,man?.079:.068,.077,.016],
      [-.069,man?.085:.077,.089,.008],[-.05,.087,.095,.004],
      [-.031,.094,.101,.001],[-.013,.095,.101,0],[0,.094,.099,0],
      [.015,.095,.103,-.001],[.039,.095,.102,-.003],
      [.062,.09,.098,-.006],[.087,.082,.086,-.009],[.109,.061,.06,-.012],
      [.119,.029,.033,-.015],[.123,.005,.008,-.015]
    ];
    loft(skin,face,40,(x,y,z,w,d,u,f)=>{
      const shade = f>0 ? Math.exp(-Math.pow((Math.abs(w*u)-.057)/.031,2)-Math.pow((y+.037)/.022,2)) : 0;
      return [x+w*u,y,z+d*(f<0?f:Math.pow(f,.68)),mix(skin,shadow,shade*(man?.19:.48))];
    });
    loft(skin,[[-.049,.008,.006,.098],[-.045,.015,.013,.104],[-.039,.014,.019,.105],[-.034,.012,.018,.105],[-.028,.011,.015,.104],[-.007,.009,.008,.101],[.012,.01,.005,.098]],14);
    for(const s of signs) {
      oval(shadow,s*.008,-.045,.114,.0027,.0012,.002);
      oval(skin,s*.093,-.024,-.002,.016,.028,.018);
      oval(shadow,s*.103,-.022,.008,.005,.018,.009);
      if(!man){
        finish='metal';
        oval(gold,s*.1,-.044,.008,.008,.008,.008);
        oval(pearl,s*.1,-.056,.009,.005,.009,.005);
        finish='skin';
      }
      // Almond eyelids, irises, reflected catchlights, and expression.
      const upper=[], lower=[], brow=[];
      const ex=man?.037:.038, eh=man?.008:.011;
      const depth=(x)=>.1005*Math.pow(1-x*x/.00884,.34);
      const b=mesh();
      for(let i=0;i<=12;i++){
        const t=(i-6)/6, k=1-t*t, x=ex+t*.022, z=depth(x), cy=t*.002;
        const y1=cy+eh*k, y2=cy-.72*eh*k;
        upper.push([s*x,y1,z+.001,.00065+k*(man?.001:.0017)]);
        lower.push([s*x,y2,z+.001,.00035+k*.00041]);
        brow.push([s*x,.023+.005*k+t*.002+(man?-.005:0),z+.004,.0007+(1-t*.4)*Math.sqrt(k)*(man?.0039:.0025)]);
        const a=point(s*x,y2,z,white);
        point(s*x,y1,z,white);
        if(i>0) b.idx.push(a-2,a,a+1,a-2,a+1,a-1);
      }
      tube(hair,brow,7);tube(ink,upper,7);tube(mix(shadow,hair,.25),lower,6);
      const iris=man?.0068:.0089;
      finish='iris';
      const eyeShift=headPitch>.1?-.0018:0;
      oval(hair,s*ex,.0007+eyeShift,depth(ex)+.0009,iris,iris*.75,.0039,14);
      oval('#190f10',s*ex,.001+eyeShift,depth(ex)+.004,iris*.59,iris*.65,.0016);
      finish='skin';
      oval('#fffef1',s*ex-.0025,.0033+eyeShift,depth(ex)+.0058,.0018,.0018,.001,8);
      if(!man) tube(hair,[[s*.053,.007,.092,.0017],[s*.059,.003,.086,.0016],[s*.064,.006,.082,.0002]],6);
    }
    tube(lip,[[-.024,-.067,.094,.0006],[-.009,-.063,.099,.0034],[0,-.064,.1,.003],[.009,-.063,.099,.0034],[.024,-.067,.094,.0006]]);
    tube(mix(lip,skin,.24),[[-.021,-.067,.094,.0008],[0,-.071,.099,.0047],[.021,-.067,.094,.0008]]);
    tube(mix(lip,hair,.62),[[-.023,-.066,.095,.0004],[0,-.067,.103,.0008],[.023,-.066,.095,.0004]],6);
    // A continuous scalp under the sculpted locks keeps both profiles clean.
    finish='hair';
    shell(17,40,(j,a)=>{
      const f=Math.cos(a),u=Math.sin(a), t=j/16;
      const edge=-.084+.083*(1+f)-.024*Math.pow(u,2)+.009*Math.sin(a*3);
      const lat=Math.asin((edge-.012)/.123)*(1-t)+1.568*t;
      const r=Math.cos(lat);
      return [.108*u*r,.012+.123*Math.sin(lat),-.009+.125*f*r,mix(hair,streak,.09+.075*Math.sin(12*a))];
    },hair);
    for(const s of signs) {
      tube(hair,[[s*.092,-.032,.026,.003],[s*.094,-.001,.032,.009,.017],[s*.09,.028,.034,.014,.026],[s*.075,.066,.033,.022,.039],[s*.047,.088,.038,.023,.037]],12);
    }
    if (v===0) {
      // Loose chignon, gold barrette and face-framing strands.
      oval(hair,.002,-.061,-.107,.056,.044,.043,22);
      for(let i=0;i<6;i++) {
        const y=(i-3)*.009;
        tube(mix(hair,streak,.07+.039*i),[[-.04,y-.059,-.122,.003],[-.031,y-.048,-.132,.013],[.01,y-.05,-.139,.016],[.039,y-.063,-.128,.012],[.046,y-.074,-.114,.001]]);
      }
      finish='metal';
      tube(gold,[[-.063,-.07,-.123,.003],[.061,-.029,-.149,.004]],8);
      oval(gold,.061,-.029,-.149,.008,.008,.008);
      finish='hair';
    } else if(v===2) {
      loft(hair,[[-.207,.056,.041,-.074],[-.19,.108,.065,-.079],[-.152,.126,.077,-.079],[-.057,.112,.087,-.068],[.006,.103,.081,-.061],[.071,.08,.066,-.047],[.096,.057,.051,-.038]],24);
      for(const s of signs) tube(hair,[[s*.095,-.18,-.012,.003],[s*.116,-.149,.001,.019,.04],[s*.111,-.083,.006,.019,.047],[s*.097,.002,.006,.017,.047],[s*.073,.07,.018,.013,.033]],14);
    }
    for(let i=0;i<4;i++){
      const d=i*.011;
      const lock=[[-.047,.082+d*.23,.072-d,.011],[-.025,.095+d*.55,.081-d,.019],[.022,.086+d,.086-d,.023],[.069,.06+d,.068-d,.02],[.09,.04+d*.7,.038-d,.016],[.095,.015+d*.48,.01-d,.004]];
      if (man) for(const p of lock){p[1]+=.009;p[0]*=-1;}
      tube(mix(hair,streak,.12+i*.07),lock,12);
    }
    for(const s of signs) {
      if (!man) tube(hair,[[s*.055,.071,.065,.013],[s*.081,.045,.065,.016],[s*.095,.014,.058,.01],[s*.096,-.025,.043,.006],[s*.091,-.065,.056,.001]],10);
      if(v===3) {
        finish='metal';
        const rim=[];
        for(let i=0;i<25;i++) {
          const a=TAU*i/24;
          rim.push([s*(.042+.032*Math.cos(a)),-.004+.025*Math.sin(a),.112-.01*Math.cos(a),.002]);
        }
        tube(ink,rim,6);
        tube(ink,[[s*.074,.003,.103,.002],[s*.1,.003,.073,.002],[s*.1,-.003,0,.003]],6);
      }
    }
    if(v===3) tube(ink,[[-.012,.001,.122,.002],[0,.004,.122,.002],[.012,.001,.122,.002]],6);
    const rough={skin:.74,leather:.48,hair:.57,cloth:.86,metal:.31,iris:.44};
    for(const [id,b] of mats) {
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(b.clr,3));
      geo.setIndex(b.idx);
      geo.computeVertexNormals();
      const mat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:rough[id],metalness:id==='metal'?.3:0});
      const part=new T.Mesh(geo,mat);
      part.name=id;
      part.castShadow=part.receiveShadow=true;
      group.add(part);
    }
    group.userData.eyeHeight=eye;
    group.userData.height=new T.Box3().setFromObject(group,true).max.y;
    return group;
  };
})();
