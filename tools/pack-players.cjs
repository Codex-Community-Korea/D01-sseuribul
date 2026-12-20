// Optional atlas rebuild after team art changes: npm install --no-save pngjs@7
const {PNG}=require('pngjs'),fs=require('node:fs');
process.chdir(__dirname+'/..');
const dirs=['죽창페페_스크린샷','삼성개미페페','턱시도페페'].map(name=>'assets/characters/'+name+'/');
const poses=[...fs.readFileSync('game/player.js','utf8').matchAll(/^  (\w+):\{src:/gm)].map(m=>m[1]);
fs.mkdirSync('assets/playable',{recursive:true});
for(const pose of poses){
  const rider=pose.startsWith('ride_');
  const rows=rider?[9]:[0,1,2,3,4,8,9];
  let atlas;
  for(const [skin,path] of dirs.entries()){
    const spec=JSON.parse(fs.readFileSync(path+(rider?'riders':'animations')+'.json'));
    const clip=spec.animations[pose+'_normal'];
    const img=PNG.sync.read(fs.readFileSync(path+clip.sheet));
    const width=clip.frames*144;
    atlas??=new PNG({width,height:128*rows.length*dirs.length});
    for(const [i,row] of rows.entries())for(let y=0;y<128;y++){
      const from=((row*256+2*y+1)*img.width+1)*4;
      const to=((skin*rows.length+i)*128+y)*width*4;
      for(let x=0;x<width;x++)atlas.data.writeUInt32LE(img.data.readUInt32LE(from+8*x),to+4*x);
    }
  }
  fs.writeFileSync('assets/playable/'+pose+'.png',PNG.sync.write(atlas,{filterType:0,deflateLevel:7,deflateStrategy:0}));
}
