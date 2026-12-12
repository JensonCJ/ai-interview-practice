'use strict';
// Parse local question sheets only. This module never evaluates formulas or loads linked files.
const Sheet = (() => {
  const header = [
    '编号（唯一，如 my-001）', '岗位（dev/pm/base）', '题型（quiz/case/interview）',
    '知识点', '难度（1/2/3）', '题干', '背景（可空）',
    '选项A', '选项B', '选项C（可空）', '选项D（可空）', '答案（A/B/C/D）',
    '解析（面试题填参考回答）', '自评要点1', '自评要点2', '自评要点3', '自评要点4', '追问（面试题必填）'
  ];
  function template() {
    const rows = [
      header,
      [
        'my-001','dev','quiz','状态与记忆','1','哪个信息最适合仅保留在当前会话中？','',
        '这一轮要比较的两款商品','用户明确要求长期保存的语言偏好','系统支持的币种清单','已确认订单的最终金额','A',
        '临时比较对象只在本次讨论中有用。语言偏好可按授权保存，币种和订单金额应由业务系统管理。','','','','',''
      ],
      [
        'my-002','pm','interview','需求判断','2','你怎样判断给编辑加一个自动拟标题功能是否值得？',
        '每位编辑每天发布三篇文章，主管希望缩短发布用时。','','','','','',
        '先记录写标题、找图、审核等环节的耗时。若主要耗时在拟标题，就用真实文章试做几版备选标题，比较采用率和发布用时，同时请编辑核查标题是否忠实于正文。',
        '拆解发布流程','记录当前耗时','用真实文章对照试验','同时评估效率和内容准确性','如果编辑很少直接采用建议，却说工作更快了，你会怎样验证？'
      ]
    ];
    return '\uFEFF' + rows.map(row => row.map(s => '"' + s.replaceAll('"','""') + '"').join(',')).join('\r\n') + '\r\n';
  }

  const limit = 10 * 1024 * 1024, maxXML = 16 * 1024 * 1024, maxRows = 5000, maxCols = 64;
  function fail(message) { throw new Error(message); }
  function utf8(bytes) {
    try { return new TextDecoder('utf-8', {fatal:true}).decode(bytes); }
    catch { fail('文件编码有误，请另存为 CSV UTF-8 或标准 .xlsx'); }
  }
  const key = value => value.trim().toLowerCase().replace(/[（(].*$/, '').replace(/\s/g, '');
  const names = new Map(header.map((h,i) => [key(h), i]));
  ['id','role','type','topic','level','title','context','a','b','c','d','answer','explain','check1','check2','check3','check4','follow']
    .forEach((h,i) => names.set(h, i));
  for (const [alias, i] of Object.entries({
    题号:0,题目编号:0,方向:1,类型:2,主题:3,等级:4,问题:5,题目:5,标题:5,场景:6,情境:6,
    正确答案:11,参考答案:12,答案解析:12,要点1:13,要点2:14,要点3:15,要点4:16,面试追问:17
  })) names.set(alias, i);
  const roleAliases = new Map([
    ['通用','base'],['共通基础','base'],['基础','base'],['agent开发','dev'],['aiagent开发工程师','dev'],
    ['开发','dev'],['开发工程师','dev'],['产品','pm'],['产品经理','pm'],['ai产品经理','pm']
  ]);
  const typeAliases = new Map([
    ['知识题','quiz'],['选择题','quiz'],['单选题','quiz'],['场景题','case'],['案例题','case'],['面试题','interview']
  ]);
  const valueKey = s => s.trim().toLowerCase().replace(/\s+/g,'');
  function questions() {
    const result = [], seen = new Set();
    let columns;
    function add(cells, rowNum) {
      const bad = msg => fail('第 ' + rowNum + ' 行' + msg);
      if (!cells.some(s => s.trim())) return;
      if (!columns) {
        columns = new Map();
        const used = new Set();
        cells.forEach((cell,i) => {
          if (!cell.trim()) return;
          const index = names.get(key(cell));
          if (index === undefined) bad('第 ' + (i+1) + ' 列表头无法识别，请使用模板');
          if (used.has(index)) bad('的“' + header[index] + '”列重复');
          used.add(index);
          columns.set(i,index);
        });
        for (const i of [0,1,2,3,4,5,12]) if (!used.has(i)) bad('缺少“' + header[i] + '”列');
        return;
      }
      if (result.length >= maxRows) fail('每次最多导入 5000 道题，请分批导入');
      const v = Array(header.length).fill('');
      cells.forEach((cell,i) => {
        if (!cell.trim()) return;
        if (!columns.has(i)) bad('第 ' + (i+1) + ' 列有内容但没有表头');
        v[columns.get(i)] = cell;
      });
      const id = v[0].trim(), role = valueKey(v[1]), type = valueKey(v[2]);
      if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,89}$/.test(id) || id in Object.prototype)
        bad('编号请以英文字母或数字开头，只用字母、数字、点、下划线和短横线，最多 90 位');
      if (seen.has(id)) bad('与前面的题目编号重复');
      seen.add(id);
      const q = {id,role:roleAliases.get(role)||role,type:typeAliases.get(type)||type,
        topic:v[3].trim(),level:Number(v[4]),title:v[5],context:v[6],explain:v[12]};
      if (!['dev','pm','base'].includes(q.role)) bad('岗位请填 dev、pm 或 base');
      if (!['quiz','case','interview'].includes(q.type)) bad('题型请填 quiz、case 或 interview');
      if (![1,2,3].includes(q.level)) bad('难度请填 1、2 或 3');
      if (!q.title || !q.topic || !q.explain) bad('缺少知识点、题干或解析');
      if (q.type === 'interview') {
        if (v.slice(7,12).some(Boolean)) bad('为面试题，请清空选项及答案字母，参考回答填在解析列');
        q.checks = v.slice(13,17);
        q.follow = v[17];
        if (!q.checks.every(Boolean) || !q.follow) bad('面试题需填齐四个自评要点及追问');
      } else {
        if (v.slice(13).some(Boolean)) bad('为选择题，请清空自评要点和追问');
        q.options = v.slice(7,11);
        while (q.options.length && !q.options.at(-1)) q.options.pop();
        if (q.options.length < 2 || !q.options.every(Boolean)) bad('请从 A 开始连续填写 2 至 4 个选项');
        const letter = v[11].trim().toUpperCase();
        q.answer = 'ABCD'.indexOf(letter);
        if (letter.length !== 1 || q.answer < 0 || q.answer >= q.options.length) bad('答案请填写已有选项对应的一个字母 A、B、C 或 D');
      }
      result.push(q);
    }
    return {add, finish() {
      if (!result.length) fail('没有题目，请检查首行表头及第一个工作表');
      return result;
    }};
  }

  function csv(text, add) {
    if (text.includes('\0')) fail('请将表格另存为 CSV UTF-8 格式');
    let row = [], field = '', inside = false, closed = false, line = 1, start = 1;
    function emit() {
      if (row.length >= maxCols) fail('第 ' + start + ' 行列数超过 64，请检查分隔符');
      row.push(field);
      field = '';
      closed = false;
    }
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"') {
        if (inside && text[i+1] === '"') { field += '"'; i++; }
        else if (inside) { inside = false; closed = true; }
        else if (field || closed) fail('第 ' + line + ' 行引号位置有误');
        else inside = true;
      } else if (c === '\r' || c === '\n') {
        const pair = c === '\r' && text[i+1] === '\n';
        if (pair) i++;
        line++;
        if (inside) field += pair ? '\r\n' : c;
        else { emit(); add(row,start); row = []; start = line; }
      } else if (!inside && c === ',') {
        emit();
      } else {
        if (closed) fail('第 ' + line + ' 行结束引号后有多余字符');
        field += c;
      }
      if (field.length > 32767) fail('第 ' + start + ' 行单元格过长，请检查引号和换行');
    }
    if (inside) fail('第 ' + start + ' 行引号未闭合');
    emit(); add(row,start);
  }

  // Read only the named XML parts. The central directory supplies sizes even with ZIP data descriptors.
  function archive(buffer) {
    const view = new DataView(buffer), bytes = new Uint8Array(buffer);
    const u16 = offset => view.getUint16(offset,true), u32 = offset => view.getUint32(offset,true);
    const invalid = () => fail('Excel 文件不完整或格式不支持，请另存为标准 .xlsx 或 CSV UTF-8');
    let end = bytes.length - 22;
    for (; end >= Math.max(0,bytes.length-65557); end--) {
      if (u32(end) === 0x06054b50 && end + 22 + u16(end+20) === bytes.length) break;
    }
    if (end < Math.max(0,bytes.length-65557) || u32(end+4) !== 0 || u16(end+8) !== u16(end+10)) invalid();
    const count = u16(end+10), start = u32(end+16), entries = new Map();
    if (count > 4096 || start + u32(end+12) !== end) invalid();
    let p = start, budget = maxXML;
    for (let i=0; i<count; i++) {
      if (p+46 > end || u32(p) !== 0x02014b50) invalid();
      const n = u16(p+28), next = p+46+n+u16(p+30)+u16(p+32);
      if (next > end || (u16(p+8) & 1)) invalid();
      const name = utf8(bytes.subarray(p+46,p+46+n));
      if (entries.has(name)) invalid();
      entries.set(name,{method:u16(p+10),crc:u32(p+16),packed:u32(p+20),size:u32(p+24),local:u32(p+42)});
      p = next;
    }
    if (p !== end) invalid();
    const crcTable = Uint32Array.from({length:256},(_,v)=>{
      for (let i=0;i<8;i++) v = (v>>>1) ^ ((v&1) ? 0xedb88320 : 0);
      return v;
    });
    async function xml(path) {
      if (!entries.has(path)) invalid();
      const {method,crc,packed,size,local} = entries.get(path);
      if (local+30 > start || u32(local) !== 0x04034b50 || method !== u16(local+8)) invalid();
      const pos = local+30+u16(local+26)+u16(local+28);
      if (pos+packed > start || (method !== 0 && method !== 8)) invalid();
      if (size > budget) fail('工作表解压后超过 16 MiB，请分批导入');
      budget -= size;
      let data = bytes.subarray(pos,pos+packed);
      if (method === 8) {
        let inflater;
        try { inflater = new DecompressionStream('deflate-raw'); }
        catch { fail('此浏览器不支持 Excel 解压，请另存为 CSV UTF-8 再导入'); }
        const reader = new Blob([data]).stream().pipeThrough(inflater).getReader();
        data = new Uint8Array(size);
        let off = 0;
        try {
          for (;;) {
            const part = await reader.read();
            if (part.done) break;
            if (off + part.value.length > size) invalid();
            data.set(part.value,off);
            off += part.value.length;
          }
        } catch {
          reader.cancel().catch(()=>{});
          invalid();
        }
        if (off !== size) invalid();
      }
      if (data.length !== size) invalid();
      let checksum = -1;
      for (const byte of data) checksum = crcTable[(checksum ^ byte)&255] ^ (checksum>>>8);
      if (((checksum ^ -1)>>>0) !== crc) invalid();
      const raw = utf8(data);
      if (/<!DOCTYPE|<!ENTITY/i.test(raw)) invalid();
      const doc = new DOMParser().parseFromString(raw,'application/xml');
      if (doc.getElementsByTagNameNS('*','parsererror').length) invalid();
      return doc.documentElement;
    }
    return {xml, has:path=>entries.has(path)};
  }

  const child = (node,tag) => Array.from(node.children).find(el => el.localName === tag);
  function stringValue(item) {
    if (!item) return '';
    let s = '';
    for (const el of item.children) {
      if (el.localName === 't') s += el.textContent;
      if (el.localName === 'r') s += child(el,'t')?.textContent || '';
    }
    return s.replace(/_x([0-9a-f]{4})_/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
  }
  async function xlsx(buffer, add) {
    const zip = archive(buffer);
    const book = await zip.xml('xl/workbook.xml');
    const first = child(book,'sheets')?.firstElementChild;
    const relId = first && Array.from(first.attributes).find(a => a.localName === 'id')?.value;
    if (!relId) fail('找不到第一个工作表，请使用标准 Excel 工作簿');
    const refs = await zip.xml('xl/_rels/workbook.xml.rels');
    function part(rel) {
      const target = rel.getAttribute('Target');
      if (!target || rel.getAttribute('TargetMode') === 'External' || /[:\\?#]/.test(target))
        fail('表格包含不支持的工作表链接');
      const path = target.startsWith('/') ? target.slice(1) : 'xl/' + target.replace(/^\.\//,'');
      if (!path.startsWith('xl/') || path.includes('..')) fail('工作表路径不支持');
      return path;
    }
    const links = Array.from(refs.children);
    const sheet = links.find(rel=>rel.getAttribute('Id')===relId);
    if (!sheet?.getAttribute('Type')?.endsWith('/worksheet')) fail('请将题库放在首个普通工作表');
    const strings = links.find(rel=>rel.getAttribute('Type')?.endsWith('/sharedStrings'));
    const path = strings ? part(strings) : 'xl/sharedStrings.xml';
    const shared = [];
    if (strings || zip.has(path)) {
      const dict = await zip.xml(path);
      for (const item of dict.children) if (item.localName === 'si') shared.push(stringValue(item));
    }
    const data = child(await zip.xml(part(sheet)),'sheetData');
    if (!data) fail('未找到工作表数据');
    let previous = 0;
    for (const row of data.children) {
      if (row.localName !== 'row') continue;
      const num = Number(row.getAttribute('r') || previous+1);
      if (!Number.isInteger(num) || num <= previous) fail('工作表行号异常，请另存为 CSV UTF-8');
      previous = num;
      const values = [];
      let col = -1;
      for (const cell of row.children) {
        if (cell.localName !== 'c') continue;
        const ref = cell.getAttribute('r');
        if (ref) {
          const match = /^([A-Z]{1,3})(\d+)$/.exec(ref);
          if (!match || Number(match[2]) !== num) fail('第 ' + num + ' 行单元格地址异常');
          col = 0;
          for (const ch of match[1]) col = col*26 + ch.charCodeAt(0)-64;
          col--;
        } else col++;
        const where = ref || '第 ' + num + ' 行';
        if (child(cell,'f')) fail(where + ' 含公式，请复制后粘贴为值再导入');
        const t = cell.getAttribute('t') || 'n';
        let text = child(cell,'v')?.textContent ?? '';
        if (t === 'inlineStr') text = stringValue(child(cell,'is'));
        else if (t === 's') {
          if (!/^\d+$/.test(text) || Number(text) >= shared.length) fail(where + ' 引用的文本无效');
          text = shared[Number(text)];
        } else if (!['n','str','d','b'].includes(t)) fail(where + ' 含错误值或不支持的数据类型');
        if (!text) continue;
        if (col >= maxCols || col in values) fail(where + ' 列号过大或重复，请核对表头');
        values[col] = text;
      }
      add(values,num);
    }
  }

  async function read(file) {
    if (!file?.size) fail('请选择非空题库文件');
    if (file.size > limit) fail('文件超过 10 MiB，请分批导入');
    const rows = questions();
    const bytes = await file.arrayBuffer();
    if (/\.csv$/i.test(file.name)) csv(utf8(bytes), rows.add);
    else if (/\.xlsx$/i.test(file.name)) await xlsx(bytes, rows.add);
    else fail('表格请使用 CSV UTF-8 或 .xlsx 格式');
    return rows.finish();
  }
  return {read, template};
})();
