import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readdir, readFile} from 'node:fs/promises';

test('build inclui somente os arquivos públicos e suas referências existem',async()=>{
  execFileSync(process.execPath,['scripts/build.mjs']);
  assert.deepEqual((await readdir('dist')).sort(),['_headers','assets','fonts','index.html','src']);
  assert.deepEqual((await readdir('dist/src')).sort(),['animation.js','assets.js','main.js','photo-geometry.js','style.css']);
  assert.deepEqual((await readdir('dist/assets')).sort(),['desk.webp','hand.webp','night.webp','star.webp','tree.webp']);
  const html=await readFile('dist/index.html','utf8');
  assert.match(html,/src="\.\/src\/main\.js"/);
  assert.match(html,/href="\.\/src\/style\.css"/);
  const js=await readFile('dist/src/main.js','utf8');
  assert.match(js,/from '\.\/animation\.js'/);
});
