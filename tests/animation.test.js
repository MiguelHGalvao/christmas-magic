import test from 'node:test';
import assert from 'node:assert/strict';
import { DURATION, TIMELINE, clamp, mix, ease, segment, starCamera, rng, pathLength, partialPath } from '../src/animation.js';
test('linha do tempo crescente e completa',()=>{
  const values=Object.values(TIMELINE);
  assert.equal(values[0],0);assert.equal(values.at(-1),DURATION);
  assert.ok(values.every((v,i)=>i===0||v>values[i-1]));
});
test('interpolação limitada e contínua',()=>{
  assert.equal(clamp(-5),0);assert.equal(clamp(5),1);
  assert.equal(ease(0),0);assert.equal(ease(.5),.5);assert.equal(ease(1),1);
  assert.equal(segment(15,10,20),.5);assert.equal(mix(10,20,.5),15);
});
test('a ponta da caneta percorre distância real',()=>{
  const points=[[0,0],[3,4],[3,14]];
  assert.equal(pathLength(points),15);
  assert.deepEqual(partialPath(points,0).at(-1),[0,0]);
  assert.deepEqual(partialPath(points,.5).at(-1),[3,6.5]);
  assert.deepEqual(partialPath(points,1).at(-1),[3,14]);
});
test('semente reproduz os mesmos efeitos',()=>{
  const a=rng(25),b=rng(25);
  for(let i=0;i<100;i++)assert.equal(a(),b());
});

test('zoom preserva a continuidade e centraliza a estrela',()=>{
  const radius=310;
  for (let i=0;i<=100;i++){
    const t=i/100, {scale,offsetY}=starCamera(t,radius);
    assert.ok(Math.abs(offsetY-242*scale+242*(1-t))<1e-9);
    assert.ok(Math.abs(offsetY-242*scale)+39*scale<=360);
  }
  assert.deepEqual(starCamera(0,radius),{scale:1,offsetY:0});
});

test('a caneta encosta no primeiro traço e levanta entre os traços',async()=>{
  const {penState}=await import('../src/animation.js');
  assert.equal(penState(0).touching,false);
  assert.deepEqual(penState(.45).tip,[0,-207]);
  assert.equal(penState(.45).touching,true);
  assert.equal(penState(6.55).touching,false);
  assert.equal(penState(6.65).touching,true);
  assert.equal(penState(9.8).touching,false);
  for(let t=0; t<=10; t+=.02){
    assert.ok(penState(t).tip.every(Number.isFinite));
  }
});

test('a caneta acompanha o contorno da árvore e os cinco fios na versão fotorealista',async()=>{
  const {penState}=await import('../src/animation.js');
  const {PHOTO}=await import('../src/photo-geometry.js');
  assert.equal(PHOTO.tree.garlands.length,5);
  assert.deepEqual(penState(.45,true).tip,PHOTO.tree.outline[0]);
  assert.deepEqual(penState(6.45,true).tip,PHOTO.tree.outline.at(-1));
  assert.equal(penState(6.5,true).touching,false);
  for(let i=0;i<5;i++){
    const t=6.57+i*.43;
    assert.equal(penState(t,true).touching,true);
    assert.deepEqual(penState(t,true).tip,PHOTO.tree.garlands[i][0]);
  }
  for(let t=0;t<=10;t+=.02)assert.ok(penState(t,true).tip.every(Number.isFinite));
  assert.ok(PHOTO.tree.lights.length>=75);
});

test('o relevo da estrela apresenta paralaxe durante a orbita',async()=>{
  const {projectFacet}=await import('../src/animation.js');
  assert.deepEqual(projectFacet(1,0,0,0),[1,0]);
  assert.deepEqual(projectFacet(0,0,.36,0),[0,0]);
  assert.ok(projectFacet(0,0,.36,.3)[0]>0);
});
