// 可选的真实 WebGL 冒烟测试。只向临时目录导出，既有项目不参与。
import {readFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {launchBrowser,normalizeProject,render,studio} from '../jingchang-previs/scripts/studio.mjs';
import {compile} from '../jingchang-previs/scripts/delivery.mjs';
import {handoff} from '../jingchang-previs/scripts/book.mjs';

const read=name=>JSON.parse(readFileSync(join(studio,'../examples',name+'.json')));
const p=normalizeProject(read('停笔'));
const dir=mkdtempSync(join(tmpdir(),'jingchang-test-'));
let browser;
try{
  const output=await render(p,dir);
  assert.equal(output.length,7);
  const {cards}=compile(p,read('停笔-提示词'));
  const html=join(dir,'提示词.html');
  writeFileSync(html,handoff(p.name,cards));
  browser=await launchBrowser();
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(pathToFileURL(join(studio,'镜场.html')).href);
  await page.locator('[data-act="shot:2"]').click();
  await page.locator('[data-act="export"]').click();
  const download=page.waitForEvent('download');
  await page.locator('[data-act="ok"]').click();
  const d=await download;
  assert.equal(d.suggestedFilename(),output[2].file);
  assert.ok(readFileSync(await d.path()).equals(readFileSync(join(dir,output[2].file))),'工作台和 CLI 导出的镜 03 不一致');
  // 用浏览器内存捕获待复制文字，不触碰系统剪贴板。
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copied=value}}});
  });
  await page.goto(pathToFileURL(html).href);
  let count=0;
  for(const tab of await page.locator('nav button').all()){
    await tab.click();
    for(const card of await page.locator('section:visible article').all()){
      await card.locator('button').click();
      assert.equal(await page.evaluate(()=>window.copied),cards[count++].body);
    }
  }
  assert.equal(count,15);
  const sizes=await page.evaluate(async()=>Promise.all([...document.images].map(async image=>{
    image.loading='eager';await image.decode();
    return [image.naturalWidth,image.naturalHeight];
  })));
  assert.deepEqual(sizes,output.map(()=>[1920,1080]));
  // file:// 下本地 PNG 不能直接回读像素。只在空白测试页解码本次导出的字节。
  const blank=await browser.newPage();
  const stats=await blank.evaluate(async images=>Promise.all(images.map(async png=>{
    const image=new Image();image.src='data:image/png;base64,'+png;await image.decode();
    const c=document.createElement('canvas');c.width=320;c.height=180;
    const ctx=c.getContext('2d');ctx.drawImage(image,0,0,320,180);
    const data=ctx.getImageData(0,0,320,180).data;
    let red=0,blue=0;
    for(let i=0;i<data.length;i+=4){
      if(data[i]-data[i+2]>25)red++;
      if(data[i+2]-data[i]>25)blue++;
    }
    return [image.naturalWidth,image.naturalHeight,red>20,blue>20];
  })),output.map(({file})=>readFileSync(join(dir,file)).toString('base64')));
  const actors=[[true,true],[true,false],[true,false],[true,true],[true,true],[false,true],[false,true]];
  assert.deepEqual(stats,actors.map(pair=>[1920,1080,...pair]));
  assert.deepEqual(errors,[]);
  console.log('已核对七张 1080p 的入镜人物、单镜导出与 15 条提示词复制结果。');
}finally{
  await browser?.close();
  rmSync(dir,{recursive:true,force:true});
}
