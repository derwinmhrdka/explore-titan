// Titik (0,20) = pintu drop-off. Arah masuk gedung adalah -Z.
// Denah cetak menghadap sebaliknya, sehingga sisi teater ada di +X.
function buildGroundFloor(){
  const areas=[], obstacles=[], levels=[];
  function room(x0,x1,z0,z1){
    floorAt((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0);
    areas.push([x0+.6,x1-.6,z0+.6,z1-.6]);
  }
  function sign(parent,label,w,h,x,y,z){
    box(w+.35,h+.24,.14,gold,x,y,z,parent);
    text(parent,label,w,h,x,y,z+.08,'#ffe4aa','#282329');
  }
  function column(x,z){
    box(1.55,9,1.55,trim,x,4.5,z);
    for(const y of [.16,8.8])box(1.7,.3,1.7,gold,x,y,z);
    for(const s of [-1,1]){
      box(.12,8.5,.06,gold,x+s*.46,4.5,z+.8);
      box(.16,1.4,.09,lampM,x+s*.46,4.3,z+.85);
    }
    obstacles.push([x-1.25,x+1.25,z-1.25,z+1.25]);
  }

  // Lobi utama, foyer dan dua sayap di samping pintu kaca.
  room(-12,12,-20,20);
  room(-33,-12,-1,20);
  room(12,43,9,20);
  areas.push([-13,-11,-.4,19.4],[11,13,9.6,19.4]);
  wall(21,-22.5,20,Math.PI);
  wall(31,27.5,20,Math.PI);
  wall(21,-33,9.5,H);
  wall(11,43,14.5,-H);
  wall(29,12,-5.5,-H);
  for(const z of [-6,8])column(-3,z);
  for(const x of [-27,-16,17,24,36,41]){
    box(2.4,.8,1.2,0x8a5a36,x,.4,18.9);
    box(2.2,.24,1.1,0x5f9a5a,x,.87,18.9);
    obstacles.push([x-1.6,x+1.6,17.9,20]);
  }
  // Papan arah gantung, tinggi cukup untuk dilewati pemain.
  box(55,.15,11,paint,15.5,9.02,14.5);
  box(24,.15,29,paint,0,9.02,-5.5);
  const guide=wall(7,0,10.3,0,0,false);
  for(const x of [-2.9,2.9])box(.08,4.2,.08,gold,x,6.9,0,guide);
  sign(guide,'←  Lift  /  Lt. 2      Titan Theater  →',6.8,.9,0,4.8,0);

  // Meja resepsionis melengkung di sudut foyer.
  for(let i=-4;i<=4;i++){
    const a=i*.22,x=13.2-4.6*Math.cos(a),z=4.4+4.6*Math.sin(a);
    const section=new T.Group();
    section.rotation.y=a;section.position.set(x,0,z);S.add(section);
    box(1.3,1.3,1.16,0x8a5a36,0,.65,0,section);
    box(1.55,.14,1.2,trim,0,1.37,0,section);
    box(.06,.07,1.17,lampM,-.66,.18,0,section);
    obstacles.push([x-1.2,12,z-.9,z+.9,0,1.45]);
  }
  box(.12,.65,1,0x222228,8.8,1.76,4.4);
  sign(wall(5,12,4.4,-H,0,false),'Resepsionis',4.8,.85,0,3.7,.16);

  // Inti lift dan tangga di seberang teater.
  room(-33,-12,-11,-5);
  areas.push([-13,-11,-10.4,-5.6]);
  wall(9,-12,-15.5,H);wall(4,-12,-3,H);
  sign(wall(6,-12,-8,H,5.3),'LIFT',3,.85,0,6.1,.12);
  wall(6,-33,-8,H).scale.y=.64;
  wall(21,-22.5,-1,0).scale.y=.64;
  for(const [z,r] of [[-11,0],[-5,Math.PI]]){
    const g=wall(21,-22.5,z,r);
    g.scale.y=.64;
    const bank=new T.Group();g.add(bank);bank.scale.y=1/g.scale.y;
    for(const p of [-7,-2,7])lift(bank,p,-22.5+(r?-p:p),z);
  }
  const stairZ=7;
  for(let i=0;i<18;i++){
    const x=-12.25-i*.5,h=(i+1)/3;
    box(.5,h,3.6,paint,x,h/2,stairZ);
    box(.1,.05,3.6,gold,x+.2,h,stairZ);
    if(i%3===0)for(const s of [-1,1])box(.08,1.1,.08,gold,x,h+.55,stairZ+s*1.75);
  }
  for(const s of [-1,1])box(10.8,.1,.1,gold,-16.5,4.25,stairZ+s*1.75).rotation.z=-Math.atan(2/3);
  obstacles.push([-21.4,-12,4.8,9.2]);
  levels.push([-21,-12,5.6,8.4,x=>6*sat((-12-x)/9),1],
    [-24.6,-21,-3.5,8.4,6],[-31.5,-14.5,-17.4,-2.6,6]);
  box(4,.2,12,paint,-23,5.9,3);
  for(const x of [-25,-21]){
    const end=x===-25?9:5.2;
    box(.1,.1,end+3,gold,x,7.1,(end-3)/2);
    for(let z=-3;z<=end;z+=2)box(.08,1.1,.08,gold,x,6.55,z);
  }
  box(18,.2,15,0x6d7078,-23,5.9,-10.5);
  for(const a of [[18,-23,-18,0],[15,-32,-10.5,H],[15,-14,-10.5,-H],[7,-28.5,-3,Math.PI],[7,-17.5,-3,Math.PI]]){
    const g=wall(...a);g.position.y=6;g.scale.y=.6;
  }
  text(S,'Ruang Kerja Lantai 2',7,.9,-23,10,-17.7);

  // Ruang serbaguna Adrian dengan partisi lipat dan jalur penghubung.
  room(-33,12,-52,-20);
  wall(45,-10.5,-52,0);wall(32,-33,-36,H);wall(32,12,-36,-H);
  wall(30.3,-17.85,-20,Math.PI);wall(9.3,7.35,-20,Math.PI);
  sign(wall(5.4,0,-20,Math.PI,4.9),'Lobi',3,.8,0,5.6,.15);
  for(const end of [-52,-20])for(let i=0;i<6;i++){
    const z=end+(end===-52?1:-1)*(.8+1.5*i);
    box(.2,8,1.86,0xd8c49a,-17,4,z).rotation.y=i%2?.59:-.59;
  }
  obstacles.push([-18,-16,-52,-42.5],[-18,-16,-29.5,-20]);
  for(const x of [-3,-17])column(x,-36);

  const theater=buildTheater(obstacles,levels,sign);
  return {areas,obstacles,levels,theater};
}

// Pintu, tangga, lorong kursi dan panggung berada pada satu sumbu.
function buildTheater(obstacles,levels,sign){
  const cx=30,entry=9,burgundy=0x601c2a,oak=0x5b3a22,brass=0xc2a25a;
  const light=new T.MeshBasicMaterial({color:0xffce77,toneMapped:false});
  const carpet=0x531e30,aisle=0x97243b;
  const doorFrame=wall(5.4,cx,entry,0,4.9);
  door(doorFrame,0,cx,entry);
  for(const s of [-1,1]){
    const span=s<0?15.3:10.3,mid=cx+s*(2.7+span/2);
    const front=wall(span,mid,entry,0);
    front.children[0].material=mat(oak);
    for(let i=0;i<Math.floor(span/1.2);i++)
      box(.25,8.6,.18,0x8a5a36,-span/2+.6+i*1.2,4.4,.14,front);
    const x=s*2.78;
    box(.32,5,.4,brass,x,2.5,.12,doorFrame);
    box(.08,4.8,.05,light,x,2.5,.34,doorFrame);
    sign(front,'TOILET',3.6,.8,0,3,.32);
    box(1.9,4.1,.25,0x342429,0,2.05,.22,front);
    box(.08,.85,.1,brass,.65,1.85,.37,front);
  }
  box(12,1.9,.28,oak,0,8.05,.32,doorFrame);
  box(12,2.1,.55,burgundy,0,6.1,.32,doorFrame);
  text(doorFrame,'TITAN THEATER',10.6,1.5,0,6.1,.62,'#ffdea0');
  for(const y of [5.12,7.08])box(12,.08,.08,light,0,y,.62,doorFrame);
  box(6,.03,10.6,aisle,cx,.018,14.7);
  for(const s of [-1,1])box(.08,.02,10.5,brass,cx+s*2.85,.04,14.7);

  const interiorStart=S.children.length;
  function panel(len,x,z,r){
    const g=wall(len,x,z,r);
    g.children[0].material=mat(burgundy);
    for(const y of [.4,2.4,8])box(len,.07,.1,brass,0,y,.11,g);
    return g;
  }
  // Lorong di antara toilet dan tangga menuju kursi belakang.
  panel(1.3,26.65,8.65,Math.PI);panel(1.3,33.35,8.65,Math.PI);
  sign(wall(5.4,cx,9,Math.PI,4.9),'KELUAR',3,.75,0,5.65,.1);
  panel(10,26,4,H);panel(10,34,4,-H);
  panel(14,19,-1,Math.PI);panel(9,38.5,-1,Math.PI);
  box(8,.12,10,carpet,cx,-.06,4);
  levels.push([26.6,33.4,-1,8.4,0]);
  const rise=.2;
  for(let i=0;i<10;i++){
    const y=rise*(i+1),z=-1.5-i;
    box(8,y,1,carpet,cx,y/2,z);
    box(7.9,.055,.05,light,cx,y-.08,z+.506);
    for(const s of [-1,1]){
      box(.15,y+1.1,.15,brass,cx+s*3.85,(y+1.1)/2,z);
      box(.14,.06,.98,brass,cx+s*2.35,y+.01,z);
    }
  }
  for(const s of [-1,1]){
    box(.16,.14,10.2,brass,cx+s*3.85,2.2,-6).rotation.x=Math.atan(.2);
    box(.3,2,10,oak,cx+s*4.05,1,-6);
  }
  levels.push([26.6,33.4,-11,-1,(x,z)=>rise*Math.ceil(-z-1)]);
  for(const [x,r] of [[12.35,H],[43,-H]]){
    const side=panel(45,x,-23.5,r);
    for(let i=-20;i<=20;i+=4){
      box(3.5,4.7,.22,i%8?0x7c293a:0x4a1521,i,5.2,.2,side);
      box(.12,3,.08,light,i,5.3,.34,side);
    }
  }
  panel(31,27.5,-46,0);
  box(31,.18,45,0x241622,27.5,9,-23.5);
  box(8,.18,10,0x241622,cx,9,4);
  // Galeri di kedua sisi tangga masuk.
  for(const [x,w] of [[19.2,13.6],[38.5,9]]){
    box(w,2,10,carpet,x,1,-6);
    box(w,.1,.1,brass,x,3.1,-11);
    for(let i=1;i<w;i+=2)box(.09,1.1,.09,brass,x-w/2+i,2.55,-11);
    obstacles.push([x-w/2,x+w/2,-11.4,-10.5,2]);
  }

  // Batas undakan dan tinggi pijakan menggunakan kurva yang sama.
  const arc=x=>Math.min(2.6,(x-cx)**2/56);
  function terrace(z,y,h,color,x0=12.5,x1=43){
    const shape=new T.Shape();
    shape.moveTo(x0,11);shape.lineTo(x1,11);
    for(let x=x1;x>=x0;x-=.5)shape.lineTo(x,-z+arc(x));
    const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});
    const m=new T.Mesh(geo,mat(color));m.rotation.x=-H;m.position.y=y;
    m.receiveShadow=true;S.add(m);
  }
  box(30.5,.1,35,carpet,27.75,-.05,-28.5);
  const tiers=10,depth=1.4,first=-16;
  for(let i=0;i<tiers;i++){
    const z=first-i*depth,top=(tiers-i)*rise;
    terrace(z,top-rise,rise,carpet);
    terrace(z,top,.012,aisle,cx-2,cx+2);
    for(const s of [-1,1]){
      box(.16,.045,depth-.06,light,cx+s*1.88,top+.02,z+depth/2-.065);
      box(.65,.055,.04,light,cx+s*2.45,top-.09,z-.12);
    }
  }
  const tierHeight=(x,z)=>rise*(tiers-Math.min(tiers,Math.max(0,Math.ceil((first-z-arc(x))/depth))));
  levels.push([12.7,42.3,-34,-11,tierHeight]);

  // Kursi menghadap titik tengah panggung dengan lorong kosong di kedua sisi.
  const seats=[];
  for(let row=0;row<4;row++){
    const z=first-(row*2+.5)*depth;
    for(const s of [-1,1])for(let i=0;i<8-row;i++){
      const x=cx+s*(2.8+1.22*i),sz=z-arc(x),y=tierHeight(x,sz);
      const angle=Math.atan((x-cx)/28);
      seats.push({x,y,z:sz,angle});
      obstacles.push([x-.73,x+.73,sz-.84,sz+.9,y,1.55]);
    }
  }
  for(const [w,h,d,dx,dy,dz,color] of [
    [1.02,.24,.94,0,.59,0,0xc23349],[1.04,1.14,.22,0,1.09,.4,0x9f1e34],
    [.99,.18,.23,0,1.59,.39,0xd34552],[.46,.5,.48,0,.25,0,0x241822],
    ...[-1,1].map(s=>[.13,.15,.94,s*.54,.87,.01,oak])
  ]){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(w,h,d),mat(color),seats.length);
    const part=new T.Object3D();
    seats.forEach(({x,y,z,angle},i)=>{
      part.position.set(x,y+dy,z);part.rotation.y=angle;
      part.translateX(dx);part.translateZ(dz);part.updateMatrix();
      mesh.setMatrixAt(i,part.matrix);
    });
    mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;S.add(mesh);
  }

  // Bibir panggung melengkung, undakan tengah dan sayap panggung.
  const apron=x=>-35-(x-cx)**2/64;
  const stage=new T.Shape();
  stage.moveTo(21,45);stage.lineTo(39,45);
  for(let x=39;x>=21;x-=.5)stage.lineTo(x,-apron(x));
  const deck=new T.Mesh(new T.ExtrudeGeometry(stage,{depth:1,bevelEnabled:false}),mat(0x8a5a36));
  deck.rotation.x=-H;deck.receiveShadow=true;S.add(deck);
  for(let i=0;i<4;i++){
    box(5,.25,.7,oak,cx,.125+i*.25,-33.15-i*.6);
    box(5,.045,.04,light,cx,.21+i*.25,-32.79-i*.6);
  }
  levels.unshift([27.7,32.3,-35.2,-32.8,(x,z)=>.25*Math.min(4,Math.ceil((-32.8-z)/.6))]);
  obstacles.push([17,22.6,-44,-41.5,.5],[37.4,43,-44,-41.5,.5]);
  levels.push([12.7,42.3,-44,-34,(x,z)=>x>=21&&x<=39&&z<=apron(x)?1:0]);
  // Sembunyikan layar dan tirai bersama-sama saat kamera melewati panggung.
  const screen=new T.Group();S.add(screen);
  box(17,.2,.4,brass,cx,1.14,-44.8,screen);
  box(16.5,6.7,.28,0x251524,cx,4.75,-44.9,screen);
  const title=canvasTex(1536,600,g=>{
    const bg=g.createRadialGradient(768,260,35,768,260,830);
    bg.addColorStop(0,'#493047');bg.addColorStop(1,'#150f24');
    g.fillStyle=bg;g.fillRect(0,0,1536,600);
    g.strokeStyle='#d8a757';g.lineWidth=4;
    for(const margin of [19,32])g.strokeRect(margin,margin,1536-margin*2,600-margin*2);
    for(const side of [-1,1]){
      g.save();g.translate(768,300);g.scale(side,1);
      for(let i=0;i<8;i++){
        g.beginPath();g.moveTo(690-i*25,-260);g.lineTo(420+i*21,0);
        g.lineTo(690-i*25,260);g.stroke();
      }
      g.fillStyle='#e8bd74';g.fillRect(218,93,160,3);g.restore();
    }
    g.textAlign='center';g.fillStyle='#ffe7bb';g.font='bold 190px Georgia,serif';
    g.fillText('TITAN',768,313);g.font='bold 54px Georgia,serif';
    g.fillStyle='#efc882';g.fillText('T H E A T E R',768,415);
  });
  box(16,6.2,.16,new T.MeshBasicMaterial({map:title,toneMapped:false}),cx,4.75,-44.64,screen);
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const fold=new T.Mesh(new T.CylinderGeometry(.48,.55,7.9,12),mat(i%2?0xb22137:0x86172c));
    fold.position.set(cx+s*(8.15+i*.61),4.95,-44+i*.31);screen.add(fold);
  }
  box(22,.65,.65,0x92132a,cx,8.5,-43.7,screen);
  for(let x=22;x<=38;x+=2)box(.65,.16,.6,light,x,8.62,-39);
  // Lewati seluruh interior ketika pemain berada di sayap lain.
  const interior=new T.Group();
  interior.add(...S.children.slice(interiorStart));
  S.add(interior);
  return {cx,entry,seats,apron,screen,interior};
}
