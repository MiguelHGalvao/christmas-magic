import { mkdir, copyFile, rm, readdir, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'dist');
await rm(output,{ recursive:true, force:true });
await mkdir(path.join(output,'src'),{recursive:true});
for(const file of ['index.html','src/style.css','src/main.js','src/animation.js','src/assets.js','src/photo-geometry.js']){
  await copyFile(path.join(root,file),path.join(output,file));
}
for(const file of await readdir(path.join(root,'public'))){
  await cp(path.join(root,'public',file),path.join(output,file),{recursive:true});
}
console.log('Build estático concluído em dist/.');
