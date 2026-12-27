// Optional developer tool. Open 镜场.html directly to use the app.
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const path=name=>fileURLToPath(new URL(name,import.meta.url));
const read=name=>readFileSync(path(name),'utf8');
const license=read('vendor/LICENSE');
const sample=JSON.parse(read('../examples/停笔.json'));
writeFileSync(path('demo.js'),'// 由 build.mjs 从 examples/停笔.json 生成\nfunction penDemo(){return '+JSON.stringify(sample)+'}\n');
let standalone=read('index.html')
 .replace('<link rel="stylesheet" href="studio.css">',()=>'<style>\n'+read('studio.css')+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
   const code=read(name).replace(/<\/script/gi,'<\\/script');
   return '<script>\n'+(name==='vendor/three.min.js'?'/*\n'+license+'\n*/\n':'')+code+'\n</script>';
 });
if(standalone.includes('<script src=')) throw Error('Missing inline dependency');
writeFileSync(path('镜场.html'),standalone);
