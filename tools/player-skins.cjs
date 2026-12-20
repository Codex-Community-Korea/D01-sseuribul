// Costume layers in the bamboo runner's local coordinates. One pixel here
// is one dot of the packed atlas. All outfits use the original face and gait.
const ink=0x191522;
const colors={
  '#':ink,'w':0xfffcdf,'l':0xffe9bc,'t':0xdba47b,'m':0x9b6552,'d':0x573345,
  's':0x233049,'b':0x40536e,'h':0x788da4,'i':0xc5ecff,'W':0xffffff,
  'r':0x8c153a,'R':0xe63546,'p':0xff8691,'y':0xffdc68,'o':0xd3802b,
  'G':0xa8c965,'g':0x689a40,'v':0x436634,'a':0x2c4028
};
const ivory=[0x674234,0xa46a53,0xd39870,0xf2c992,0xffe6b5,0xfff6d3,0xfffcea];
const suit=[0x141420,0x202134,0x282f4a,0x374467,0x505e7c,0x7f90ab,0xb4c5ce];
const shoe=[0x100e18,0x211728,0x302336,0x473548,0x61475a,0x917183,0xb9999f];
const headband=[
  '........###########....######....',
  '......##wwwwwwwwwww####wwwwww##..',
  '....##wwwwlllllllllwwwwwwlllllw#.',
  '...#wwlltttttttttttllllltttttttl#',
  '..#wllttmm#########ttttt#######m#',
  '.#wltm####.........#####.......#.',
  '#wltm#...........................',
  '#ltm#............................',
  '.###.............................'
];
const grip=[
  '..#####..',
  '.#GgGgg#.',
  '#gg#gg#g#',
  '#vg#vg#v#',
  '#avvvva#.',
  '.#aaaa#..',
  '..####...'
];
const glass=[
  '.#############.',
  '#iWWWWWWWWWWWi#',
  '#Wibhsssshbhih#',
  '#WiRRppppRRRrh#',
  '.#WpRRRRRRRrb#.',
  '.#iWpRRRRRrrh#.',
  '..#iRRRRrrrh#..',
  '...#hrrrrrh#...',
  '....##ihi##....',
  '......#W#......',
  '......#i#......',
  '......#h#......',
  '......#i#......',
  '....##iWi##....',
  '...#iiiiihh#...',
  '....#######....'
];
const bib=[
  'h#iWWWWWWi#h',
  'bh#iWWWWi#hb',
  'sbh#iWWi#hbs',
  'shb#iWWi#bhs',
  'sbsh#WW#hsbs',
  '.sbb#ii#bbs.',
  '..sb#ii#bs..',
  '...sb##bs...',
  '....sbbs....'
];
const bow=[
  '.###....###.',
  '#pRR####RRp#',
  '#RRrrRRrrRR#',
  '#Rrr#rR#rrR#',
  '#rr######rr#',
  '.##......##.'
];
const letters=[
  '.###..#...#.#####',
  '#...#.##..#...#..',
  '#####.#.#.#...#..',
  '#...#.#..##...#..',
  '#...#.#...#...#..'
];
// Local rotation in degrees and horizontal / vertical squash for special poses.
const turns={
  flip:[0,24,52,84,115,152,190,225,261,309,344,360],
  double_jump:[0,35,80,140,200,261,322,360],
  thrust:[0,-9,-14,17,26,23,10,0],guard:[0,-10,-19,-23,-24,-25,-10,0],
  brake:[0,-6,-14,-18,-18,-10,-3,0],cheer:[0,-6,-16,-22,-22,-16,-6,0],
  air_dash:[10,16,24,24,24,24,24,16]
};
function coordinates(atlas,pose,f){
  let x=0,y=0,n=0;
  for(let j=0;j<128;j++)for(let i=0;i<144;i++){
    const k=(j*atlas.width+144*f+i)*4;
    const r=atlas.data[k],g=atlas.data[k+1],b=atlas.data[k+2];
    if(atlas.data[k+3]>110&&b>86&&b>g*1.5&&b>r*1.9){x+=i;y+=j;n++}
  }
  if(!n)throw Error('Missing shirt in '+pose+' '+f);
  const angle=(turns[pose]?.[f]||0)*Math.PI/180;
  const sx=pose==='reverse_run'?-1:pose==='turnaround'?[1,.92,.64,.29,-.29,-.64,-.92,-1][f]:1;
  const sy=pose==='duck'?[.96,.86,.72,.68,.68,.72,.86,.96][f]:pose==='slide'?.74:1;
  return {x:Math.round(x/n),y:Math.round(y/n),sx,sy,cs:Math.cos(angle),sn:Math.sin(angle)};
}
function outfit(ant,pose,f,mirrored){
  const kit=new Map(),key=(x,y)=>y*144+x;
  const dot=(x,y,color)=>kit.set(key(x,y),color);
  function draw(x,y,lines){
    lines.forEach((str,j)=>[...str].forEach((ch,i)=>{
      if(ch!=='.')dot(x+i,y+j,colors[ch]);
    }));
  }
  if(ant){
    const motion=Math.sin(2*Math.PI*f/(pose==='run'||pose==='sprint'||pose==='reverse_run'?12:8));
    for(const side of [-1,1]){
      for(let i=0;i<20;i++){
        const y=-21+Math.round(side*i*.26+2.5*Math.sin(i*.27+motion)*i/20);
        for(let j=-2;j<=2;j++)dot(-8-i,y+j+2,Math.abs(j)===2||i===19?ink:j===1?colors.t:colors.w);
      }
    }
    for(const x of [-2,10])for(let i=0;i<=9;i++){
      const y=-25-Math.round(7*Math.sin(i*.22));
      const u=x-i;
      dot(u,y,ink);dot(u,y-1,ink);dot(u,y+1,ink);
      if(i===9)draw(u-2,y-2,['.##.','#lt#','#tm#','.##.']);
    }
    draw(-12,-27,headband);
    draw(-12,-22,['.###.','#wlm#','#ltm#','.###.']);
    draw(-4,-3,['mttllllttm','tmlwwwlttm','ltmllttmmm']);
    // Enamel ANT placard with a lit top edge, a dark lower bevel and both grips.
    const bob=Math.round(motion);
    for(let y=0;y<14;y++)for(let x=0;x<35;x++){
      const edge=Math.min(x,34-x,y,13-y);
      if((x===0||x===34)&&(y===0||y===13))continue;
      let rgb=edge===0?ink:y===1?0x97deff:y===12?0x091654:x===1?0x427afa:
        x===33?0x0a207d:y<5?0x285eee:y<10?0x1540c8:0x102c9c;
      if(letters[y-4]?.[mirrored?25-x:x-9]==='#')rgb=colors.W;
      dot(x-1,y-1+bob,rgb);
    }
    draw(-5,5+bob,grip);draw(30,4+bob,grip);
  }else{
    draw(6,-3,[
      '..........######',
      '.........#bWWib#',
      '........#bbhWWi#',
      '.......#bsbbiih#',
      '......#bshhbbb#.',
      '....##bshbbbs#..',
      '...#bbshbbbs#...',
      '..#bbshbbbs#....',
      '.#bbshbbbs#.....',
      '#bbbsbbss#......',
      '#sssbsss#.......',
      '.######.........'
    ]);
    draw(-4,-3,bib);draw(-4,-5,bow);
    draw(-4,7,['.#####.','#iiWWi#','#hiiiih#','.#####.']);
    draw(-3,8,grip);

    const raise=pose==='cheer'?-2:0;
    draw(17,-17+raise,glass);draw(17,-7+raise,grip);
  }
  return kit;
}
function skins(atlas,pose,rows){
  for(let f=0;f<atlas.width/144;f++){
    const {x,y,sx,sy,cs,sn}=coordinates(atlas,pose,f);
    const ant=outfit(true,pose,f,sx<0),tux=outfit(false,pose,f,sx<0);
    const plane=4*rows*128*atlas.width;
    for(let j=0;j<128;j++)for(let i=0;i<144;i++){
      const u=Math.round(((i-x)*cs+(j-y)*sn)/sx),v=Math.round(((j-y)*cs-(i-x)*sn)/sy);
      const key=v*144+u;
      const a=Math.abs(u)<50?ant.get(key):null,b=Math.abs(u)<50?tux.get(key):null;
      for(let row=0;row<rows;row++){
        const k=4*((j+row*128)*atlas.width+144*f+i);
        const alpha=atlas.data[k+3];
        if(!alpha&&a==null&&b==null)continue;
        const r=atlas.data[k],g=atlas.data[k+1],blue=atlas.data[k+2];
        const light=(r+2*g+blue)/4;
        let cream=atlas.data.readUIntBE(k,3),black=cream,opacity=alpha;
        const flame=r>145&&r>g*1.28&&u< -9&&row===5;
        const spark=r>198&&g>153&&blue<139&&(row===6||rows===1);
        const face=(v<=-14&&u<=18||v<=-9&&u<=14||v<=-5&&u<=12||v<=-3&&u>=-4&&u<=10)&&!(blue>105&&blue>g*1.6);
        if(!face&&!flame&&!spark){
          if(u>11&&v<0||u>8&&v>=0&&v<11||u>17&&pose!=='slide'){
            opacity=0;
          }else if(light>34){
            const k=Math.max(0,Math.min(6,Math.round((light-28)/21)));
            // A moving stripe of bamboo used to cross the knee. Shade the cloth
            // across the entire leg so its old highlight cannot follow the shaft.
            const leg=v>=11;
            const boot=v>=23||leg&&u< -13||v>15&&u>6;
            const shade=boot?Math.min(5,k+1):leg?Math.max(1,Math.min(5,Math.round(4.5-Math.abs(u+6)*.27+(light-100)/85))):k;
            cream=(boot?shoe:ivory)[shade];
            black=(boot?shoe:suit)[shade];
          }
        }
        if(!flame&&!spark&&v>=12&&v<22&&u>=-11&&u<0&&alpha&&light<=34){
          // Continue the trouser seam through the grip shadow.
          if(u+v>=7&&u+v<=14){
            const shade=Math.round(4-Math.abs(u+6)*.29);
            cream=ivory[shade];black=suit[shade];
          }
        }
        if(opacity||a!=null)atlas.data.writeUInt32BE(a!=null?a*256+255:cream*256+opacity,k+plane);
        if(opacity||b!=null)atlas.data.writeUInt32BE(b!=null?b*256+255:black*256+opacity,k+2*plane);
      }
    }
  }
}
module.exports=skins;
