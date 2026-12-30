const T=THREE,R=new T.WebGLRenderer({antialias:true});let pr=Math.min(devicePixelRatio,1.5);R.setPixelRatio(pr);R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.78;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;document.body.appendChild(R.domElement);
const S=new T.Scene();const col=c=>new T.Color(c).convertSRGBToLinear();S.fog=new T.FogExp2(col(0xe8d9c0),.012);
const sunDir=new T.Vector3(6,14,9).normalize();
const sky=new T.Mesh(new T.SphereGeometry(90,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{s:{value:sunDir}},
vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform vec3 s;varying vec3 v;void main(){vec3 n=normalize(v);vec3 c=mix(vec3(.82,.69,.5),vec3(.18,.38,.72),pow(max(n.y,0.),.5));float d=max(dot(n,s),0.);c+=vec3(1.,.85,.55)*(pow(d,600.)*6.+pow(d,12.)*.35);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));S.add(sky);
// environment map untuk pantulan
{const e=new T.Scene();e.add(sky.clone());const pm=new T.PMREMGenerator(R);for(let i=0;i<6;i++){const m=new T.Mesh(new T.PlaneGeometry(14,5),new T.MeshBasicMaterial({color:new T.Color(1.15,.95,.72),side:T.DoubleSide}));const a=i*1.047;m.position.set(Math.sin(a)*30,9,Math.cos(a)*30);m.lookAt(0,0,0);e.add(m)}S.environment=pm.fromScene(e,.03).texture;pm.dispose()}
const C=new T.PerspectiveCamera(60,1,.1,200);
function size(){R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}addEventListener('resize',size);size();
S.add(new T.HemisphereLight(col(0xdce9ff),col(0x76604b),.62));S.add(new T.AmbientLight(col(0xffffff),.12));const sun=new T.DirectionalLight(col(0xffe6bd),1.15);sun.castShadow=true;
const ss=innerWidth>900?2048:1024;sun.shadow.mapSize.set(ss,ss);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:45});sun.shadow.bias=-.00035;sun.shadow.normalBias=.025;S.add(sun,sun.target);
// tekstur PBR prosedural
function noise(kind,base,v){return canvasTex(256,256,g=>{g.fillStyle=base;g.fillRect(0,0,256,256);
for(let i=0;i<5000;i++){const r=i<60?8+Math.random()*24:1+Math.random()*2;g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*(i<60?v/3:v)})`;g.beginPath();g.arc(Math.random()*256,Math.random()*256,r,0,7);g.fill()}
if(kind=='wood')for(let y=0;y<256;y+=3){g.strokeStyle=`rgba(60,30,10,${Math.random()*.35})`;g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(80,y+Math.random()*8-4,170,y+Math.random()*8-4,256,y);g.stroke()}})}
const grain={};
function surf(k,v){if(!grain[k]){const h=noise(k,'#c8c8c8',v),r=noise(k,'#e0e0e0',v);h.encoding=r.encoding=T.LinearEncoding;for(const t of [h,r])t.wrapS=t.wrapT=T.RepeatWrapping;grain[k]={h,r}}return grain[k]}
const mats={};
function mat(c){if(mats[c])return mats[c];
const wood=c==0x8a5a36||c==0xd8c49a||c==0x7a5a3a||c==0x5b3a22,metal=c==0xc2a25a||c==0xb9bec4||c==0x555a60||c==0x777f86,stone=c==0xefe7d6||c==0xf9f4e8||c==0xe6dcc6||c==0xf7f2e6,leaf=c==0x5f9a5a||c==0xa7b59a,fabric=[0xaad5f5,0x8cbce0,0xd5ecfc,0x93c2e8,0xc8e6fb,0xb8a77f,0x9c8a63,0xc6b690].includes(c);
const o={color:col(c),roughness:metal?.28:wood?.55:stone?.8:.7,metalness:metal?.85:0,envMapIntensity:.28};
if(wood||stone||leaf||fabric){const t=surf(wood?'wood':leaf?'leaf':fabric?'fabric':'stone',leaf?.3:fabric?.045:.14);o.map=albedo(wood?'wood':leaf?'leaf':fabric?'fabric':'stone');o.roughnessMap=t.r;o.bumpMap=t.h;o.bumpScale=wood?.02:fabric?.004:.012;o.roughness=wood?.7:fabric?.88:.95}
const m=new T.MeshStandardMaterial(o);m.userData.tile=wood||stone||leaf;return mats[c]=m}
const alb={};function albedo(k){if(!alb[k]){const t=noise(k,'#f2f2f2',k=='leaf'?.3:.07);t.wrapS=t.wrapT=T.RepeatWrapping;alb[k]=t}return alb[k]}
function box(w,h,d,c,x,y,z,p=S){const mt=c.isMaterial||Array.isArray(c)?c:mat(c),geo=new T.BoxGeometry(w,h,d);
if(mt.userData&&mt.userData.tile){const u=geo.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const k=f[i>>2];u.setXY(i,u.getX(i)*k[0]/3,u.getY(i)*k[1]/3)}}
const m=new T.Mesh(geo,mt);m.position.set(x,y,z);m.castShadow=h<3.5&&w<7&&!mt.transparent;m.receiveShadow=true;p.add(m);return m}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.anisotropy=4;t.encoding=T.sRGBEncoding;return t}
// lantai marmer
const marble=canvasTex(512,512,g=>{for(let i=0;i<4;i++){const x=i%2*256,y=(i>>1)*256;g.fillStyle=(i==1||i==2)?'#ebe3d2':'#f4eee1';g.fillRect(x,y,256,256);
g.save();g.beginPath();g.rect(x,y,256,256);g.clip();for(let v=0;v<7;v++){let a=x+Math.random()*256,b=y;g.beginPath();g.moveTo(a,b);while(b<y+256){a+=Math.random()*60-22;b+=20+Math.random()*30;g.lineTo(a,b)}g.strokeStyle=v%3?'rgba(160,145,120,.22)':'rgba(176,142,80,.35)';g.lineWidth=v%3?1:2.5;g.stroke()}g.restore();
g.strokeStyle='#c8b98f';g.lineWidth=2;g.strokeRect(x,y,256,256)}});
marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.repeat.set(6,10);

const paint=0xefe7d6,trim=0xf9f4e8,gold=0xc2a25a,walls=[];
const flat=c=>new T.MeshBasicMaterial({color:c});
function floorAt(x,z,w,d){const fx=surf('stone',.14),rm=fx.r.clone(),bm=fx.h.clone();for(const q of [rm,bm]){q.needsUpdate=true;q.repeat.set(w/3,d/3)}const t=marble.clone();t.needsUpdate=true;t.repeat.set(w/4,d/4);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:t,roughness:.3,roughnessMap:rm,bumpMap:bm,bumpScale:.004,envMapIntensity:.8}));m.rotation.x=-Math.PI/2;m.position.set(x,0,z);m.receiveShadow=true;S.add(m)}
[[0,0,24,40],[-17,0,10,6],[17,13,10,6]].forEach(a=>floorAt(...a));
function text(p,str,w,h,x,y,z,col='#9a7a30',bg){const t=canvasTex(1024,Math.round(1024*h/w),g=>{const H=g.canvas.height;if(bg){g.fillStyle=bg;g.fillRect(0,0,1024,H)}g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';let f=H*.7;do{g.font=`bold ${f}px Georgia,serif`;f-=4}while(g.measureText(str).width>980);g.fillText(str,512,H/2)});
const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));m.position.set(x,y,z);p.add(m)}
// dinding: hilang otomatis saat kamera ada di baliknya
function wall(len,x,z,r,y0=0,solid=true){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=r;S.add(g);walls.push(g);
if(solid){box(len,9-y0,.3,paint,0,(9+y0)/2,-.15,g);box(len,.3,.2,trim,0,8.2,.05,g);box(len,.1,.1,gold,0,y0+.3,.05,g)}
if(solid&&!y0)for(const s of [-1,1])box(.4,8,.25,trim,s*(len/2-.2),4,.08,g);if(len>=10)for(const p of [-len/4,len/4]){box(.2,.55,.18,new T.MeshBasicMaterial({color:0xfff1c4,toneMapped:false}),p,5.6,.12,g);const q=new T.Sprite(glowM);q.position.set(p,5.6,.35);q.scale.set(1.6,1.9,1);g.add(q)}return g}
const H=Math.PI/2;
const dot=canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,225,160,.45)');r.addColorStop(1,'rgba(255,210,140,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const glowM=new T.SpriteMaterial({map:dot,blending:T.AdditiveBlending,depthWrite:false,opacity:.7,toneMapped:false});
const N=260,dp=new Float32Array(N*3);for(let i=0;i<N*3;i+=3){dp[i]=Math.random()*24-12;dp[i+1]=Math.random()*7;dp[i+2]=Math.random()*40-20}
const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
S.add(new T.Points(dg,new T.PointsMaterial({map:dot,size:.09,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending})));
const top_=wall(24,0,-20,0,4.9);wall(9.3,-7.35,-20,0);wall(9.3,7.35,-20,0);for(const a of [[8,0,-28,0],[8,-4,-24,H],[8,4,-24,-H]])wall(...a).scale.y=.64;const doors=[];top_.children[0].scale.y=.22;top_.children[0].position.y=5.35;top_.children[1].visible=false;
function door(g,z,x,dz){const p=[-1,1].map(s=>{const q=new T.Group();g.add(q);q.position.z=z;box(2.6,4.8,.08,glass,0,2.4,0,q);box(.08,1.1,.16,0xc2a25a,-s*1.05,2.3,0,q);box(2.6,.14,.12,0xc2a25a,0,4.8,0,q);box(2.6,.14,.12,0xc2a25a,0,.08,0,q);q.position.x=s*1.3;q.userData.s=s;return q});doors.push({p,x,z:dz,o:0})}
const lampM=new T.MeshBasicMaterial({color:0xfff1c4,toneMapped:false});
for(const g of walls.slice()){const w=g===top_?[-9,9]:[];for(const p of w){box(.22,.6,.2,lampM,p,4.6,.15,g);const q=new T.Sprite(glowM);q.position.set(p,4.6,.4);q.scale.set(2,2.3,1);g.add(q)}}
wall(17,-12,-11.5,H);wall(17,-12,11.5,H);wall(30,12,-5,-H);wall(4,12,18,-H);
text(wall(6,-12,0,H,5.6),'LIFT',3,1,0,6.8,.1);
text(wall(6,12,13,-H,5.6),'Titan Theater',5.4,1.2,0,6.8,.1);
// lorong lift: 2 kiri, 2 kanan
const lifts=[];
function lift(g,p,x,z){box(2.5,4.3,.08,0xc2a25a,p,2.15,.04,g);box(2.1,4,.01,0x2a241a,p,2,.085,g);const h=[-1,1].map(s=>box(1.05,4,.06,0xb9bec4,p+s*.53,2,.13,g));box(.8,.35,.08,0x222222,p,4.75,.06,g);text(g,'▲▼',.6,.3,p,4.75,.12,'#ffb52e');lifts.push({h,p,x,z,o:0})}
for(const [z,r] of [[-3,0],[3,Math.PI]]){const g=wall(10,-17,z,r);for(const p of [-2.4,2.4])lift(g,p,-17+(r?-p:p),z)}
wall(6,-22,0,H);
wall(10,17,10,0);wall(10,17,16,Math.PI);
text(wall(6,22,13,-H,5.6),'Titan Theater',4.6,.9,0,6.4,.1);
// pintu kaca Adrian
const glass=new T.MeshStandardMaterial({color:col(0xbfe4ef),transparent:true,opacity:.18,roughness:.03,metalness:.2,envMapIntensity:2,depthWrite:false});
glass.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=min(1.,gl_FragColor.a+pow(1.-abs(dot(normalize(vViewPosition),normal)),3.)*.6);')};
door(top_,.05,0,-20);for(const x of [-2.7,2.7])box(.14,4.9,.2,0xc2a25a,x,2.45,.05,top_);text(top_,'Adrian',2.4,.7,0,5.35,.12,'#1d2b33','#ffffffee');
box(15,2.4,.2,0xefe7d6,0,10.2,-.05,top_);text(top_,'Titan Center',14,2.2,0,10.2,.12);
// sisi bawah: full kaca + pintu kaca
const bot=wall(24,0,20,Math.PI,0,false);walls.splice(walls.indexOf(bot),1);
for(const x of [-7.5,7.5])box(9,9,.06,glass,x,4.5,0,bot);box(6,4,.06,glass,0,7,0,bot);
for(let x=-12;x<=12;x+=3)if(x)box(.12,9,.14,0xc2a25a,x,4.5,0,bot);for(const y of [5,8.9])box(24,.14,.16,0xc2a25a,0,y,0,bot);door(bot,0,0,20);
box(32,.1,9,0xe6dcc6,0,-.06,24.6);
box(44,.1,7.2,0x34373b,0,-.07,32.6);
box(14,.2,16.4,0x3a3c40,0,-1.86,44).rotation.x=Math.atan(3.5/16);
for(let z=38;z<52;z+=4){const m=box(.2,.03,1.8,0xf4e6bd,0,-3.5*(z-36)/16+.02,z);m.rotation.x=Math.atan(3.5/16)}
box(60,.2,34,0x34373b,0,-3.62,69);for(let x=-27;x<=27;x+=6)box(3,.03,.2,0xf4e6bd,x,-3.5,68);
for(const x of [-8,8]){box(1.1,6,1.1,0xefe7d6,x,-.5,52);box(1.4,.3,1.4,0xc2a25a,x,2.6,52)}box(17,1,.7,0x2a241a,0,3.2,52);
for(const r of [0,Math.PI]){const g=new T.Group();g.position.set(0,3.2,52);g.rotation.y=r;S.add(g);text(g,'TITAN GATE',7,.8,0,0,.37,'#ffe3a1')}
function tree(x,y,z){const t=new T.Mesh(new T.CylinderGeometry(.18,.28,2.2,8),mat(0x7a5a3a));t.position.set(x,y+1.1,z);t.castShadow=true;S.add(t);
for(const [dx,dy,r] of [[0,3,1.3],[-.7,2.5,.9],[.7,2.6,.95]]){const m=new T.Mesh(new T.IcosahedronGeometry(r,1),mat(0x5f9a5a));m.position.set(x+dx,y+dy,z);m.castShadow=true;S.add(m)}}
for(const [x,z,h,c] of [[-31,62,9,0xd9c3a0],[-31,76,12,0x9fb3c2],[31,62,11,0xc9a08a],[31,76,8,0xd9c3a0],[-14,90,10,0xc9a08a],[0,90,14,0x9fb3c2],[14,90,9,0xd9c3a0]]){box(9,h,9,c,x,h/2-3.5,z);for(let y=-1;y<h-5;y+=2.4)box(9.1,1,9.1,0x2f4556,x,y,z)}
for(const x of [-18,-9,9,18]){tree(x,-3.5,58);box(.15,4,.15,0x555a60,x,-1.5,78);box(.5,.3,.5,new T.MeshBasicMaterial({color:0xfff1c4}),x,.6,78)}
box(14,.35,7,0xf9f4e8,0,6,24);box(14,.12,.1,0xc2a25a,0,5.8,27.5);for(const x of [-6.5,6.5])box(.5,6,.5,0xc2a25a,x,3,27);
text(S,'DROP OFF',5,.8,0,.02,27.8,'#5a4515');S.children[S.children.length-1].rotation.x=-Math.PI/2;
function car(x,z,c,y=0){const g=new T.Group();g.position.set(x,y,z);S.add(g);const paint=new T.MeshStandardMaterial({color:col(c),roughness:.2,metalness:.6});
function side(pts,depth,m){const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));const geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:2});const o=new T.Mesh(geo,m);o.position.z=-depth/2;o.castShadow=true;g.add(o)}
side([[-2.2,.5],[2.2,.5],[2.25,.95],[1.2,1.2],[-2.1,1.2]],1.8,paint);side([[-1.6,1.2],[1.1,1.2],[.45,1.9],[-1.1,1.9]],1.6,paint);side([[-1.35,1.3],[.85,1.3],[.4,1.76],[-1,1.76]],1.82,mat(0x222a33));
const wg=new T.CylinderGeometry(.45,.45,.3,20),hg=new T.CylinderGeometry(.22,.22,.32,12);for(const a of [-1.4,1.4])for(const b of [-1,1])for(const [geo,cl] of [[wg,0x111114],[hg,0xb9bec4]]){const w=new T.Mesh(geo,mat(cl));w.rotation.x=Math.PI/2;w.position.set(a,.45,b);g.add(w)}
for(const b of [-.6,.6]){box(.06,.16,.35,new T.MeshBasicMaterial({color:0xfff1c4}),2.32,.85,b,g);box(.06,.16,.35,new T.MeshBasicMaterial({color:0xd6262c}),-2.3,1,b,g)}}
car(-14,72,0x1d3a66,-3.5);car(14,64,0xe0b23a,-3.5);
car(-5,30.6,0xf2f2f0);car(5,30.6,0x8d1c22);car(13,34,0x1d3a66);
for(const x of [-17,-10,10,17])tree(x,0,37);
// lantai 11
const carpet=new T.Mesh(new T.PlaneGeometry(24,28),new T.MeshStandardMaterial({color:col(0x6d7078),roughness:1,bumpMap:surf('stone',.14).h,bumpScale:.02}));carpet.rotation.x=-Math.PI/2;carpet.position.set(100,0,-8);carpet.receiveShadow=true;S.add(carpet);
floorAt(100,12,6,12);
lift(wall(6,100,18,Math.PI),0,100,18);wall(12,97,12,H);wall(12,103,12,-H);
wall(9,92.5,6,Math.PI);wall(9,107.5,6,Math.PI);text(wall(6,100,6,Math.PI,5.6),'Lantai 11 - Ruang Kerja',5.6,.8,0,6.6,.1);
wall(24,100,-22,0);wall(28,88,-8,H);wall(28,112,-8,-H);
const desks=[];for(const x of [90.8,94.4,97,103,105.6,109.2])for(let z=2;z>-20;z-=3.2)desks.push([x,z]);for(const x of [-6,-2.6,2.6,6])for(let z=-23.5;z>-31;z-=3.2)desks.push([x,z,6]);
function many(w,h,d,c,dx,y,dz){const m=new T.InstancedMesh(new T.BoxGeometry(w,h,d),mat(c),desks.length),o=new T.Object3D();desks.forEach(([x,z],i)=>{o.position.set(x+dx,y+(desks[i][2]||0),z+dz);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m)}
many(2.3,.1,1.1,0xd8c49a,0,1.05,0);for(const x of [-1.05,1.05])many(.08,1,.9,0x555a60,x,.5,0);
many(1,.62,.07,0x18181c,0,1.6,-.25);many(.9,.52,.01,0x3f8fd0,0,1.6,-.21);many(.1,.25,.1,0x18181c,0,1.2,-.27);many(.8,.04,.3,0x222228,0,1.12,.2);
many(.75,.12,.7,0x2c3e66,0,.62,.95);many(.75,.8,.1,0x2c3e66,0,1.08,1.3);many(.12,.55,.12,0x222228,0,.3,.95);many(.7,.08,.7,0x222228,0,.05,.95);
// resepsionis (kanan)
box(1.4,1.3,6,0xd8c49a,9.5,.65,-8);box(1.8,.14,6.4,0xf7f2e6,9.5,1.37,-8);box(.05,.1,6,gold,8.77,.9,-8);box(.1,.6,.9,0x222228,9.6,1.75,-9);
const rs=new T.Group();rs.position.set(8.76,.65,-8);rs.rotation.y=-H;S.add(rs);text(rs,'Resepsionis',4,.6,0,0,.02,'#5a4515');
// Rakuni (pojok kiri bawah)
const rk=new T.Group();rk.position.set(-10.3,0,16.5);S.add(rk);
box(1.4,1.2,4,0x8a5a36,0,.6,0,rk);box(1.7,.12,4.3,0xf2e3c0,0,1.26,0,rk);
for(const z of [-2,2])box(.12,3.2,.12,0x5b3a22,.6,1.6,z,rk);
for(let i=0;i<8;i++)box(1.9,.2,.55,i%2?0xfff3dd:0xd6452c,0,3.25,-1.93+i*.55,rk);
for(let i=0;i<5;i++){box(.6,.08,.6,0xffffff,0,1.36,-1.5+i*.75,rk);box(.35,.28,.35,[0xe39a3a,0xc0572f,0xf0c95a][i%3],0,1.52,-1.5+i*.75,rk)}
const rt=new T.Group();rt.position.set(.97,3.9,0);rt.rotation.y=H;rk.add(rt);text(rt,'RAKUNI',3.6,1,0,0,0,'#fff','#b3261e');
// tangga, balkon, ruang kerja atas
for(let i=0;i<18;i++){const h=(i+1)/3,z=12.75-i*.5;box(2.2,.34,.5,0xe6dcc6,-10.8,h-.17,z);box(2.2,.05,.1,0xc2a25a,-10.8,h,z+.22);if(i%3==0)box(.08,1.1,.08,0xc2a25a,-9.75,h+.55,z)}
box(.1,.1,10.8,0xc2a25a,-9.75,4.25,8.5).rotation.x=Math.atan(2/3);
box(2.2,.2,24,0xe6dcc6,-10.8,5.9,-8);box(12.4,.2,2.4,0xe6dcc6,-3.5,5.9,-18.8);
box(.1,.1,21.6,0xc2a25a,-9.7,7.1,-6.8);box(12.4,.1,.1,0xc2a25a,-3.5,7.1,-17.6);for(let z=-17;z<=4;z+=3)box(.08,1.1,.08,0xc2a25a,-9.7,6.55,z);for(let x=-9;x<=2;x+=2.2)box(.08,1.1,.08,0xc2a25a,x,6.55,-17.6);
box(18,.2,14,0x6d7078,0,5.9,-27);for(const a of [[18,0,-34,0],[14,-9,-27,H],[14,9,-27,-H]]){const g=wall(...a);g.position.y=6;g.scale.y=.6}
text(S,'Ruang Kerja Lantai 2',6,.8,0,10,-33.7);
// theater
const carpetT=box(26,.1,28,0x4a1218,35,-.06,14);
function redWall(...a){const g=wall(...a);g.children[0].material=mat(0x5a1a20);return g}
redWall(10,22,5,H);redWall(12,22,22,H);redWall(28,48,14,-H);redWall(26,35,0,0);redWall(26,35,28,Math.PI);
box(6,1,27,0x3b2417,45,.5,14);box(2,.5,4,0x3b2417,41,.25,14);box(.2,6,16,new T.MeshBasicMaterial({color:0xf4f1e8}),47.6,4.4,14);
for(const z of [3.5,24.5])for(let k=0;k<5;k++){const m=new T.Mesh(new T.CylinderGeometry(.5,.6,7,10),mat(0xa51c26));m.position.set(46.5,4.5,z+(k-2)*.85);S.add(m)}
box(.9,1.1,23,0xa51c26,46.6,8.2,14);
const seats=[];for(let x=26;x<=38;x+=2)for(let z=2.8;z<26;z+=1.3)if(z<11||z>15)seats.push([x,z]);
for(const [w,h,d,dx,y,c] of [[.7,.2,1,0,.6,0xb3202c],[.25,1,1,-.4,1.1,0xb3202c],[.7,.12,.12,0,.85,0x2a1a12],[.3,.5,.3,0,.25,0x222228]]){const m=new T.InstancedMesh(new T.BoxGeometry(w,h,d),mat(c),seats.length),o=new T.Object3D();seats.forEach(([x,z],i)=>{o.position.set(x+dx,y,z+(w==.7&&h==.12?.55:0));o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;m.receiveShadow=true;S.add(m)}
// karakter
const P=new T.Group();S.add(P);const B=new T.Group();P.add(B);const Hd=new T.Group();Hd.position.y=2.05;const fore=[];
const shirt=0xaad5f5,dark=0x1e1e26,skin=0xb78264,hair=0x17161a,red=0xd6262c;
const legs=[],arms=[],pantBases=[],swimShins=[],armSleeves=[],foreSleeves=[],armCuffs=[];
for(const s of [-1,1]){const l=new T.Group();l.position.set(s*.23,1.05,0);P.add(l);pantBases.push(box(.42,.92,.46,dark,0,-.46,0,l));const shin=box(.34,.48,.38,skin,0,-.69,0,l);shin.visible=false;swimShins.push(shin);box(.46,.2,.62,0x08080a,0,-.95,.07,l);legs.push(l);
const a=new T.Group();a.position.set(s*.65,1.98,0);P.add(a);armSleeves.push(box(.34,.42,.4,shirt,0,-.14,0,a));const e=new T.Group();e.position.y=-.34;a.add(e);foreSleeves.push(box(.33,.4,.39,shirt,0,-.19,0,e));armCuffs.push(box(.36,.1,.42,0x8cbce0,0,-.35,0,e));const hand=new T.Mesh(new T.BoxGeometry(.32,.26,.38),mat(skin));hand.position.set(0,-.51,.16);hand.castShadow=true;e.add(hand);arms.push(a);fore.push(e)}
const shirtParts=[];shirtParts.push(box(.94,1,.52,shirt,0,1.55,0,P),box(.95,.1,.53,0x111114,0,1.09,0,P));
for(const y of [1.3,1.5])shirtParts.push(box(.05,.05,.02,0xffffff,0,y,.27,P));
shirtParts.push(box(.26,.26,.02,0x93c2e8,.27,1.66,.265,P),box(.28,.06,.03,0xc8e6fb,.27,1.8,.27,P));
for(const s of [-1,1]){shirtParts.push(box(.07,.55,.02,red,s*.11,1.82,.285,P));shirtParts[shirtParts.length-1].rotation.z=s*.38;shirtParts.push(box(.24,.11,.05,0xd5ecfc,s*.17,2.04,.27,P));shirtParts[shirtParts.length-1].rotation.z=s*.35;shirtParts.push(box(.07,.07,.54,red,s*.22,2.08,0,P))}
shirtParts.push(box(.22,.28,.03,0xffffff,0,1.45,.3,P),box(.14,.1,.01,0x9aa6b8,0,1.48,.32,P));
const face=new T.TextureLoader().load(FACE);
face.encoding=T.sRGBEncoding;const sk=mat(skin);box(.86,1,.8,[sk,sk,sk,sk,new T.MeshBasicMaterial({map:face,color:0xeeeeee,toneMapped:false}),sk],0,2.6,0,P);
box(.98,.24,.92,hair,0,3.19,-.02,P);box(.96,.82,.14,hair,0,2.76,-.45,P);
for(const s of [-1,1]){box(.08,.5,.66,hair,s*.46,2.88,-.08,P);box(.1,.24,.16,skin,s*.48,2.52,0,P)}
for(const [x,y,w,h,r] of [[-.33,3.03,.3,.28,.25],[-.07,3.08,.34,.2,-.35],[.3,3.06,.36,.22,-.2]])box(w,h,.14,hair,x,y,.43,P).rotation.z=r;
for(const [x,z] of [[-.2,.15],[.18,-.1],[.05,.25]])box(.36,.16,.36,hair,x,3.34,z,P).rotation.y=x*2;
const scarf=new T.Group();B.add(scarf);box(1,.12,.6,0xc98a1e,0,1.12,0,scarf);for(const s of [-1,1])box(.2,.95,.05,0xc98a1e,s*.34,.66,.31,scarf).rotation.z=s*.12;
for(const c of [...P.children])if(c!==B){if(c.position.y>2.15){c.position.y-=2.05;Hd.add(c)}else B.add(c)}B.add(Hd);scarf.visible=false;
const sh=new T.Mesh(new T.CircleGeometry(.65,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.18,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;P.add(sh);
const tag=new T.Sprite(new T.SpriteMaterial({map:canvasTex(512,80,g=>{g.fillStyle='#2b2416d9';g.fillRect(0,0,512,80);g.fillStyle='#fff';g.font='bold 40px system-ui';g.textAlign='center';g.fillText('Ival The Adventurer',256,54)})}));tag.scale.set(2.1,.33,1);tag.position.y=3.8;P.add(tag);
P.position.z=12;P.rotation.y=Math.PI;
// NPC pengunjung dan staf
const npcs=[];
function makeNpc(x,z,isFemale=false,rot=0,scale=1){
const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;S.add(g);
const blue=mat(0x91c9e8),black=mat(0x17191f),flesh=mat(0xb98268),darkHair=mat(0x30251f);
const legs=[],arms=[],fore=[];
for(const side of [-1,1]){
const leg=new T.Group();leg.position.set(side*.23,1.05,0);g.add(leg);legs.push(leg);
if(isFemale){box(.13,.48,.14,flesh,side*.16,.48,0,g)}
else{box(.42,.92,.46,black,0,-.46,0,leg);box(.46,.2,.62,0x08080a,0,-.95,.07,leg)}
const arm=new T.Group();arm.position.set(side*.65,1.98,0);g.add(arm);box(.34,.42,.4,blue,0,-.14,0,arm);
const lower=new T.Group();lower.position.y=-.34;arm.add(lower);box(.33,.4,.39,blue,0,-.19,0,lower);box(.28,.22,.32,flesh,0,-.5,0,lower);arms.push(arm);fore.push(lower)
}
if(isFemale){const skirt=new T.Mesh(new T.CylinderGeometry(.24,.39,.58,12),black);skirt.position.set(0,.98,0);skirt.castShadow=true;g.add(skirt)}
box(.94,1,.52,blue,0,1.55,0,g);
box(.95,.1,.53,black,0,1.09,0,g);
box(.24,.16,.4,blue,0,2.16,.015,g);
box(.18,.18,.18,flesh,0,2.18,0,g);
const head=new T.Mesh(new T.BoxGeometry(.86,1,.8),flesh);head.position.set(0,2.6,0);head.castShadow=true;g.add(head);
const hairCap=new T.Mesh(new T.SphereGeometry(isFemale?.46:.4,14,10,0,Math.PI*2,0,Math.PI*.48),darkHair);hairCap.position.set(0,3.08,-.015);g.add(hairCap);
box(.96,.24,.92,darkHair,0,3.19,-.02,g);
for(const side of [-1,1]){box(.08,isFemale?.78:.5,.66,darkHair,side*.46,isFemale?2.78:2.88,-.08,g);box(.1,.24,.16,flesh,side*.48,2.52,0,g)}
if(isFemale){box(.78,.5,.2,darkHair,0,2.58,-.43,g);box(.76,.36,.18,darkHair,0,2.2,-.42,g)}
const shadow=new T.Mesh(new T.CircleGeometry(.65,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.14,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.01;g.add(shadow);
g.scale.setScalar(scale);npcs.push({g,legs,arms,fore,phase:Math.random()*6.28,target:null,walkTime:0,idle:0,speed:.65+Math.random()*.4});
return g}
[[-8,-10,false,.35], [7,-10,true,-.6], [-8,8,true,.9], [8,9,false,2.1]].forEach(a=>makeNpc(...a));
[[92,-12,false,.2,.88],[108,-12,true,-1.1,.88]].forEach(a=>makeNpc(...a));
const guards=[[7.7,-5,-Math.PI/2],[-3.7,18.3,Math.PI],[3.7,18.3,Math.PI]];
for(const [x,z,r] of guards){const g=makeNpc(x,z,false,r);npcs.pop();g.traverse(o=>{if(o.material===mat(0x91c9e8))o.material=mat(0x17191f)});box(1,.22,.96,0x0d0e12,0,3.34,0,g);box(.7,.08,.3,0x0d0e12,0,3.24,.55,g);text(g,'SECURITY',.7,.18,0,1.75,.28,'#ffffff')}
// kontrol
let yaw=0,pitch=.42,jh=0,vy=0,dance=false,dt0=0,jx=0,jy=0,t=0,last=performance.now(),drag=null;const keys={};
const j=document.getElementById('j'),k=document.getElementById('k'),u=document.getElementById('u'),db=document.getElementById('d');
function stick(e){const r=j.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const n=Math.max(1,Math.hypot(x,y));jx=x/n;jy=y/n;k.style.transform=`translate(${jx*35}px,${jy*35}px)`}
j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);stick(e)};j.onpointermove=e=>{if(j.hasPointerCapture(e.pointerId))stick(e)};
j.onlostpointercapture=()=>{jx=jy=0;k.style.transform=''};
const el=R.domElement;
el.onpointerdown=e=>{if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)}};
el.onpointermove=e=>{if(drag&&e.pointerId===drag.id){yaw-=(e.clientX-drag.x)*.008;pitch=Math.max(.05,Math.min(1,pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY}};
el.onlostpointercapture=()=>drag=null;
const jump=()=>{if(jh===0){vy=7;setDance(false)}},setDance=o=>{dance=o;dt0=0;scarf.visible=o;db.classList.toggle('on',o)};
u.onpointerdown=jump;u.onclick=e=>{if(!e.detail)jump()};db.onclick=()=>setDance(!dance);
addEventListener('keydown',e=>{keys[e.key]=1;if(e.key===' ')jump()});addEventListener('keyup',e=>keys[e.key]=0);addEventListener('blur',()=>{for(const i in keys)keys[i]=0});
const turn=(a,b,f)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f;
const inside=(x,z,a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d;
const areas=[[-11.3,11.3,-19.3,19.3],[-21.3,-10,-2.3,2.3],[10,21.3,10.7,15.3],[-14,14,20.7,35],[-3.4,3.4,-27.3,-20.7],[97.6,102.4,5,17.4],[88.6,111.4,-21.3,5.3]];
const obs=[[8,12,-11.7,-4.3],[-12,-8.8,13.8,19.2],[-12,-9.5,3.8,12.5],[-7.6,-2.4,29.2,32],[2.4,7.6,29.2,32],[10.4,15.6,32.6,35.4],[-7,-6,26.5,27.5],[6,7,26.5,27.5],
...[-17,-10,10,17].map(x=>[x-.4,x+.4,36.6,37.4]),[-8.8,-7.2,51.2,52.8,-3.5],[7.2,8.8,51.2,52.8,-3.5],[-16.5,-11.5,70.8,73.2,-3.5],[11.5,16.5,62.8,65.2,-3.5],
...guards.map(([x,z])=>[x-.6,x+.6,z-.6,z+.6]),...desks.map(([x,z,y])=>[x-1.3,x+1.3,z-.7,z+1.6,y||0])];
for(let x=26;x<=38;x+=2)obs.push([x-.6,x+.5,2,11.3],[x-.6,x+.5,14.7,26]);
const sat=v=>Math.max(0,Math.min(1,v));
// [x0,x1,z0,z1,tinggi,tangga]
const zones=[[-11.7,-9.8,4,13,(x,z)=>6*sat((13-z)/9),1],[-11.7,-9.8,-19.6,4.4,6],[-11.7,2.4,-19.6,-18,6],[-2.1,2.1,-21.2,-18.5,6],[-8.5,8.5,-33.4,-20.6,6],
...areas.filter(a=>a[2]!==20.7).map(a=>[...a,0]),[-20,20,20.6,36.2,0],[-6.8,6.8,36,52.2,(x,z)=>-3.5*sat((z-36)/16)],[-24,24,52,84,-3.5],
[20.5,23.5,10.7,15.3,0],[22.6,40,.6,27.4,0],[40,42.2,11,15,x=>sat((x-40)/2)],[42,47.3,.8,27.2,1]];
const hOf=(a,x,z)=>typeof a[4]=='function'?a[4](x,z):a[4];
function walk(x,z,y){for(const a of zones){if(!inside(x,z,a[0],a[1],a[2],a[3]))continue;const h=hOf(a,x,z);if(Math.abs(h-y)<.6&&(a[5]||!obs.some(o=>inside(x,z,o[0],o[1],o[2],o[3])&&Math.abs((o[4]||0)-h)<1)))return h}
return y==0&&doors.some(d=>d.o>.7&&inside(x,z,d.x-2.2,d.x+2.2,d.z-.9,d.z+.9))?0:null}
const free=(x,z)=>walk(x,z,0)===0;
const fb=document.getElementById('f'),fx=document.getElementById('x'),mm=document.getElementById('m').getContext('2d');let near=null,ride=null;
fb.onclick=()=>{if(near&&!ride){ride={l:near,t:0,done:false};setDance(false)}};
function map(){const p=P.position,k=7,X=x=>132+(x-p.x)*k,Z=z=>132+(z-p.z)*k;mm.clearRect(0,0,264,264);
const r=(a,c)=>{mm.fillStyle=c;mm.fillRect(X(a[0]),Z(a[2]),(a[1]-a[0])*k,(a[3]-a[2])*k)};zones.forEach(a=>{if(Math.abs(hOf(a,(a[0]+a[1])/2,(a[2]+a[3])/2)-p.y)<3.6)r(a,'#e9e1d0')});obs.forEach(o=>{if(Math.abs((o[4]||0)-p.y)<2)r(o,'#9b8a68')});doors.forEach(d=>r([d.x-2.6,d.x+2.6,d.z-.4,d.z+.4],'#4fb4d8'));lifts.forEach(l=>r([l.x-1,l.x+1,l.z-.5,l.z+.5],'#e0a020'));
mm.save();mm.translate(132,132);mm.rotate(Math.PI-P.rotation.y);mm.beginPath();mm.moveTo(0,-17);mm.lineTo(12,13);mm.lineTo(-12,13);mm.closePath();mm.fillStyle='#d6262c';mm.fill();mm.lineWidth=3;mm.strokeStyle='#fff';mm.stroke();mm.restore();
mm.fillStyle='#ffe3a1';mm.font='bold 24px system-ui';mm.fillText(p.y>4?'Lt 2':p.x>50?'Lt 11':p.x>22&&p.z<29?'Theater':p.z>20?'Luar':'Lobi',12,250)}
// menu dan kostum
let playing=false;
const parts=[0xaad5f5,0x8cbce0,0xd5ecfc,0x93c2e8,0xc8e6fb].map(c=>{const src=mat(c),own=src.clone();P.traverse(o=>{if(o.material===src)o.material=own});return own});
const batik=canvasTex(128,128,g=>{g.fillStyle='#5a2f17';g.fillRect(0,0,128,128);g.lineWidth=3;for(let x=0;x<=128;x+=32)for(let y=0;y<=128;y+=32){g.strokeStyle='#d9a441';g.beginPath();g.ellipse(x,y,14,7,.8,0,7);g.stroke();g.strokeStyle='#f3e3bd';g.beginPath();g.arc(x+16,y+16,5,0,7);g.stroke()}});
const celana=mat(0x1e1e26),cel=celana.clone();P.traverse(o=>{if(o.material===celana)o.material=cel});
const lanyard=[];P.traverse(o=>{if(o.isMesh&&(o.material===mat(0xd6262c)||(o.position.z>=.3&&o.position.y>1.3&&o.position.y<1.6)))lanyard.push(o)});
const saku=[[-.25,1.72],[-.25,1.3],[.25,1.3]].map(([x,y])=>{const g=new T.Group();B.add(g);box(.28,.24,.03,0xa8956c,x,y,.275,g);box(.3,.07,.04,0x8f7d58,x,y+.13,.28,g);return g});
const trunk=legs.map(l=>box(.45,.42,.49,0xf7f7f7,0,-.2,0,l));
// [nama, baju, manset, kerah, celana]
const kostum=[['Default',0xaad5f5,0x8cbce0,0xd5ecfc,0x1e1e26],['Safari',0xb8a77f,0x9c8a63,0xc6b690,0xa8956c],['Baju Renang',0x17406b,0x0f2c4a,0x17406b,0x0f2c4a]];
let ki=0;function pakai(step){ki=(ki+step+kostum.length)%kostum.length;const [n,a,c,d,pn]=kostum[ki],swim=n=='Baju Renang';
parts.forEach((m,i)=>{m.color.copy(col(i==0?a:i==1?c:d));m.needsUpdate=true});cel.color.copy(col(pn));
for(const o of lanyard)o.visible=!swim&&n!='Safari';for(const o of saku)o.visible=n=='Safari';for(const o of trunk)o.visible=swim;
document.getElementById('kn').textContent=n}
pakai(0);document.getElementById('prev').onclick=()=>pakai(-1);document.getElementById('next').onclick=()=>pakai(1);
addEventListener('keydown',e=>{if(!playing&&(e.key=='ArrowLeft'||e.key=='ArrowRight'))pakai(e.key=='ArrowLeft'?-1:1)});
document.getElementById('play').onclick=()=>{playing=true;yaw=0;pitch=.42;document.body.classList.add('play')};
let fc=0,ft=0;
function loop(now){const dt=Math.min((now-last)/1000,.05);last=now;
let x=jx+(keys.ArrowRight||0)-(keys.ArrowLeft||0),y=jy+(keys.ArrowDown||0)-(keys.ArrowUp||0);const n=Math.hypot(x,y),move=n>.15;
if(ride||!playing){x=y=0}if(move&&!ride&&playing){if(dance)setDance(false);if(n>1){x/=n;y/=n}const dx=x*Math.cos(yaw)+y*Math.sin(yaw),dz=-x*Math.sin(yaw)+y*Math.cos(yaw),nx=P.position.x+dx*5*dt,nz=P.position.z+dz*5*dt;
let h=walk(nx,P.position.z,P.position.y);if(h!==null){P.position.x=nx;P.position.y=h}h=walk(P.position.x,nz,P.position.y);if(h!==null){P.position.z=nz;P.position.y=h}P.rotation.y=turn(P.rotation.y,Math.atan2(dx,dz),1-Math.exp(-12*dt));t+=dt*9}else t=0;
vy-=20*dt;jh=Math.max(0,jh+vy*dt);if(!jh)vy=0;
const w=Math.sin(t)*.65;legs[0].rotation.set(w,0,0);legs[1].rotation.set(-w,0,0);
arms.forEach((a,i)=>{a.rotation.set(i?w:-w,0,0);fore[i].rotation.set(0,0,0)});B.position.set(0,jh,0);B.rotation.set(0,0,0);Hd.rotation.set(0,0,0);
if(jh>0)arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*2.3);
for(const npc of npcs){
const p=npc.g.position;
if(!npc.target||npc.idle>0){
npc.idle=Math.max(0,npc.idle-dt);
if(!npc.idle){
const area=areas.find(a=>inside(p.x,p.z,a[0],a[1],a[2],a[3]));
if(area){for(let tries=0;tries<12;tries++){const tx=area[0]+1+Math.random()*Math.max(0,area[1]-area[0]-2),tz=area[2]+1+Math.random()*Math.max(0,area[3]-area[2]-2);if(free(tx,tz)){npc.target={x:tx,z:tz};break}}}
if(!npc.target)npc.idle=1+Math.random()*2;
}
}
let walking=false;
if(npc.target){
const dx=npc.target.x-p.x,dz=npc.target.z-p.z,dist=Math.hypot(dx,dz);
if(dist<.22){npc.target=null;npc.idle=1+Math.random()*3}
else{const step=Math.min(dist,npc.speed*dt),nx=p.x+dx/dist*step,nz=p.z+dz/dist*step;
if(free(nx,nz)){p.x=nx;p.z=nz;walking=true;npc.g.rotation.y=turn(npc.g.rotation.y,Math.atan2(dx,dz),1-Math.exp(-7*dt))}
else{npc.target=null;npc.idle=.5+Math.random()}
}
}
if(walking){npc.walkTime+=dt*7;const swing=Math.sin(npc.walkTime)*.58;npc.legs[0].rotation.x=swing;npc.legs[1].rotation.x=-swing;npc.arms[0].rotation.x=-swing*.8;npc.arms[1].rotation.x=swing*.8}
else{npc.legs.forEach(l=>l.rotation.x*=Math.exp(-8*dt));npc.arms.forEach(a=>a.rotation.x*=Math.exp(-8*dt))}
p.y=Math.sin(now*.0015+npc.phase)*.012;
}
if(dance){dt0+=dt*2.6;const q=Math.sin(dt0),q2=Math.sin(dt0*2);
arms.forEach((a,i)=>{const s=i?1:-1,up=(q*s+1)/2;a.rotation.set(-.35,0,s*(1+up*.55));fore[i].rotation.set(-.3,0,s*(.2+up*1.3+q2*.15))});
B.position.set(q*.2,-.08-Math.abs(q2)*.07,0);B.rotation.set(0,q*.35,-q*.07);Hd.rotation.z=Math.sin(dt0+.9)*.22;
legs[0].rotation.set(q>0?-q*.35:0,0,-.1);legs[1].rotation.set(q<0?q*.35:0,0,.1)}
sh.scale.setScalar(1-jh*.2);tag.position.y=3.8+jh;
const d=6.5*Math.cos(pitch);C.position.set(P.position.x+Math.sin(yaw)*d,P.position.y+2.2+6.5*Math.sin(pitch),P.position.z+Math.cos(yaw)*d);
C.lookAt(P.position.x,P.position.y+2.1+jh*.3,P.position.z);
if(!playing){const a=P.rotation.y;C.position.set(P.position.x+Math.sin(a)*7,2.8,P.position.z+Math.cos(a)*7);C.lookAt(P.position.x,.9,P.position.z)}
sky.position.copy(C.position);sun.target.position.copy(P.position);sun.position.copy(P.position).addScaledVector(sunDir,20);
for(let i=0;i<N*3;i+=3){dp[i]+=Math.sin(now*.0004+i)*.002;dp[i+1]+=dt*.08;if(dp[i+1]>7)dp[i+1]=0}dg.attributes.position.needsUpdate=true;
fc++;ft+=dt;if(ft>3){if(fc/ft<40&&pr>1){pr=1;R.setPixelRatio(pr);size()}fc=ft=0}
for(const d of doors){d.o+=((Math.hypot(P.position.x-d.x,P.position.z-d.z)<4.5?1:0)-d.o)*Math.min(1,dt*5);for(const q of d.p)q.position.x=q.userData.s*(1.3+d.o*2.5)}
near=lifts.find(l=>P.position.y<1&&Math.abs(P.position.x-l.x)<1.5&&Math.abs(P.position.z-l.z)<2.2)||null;fb.style.display=near&&!ride?'block':'none';if(near)fb.textContent=near.x>50?'L':'11';
for(const l of lifts){l.o+=((ride&&ride.l===l&&!ride.done?1:0)-l.o)*Math.min(1,dt*5);l.h.forEach((m,i)=>m.position.x=l.p+(i?1:-1)*(.53+l.o*.75))}
if(ride){ride.t+=dt;fx.style.opacity=Math.max(0,Math.min(1,ride.done?(1.9-ride.t)*2:(ride.t-.7)*2));
if(!ride.done&&ride.t>1.3){ride.done=true;if(ride.l.x<50){P.position.set(100,0,15.5);P.rotation.y=Math.PI;yaw=0}else{P.position.set(-19.4,0,-1);P.rotation.y=Math.PI/2;yaw=-Math.PI/2}}
if(ride.t>2){ride=null;fx.style.opacity=0}}
map();
for(const g of walls)g.visible=(C.position.x-g.position.x)*Math.sin(g.rotation.y)+(C.position.z-g.position.z)*Math.cos(g.rotation.y)>0&&(P.position.x-g.position.x)*Math.sin(g.rotation.y)+(P.position.z-g.position.z)*Math.cos(g.rotation.y)>-.2;
R.render(S,C);requestAnimationFrame(loop)}
requestAnimationFrame(loop);
