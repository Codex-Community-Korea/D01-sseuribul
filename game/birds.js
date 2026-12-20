'use strict';
// Hand-pixelled side views. The wing pivots independently of the breast and eye.
const birdFrames=(()=>{
  const falcon=[
    '..............ddddd.....',
    '............dmmlmmmd....',
    '...........dmmmmmmmmd...',
    '..........dmmmmdggmmmd..',
    '.........dmmmdwrddgggd..',
    '.......ddmmmdwwdwrrdyygg',
    '.....ddmmmdwwwdddddgyyyyg',
    '...ddmmmddwwwwdwwwwdggggg',
    '..dmmmdwwwwwwwwwwbd...dgg',
    '.dmmddbbwbwwbwwbbd....dg.',
    'dmdssssbbbbbbbbbd.......',
    '..ddsssssbbbbbbd........',
    '....ddddssssdd..........',
    '.......ddddd............'
  ];
  const dove=[
    '..............wwww......',
    '.............wwwwww.....',
    '............wwwwwwww....',
    '............wwwwhdww....',
    '...........bwwwwddwwgg..',
    '...........bwwwwwwwgyyg.',
    '...........bbwwwwwb.....',
    '........wwwwttttttw.....',
    '.....wwwwwwwwhhhtww.....',
    '....wwwwwwwbbbttbww.....',
    '...wbbbbbbbwwwwwww......',
    '..bssbbbbbbwwwwww.......',
    '.bsssssbbbbbbbb.........',
    '....sssssssss...........'
  ];
  // Shoulder at the right edge. Each stroke spreads and then folds the primaries.
  const wings=[
    [
      '...hl....hl........',
      '...hwl...hwl.......',
      'hl..hwl..hwwl......',
      'hwl.hhwl.hwwwl.....',
      '.hwl.hwwlhwwwl.....',
      '..hwlshwwlhwwwl....',
      'l..hwwshwwlhwwl....',
      'hl..hwwshwwlhwwl...',
      '.hll.hwwshwwlhwwl..',
      '..hlllhwllhlllhwl..',
      '...hlssllsllsllhwl.',
      '....ssssllsllslllhl',
      '......sssssllslllll',
      '.........ssssssslls',
      '.............sssss.'
    ],[
      'hhl................',
      '.hwwll..hhl........',
      '...hwwlllhwwll.....',
      'hhllshwwwllwwwlll..',
      '.hhwwllshwwwwllwwl.',
      '...shwwllshwwlllhwl',
      '..hhllshwllsllsllhl',
      '....hhllsllsllsllll',
      '.......ssssllsllsll',
      '..........ssssssss.'
    ],[
      '...........lhhhlll.',
      'hhllllllllhhwwwwwhl',
      '..hhwwwwwwwllslllhl',
      '....ssllllllsllslll',
      '...hhllllllsllsllls',
      '......sssssssssss..',
      '....lllllsssss.....',
      '.........sss.......'
    ],[
      '............lllhhl.',
      '.........sslllwwwhl',
      '.......ssllsllsllhl',
      '.....ssllslhllshhl.',
      '...ssllslhwllhwhl..',
      '..lllslhwwlhwwhl...',
      '....llwwlhwwhl.....',
      '..llllllhwhl.......',
      '.....llhhl.........',
      '....lll............'
    ],[
      '..............lhhl.',
      '...........ssllwwhl',
      '.........ssllsllwhl',
      '........sllsllshhl.',
      '......ssllslllhwl..',
      '.....sllslhllhwhl..',
      '....sllslhwlshwl...',
      '...sllslhwllhwhl...',
      '...llslhwllhwhl....',
      '..llslhwllhwhl.....',
      '..lslhwllhwhl......',
      '.l.lhwllhhl........',
      '...lll.hhl.........',
      '..ll..hh...........'
    ]
  ];
  const edge='#090f29';
  function pose(whiteBird,wing,reach){
    const p=whiteBird?
      {w:'#fffdf1',b:'#d3e8ff',s:'#8ba5d8',t:'#1caa9d',h:'#60ffe1',g:'#ef7450',y:'#ffcf54',d:edge}:
      {w:'#fff2d8',b:'#ebb688',s:'#96513f',m:'#344675',l:'#7f96c3',r:'#ff333c',g:'#ef762e',y:'#ffe15a',d:edge};
    const feathers=whiteBird?
      {s:'#8ba5d8',l:'#c4dcff',w:'#fffdf1',h:'#ffffff'}:
      {s:'#1b2348',l:'#425785',w:'#778dba',h:'#b0d0ea'};
    const raw=layer(44,38,()=>{
      c.translate(22,19);
      const far=whiteBird?{s:'#687ab0',l:'#8ba5d8',w:'#b3cbf1',h:'#dfedff'}:
        {s:'#161c3d',l:'#293657',w:'#404d7f',h:'#667fb1'};
      const up=[-16,-11,-6,-3,-3];
      // The far wing disappears behind the body during the downstroke.
      if(wing<3)sprite(wings[wing],far,-12,up[wing]-1);
      const tail=whiteBird?['....wwwwwwww','..wwwwwbbbb.','wwwwbbbbss..','bssbbbbss...','..bbss......']:
        ['mmmmmlmlmmm','lllllmlmmmd','..ddmlmmdd.','....mmldd..'];
      sprite(tail,p,-18,reach?0:2);
      if(!whiteBird){
        const claw=['..ggyyggg.','.gyyygdggd','gygdgygd.d','ggd.dggd..','d....dd...'];
        for(const [x,y] of [[1,6],[7,4]]){
          const toe=x-6+reach*4,knee=y+reach*2;
          line(x-4,2,toe,knee,p.g,2);
          line(x-3,2,toe+1,knee,p.y);
          sprite(claw,p,toe-1,knee);
        }
      }
      const bob=wing===0?1:wing===4?-1:0;
      sprite(whiteBird?dove:falcon,p,-7,-8+bob);
      sprite(wings[wing],feathers,-16,up[wing]+bob);
      if(whiteBird){
        rect(9,-5+bob,1,1,'#ffffff');
        rect(8,1+bob,2,2,p.g);rect(8,1+bob,1,1,p.y);
      }
    });
    return layer(44,38,()=>{
      for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0],[0,2]])c.drawImage(raw,dx,dy);
      c.globalCompositeOperation='source-in';rect(0,0,44,38,edge);
      c.globalCompositeOperation='source-over';c.drawImage(raw,0,0);
    });
  }
  const hawk=wings.map((_,i)=>pose(false,i,0));
  return {hawk,dove:wings.map((_,i)=>pose(true,i,0)),
    strike:[pose(false,2,1),pose(false,1,2),pose(false,0,2),pose(false,0,1)]};
})();
function drawFalcon(x,y,age){
  const idle=[0,1,2,3,4,3,2,1][Math.floor(Math.abs(age)*14)%8];
  const img=age<0||age>=.78?birdFrames.hawk[idle]:
    age<.14?birdFrames.hawk[3]:age<.26?birdFrames.hawk[2]:
    birdFrames.strike[age<.36?0:age<.44?1:age<.54?2:3];
  c.drawImage(img,Math.round(x)-44,Math.round(y)-38,88,76);
}
function drawDove(x,y,t){
  const wing=[0,1,2,3,4,3,2,1][Math.floor(Math.abs(t)*16)%8];
  c.drawImage(birdFrames.dove[wing],Math.round(x)-33,Math.round(y)-29,66,57);
}
