// Senjata: 1 katana dan 1 pistol air. Masing-masing muncul sekali di tempat acak.
function createSenjata(){
  const ikon={
    katana:'<svg viewBox="0 0 24 24"><path d="M20 3l-1 4-9 9-2-2 9-9zM6 12l6 6M9 15l-5 5"/></svg>',
    pistol:'<svg viewBox="0 0 24 24"><path d="M3 7h17v5h-7l-1 2h-2l-1 6H5l2-8H3zM21 16c0 1-1 2-1 2s-1-1-1-2a1 1 0 0 1 2 0z"/></svg>'
  };
  function model(jenis){
    const g=new T.Group();
    if(jenis==='katana'){
      box(.07,.07,.42,0x17171c,0,0,0,g);
      for(let i=0;i<3;i++)box(.078,.078,.05,0x8d1c22,0,0,-.13+i*.13,g);
      box(.2,.18,.04,0xc2a25a,0,0,.23,g);
      const bilah=new T.MeshStandardMaterial({color:col(0xdfe8ee),metalness:.9,roughness:.15,emissive:col(0x29343c)});
      box(.03,.1,1.25,bilah,0,.005,.87,g);box(.03,.065,.18,bilah,0,.022,1.56,g);
    }else{ // pistol air berwarna cerah, laras searah lengan (-y)
      const oranye=new T.MeshStandardMaterial({color:col(0xff8a1f),roughness:.35}),biru=new T.MeshStandardMaterial({color:col(0x27b8ee),roughness:.2,transparent:true,opacity:.85});
      box(.13,.5,.15,oranye,0,-.18,.05,g);box(.11,.14,.26,oranye,0,0,-.07,g);
      box(.18,.24,.18,biru,0,-.1,.2,g);box(.09,.08,.09,0x27b8ee,0,-.47,.05,g);
    }
    return g;
  }
  const calon=[[0,6],[-6,-13],[6,-15],[-7,8],[6,14],[0,26],[-9,23],[10,24],[0,60],[12,80],[100,0],[108,-14],[92,2]]
    .filter(([x,z])=>free(x,z)).sort(()=>Math.random()-.5);
  const cincin=new T.MeshBasicMaterial({color:0xffd36a,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false,toneMapped:false});
  const tanah=['katana','pistol'].map((jenis,i)=>{
    const [x,z]=calon[i],g=new T.Group(),benda=model(jenis);benda.position.y=1;benda.rotation.x=jenis==='katana'?-1.2:-1.57;g.add(benda);
    const r=new T.Mesh(new T.RingGeometry(.55,.72,24),cincin);r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(r);
    g.position.set(x,0,z);S.add(g);return{jenis,g,benda};
  });
  const punya={};let aktif=null,combo=0,jeda=0,antrean=false,jurus=null;const peluru=[],busur=[];
  const ganti=document.createElement('button');ganti.className='b';ganti.id='w';ganti.setAttribute('aria-label','Ganti senjata');
  ganti.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>';document.body.appendChild(ganti);
  function pakai(jenis){
    aktif=jenis;for(const j in punya)punya[j].visible=j===jenis;
    pb.innerHTML=ikon[jenis];pb.setAttribute('aria-label',jenis==='katana'?'Tebas katana':'Tembak air');
    ganti.style.display=Object.keys(punya).length>1?'block':'none';
  }
  const tukar=()=>{if(!kd&&!strike)pakai(aktif==='katana'?'pistol':'katana')};
  ganti.onpointerdown=e=>{e.preventDefault();tukar()};ganti.onclick=e=>{if(!e.detail)tukar()};
  function ambil(item){
    S.remove(item.g);tanah.splice(tanah.indexOf(item),1);
    const m=punya[item.jenis]=model(item.jenis);m.position.set(0,-.57,.04);if(item.jenis==='katana')m.rotation.x=.35;fore[1].add(m);
    pakai(item.jenis);
    const w=wordSprite(item.jenis==='katana'?'KATANA!':'PISTOL AIR!','#ffe39a');w.position.copy(P.position);w.position.y+=3.4;
  }
  const dalamJangkauan=(jarak,arah)=>{const fx=Math.sin(P.rotation.y),fz=Math.cos(P.rotation.y);
    return people.filter(g=>{if(!g.visible||g.userData.combat?.t>=0||Math.abs(g.position.y-P.position.y)>1)return false;
      const dx=g.position.x-P.position.x,dz=g.position.z-P.position.z,d=Math.hypot(dx,dz);
      return d<jarak&&d>.05&&((dx*fx+dz*fz)/d>arah||d<1.4)})};
  // busur tebasan: [putar x, putar y, sudut awal, panjang, radius, tinggi, warna]
  function jejak([rx,ry,awal,panjang,radius,tinggi,warna]){
    const m=new T.Mesh(new T.RingGeometry(radius*.62,radius,32,1,awal,panjang),new T.MeshBasicMaterial({color:warna,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
    const w=new T.Group();w.position.copy(P.position);w.position.y+=tinggi;w.rotation.y=P.rotation.y;m.rotation.set(rx,ry,0,'YXZ');w.add(m);S.add(w);busur.push({w,m,umur:.3});
  }
  const V=Math.PI/2;
  const JURUS=[
    {nama:'SRET!',lama:.38,jarak:4,arah:.35,jejak:[0,-V,-1,2.5,2,1.8,0xdff6ff]},          // belah ke bawah
    {nama:'SYUT!',lama:.36,jarak:4,arah:.35,jejak:[0,-V,-1.5,2.5,2,1.9,0x9fe8ff]},        // sabet ke atas
    {nama:'SWING!',lama:.4,jarak:4.2,arah:-.1,jejak:[-V,0,-2.9,2.7,2.4,1.7,0xffe39a]},    // sapuan samping
    {nama:'PUSARAN!',lama:.6,jarak:4.4,arah:-2,jejak:[-V,0,0,6.283,2.8,1.4,0xffb347]}     // putaran penuh
  ];
  function tebas(){
    jurus=JURUS[combo];strike={kind:'senjata',t:0,lama:jurus.lama,kena:false};combo=(combo+1)%JURUS.length;jeda=jurus.lama+.8;pb.classList.add('on');
  }
  function tembak(){
    strike={kind:'senjata',t:0,lama:.28,kena:true};pb.classList.add('on');
    // bidik otomatis ke orang terdekat di depan
    const t=dalamJangkauan(11,.75).sort((a,b)=>a.position.distanceTo(P.position)-b.position.distanceTo(P.position))[0];
    if(t)P.rotation.y=Math.atan2(t.position.x-P.position.x,t.position.z-P.position.z);
    const d=new T.Vector3(Math.sin(P.rotation.y),0,Math.cos(P.rotation.y));
    for(let i=0;i<7;i++){const m=new T.Mesh(new T.SphereGeometry(.09,6,5),new T.MeshBasicMaterial({color:0x55d6ff,transparent:true,opacity:.9}));
      m.position.copy(P.position).addScaledVector(d,.9-i*.18);m.position.y+=1.85;S.add(m);peluru.push({m,d,umur:.6,kepala:i===0});}
  }
  return{
    get aktif(){return !!aktif},
    serang(){aktif==='katana'?tebas():tembak()},
    antre(){if(aktif==='katana')antrean=true},
    // pose lengan dan badan untuk serangan yang sedang berjalan
    pose(t){
      if(aktif==='pistol'){arms[1].rotation.set(-1.55+.25*Math.sin(Math.min(1,t/.2)*Math.PI),0,0);fore[1].rotation.set(0,0,0);return}
      const u=Math.min(1,t/(jurus.lama*.8)),a=Math.min(1,u/.3),s=Math.max(0,(u-.3)/.7),e=1-(1-s)*(1-s),i=JURUS.indexOf(jurus);
      fore[1].rotation.set(-.25,0,0);
      if(i===0){arms[1].rotation.set(u<.3?-2.9*a:-2.9+2.6*e,0,-.15);torso.rotation.x=u<.3?-.2*a:-.2+.55*e}
      else if(i===1){arms[1].rotation.set(u<.3?-.3*a:-.3-2.6*e,0,-.15);torso.rotation.x=u<.3?.35*a:.35-.55*e;B.position.y+=.35*Math.sin(s*Math.PI)}
      else if(i===2){arms[1].rotation.set(-1.5*a,u<.3?1.3*a:1.3-2.6*e,0);B.rotation.y=u<.3?.6*a:.6-1.3*e;arms[0].rotation.z=-.5*a}
      else{arms[1].rotation.set(0,0,1.55*a);arms[0].rotation.z=-1.3*a;B.rotation.y=-Math.PI*2*e;B.position.y+=.7*Math.sin(s*Math.PI)}
      if(!strike.kena&&u>=.45){strike.kena=true;jejak(jurus.jejak);
        const w=wordSprite(jurus.nama,'#fff4c2');w.position.copy(P.position);w.position.y+=3.3;
        for(const g of dalamJangkauan(jurus.jarak,jurus.arah))hitNpc(g,'tebas');shake=i===3?.25:.1}
    },
    update(dt){
      for(const item of tanah){item.benda.rotation.y+=dt*1.6;
        if(playing&&!intro.active&&!kd&&Math.abs(P.position.y)<1&&Math.hypot(P.position.x-item.g.position.x,P.position.z-item.g.position.z)<1.2){ambil(item);break}}
      if(aktif){punya[aktif].visible=!dance;
        if(antrean&&!strike&&!kd){antrean=false;tebas()}
        if(!strike&&(jeda-=dt)<=0)combo=0;}
      if(kd)antrean=false;
      for(let i=busur.length-1;i>=0;i--){const b=busur[i];b.umur-=dt;b.m.material.opacity=Math.max(0,b.umur/.3);b.w.scale.multiplyScalar(1+dt*.7);
        if(b.umur<=0){S.remove(b.w);b.m.geometry.dispose();b.m.material.dispose();busur.splice(i,1)}}
      for(let i=peluru.length-1;i>=0;i--){const p=peluru[i];p.umur-=dt;p.m.position.addScaledVector(p.d,18*dt);
        if(p.kepala){const g=people.find(g=>g.visible&&!(g.userData.combat?.t>=0)&&Math.abs(g.position.y-P.position.y)<1&&Math.hypot(g.position.x-p.m.position.x,g.position.z-p.m.position.z)<.7);
          if(g){hitNpc(g,'air');p.umur=0}}
        if(p.umur<=0){S.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();peluru.splice(i,1)}}
    }
  };
}
