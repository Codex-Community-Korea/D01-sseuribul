// Optional offline asset step. The game and the HTML builder use only the output.
const fs=require('node:fs');
const {parseGIF,decompressFrames}=require('gifuct-js');
const {GIFEncoder,quantize,applyPalette}=require('gifenc');
const sources=require('./portrait-sources.json');
const expression=require('./portrait-expressions.cjs');
process.chdir(__dirname+'/..');
const dir='assets/playable/portraits';
fs.mkdirSync(dir,{recursive:true});

// Box filter on the composited frame. Transparent edge pixels contribute no
// color, and the binary mask keeps silhouettes crisp when enlarged in game.
function sample(pixels,w,h,W,H){
  const out=new Uint8ClampedArray(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const x0=Math.floor(x*w/W),x1=Math.floor((x+1)*w/W);
    const y0=Math.floor(y*h/H),y1=Math.floor((y+1)*h/H);
    let n=0,r=0,g=0,b=0;
    for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
      const a=(j*w+i)*4;
      if(!pixels[a+3])continue;
      n++;r+=pixels[a];g+=pixels[a+1];b+=pixels[a+2];
    }
    if(n*2<(x1-x0)*(y1-y0))continue;
    const a=(y*W+x)*4;
    out[a]=r/n;out[a+1]=g/n;out[a+2]=b/n;out[a+3]=255;
  }
  return out;
}
function pack(path,key){
  const src=parseGIF(fs.readFileSync(path)),{width:w,height:h}=src.lsd;
  const scale=Math.min(1,(path.includes(' & ')?122:96)/Math.max(w,h));
  const W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));
  const canvas=new Uint8Array(w*h*4),frames=[];
  for(const f of decompressFrames(src,true)){
    const {top,left,width,height}=f.dims;
    const saved=f.disposalType===3?canvas.slice():null;
    for(let j=0;j<height;j++)for(let i=0;i<width;i++){
      const k=(j*width+i)*4;
      if(f.patch[k+3])canvas.set(f.patch.subarray(k,k+4),((j+top)*w+left+i)*4);
    }
    const rgba=sample(canvas,w,h,W,H);
    expression(key,frames.length,rgba,W);
    frames.push({rgba,delay:f.delay});
    if(saved)canvas.set(saved);
    else if(f.disposalType===2)for(let j=top;j<top+height;j++)
      canvas.fill(0,(j*w+left)*4,(j*w+left+width)*4);
  }
  // Share the palette across frames to avoid flicker on skin and clothing.
  const colors=Buffer.concat(frames.map(f=>Buffer.from(f.rgba)));
  const palette=quantize(colors,96,{format:'rgba4444',oneBitAlpha:true});
  const alpha=palette.findIndex(c=>!c[3]);
  const gif=GIFEncoder();
  for(const {rgba,delay} of frames){
    gif.writeFrame(applyPalette(rgba,palette,'rgba4444'),W,H,{
      palette,delay,transparent:alpha>=0,transparentIndex:Math.max(0,alpha),dispose:2,repeat:0
    });
  }
  gif.finish();
  return gif.bytes();
}
for(const [key,path] of Object.entries(sources))fs.writeFileSync(dir+'/'+key+'.gif',pack(path,key));
console.log(Object.keys(sources).length,'portraits packed');
