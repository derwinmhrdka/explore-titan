// Setiap ikon memakai posisi kepala, badan, lengan, dan kaki dalam bidang 48 × 48.
const dances=[
  {id:'jawa',name:'Joged Jawa',speed:2.6,icon:[24,7,'M24 15L24 26','M3 12L8 21L18 15H30L40 18L45 8','M21 26L13 32L16 43M27 26L35 32L32 43']},
  {id:'disco',name:'Disco',speed:4,icon:[22,9,'M23 17L26 27','M17 26L12 19L18 17H28L41 3','M23 27L12 43M29 27L34 43']},
  {id:'shuffle',name:'Shuffle',speed:5.6,icon:[30,6,'M26 14L20 26','M5 22L12 13L21 14L31 21L41 18','M18 25L16 35L6 33M22 26L33 32L26 43']},
  {id:'robot',name:'Robot',speed:3.3,icon:[22,7,'M23 16L23 27','M4 5V16H41V27','M20 27L13 28V43M26 27H35V43']},
  {id:'hiphop',name:'Hip Hop',speed:4.6,icon:[20,10,'M22 18L26 28','M6 14L11 25L17 19L29 16L36 23L43 11','M23 28L11 32L7 43M28 28L37 32L41 43']},
  {id:'dab',name:'Dab',speed:3,icon:[27,15,'M23 20L20 28','M26 12L12 20L22 22L43 4','M18 28L9 43M23 28L30 36L39 42']},
  {id:'koplo',name:'Koplo',speed:4.2,icon:[23,9,'M23 17L27 27','M14 6L9 15L19 17L30 18L36 11L32 3','M24 27L13 35L16 43M29 27L33 43']},
  {id:'wave',name:'Wave',speed:2.9,icon:[25,7,'M25 15L20 27','M3 22L11 13L20 16L30 15L38 22L45 15','M18 27L13 43M23 27L32 34L29 43']}
];

function createEmoteWheel(trigger,onSelect){
  const dialog=document.getElementById('emotes'),center=document.getElementById('emoteCenter');
  const options=dances.map((dance,i)=>{
    const button=document.createElement('button');
    button.className='emote';
    button.style.setProperty('--angle',i*360/dances.length+'deg');
    const [x,y,body,arms,legs]=dance.icon;
    button.innerHTML=`<span><svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="${x}" cy="${y}" r="4.5" fill="currentColor" stroke="none"/>
      <path d="${body}" stroke-width="10"/><path d="${arms}" stroke-width="4.6"/>
      <path d="${legs}" stroke-width="5.7"/></svg>${dance.name}</span>`;
    button.addEventListener('click',()=>{dialog.close();onSelect(dance)});
    dialog.appendChild(button);
    return button;
  });
  function open(current){
    options.forEach((button,i)=>button.setAttribute('aria-pressed',String(current===dances[i])));
    center.classList.toggle('stop',!!current);
    center.querySelector('span').textContent=current?'Berhenti':'Tutup';
    center.onclick=()=>{dialog.close();if(current)onSelect(null)};
    trigger.setAttribute('aria-expanded','true');
    dialog.showModal();
  }
  dialog.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('keydown',e=>{
    const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];
    if(!step)return;
    e.preventDefault();
    const index=options.indexOf(document.activeElement);
    options[(index===-1?(step>0?0:options.length-1):index+step+options.length)%options.length].focus();
  });
  return {dialog,open};
}

