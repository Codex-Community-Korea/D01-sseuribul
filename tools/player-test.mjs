import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const script=['roster','run','player'].map(name=>read('game/'+name+'.js')).join('\n');
const {Run,STEP,playerFrame,motions,expressions}=vm.runInNewContext(
  script.replace('\nloadPlayer();','')+';({Run,STEP,playerFrame,motions,expressions})');
const root='assets/characters/죽창페페_스크린샷/';
const spec=JSON.parse(read(root+'animations.json'));
for(const [pose,clip] of Object.entries(motions)){
  for(const [face,row] of Object.entries(expressions)){
    const entry=spec.animations[pose+'_'+face];
    assert.equal(entry.row,row);
    assert.equal(root+entry.sheet,clip.src);
    assert.equal(entry.frames,clip.frames);
    assert.equal(entry.ms,clip.ms);
    assert.equal(entry.loop,clip.loop);
  }
}
const r=new Run(()=>.5);
const step=(n,keys={})=>{
  for(let i=0;i<n;i++)r.step(STEP,keys);
  return playerFrame(r);
};
assert.equal(step(24).pose,'idle');
assert.equal(step(1,{left:true}).pose,'turnaround');
const back=step(24,{left:true});
assert.equal(back.pose,'reverse_run');
assert.equal(step(1).pose,'brake');
assert.equal(step(24).pose,'idle');
assert.equal(step(4,{right:true}).pose,'run');
r.jump();
assert.equal(step(1,{hold:true}).pose,'jump');
r.jump();
assert.equal(step(1,{hold:true}).pose,'double_jump');
for(const id of ['bull','rocket','carpet','limo']){
  r.board(id);
  assert.equal(playerFrame(r).pose,'ride');
}
r.hit('chaser');
assert.equal(playerFrame(r).pose,'ride');
assert.equal(playerFrame(r).face,'invincible');
r.mount=null;
r.hit('chaser');
assert.equal(playerFrame(r).pose,'hit');
r.finish('out');
assert.equal(playerFrame(r).pose,'knockdown');
const clear=new Run(()=>.5);
clear.finish('clear');
assert.equal(playerFrame(clear).pose,'cheer');
console.log('Player sprite metadata and motion transitions passed');
