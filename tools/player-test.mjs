import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const script=['roster','run','player'].map(name=>read('game/'+name+'.js')).join('\n');
const {Run,STEP,playerFrame,motions,expressions,riderAnchors}=vm.runInNewContext(
  script.replace('\nloadPlayer();','')+';({Run,STEP,playerFrame,motions,expressions,riderAnchors})');
for(const [skin,name] of ['죽창페페_스크린샷','삼성개미페페','턱시도페페'].entries()){
  const root='assets/characters/'+name+'/';
  const spec=JSON.parse(read(root+'animations.json')),riders=JSON.parse(read(root+'riders.json'));
  for(const [pose,clip] of Object.entries(motions)){
    const rider=riderAnchors[pose];
    const png=readFileSync(new URL('../'+clip.src,import.meta.url));
    assert.equal(png.readUInt32BE(16),clip.frames*144);
    assert.equal(png.readUInt32BE(20),128*3*(rider?1:7));
    for(const [face,row] of Object.entries(rider?{invincible:9}:expressions)){
      const entry=(rider?riders:spec).animations[pose+'_'+face];
      assert.equal(entry.row,row);
      assert.equal(entry.frames,clip.frames);
      assert.equal(entry.ms,clip.ms);
      assert.equal(entry.loop,clip.loop);
      if(rider)for(const point of entry.rider_anchor)assert.equal(String(rider[skin]),String(point));
    }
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
  assert.equal(playerFrame(r).pose,id==='limo'?'ride_window':id==='carpet'?'ride_stand':'ride_seated');
}
r.hit('chaser');
assert.equal(playerFrame(r).pose,'ride_window');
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