function animateDance(avatar,dance,time){
  const {body,torso,head,arms,fore}=avatar;
  const phase=time*dance.speed,q=Math.sin(phase),r=Math.cos(phase),beat=Math.sin(phase*2);
  const bounce=.5-.5*Math.cos(phase*2);
  let sway=.09*q,drop=.035+.08*bounce;
  torso.rotation.set(.06*bounce,.2*q,-.06*q);
  head.rotation.set(.09*beat,-.12*q,.09*r);
  // Atur pinggul dulu agar kedua kaki menapak saat badan bergoyang.
  switch(dance.id){
    case 'jawa':
      sway=.145*q;drop=.085+.045*beat;
      head.rotation.z=.21*Math.sin(phase+.9);
      break;
    case 'disco':
      torso.rotation.set(-.08,.38*q,.16*q);head.rotation.y=.35*q;
      break;
    case 'shuffle':
      drop=.09*Math.abs(r);sway=.062*q;torso.rotation.x=.21;
      break;
    case 'robot':
      sway=.1*Math.tanh(5*q);drop=.07+.045*Math.tanh(5*beat);
      torso.rotation.set(0,.45*Math.tanh(6*r),0);
      head.rotation.set(.17*Math.tanh(6*beat),-.5*Math.tanh(6*q),0);
      break;
    case 'hiphop':
      drop=.095+.22*bounce;torso.rotation.set(.14+.25*bounce,-.41*q,-.21*q);
      head.rotation.x=-.17+.14*beat;
      break;
    case 'dab':
      drop=.06+.19*bounce;torso.rotation.set(.29*bounce,-.23*q,-.25*q);
      head.rotation.set(.39*bounce,-.43*q,-.17*q);
      break;
    case 'koplo':
      sway=.17*q;drop=.13+.08*beat;
      torso.rotation.set(-.1*beat,.43*r,.2*q);head.rotation.z=-.27*q;
      break;
    case 'wave':
      sway=.145*r;drop=.09+.05*beat;
      torso.rotation.set(.06*r,.17*r,.28*q);head.rotation.z=-.33*Math.sin(phase-.6);
      break;
  }
  body.position.x=sway;
  body.position.y-=drop*body.scale.y;
  for(let i=0;i<2;i++){
    const s=i?1:-1,up=Math.max(0,s*q),down=Math.max(0,-s*q);
    const arm=arms[i].rotation,elbow=fore[i].rotation;
    let lift=0,forward=0,out=.075;
    switch(dance.id){
      case 'jawa':
        arm.set(-.37,0,s*(1.25+.31*q*s));
        elbow.set(-.35,0,s*(.8+.62*q*s+.17*beat));
        lift=.14*down;forward=.17*down;
        break;
      case 'disco':
        arm.set(-.37,0,s*(.58+1.99*up));
        elbow.set(-.38+.32*up,0,-s*1.18*(1-up));
        out=.2;lift=.095*down;
        break;
      case 'shuffle':
        arm.set(.13-.92*s*q,0,s*.24);
        elbow.set(-1.25+.25*s*q,0,0);
        lift=.35*up;forward=.38*r*s;out=0;
        break;
      case 'robot':
        arm.set(0,0,s*1.54);
        elbow.set(0,0,1.56*Math.tanh(6*q));
        lift=.17*Math.max(0,s*r)**3;
        break;
      case 'hiphop':
        arm.set(-.56+.44*s*q,0,s*(.8+.46*r));
        elbow.set(-1.32-.62*beat,0,s*(.68+beat));
        out=.24;lift=.11*down;
        break;
      case 'dab':
        arm.set(-.48*(1-down),-s*.91*down,s*(.53+1.66*up+1.04*down));
        elbow.set(-.4*(1-up)+1.46*down,0,s*2.62*down);
        out=.21;forward=.12*s*q;
        break;
      case 'koplo':
        arm.set(-.58-.48*s*r,0,s*(1.06+.44*beat));
        elbow.set(-.42,0,s*(1.38+.47*s*r));
        lift=.21*down;forward=.22*down;
        break;
      case 'wave':
        arm.set(-.22,0,s*1.56+.57*Math.sin(phase+s*.56));
        elbow.set(-.21,0,.92*Math.cos(phase+s*1.25));
        lift=.09*up;out=.12;
        break;
    }
    avatar.step(i,s*out-sway,drop+lift,forward);
  }
}
