// Konser berada di panggung Titan Theater. Semua pose memakai jam lagu yang sama.
function createConcert(){
  const {cx,interior}=ground.theater;
  const stage=new T.Group();
  stage.position.set(cx,1,-40);
  interior.add(stage);
  const black=0x191425,steel=0xb9bec4,brass=0xf5b845,white=0xfff5e1;
  const V=T.Vector3,up=new V(0,1,0);
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function round(parent,r,h,color,x,y,z){
    const m=new T.Mesh(new T.CylinderGeometry(r,r,h,20),mat(color));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  // Hubungkan dua titik sendi untuk lengan dan stik drum.
  const delta=new V();
  function connect(mesh,a,b){
    delta.subVectors(b,a);
    mesh.scale.y=delta.length();
    mesh.quaternion.setFromUnitVectors(up,delta.normalize());
    mesh.position.lerpVectors(a,b,.5);
  }
  function musician(x,z,jacket,hairColor,skinColor,seated=false){
    const g=group(stage,x,0,z);
    const body=group(g),head=group(body,0,seated?2.66:2.95,0);
    head.scale.setScalar(.69);
    const hands=[],limbs=[];
    const cloth=avatarFabric(jacket),denim=avatarFabric(black),skin=avatarFabric(skinColor);
    const base=seated?1.12:1.4;
    for(const side of [-1,1]){
      const px=side*.218;
      if(seated){
        avatarShape(g,denim,[[1.04,.32,.94],[1.36,.345,.91]],px,.38);
        avatarShape(g,denim,[[.11,.32,.358],[1.25,.34,.372]],px,.72);
      }else{
        avatarShape(g,denim,[
          [.11,.35,.35],[.21,.384,.44],[.31,.35,.416],[.74,.369,.411,.025],
          [.82,.338,.398,.026,.68],[1.15,.405,.461],[1.526,.416,.435]
        ],px).rotation.z=side*.039;
      }
      avatarShape(g,avatarFabric(white),[[0,.356,.621],[.136,.343,.612],[.205,.318,.446,-.063]],px,seated?.8:.08);
      box(.044,1,.036,brass,side*.222,base+.525,.259,body);
      box(.12,.19,.05,black,side*.2,.01,.464,head);
      box(.06,.065,.02,white,side*.2,.055,.496,head);
      box(.11,.46,.79,hairColor,side*.49,.23,-.04,head);
      box(.13,.21,.14,skinColor,side*.5,-.07,.04,head);
      const shoulder=new V(side*.437,base+.937,0);
      const sleeve=avatarShape(body,cloth,[[-.59,.258,.286],[.29,.31,.338],[.52,.304,.326],[.654,.18,.21]]);
      const arm=avatarShape(body,skin,[[-.566,.208,.217],[-.27,.224,.236],[.49,.151,.161]]);
      const hand=avatarShape(body,skin,[[-.128,.17,.184],[.046,.215,.217],[.121,.18,.171]]);
      hands.push(hand);
      limbs.push((elbow,wrist)=>{
        connect(sleeve,shoulder,elbow);connect(arm,elbow,wrist);
        hand.position.copy(wrist);
      });
    }
    avatarShape(body,cloth,[
      [base-.063,.812,.524],[base+.11,.821,.544],[base+.37,.731,.512],
      [base+.853,.862,.561],[base+1.003,.913,.483],[base+1.088,.349,.331]
    ]);
    box(.42,1.014,.04,black,0,base+.521,.255,body);
    box(.144,.099,.046,brass,0,base+.063,.287,body);
    avatarShape(body,skin,[[base+1.039,.31,.31],[base+1.32,.25,.261]]);
    box(.94,1,.89,skinColor,0,0,0,head);
    box(1.11,.34,1,hairColor,0,.52,-.025,head);
    box(.54,.2,.14,hairColor,-.21,.34,.437,head).rotation.z=.18;
    const mouth=box(.23,.08,.04,0x521e2f,0,-.24,.45,head);
    const shade=new T.Mesh(new T.CircleGeometry(.66,24),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.26,depthWrite:false}));
    shade.rotation.x=-H;shade.position.y=.015;g.add(shade);
    return {g,body,head,hands,limbs,mouth};
  }

  // Vokalis dan mikrofon genggam.
  const singer=musician(0,-.85,0xe24a58,0x3e1f32,0xc77e50);
  const mic=group(singer.hands[0]);mic.rotation.z=-.45;mic.rotation.x=-.31;
  round(mic,.072,.59,black,0,.03,0);
  round(mic,.093,.065,brass,0,.26,0);
  round(mic,.146,.22,steel,0,.39,0);
  for(const side of [-1,1]){
    box(.18,.89,.58,0x3e1f32,.46*side,-.1,-.18,singer.head);
    round(singer.head,.058,.16,brass,side*.53,-.23,.18);
  }
  box(.64,.3,.73,0x3e1f32,.14,.69,-.1,singer.head).rotation.z=-.18;
  function sing(phase,bounce){
    const sway=Math.sin(phase/2),wave=Math.sin(phase/4);
    singer.body.position.set(.1*sway,-.09*bounce,0);
    singer.body.rotation.z=.052*sway;
    singer.head.rotation.set(-.08+.08*bounce,.22*Math.sin(phase/8),-.085*sway);
    singer.mouth.scale.y=.45+2.25*Math.abs(Math.sin(phase*.75)*Math.cos(phase*.25));
    singer.limbs[0](new V(-.67,1.93,.41),new V(-.27,2.4,.558));
    singer.limbs[1](new V(.91,2.21+.32*wave,.25),new V(1.28,2.38+.77*wave,.51+.22*sway));
  }

  // Gitar solid-body, leher, fret, senar dan pasak.
  const guitarist=musician(-6.1,-.35,0x3674b9,0x20192a,0xdba173);
  guitarist.g.rotation.y=.18;
  const guitar=group(guitarist.body,-.29,1.614,.61);
  const outline=new T.Shape();
  outline.moveTo(.62,.22);
  outline.bezierCurveTo(.39,.74,.26,.29,-.1,.55);
  outline.bezierCurveTo(-1,.99,-1.09,-.86,-.17,-.62);
  outline.bezierCurveTo(.36,-.33,.54,-.7,.73,-.31);
  outline.lineTo(.48,-.16);outline.lineTo(.62,.22);
  const shell=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.17,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2}),mat(0xef7030));
  guitar.add(shell);
  round(guitar,.365,.04,white,-.04,0,.22).rotation.x=H;
  box(1.74,.245,.18,0x51261b,1.19,0,.1,guitar);
  box(.49,.31,.16,0xe4aa58,2.1,.04,.1,guitar);
  for(let i=0;i<11;i++)box(.018,.23,.02,steel,.48+i*.125,0,.2,guitar);
  for(const s of [-1,1])for(let i=0;i<3;i++)box(.066,.13,.07,steel,1.96+i*.15,s*.19+.04,.1,guitar);
  for(const x of [-.37,-.1,.15])box(.095,.32,.04,black,x,0,.27,guitar);
  for(let i=-2;i<=2;i++)box(2.48,.012,.015,white,.85,i*.034,.294,guitar);
  const strap=box(.12,1,.055,0x452734,0,0,0,guitarist.body);
  connect(strap,new V(.411,2.39,.27),new V(-.57,1.83,.55));
  function strum(phase,bounce){
    guitarist.body.position.y=-.07*bounce;
    guitarist.head.rotation.x=.13+.18*bounce;
    const angle=.36+.07*Math.sin(phase/2);
    guitar.rotation.z=angle;
    const fret=1.48+.18*Math.sin(phase/4);
    guitarist.limbs[1](new V(.88,1.81,.49),new V(-.29+fret*Math.cos(angle),1.614+fret*Math.sin(angle),.92));
    guitarist.limbs[0](new V(-.86,1.998,.58),new V(-.38,1.664+.31*Math.sin(phase),1));
  }

  // Set drum di atas riser kecil.
  const drummer=musician(6.1,-2,0x269785,0x281c20,0x995b3d,true);
  drummer.g.position.y=.25;
  drummer.g.rotation.y=-.14;
  box(4.65,.25,3.66,black,6.1,.125,-1.48,stage);
  const kit=group(drummer.g);
  round(kit,.47,1,black,0,.5,0);
  box(1.12,.22,1,0xde4b38,0,.58,0,drummer.head);
  box(.92,.08,.4,0xde4b38,0,.49,.55,drummer.head);
  function drum(x,y,z,r,h,kick=false){
    const shell=group(kit,x,y,z);
    if(kick)shell.rotation.x=H;
    round(shell,r,h,0x165b70,0,0,0);
    for(const s of [-1,1])round(shell,r+.04,.064,steel,0,s*h/2,0);
    round(shell,r-.035,.022,kick?black:white,0,h/2+.04,0);
    if(!kick)round(kit,.04,y,steel,x,y/2,z);
    for(let i=0;i<8;i++)round(shell,.024,h,steel,r*Math.sin(i*Math.PI/4),0,r*Math.cos(i*Math.PI/4));
  }
  drum(0,.73,1.38,.72,.86,true);
  text(kit,'TITAN',1.05,.36,0,.74,1.89,'#ffdc91');
  const cymbals=[];
  for(const side of [-1,1]){
    drum(side*.53,1.56,1.17,.43,.5);
    drum(side*1.22,1.03,.72,.51,.64);
    const height=side===1?2.45:2.18,x=1.59*side;
    round(kit,.041,height,steel,x,height/2,.55);
    round(kit,.29,.055,black,x,.045,.55);
    const plate=group(kit,x,height,.55);
    round(plate,.62,.052,brass,0,0,0);round(plate,.16,.1,brass,0,.045,0);
    cymbals.push(plate);
  }
  const sticks=[0,1].map(()=>box(.052,1,.052,0xffd498,0,0,0,drummer.body));
  function drumBeat(phase,bounce){
    drummer.head.rotation.x=.16*bounce;
    for(const [i,s] of [-1,1].entries()){
      const stroke=(1+Math.cos(phase/2+Math.PI*i))*.5;
      const crash=Math.cos(phase/8+Math.PI*i)>.92;
      const wrist=new V(s*(crash?1.02:.68),2.55-.52*stroke,.6);
      drummer.limbs[i](new V(s*.95,1.83+.22*(1-stroke),.17),wrist);
      connect(sticks[i],wrist,new V(s*(crash?1.54:.48),(crash?2.21+.27*i:1.84)+1.48*(1-stroke),crash?.59:1.22));
      cymbals[i].rotation.z=-s*.11+(crash?.14*Math.sin(phase*3):0);
    }
  }

  function dancer(side){
    const root=group(stage,side*2.48,0,2.1);
    const {body,torso,head,arms:upper,fore:lower,step:placeFoot,dress}=createAvatar(face);
    root.add(body,sh.clone());
    function setCharacter(character){
      root.name=character.name;
      dress(character,'Default');
    }
    function danceTo(phase,bounce){
      const step=side*Math.sin(phase/2),wave=Math.sin(phase/4);
      const lift=(1+Math.sin(phase/8))*.5;
      const drop=.065+.093*bounce;
      body.position.set(.165*step,-drop,.08*wave);
      torso.rotation.set(.08*bounce,.32*step-side*.12,-.11*step);
      head.rotation.set(.15*bounce,-.17*step,.2*step);
      for(const [i,s] of [-1,1].entries()){
        const raised=(1+s*step)*.5;
        upper[i].rotation.set(-.38-.24*wave,0,s*(.55+1.23*raised+.6*lift));
        lower[i].rotation.set(-.48,0,s*(.35+.68*raised+.23*bounce));
        const kick=Math.max(0,-s*step);
        placeFoot(i,s*.136-body.position.x,drop+.23*kick,.26*kick-body.position.z);
      }
    }
    return {root,setCharacter,danceTo};
  }
  const dancers=[dancer(-1),dancer(1)];
  // Sisakan jalur naik tepat di tengah dan ruang untuk lewat antar pemain.
  for(const [x,z,w,d] of [[0,-.85,1.02,.98],[-6.1,-.35,1.32,1.14],[6.1,-1.48,2.52,2.02],[-2.48,2.1,1.02,.84],[2.48,2.1,1.02,.84]]){
    obs.push([cx+x-w,cx+x+w,stage.position.z+z-d,stage.position.z+z+d,1]);
  }

  // Lampu di atas panggung dan pantulan warna di lantai.
  box(16.3,.15,.15,black,0,7.6,1,stage);
  const lamps=[];
  for(let i=-3;i<=3;i++){
    const x=i*2.55;
    const color=new T.Color(i===0?0xffdf94:i%2?0xff6298:0x56dafa);
    round(stage,.055,.35,black,x,7.46,1);
    const fixture=group(stage,x,7.04,1);
    round(fixture,.31,.65,black,0,0,0);
    const lens=new T.Mesh(new T.CircleGeometry(.275,16),new T.MeshBasicMaterial({color,toneMapped:false}));
    lens.rotation.x=-H;lens.position.y=-.33;fixture.add(lens);
    const halo=new T.Sprite(new T.SpriteMaterial({map:dot,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
    halo.position.y=-.45;fixture.add(halo);
    const pool=new T.Mesh(new T.PlaneGeometry(6,5.8),new T.MeshBasicMaterial({map:dot,color,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
    pool.rotation.x=-H;pool.position.set(x,.019,1);stage.add(pool);
    lamps.push({fixture,halo,pool,x});
  }
  const music=new Audio('assets/titan-groove.mp3');
  music.loop=true;music.volume=0;
  const toggle=document.getElementById('concertAudio');
  const view=document.getElementById('concertView');
  let watching=false,gain;
  function watch(on){
    watching=on;
    P.visible=!on;
    view.textContent=on?'Kembali':'Tonton';
    document.body.classList.toggle('watching',on);
  }
  view.onclick=()=>watch(!watching);
  addEventListener('keydown',e=>{if(watching&&e.key==='Escape')watch(false)});
  function camera(moving){
    const p=P.position;
    const inHall=inside(p.x,p.z,12,43,-46,-1);
    view.hidden=!inHall;
    if(watching&&(moving||drag||!inHall))watch(false);
    tag.visible=!document.body.classList.contains('noui')&&!(inHall&&Math.cos(yaw)>.7);
    if(!watching)return;
    const distance=Math.max(10.6,9.35/(C.aspect*Math.tan(C.fov*Math.PI/360)));
    C.position.set(cx,4.6,-40+distance);
    C.lookAt(cx,3.95,-40);
  }
  function sound(on){
    music.muted=!on;
    toggle.setAttribute('aria-pressed',String(on));
    toggle.setAttribute('aria-label',on?'Bisukan musik teater':'Nyalakan musik teater');
    if(on&&gain?.context.state==='suspended')gain.context.resume();
    if(on&&music.paused)music.play().catch(()=>sound(false));
  }
  toggle.onclick=()=>sound(music.muted);
  function start(selected){
    characters.filter((_,i)=>i!==selected).forEach((c,i)=>dancers[i].setCharacter(c));
    // Sebagian browser seluler mengabaikan volume elemen audio.
    if(music.volume!==0&&window.AudioContext&&location.protocol!=='file:'){
      const context=new AudioContext();
      gain=context.createGain();gain.gain.value=0;
      context.createMediaElementSource(music).connect(gain).connect(context.destination);
    }
    sound(true);
  }
  document.addEventListener('visibilitychange',()=>{
    if(!playing)return;
    if(document.hidden)music.pause();
    else music.play().catch(()=>sound(false));
  });
  let previousLevel=0;
  function update(now,dt){
    const p=P.position;
    const insideHall=inside(p.x,p.z,12,43,-46,9);
    const foyer=sat(1-Math.hypot(p.x-cx,p.z-9)/13);
    const level=watching ? .81 : insideHall ? .22+.59*sat((9-p.z)/35) : .22*foyer;
    toggle.hidden=level===0;
    previousLevel+=(level-previousLevel)*(1-Math.exp(-dt*5));
    const volume=previousLevel<.001||document.hidden?0:previousLevel;
    if(gain)gain.gain.value=volume;
    else music.volume=volume;
    if(!interior.visible)return;
    // 120 BPM, ketukan pertama pada 65 ms. Musik yang dibisukan tetap berjalan.
    const seconds=music.paused?now*.001:music.currentTime;
    const phase=(seconds-.065)*4*Math.PI,bounce=(1+Math.cos(phase))*.5;
    sing(phase,bounce);strum(phase,bounce);drumBeat(phase,bounce);
    dancers.forEach(d=>d.danceTo(phase,bounce));
    lamps.forEach(({fixture,halo,pool,x},i)=>{
      const a=.26*Math.sin(phase/8+i);
      fixture.rotation.set(-.15,0,a);
      pool.position.x=x+6*a;
      pool.material.opacity=.38+.38*bounce;
      halo.scale.setScalar(1.5+bounce);
    });
  }
  return {start,camera,update};
}
