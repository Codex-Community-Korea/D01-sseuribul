// Run node tools/build.mjs first. Only this optional web export needs sharp.
const fs=require('node:fs');
const path=require('node:path');
const sharp=require('sharp');
const output=path.resolve(process.argv[2]||'MAGA-web.html');
process.chdir(path.join(__dirname,'..'));
if(['index.html','MAGA.html'].some(name=>path.resolve(name)===output))
  throw Error('Choose a separate output path for the web build');
async function pack(){
  const raw=fs.readFileSync('MAGA.html','utf8');
  const pattern=/data:image\/png;base64,([A-Za-z0-9+/=]+)/g;
  const parts=[];
  let pos=0,total=0;
  for(const match of raw.matchAll(pattern)){
    const input=Buffer.from(match[1],'base64');
    const key=raw.slice(Math.max(0,match.index-64),match.index).match(/(\w+):'$/)?.[1];
    const img=sharp(input);
    // The runtime samples three device pixels per logical pixel. Keep every
    // fixed-cell pose atlas intact and only pre-scale variable-size artwork.
    if(/^(bear|reaper|pig)_(chase|throw|melee)$/.test(key)){
      const px=key.startsWith('bear_')?258:249;
      img.resize(px*3,px*2);
    }else if(['bull','rocket','carpet','limo'].includes(key)){
      img.resize({height:192,withoutEnlargement:true});
    }
    const pose=key==='src'&&input.length>250000;
    // Use a per-motion pixel-art palette, with no dithering or frame resizing.
    const source=pose?sharp(await img.png({palette:true,colours:192,dither:0,effort:2}).toBuffer()):img;
    const buf=await source.webp(key?.endsWith('_chase')||key?.endsWith('_throw')||key?.endsWith('_melee')
      ?{quality:94,alphaQuality:100}:{lossless:true,effort:4}).toBuffer();
    parts.push(raw.slice(pos,match.index),buf.length<input.length?
      'data:image/webp;base64,'+buf.toString('base64'):match[0]);
    pos=match.index+match[0].length;
    total++;
  }
  parts.push(raw.slice(pos));
  const html=parts.join('');
  const count=s=>(s.match(/data:(?:image|font)\//g)||[]).length;
  if(!total||count(raw)!==count(html)||/['"](?:media|assets|game)\//.test(html))
    throw Error('Incomplete web export');
  if(Buffer.byteLength(html)>=25*1024*1024)throw Error('Web export exceeds file budget');
  fs.writeFileSync(output,html);
  console.log(count(html),'embedded resources,',Buffer.byteLength(html),'bytes');
}
pack().catch(err=>{console.error(err.message);process.exitCode=1});
