// Use project-relative PNG, animated GIF or WebP paths. Rebuild MAGA.html after edits.
const assets={
  bull:'assets/mounts/황소/황소.png',
  limo:'assets/mounts/리무진/리무진.png',
  rocket:'assets/mounts/로켓/로켓.png',
  carpet:'assets/mounts/지폐양탄자/지폐양탄자.png',
  sky:'', far:'', near:'',
  run:'', backstep:'', jump:'', hurt:'', chaser:''
};
// Optional horizontal sprite strips, e.g. run: {frames: 8, fps: 12}.
// Use the same transparent padding and bottom-center anchor for every player state.
const strips={};
const images={};
for(const [name,path] of Object.entries(assets)){
  if(!path)continue;
  const img=new Image();img.src=path;images[name]=img;
}
function paintAsset(name,x,base,height,time){
  const img=images[name];
  if(!img?.naturalWidth)return false;
  const {frames=1,fps=10}=strips[name]||{};
  const sw=img.naturalWidth/frames,sh=img.naturalHeight,w=Math.round(height*sw/sh);
  c.drawImage(img,Math.floor(time*fps)%frames*sw,0,sw,sh,Math.round(x-w/2),Math.round(base-height),w,height);
  return true;
}
function paintBackground(name,offset){
  const img=images[name];
  if(!img?.naturalWidth)return false;
  const w=Math.round(img.naturalWidth*H/img.naturalHeight);
  for(let x=-Math.floor(offset%w);x<W;x+=w)c.drawImage(img,x,0,w,H);
  return true;
}
