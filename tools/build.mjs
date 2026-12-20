import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const html=readFileSync('index.html','utf8')
.replace('<style>', () => '<!-- Galmuri\n'+readFileSync('assets/fonts/LICENSE.txt','utf8').replace(/--+/g,'—')+'\n-->\n<style>')
.replace(/url\("(assets\/fonts\/[^"]+\.woff2)"\)/g,(_,path)=>'url("data:font/woff2;base64,'+readFileSync(path).toString('base64')+'")')
.replace(/<script src="(game\/\w+\.js)"><\/script>/g,(_,file)=>{
  const code=readFileSync(file,'utf8').replace(/'(assets\/[^']+\.(gif|png|webp))'/g,(_,name,ext)=>
    "'data:image/"+ext+";base64,"+readFileSync(name).toString('base64')+"'");
  return '<script>\n'+code+'\n</script>';
});
writeFileSync('MAGA.html',html);
console.log('MAGA.html',Buffer.byteLength(html),'bytes');
