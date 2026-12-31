// Latar piksel statis. Gambar ulang hanya bila ukuran layar berubah.
function paintStudio(){
  const city=document.getElementById('city'),w=city.width=Math.round(innerWidth/Math.max(2,innerHeight/300));
  const h=city.height=Math.round(innerHeight/Math.max(2,innerHeight/300)),g=city.getContext('2d');
  let seed=8621;
  const rand=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
  function rect(color,x,y,a,b){
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b));
  }
  const sky=g.createLinearGradient(0,0,0,h*.78);
  for(const [y,color] of [[0,'#171946'],[.28,'#413477'],[.49,'#9660a1'],[.68,'#ef8d90'],[.84,'#ffbe86'],[1,'#f27186']])sky.addColorStop(y,color);
  rect(sky,0,0,w,h);
  for(let i=0;i<w*.33;i++){
    const x=rand(w),y=rand(h*.46);
    rect(i%3?'#ffffff75':'#ffefc4',x,y,1,1);
    if(i%13===0){
      rect('#fff7cc',x-1,y,3,1);rect('#fff7cc',x,y-1,1,3);
    }
  }
  const moonX=Math.round(w*.092),moonY=Math.round(h*.235),r=Math.round(h*.057);
  const glow=g.createRadialGradient(moonX,moonY,0,moonX,moonY,r*3.5);
  glow.addColorStop(0,'#ffe6b86b');glow.addColorStop(1,'#ffdbd600');
  rect(glow,0,0,w,h);
  for(let y=-r;y<=r;y++){
    const dx=Math.round(Math.sqrt(r*r-y*y));
    const bite=Math.sqrt(r*r-(y+r*.34)**2);
    const cut=isNaN(bite)?dx:Math.min(dx,Math.round(r*.52-bite));
    rect('#fff1be',moonX-dx,moonY+y,dx+cut,1);
  }
  // Nuansa ungu pada bayangan awan, pinggir bawah memantulkan cahaya senja.
  function cloud(x,y,size){
    for(let i=0;i<size;i+=2){
      const p=i/size,depth=Math.round((.54+.34*Math.sin(14*p)+.12*Math.sin(30*p))*Math.sin(Math.PI*p)*size*.17);
      rect('#705191',x+i,y-depth,2,depth+1);
      rect('#bc709e',x+i,y-2,2,3);
    }
    rect('#fa9f9f',x-3,y+1,size+8,1);
    rect('#ffaba450',x+size*.4,y+4,size*.7,1);
  }
  for(let x=-30;x<w;x+=60+rand(45))cloud(x,Math.floor(.39*h)+rand(h*.1),40+rand(54));
  for(let i=0;i<34;i++)rect('#ffd0ac55',rand(w),h*.47+rand(h*.15),8+rand(25),1);
  const ground=Math.round(.82*h);
  for(const [layer,wall,side,top] of [[0,'#ac638e','#965e8a','#d78293'],[1,'#635083','#51467b','#ac6699'],[2,'#30315d','#24264e','#755593'],[3,'#191e41','#131832','#474170']]){
    for(let x=-7;x<w;){
      const width=7+rand(9)+layer*4,y=ground-Math.floor(h*(.24-layer*.037))-rand(h*.16);
      const edge=Math.floor(width*.71);
      const roof=rand(4);
      if(!roof){
        rect(side,x+3,y-4,width-7,5);rect(side,x+5,y-10,1,8);
        rect('#ff8977',x+5,y-11,1,1);
      }
      if(roof===1)rect(side,x+2,y-3,6,4);
      rect(wall,x,y,width,ground-y);rect(side,x+edge,y,width-edge,ground-y);
      rect(top,x,y,width,1);
      if(layer){
        const dx=roof===1?5:4;
        for(let yy=y+3;yy<ground;yy+=4){
          for(let xx=x+2;xx<x+edge-1;xx+=dx){
            if(rand(3))rect(['#f6a789','#ffc884','#7666aa','#a477a8','#565287'][rand(5)],xx,yy,dx-2,2);
          }
        }
      }
      x+=width+rand(3);
    }
  }
  // Siluet atap dan pagar.
  rect('#151631',0,ground,w,h);
  for(let y=ground+3;y<h;y+=6)rect('#252448',0,y,w,1);
  for(let x=-w;x<=w*2;x+=36){
    for(let y=ground;y<h;y++)rect('#252448',x+(x-w/2)*(y-ground)/100,y,1,1);
  }
  rect('#12132b',0,ground-3,w,5);rect('#554169',0,ground-4,w,1);
  for(let x=0;x<w;x+=22){
    rect('#131532',x,ground-18,3,16);rect('#524065',x,ground-18,1,16);
  }
  rect('#131532',0,ground-19,w,3);rect('#78557e',0,ground-20,w,1);
  rect('#131532',0,ground-10,w,1);
}

function paintPodium(){
  const g=document.getElementById('podium').getContext('2d');
  function disk(y,w,h,color){
    g.fillStyle=color;
    for(let i=-h;i<=h;i++){
      const x=Math.round(w*Math.sqrt(1-(i/h)**2));
      g.fillRect(78-x,y+i,2*x,1);
    }
  }
  disk(21,77,15,'#100f29');
  disk(19,76,14,'#554d94');
  disk(17,76,14,'#29264f');
  disk(15,76,14,'#c6c1ff');
  disk(15,74,13,'#7268ac');
  disk(15,69,12,'#302e62');
  disk(15,63,10,'#92faff');
  disk(15,59,9,'#514f89');
  disk(15,49,7,'#484576');
  disk(16,34,5,'#2e295a');
  g.fillStyle='#94faff';
  for(let x=70;x<=85;x+=6)g.fillRect(x,31,4,1);
}
