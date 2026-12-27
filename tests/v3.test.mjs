import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeProject,fromText,frameFilename,effective} from '../jingchang-previs/scripts/studio.mjs';
import {compile,timeline,draft} from '../jingchang-previs/scripts/delivery.mjs';
import {handoff} from '../jingchang-previs/scripts/book.mjs';

const load=name=>JSON.parse(readFileSync(new URL('../jingchang-previs/examples/'+name+'.json',import.meta.url)));
const project=()=>normalizeProject(load('停笔'));
const script=()=>load('停笔-提示词');

test('七镜覆盖、角色参照、两条任务和原话',()=>{
 const p=project(),b=script(),{cards,groups}=compile(p,b);
 assert.deepEqual(groups.map(t=>t.seconds),['12','8']);
 assert.deepEqual(groups.map(t=>t.cuts.map(c=>c.start)),[['0','3','7','9'],['0','4','6']]);
 assert.equal(groups.at(-1).to,'20');
 assert.equal(cards.length,15);
 assert.equal(new Set(cards.filter(c=>c.file).map(c=>c.file)).size,7);
 assert.match(cards[8].ref,/CHAR-001 林夏 #D45345/);
 assert.doesNotMatch(cards[8].ref,/CHAR-002|PROP-002/);
 assert.match(cards[11].ref,/PROP-002/);
 assert.doesNotMatch(cards[11].ref,/PROP-001/);
 assert.match(cards[13].body,/你看完再签。/);
 for(const [i,c] of cards.entries()){
  assert.equal(c.body.split(i<13?b.imageStyle:b.videoStyle).length,2);
  if(i>=13)assert.doesNotMatch(c.body,/CHAR-|_灰模|#D45345/);
 }
});
test('停顿重排只更改时码，允许恰好 15 秒、提前收组',()=>{
 const p=project(),s=p.scenes[0],b=script(),images=compile(p,b).cards.filter(c=>c.file);
 s.shots[3].duration=6;
 assert.equal(compile(p,b).groups[0].seconds,'15');
 s.shots[3].duration=7;
 assert.throws(()=>compile(p,b),/超过 15/);
 b.tasks[1].shots.unshift(b.tasks[0].shots.pop());
 assert.throws(()=>compile(p,b),/无对白/);
 b.tasks[1].sound='Carry the sound of writing under the dialogue.';
 assert.equal(compile(p,b).warnings.length,2);
 b.frames['E01-C01/04'].action=b.frames['E01-C01/04'].action.replace('Cut over','Open over');
 b.frames['E01-C01/05'].action=b.frames['E01-C01/05'].action.replace('Open wide','Cut wide');
 const fresh=compile(p,b);
 assert.deepEqual(fresh.warnings,[]);
 const only={tasks:b.tasks,frames:b.frames,videoStyle:b.videoStyle};
 assert.deepEqual(compile(p,only,{videoOnly:true}).cards,fresh.cards.slice(-2));
 assert.deepEqual(fresh.groups.map(t=>t.seconds),['9','15']);
 assert.deepEqual(fresh.groups[1].cuts.map(c=>c.start),['0','7','11','13']);
 assert.deepEqual(fresh.cards.filter(c=>c.file),images);
 s.shots[0].breakAfter=true;
 assert.equal(timeline(p)[0].seconds,'3');
 assert.throws(()=>compile(p,b),/结束视频任务/);
});
test('毫秒、单镜超长、无镜长和无效时长',()=>{
 const p=project(),s=p.scenes[0];
 s.shots=s.shots.slice(0,3);
 s.shots.forEach((q,i)=>q.duration=[.1,.2,14.7][i]);
 assert.equal(timeline(p)[0].seconds,'15');
 s.shots[2].duration=14.701;
 assert.equal(timeline(p).length,2);
 s.shots[1].duration=15.001;assert.throws(()=>timeline(p),/单镜超过/);
 for(const d of [0,undefined,-1,NaN,.00005]){
  s.shots[1].duration=d;assert.throws(()=>timeline(p),/毫秒/);
 }
});
test('旧项目补齐编号与颜色，同一主 ID 跨服装保持颜色',()=>{
 const p=load('停笔'),s=p.scenes[0];
 delete s.items[0].color;delete s.shots[0].shotId;
 const other=structuredClone(s);other.id='C02';other.items[0].assetId='CHAR-001-STATE-02';other.items[0].name='林经理';
 p.scenes.push(other);normalizeProject(p);
 assert.equal(s.shots[0].shotId,'08');assert.equal(other.items[0].color,s.items[0].color);
 other.items[0].color='#FFFFFF';assert.throws(()=>normalizeProject(p),/识别色|颜色/);
});
test('动作覆盖局限本镜，门缝和协议随切点变化',()=>{
 const s=project().scenes[0],item=id=>s.items.find(it=>it.id===id);
 assert.equal(effective(item('entry'),s.shots[5]).openAngle,3);
 assert.equal(effective(item('entry'),s.shots[6]).openAngle,0);
 assert.equal(effective(item('contract'),s.shots[2]).heldBy,'lin');
 assert.equal(effective(item('contract'),s.shots[3]).heldBy,'');
 const origin=item('lin').x;s.shots[2].blocking.lin.x=.012;
 assert.equal(effective(item('lin'),s.shots[3]).x,origin);
});
test('镜号路径、重复、无效覆盖与引用均报错',()=>{
 for(const shotId of ['01','../02','x\\a','']){
  const p=project();p.scenes[0].shots[1].shotId=shotId;
  assert.throws(()=>normalizeProject(p));
 }
 const p=project();p.scenes[0].shots[0].blocking.fake={rot:0};
 assert.throws(()=>normalizeProject(p),/未知元素/);
 const edit=fn=>{const b=script();fn(b);assert.throws(()=>compile(project(),b))};
 edit(b=>b.tasks[0].shots.reverse());edit(b=>b.tasks[1].shots.pop());
 edit(b=>b.frames['E01-C01/04'].refs.push('CHAR-999'));
 edit(b=>b.frames['E01-C01/04'].image='');
 edit(b=>b.frames['E01-C01/04'].refs=[]);
 edit(b=>b.assets[0].prompt=b.imageStyle+' Duplicate style.');
});
test('文字导入保留镜号及秒数，模板只预置引用，现有图可复用',()=>{
 const p=fromText('场景一：办公室 · 日\n人物：林夏、周远\n镜头03：双人全景 32mm（3.5秒）','开场','9:16');
 const s=p.scenes[0],q=s.shots[0];
 assert.equal(q.duration,3.5);assert.equal(frameFilename(s,q),'C01_03_灰模.png');
 const b=script();delete b.assets[0].prompt;b.assets[0].existing=true;
 assert.equal(compile(project(),b).cards.length,14);
 assert.equal(draft(project()).assets.length,6);
 const empty=draft(p);
 assert.throws(()=>compile(p,empty),/videoStyle/);
 empty.videoStyle='Quiet drama.';
 assert.throws(()=>compile(p,empty),/imageStyle/);
});
test('剧本文字不能成为离线手册的页面代码',()=>{
 const b=script();b.frames['E01-C01/03'].image='</p><img src=x onerror="bad()">';
 const html=handoff('<script>bad()</script>',compile(project(),b).cards);
 assert.ok(!html.includes('<img src=x'));assert.ok(!html.includes('<script>bad()'));
 assert.equal((html.match(/<article>/g)||[]).length,15);
});
