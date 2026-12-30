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
function tree(x,y,z){const t=new T.Mesh(new T.CylinderGeometry(.18,.28,2.2,8),mat(0x7a5a3a));t.position.set(x,y+1.1,z);t.castShadow=true;S.add(t);
for(const [dx,dy,r] of [[0,3,1.3],[-.7,2.5,.9],[.7,2.6,.95]]){const m=new T.Mesh(new T.IcosahedronGeometry(r,1),mat(0x5f9a5a));m.position.set(x+dx,y+dy,z);m.castShadow=true;S.add(m)}}
const Y=-3.5;
function paver(base,line,w,d,x,y,z,bw){const t=canvasTex(256,256,g=>{g.fillStyle=line;g.fillRect(0,0,256,256);for(let r=0;r<8;r++)for(let c=-1;c<4;c++){g.fillStyle=base;g.globalAlpha=.75+Math.random()*.25;g.fillRect(c*64+(r%2)*32+2,r*32+2,60,28)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/bw,d/bw);const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map:t,roughness:.75}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;S.add(m)}
paver('#a89d90','#6f675e',52,32,0,Y+.02,68,3);
for(const x of [-18,-13,-8,8,13,18]){box(.14,.02,5,0xf2c318,x,Y+.04,73.5)}box(36,.02,.14,0xf2c318,0,Y+.04,70.8);
for(const [x,z] of [[-15,62],[-12.4,62],[-9.8,62]]){box(.14,10,.14,0xf2f2f2,x,Y+5,z)}box(1.8,.55,.05,0xd6262c,-14.1,Y+9.6,62);box(1.8,.55,.05,0xffffff,-14.1,Y+9.05,62);
// menara kaca biru dan gedung parkir
const kaca=canvasTex(256,512,g=>{const gr=g.createRadialGradient(80,120,20,128,256,420);gr.addColorStop(0,'#bfe3fb');gr.addColorStop(1,'#2f6fae');g.fillStyle=gr;g.fillRect(0,0,256,512);g.fillStyle='#e8f1f7';for(let x=0;x<256;x+=18)g.fillRect(x,0,2,512);for(let y=0;y<512;y+=24)g.fillRect(0,y,256,3)});
for(let y=0;y<9;y++)box(8,.7,18,0xf2f2f2,33,Y+1+y*1.7,62);
// gate Titan Center
for(const x of [-9,9])box(1,5.6,1.4,0xb9bec4,x,Y+2.8,84);box(21,.6,3.6,0xd9dcdf,0,Y+5.9,84);
for(const [r,dz] of [[0,1.85],[Math.PI,-1.85]]){const g=new T.Group();g.position.set(0,Y+7.1,84+dz*.2);g.rotation.y=r;S.add(g);text(g,'Titan Center',13,1.9,0,0,.02,'#9e1b25')}
for(const x of [-3.6,3.6]){box(1.5,2.6,1.5,0xf2f2f2,x,Y+1.3,84);box(1.54,.9,1.54,0x2f4556,x,Y+1.7,84);box(1.9,.2,1.9,0x777f86,x,Y+2.7,84);box(2.2,.12,.12,0xd6262c,x>0?x+1.9:x-1.9,Y+1.1,84)}
// jalan raya di luar area
box(70,.1,10,0x2e3034,0,Y-.04,95);for(let x=-32;x<=32;x+=6)box(3,.02,.18,0xffffff,x,Y+.03,95);
for(const x of [-19,19])box(22,.3,3,0x5f9a5a,x,Y+.1,88);box(70,.2,3,0x5f9a5a,0,Y,101.5);
const iklan=new T.Group();iklan.position.set(13,Y+4.5,86.5);S.add(iklan);box(3.4,6,.3,0x7a1f27,0,0,0,iklan);text(iklan,'TITAN CENTER',3,.6,0,2.2,.17,'#ffffff');box(2.8,3.6,.05,0xbfe4ef,0,-.4,.18,iklan);box(.4,2,.4,0x777f86,0,-4,0,iklan);
for(const x of [-26,-15,15,26]){tree(x,Y,88);tree(x+4,Y,102)}
paver('#565a60','#2c2f33',40,15.8,0,.012,28.3,2.6);
for(const x of [-12,12]){box(1.3,6,1.3,0xf9f4e8,x,3,28);box(.2,6,1.34,0xb9bec4,x-.4,3,28)}
for(let x=-6;x<=6;x+=1.5)box(.18,.18,7,0xd9dcdf,x,6.45,24);
box(.1,1.6,.1,0xb9bec4,9,.8,26);const sg=new T.Group();sg.position.set(9,1.9,26);S.add(sg);box(1.1,1,.08,0x1f4fa8,0,0,0,sg);for(const r of [0,Math.PI]){const g=new T.Group();g.rotation.y=r;sg.add(g);text(g,'Drop Off',1,.34,0,-.2,.05,'#ffffff');text(g,'↙',.6,.5,0,.22,.05,'#ffffff')}
for(const [i,c] of [0x2468b4,0xd9c22e,0x2f8a4c].entries())box(.6,1,.6,c,-5.2-i*.65,.5,20.9);
box(14,.35,7,0xf9f4e8,0,6,24);box(14,.12,.1,0xc2a25a,0,5.8,27.5);for(const x of [-6.5,6.5])box(.5,6,.5,0xc2a25a,x,3,27);
text(S,'DROP OFF',5,.8,0,.02,27.8,'#5a4515');S.children[S.children.length-1].rotation.x=-Math.PI/2;
function car(x,z,c,y=0){const g=new T.Group();g.position.set(x,y,z);S.add(g);const paint=new T.MeshStandardMaterial({color:col(c),roughness:.2,metalness:.6});
function side(pts,depth,m){const sh=new T.Shape();pts.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));const geo=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:.1,bevelThickness:.1,bevelSegments:2});const o=new T.Mesh(geo,m);o.position.z=-depth/2;o.castShadow=true;g.add(o)}
side([[-2.2,.5],[2.2,.5],[2.25,.95],[1.2,1.2],[-2.1,1.2]],1.8,paint);side([[-1.6,1.2],[1.1,1.2],[.45,1.9],[-1.1,1.9]],1.6,paint);side([[-1.35,1.3],[.85,1.3],[.4,1.76],[-1,1.76]],1.82,mat(0x222a33));
const wg=new T.CylinderGeometry(.45,.45,.3,20),hg=new T.CylinderGeometry(.22,.22,.32,12);for(const a of [-1.4,1.4])for(const b of [-1,1])for(const [geo,cl] of [[wg,0x111114],[hg,0xb9bec4]]){const w=new T.Mesh(geo,mat(cl));w.rotation.x=Math.PI/2;w.position.set(a,.45,b);g.add(w)}
for(const b of [-.6,.6]){box(.06,.16,.35,new T.MeshBasicMaterial({color:0xfff1c4}),2.32,.85,b,g);box(.06,.16,.35,new T.MeshBasicMaterial({color:0xd6262c}),-2.3,1,b,g)}}
for(const [i,x] of [-15.5,-10.5,10.5,15.5].entries())car(x,73.5,[0xf2f2f0,0x17191f,0xb9bec4,0x8d1c22][i],Y);S.children.slice(-4).forEach(g=>g.rotation.y=Math.PI/2);car(9,58,0x17191f,Y);car(-12,95,0x17191f,Y);
for(const x of [-17,-10,10,17])tree(x,0,37);
// lobby Titan Center
const chrome=new T.MeshStandardMaterial({color:col(0x6b7075),roughness:.08,metalness:1,envMapIntensity:1.4});
const warm=new T.MeshBasicMaterial({color:0xffe2a6,toneMapped:false});
for(const x of [-4.6,4.6]){box(1.5,4,1.5,0xf7f2e6,x,2,-3);box(1.6,.2,1.6,0xc2a25a,x,.1,-3);
const up=new T.Mesh(new T.CylinderGeometry(1.25,1.06,6.5,4),chrome);up.rotation.y=Math.PI/4;up.position.set(x,7.25,-3);S.add(up);
for(const s of [-1,1]){box(.06,10,.04,0x111114,x+s*.3,5,-2.2);box(.16,.8,.06,warm,x+s*.3,3.6,-2.19)}box(.4,.7,.4,0xb9bec4,x+1.1,.35,-2.6)}
box(3,.35,.9,0x17191f,0,.62,-10);for(const x of [-1.3,1.3])box(.1,.45,.7,0xb9bec4,x,.23,-10);
box(.1,.1,6,warm,8.72,.12,-8);box(.12,1.1,1.8,0x17191f,9.2,2.05,-7);const wc=new T.Group();wc.position.set(9.12,2.08,-7);wc.rotation.y=-H;S.add(wc);text(wc,'WELCOME TO TITAN',1.65,.9,0,0,.02,'#9e1b25','#ffffff');
for(const z of [-16,-11,9,15]){box(.08,1.3,2,0x2a241a,-11.75,2.8,z);box(.1,1.1,1.8,[0xd98a3a,0x2f6fae,0x5f9a5a,0x8d1c22][(z+16)%4],-11.72,2.8,z)}
for(const y of [3.9,6.4]){box(.7,.25,28,0xf9f4e8,11.5,y,-5);box(.08,.9,28,glass,11.15,y+.55,-5);box(.12,.08,28,0xc2a25a,11.15,y+1.05,-5);box(.06,.06,28,warm,11.2,y-.16,-5)}
for(let x=-9;x<=9;x+=4.5)for(let z=-16;z<=16;z+=8){const q=new T.Sprite(glowM);q.position.set(x,8.8,z);q.scale.set(.7,.7,1);S.add(q)}
// gedung Titan Center dari luar
const gedung=new T.Group();gedung.visible=false;S.add(gedung);
const kc=kaca.clone();kc.needsUpdate=true;kc.wrapS=kc.wrapT=T.RepeatWrapping;kc.repeat.set(2,2);
const gm=new T.MeshStandardMaterial({map:kc,roughness:.12,metalness:.45,envMapIntensity:1.2});
box(12.4,36,38,gm,-6.4,28,0,gedung);box(12.4,34,38,gm,6.4,27,0,gedung);box(.7,35,.5,0xf2f2f2,0,27.5,19.2,gedung);
for(let y=14;y<40;y+=2)box(3.4,.22,.9,0xf2f2f2,0,y,19.5,gedung);
box(6,.4,4,0xf2f2f2,9,25,20,gedung);box(6,.4,4,0xf2f2f2,9,28.5,20,gedung);box(.4,3.5,4,0xf2f2f2,6.2,26.7,20,gedung);
box(26,1.4,39,0xefe7d6,0,9.5,0,gedung);for(const x of [-12.4,12.4])box(.5,9,39,0xefe7d6,x,4.5,0,gedung);
box(25,9,.2,0x2f4556,0,4.5,17.8,gedung);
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
const legs=[],arms=[],pantBases=[],swimShins=[],armSleeves=[],foreSleeves=[],armCuffs=[],swimUpperArms=[],swimForearms=[],shoes=[];
for(const s of [-1,1]){const l=new T.Group();l.position.set(s*.23,1.05,0);P.add(l);pantBases.push(box(.42,.92,.46,dark,0,-.46,0,l));const shin=box(.34,.48,.38,skin,0,-.69,0,l);shin.visible=false;swimShins.push(shin);shoes.push(box(.46,.2,.62,0x08080a,0,-.95,.07,l));legs.push(l);
const a=new T.Group();a.position.set(s*.65,1.98,0);P.add(a);swimUpperArms.push(box(.34,.42,.4,skin,0,-.14,0,a));swimUpperArms[swimUpperArms.length-1].visible=false;armSleeves.push(box(.34,.42,.4,shirt,0,-.14,0,a));const e=new T.Group();e.position.y=-.34;a.add(e);swimForearms.push(box(.33,.4,.39,skin,0,-.19,0,e));swimForearms[swimForearms.length-1].visible=false;foreSleeves.push(box(.33,.4,.39,shirt,0,-.19,0,e));armCuffs.push(box(.36,.1,.42,0x8cbce0,0,-.35,0,e));const hand=new T.Mesh(new T.BoxGeometry(.32,.26,.38),mat(skin));hand.position.set(0,-.51,.16);hand.castShadow=true;e.add(hand);arms.push(a);fore.push(e)}
const bareTorso=box(.94,1,.52,skin,0,1.55,0,P);bareTorso.visible=false;
const chestHair=[];for(const [x,y,w,h,r] of [[-.2,1.7,.13,.045,-.3],[-.07,1.76,.14,.05,.2],[.08,1.69,.15,.045,-.2],[.22,1.75,.12,.045,.35],[-.14,1.61,.13,.04,.2],[.12,1.6,.14,.04,-.25]]){const m=box(w,h,.018,0x38251c,x,y,.269,P);m.visible=false;chestHair.push(m)}
const navel=box(.045,.055,.018,0x694638,0,1.27,.269,P);navel.visible=false;
const shirtParts=[];shirtParts.push(box(.94,1,.52,shirt,0,1.55,0,P),box(.95,.1,.53,0x111114,0,1.09,0,P));
for(const y of [1.3,1.5])shirtParts.push(box(.05,.05,.02,0xffffff,0,y,.27,P));
shirtParts.push(box(.26,.26,.02,0x93c2e8,.27,1.66,.265,P),box(.28,.06,.03,0xc8e6fb,.27,1.8,.27,P));
for(const s of [-1,1]){shirtParts.push(box(.07,.55,.02,red,s*.11,1.82,.285,P));shirtParts[shirtParts.length-1].rotation.z=s*.38;shirtParts.push(box(.24,.11,.05,0xd5ecfc,s*.17,2.04,.27,P));shirtParts[shirtParts.length-1].rotation.z=s*.35;shirtParts.push(box(.07,.07,.54,red,s*.22,2.08,0,P))}
shirtParts.push(box(.22,.28,.03,0xffffff,0,1.45,.3,P),box(.14,.1,.01,0x9aa6b8,0,1.48,.32,P));
function loadFace(url){const t=new T.TextureLoader().load(url);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
const face=loadFace("assets/ival_face.jpg");
const faceAmru=loadFace("assets/amru_face.jpg"),faceRizky=loadFace("assets/rizky_face.jpg");const sk=mat(skin);const headMesh=box(.86,1,.8,[sk,sk,sk,sk,new T.MeshBasicMaterial({map:face,color:0xeeeeee,toneMapped:false}),sk],0,2.6,0,P);const glasses=new T.Group();P.add(glasses);const frame=0x24252a;for(const x of [-.2,.2]){box(.3,.045,.035,frame,x,2.72,.414,glasses);box(.045,.2,.035,frame,x-.13,2.62,.414,glasses);box(.045,.2,.035,frame,x+.13,2.62,.414,glasses);box(.3,.045,.035,frame,x,2.52,.414,glasses)}box(.1,.04,.035,frame,0,2.69,.416,glasses);glasses.visible=false;
box(.98,.24,.92,hair,0,3.19,-.02,P);box(.96,.82,.14,hair,0,2.76,-.45,P);
for(const s of [-1,1]){box(.08,.5,.66,hair,s*.46,2.88,-.08,P);box(.1,.24,.16,skin,s*.48,2.52,0,P)}
for(const [x,y,w,h,r] of [[-.33,3.03,.3,.28,.25],[-.07,3.08,.34,.2,-.35],[.3,3.06,.36,.22,-.2]])box(w,h,.14,hair,x,y,.43,P).rotation.z=r;
for(const [x,z] of [[-.2,.15],[.18,-.1],[.05,.25]])box(.36,.16,.36,hair,x,3.34,z,P).rotation.y=x*2;
const scarf=new T.Group();B.add(scarf);box(1,.12,.6,0xc98a1e,0,1.12,0,scarf);for(const s of [-1,1])box(.2,.95,.05,0xc98a1e,s*.34,.66,.31,scarf).rotation.z=s*.12;
for(const c of [...P.children])if(c!==B){if(c.position.y>2.15){c.position.y-=2.05;Hd.add(c)}else B.add(c)}B.add(Hd);scarf.visible=false;
const sh=new T.Mesh(new T.CircleGeometry(.65,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.18,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.01;P.add(sh);
const tagCanvas=document.createElement("canvas");tagCanvas.width=512;tagCanvas.height=80;const tagCtx=tagCanvas.getContext("2d");const tagTexture=new T.CanvasTexture(tagCanvas);tagTexture.encoding=T.sRGBEncoding;const tag=new T.Sprite(new T.SpriteMaterial({map:tagTexture,transparent:true}));tag.scale.set(2.1,.33,1);tag.position.y=3.8;P.add(tag);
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
const guardG=[];const guards=[[7.7,-5,-Math.PI/2],[-3.7,18.3,Math.PI],[3.7,18.3,Math.PI]];
for(const [x,z,r] of guards){const g=makeNpc(x,z,false,r);npcs.pop();guardG.push(g);g.traverse(o=>{if(o.material===mat(0x91c9e8))o.material=mat(0x17191f)});box(1,.22,.96,0x0d0e12,0,3.34,0,g);box(.7,.08,.3,0x0d0e12,0,3.24,.55,g);text(g,'SECURITY',.7,.18,0,1.75,.28,'#ffffff')}
// kontrol
let yaw=0,pitch=.42,jh=0,vy=0,dance=false,dt0=0,jx=0,jy=0,t=0,last=performance.now(),drag=null;const keys={};
const j=document.getElementById('j'),k=document.getElementById('k'),u=document.getElementById('u'),db=document.getElementById('d');
function stick(e){const r=j.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const n=Math.max(1,Math.hypot(x,y));jx=x/n;jy=y/n;k.style.transform=`translate(${jx*35}px,${jy*35}px)`}
j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);stick(e)};j.onpointermove=e=>{if(j.hasPointerCapture(e.pointerId))stick(e)};
j.onlostpointercapture=()=>{jx=jy=0;k.style.transform=''};
const el=R.domElement;
el.onpointerdown=e=>{if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId)}};
el.onpointermove=e=>{if(drag&&e.pointerId===drag.id){yaw-=(e.clientX-drag.x)*.008;pitch=Math.max(-.25,Math.min(1,pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY}};
el.onlostpointercapture=()=>drag=null;
const jump=()=>{if(vy===0){vy=9.5;setDance(false)}},setDance=o=>{dance=o;dt0=0;scarf.visible=o;db.classList.toggle('on',o)};
u.onpointerdown=jump;u.onclick=e=>{if(!e.detail)jump()};db.onclick=()=>setDance(!dance);
addEventListener('keydown',e=>{keys[e.key]=1;if(e.key===' ')jump()});addEventListener('keyup',e=>keys[e.key]=0);addEventListener('blur',()=>{for(const i in keys)keys[i]=0});
const turn=(a,b,f)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f;
const inside=(x,z,a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d;
const areas=[[-11.3,11.3,-19.3,19.3],[-21.3,-10,-2.3,2.3],[10,21.3,10.7,15.3],[-14,14,20.7,35],[-3.4,3.4,-27.3,-20.7],[97.6,102.4,5,17.4],[88.6,111.4,-21.3,5.3]];
const obs=[[-5.4,-3.8,-3.8,-2.2],[3.8,5.4,-3.8,-2.2],[-1.6,1.6,-10.5,-9.5],
[-4.4,-2.8,83.2,84.8,-3.5],[2.8,4.4,83.2,84.8,-3.5],[-9.5,-8.5,83.2,84.8,-3.5],[8.5,9.5,83.2,84.8,-3.5],...[-15.5,-10.5,10.5,15.5].map(x=>[x-1.1,x+1.1,71.2,75.8,-3.5]),[6.8,11.2,56.9,59.1,-3.5],[-15.3,-9.5,61.6,62.4,-3.5],[11.3,12.7,27.3,28.7],[-12.7,-11.3,27.3,28.7],[8,12,-11.7,-4.3],[-12,-8.8,13.8,19.2],[-12,-9.5,3.8,12.5],[-7.6,-2.4,29.2,32],[2.4,7.6,29.2,32],[10.4,15.6,32.6,35.4],[-7,-6,26.5,27.5],[6,7,26.5,27.5],
...[-17,-10,10,17].map(x=>[x-.4,x+.4,36.6,37.4]),
...guards.map(([x,z])=>[x-.6,x+.6,z-.6,z+.6]),...desks.map(([x,z,y])=>[x-1.3,x+1.3,z-.7,z+1.6,y||0,1.15])];
for(let x=26;x<=38;x+=2)obs.push([x-.6,x+.5,2,11.3,0,1.5],[x-.6,x+.5,14.7,26,0,1.5]);
// tinggi objek yang bisa dinaiki [x awal, z awal, tinggi]
for(const [x,z,t] of [[8,-11.7,1.45],[-1.6,-10.5,.8],[-12,13.8,1.35],[-7.6,29.2,2],[2.4,29.2,2],[10.4,32.6,2],[-16.6,71.2,2],[-11.6,71.2,2],[9.4,71.2,2],[14.4,71.2,2],[6.8,56.9,2]])for(const o of obs)if(Math.abs(o[0]-x)<.01&&Math.abs(o[2]-z)<.01)o[5]=t;
const sat=v=>Math.max(0,Math.min(1,v));
// [x0,x1,z0,z1,tinggi,tangga]
const zones=[[-11.7,-9.8,4,13,(x,z)=>6*sat((13-z)/9),1],[-11.7,-9.8,-19.6,4.4,6],[-11.7,2.4,-19.6,-18,6],[-2.1,2.1,-21.2,-18.5,6],[-8.5,8.5,-33.4,-20.6,6],
...areas.filter(a=>a[2]!==20.7).map(a=>[...a,0]),[-20,20,20.6,36.2,0],[-6.8,6.8,36,52.2,(x,z)=>-3.5*sat((z-36)/16)],[-24,24,52,84,-3.5],[-8.4,8.4,83.5,90.5,-3.5],[-30,30,90,100,-3.5],
[20.5,23.5,10.7,15.3,0],[22.6,40,.6,27.4,0],[40,42.2,11,15,x=>sat((x-40)/2)],[42,47.3,.8,27.2,1]];
const hOf=(a,x,z)=>typeof a[4]=='function'?a[4](x,z):a[4];
function walk(x,z,y,j=0){for(const a of zones){if(!inside(x,z,a[0],a[1],a[2],a[3]))continue;const h=hOf(a,x,z);if(Math.abs(h-y)<.6&&(a[5]||!obs.some(o=>inside(x,z,o[0],o[1],o[2],o[3])&&Math.abs((o[4]||0)-h)<1&&!(o[5]&&j>=o[5]-.3))))return h}
return y==0&&doors.some(d=>d.o>.7&&inside(x,z,d.x-2.2,d.x+2.2,d.z-.9,d.z+.9))?0:null}
const free=(x,z)=>walk(x,z,0)===0;
const fb=document.getElementById('f'),fx=document.getElementById('x'),mm=document.getElementById('m').getContext('2d');let near=null,ride=null;
fb.onclick=()=>{if(near&&!ride){ride={l:near,t:0,done:false};setDance(false)}};
function map(){const p=P.position,k=7,X=x=>132+(x-p.x)*k,Z=z=>132+(z-p.z)*k;mm.clearRect(0,0,264,264);
const r=(a,c)=>{mm.fillStyle=c;mm.fillRect(X(a[0]),Z(a[2]),(a[1]-a[0])*k,(a[3]-a[2])*k)};zones.forEach(a=>{if(Math.abs(hOf(a,(a[0]+a[1])/2,(a[2]+a[3])/2)-p.y)<3.6)r(a,'#e9e1d0')});obs.forEach(o=>{if(Math.abs((o[4]||0)-p.y)<2)r(o,'#9b8a68')});doors.forEach(d=>r([d.x-2.6,d.x+2.6,d.z-.4,d.z+.4],'#4fb4d8'));lifts.forEach(l=>r([l.x-1,l.x+1,l.z-.5,l.z+.5],'#e0a020'));
mm.save();mm.translate(132,132);mm.rotate(Math.PI-P.rotation.y);mm.beginPath();mm.moveTo(0,-17);mm.lineTo(12,13);mm.lineTo(-12,13);mm.closePath();mm.fillStyle='#d6262c';mm.fill();mm.lineWidth=3;mm.strokeStyle='#fff';mm.stroke();mm.restore();
mm.fillStyle='#ffe3a1';mm.font='bold 24px system-ui';mm.fillText(p.y>4?'Lt 2':p.x>50?'Lt 11':p.x>22&&p.z<29?'Theater':p.z>20?'Luar':'Lobi',12,250)}
// tombol kamera: sembunyikan UI
const cam=document.createElement('button');cam.id='cam';cam.setAttribute('aria-label','Sembunyikan atau tampilkan UI');
cam.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>';document.body.appendChild(cam);
cam.onclick=()=>{const off=document.body.classList.toggle('noui');tag.visible=!off;cam.blur()};
// menu, identitas pemain, karakter, dan kostum
let playing=false;
const parts=[0xaad5f5,0x8cbce0,0xd5ecfc,0x93c2e8,0xc8e6fb].map(c=>{const src=mat(c),own=src.clone();P.traverse(o=>{if(o.material===src)o.material=own});return own});
const playerName=document.getElementById("playerName");const characters=[{name:"Ival The Explorer",face,shirt:0xaad5f5,glasses:false,pose:0},{name:"King Amru All Rounder",face:faceAmru,shirt:0x168da5,glasses:false,pose:1},{name:"Rizky The Jomokers",face:faceRizky,shirt:0x8cbce0,glasses:false,pose:2}];let characterIndex=0;
function updateTag(){const value=playerName.value.trim()||characters[characterIndex].name;tagCtx.clearRect(0,0,512,80);tagCtx.fillStyle="#2b2416d9";tagCtx.fillRect(0,0,512,80);tagCtx.fillStyle="#fff";tagCtx.font="bold 36px system-ui";tagCtx.textAlign="center";tagCtx.textBaseline="middle";let size=36;while(tagCtx.measureText(value).width>480&&size>20){size-=2;tagCtx.font="bold "+size+"px system-ui"}tagCtx.fillText(value,256,41);tagTexture.needsUpdate=true}
function selectCharacter(step){characterIndex=(characterIndex+step+characters.length)%characters.length;const c=characters[characterIndex];headMesh.material[4].map=c.face;headMesh.material[4].needsUpdate=true;glasses.visible=c.glasses;document.getElementById("cn").textContent=c.name;if(ki===0)parts.forEach(m=>m.color.copy(col(c.shirt)));updateTag()}
document.getElementById("cprev").onclick=()=>selectCharacter(-1);document.getElementById("cnext").onclick=()=>selectCharacter(1);playerName.addEventListener("input",updateTag);
const batik=canvasTex(128,128,g=>{g.fillStyle='#5a2f17';g.fillRect(0,0,128,128);g.lineWidth=3;for(let x=0;x<=128;x+=32)for(let y=0;y<=128;y+=32){g.strokeStyle='#d9a441';g.beginPath();g.ellipse(x,y,14,7,.8,0,7);g.stroke();g.strokeStyle='#f3e3bd';g.beginPath();g.arc(x+16,y+16,5,0,7);g.stroke()}});
const celana=mat(0x1e1e26),cel=celana.clone();P.traverse(o=>{if(o.material===celana)o.material=cel});
const lanyard=[];P.traverse(o=>{if(o.isMesh&&(o.material===mat(0xd6262c)||(o.position.z>=.3&&o.position.y>1.3&&o.position.y<1.6)))lanyard.push(o)});
const saku=[[-.25,1.72],[-.25,1.3],[.25,1.3]].map(([x,y])=>{const g=new T.Group();B.add(g);box(.28,.24,.03,0xa8956c,x,y,.275,g);box(.3,.07,.04,0x8f7d58,x,y+.13,.28,g);return g});
const trunk=legs.map(l=>box(.45,.42,.49,0xe2d2ad,0,-.2,0,l));
// [nama, baju, manset, kerah, celana]
const kostum=[['Default',0xaad5f5,0x8cbce0,0xd5ecfc,0x1e1e26],['Safari',0xb8a77f,0x9c8a63,0xc6b690,0xa8956c],['Baju Renang',0x17406b,0x0f2c4a,0x17406b,0x0f2c4a]];
let ki=0;function pakai(step){ki=(ki+step+kostum.length)%kostum.length;const [n,a,c,d,pn]=kostum[ki],swim=n=='Baju Renang';
parts.forEach((m,i)=>{m.color.copy(col(ki===0?characters[characterIndex].shirt:i==0?a:i==1?c:d));m.needsUpdate=true});cel.color.copy(col(pn));
for(const o of lanyard)o.visible=!swim&&n!='Safari';for(const o of saku)o.visible=n=='Safari';for(const o of trunk){o.visible=swim;if(swim)o.material.color.copy(col(0xe2d2ad))}
shirtParts.forEach(o=>o.visible=!swim);bareTorso.visible=swim;chestHair.forEach(o=>o.visible=swim);navel.visible=swim;
for(const o of armSleeves)o.visible=!swim;for(const o of foreSleeves)o.visible=!swim;for(const o of armCuffs)o.visible=!swim;
for(const o of swimUpperArms)o.visible=swim;for(const o of swimForearms)o.visible=swim;
for(const o of shoes)o.visible=!swim;
pantBases.forEach(o=>o.material.color.copy(col(swim?skin:dark)));swimShins.forEach(o=>o.visible=swim);
document.getElementById('kn').textContent=n}
pakai(0);updateTag();document.getElementById('prev').onclick=()=>pakai(-1);document.getElementById('next').onclick=()=>pakai(1);
addEventListener('keydown',e=>{if(!playing&&(e.key=='ArrowLeft'||e.key=='ArrowRight'))pakai(e.key=='ArrowLeft'?-1:1)});
document.getElementById('play').onclick=()=>{playing=true;yaw=0;pitch=.42;document.body.classList.add('play')};
// obrolan NPC
const nama=['Taufiq','Ferdi','Danur','val','hamam','zul','hafi','Raihan','GReg','Rizky','mas Fajar','mas Yohan','mas Amru','brilly','iman','SEto','Jephta','Nanda','Dei','Akil','Tan','owi'].sort(()=>Math.random()-.5);
const sapa=['Halo, Ival! Lagi jalan-jalan?','Sudah makan siang belum?','Coba mampir ke Rakuni, yuk.','Ruang kerja ada di lantai 11 ya.','Semangat kerjanya hari ini!','Titan Theater ada di ujung lorong kanan.'];
const people=[...npcs.map(n=>n.g),...guardG];people.forEach((g,i)=>g.userData.nama=nama[i%nama.length]);npcs.forEach(n=>n.g.userData.npc=n);
const pb=document.getElementById("p"),hitfx=document.getElementById("hitfx");
const react=document.createElement("div");react.id="react";const reactName=document.createElement("b"),reactText=document.createElement("span");react.append(reactName,reactText);document.body.appendChild(react);
const marah=["Hei, sakit!","Berani sekali!","Jangan main tangan!","Aduh, kepalaku!"],takut=["Ampun!","Aku takut!","Jangan dipukul!","Tolong, berhenti!"];
let strike=null,shake=0,reactNpc=null,reactT=0;const fxBits=[];
function wordSprite(text,color){const c=document.createElement("canvas");c.width=256;c.height=96;const g=c.getContext("2d");g.font='28px "Press Start 2P",monospace';g.textAlign="center";g.textBaseline="middle";g.lineWidth=8;g.strokeStyle="#1a1208";g.strokeText(text,128,52);g.fillStyle=color;g.fillText(text,128,52);const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));sp.scale.set(1.8,.68,1);sp.userData={life:.75,vy:1.4,kind:"word"};S.add(sp);fxBits.push(sp);return sp}
function burst(pos,color){for(let i=0;i<16;i++){const m=new T.Mesh(new T.BoxGeometry(.09,.09,.09),new T.MeshBasicMaterial({color,toneMapped:false}));m.position.copy(pos);m.userData={life:.5,v:new T.Vector3((Math.random()-.5)*7,2.2+Math.random()*4.5,(Math.random()-.5)*7),kind:"bit"};S.add(m);fxBits.push(m)}
const ring=new T.Mesh(new T.RingGeometry(.18,.34,18),new T.MeshBasicMaterial({color:0xfff1a8,side:T.DoubleSide,transparent:true,opacity:.95,toneMapped:false,depthWrite:false}));ring.position.copy(pos);ring.userData={life:.35,kind:"ring"};S.add(ring);fxBits.push(ring)}
function showReact(g,mood){reactNpc=g;reactT=2.4;reactName.textContent=g.userData.nama;reactText.textContent=(mood==="marah"?marah:takut)[Math.floor(Math.random()*(mood==="marah"?marah:takut).length)];react.style.display="block"}
function hitNpc(g,kind){const fx=Math.sin(P.rotation.y),fz=Math.cos(P.rotation.y),power=kind==="kick"?8.2:5.8;g.userData.combat={t:0,vx:fx*power,vz:fz*power,kind,landed:false};g.userData.npc&&(g.userData.npc.target=null,g.userData.npc.idle=3);const pos=g.position.clone();pos.y+=1.7*g.scale.y;burst(pos,kind==="kick"?0xff8a4a:0xffe08a);const word=wordSprite(kind==="kick"?"DOR!":"POW!",kind==="kick"?"#ffb347":"#fff4c2");word.position.copy(pos);word.position.y+=.35;showReact(g,Math.random()<.5?"marah":"takut");shake=kind==="kick"?.28:.18;hitfx.style.opacity=kind==="kick"?.85:.6}
function findTarget(){const fx=Math.sin(P.rotation.y),fz=Math.cos(P.rotation.y);let best=null,score=1e9;for(const g of people){if(!g.visible)continue;const dx=g.position.x-P.position.x,dz=g.position.z-P.position.z,dist=Math.hypot(dx,dz);if(dist>3.4||dist<.05)continue;const align=(dx*fx+dz*fz)/dist;if(align<.15&&dist>1.35)continue;const s=dist-align;if(s<score){score=s;best=g}}return best}
function doStrike(){if(!playing||strike)return;setDance(false);const kind=Math.random()<.5?"punch":"kick";strike={kind,t:0,hit:false};pb.classList.add("on");const target=findTarget();if(target)hitNpc(target,kind);else{const pos=P.position.clone();pos.x+=Math.sin(P.rotation.y)*1.3;pos.z+=Math.cos(P.rotation.y)*1.3;pos.y+=kind==="kick"?1.1:1.8;burst(pos,0xfff1c4);shake=.08;hitfx.style.opacity=.35}}
pb.onpointerdown=e=>{e.preventDefault();doStrike()};pb.onclick=e=>{if(!e.detail)doStrike()};
function stepCombat(g,dt){const c=g.userData.combat;if(!c||c.t<0)return false;c.t+=dt;const fly=.42,down=1.15,up=.55;
if(c.t<fly){g.position.x+=c.vx*dt;g.position.z+=c.vz*dt;c.vx*=Math.exp(-1.6*dt);c.vz*=Math.exp(-1.6*dt);g.position.y=Math.sin(c.t/fly*Math.PI)*1.15;g.rotation.x=(c.t/fly)*1.4;g.rotation.z=Math.sin(c.t*22)*.08}
else if(c.t<fly+down){if(!c.landed){c.landed=true;const pos=g.position.clone();pos.y+=.3;burst(pos,0xd8c49a)}g.position.y=.18;g.rotation.x=1.4;g.rotation.z=0}
else if(c.t<fly+down+up){const u=(c.t-fly-down)/up;g.position.y=.18*(1-u);g.rotation.x=1.4*(1-u);g.rotation.z=0}
else{g.position.y=0;g.rotation.x=0;g.rotation.z=0;c.t=-1;return false}
return true}
function stepFx(dt){for(let i=fxBits.length-1;i>=0;i--){const o=fxBits[i],u=o.userData;u.life-=dt;if(u.kind==="bit"){o.position.addScaledVector(u.v,dt);u.v.y-=14*dt;o.rotation.x+=dt*8;o.rotation.y+=dt*6;o.material.opacity=Math.max(0,u.life/.5);o.material.transparent=true}
else if(u.kind==="ring"){const k=1+(1-Math.max(0,u.life)/.35)*2.4;o.scale.setScalar(k);o.lookAt(C.position);o.material.opacity=Math.max(0,u.life/.35)}
else if(u.kind==="word"){o.position.y+=u.vy*dt;o.material.opacity=Math.max(0,u.life/.75)}
if(u.life<=0){S.remove(o);if(o.material.map)o.material.map.dispose();o.material.dispose();if(o.geometry)o.geometry.dispose();fxBits.splice(i,1)}}
hitfx.style.opacity=Math.max(0,(+hitfx.style.opacity||0)-dt*2.4);
if(reactT>0){reactT-=dt;if(reactNpc){const p=reactNpc.position,h=new T.Vector3(p.x,p.y+3.5*reactNpc.scale.y,p.z);h.project(C);react.style.left=(h.x+1)/2*innerWidth+"px";react.style.top=(1-h.y)/2*innerHeight+"px";react.style.display=h.z<1?"block":"none"}if(reactT<=0){react.style.display="none";reactNpc=null}}}
const bub=document.createElement('div');bub.id='bub';const bn=document.createElement('b'),bt=document.createElement('span');bub.append(bn,bt);document.body.appendChild(bub);
let talk=null,talkT=0,tap=null;const ray=new T.Raycaster(),ndc=new T.Vector2(),head=new T.Vector3();
el.addEventListener('pointerdown',e=>tap={x:e.clientX,y:e.clientY});
el.addEventListener('pointerup',e=>{if(!playing||!tap||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10)return;
ndc.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(ndc,C);
const hit=ray.intersectObjects(people.filter(g=>g.visible),true)[0];if(!hit)return;let g=hit.object;while(g&&!people.includes(g))g=g.parent;if(!g)return;
talk=g;talkT=4;bn.textContent=g.userData.nama;bt.textContent=sapa[Math.floor(Math.random()*sapa.length)];
g.rotation.y=Math.atan2(P.position.x-g.position.x,P.position.z-g.position.z);const n=npcs.find(n=>n.g===g);if(n){n.target=null;n.idle=4}});
function bubble(dt){talkT-=dt;let on=talk&&talkT>0&&talk.visible&&!(reactT>0&&talk===reactNpc);if(on){head.copy(talk.position);head.y+=3.6*talk.scale.y;head.project(C);on=head.z<1;bub.style.left=(head.x+1)/2*innerWidth+'px';bub.style.top=(1-head.y)/2*innerHeight+'px'}bub.style.display=on?'block':'none'}
// objek dalam gedung disembunyikan saat dilihat dari luar
const isDalam=({x,y,z})=>(x>-13&&x<13&&z>-36&&z<18)||(x>-24&&x<=-13&&z>-4&&z<4)||(x>=13&&x<50&&z>-1&&z<29&&y>-1)||x>80;
const dalam=S.children.filter(o=>o!==P&&o!==sky&&o!==gedung&&o!==sun&&o!==sun.target&&!o.isLight&&isDalam(o.position));
for(const o of dalam)o.userData.v=o.visible;
let fc=0,ft=0;
function loop(now){const dt=Math.min((now-last)/1000,.05);last=now;
let x=jx+(keys.ArrowRight||0)-(keys.ArrowLeft||0),y=jy+(keys.ArrowDown||0)-(keys.ArrowUp||0);const n=Math.hypot(x,y),move=n>.15;
if(ride||!playing){x=y=0}if(move&&!ride&&playing){if(dance)setDance(false);if(n>1){x/=n;y/=n}const dx=x*Math.cos(yaw)+y*Math.sin(yaw),dz=-x*Math.sin(yaw)+y*Math.cos(yaw),nx=P.position.x+dx*5*dt,nz=P.position.z+dz*5*dt;
let h=walk(nx,P.position.z,P.position.y,jh);if(h!==null){P.position.x=nx;P.position.y=h}h=walk(P.position.x,nz,P.position.y,jh);if(h!==null){P.position.z=nz;P.position.y=h}P.rotation.y=turn(P.rotation.y,Math.atan2(dx,dz),1-Math.exp(-12*dt));t+=dt*9}else t=0;
vy-=20*dt;jh+=vy*dt;let sup=0;for(const o of obs)if(inside(P.position.x,P.position.z,o[0],o[1],o[2],o[3])&&Math.abs((o[4]||0)-P.position.y)<1&&o[5]&&jh>=o[5]-.3)sup=Math.max(sup,o[5]);if(jh<=sup){jh=sup;vy=0}
const w=Math.sin(t)*.65;legs[0].rotation.set(w,0,0);legs[1].rotation.set(-w,0,0);
arms.forEach((a,i)=>{a.rotation.set(i?w:-w,0,0);fore[i].rotation.set(0,0,0)});B.position.set(0,jh,0);B.rotation.set(0,0,0);Hd.rotation.set(0,0,0);
if(jh>sup+.05)arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*2.3);
for(const npc of npcs){
npc.g.userData.npc=npc;
if(stepCombat(npc.g,dt))continue;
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
for(const g of guardG)stepCombat(g,dt);
if(!playing){const phase=now*.001,pose=characters[characterIndex].pose;if(pose===0){arms[1].rotation.z=-.42+Math.sin(phase*2)*.08;fore[1].rotation.z=-.18}else if(pose===1){arms[0].rotation.z=1.25;fore[0].rotation.z=.35+Math.sin(phase*2)*.12;B.rotation.z=Math.sin(phase*1.5)*.035}else{arms[0].rotation.z=1.25;arms[1].rotation.z=-1.25;fore[0].rotation.z=.25;fore[1].rotation.z=-.25;Hd.rotation.z=Math.sin(phase*1.8)*.06}}
if(dance){dt0+=dt*2.6;const q=Math.sin(dt0),q2=Math.sin(dt0*2);
arms.forEach((a,i)=>{const s=i?1:-1,up=(q*s+1)/2;a.rotation.set(-.35,0,s*(1+up*.55));fore[i].rotation.set(-.3,0,s*(.2+up*1.3+q2*.15))});
B.position.set(q*.2,jh-.08-Math.abs(q2)*.07,0);B.rotation.set(0,q*.35,-q*.07);Hd.rotation.z=Math.sin(dt0+.9)*.22;
legs[0].rotation.set(q>0?-q*.35:0,0,-.1);legs[1].rotation.set(q<0?q*.35:0,0,.1)}
if(strike){strike.t+=dt;const k=Math.sin(Math.min(1,strike.t/.28)*Math.PI);if(strike.kind==="punch"){arms[1].rotation.set(-1.55*k,0,-.15);fore[1].rotation.x=-.55*k;B.rotation.y=.12*k}else{legs[1].rotation.set(-1.45*k,0,.08);B.rotation.x=-.18*k;arms[0].rotation.z=.35*k}if(strike.t>.42){strike=null;pb.classList.remove("on")}}
sh.position.y=sup+.02;sh.scale.setScalar(Math.max(.5,1-(jh-sup)*.2));tag.position.y=3.8+jh;
const d=6.5*Math.cos(pitch);C.position.set(P.position.x+Math.sin(yaw)*d,P.position.y+2.2+6.5*Math.sin(pitch),P.position.z+Math.cos(yaw)*d);
if(shake>0){C.position.x+=(Math.random()-.5)*shake;C.position.y+=(Math.random()-.5)*shake*.6;shake=Math.max(0,shake-dt*1.1)}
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
gedung.visible=playing&&P.position.z>20.6&&P.position.x>-31&&(P.position.x<21.5||P.position.y<-1);
for(const g of walls)g.visible=(C.position.x-g.position.x)*Math.sin(g.rotation.y)+(C.position.z-g.position.z)*Math.cos(g.rotation.y)>0&&(P.position.x-g.position.x)*Math.sin(g.rotation.y)+(P.position.z-g.position.z)*Math.cos(g.rotation.y)>-.2;
for(const o of dalam)if(gedung.visible)o.visible=false;else if(!walls.includes(o))o.visible=o.userData.v;
bubble(dt);stepFx(dt);R.render(S,C);requestAnimationFrame(loop)}
requestAnimationFrame(loop);
