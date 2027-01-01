// Interaksi ramah dengan NPC: peluk dan tos, dengan cutscene singkat.
function createInteraksi(){
  const panel=document.createElement('div');panel.id='aksi';
  const tombol=(label,isi)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.innerHTML=isi;panel.appendChild(b);return b};
  const peluk=tombol('Peluk','<svg viewBox="0 0 24 24"><circle cx="8" cy="5" r="2.5"/><circle cx="16" cy="5" r="2.5"/><path d="M5 21v-7a4 4 0 0 1 4-4l7 5M19 21v-7a4 4 0 0 0-4-4l-7 5"/></svg>');
  const tos=tombol('Tos','<svg viewBox="0 0 24 24"><path d="M8 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v9c0 4-2 7-6 7-3 0-4-2-7-7 1-2 3-1 4 1"/></svg>');
  document.body.appendChild(panel);
  let dekat=null,adegan=null;
  const lama={peluk:3.6,tos:2.4};
  function mulai(jenis){
    if(adegan||!dekat||kd||ride||intro.active)return;
    const npc=dekat,g=npc.g,dx=g.position.x-P.position.x,dz=g.position.z-P.position.z,l=Math.hypot(dx,dz)||1,jarak=jenis==='peluk'?.62:1.5;
    setDance(null);strike=null;pb.classList.remove('on');jx=jy=0;
    npc.peluk=true;npc.target=null;npc.marah=0;
    // hanya pemain yang bergeser, NPC tetap di tempatnya
    adegan={jenis,npc,t:0,x0:P.position.x,z0:P.position.z,x1:g.position.x-dx/l*jarak,z1:g.position.z-dz/l*jarak,dx:dx/l,dz:dz/l,efek:false};
    P.rotation.y=Math.atan2(dx,dz);g.rotation.y=Math.atan2(-dx,-dz);
    document.body.classList.add('aksi');
  }
  function selesai(){
    const a=adegan;if(!a)return;adegan=null;a.npc.peluk=false;a.npc.idle=2;a.npc.rig.head.rotation.set(0,0,0);
    P.position.x=a.x1-a.dx*.5;P.position.z=a.z1-a.dz*.5;
    if(!free(P.position.x,P.position.z)&&P.position.y===0){P.position.x=a.x1;P.position.z=a.z1}
    document.body.classList.remove('aksi');C.fov=60;C.updateProjectionMatrix();
    talk=a.npc.g;talkT=3;bn.textContent=a.npc.g.userData.nama;bt.textContent=a.jenis==='peluk'?'Makasih! Semangat ya.':'Mantap!';
  }
  for(const [b,jenis] of [[peluk,'peluk'],[tos,'tos']]){b.onpointerdown=e=>{e.preventDefault();mulai(jenis)};b.onclick=e=>{if(!e.detail)mulai(jenis)}}
  function pose(rig,a){
    const u=Math.max(0,Math.min(1,(a.t-.5)/.6));
    walkPose(rig,0,0);
    if(a.jenis==='peluk'){
      const lepas=Math.max(0,Math.min(1,(lama.peluk-a.t)/.5)),k=u*lepas,tepuk=Math.sin(a.t*11)*.1*k;
      rig.arms.forEach((arm,i)=>{const s=i?1:-1;arm.rotation.set(-1.4*k,0,-s*.35*k);rig.fore[i].rotation.set(-.25*k+(i?tepuk:0),0,-s*.75*k)});
      rig.head.rotation.set(.08*k,0,.22*k);rig.torso.rotation.x=.08*k;
    }else{
      const ayun=a.t<1.15?u:Math.max(0,1-(a.t-1.5)*2);
      rig.arms[1].rotation.set((a.t<1?-2.9:-2.1)*ayun,0,.15);rig.fore[1].rotation.set(-.2,0,0);
    }
  }
  return{
    get active(){return !!adegan},
    // dipanggil setelah pose jalan pemain
    gerak(dt){
      if(!adegan){
        dekat=playing&&!intro.active&&!kd&&!ride?npcs.filter(n=>n.g.visible&&!(n.g.userData.combat?.t>=0)&&Math.abs(n.g.position.y-P.position.y)<1)
          .map(n=>[n,n.g.position.distanceTo(P.position)]).filter(x=>x[1]<2.6).sort((a,b)=>a[1]-b[1])[0]?.[0]:null;
        panel.style.display=dekat?'flex':'none';return;
      }
      panel.style.display='none';const a=adegan;a.t+=dt;
      if(kd||a.t>=lama[a.jenis]){selesai();return}
      const m=Math.min(1,a.t/.5);P.position.x=a.x0+(a.x1-a.x0)*m;P.position.z=a.z0+(a.z1-a.z0)*m;
      pose(avatar,a);pose(a.npc.rig,a);
      if(!a.efek&&a.t>(a.jenis==='tos'?1.1:1.2)){a.efek=true;
        const pos=a.npc.g.position.clone().add(P.position).multiplyScalar(.5);pos.y+=3.4;
        const w=wordSprite(a.jenis==='tos'?'PLAK!':'HUG!',a.jenis==='tos'?'#fff4c2':'#ffd36a');w.position.copy(pos);
        if(a.jenis==='tos'){pos.y-=.5;burst(pos,0xffe08a)}}
    },
    // kamera samping selama cutscene
    kamera(){
      const a=adegan;if(!a)return;
      const mx=(a.x1+a.npc.g.position.x)/2,mz=(a.z1+a.npc.g.position.z)/2,putar=(a.t/lama[a.jenis]-.5)*.5;
      const sx=-a.dz*Math.cos(putar)+a.dx*Math.sin(putar),sz=a.dx*Math.cos(putar)+a.dz*Math.sin(putar);
      C.position.set(mx+sx*3.8,P.position.y+2.8,mz+sz*3.8);C.lookAt(mx,P.position.y+2,mz);C.fov=48;C.updateProjectionMatrix();
    }
  };
}
