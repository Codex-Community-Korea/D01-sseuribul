// Costume layers in the bamboo runner's local coordinates. One pixel here
// is one dot of the packed atlas. All outfits use the original face and gait.
const ink=0x191522;
const colors={
  '#':ink,w:0xfffdf5,l:0xeee5d5,t:0xc9b9aa,m:0x907c7b,d:0x55454e,
  's':0x233049,'b':0x40536e,'h':0x788da4,'i':0xc5ecff,'W':0xffffff,
  'r':0x8c153a,'R':0xe63546,'p':0xff8691,'y':0xffdc68,'o':0xd3802b,
  'G':0xa8c965,'g':0x689a40,'v':0x436634,'a':0x2c4028
};
// Neutral grey in the light with warmer mauve half-tones in shadow.
const antSkin=[0x35303f,0x4e4553,0x675d69,0x796f7a,0x89808a,0x9b9298,0xb2abac,0xcec8c1];
const lip=[0x572a37,0x853f47,0xb05852,0xdc7867,0xf99d7f];
const ivory=[0x534355,0x89747a,0xaa9490,0xcdbaae,0xe7d8c6,0xf7eedf,0xfffcf2];
const shadeAt=(palette,i)=>palette[Math.min(palette.length-1,Math.max(0,Math.round(i)))];
function antFace(rgb,r,g,b,light){
  if(g>=r&&g>b&&g>36)return shadeAt(antSkin,(light-30)/18);
  if(r>68&&r>g*1.32&&g>b&&b<115)return shadeAt(lip,(r-62)/42);
  return rgb;
}
const suit=[0x141420,0x202134,0x282f4a,0x374467,0x505e7c,0x7f90ab,0xb4c5ce];
const shoe=[0x100e18,0x211728,0x302336,0x473548,0x61475a,0x917183,0xb9999f];
const headband=[
  '........##########.......',
  '......##wwwwwwwwww####...',
  '....##wwwwwlllllllwwww##.',
  '...#wwlltttmmmmmmmttlllw#',
  '..#wlltmm#########mmtttt#',
  '.#wltm###.........######.',
  '#wltm#...................',
  '#ltm#....................',
  '#tm#.....................',
  '.##......................'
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
// Left shoulder to wrist. The elbow and cuff sit above the jacket and below the fist.
const sleeve=[
  '......####......',
  '.....#ihhb#.....',
  '....#iWhhb#.....',
  '....#ihbbs#.....',
  '...#ihhbs#......',
  '..#ihhbbs#......',
  '.#ihhbbss#......',
  '.#hhbbbss##.....',
  '#hbbbbbhhhi##...',
  '#bbbhhhhhbs#W#..',
  '#sbbbbbbbs#Wi#..',
  '.#ssssssss#ih#..',
  '..###########...'
];
const robe=[
  '#ltmtttttmllm#',
  'tlwmtlllmwwtm#',
  'ltlwmttmwwmtl#',
  'lltllmmwwmtlw#',
  'lltlmmwwmllww#',
  'lltmwwtmllwww#',
  'ltmwwmllwwwwl#',
  'tmwwmllwwwwll#',
  'mwwmllwwwlllt#',
  'wwmllwwlllttm#',
  'wtllwwllttmm#.',
  'tlllttmmmmdd#.',
  'dmmmmddddd##..',
  '##########....'
];
const bib=[
  '###hiiiiii#h##',
  'bh#hiWWWWih#hb',
  'sbh#hiWWih#hbs',
  'sshb#iWWi#bhss',
  's#hb#iWWi#bh#s',
  'shbb#iWWi#bbhs',
  'sbhbb#ii#bbhbs',
  'ssbhb#ii#bhbss',
  'sssbhs##shbss#',
  'sssbbs##sbbss#',
  'sssssbybssss#.',
  'sssssb#bssss#.',
  'sbbssb#bsss#..',
  '###sss#sss#...',
  '...#######....'
];
const bow=[
  '.###...###.',
  '#pRR###RRp#',
  '#RRrrprrRR#',
  '#rRr#R#rRr#',
  '#rr#####rr#',
  '.##.....##.'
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
  const cs=Math.cos(angle),sn=Math.sin(angle);
  x=Math.round(x/n);y=Math.round(y/n);
  // Read both seams from the frame before dressing it. In a roll the local
  // vertical runs across the sheet, so a fixed screen height would miss the neck.
  let crown=-23,neck=0;
  for(let v=-31;v<=0;v++)for(let u=-5;u<=9;u++){
    const i=Math.round(x+sx*u*cs-sy*v*sn),j=Math.round(y+sy*v*cs+sx*u*sn);
    const k=(j*atlas.width+144*f+i)*4;
    if(atlas.data[k+3]<110)continue;
    const r=atlas.data[k],g=atlas.data[k+1],b=atlas.data[k+2];
    if(g>50&&g>r&&g>b)crown=Math.min(crown,v);
    if(v>=-7&&b>86&&b>g*1.5&&b>r*1.9)neck=Math.min(neck,v);
  }
  return {x,y,sx,sy,cs,sn,crown,neck};
}
function outfit(ant,pose,f,{sx,crown,neck}){
  const kit=new Map(),key=(x,y)=>y*144+x;
  const dot=(x,y,color)=>kit.set(key(x,y),color);
  const skin={G:antSkin[6],g:antSkin[4],v:antSkin[3],a:antSkin[1]};
  const fabric={W:ivory[6],i:ivory[5],h:ivory[4],b:ivory[3],s:ivory[2]};
  function draw(x,y,lines,palette=colors){
    lines.forEach((str,j)=>[...str].forEach((ch,i)=>{
      if(ch!=='.')dot(x+i,y+j,palette[ch]??colors[ch]);
    }));
  }
  const armX=pose==='slide'?-16:-14;
  const cuff=neck+9;
  const mirrored=sx<0;
  if(ant){
    const motion=Math.sin(2*Math.PI*f/(pose==='run'||pose==='sprint'||pose==='reverse_run'?12:8));
    const hx=pose==='slide'?-4:pose==='knockdown'?-2:0;
    const hy=crown-1;
    for(const side of [-1,1]){
      for(let i=0;i<18;i++){
        const y=hy+8+Math.round(side*i*.28+2*Math.sin(i*.27+motion)*i/18);
        for(let j=-2;j<=2;j++)dot(hx-9-i,y+j,Math.abs(j)===2||i===17?ink:j===1?colors.t:colors.w);
      }
    }
    for(const x of [-2,8])for(let i=0;i<10;i++){
      const u=hx+x-Math.round((x<0?1:-1)*i*.44);
      const v=hy+2-i;
      dot(u-1,v,ink);dot(u,v,antSkin[4]);dot(u+1,v,ink);
      if(i===9)draw(u-2,v-2,['.##.','#Gg#','#va#','.##.'],skin);
    }
    draw(hx-10,hy,headband);
    draw(hx-12,hy+6,['.###.','#wlm#','#ltm#','.###.']);
    draw(-5,neck,robe);
    draw(armX,neck-1,sleeve,fabric);
    // Enamel ANT placard with a lit top edge, a dark lower bevel and both grips.
    const bob=Math.round(motion),top=cuff-3+bob;
    for(let y=0;y<14;y++)for(let x=0;x<35;x++){
      const edge=Math.min(x,34-x,y,13-y);
      if((x===0||x===34)&&(y===0||y===13))continue;
      let rgb=edge===0?ink:y===1?0x97deff:y===12?0x091654:x===1?0x427afa:
        x===33?0x0a207d:y<5?0x285eee:y<10?0x1540c8:0x102c9c;
      if(letters[y-4]?.[mirrored?25-x:x-9]==='#')rgb=colors.W;
      dot(x-1,y+top,rgb);
    }
    draw(-6,cuff+bob,grip,skin);draw(29,cuff+bob,grip,skin);
  }else{
    const lift=pose==='cheer'?-2:0;
    draw(6,neck+lift,[
      '...........#####',
      '..........#iWWi#',
      '##.......#biWWi#',
      'sb#.....#bhhbi#.',
      'sbb#...#bhbbb#..',
      'sbbb###bhbbbs#..',
      'ssbbbbbhbbbs#...',
      'ssbbbihbbbs#....',
      'ssbbbhbbbs#.....',
      'ssbbbbsss#......',
      'ssssssss#.......',
      '.######.........'
    ]);
    draw(-5,neck,bib);
    draw(-3,neck,bow);
    draw(armX,neck-1,sleeve);
    draw(-4,cuff,grip);
    draw(18,neck-14+lift,glass);
    draw(17,neck-4+lift,grip);
  }
  return kit;
}
function skins(atlas,pose,rows){
  for(let f=0;f<atlas.width/144;f++){
    const frame=coordinates(atlas,pose,f);
    const {x,y,sx,sy,cs,sn,neck}=frame;
    const ant=outfit(true,pose,f,frame),tux=outfit(false,pose,f,frame);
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
        const face=v<neck&&u>=-12&&(u<=11||v<=-10&&u<=14||v<=-14&&u<=(row===4||pose==='hit'?21:17));
        // The old spear can graze the collar. Finish the neck with a dark
        // outline, including the shoulder pixels above each sleeve.
        const seam=v===neck-1||v===neck-2&&(u< -5||u>7);
        if(face){
          cream=antFace(cream,r,g,blue,light);
          if(seam&&alpha)cream=black=ink;
          if(u>10&&v> -15&&r>100&&g>=r*.84&&blue<g*.6)cream=black=ink;
        }else if(!flame&&!spark){
          if((v<neck&&u>11)||(v>=neck&&v<10&&u>8)||u>17&&pose!=='slide'){
            opacity=0;
          }else if(light>34){
            const fabricShade=Math.max(0,Math.min(6,Math.round((light-28)/21)));
            // A moving stripe of bamboo used to cross the knee. Shade the cloth
            // across the entire leg so its old highlight cannot follow the shaft.
            const leg=v>=11;
            const boot=v>=23||leg&&u< -13||v>15&&u>6;
            const shade=boot?Math.min(5,fabricShade+1):leg?Math.max(1,Math.min(5,Math.round(4.5-Math.abs(u+6)*.27+(light-100)/85))):fabricShade;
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
        // Source edges retain dark green antialiasing even on the trousers.
        if(cream===atlas.data.readUIntBE(k,3)&&g>r&&g>blue){
          cream=light<36?ink:shadeAt(antSkin,(light-30)/18);
        }
        if(opacity||a!=null)atlas.data.writeUInt32BE(a!=null?a*256+255:cream*256+opacity,k+plane);
        if(opacity||b!=null)atlas.data.writeUInt32BE(b!=null?b*256+255:black*256+opacity,k+2*plane);
      }
    }
  }
}
module.exports=skins;
