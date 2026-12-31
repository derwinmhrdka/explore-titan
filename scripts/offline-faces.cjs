// Jalankan dari root proyek setelah mengganti foto bawaan di assets/.
const fs=require('node:fs');
const faces=['ival','amru','rizky'].map(name=>
  'data:image/jpeg;base64,'+fs.readFileSync('assets/'+name+'_face.jpg').toString('base64')
);
fs.writeFileSync('js/offline-faces.js',
  '// Dibuat oleh scripts/offline-faces.cjs\nloadPortraits('+JSON.stringify(faces,null,2)+');\n');
