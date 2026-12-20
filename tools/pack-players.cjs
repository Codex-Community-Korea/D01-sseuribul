// Optional atlas rebuild after team art changes: npm install --no-save pngjs@7
const {PNG}=require('pngjs'),fs=require('node:fs');
process.chdir(__dirname+'/..');
const path='assets/characters/죽창페페_스크린샷/';
const poses=[...fs.readFileSync('game/player.js','utf8').matchAll(/^  (\w+):\{src:/gm)].map(m=>m[1]);
fs.mkdirSync('assets/playable',{recursive:true});
for(const pose of poses){
  const rider=pose.startsWith('ride_');
  const rows=rider?[9]:[0,1,2,3,4,8,9];
  const spec=JSON.parse(fs.readFileSync(path+(rider?'riders':'animations')+'.json'));
  const clip=spec.animations[pose+'_normal'];
  const restore=pose==='ride_seated'||pose==='ride_stand';
  const source=restore?JSON.parse(fs.readFileSync(path+'animations.json')).animations.idle_normal:clip;
  if(source.frames!==clip.frames)throw new Error('Rider and idle frame counts differ');
  const img=PNG.sync.read(fs.readFileSync(path+source.sheet));
  const width=clip.frames*144;
  const atlas=new PNG({width,height:128*rows.length*3});
  for(const [i,row] of rows.entries())for(let y=0;y<128;y++){
    const from=((row*256+2*y+1)*img.width+1)*4;
    const to=(i*128+y)*width*4;
    for(let x=0;x<width;x++)atlas.data.writeUInt32LE(img.data.readUInt32LE(from+8*x),to+4*x);
  }
  if(pose==='run'||pose==='idle'||restore){
    const states=[];
    for(const [name,entry] of Object.entries(spec.animations)){
      if(entry.sheet===clip.sheet)states[entry.row]=name.slice(pose.length+1);
    }
    require('./bamboo-run.cjs')(atlas,rows.map(row=>states[row]),pose);
  }
  if(restore)require('./rider-pose.cjs')(atlas,0,pose,clip);
  require('./player-skins.cjs')(atlas,pose,rows.length);
  fs.writeFileSync('assets/playable/'+pose+'.png',PNG.sync.write(atlas,{filterType:0,deflateLevel:7,deflateStrategy:0}));
}
