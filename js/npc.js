// Wajah piksel untuk pengunjung dan petugas. Tekstur foto tetap khusus pemain.
function npcFace(longHair,guard,skinColor,wink=false){
  return canvasTex(128,128,g=>{
    function rect(color,x,y,w,h){
      g.fillStyle=color;g.fillRect(x,y,w,h);
    }
    const ink='#2a1d1b';
    if(skinColor!==undefined){
      const skin=new T.Color(skinColor);
      rect(skin.getStyle(),0,0,128,128);
      rect(skin.multiplyScalar(.85).getStyle(),0,116,128,12);
      rect(skin.multiplyScalar(1.3).getStyle(),8,22,112,77);
    }else{
      rect('#d49b77',0,0,128,128);
      rect('#c08564',0,116,128,12);
      rect('#e2a980',8,22,112,77);
    }
    for(const x of [21,79]){
      rect(ink,x-2,40,32,6);
      if(wink&&x===79){rect(ink,x,57,28,6);continue}
      rect('#fff2d9',x,52,28,16);
      rect(ink,x+6,50,16,20);
      rect('#fff',x+9,52,5,6);
      if(longHair){
        rect(ink,x-3,48,33,5);
        rect('#cb795f',x,76,25,7);
      }
      if(guard){
        rect('#1d202a',x-7,46,42,28);
        rect('#535564',x-3,50,32,6);
      }
    }
    if(guard)rect('#1d202a',53,51,22,6);
    rect('#ad6a4b',57,77,14,6);
    rect(longHair?'#983933':ink,49,96,30,5);
    if(!guard){rect(ink,44,92,6,5);rect(ink,78,92,6,5)}
  });
}

function makeNpc(x,z,rotation,shirt,{longHair=false,guard=false,scale=1}={}){
  const g=new T.Group(),face=npcFace(longHair,guard),rig=createAvatar(face);
  rig.dress({face,shirt},guard?'Security':'Kantor');
  // Pakaian NPC tetap. Lepaskan bagian yang tidak dipakai dari uji sentuhan.
  const unused=[];
  rig.body.traverse(part=>{if(!part.visible)unused.push(part)});
  for(const part of unused)part.parent.remove(part);
  if(longHair){
    box(.66,.85,.172,0x211c20,0,.25,-.303,rig.head);
    for(const s of [-1,1])box(.075,.64,.401,0x211c20,s*.3,.287,-.084,rig.head);
  }
  if(guard){
    box(.709,.18,.692,0x172235,0,.74,-.012,rig.head);
    box(.597,.048,.274,0x192339,0,.658,.402,rig.head);
    box(.106,.092,.021,0xeabe62,0,.752,.34,rig.head);
    for(const s of [-1,1])box(.194,.038,.179,0xeabe62,.363*s,1.008,0,rig.torso);
    text(rig.torso,'SECURITY',.51,.119,0,.701,.272,'#fff3c1');
    box(.105,.124,.044,0xeabe62,.19,.507,.218,rig.torso);
  }
  g.add(rig.body,sh.clone());
  g.position.set(x,0,z);
  g.rotation.y=rotation;
  g.scale.setScalar(scale);
  S.add(g);
  const npc={g,rig,guard,phase:Math.random()*Math.PI*2,walkTime:0,stride:0,target:null,
    idle:0,speed:.85+Math.random()*.45};
  g.userData.npc=npc;
  return npc;
}

function updateNpc(npc,now,dt){
  const {g,rig,guard}=npc;
  if(stepCombat(g,dt))return;
  rig.body.rotation.set(0,0,0);
  if(npc.peluk)return;
  if(playing&&balas(npc,dt))return;
  const p=g.position;
  let walking=false;
  if(playing&&!guard){
    npc.idle=Math.max(0,npc.idle-dt);
    if(!npc.target&&!npc.idle){
      const area=areas.find(a=>inside(p.x,p.z,...a));
      if(area){
        const [x0,x1,z0,z1]=area;
        for(let tries=0;tries<12;tries++){
          const x=x0+1+Math.random()*Math.max(0,x1-x0-2);
          const z=z0+1+Math.random()*Math.max(0,z1-z0-2);
          if(free(x,z)){npc.target={x,z};break}
        }
      }
      if(!npc.target)npc.idle=1+Math.random()*2;
    }
    if(npc.target){
      const dx=npc.target.x-p.x,dz=npc.target.z-p.z,dist=Math.hypot(dx,dz);
      if(dist>.22){
        const step=Math.min(dist,npc.speed*dt),x=p.x+dx/dist*step,z=p.z+dz/dist*step;
        const clear=other=>{
          const q=other.position,d=Math.hypot(x-q.x,z-q.z);
          return d>1.04||d>Math.hypot(p.x-q.x,p.z-q.z);
        };
        if(free(x,z)&&clear(P)&&people.every(other=>other===g||clear(other))){
          p.x=x;p.z=z;walking=true;
          g.rotation.y=turn(g.rotation.y,Math.atan2(dx,dz),1-Math.exp(-7*dt));
        }
      }
      if(!walking){npc.target=null;npc.idle=.65+Math.random()*2}
    }
  }
  npc.stride+=((walking ? .55 : 0)-npc.stride)*(1-Math.exp(-11*dt));
  npc.walkTime+=npc.stride>.01?dt*npc.speed*5:0;
  rig.body.position.y=0;
  walkPose(rig,npc.walkTime,npc.stride);
  const breath=now*.00175+npc.phase;
  rig.head.rotation.y=talk===g&&talkT>0?0:.125*Math.sin(breath);
  rig.torso.rotation.x=.018*Math.sin(breath);
}
