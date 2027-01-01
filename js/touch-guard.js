// Cegah browser HP (terutama iOS Safari, yang mengabaikan user-scalable=no) memperbesar layar saat bermain.
(()=>{
const tahan=e=>e.preventDefault(),opsi={passive:false};
for(const jenis of ['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(jenis,tahan,opsi);
// dua jempol (analog + tombol) tidak boleh dianggap cubit untuk zoom
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},opsi);
// ketuk ganda cepat di area main tidak boleh jadi zoom
let terakhir=0;
document.addEventListener('touchend',e=>{
  const t=e.target;
  if(!t.closest||!(t.tagName==='CANVAS'&&!t.closest('dialog,#home')||t.closest('#j,#p,#u,#run')))return;
  if(e.timeStamp-terakhir<350)e.preventDefault();
  terakhir=e.timeStamp;
},opsi);
})();
