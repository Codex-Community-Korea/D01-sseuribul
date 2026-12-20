// Bamboo runner and the matching idle source used for seated / standing riders.
// The master GIF uses #191522 for contours. Keep separate ramps for the skin,
// shaft, trousers, shirt and effects so that glints survive the small display.
const ink=0x191522;
const ramps={
  green:[0x273e23,0x3b5b2f,0x41692f,0x4e7935,0x5c8c3d,0x689a40,0x7baa48,0x91b953,0xa6c766],
  cane:[0x384923,0x536626,0x6c8732,0xa4b838,0xd1c958,0xecdf7a,0xfff2a6],
  brown:[0x3b2126,0x70312a,0x8d472e,0xa35b36,0xb46239,0xc47944,0xd4844a],
  blue:[0x071e64,0x0d3297,0x082eac,0x1854d9,0x2162ec,0x3574f1,0x548ffc],
  fire:[0x7a2223,0xb02425,0xec4832,0xff8434,0xffc04d,0xffed99]
};
const colors={
  '#':ink,g:0x4e7935,h:0x689a40,w:0xffffff,d:0xd4d7ca,
  r:0x8d472e,m:0xb46239,l:0xd4844a,t:0xfff2cf,b:0x233251,c:0x78dafe,
  f:0xff6536,y:0xffda56,a:0xb56b24
};
// One dot leaves the shaded pixel intact. Align lids with the tilt of the head
// and leave room for the moving tear trails, glints and fire.
const open=[
  '...######...#####...',
  '..#ddwwww###dwwww#..',
  '.#wwww##ww#www##ww#.',
  '#ddwww##ww#dww##ww#.',
  '.###ddwww###ddwww#..',
  '...######...#####...'
];
const happy=[
  '....#####...#####...',
  '..##wwwdw###wwwdw#..',
  '.#wwwy##ww#wwy##ww#.',
  '#ddwwa##yw#dwa##yw#.',
  '.###ddwww###ddwww#..',
  '...######...#####...'
];
const worried=[
  '......###..###......',
  '....##www##www##....',
  '..##wwwwww#wwwww##..',
  '.#wwww###w#www###w#.',
  '#dcddd##dd#ddc##dd#.',
  '.#c#######.##c####..'
];
const fierce=[
  'g##ghhhggg.gghhhh##.',
  '.######hggghh######.',
  '.#wwww#####wwwwww#..',
  '#ddwww#f#w#dww#f#w#.',
  '.##ddd###d##dd###d#.',
  '...#######..######..'
];
const starry=[
  '...######...#####...',
  '..#dwwyww###wwyww#..',
  '.#wwwyayww#wwyayww#.',
  '#dwwya#ayw#wya#ayw#.',
  '.##dwyayd##dwyayd#..',
  '...###y###..##y##...'
];
const glasses=[
  '.###################',
  '..#bbc#######bc####.',
  '..#bc#####b#bc#####.',
  '...#c####b..#c####..',
  '....#####....#####..'
];
const grin=[
  '.r#.............',
  'rlr###........r#',
  '.rlmrr########m#',
  '..rrmlllllllmr#.',
  '....rrrrrrrrr#..'
];
const teeth=[
  '.r##............',
  'rmrr###.......r#',
  '.rm#ttt######tt#',
  '..rrmttttttttmr#',
  '....rrrrrrrrrr#.'
];
const frown=[
  '....rrrrrrrr...',
  '..rrmllllllmr..',
  '.rmr########rr.',
  'rmr#...........',
  '.r#............'
];
const strideX=[0,0,0,-1,-1,-1,-1,-1,-1,-1,0,0];
const strideY=[0,0,2,3,2,0,0,0,2,3,2,0];
const eyes={normal:open,up:happy,down:worried,surge:glasses,burning:fierce,invincible:starry};

function shade(ramp,index){
  return ramp[Math.min(ramp.length-1,Math.max(0,Math.round(index)))];
}
function pixelColor(r,g,b,x,y,state){
  const light=(r+2*g+b)/4;
  if(Math.max(r,g,b)<50)return ink;
  if(state==='burning'&&x<50&&r>g*1.15&&r>120)return shade(ramps.fire,(light-46)/33);
  if(state==='invincible'&&r>178&&g>135&&b<130)return 0xffdc58;
  if(b>g*1.35&&b>70)return shade(ramps.blue,(b-94)/36);
  if(b>r*1.25&&g>r*1.25&&g>90)return g>175?0xa0f4ff:0x48bfe8;
  if(r>160&&g>150&&b>122)return light>198?0xffffff:0xd4d7ca;
  if(g>r&&g>b){
    if(r>.76*g&&g>b*2&&y>64)return shade(ramps.cane,(light-50)/28);
    return shade(ramps.green,(light-35)/18);
  }
  if(r>1.2*g&&r>b)return shade(ramps.brown,(light-28)/20);
  if(light>158)return 0xffe596;
  return light>93?0x8c9a85:ink;
}

