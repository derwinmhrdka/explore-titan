// Jatuh dan bangun bertahap, dipakai NPC dan pemain. Pivot di kaki (rig.body), bayangan tetap di lantai.
// kolom: [detik, miring, angkat, torso, kepala, lengan x, lengan z, siku, paha, lutut]
const KD=[
  [0,    0,    0,   0,    0,    0,   .05, 0,    0,    0],
  [.14,  -.18, 0,   -.35, -.55, -.9, .6,  -.5,  .15,  .25],   // kena pukul: kepala tersentak
  [.38,  -.62, .12, -.25, -.35, -2,  1,   -.4,  -.5,  .7],    // hilang keseimbangan
  [.66,  -1.52,.3,  0,    .25,  -.5, 1.15,-.15, -.35, .35],   // punggung menghantam lantai
  [.8,   -1.44,.42, .05,  .4,   -.4, 1.2, -.2,  -.6,  .6],    // pantulan
  [1,    -1.55,.3,  0,    0,    -.1, 1.1, -.1,  -.05, .1],    // terkapar
  [1.9,  -1.55,.3,  0,    .1,   -.1, 1.05,-.1,  -.1,  .15],
  [2.45, -1.4, .32, 1.15, .3,   .45, .35, -.5,  -1,   1.5],   // duduk bertumpu tangan
  [2.95, -.35, 0,   .85,  .2,   -.7, .25, -.9,  -1.35,2.1],   // jongkok
  [3.35, 0,    0,   .25,  0,    -.2, .1,  -.25, -.45, .75],
  [3.6,  0,    0,   0,    0,    0,   .05, 0,    0,    0]
];
const KD_LAMA=3.6;
function poseJatuh(rig,t){
  let i=1;while(i<KD.length-1&&t>KD[i][0])i++;
  const a=KD[i-1],b=KD[i];let u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));
  u=i===2||i===3?u*u:u*u*(3-2*u); // jatuh dipercepat gravitasi, bangun halus
  const [,miring,angkat,torso,kepala,lx,lz,siku,paha,lutut]=a.map((v,k)=>v+(b[k]-v)*u);
  // turunkan badan saat jongkok supaya telapak tetap di lantai
  const jongkok=Math.max(0,Math.min(1,lutut/2.1))*(1-Math.min(1,-miring/1.5));
  rig.body.rotation.set(miring,0,0);rig.body.position.set(0,angkat-.5*jongkok,0);
  rig.torso.rotation.set(torso,0,0);rig.head.rotation.set(kepala,0,0);
  rig.arms.forEach((arm,k)=>{const s=k?1:-1;arm.rotation.set(lx,0,s*lz);rig.fore[k].rotation.set(siku,0,0)});
  rig.legs.forEach((leg,k)=>{leg.rotation.set(paha*(k?1:.85),0,0);
    const knee=leg.children.find(c=>!c.isMesh);if(knee)knee.rotation.set(lutut,0,0)});
}
function pulihkanPose(rig){poseJatuh(rig,0);}
