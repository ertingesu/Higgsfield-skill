import {readFileSync} from 'node:fs';

// 项目文本作为纯数据写入，禁止用户剧本与文件名进入可执行区域。
const escape = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function handoff(name,cards){
  const types=[...new Set(cards.map(c=>c.type))];
  const section=type=>{
    const list=cards.filter(c=>c.type===type);
    const articles=list.map(c=>{
      const picture=c.file?'<a class="image" href="'+encodeURIComponent(c.file)+'"><img alt="打开本镜灰模" loading="lazy" src="'+encodeURIComponent(c.file)+'"></a>':'';
      return '<article><div class="copy"><h2>'+escape(c.title)+'</h2><button>复制提示词</button></div>'+
        '<small>'+escape(c.ref)+'</small><div class="prompt">'+picture+'<p>'+escape(c.body)+'</p></div></article>';
    });
    return '<section>'+articles.join('\n')+'</section>';
  };
  const html=readFileSync(new URL('../assets/book.html',import.meta.url),'utf8');
  return html.replace(/<!--(name|tabs|cards)-->/g,(_,key)=>({
    name:escape(name),
    tabs:types.map(t=>'<button>'+escape(t)+' · '+cards.filter(c=>c.type===t).length+'</button>').join(''),
    cards:types.map(section).join('\n')
  }[key]));
}
