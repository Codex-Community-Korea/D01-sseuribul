// Optional atlas rebuild after team art changes: npm install --no-save pngjs@7
const {PNG}=require('pngjs'),fs=require('node:fs');
process.chdir(__dirname+'/..');
const dirs=['죽창페페_스크린샷','삼성개미페페','턱시도페페'].map(name=>'assets/characters/'+name+'/');
const poses=[...fs.readFileSync('game/player.js','utf8').matchAll(/^  (\w+):\{src:/gm)].map(m=>m[1]);
// Locate the blue placard in each pose, including mirrored and tumbling frames.
// Work in its local axes so the ANT lettering follows the player's hand.
function antSign(img,x0,y0){
  const points=[],blue=0x123bb7ff;
  const at=(x,y)=>((y0+y)*img.width+x0+x)*4;
  for(let y=0;y<128;y++)for(let x=0;x<144;x++){
    if(img.data.readUInt32BE(at(x,y))===blue)points.push([x,y]);
  }
  if(!points.length)return;
  const mean=k=>points.reduce((n,p)=>n+p[k],0)/points.length;
  const mx=mean(0),my=mean(1);
  let a=0,b=0;
  for(const [x,y] of points){a+=(x-mx)**2-(y-my)**2;b+=2*(x-mx)*(y-my)}
  const angle=Math.atan2(b,a)/2,cs=Math.cos(angle),sn=Math.sin(angle);
  const u=(x,y)=>x*cs+y*sn,v=(x,y)=>y*cs-x*sn;
  const axis=points.map(([x,y])=>u(x,y)),cross=points.map(([x,y])=>v(x,y));
  const width=Math.max(...axis)-Math.min(...axis);
  const cx=(Math.max(...axis)+Math.min(...axis))/2,cy=(Math.max(...cross)+Math.min(...cross))/2;
  const letters=['01110010001011111','10001011001000100','11111010101000100','10001010011000100','10001010001000100'];
  for(let y=0;y<128;y++)for(let x=0;x<144;x++){
    const dx=u(x,y)-cx,dy=v(x,y)-cy;
    if(Math.abs(dx)>width*.41||Math.abs(dy)>3.6)continue;
    const i=at(x,y);
    if(img.data[i+3]<180)continue;
    const mark=letters[Math.round(dy)+2]?.[Math.round(dx)+8]==='1'&&width>22;
    img.data.writeUInt32BE(mark?0xfff6cdff:blue,i);
  }
}
fs.mkdirSync('assets/playable',{recursive:true});
for(const pose of poses){
  const rider=pose.startsWith('ride_');
  const rows=rider?[9]:[0,1,2,3,4,8,9];
  let atlas;
  for(const [skin,path] of dirs.entries()){
    const spec=JSON.parse(fs.readFileSync(path+(rider?'riders':'animations')+'.json'));
    const clip=spec.animations[pose+'_normal'];
    const restore=pose==='ride_seated'||pose==='ride_stand';
    const source=restore?JSON.parse(fs.readFileSync(path+'animations.json')).animations.idle_normal:clip;
    if(source.frames!==clip.frames)throw new Error('Rider and idle frame counts differ');
    const img=PNG.sync.read(fs.readFileSync(path+source.sheet));
    const width=clip.frames*144;
    atlas??=new PNG({width,height:128*rows.length*dirs.length});
    for(const [i,row] of rows.entries())for(let y=0;y<128;y++){
      const from=((row*256+2*y+1)*img.width+1)*4;
      const to=((skin*rows.length+i)*128+y)*width*4;
      for(let x=0;x<width;x++)atlas.data.writeUInt32LE(img.data.readUInt32LE(from+8*x),to+4*x);
    }
    if(skin===0&&(pose==='run'||pose==='idle'||restore)){
      const states=[];
      for(const [name,entry] of Object.entries(spec.animations)){
        if(entry.sheet===clip.sheet)states[entry.row]=name.slice(pose.length+1);
      }
      require('./bamboo-run.cjs')(atlas,rows.map(row=>states[row]),pose);
    }
    if(restore)require('./rider-pose.cjs')(atlas,skin,pose,clip);
    if(skin===1)for(let i=0;i<rows.length;i++)for(let j=0;j<clip.frames;j++){
      antSign(atlas,j*144,(skin*rows.length+i)*128);
    }
  }
  fs.writeFileSync('assets/playable/'+pose+'.png',PNG.sync.write(atlas,{filterType:0,deflateLevel:7,deflateStrategy:0}));
}
