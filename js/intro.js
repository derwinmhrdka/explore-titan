// Intro sinematik setelah Play: MC datang dari drop off dan masuk lobi. Bisa dilewati.
function createIntro(){
  const el=document.createElement('div');el.id='intro';
  el.innerHTML='<div class="gelap"></div><i></i><i></i><p></p><h2><small></small><span></span></h2><button type="button">Lewati &#9654;&#9654;</button>';
  document.body.appendChild(el);
  const [gelap,,,teks,judul,skip]=el.children;
  const LAMA=15,potong=[0,3.2,6.4,9.2,11.6];
  const narasi=['Titan Center. Pukul 07.00.','Pintu terbuka. Seseorang datang...','Langkahnya tenang. Tatapannya tajam.','Hari ini bukan hari biasa.',''];
  let aktif=false,waktu=0,nama='',audio=null,adegan=-1;
  const halus=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},campur=(a,b,u)=>a+(b-a)*u;
  const zJalan=t=>campur(29,12,halus(t/12.5)*.6+Math.min(1,t/12.5)*.4);
  // suara dengung misterius dan dentum di tiap pergantian adegan
  function mulaiSuara(){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    const ac=new AC(),utama=ac.createGain(),saring=ac.createBiquadFilter();
    saring.type='lowpass';saring.frequency.value=320;utama.gain.setValueAtTime(0,ac.currentTime);utama.gain.linearRampToValueAtTime(.16,ac.currentTime+2);
    saring.connect(utama);utama.connect(ac.destination);
    for(const f of [55,55.6,82.4]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(saring);o.start()}
    audio={ac,utama};
  }
  function dentum(){
    if(!audio)return;const {ac}=audio,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(34,t+.5);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.001,t+.8);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.8);
  }
  function selesai(){
    if(!aktif)return;aktif=false;
    P.position.set(0,0,12);P.rotation.y=Math.PI;yaw=0;pitch=.42;t=0;
    R.toneMappingExposure=.78;tag.visible=!document.body.classList.contains('noui');
    document.body.classList.remove('intro');
    if(audio){const {ac,utama}=audio;utama.gain.linearRampToValueAtTime(0,ac.currentTime+.5);setTimeout(()=>ac.close(),700);audio=null}
  }
  skip.onclick=selesai;
  addEventListener('keydown',e=>{if(aktif&&(e.key==='Escape'||e.key==='Enter')){e.preventDefault();selesai()}});
  return{
    get active(){return aktif},
    start(n){aktif=true;waktu=0;adegan=-1;nama=n;document.body.classList.add('intro');tag.visible=false;jx=jy=0;mulaiSuara()},
    // gerakkan MC
    jalan(dt){
      if(!aktif)return;waktu+=dt;if(waktu>=LAMA){selesai();return}
      P.position.set(0,0,zJalan(waktu));P.rotation.y=Math.PI;
      walkPose(avatar,waktu*4.6,waktu<12.5?.6:0);
      if(waktu>9.2&&waktu<11.6)Hd.rotation.x=campur(.22,-.05,halus((waktu-9.4)/1.6)); // mengangkat kepala
    },
    // ambil alih kamera: 5 adegan
    kamera(){
      if(!aktif)return;
      const i=potong.filter(p=>waktu>=p).length-1,u=(waktu-potong[i])/((potong[i+1]||LAMA)-potong[i]),z=P.position.z,kepala=2.65*B.scale.y;
      if(i!==adegan){adegan=i;teks.textContent=narasi[i];dentum()}
      let tatap=[0,2,z],fov=60;
      if(i===0){C.position.set(campur(2.2,1.2,u),.35,z-campur(4,3,u));tatap=[0,campur(.5,1.2,u),z];fov=48}
      else if(i===1){C.position.set(campur(-3.2,-2,u),1,campur(9,11,u));tatap=[0,2.1,z];fov=campur(55,44,u)}
      else if(i===2){C.position.set(campur(6.5,4.2,u),campur(1.2,2.8,u),Math.min(z-.5+u*1.5,19.5));tatap=[0,1.9,z];fov=50}
      else if(i===3){C.position.set(campur(.9,.15,u),kepala-.15,z-campur(3.4,2,halus(u)));tatap=[0,kepala,z];fov=40}
      else{ // derek memutar dari depan ke posisi kamera permainan
        const s=halus(u/.85),miring=.42-sat((1-C.aspect)*2)*.08,r=6.5+sat((1-C.aspect)*2)*2.2,sudut=Math.PI*(1-s),jarak=campur(2.6,r*Math.cos(miring),s);
        C.position.set(Math.sin(sudut)*jarak,campur(kepala,2.2+r*Math.sin(miring),s),z+Math.cos(sudut)*jarak);tatap=[0,campur(kepala,2.1,s),z];fov=campur(45,60,s)}
      C.lookAt(...tatap);C.fov=fov;C.updateProjectionMatrix();
      // gelap sesaat di tiap potongan, suasana temaram lalu terang
      const dekat=Math.min(...potong.slice(0,4).map(p=>waktu>=p?waktu-p:1));
      gelap.style.opacity=Math.max(0,1-dekat/(waktu<1?.9:.28));
      R.toneMappingExposure=campur(.48,.78,halus((waktu-8)/4));
      const tampil=waktu>11.9;judul.style.opacity=tampil?Math.min(1,(waktu-11.9)*2):0;
      judul.children[0].textContent='EXPLORE TITAN';judul.children[1].textContent=nama;
    }
  };
}
