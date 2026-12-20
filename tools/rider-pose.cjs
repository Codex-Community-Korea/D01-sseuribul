// Port of work/riding/index.html seatedPoses + seatedActor, in source (288x256)
// coordinates. The packed sheet already has the idle frame for the same face.
const poses=[
  {hip:[98,195],edge:[[0,207],[92,208],[102,214],[110,209],[111,200],[107,193],[120,190],[288,190]],
   knee:[103,205],shoe:[76,210,24,15],colors:[0x101309ff,0x39571bff,0x638629ff]},
  {hip:[101,199],edge:[[0,200],[93,202],[104,212],[110,214],[118,208],[119,201],[129,199],[288,201]],
   knee:[110,207],shoe:[87,210,22,14],colors:[0x261a26ff,0x725c69ff,0xa58c96ff]},
  {hip:[99,195],edge:[[0,202],[94,202],[106,198],[118,202],[125,192],[288,192]],
   knee:[110,196],shoe:[74,212,28,10],colors:[0x151721ff,0x414c5eff,0x606c7cff]}
];

// The bamboo contour folds back near the spear, so use polygon crossings.
function aboveHem(edge,x,y){
  let inside=false;
  for(let i=1;i<edge.length;i++){
    const [a,b]=edge[i-1], [c,d]=edge[i];
    if((a>x)!==(c>x)&&y<b+(d-b)*(x-a)/(c-a))inside=!inside;
  }
  return inside;
}

function restoreRider(atlas,skin,pose,clip){
  const {hip,edge,knee:[kx,ky],shoe:[left,top,w,h],colors}=poses[skin];
  const seated=pose==='ride_seated';
  const [pivotX,pivotY]=seated?hip:[116,224];
  // Both seats share one sheet. Use the original bull bend on both.
  const fx=kx-6,fy=ky+13;
  for(let f=0;f<clip.frames;f++){
    const at=(x,y)=>4*((skin*128+y)*atlas.width+144*f+x);
    const src=Buffer.alloc(144*128*4);
    for(let y=0;y<128;y++)atlas.data.copy(src,y*576,at(0,y),at(144,y));
    const read=(x,y)=>x<0||x>=288||y<0||y>=256?0:
      src.readUInt32BE(4*((y>>1)*144+(x>>1)));
    const [ax,ay]=clip.rider_anchor[f];
    for(let j=0;j<128;j++)for(let i=0;i<144;i++){
      const x=2*i+1+2*Math.round((pivotX-ax)/2);
      const y=2*j+1+2*Math.round((pivotY-ay)/2);
      let rgba=read(x,y);
      if(seated&&y>=188){
        if(!aboveHem(edge,x,y))rgba=0;
        const u=fx+Math.round(.65*w)-x-1, v=y-fy+3;
        if(!rgba&&u>=0&&u<w&&v>=0&&v<h)rgba=read(left+u,top+v);
        if(!rgba){
          const t=Math.max(0,Math.min(1,((x-kx)*(fx-kx)+(y-ky)*(fy-ky))/((fx-kx)**2+(fy-ky)**2)));
          const d=Math.hypot(x-kx-t*(fx-kx),y-ky-t*(fy-ky));
          rgba=d<=2.5?colors[2]:d<=6?colors[1]:d<=8?colors[0]:0;
        }
      }
      atlas.data.writeUInt32BE(rgba,at(i,j));
    }
  }
}
module.exports=restoreRider;
