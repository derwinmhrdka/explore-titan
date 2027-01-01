// Katana: muncul acak di tempat yang terjangkau, diambil dengan mendekat, lalu tombol pukul menjadi tebas.
function createKatana(){
  function model(){
    const g=new T.Group();
    box(.07,.07,.42,0x17171c,0,0,0,g);
    for(let i=0;i<3;i++)box(.078,.078,.05,0x8d1c22,0,0,-.13+i*.13,g);
    box(.2,.18,.04,0xc2a25a,0,0,.23,g);
    const bilah=new T.MeshStandardMaterial({color:col(0xdfe8ee),metalness:.9,roughness:.15,emissive:col(0x29343c)});
    box(.03,.1,1.25,bilah,0,.005,.87,g);
    box(.03,.065,.18,bilah,0,.022,1.56,g);
    return g;
  }
  // [x,z] di lantai dasar dan lantai 11, disaring supaya bisa dipijak
  const calon=[[0,6],[-6,-13],[6,-15],[-7,8],[6,14],[0,26],[-9,23],[10,24],[0,60],[12,80],[100,0],[108,-14],[92,2]]
    .filter(([x,z])=>free(x,z)).sort(()=>Math.random()-.5);
  const cincin=new T.MeshBasicMaterial({color:0xffd36a,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false,toneMapped:false});
  const tanah=calon.slice(0,3).map(([x,z])=>{
    const g=new T.Group(),pedang=model();pedang.position.set(0,1,0);pedang.rotation.x=-1.2;g.add(pedang);
    const r=new T.Mesh(new T.RingGeometry(.55,.72,24),cincin);r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(r);
    g.position.set(x,0,z);S.add(g);return{g,pedang};
  });
  let dipegang=null;
  function ambil(item){
    S.remove(item.g);tanah.splice(tanah.indexOf(item),1);
    dipegang=model();dipegang.position.set(0,-.57,.04);dipegang.rotation.x=.35;fore[1].add(dipegang);
    pb.setAttribute('aria-label','Tebas katana');
    pb.innerHTML='<svg viewBox="0 0 24 24"><path d="M20 3l-1 4-9 9-2-2 9-9zM6 12l6 6M9 15l-5 5"/></svg>';
    const w=wordSprite('KATANA!','#ffe39a');w.position.copy(P.position);w.position.y+=3.4;
  }
  return{
    get aktif(){return !!dipegang},
    update(dt){
      for(const item of tanah){item.pedang.rotation.y+=dt*1.6;
        if(!dipegang&&playing&&!kd&&Math.abs(P.position.y)<1&&Math.hypot(P.position.x-item.g.position.x,P.position.z-item.g.position.z)<1.2){ambil(item);break}}
      if(dipegang)dipegang.visible=!dance;
    },
    // tebasan mengenai semua orang di depan pemain
    tebas(){
      const fx=Math.sin(P.rotation.y),fz=Math.cos(P.rotation.y);
      const kena=people.filter(g=>{if(!g.visible||g.userData.combat?.t>=0)return false;
        const dx=g.position.x-P.position.x,dz=g.position.z-P.position.z,d=Math.hypot(dx,dz);
        return d<4&&d>.05&&((dx*fx+dz*fz)/d>.35||d<1.6)});
      const busur=new T.Mesh(new T.RingGeometry(.55,.85,24,1,.3,2.5),new T.MeshBasicMaterial({color:0xdff6ff,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
      busur.position.set(P.position.x+fx*1.4,P.position.y+1.8,P.position.z+fz*1.4);busur.userData={life:.35,kind:'ring'};S.add(busur);fxBits.push(busur);
      for(const g of kena)hitNpc(g,'tebas');
      if(!kena.length)shake=.08;
    }
  };
}
