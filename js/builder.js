// Rasio bidang wajah sama dengan ukuran kepala (.61 x .65) di avatar.js.
function createFaceCropper(usePhoto){
  const get=id=>document.getElementById(id);
  const dialog=get('cropDialog'),area=get('cropArea'),zoom=get('cropZoom');
  const input=get('photoFile'),status=get('photoStatus'),upload=get('uploadFace');
  const ctx=area.getContext('2d'),w=area.width,h=area.height;
  const hint=status.textContent;
  let saved=null,draft=null,drag=null;
  function draw(){
    const {image,scale}=draft;
    const factor=Math.max(w/image.width,h/image.height)*scale/100;
    const width=image.width*factor,height=image.height*factor;
    draft.x=Math.max(w-width,Math.min(0,draft.x));
    draft.y=Math.max(h-height,Math.min(0,draft.y));
    ctx.fillStyle='#c58d6c';
    ctx.fillRect(0,0,w,h);
    ctx.drawImage(image,draft.x,draft.y,width,height);
    get('scaleValue').textContent=scale+'%';
  }
  function open(state){
    draft={...state};
    zoom.value=draft.scale;
    draw();
    dialog.showModal();
  }
  upload.onclick=()=>input.click();
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file)return;
    input.value='';
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)){
      status.textContent='Pilih foto JPG, PNG, atau WebP.';
      return;
    }
    const url=URL.createObjectURL(file),image=new Image();
    upload.disabled=true;
    status.textContent='Memuat foto…';
    try{
      image.src=url;
      await image.decode();
      if(playing)return;
      const factor=Math.max(w/image.width,h/image.height);
      status.textContent=hint;
      open({image,x:(w-image.width*factor)/2,y:(h-image.height*factor)/2,scale:100});
    }catch{
      status.textContent='Foto gagal dibuka. Coba foto lain.';
    }finally{
      URL.revokeObjectURL(url);
      upload.disabled=false;
    }
  };
  zoom.oninput=()=>{
    const ratio=zoom.value/draft.scale;
    draft.x=w/2+(draft.x-w/2)*ratio;
    draft.y=h/2+(draft.y-h/2)*ratio;
    draft.scale=+zoom.value;
    draw();
  };
  area.onpointerdown=e=>{
    area.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  area.onlostpointercapture=()=>drag=null;
  area.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const rect=area.getBoundingClientRect();
    draft.x+=(e.clientX-drag.x)*w/rect.width;
    draft.y+=(e.clientY-drag.y)*h/rect.height;
    drag.x=e.clientX;drag.y=e.clientY;
    draw();
  };
  area.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    draft.x+=e.key==='ArrowRight'?4:e.key==='ArrowLeft'?-4:0;
    draft.y+=e.key==='ArrowDown'?4:e.key==='ArrowUp'?-4:0;
    draw();
  };
  get('cancelCrop').onclick=()=>dialog.close();
  dialog.onclose=()=>{draft=null;ctx.clearRect(0,0,w,h)};
  function commit(state){
    saved=state;
    get('editCrop').hidden=get('clearPhoto').hidden=!saved;
    upload.lastChild.textContent=saved?'Ganti foto':'Unggah foto';
    status.textContent=hint;
    // Salin hasil saja agar membatalkan pemotongan ulang tidak mengubah tekstur.
    usePhoto(saved?canvasTex(w,h,g=>g.drawImage(area,0,0)):null);
  }
  get('applyCrop').onclick=()=>{commit(draft);dialog.close()};
  get('editCrop').onclick=()=>open(saved);
  get('clearPhoto').onclick=()=>commit(null);
}

