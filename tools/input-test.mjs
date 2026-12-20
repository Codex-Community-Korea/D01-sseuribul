import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const elements=new Map(),handlers={};
const $=id=>{
  if(!elements.has(id))elements.set(id,{style:{},setPointerCapture(){}});
  return elements.get(id);
};
const window={addEventListener:(name,fn)=>handlers[name]=fn};
const context={window,document:{},$,HTMLButtonElement:class{},performance,
  requestAnimationFrame(){},audio:{unlock(){},sfx(){}}};
const code=['roster','run','main'].map(name=>readFileSync(new URL('../game/'+name+'.js',import.meta.url),'utf8')).join('\n');
const game=vm.runInNewContext(code+';({get keys(){return keys},get run(){return run},get state(){return state}})',context);
const down=(code,repeat=false)=>handlers.keydown({code,repeat,preventDefault(){}});
const up=code=>handlers.keyup({code});
down('Enter');up('Enter');
const r=game.run;
const step=()=>r.step(1/120,game.keys);
down('ArrowRight');down('KeyD');up('KeyD');
assert.equal(game.keys.right,true);
r.board('rocket');down('Space');step();
window.onpointerup({pointerId:123});
step();assert.equal(r.mount.thrust,true);
down('KeyP');up('KeyP');assert.equal(game.state,'paused');
down('KeyP');up('KeyP');step();
assert.ok(game.keys.right&&game.keys.hold&&r.mount.thrust);
$('world').onpointerdown({target:$('world'),pointerId:8});
up('Space');assert.ok(game.keys.hold);
window.onpointercancel({pointerId:8});
step();assert.equal(r.mount.thrust,false);
r.board('carpet');down('Space');step();
down('Space',true);assert.equal(r.p.buffer,0);
window.onblur();assert.equal(game.state,'paused');
down('KeyP');up('KeyP');step();
assert.ok(!game.keys.right&&!game.keys.hold);
console.log('Shared controls, pointer cancellation, pause, non-repeat flap and blur passed');
