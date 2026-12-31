// World units are pixels along the vertical axis of the stairwell.
function createFireDrill(){
  const byId=id=>document.getElementById(id);
  const dialog=byId('drill'),start=byId('drillStart'),score=byId('drillScore');
  const floor=byId('drillFloor'),status=byId('drillStatus');
  const record=byId('drillRecord').querySelector('span');
  const controls=[...dialog.querySelectorAll('[data-direction]')];
  const stairs=byId('stairs'),art=createDrillArt(stairs,byId('drillLogo'));
  const flight=228,landing=48,step=10,saveKey='titan.fireDrill.best';
  const digits=n=>String(n).padStart(6,'0');
  const random=n=>Math.floor(Math.random()*n);
  const state={flight,landing,step,floorAt:i=>11-Math.floor((i%22)/2)};
  let best=0,previousGap,input,repeat,generated,swipe;
  try{best=Number(localStorage.getItem(saveKey))||0}catch{}

  function makeFlight(index){
    // Reserve a reachable lane even when a walker is at either end of its path.
    const difficulty=Math.min(1,state.score/800);
    const steps=difficulty<.45?[5,14]:[3,9,15];
    for(const tread of steps){
      const first=index===0&&tread===5;
      const possible=[0,1,2,3,4].filter(l=>Math.abs(previousGap-l)<=3&&(!first||l!==2));
      const gap=possible[random(possible.length)];
      previousGap=gap;
      const lanes=[0,1,2,3,4].filter(l=>l!==gap);
      const row={y:index*flight+landing+step*tread+3,people:[]};
      function person(lane){
        const npc={lane,style:random(8)};
        row.people.push(npc);
        lanes.splice(lanes.indexOf(lane),1);
        return npc;
      }
      if(first)person(2);
      const narrow=index===1&&tread===5;
      const patrol=!first&&!narrow&&((index===0&&tread===14)||Math.random()<.24+.42*difficulty);
      if(patrol){
        const left=gap>=3||(gap===2&&random(2));
        const range=difficulty<.6?2:1;
        const lo=left?Math.max(0,gap-1-range):gap+1,hi=left?gap-1:Math.min(4,gap+1+range);
        const walker=person(lo);
        // Other people stand outside the whole patrol, including its turn points.
        for(let l=lo+1;l<=hi;l++)lanes.splice(lanes.indexOf(l),1);
        Object.assign(walker,{lo,hi,phase:Math.random()*Math.PI*2,rate:1.5+difficulty*1.65});
      }
      const count=narrow?4:patrol?2+Math.floor(difficulty*1.6):2+Math.floor(2*difficulty+Math.random());
      while(lanes.length&&row.people.length<count)person(lanes[random(lanes.length)]);
      state.rows.push(row);
    }
  }
  function reset(){
    Object.assign(state,{distance:24,lane:2,target:2,rows:[],time:0,clock:0,score:0});
    previousGap=2;generated=0;
    while(generated<5)makeFlight(generated++);
    score.textContent=digits(0);floor.textContent='11';
  }
  function release(){
    input=swipe=null;
    for(const button of controls)button.classList.remove('held');
  }
  function show(mode){
    release();
    dialog.dataset.mode=state.mode=mode;
    for(const el of dialog.querySelectorAll('.drillBest'))el.textContent=digits(best);
    if(mode==='run'){byId('drillPause').focus({preventScroll:true});return}
    status.textContent=mode==='over'?'GAME OVER':mode==='pause'?'JEDA':'';
    start.textContent=mode==='over'?'Coba lagi':mode==='pause'?'Lanjut':'Mulai';
    byId('drillResult').querySelector('b').textContent=digits(state.score);
    start.focus({preventScroll:true});
  }
  function pause(){
    if(state.mode==='run')show('pause');
  }
  function finish(){
    const newBest=state.score>best;
    if(newBest){
      best=state.score;
      try{localStorage.setItem(saveKey,String(best))}catch{}
    }
    record.textContent=newBest?'REKOR BARU':'REKOR';
    show('over');
  }
  function steer(direction){
    state.target=Math.min(4,Math.max(0,state.target+direction));
  }
  function press(id,direction){
    if(state.mode!=='run')return;
    release();
    input={id,direction};repeat=.23;
    steer(direction);
    controls[direction<0?0:1].classList.add('held');
  }
  function advance(dt){
    state.time+=dt;
    state.score=Math.floor(state.time*10);
    const speed=48+44*Math.min(1,state.score/950);
    state.distance+=dt*speed;
    if(input){
      repeat-=dt;
      if(repeat<=0){steer(input.direction);repeat+=.125}
    }
    const delta=state.target-state.lane;
    state.lane+=Math.sign(delta)*Math.min(Math.abs(delta),dt*9);
    const index=Math.floor(state.distance/flight);
    while(generated<index+5)makeFlight(generated++);
    while(state.rows[0].y<state.distance-flight)state.rows.shift();
  }
  function update(dt){
    if(state.mode==='run'||state.mode==='ready'){
      state.clock+=dt;
      const running=state.mode==='run';
      if(running)advance(dt);
      // Animate the same crowd in the preview and during the run.
      for(const row of state.rows){
        for(const npc of row.people){
          if(npc.rate){
            const phase=state.clock*npc.rate+npc.phase;
            npc.lane=npc.lo+(npc.hi-npc.lo)*(.5+.5*Math.sin(phase));
            npc.facing=Math.cos(phase)>0?1:-1;
          }
          if(running&&Math.abs(row.y-state.distance)<8&&Math.abs(npc.lane-state.lane)<.61){
            finish();art.draw(state);return;
          }
        }
      }
      const value=digits(state.score);
      if(score.textContent!==value)score.textContent=value;
      const index=Math.floor(state.distance/flight);
      const ground=index>0&&index%22===0&&state.distance%flight<landing;
      const level=ground?'G':String(state.floorAt(index));
      if(floor.textContent!==level)floor.textContent=level;
    }
    art.draw(state);
  }
  start.onclick=()=>{
    if(state.mode==='over')reset();
    record.textContent='REKOR';
    show('run');
  };
  byId('drillPause').onclick=pause;
  byId('drillClose').onclick=()=>dialog.close();
  dialog.oncancel=e=>{e.preventDefault();if(state.mode==='run')pause();else dialog.close()};
  dialog.onclose=()=>{release();byId('drillOpen').blur()};
  window.addEventListener('blur',()=>{if(dialog.open)pause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)pause()});
  const directions={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1};
  dialog.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(directions[e.code]){
      e.preventDefault();
      if(!e.repeat)press(e.code,directions[e.code]);
    }else if(e.code==='KeyP'||e.code==='Space'){
      e.preventDefault();
      if(!e.repeat){
        if(state.mode==='run')pause();
        else start.click();
      }
    }
  });
  dialog.addEventListener('keyup',e=>{if(input?.id===e.code)release()});
  stairs.onpointerdown=e=>{
    if(state.mode!=='run')return;
    release();
    stairs.setPointerCapture(e.pointerId);
    swipe={id:e.pointerId,x:e.clientX,lane:state.target};
  };
  stairs.onpointermove=e=>{
    if(swipe?.id!==e.pointerId)return;
    const lanes=Math.round((e.clientX-swipe.x)/Math.min(56,innerWidth/10));
    state.target=Math.min(4,Math.max(0,swipe.lane+lanes));
  };
  stairs.onlostpointercapture=e=>{if(swipe?.id===e.pointerId)swipe=null};
  for(const button of controls){
    const dir=Number(button.dataset.direction);
    button.onpointerdown=e=>{
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      press(e.pointerId,dir);
    };
    button.onlostpointercapture=e=>{if(input?.id===e.pointerId)release()};
    button.onclick=e=>{if(!e.detail)steer(dir)};
  }
  return {
    get active(){return dialog.open},
    open(){
      reset();
      record.textContent='REKOR';
      dialog.showModal();
      show('ready');update(0);
    },
    update
  };
}