const breathY=[0,-1,-1,-1,0,0,1,0];
function finishBambooRun(atlas,states,pose){
  const running=pose==='run';
  if(atlas.width!==(running?12:8)*144)throw new Error('Unknown bamboo stride');
  for(const [row,state] of states.entries()){
    for(let frame=0;frame<atlas.width/144;frame++){
      const start=(row*128*atlas.width+frame*144)*4;
      const at=(x,y)=>start+4*(y*atlas.width+x);
      const opaque=(x,y)=>atlas.data[at(x,y)+3]!==0;
      function set(x,y,rgb){
        const i=at(x,y);
        if(atlas.data[i+3])atlas.data.writeUIntBE(rgb,i,3);
      }
      function paint(x,y,mask){
        mask.forEach((line,j)=>{
          for(let i=0;i<line.length;i++)if(line[i]!=='.')set(x+i,y+j,colors[line[i]]);
        });
      }
      for(let y=1;y<127;y++)for(let x=1;x<143;x++){
        if(!opaque(x,y))continue;
        const i=at(x,y);
        const r=atlas.data[i],g=atlas.data[i+1],b=atlas.data[i+2];
        const edge=!opaque(x-1,y)||!opaque(x+1,y)||!opaque(x,y-1)||!opaque(x,y+1);
        // Leave sparks and the fine point of the spear lit.
        const darkEdge=edge&&Math.max(r,g,b)<155;
        set(x,y,darkEdge?ink:pixelColor(r,g,b,x,y,state));
      }
      const x=53+(running?strideX[frame]:0)+(state==='burning'?-2:0);
      const y=running?63+strideY[frame]:64+breathY[frame];
      // Leave the extended eyes and open jaw intact during a crash.
      if(state!=='crash')paint(x,y,eyes[state]);
      if(state==='down'){
        paint(x+1,y+5,['.c..........c','.c.........c.','c..........c.']);
        paint(x+1,y+9,frown);
      }else if(state!=='crash'){
        paint(x,y+9,state==='normal'||state==='invincible'?grin:teeth);
      }
      // Pull in the outside elbow without moving the hands or the spear.
      // Keep the fire trail on the far side of the arm.
      const elbowX=x+ (state==='burning'?2:0);
      for(const [dy,dx] of [[21,-10],[22,-11],[23,-11],[24,-12],[25,-12],[26,-12],[27,-11],[28,-10]]){
        const i=elbowX+dx,j=y+dy;
        if(!opaque(i,j)||!opaque(i+1,j))continue;
        for(let k=i-3;k<i;k++){
          const rgb=atlas.data.readUIntBE(at(k,j),3);
          if(!ramps.fire.includes(rgb))atlas.data.writeUInt32BE(0,at(k,j));
        }
        set(i,j,ink);
      }
      if(pose==='ride_seated')continue;
      // Lift the waist four dots. The supporting sole, hands and blade keep
      // their shapes. Extend at the trouser cuff and shin, never through the toe.
      const seams=[98,100,102,104];
      for(let j=0;j<107;j++){
        const shift=seams.filter(seam=>j<seam).length;
        if(shift)atlas.data.copy(atlas.data,at(0,j),at(0,j+shift),at(144,j+shift));
      }
      // Follow the existing contour of the shorts. Reveal a little more green
      // below the cuff on bent knees without touching the shoe or the sparkles.
      for(let i=39;i<63;i++){
        let bottom=108;
        const brown=j=>opaque(i,j)&&ramps.brown.includes(atlas.data.readUIntBE(at(i,j),3));
        while(bottom>100&&!brown(bottom))bottom--;
        if(bottom<=100||!brown(bottom-1)||!brown(bottom-2))continue;
        const hem=bottom-2;
        set(i,hem,0x3b2126);
        set(i,hem+1,0x354e2b);
        set(i,hem+2,0x4e7935);
      }
    }
  }
}

module.exports=finishBambooRun;
