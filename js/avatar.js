// Profil melintang dari bawah ke atas: tinggi, lebar, tebal, geser Z, intensitas warna.
const avatarGeometry=new Map();
function profileGeometry(rows){
  const key=JSON.stringify(rows);
  if(avatarGeometry.has(key))return avatarGeometry.get(key);
  const vertices=[],colors=[],indices=[],sides=10;
  rows.forEach(([y,w,d,offset=0,shade=1],i)=>{
    for(let j=0;j<sides;j++){
      const angle=(j+.5)*2*Math.PI/sides;
      vertices.push(w*.5*Math.sin(angle),y,d*.5*Math.cos(angle)+offset);
      colors.push(shade,shade,shade);
      if(!i)continue;
      const a=(i-1)*sides+j,b=(i-1)*sides+(j+1)%sides;
      indices.push(a,b,a+sides, b,b+sides,a+sides);
    }
  });
  const top=(rows.length-1)*sides;
  for(let j=1;j<sides-1;j++)indices.push(0,j+1,j,top,top+j,top+j+1);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  avatarGeometry.set(key,geometry);
  return geometry;
}
function avatarShape(parent,material,rows,x=0,z=0){
  const part=new T.Mesh(profileGeometry(rows),material);
  part.position.set(x,0,z);
  part.castShadow=part.receiveShadow=true;
  parent.add(part);
  return part;
}
const avatarFabric=color=>new T.MeshStandardMaterial({
  color:col(color),vertexColors:true,flatShading:true,roughness:.86,envMapIntensity:.32
});

// Sablon depan dan belakang kaus Titan.
let jerseyPrint;
function jerseyMaterial(){
  if(!jerseyPrint)jerseyPrint=new T.MeshStandardMaterial({map:canvasTex(256,256,g=>{
    g.fillStyle='#162137';g.textAlign='center';
    g.font='900 62px Arial';g.fillText('TITAN',128,52);
    g.font='900 205px Arial';g.fillText('01',128,230);
    g.strokeStyle='#fff2ce';g.lineWidth=5;g.strokeText('01',128,230);
  }),transparent:true,depthWrite:false,roughness:.95});
  return jerseyPrint;
}

