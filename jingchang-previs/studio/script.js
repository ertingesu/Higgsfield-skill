// 本地剧本拆分。只提取原文中出现的信息，机位、角色和布景的补全交给编辑器。
(function () {
  'use strict';

  const places = [
    ['living', /客厅|起居室|会客厅|客堂|客餐厅|客房大厅|living\s*room/i],
    ['bedroom', /卧房|卧室|主卧|次卧|寝室|寝宫|酒店房间|宾馆房间|酒店套房|病房|宿舍|bedroom/i],
    ['office', /办公|会议室|书房|工作室|总裁室|经理室|董事长室|工位|公司前台|office/i],
    ['cafe', /咖啡[厅馆店屋吧]|茶餐厅|餐厅|餐馆|酒吧|奶茶店|茶馆|甜品店|小酒馆|caf[eé]/i],
    ['street', /街道|街头|街边|大街|街角|马路|路边|路口|小巷|巷口|巷子|胡同|广场|公园|天桥|人行道|车站|公交站|停车场|户外|street/i],
    ['empty', /空场|空白|空房|空屋|空景棚|白棚|摄影棚|空地|空旷|无布景/]
  ];
  const times = [
    ['dusk', /傍晚|黄昏|夕阳|日落|落日|日暮|暮色|暮光|薄暮|余晖|晚霞|夕照|日出|破晓|黎明|晨曦|dusk|sunset|dawn/i],
    ['night', /夜|晚上|晚间|凌晨|深更|午夜|入晚|night|(?:^|[\s·，,／/])晚(?:$|[\s·，,／/])/i],
    ['day', /白天|日间|清晨|早晨|上午|中午|正午|下午|日光|早上|day|(?:^|[\s·，,／/])日(?:$|[\s·，,／/])/i]
  ];
  const objects = [
    ['armchair', /单人沙发|沙发椅|扶手椅|躺椅/], ['sofa', /(?<!单人)沙发(?!椅)|长沙发/],
    ['coffeeTable', /茶几|矮桌/], ['rug', /地毯|地垫/], ['floorLamp', /落地灯|立灯/],
    ['plant', /盆栽|盆景|绿植|花盆|龟背竹|室内植物/], ['shelf', /书柜|书架|置物架|展示柜/],
    ['desk', /办公桌|电脑桌|书桌|写字台|工作台|会议桌/],
    ['chair', /(?<!扶手|沙发|长)椅子|单椅|木椅|餐椅|办公椅|转椅|座椅|(?<!长)凳子/],
    ['bed', /床(?!头柜|头灯|头桌)/], ['nightstand', /床头柜|床头桌/],
    ['cafeTable', /咖啡[小圆]?桌|小圆桌|餐桌|圆桌|咖啡台/], ['counter', /吧台|柜台|收银台/],
    ['bench', /长椅|长凳/], ['streetLamp', /路灯|街灯/], ['tree', /树木|树下|树旁|树荫|大树|行道树|梧桐|柳树|松树|棵树|(?:^|[、，\s])树(?=$|[、，\s。])/],
    ['crate', /木箱|货箱|木板箱/], ['box', /纸箱|(?<!木|货|板)箱子|方块|立方体|盒子|纸盒/],
    ['agreement', /协议书?|合同书?/], ['sheet', /书写纸|稿纸/], ['pen', /钢笔|签字笔/]
  ];

  // 先看场次标题，再参考正文。像“街角咖啡馆”这样带方位的室内地点优先按室内布景。
  function firstMatch(text, table) {
    let first = Infinity, key;
    for (const [kind, pattern] of table) {
      const i = text.search(pattern);
      if (i >= 0 && i < first) { key = kind; first = i; }
    }
    return key;
  }
  function location(text) {
    const place = firstMatch(text, places);
    if (place === 'street' && /街角|街边|路边|路口|巷口|车站/.test(text)) {
      return firstMatch(text, places.slice(0, 4)) || place;
    }
    return place || (/公寓|住宅|家中|家里|别墅|老宅/.test(text) ? 'living' : undefined);
  }
  function clean(s) {
    return s.trim().replace(/^[#>*\s\-•●△▲◆]+/, '').replace(/\*\*|__|[【】\[\]]/g, ' ').trim();
  }
  function trimEdge(s) {
    return s.replace(/^[\s，,、：:。．.；;·|｜／/—–\-]+|[\s，,、：:。．.；;·|｜／/—–\-]+$/g, '');
  }
  const sceneLabel = /^(?:第\s*[0-9零〇一二两三四五六七八九十百]+\s*场(?:景)?|(?:场景|场次|场|scene|sc\.?)\s*(?:[A-Z]?\d+(?:[-.－]\d+)*|[零〇一二两三四五六七八九十百]+|(?=[\s:：]|$)))(?:\s*[:：.、\-]\s*)?/i;
  const sceneCode = /^\d{1,4}\s*[-－—.]\s*\d{1,4}(?=[\s:：、.·]|[\u4e00-\u9fff])/;
  const interior = /^(?:内景|外景|内外景|INT\.?|EXT\.?)(?=[\s:：.·]|[\u4e00-\u9fff])/i;
  const shotLabel = /^(?:第\s*[0-9零〇一二两三四五六七八九十百]+\s*镜(?:头)?|(?:分镜头?|镜头|镜号|镜|shot|cut|s)\s*(?:[-#]?\s*[A-Z]?\d+(?:[-.]\d+)*[a-z]?|[零〇一二两三四五六七八九十百]+|(?=[\s:：]|$)))(?:\s*[:：.、\-]\s*)?/i;
  const numberLabel = /^\d{1,4}(?:\s*[、.．:：)）|｜-]\s*|\s+)/;
  const shotCue = /远景|全景(?!窗|玻璃)|近景|中景|特写|全身镜|半身镜|双人镜|双人同框|过肩|越肩|反打|侧拍|俯拍|俯视|鸟瞰|顶拍|仰拍|仰视|背拍|背面拍|插入镜头|\b(?:OTS|CU|ECU|MS|WS)\b/i;
  const castLabel = /^(?:出场人物|出场角色|出镜人物|登场人物|人物(?:表|名单)?|角色(?:表|名单)?|演员|主演|出场|角色名|人物名|cast)(?:\s*[:：]\s*|\s+)/i;
  const lensPattern = /(\d{1,3}(?:\.\d+)?)\s*(?:mm|毫米)/i;

  // 数字镜号不等同于场号。显式镜头标记、景别或焦距优先于有歧义的短标题。
  function heading(s) {
    if (sceneLabel.test(s)) return trimEdge(s.replace(sceneLabel, ''));
    if (shotLabel.test(s) || castLabel.test(s)) return null;
    if (interior.test(s)) return trimEdge(s.replace(interior, ''));
    if (shotCue.test(s) || lensPattern.test(s)) return null;
    if (sceneCode.test(s)) return trimEdge(s.replace(sceneCode, ''));
    if (s.length <= 40 && !/[。！？，；：:,]/.test(s) && location(s) &&
      /(?:^|[\s·|/／｜—-])(?:内|外|日|夜|内景|外景|白天|黄昏|傍晚|清晨|深夜|夜晚|凌晨)(?=$|[\s·|/／｜—-])/.test(s)) {
      return trimEdge(s.replace(numberLabel, ''));
    }
    return null;
  }
  function shortPlace(line) {
    const words = trimEdge(line)
      .replace(/(?:^|[\s·,，|/／｜—-])(?:内外景|内景|外景|室内|室外|内|外|日|夜|白天|黄昏|傍晚|清晨|深夜|夜晚|凌晨|中午|上午|下午|晚上|夜间|日落|日出|早晨|晚|晨|day|night|dusk)(?=$|[\s·,，|/／｜—-])/gi, ' ')
      .replace(/\s+/g, ' ');
    return trimEdge(words).slice(0, 24);
  }

  // 对话只认短人名，防止把镜头参数、制作注释和场记当作角色。
  const meta = /^(?:时间|地点|场景|正文|剧本|剧名|标题|梗概|场次|道具|物品|陈设|布景|背景|环境|动作|状态|情绪|说明|描述|内容|画面|景别|机位|角度|镜头|镜号|焦段|焦距|光圈|构图|时长|运镜|光线|光照|摄影|灯光|色调|分镜|台词|对白|对话|旁白|音效|音乐|字幕|画外音|内心|独白|旁述|备注|切至|转场|特写|全景|中景|近景|人物|角色|无人|空镜|无|无人物|无角色|无台词|无对白|无出场人物|BGM|VO|OS|SFX)$/i;
  function actorName(raw) {
    const n = trimEdge(raw.replace(/[（(][^）)]*[）)]/g, '').replace(/(?:\.?(?:V\.?O\.?|O\.?S\.?)|画外音|内心独白)$/i, ''));
    return !meta.test(n) && /^(?:[\u3400-\u9fff·]{1,10}|[a-zA-Z][a-zA-Z0-9_-]{0,17}|[\u3400-\u9fff]{1,6}[A-Za-z0-9]{1,3})$/.test(n) ? n : '';
  }
  function speaker(line) {
    const m = line.match(/^([^：:]{1,35})[：:]/);
    return m && !shotCue.test(m[1]) ? actorName(m[1]) : '';
  }
  function castFrom(lines) {
    const cast = new Set();
    for (const line of lines) {
      if (!castLabel.test(line)) continue;
      for (const raw of line.replace(castLabel, '').replace(/[（(][^）)]*[）)]/g, '').split(/[、，,；;和与\s|｜/／]+/)) {
        const name = actorName(raw);
        if (name) cast.add(name);
      }
    }
    for (const line of lines) {
      if (castLabel.test(line) || shotLabel.test(line)) continue;
      const name = speaker(line);
      if (name) cast.add(name);
    }
    // 没有名单或对白时，只在明确的双人动作句中提取人名，避免将道具特写当成人物。
    if (!cast.size) {
      const pair = /(?:^|[，。；：\s])([\u4e00-\u9fff]{2,3}|[A-Z])(?:和|与|跟)([\u4e00-\u9fff]{2,3}?|[A-Z])(?=站在|坐在|相对|对坐|相视|面对面|对视|对峙|在|走进|争吵|同框)/;
      for (const line of lines) {
        const m = line.match(pair);
        if (m && !location(m[0]) && !objects.some(([, pattern]) => pattern.test(m[0]))) {
          cast.add(m[1]);
          cast.add(m[2]);
        }
      }
    }
    return [...cast];
  }

  function shotType(s) {
    if (/反打|反拍|反向镜头/.test(s)) return 'reverse';
    if (/过肩|越肩|过.{1,8}肩|肩后|\bOTS\b/i.test(s)) return 'ots';
    if (/俯拍|俯视|鸟瞰|高机位|顶拍|上帝视角/.test(s)) return 'high';
    if (/仰拍|仰视|低机位|低角度|虫视/.test(s)) return 'low';
    if (/背拍|背面|背影|背后|从后方/.test(s)) return 'back';
    if (/侧拍|侧面|侧方|侧视/.test(s)) return 'side';
    if (/插入|细节|微距|道具(?:近景|特写)/.test(s) ||
      (/特写/.test(s) && /手部|手指|手中|手腕|脚部|鞋子|戒指|信封|照片|钥匙|手机|杯|项链|手表|桌上|桌面|道具/.test(s))) return 'detail';
    if (/特写|近景|脸部|\b(?:CU|ECU)\b/i.test(s) && !/中近景/.test(s)) return 'close';
    if (/全景|远景|全身|建立镜头|空镜|\bWS\b/i.test(s)) return 'wide';
    if (/双人|两人|二人|同框|对话/.test(s)) return 'two';
    return 'medium';
  }
  function target(s, cast) {
    const mentions = cast.map((name, index) => ({ name, index, pos: s.indexOf(name) }))
      .filter(a => a.pos >= 0).sort((a, b) => a.pos - b.pos || b.name.length - a.name.length);
    for (const cue of s.matchAll(/(?:反打|对准|聚焦|拍摄|拍|特写|主体|主拍)[，,:：\s]*/g)) {
      const after = cue.index + cue[0].length;
      const found = mentions.find(a => s.startsWith(a.name, after));
      if (found) return found.index;
    }
    if (mentions.length > 1 && /肩/.test(s)) return mentions[mentions.length - 1].index;
    return mentions.length ? mentions[0].index : -1;
  }
  function shotsFrom(lines, cast) {
    const groups = [];
    for (const raw of lines) {
      const s = clean(raw);
      if (!s || castLabel.test(s)) continue;
      const last = groups[groups.length - 1];
      if (last && !shotLabel.test(s) && !numberLabel.test(s) &&
        (/^(?:焦距|焦段|运镜|画面|机位|角度|构图|时长|主体|景别)\s*[：:]/.test(s) || !last.description)) {
        last.text += '\n' + raw;
        last.description += ' ' + s;
      } else if (shotLabel.test(s) || (!speaker(s) &&
        (shotCue.test(s) || lensPattern.test(s) || (numberLabel.test(s) && !sceneCode.test(s))))) {
        const description = trimEdge(s.replace(shotLabel, '').replace(numberLabel, '').replace(/^(?:机位|景别)\s*[:：]/, ''));
        const label = s.match(shotLabel)?.[0] || s.match(numberLabel)?.[0] || '';
        const shotId = label.match(/[A-Z]?\d+(?:[-.]\d+)*[a-z]?|[零〇一二两三四五六七八九十百]+/i)?.[0];
        groups.push({ description, text: raw, shotId });
      }
    }
    return groups.map(({ description: s, text, shotId }) => {
      const focal = s.match(lensPattern);
      const duration = s.match(/(?:时长\s*[:：]?\s*|[（(·|｜]\s*)(\d+(?:\.\d+)?)\s*(?:秒|s\b)/i);
      const headline = s.trim().replace(/^(?:机位|景别)\s*[:：]\s*/, '')
        .split(/[，。；|｜]|\s+(?:画面|运镜|焦距|焦段|构图|时长)\s*[：:]/)[0].replace(lensPattern, '');
      return {
        name: trimEdge(headline).slice(0, 18) || '镜头',
        kind: shotType(s), subject: target(s, cast), lens: focal ? Number(focal[1]) || null : null, text,
        shotId, duration: duration ? Number(duration[1]) : undefined
      };
    });
  }

  window.parseScript = function parseScript(text) {
    if (typeof text !== 'string' || !text.trim()) return [];
    // 保留各场原文；允许用分号把多个明确标记的字段写在一行。
    const parts = text.split(/(?<=\n)|(?<=\r)(?!\n)|(?<=[；;。，,])(?=[ \t]*(?:场景[一二三四五六七八九十0-9:：]|第.{1,5}场|人物[：:]|角色[：:]|镜头\s*[0-9一二三四五六七八九十:：]|分镜\d|S\d+))/i);
    const scenes = [];
    let active = null, preamble = [];
    for (const raw of parts) {
      const title = heading(clean(raw));
      if (title !== null) {
        active = { title, header: raw, lines: [] };
        scenes.push(active);
      } else if (active) active.lines.push(raw);
      else preamble.push(raw);
    }
    if (!active) scenes.push({ title: '', header: '', lines: preamble });
    else scenes[0].header = preamble.join('') + scenes[0].header;
    return scenes.map(({ title, header, lines }, index) => {
      const body = lines.join('').trim();
      const source = (header + lines.join('')).trim();
      lines = lines.map(s => s.trimEnd());
      const actors = castFrom(lines.map(clean));
      const fallback = !header && !castLabel.test(clean(body)) && !shotLabel.test(clean(body)) ?
        shortPlace(body.split(/[\n，,。；;：:]/)[0]) : '';
      return {
        name: shortPlace(title) || fallback || '场景 ' + (index + 1),
        type: location(title) || location(body) || (/外景/.test(header) ? 'street' : 'empty'),
        time: firstMatch(title, times) || firstMatch(body, times) || 'day',
        actors, shots: shotsFrom(lines, actors),
        props: objects.filter(([, pattern]) => pattern.test(source)).map(([kind]) => kind),
        text: source
      };
    });
  };
})();
