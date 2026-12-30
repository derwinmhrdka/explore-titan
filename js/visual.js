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
const sudah=new Set();
S.traverse(o=>{for(const m of [].concat(o.material||[])){
  if(sudah.has(m)||!m.bumpMap||!m.bumpMap.image||!m.bumpMap.image.getContext)continue;
  sudah.add(m);m.normalMap=normalDari(m.bumpMap);m.normalScale.set(.35,.35);m.bumpMap=null;m.needsUpdate=true;
}});
// Three-point lighting: matahari di game.js = key, ditambah fill dan rim tanpa bayangan
const fill=new T.DirectionalLight(0x9db8ff,.18);fill.position.set(-8,5,6);
const rim=new T.DirectionalLight(0xffd9a0,.28);rim.position.set(2,7,-10);
S.add(fill,rim);
// Depth of field ringan: satu pass, fokus di karakter pemain
const raw=R.render.bind(R),ukuran=new T.Vector2();
let dof=R.capabilities.isWebGL2,wire=false,target=null,frame=0,mulai=performance.now();
const quadScene=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const u={warna:{value:null},dalam:{value:null},px:{value:new T.Vector2()},fokus:{value:8},near:{value:.1},far:{value:200}};
quadScene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`uniform sampler2D warna,dalam;uniform vec2 px;uniform float fokus,near,far;varying vec2 v;
void main(){float z=texture2D(dalam,v).x*2.-1.;float jarak=2.*near*far/(far+near-z*(far-near));
float r=clamp((jarak-fokus-5.)/25.,0.,1.)*3.;vec4 c=texture2D(warna,v);
if(r>.2){for(int i=0;i<8;i++){float a=float(i)*.785398;c+=texture2D(warna,v+vec2(cos(a),sin(a))*px*r);}c/=9.;}
gl_FragColor=c;}`})));
function siapkan(){
  R.getDrawingBufferSize(ukuran);
  if(target&&target.width===ukuran.x&&target.height===ukuran.y)return;
  if(target){target.depthTexture.dispose();target.dispose();}
  target=new T.WebGLRenderTarget(ukuran.x,ukuran.y);
  target.texture.encoding=R.outputEncoding;
  target.depthTexture=new T.DepthTexture(ukuran.x,ukuran.y,T.UnsignedIntType);
  u.warna.value=target.texture;u.dalam.value=target.depthTexture;u.px.value.set(1/ukuran.x,1/ukuran.y);
}
R.render=(scene,cam)=>{
  // matikan DOF otomatis kalau FPS rendah
  if(dof&&++frame===180){if(180000/(performance.now()-mulai)<40)dof=false;frame=0;mulai=performance.now();}
  if(!dof||scene!==S){raw(scene,cam);return;}
  siapkan();u.fokus.value=cam.position.distanceTo(P.position);u.near.value=cam.near;u.far.value=cam.far;
  R.setRenderTarget(target);raw(scene,cam);R.setRenderTarget(null);raw(quadScene,quadCam);
};
// Debug: G = wireframe, F = DOF on/off
const garis=new T.MeshBasicMaterial({color:0x2affc6,wireframe:true});
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT')return;
  if(e.key==='g'){wire=!wire;S.overrideMaterial=wire?garis:null;}
  if(e.key==='f')dof=!dof&&R.capabilities.isWebGL2;
});
})();