function createAvatar(face){
  function joint(parent,x,y,z){
    const node=new T.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
  }
  const skin=avatarFabric(0xc58d6c),tee=avatarFabric(0xffffff),pants=avatarFabric(0x354963);
  const white=avatarFabric(0xfaf4e7),navy=avatarFabric(0x1c2433),brass=avatarFabric(0xedb94e);
  const legLength=.672,body=new T.Group(),hipHeight=1.5,torso=joint(body,0,hipHeight,0);
  const head=joint(torso,0,1.14,0),arms=[],fore=[],legs=[],knees=[],ankles=[];
  const dressed=[],collars=[],street=[],office=[],safari=[],swim=[];
  const sk=new T.MeshStandardMaterial({color:col(0xc58d6c),roughness:.85,envMapIntensity:.28});
  const portrait=new T.MeshBasicMaterial({map:face,color:0xeeeeee,toneMapped:false});
  box(.61,.65,.57,[sk,sk,sk,sk,portrait,sk],0,.35,0,head);
  for(const s of [-1,1])box(.052,.15,.1,sk,s*.32,.303,.001,head);

  // Bangun tiap gaya sekali, hanya saat pertama dipilih oleh karakter ini.
  const hair=new T.MeshStandardMaterial({roughness:.88,envMapIntensity:.28}),styles=new Map();
  function styleHair(style,color){
    hair.color.copy(col(color));
    for(const [id,group] of styles)group.visible=id===style;
    if(styles.has(style)||style==='Botak')return;
    const group=joint(head,0,0,0);
    styles.set(style,group);
    const lock=(w,h,d,x,y,z,r=0)=>box(w,h,d,hair,x,y,z,group).rotation.z=r;
    const short=style==='Cepak',bob=style==='Bob';
    lock(.65,short?.072:.135,.62,0,short?.682:.71,-.01);
    lock(.64,bob?.87:.48,.1,0,bob?.25:.435,-.276);
    for(const s of [-1,1]){
      lock(.045,short?.17:.265,.52,s*.312,short?.58:.534,-.037);
      if(bob){
        lock(.11,.72,.56,s*.336,.35,-.016);
        lock(.08,.47,.11,s*.315,.365,.268,s*.05);
      }
    }
    if(style==='Cepol'){
      lock(.38,.255,.39,0,.874,-.107,.08);
      lock(.28,.092,.29,0,.986,-.107,-.08);
      lock(.42,.111,.14,-.13,.656,.255,.19);
      lock(.244,.12,.14,.186,.64,.253,-.32);
    }else if(style==='Jambul'){
      for(let i=0;i<4;i++)lock(.167,.212+i*.033,.36,-.228+i*.15,.758+i*.016,.158,-.39);
    }else if(!short){
      for(const [x,y,w,h,r] of [[-.212,.64,.215,.115,.18],[0,.665,.25,.108,-.25],[.205,.655,.22,.112,-.12]]){
        lock(w,h,.1,x,y,.267,r);
      }
    }
  }
  avatarShape(torso,skin,[[.93,.37,.32],[1.1,.245,.265],[1.26,.25,.29]]);
  swim.push(avatarShape(torso,skin,[
    [-.06,.54,.39],[.36,.52,.36],[.64,.66,.43],[.85,.78,.48,.016],[.99,.8,.37],[1.08,.32,.3]
  ]));
  dressed.push(avatarShape(torso,tee,[
    [-.045,.755,.573,0,.64],[-.022,.765,.574],[.055,.728,.535],[.12,.732,.51,0,.83],
    [.24,.68,.46],[.49,.706,.48],[.83,.839,.53,.012],[.976,.89,.44],[1.067,.395,.334]
  ]));
  street.push(avatarShape(torso,navy,[[1.04,.436,.365],[1.09,.36,.33]]));
  for(const s of [-1,1]){
    const logo=new T.Mesh(new T.PlaneGeometry(.42,.41),jerseyMaterial());
    logo.position.set(0,.553,s*.268+.01);
    logo.rotation.set(-s*.115,s<0?Math.PI:0,0);
    torso.add(logo);street.push(logo);
    const chain=box(.022,.346,.025,0xc2a25a,s*.088,.93,.258,torso);
    chain.rotation.z=-s*.53;
    chain.rotation.x=-.23;
    street.push(chain);
    const strap=box(.036,.625,.03,0xd6262c,s*.092,.749,.271,torso);
    strap.rotation.z=-s*.3;
    office.push(strap);
    const collar=box(.19,.093,.08,0xe5dccb,s*.14,1.006,.2,torso);
    collar.rotation.z=s*.43;
    collars.push(collar);
    const pocket=joint(torso,s*.2,.697,.222);
    pocket.rotation.y=s*.43;
    box(.203,.212,.038,0xa8966d,0,0,0,pocket);
    box(.219,.061,.05,0x826f4d,0,.087,.008,pocket);
    box(.027,.027,.02,0xc2a25a,0,.075,.04,pocket);
    safari.push(pocket);
  }
  street.push(box(.067,.088,.032,0xc2a25a,0,.766,.284,torso));
  office.push(box(.174,.227,.035,0xffffff,0,.35,.255,torso),box(.12,.072,.017,0x627a95,0,.386,.28,torso));
  dressed.push(avatarShape(body,pants,[[1.29,.58,.398],[1.43,.653,.447],[1.535,.597,.396]]));
  swim.push(avatarShape(body,navy,[[1.295,.605,.42],[1.42,.637,.45],[1.55,.576,.422]]));
  const scarf=joint(torso,0,0,0),ribbons=[];
  avatarShape(scarf,brass,[[-.02,.781,.597],[.124,.775,.572]]);
  for(const s of [-1,1]){
    const arm=joint(torso,s*.436,.908,0),elbow=joint(arm,0,-.517,0);
    arms.push(arm);fore.push(elbow);
    avatarShape(arm,skin,[
      [-.576,.178,.185],[-.45,.19,.216],[-.33,.237,.255,.012],[-.16,.227,.256],[0,.258,.282],[.102,.14,.175]
    ]);
    dressed.push(avatarShape(arm,tee,[[-.36,.294,.316,0,.66],[-.31,.303,.33],[-.07,.319,.357],[.06,.29,.31],[.114,.16,.217]]));
    street.push(avatarShape(arm,navy,[[-.322,.311,.334],[-.296,.315,.342]]));
    avatarShape(elbow,skin,[
      [-.482,.138,.139,.017],[-.364,.153,.17],[-.171,.208,.229],[-.046,.193,.204],[.035,.167,.182]
    ]);
    avatarShape(elbow,skin,[[-.664,.133,.15,.045,.76],[-.608,.16,.199,.041],[-.503,.164,.196,.039],[-.444,.134,.143,.018]]);
    avatarShape(elbow,skin,[[-.588,.077,.089,.12],[-.5,.086,.099,.1]],-s*.047);
    if(s===1){
      dressed.push(avatarShape(elbow,navy,[[-.435,.171,.176,.016],[-.355,.179,.19,.016]]));
      dressed.push(box(.044,.101,.097,0xc2a25a,.087,-.393,.016,elbow));
    }
    const thigh=joint(body,s*.176,hipHeight,0),knee=joint(thigh,0,-legLength,0),ankle=joint(knee,0,-legLength,0);
    const ribbon=box(.154,.784,.038,0xd18f25,s*.066,-.356,.287,thigh);
    ribbon.rotation.x=-.076;
    ribbon.visible=false;
    ribbons.push(ribbon);
    legs.push(thigh);knees.push(knee);ankles.push(ankle);
    dressed.push(avatarShape(thigh,pants,[
      [-.762,.303,.354,.023,.61],[-.656,.348,.396,.011],[-.586,.32,.365,0,.8],[-.33,.377,.421],[-.16,.345,.398],[-.088,.291,.344],[-.028,.222,.278]
    ]));
    dressed.push(avatarShape(knee,pants,[
      [-.608,.343,.37,0,.64],[-.553,.379,.406],[-.474,.329,.364,0,.72],[-.406,.34,.373],
      [-.192,.314,.379,-.02],[-.082,.351,.387,.019,.72],[.053,.312,.364]
    ]));
    swim.push(avatarShape(thigh,navy,[[-.51,.359,.39],[-.19,.356,.423],[0,.322,.393]]));
    swim.push(avatarShape(thigh,brass,[[-.493,.362,.399],[-.452,.362,.406]]));
    swim.push(avatarShape(thigh,skin,[[-.737,.209,.237],[-.636,.227,.262],[-.433,.273,.303]]));
    swim.push(avatarShape(knee,skin,[[-.741,.155,.189],[-.42,.176,.212],[-.223,.244,.273,-.032],[.039,.211,.223]]));
    swim.push(avatarShape(ankle,skin,[[-.156,.214,.419,.106],[-.089,.224,.444,.107],[.003,.159,.233]]));
    dressed.push(avatarShape(ankle,white,[[-.156,.318,.55,.082],[-.079,.32,.56,.082],[-.028,.311,.521,.074],[.11,.279,.355,-.01]]));
    dressed.push(avatarShape(ankle,navy,[[-.101,.329,.569,.08],[-.069,.327,.568,.08]]));
    dressed.push(box(.16,.035,.031,0x354963,0,-.008,.254,ankle));
  }
  scarf.visible=false;
  let jacket;
  function dress(character,costume){
    const {hairStyle='Klasik',hairColor=0x211c20,skinColor=0xc58d6c}=character;
    styleHair(hairStyle,hairColor);
    skin.color.copy(col(skinColor));
    sk.color.copy(skin.color);
    if(!jacket&&costume==='Jaket'){
      jacket=[avatarShape(torso,navy,[[.96,.84,.54,-.08],[1.15,.79,.6,-.104],[1.24,.62,.58,-.124]])];
      for(const s of [-1,1]){
        jacket.push(box(.025,.31,.03,0xffffff,s*.121,.87,.271,torso));
        const pocket=box(.22,.132,.042,0x1c2433,s*.176,.206,.234,torso);
        pocket.rotation.y=s*.39;
        jacket.push(pocket);
      }
      for(const elbow of fore)jacket.push(avatarShape(elbow,tee,[[-.434,.19,.19],[-.37,.224,.223],[-.12,.255,.27],[.08,.25,.27]]));
      for(const arm of arms)jacket.push(avatarShape(arm,tee,[[-.56,.25,.27],[-.3,.278,.29]]));
    }
    if(jacket)for(const part of jacket)part.visible=costume==='Jaket';
    portrait.map=character.face;
    tee.color.copy(col(character.shirt??0xc2ac82));
    pants.color.copy(col(costume==='Safari'?0x897758:costume==='Security'?0x1d2535:costume==='Kantor'?0x24262e:0x405b7b));
    white.color.copy(col(costume==='Security'?0x222127:0xfaf4e7));
    for(const part of dressed)part.visible=costume!=='Baju Renang';
    for(const part of street)part.visible=costume==='Default';
    for(const part of office)part.visible=costume==='Kantor';
    for(const part of safari)part.visible=costume==='Safari';
    for(const part of swim)part.visible=costume==='Baju Renang';
    for(const part of collars)part.visible=costume==='Safari'||costume==='Kantor';
  }
  // Invers kinematik untuk dua ruas sama panjang, telapak kaki sejajar lantai.
  function step(i,x,rise,z){
    const vertical=2*legLength-rise;
    const spread=Math.atan2(x,vertical);
    const pitch=-Math.atan2(z,Math.hypot(vertical,x));
    const half=Math.acos(Math.min(1,Math.hypot(x,vertical,z)/(2*legLength)));
    legs[i].rotation.set(pitch-half,0,spread,'ZXY');
    knees[i].rotation.x=2*half;
    ankles[i].rotation.set(-pitch-half,(i?1:-1)*.08,-spread,'XZY');
  }
  function showScarf(on){
    scarf.visible=on;
    for(const ribbon of ribbons)ribbon.visible=on;
  }
  return {body,torso,head,arms,fore,legs,showScarf,dress,step};
}

function walkPose(avatar,time,amount,run=0){
  const {body,torso,head,arms,fore}=avatar;
  const stride=Math.sin(time)*amount;
  // Saat berlari, pinggul turun ketika menapak dan naik saat kedua kaki melayang.
  const walkDrop=.012+.094*stride*stride,runDrop=.11-.18*stride*stride;
  const drop=(walkDrop+(runDrop-walkDrop)*run)*amount;
  body.position.y-=drop*body.scale.y;
  torso.rotation.y=-(.125+.085*run)*stride;
  if(run){
    torso.rotation.x=.22*run;
    head.rotation.x=-.16*run;
  }
  for(let i=0;i<2;i++){
    const s=i?1:-1,lift=Math.max(0,s*Math.cos(time))*amount;
    const forward=s*stride;
    const rise=drop+(.23+.33*run)*lift+.34*run*Math.max(0,-forward)**2;
    avatar.step(i,s*.048,rise,(.48+.26*run)*forward);
    arms[i].rotation.set((.52+.34*run)*forward+.32*run,0,s*.136);
    fore[i].rotation.set(-.24-.45*amount-.64*run,0,-s*.05);
  }
}
