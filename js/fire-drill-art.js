// Pixel art for a cutaway stairwell. Keep the skyline stationary behind the shaft.
function createDrillArt(canvas,logo){
  const g=canvas.getContext('2d',{alpha:false});
  const sky=document.createElement('canvas');
  const ink='#111124',steel='#393c5d',edge='#7787ac',light='#c2d2dc';
  const yellow='#ffbf30',hot='#fff480',red='#ff503c';
  let w,h,cx,top,portrait,lastMode;
  function rect(x,y,width,height,color){
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),width,height);
  }
  function line(x,y,dx,dy,color,thickness=1){
    const steps=Math.max(Math.abs(dx),Math.abs(dy));
    for(let i=0;i<=steps;i++)rect(x+dx*i/steps,y+dy*i/steps,thickness,thickness,color);
  }
  function glow(x,y,r,color){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
    rect(x-r,y-r,2*r,2*r,grad);
  }
  function stripes(x,y,width){
    rect(x,y,width,6,ink);
    for(let i=0;i<width-6;i+=10)for(let k=0;k<5;k++)rect(x+i+4-k,y+k,5,1,yellow);
  }
  function label(value,x,y,size,color){
    g.font=size+'px "Press Start 2P", monospace';
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    g.fillText(value,x,y);
  }
  function drawLogo(){
    // Hand-lettered arcade marquee, with an extruded shadow and a stepped shine.
    const font={
      F:['111111','111111','110000','111110','111110','110000','110000','110000'],
      I:['1111','1111','0110','0110','0110','0110','1111','1111'],
      R:['111110','111111','110011','111111','111110','110110','110011','110011'],
      E:['111111','111111','110000','111110','111110','110000','111111','111111'],
      D:['111110','111111','110011','110011','110011','110011','111111','111110'],
      L:['11000','11000','11000','11000','11000','11000','11111','11111']
    };
    logo.width=portrait?132:74;logo.height=portrait?26:48;
    const c=logo.getContext('2d');
    function word(str,x,y){
      for(const letter of str){
        font[letter].forEach((row,j)=>{
          for(let i=0;i<row.length;i++)if(row[i]==='1'){
            const px=x+i*2+Math.floor((7-j)/3),py=y+j*2;
            c.fillStyle=ink;c.fillRect(px-2,py-2,6,10);
          }
        });
        x+=font[letter][0].length*2+2;
      }
    }
    function fill(str,x,y,shadow){
      const colors=['#fffce3','#fff3ad','#ffdf68','#ffb539','#ff8623','#ff5c26','#f53629','#d41b31'];
      for(const letter of str){
        for(let j=7;j>=0;j--)for(let i=0;i<font[letter][j].length;i++){
          if(font[letter][j][i]==='0')continue;
          const px=x+i*2+Math.floor((7-j)/3),py=y+j*2;
          if(shadow){c.fillStyle='#791637';c.fillRect(px,py,2,6);continue}
          c.fillStyle=colors[j];c.fillRect(px,py,2,2);
          if(j===0||font[letter][j-1][i]==='0'){c.fillStyle='#fffac0';c.fillRect(px,py,2,1)}
        }
        x+=font[letter][0].length*2+2;
      }
    }
    for(const draw of [word,(...args)=>fill(...args,true),fill]){
      draw('FIRE',portrait?5:10,3);
      draw('DRILL',portrait?65:5,portrait?3:25);
    }
  }
  function skyline(){
    sky.width=w;sky.height=h;
    const c=sky.getContext('2d');
    let seed=538;
    function rand(n){seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*n)}
    function block(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
    const gradient=c.createLinearGradient(0,0,0,h);
    ['#252350','#683f87','#db6078','#ff9960','#572f65'].forEach((color,i)=>gradient.addColorStop(i/4,color));
    block(0,0,w,h,gradient);
    for(let i=0;i<w*h/700;i++)block(rand(w),rand(h*.55),1,1,'#fff7cc88');
    for(let i=0;i<w/7;i++){
      const x=rand(w),y=rand(h*.45)+Math.round(h*.12);
      for(let j=0;j<3;j++)block(x-rand(40),y+j*2,rand(88)+8,2,'#fc99ad25');
    }
    for(let layer=0;layer<3;layer++){
      const wall=['#754273','#412f60','#242342'][layer];
      const rim=['#af537b','#8a497a','#54406c'][layer];
      const spacing=4+layer*2;
      for(let x=-15;x<w;){
        const width=(rand(5)+4)*spacing,y=Math.round(h*(.39+.14*layer))+rand(h*.31);
        block(x,y,width,h,wall);block(x,y,width,2,rim);
        block(x+4,y-5,width-12,5,wall);
        if(rand(2)){
          const length=rand(37)+12;
          block(x+9,y-length,1,length,wall);
          block(x+8,y-length,3,2,'#ffb2a2');
        }
        for(let j=y+6;j<h;j+=spacing+1)for(let i=x+3;i<x+width-3;i+=spacing){
          if(rand(5)<2)block(i,j,spacing-2,spacing-3,rand(3)?'#ffad7188':'#ffd88a');
        }
        x+=width+rand(6);
      }
    }
  }
  function beam(x,scroll){
    rect(x,0,17,h,ink);rect(x+2,0,13,h,steel);
    rect(x+2,0,2,h,edge);rect(x+6,0,7,h,'#21233f');
    for(let i=-72;i<h;i+=72){
      const y=i-scroll%72;
      rect(x,y,17,12,ink);rect(x+1,y+1,15,8,'#515678');
      for(const dx of [3,11])rect(x+dx,y+3,2,2,light);
    }
  }
  function pipe(x,scroll){
    rect(x-2,0,13,h,ink);rect(x,0,9,h,'#982b42');
    rect(x+1,0,5,h,'#e85642');rect(x+2,0,2,h,'#ff9765');
    for(let i=-60;i<h+60;i+=60){
      const y=i-scroll%60;
      rect(x-2,y,13,7,ink);rect(x-1,y+1,11,4,edge);rect(x+1,y+1,3,4,light);
    }
  }
  function backdrop(scroll){
    g.drawImage(sky,0,0);
    g.save();g.translate(cx,0);
    rect(-181,0,362,h,'#1c193a59');
    for(let i=-90;i<h+90;i+=90){
      const y=i-scroll%90;
      rect(-182,y,364,7,ink);rect(-182,y,364,1,'#646188');
      for(let x=-150;x<180;x+=60){
        rect(x,y,4,90,'#24223f');rect(x+1,y,1,90,'#584564');
        line(x+5,y+10,16,16,'#ffeec029',2);
        line(x+5,y+16,8,8,'#ffeec029',1);
      }
    }
    for(const side of [-1,1]){
      beam(181*side-8,scroll);
      pipe(198*side-4,scroll);
    }
    g.restore();
  }
  function lightBox(x,y,time){
    const on=Math.sin(time*5)>.1;
    rect(x-9,y-2,18,4,ink);rect(x-6,y-9,12,7,'#8d2944');
    rect(x-4,y-11,8,10,on?red:'#b83d4d');rect(x-3,y-9,3,6,on?'#ffeda0':'#fa7355');
    if(on)glow(x,y-7,26,'#ff432dbb');
  }
  function door(x,y,level,time){
    // Recessed fire door, luminous exit sign, push bar and wall stencil.
    rect(x-80,y-88,160,90,ink);
    rect(x-78,y-85,156,85,steel);
    rect(x-77,y-84,154,3,'#575978');
    rect(x-77,y-20,154,18,'#292943');
    rect(x-77,y-25,154,3,'#db5346');
    rect(x-32,y-66,64,67,ink);
    rect(x-30,y-64,60,64,edge);rect(x-28,y-62,56,62,'#29233b');
    rect(x-26,y-60,52,60,'#984052');rect(x-24,y-58,48,56,'#c14b49');
    rect(x-12,y-53,24,18,ink);rect(x-10,y-51,20,14,'#405477');
    for(let i=0;i<10;i++)rect(x-9+i,y-42-i,5,1,'#6997a9');
    rect(x-23,y-26,46,7,ink);rect(x-21,y-26,42,4,edge);rect(x-20,y-26,40,1,light);
    rect(x-22,y-80,44,13,ink);rect(x-20,y-79,40,10,'#119578');
    label('EXIT',x,y-73,8,'#e6ffea');glow(x,y-74,29,'#56ffd74a');
    lightBox(x-52,y-43,time);
    rect(x-61,y-35,18,19,ink);rect(x-59,y-33,14,15,'#c54446');
    rect(x-56,y-30,8,6,'#fff1cf');rect(x-55,y-29,6,4,red);
    label('LT.',x+53,y-62,7,light);
    label(String(level),x+53,y-43,18,'#fff1c5');
    stripes(x-78,y-6,46);stripes(x+32,y-6,46);
  }
  function landing(x,y,dir,index,s){
    if(index===0)door(x,y,11,s.clock);
    else if(index%2===0){
      // The next door sits beside the incoming flight, clear of the last steps.

      rect(-10,y,184,57,ink);
      rect(-10,y,182,48,'#556480');
      for(let i=0;i<3;i++)rect(-10,y+16*i,182,1,edge);
      stripes(-10,y+48,180);
      for(let i=0;i<5;i++)rect(10+32*i,y,1,48,edge);
    }else{
      lightBox(x+80,y,s.clock);
    }
    rect(x-82,y,164,s.landing+9,ink);
    rect(x-80,y,160,s.landing,'#7887a8');
    for(let j=0;j<3;j++)for(let l=0;l<5;l++){
      rect(x-79+l*32,y+1+16*j,31,15,'#8d9db7');
      rect(x-78+l*32,y+1+16*j,30,1,'#aebbd0');
    }
    stripes(x-80,y+s.landing,160);
    for(const dx of [46,56]){
      for(let i=-8;i<=8;i++)rect(x+(dx-Math.abs(i))*dir-2,y+24+i,5,1,'#ffed9e');
    }
  }
  function stairs(x,y,dir){
    for(let i=0;i<18;i++){
      const a=x+i*10*dir,b=y+i*10;
      for(let j=0;j<6;j++){
        const left=a+Math.round(j*10/6)*dir-80;
        rect(left-2,b+j,164,1,ink);
        rect(left,b+j,160,1,j===0?'#bac9d8':'#92a6bf');
        if(j<4)for(let l=1;l<5;l++)rect(left+l*32-1,b+j,2,1,'#dae6ee');
        for(const off of [0,154])rect(left+off,b+j,6,1,'#697e9f');
      }
      const left=a+dir*10-80;
      rect(left-2,b+6,164,5,ink);rect(left,b+6,160,1,'#e4ecee');
      rect(left,b+7,160,3,'#546387');rect(left,b+9,160,1,'#414c70');
    }
  }
  function rail(x,y,dir,height){
    for(let i=0;i<=18;i+=3){
      const a=x+i*dir*10,b=y+i*10;
      rect(a-3,b-height,6,height+1,ink);rect(a-1,b-height+2,2,height-3,edge);
      rect(a-4,b-3,8,5,ink);rect(a-3,b-2,6,2,steel);
    }
    for(const dy of [-Math.floor(height/2),-height]){
      line(x-2,y+dy-2,180*dir,180,ink,5);
      line(x-1,y+dy-1,180*dir,180,dy===-height?'#dc6b1c':steel,3);
      line(x-1,y+dy-2,180*dir,180,dy===-height?yellow:edge,2);
      if(dy===-height)line(x,y+dy-2,180*dir,180,hot);
    }
  }
  const shirts=['#48cfcc','#aa8bea','#ef7895','#81abe8','#fbf1db','#75d283','#e2815f','#5894bc'];
  const skin=['#ffcb92','#e19b68','#ffd19f','#bd7653'];
  const hair=['#302338','#653242','#462b32','#844332'];
  function person(x,y,style,facing,walk,clock){
    const hero=style===-1,face=hero?skin[0]:skin[style%4],head=hair[style%4];
    const shirt=hero?'#ff6520':shirts[style],stride=walk?Math.round(2*Math.sin(clock*16)):0;
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(facing||1,1);
    function box(a,b,c,d,color){rect(a,b,c,d,color)}
    box(-11,-2,22,4,'#1c1c39a1');box(-8,2,16,1,'#1c1c3977');
    if(hero){
      box(-12,-2,24,3,hot);box(-9,1,18,2,'#ff9225');
      glow(0,-14,26,'#ffd42e66');
    }else if(facing){
      for(let i=-3;i<=3;i++)box(12-Math.abs(i),-4+i,3,1,'#ffedae');
    }
    for(const side of [-1,1]){
      const dx=side*4+side*stride;
      box(dx-3,-11,6,10,ink);box(dx-3,-4,8,4,ink);
      box(dx-2,-10,4,6,hero?'#374862':'#495275');
      box(dx-1,-3,5,2,hero?hot:'#d8e4ee');
    }
    if(stride!==0)g.translate(0,-1);
    if(style%2===1){
      box(-10,-26,20,16,ink);box(-9,-25,18,13,head);
    }
    box(-7,-18,14,11,ink);box(-6,-18,12,9,shirt);
    box(-6,-10,12,2,hero?yellow:'#26243b');
    if(hero){
      box(-6,-13,12,2,hot);box(-1,-18,2,9,ink);
      box(-4,-18,2,6,hot);box(3,-18,2,6,hot);
    }else{
      box(-3,-18,6,2,'#fff2e0');box(-1,-17,2,6,ink);
      box(-2,-13,4,3,'#fff2e0');
    }
    for(const side of [-1,1]){
      const dx=side*8-side*stride;
      box(dx-2,-17,5,10,ink);box(dx-1,-16,3,5,shirt);
      box(dx-1,-11,3,3,hero?'#414767':face);
      if(hero)box(dx-1,-13,3,2,hot);
    }
    box(-9,-29,18,12,ink);box(-6,-19,12,3,ink);
    box(-8,-28,16,10,face);box(-5,-19,10,2,face);
    box(-8,-27,2,8,'#ba7155');
    const look=facing?2:0;
    if(hero){
      box(-10,-32,20,8,ink);box(-7,-35,14,5,ink);
      box(-9,-31,18,6,'#ff7617');box(-6,-34,12,6,yellow);
      box(-4,-34,6,2,'#fffaad');box(-12,-28,24,4,ink);
      box(-11,-28,22,2,hot);box(-8,-25,17,6,ink);
      box(-6,-24,13,4,'#238299');box(-4,-24,10,2,'#75fff1');
      box(-3,-24,3,3,'#eeffff');box(-8,-19,4,3,'#ff5527');
    }else{
      box(-9,-31,18,6,ink);box(-7,-33,14,4,ink);
      box(-8,-30,16,5,head);box(-6,-32,12,5,head);
      box(-8,-26,3,5,head);box(-5,-30,7,1,'#ffffff32');
      if(style%2)box(4,-27,4,4,head);
      if(style===2||style===6){
        box(-6,-36,8,5,ink);box(-5,-35,6,4,head);
      }
      if(style%3===0){
        box(-7+look,-24,13,2,ink);
        for(const a of [-6,1]){box(a+look,-24,6,5,ink);box(a+look+1,-23,4,3,'#fffce2')}
      }
      for(const a of [-4,3])box(a+look,-23,2,3,ink);
      box(look-1,-19,3,1,'#953f42');
    }
    if(hero){
      const y=-47+Math.round(Math.sin(clock*6)*2);
      for(let i=0;i<7;i++)box(-7+i,y+i,15-i*2,1,ink);
      for(let i=0;i<5;i++)box(-5+i,y+1+i,11-i*2,1,hot);
    }
    g.restore();
  }
  function draw(s){
    const ready=s.mode==='ready';
    const narrow=innerWidth/innerHeight<=1.1;
    const scale=Math.min(innerHeight/(ready&&narrow?564:382),innerWidth/(ready&&!narrow?650:390));
    const width=Math.round(innerWidth/scale),height=Math.round(innerHeight/scale);
    if(width!==w||height!==h||portrait!==narrow){
      canvas.width=w=width;canvas.height=h=height;portrait=narrow;
      skyline();drawLogo();
    }else if(lastMode===s.mode&&(s.mode==='over'||s.mode==='pause'))return;
    lastMode=s.mode;
    cx=Math.round(w*(ready&&!narrow?.688:.5));
    top=Math.round(ready?(narrow?Math.max(200,h*.31):Math.max(126,h*.26)):Math.max(65*h/innerHeight+54,h*.24));
    const scroll=Math.round(s.distance)-top;
    backdrop(scroll);
    g.save();g.translate(cx,-scroll);
    const current=Math.floor(s.distance/s.flight);
    const actors=[];
    for(let i=Math.max(0,current-1);i<=current+4;i++){
      const y=i*s.flight,dir=i%2?-1:1,x=-dir*90;
      if(y>scroll+h+90)break;
      if(i%2===1)door(94,y+s.flight,(i+1)%22===0?'G':s.floorAt(i+1),s.clock);
      landing(x,y,dir,i,s);
      stairs(x,y+s.landing,dir);
      rail(x+dir*81,y+s.landing,dir,25);
      rail(x-dir*84,y+s.landing,dir,14);
      for(const row of s.rows){
        if(row.y<y||row.y>=y+s.flight)continue;
        for(const npc of row.people)actors.push({...npc,y:row.y});
      }
      if(i===current)actors.push({y:s.distance,lane:s.lane,style:-1,facing:dir});
    }
    // Project a lane across each switchback. Horizontal input stays screen-relative.
    function laneX(y,lane){
      const direction=Math.floor(y/s.flight)%2?-1:1;
      return direction*(Math.max(0,y%s.flight-s.landing)-90)+(lane-2)*32;
    }
    for(let d=3;d<102;d++){
      const y=Math.round(s.distance)+d,x=laneX(y,s.lane);
      g.globalAlpha=1-d/102;
      rect(x-12,y,25,1,'#ffd24b55');
      if(d%12<6)rect(x-2,y,5,1,hot);
    }
    g.globalAlpha=1;
    actors.sort((a,b)=>a.y-b.y);
    for(const a of actors){
      const delta=Math.max(0,a.y%s.flight-s.landing);
      const py=a.y-delta%10*.4;
      person(laneX(a.y,a.lane),py,a.style,a.facing,a.style===-1?s.mode==='run':!!a.rate,s.clock);
    }
    g.restore();
  }
  return {draw};
}
