const planDialog=document.getElementById('floorPlan');
function createMap(){
  const mini=document.getElementById('m').getContext('2d');
  const areaName=document.getElementById('areaName');
  const plan=document.getElementById('plan').getContext('2d');
  const location=document.getElementById('location');
  const {cx,entry,seats,apron}=ground.theater;
  const paper='#f8f0dc',ink='#34292c',wine='#7b283e',route='#067979';
  const X=x=>470-x*10,Z=z=>248-z*10;

  function marker(ctx,x,z,angle){
    ctx.save();ctx.translate(x,z);ctx.rotate(angle);
    ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(14,14);ctx.lineTo(0,9);ctx.lineTo(-14,14);
    ctx.closePath();ctx.fillStyle='#df4835';ctx.fill();
    ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  function drawPlan(p,place){
    const g=plan;
    const rect=(x0,x1,z0,z1,c)=>{
      g.fillStyle=c;g.fillRect(X(x1),Z(z1),10*(x1-x0),10*(z1-z0));
    };
    const label=(str,x,z,size=22,c=ink)=>{
      g.fillStyle=c;g.font='bold '+size+'px system-ui';g.fillText(str,X(x),Z(z));
    };
    g.textAlign='center';g.textBaseline='middle';
    g.fillStyle='#393031';g.fillRect(0,0,840,800);
    rect(-33,43,-52,20,'#95847a');
    for(const [x0,x1,z0,z1] of ground.areas)rect(x0,x1,z0,z1,paper);
    rect(12.5,42.5,-45.7,-1.4,'#f2d9d0');
    rect(26.6,33.4,-1.5,8.5,'#f2d9d0');
    rect(12.6,25.8,-1,8.4,'#ded1bd');rect(34.2,42.4,-1,8.4,'#ded1bd');
    rect(12.6,42.4,-51.4,-46.2,'#c2ae98');
    rect(-32.4,-12.5,-4.6,-1.3,'#c2ae98');
    rect(-32.4,-12.5,-19.4,-11.5,'#c2ae98');
    for(const [x0,x1,z0,z1,y] of ground.obstacles)if(!y)rect(x0,x1,z0,z1,'#ad946d');
    for(const d of doors)rect(d.x-2.6,d.x+2.6,d.z-1,d.z+1,'#75d7d2');
    for(const l of lifts)if(l.x<0)rect(l.x-1.6,l.x+1.6,l.z> -8?-5:-15,l.z> -8?-1.5:-11,'#745e43');
    for(let i=0;i<10;i++){
      rect(cx-3.2,cx+3.2,-1.3-i,-1-i,'#b58674');
      rect(-20.9+i*.9,-20.6+i*.9,5.3,8.7,paper);
    }
    for(const {x,z,angle} of seats){
      g.save();g.translate(X(x),Z(z));g.rotate(-angle);g.fillStyle=wine;
      g.fillRect(-5,-6,10,12);g.restore();
    }
    g.fillStyle=wine;g.beginPath();g.moveTo(X(21),Z(-45));g.lineTo(X(39),Z(-45));
    for(let x=39;x>=21;x-=.5)g.lineTo(X(x),Z(apron(x)));
    g.fill();
    g.beginPath();g.moveTo(X(0),Z(19));g.lineTo(X(0),Z(14));g.lineTo(X(cx),Z(14));g.lineTo(X(cx),Z(-33));
    g.strokeStyle=route;g.setLineDash([9,7]);g.lineWidth=5;g.stroke();g.setLineDash([]);
    label('Pintu utama',0,22.4,20,paper);
    label('Rakuni',-10,16.4,18);
    label('Lobi',2,4,28);label('Lift',-22,-8);
    label('Tangga Lt. 2',-19,11,19);
    label('Adrian',-8,-31,28);label('Ruang serbaguna',-8,-34,19);
    label('WC',38.3,3.6);label('WC',19.2,3.6);
    label('Pintu tengah',20,11.4,18,route);
    label('Titan',20,-7,24,wine);label('Theater',20,-10,24,wine);
    label('Panggung',cx,-40,23,paper);
    label('Belakang panggung',27,-48.8,18);
    const onFloor=p.x<50&&p.y<4&&p.z<=20.6;
    if(onFloor)marker(g,X(p.x),Z(p.z),-P.rotation.y);
    location.textContent=onFloor?'Anda di '+place:'Posisi di '+place;
  }
  function placeName({x,y,z}){
    if(x>50)return 'Lt. 11';
    if(z>20.6)return 'Luar';
    if(y>=4)return 'Lt. 2';
    if(x>12&&z<entry)return 'Teater';
    if(z<-20)return 'Adrian';
    if(x<-12&&z<-4)return 'Lift';
    return 'Lobi';
  }
  document.getElementById('mapButton').onclick=()=>{
    planDialog.showModal();
    drawPlan(P.position,placeName(P.position));
  };
  document.getElementById('closePlan').onclick=()=>planDialog.close();
  planDialog.onclick=e=>{if(e.target===planDialog)planDialog.close()};
  return function map(){
    const p=P.position,place=placeName(p);
    if(areaName.textContent!==place)areaName.textContent=place;
    if(planDialog.open)return;
    const k=6;
    mini.clearRect(0,0,320,320);
    function rect([x0,x1,z0,z1],color){
      mini.fillStyle=color;
      mini.fillRect(160+(x0-p.x)*k,160+(z0-p.z)*k,(x1-x0)*k,(z1-z0)*k);
    }
    for(const a of zones){
      const h=hOf(a,(a[0]+a[1])/2,(a[2]+a[3])/2);
      if(Math.abs(h-p.y)<3.6)rect(a,paper);
    }
    if(p.y<4&&p.x<50){
      rect([cx-2,cx+2,-34,19],'#e3a59a');
      rect([21,39,-45,-35],wine);
    }
    for(const o of obs)if(Math.abs((o[4]||0)-p.y)<2.5)rect(o,o[5]===1.55?wine:'#a68c66');
    for(const d of doors)rect([d.x-2.6,d.x+2.6,d.z-.6,d.z+.6],'#279aab');
    for(const l of lifts)if(p.y<4)rect([l.x-1,l.x+1,l.z-.5,l.z+.5],'#e0a020');
    marker(mini,160,160,Math.PI-P.rotation.y);
  };
}
