// Upgrade visual lingkungan. Tidak mengubah gameplay maupun karakter.
(()=>{
// Tangent-space normal map dari height canvas yang sudah ada (material tetap GGX / MeshStandardMaterial)
const cache=new Map();
function normalDari(tex){
  if(!cache.has(tex.image)){
    const w=tex.image.width,h=tex.image.height,src=tex.image.getContext('2d').getImageData(0,0,w,h).data;
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d'),out=g.createImageData(w,h),at=(x,y)=>src[(((y+h)%h)*w+(x+w)%w)*4]/255;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const dx=(at(x-1,y)-at(x+1,y))*2,dy=(at(x,y+1)-at(x,y-1))*2,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;
      out.data.set([(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],i);
    }
    g.putImageData(out,0,0);cache.set(tex.image,c);
  }
  const t=new T.CanvasTexture(cache.get(tex.image));
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.copy(tex.repeat);return t;
}
// Karakter dikunci: materialnya tidak disentuh. Sisanya dianggap lingkungan.
const chars=[P,...npcs.map(n=>n.g),...guardG];S.traverse(o=>{if(o.userData.karakter)chars.push(o)});
const isiKarakter=new Set(),matKarakter=new Set();
for(const c of chars)c.traverse(o=>{isiKarakter.add(o);if(o.isMesh){o.layers.enable(1);for(const m of [].concat(o.material))matKarakter.add(m)}});
const lingkungan=[];S.traverse(o=>{if(o.isMesh&&!isiKarakter.has(o))lingkungan.push(o)});
// detail plester halus untuk permukaan polos (normal + GGX roughness)
const bintik=document.createElement('canvas');bintik.width=bintik.height=128;{const g=bintik.getContext('2d');g.fillStyle='#d0d0d0';g.fillRect(0,0,128,128);
for(let i=0;i<1400;i++){const v=170+Math.random()*85|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*128,Math.random()*128,2,2)}}
const dasar=new T.CanvasTexture(bintik);dasar.wrapS=dasar.wrapT=T.RepeatWrapping;const polosN=normalDari(dasar);
const salinan=new Map(),sudah=new Set();
function olah(m){
  if(matKarakter.has(m)){if(!salinan.has(m))salinan.set(m,m.clone());m=salinan.get(m);}
  if(sudah.has(m)||!m.isMeshStandardMaterial)return m;sudah.add(m);
  if(m.bumpMap&&m.bumpMap.image&&m.bumpMap.image.getContext){m.normalMap=normalDari(m.bumpMap);m.normalScale.set(.35,.35);m.bumpMap=null;}
  else if(!m.map&&!m.normalMap&&!m.transparent&&m.metalness<.5){m.normalMap=polosN;m.normalScale.set(.12,.12);m.roughnessMap=dasar;}
  m.envMapIntensity=Math.max(m.envMapIntensity,1.1);m.needsUpdate=true;return m;
}
for(const o of lingkungan)o.material=Array.isArray(o.material)?o.material.map(olah):olah(o.material);
// contact shadow lembut di bawah kaki
const bk=document.createElement('canvas');bk.width=bk.height=64;{const g=bk.getContext('2d'),r=g.createRadialGradient(32,32,4,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,64,64)}
const bayang=new T.MeshBasicMaterial({color:0,alphaMap:new T.CanvasTexture(bk),transparent:true,opacity:.45,depthWrite:false});
for(const c of chars){const lama=c.children.find(o=>o.isMesh&&o.geometry.type==='CircleGeometry');
  if(lama){lama.material=bayang;lama.layers.disable(1);}
  else{const d=new T.Mesh(new T.CircleGeometry(.7,24),bayang);d.rotation.x=-Math.PI/2;d.position.y=.02;c.add(d);}}
// Three-point lighting: matahari di game.js = key, ditambah fill dan rim tanpa bayangan
const fill=new T.DirectionalLight(0x9db8ff,.18);fill.position.set(-8,5,6);
const rim=new T.DirectionalLight(0xffd9a0,.28);rim.position.set(2,7,-10);
S.add(fill,rim);
// Depth of field ringan: satu pass, fokus di karakter pemain
const raw=R.render.bind(R),ukuran=new T.Vector2();
let dof=R.capabilities.isWebGL2,target=null,frame=0,mulai=performance.now();
const mask=new T.WebGLRenderTarget(1,1),putih=new T.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false});
const quadScene=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const u={karakter:{value:mask.texture},warna:{value:null},dalam:{value:null},px:{value:new T.Vector2()},fokus:{value:8},near:{value:.1},far:{value:200}};
quadScene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D warna,dalam,karakter;uniform vec2 px;uniform float fokus,near,far;varying vec2 v;
void main(){float z=texture2D(dalam,v).x*2.-1.;float jarak=2.*near*far/(far+near-z*(far-near));
float r=clamp((jarak-fokus-5.)/25.,0.,1.)*3.;vec4 c=texture2D(warna,v);r*=1.-step(.5,texture2D(karakter,v).r);
if(r>.2){for(int i=0;i<8;i++){float a=float(i)*.785398;c+=texture2D(warna,v+vec2(cos(a),sin(a))*px*r);}c/=9.;}
gl_FragColor=c;}`})));
function siapkan(){
  R.getDrawingBufferSize(ukuran);
  if(target&&target.width===ukuran.x&&target.height===ukuran.y)return;
  if(target){target.depthTexture.dispose();target.dispose();}
  mask.setSize(ukuran.x>>1,ukuran.y>>1);target=new T.WebGLRenderTarget(ukuran.x,ukuran.y);
  target.texture.encoding=R.outputEncoding;
  target.depthTexture=new T.DepthTexture(ukuran.x,ukuran.y,T.UnsignedIntType);
  u.warna.value=target.texture;u.dalam.value=target.depthTexture;u.px.value.set(1/ukuran.x,1/ukuran.y);
}
R.render=(scene,cam)=>{
  // matikan DOF otomatis kalau FPS rendah
  if(dof&&++frame===180){if(180000/(performance.now()-mulai)<40)dof=false;frame=0;mulai=performance.now();}
  if(!dof||scene!==S){raw(scene,cam);return;}
  siapkan();u.fokus.value=cam.position.distanceTo(P.position);u.near.value=cam.near;u.far.value=cam.far;
  R.setRenderTarget(target);raw(scene,cam);
  const lapis=cam.layers.mask,auto=R.shadowMap.autoUpdate;cam.layers.set(1);S.overrideMaterial=putih;R.shadowMap.autoUpdate=false;
  R.setRenderTarget(mask);raw(scene,cam);cam.layers.mask=lapis;S.overrideMaterial=null;R.shadowMap.autoUpdate=auto;R.setRenderTarget(null);raw(quadScene,quadCam);
};
// Debug lingkungan saja: G = wireframe, U = UV checker, F = DOF
const garis=new T.MeshBasicMaterial({color:0x2affc6,wireframe:true});
const kc=document.createElement('canvas');kc.width=kc.height=64;{const g=kc.getContext('2d');for(let i=0;i<64;i++){g.fillStyle=(i+(i>>3))%2?'#222':'#e33ea8';g.fillRect((i%8)*8,(i>>3)*8,8,8)}}
const kotak=new T.MeshBasicMaterial({map:new T.CanvasTexture(kc)});
const asli=new Map();let mode=null;
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT')return;
  if(e.key==='f')dof=!dof&&R.capabilities.isWebGL2;
  if(e.key!=='g'&&e.key!=='u')return;
  mode=mode===e.key?null:e.key;
  for(const o of lingkungan){if(!asli.has(o))asli.set(o,o.material);o.material=mode==='g'?garis:mode==='u'?kotak:asli.get(o);}
});
})();