function createBuilder(avatar,characters){
  const get=id=>document.getElementById(id),stage=get('stage'),model=get('model');
  const tabs=[...get('categories').children],name=get('playerName');
  const styles=['Klasik','Cepak','Jambul','Bob','Cepol','Botak'];
  const clothes=['Default','Kantor','Safari','Baju Renang','Jaket','Polos'];
  const hairColors=[0x211c24,0x75412e,0xb35442,0xe3ad59,0xc3c6d7,0x7149a6,0x285383];
  const shirts=[0xaad5f5,0x168da5,0xc2ac82,0xe55754,0xf2bb48,0x8856bb,0xfaf4e7];
  const skinColors=[0xffdfbd,0xeab28a,0xc58d6c,0xa56647,0x74432f];
  const presets=[
    {name:characters[0].name,label:'Ival',hair:0,hairColor:0,shirt:0,color:0,height:170},
    {name:characters[1].name,label:'King Amru',hair:1,hairColor:0,shirt:1,color:1,height:180},
    {name:characters[2].name,label:'Rizky',hair:2,hairColor:1,shirt:2,color:2,height:175},
    {name:'Nara',label:'Nara',hair:3,hairColor:2,shirt:4,color:5,height:160},
    {name:'Bimo',label:'Bimo',hair:2,hairColor:0,shirt:0,color:4,height:185},
    {name:'Luna',label:'Luna',hair:4,hairColor:5,shirt:5,color:3,height:165}
  ].map((p,i)=>({...p,preset:i,face:i,skin:2,photo:false}));
  const faces=characters.map(c=>c.face);
  const pixelFaces=new Map();
  function getFace(state){
    if(state.photo)return photo;
    if(state.face<3)return faces[state.face];
    const key=state.face+'-'+state.skin;
    if(!pixelFaces.has(key)){
      pixelFaces.set(key,npcFace(state.face===3,state.face===4,skinColors[state.skin],state.face===5));
    }
    return pixelFaces.get(key);
  }
  const values={
    preset:presets.map(p=>p.label),face:['Ival','King Amru','Rizky','Senyum','Kacamata','Kedip'],
    hair:styles,shirt:['Titan','Kantor','Safari','Renang','Jaket','Polos']
  };
  let look={...presets[0]},tab='preset',photo=null,zoomed=false,angle=.15,drag=null;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,30);
  const keyLight=new T.DirectionalLight(0xffecd8,1.5),rim=new T.DirectionalLight(0xb9bcff,2);
  keyLight.position.set(-4,6,5);rim.position.set(3,3,-4);
  scene.environment=S.environment;
  scene.add(avatar.body,keyLight,rim,new T.HemisphereLight(0xfffaff,0xe2ccff,.88));
  model.appendChild(R.domElement);
  function frame(center,height,aspect){
    camera.top=height/2;camera.bottom=-camera.top;
    camera.right=height*aspect/2;camera.left=-camera.right;
    camera.position.set(0,center+.54,10);
    camera.lookAt(0,center,0);
    camera.updateProjectionMatrix();
  }
  function dress(state){
    avatar.dress({
      face:getFace(state),shirt:shirts[state.color],hairStyle:styles[state.hair],
      hairColor:hairColors[state.hairColor],skinColor:skinColors[state.skin]
    },clothes[state.shirt]);
  }
  const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
  function refresh(){
    dress(look);
    const scale=look.height/170;
    avatar.body.scale.set(1,scale,1);
    avatar.head.scale.y=1/scale;
    const fallback=presets[look.preset].name;
    name.placeholder=fallback;
    get('cn').textContent=name.value.trim()||fallback;
    get('height').value=look.height;
    get('heightValue').textContent=look.height+' cm';
    for(const button of document.querySelectorAll('[data-height]'))pressed(button,+button.dataset.height===look.height);
    for(const button of document.querySelectorAll('#options [data-field]')){
      const field=button.dataset.field;
      pressed(button,look[field]===+button.dataset.index&&!(field==='face'&&look.photo));
    }
    get('hair').querySelector('.palette').hidden=look.hair===5;
    get('shirt').querySelector('.palette').hidden=look.shirt===3;
  }
  function setZoom(on){
    zoomed=on;
    get('preview').classList.toggle('zoomed',on);
    pressed(get('zoom'),on);
    get('zoom').title=on?'Lihat seluruh tubuh':'Perbesar wajah';
    get('zoom').setAttribute('aria-label',get('zoom').title);
  }
  function choose(field,index){
    if(field==='preset'){
      look={...presets[index]};
      angle=.15;
    }else{
      look[field]=index;
      if(field==='face')look.photo=false;
      if(field==='shirt'&&index===2)look.color=2;
    }
    refresh();
  }
  function option(parent,field,i){
    const button=document.createElement('button');
    button.dataset.field=field;
    button.dataset.index=i;
    button.onclick=()=>choose(field,i);
    parent.appendChild(button);
    return button;
  }
  const glow=['#487db2','#388a91','#a57952','#975da2','#ac714c','#7255b2'];
  for(const [field,labels] of Object.entries(values)){
    const grid=field==='preset'?get(field):get(field).querySelector('.choices');
    labels.forEach((label,i)=>{
      const button=option(grid,field,i),canvas=document.createElement('canvas');
      canvas.width=canvas.height=192;
      const caption=document.createElement('span');
      caption.textContent=label;
      if(field==='preset')button.style.setProperty('--glow',glow[i]);
      button.append(canvas,caption);
    });
  }
  function palette(id,field,colors,names){
    const parent=get(id).querySelector('.palette');
    colors.forEach((color,i)=>{
      const button=option(parent,field,i);
      button.style.background='#'+color.toString(16).padStart(6,'0');
      button.title=names[i];
      button.setAttribute('aria-label',parent.getAttribute('aria-label')+' '+names[i]);
    });
  }
  palette('hair','hairColor',hairColors,['hitam','cokelat','merah','pirang','perak','ungu','biru']);
  palette('shirt','color',shirts,['biru','toska','krem','merah','kuning','ungu','putih']);
  palette('body','skin',skinColors,['krem','persik','sawo matang','cokelat','cokelat tua']);

  // Potret pilihan memakai model dan pencahayaan yang sama dengan pratinjau.
  // Render sekali ke kanvas kecil, lalu kembalikan model untuk pratinjau interaktif.
  function thumbnails(){
    if(playing)return;
    R.setSize(192,192,false);
    avatar.body.scale.setScalar(1);avatar.head.scale.setScalar(1);
    avatar.body.rotation.y=.14;
    avatar.head.rotation.set(0,0,0);avatar.torso.rotation.set(0,0,0);
    walkPose(avatar,0,0);
    for(const canvas of document.querySelectorAll('.choices canvas')){
      const {field,index}=canvas.parentNode.dataset,i=+index;
      let state=presets[i];
      if(field==='shirt')state={...presets[0],shirt:i,color:[0,6,2,0,5,3][i]};
      if(field==='hair')state={...presets[3],hair:i,hairColor:1};
      if(field==='face')state={...state,hair:5};
      dress(state);
      if(field==='shirt')frame(1.86,1.55,1);
      else if(field==='preset')frame(2.72,2,1);
      else if(field==='face')frame(2.98,.92,1);
      else frame(3.08,1.29,1);
      R.render(scene,camera);
      canvas.getContext('2d').drawImage(R.domElement,0,0,192,192);
    }
    refresh();
    resize();
  }
  function resize(){
    R.setSize(model.clientWidth,model.clientHeight,false);
    paintStudio();
  }
  const observer=new ResizeObserver(()=>{if(!playing)resize()});
  observer.observe(model);observer.observe(get('home'));
  paintPodium();
  refresh();

  tabs.forEach(button=>button.onclick=()=>{
    tab=button.dataset.tab;
    for(const item of tabs){
      const active=item===button;
      pressed(item,active);
      get(item.dataset.tab).hidden=!active;
    }
    setZoom(tab==='face'||tab==='hair');
    angle=.15;
  });
  get('zoom').onclick=()=>setZoom(!zoomed);
  get('turnLeft').onclick=()=>angle-=Math.PI/4;
  get('turnRight').onclick=()=>angle+=Math.PI/4;
  stage.onpointerdown=e=>{
    if(e.target.closest('button'))return;
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,id:e.pointerId};
  };
  stage.onpointermove=e=>{
    if(drag&&drag.id===e.pointerId){
      angle+=(e.clientX-drag.x)*.018;
      drag.x=e.clientX;
    }
  };
  stage.onlostpointercapture=()=>drag=null;
  get('height').oninput=e=>choose('height',+e.target.value);
  for(const button of document.querySelectorAll('[data-height]'))button.onclick=()=>choose('height',+button.dataset.height);
  get('resetLook').onclick=()=>choose('preset',look.preset);
  get('randomLook').onclick=()=>{
    const pick=list=>Math.floor(Math.random()*list.length);
    look={...look,face:pick(presets),photo:false,hair:pick(styles),
      hairColor:pick(hairColors),shirt:pick(clothes),color:pick(shirts),height:150+Math.floor(Math.random()*41)};
    refresh();
  };
  name.oninput=refresh;
  addEventListener('keydown',e=>{
    if(playing||get('cropDialog').open||e.target.tagName==='INPUT'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    if(tab==='body'){
      choose('height',Math.max(145,Math.min(195,look.height+(e.key==='ArrowLeft'?-1:1))));
      return;
    }
    const field=tab,n=values[field].length;
    choose(field,(look[field]+n+(e.key==='ArrowLeft'?-1:1))%n);
  });
  createFaceCropper(texture=>{
    photo?.dispose();
    photo=texture;
    look.photo=!!texture;
    angle=0;
    refresh();
  });

  function render(now){
    const time=now*.001,scale=avatar.body.scale.y;
    const aspect=model.clientWidth/Math.max(model.clientHeight,1);
    const height=Math.max(4.2,2.1/aspect);
    if(zoomed)frame(2.64*scale+.12,Math.max(2.05,1.9/aspect),aspect);
    else frame(height/2-.06,height,aspect);
    walkPose(avatar,0,0);
    avatar.body.rotation.y=angle;
    avatar.torso.rotation.y=.09*Math.sin(time);
    avatar.head.rotation.y=-avatar.torso.rotation.y*.7;
    avatar.head.rotation.z=.03*Math.sin(time*1.7);
    R.render(scene,camera);
  }
  function finish(){
    observer.disconnect();
    document.body.appendChild(R.domElement);
    avatar.body.rotation.y=0;
    P.add(avatar.body);
    return {name:get('cn').textContent,characterIndex:look.face%characters.length};
  }
  return {render,finish,thumbnails};
}
