'use strict';
const fileButton=(action,t,ic,accept)=>`<label class="outline fileBtn">${ico(ic,17)}${t}<input type="file" data-file="${action}" accept="${accept}"></label>`;
const row=(action,title,info,ic)=>`<button class="menuRow" data-a="${action}">${ico(ic)}<span>${title}<small>${esc(info)}</small></span>${ico('ChevronRight',18)}</button>`;
function installInfo(){
  const entry=page==='path8'?pathEntry:new URL('./',location.href).href;
  popup('安装到手机',`<div class="phoneInfo">
    <img src="${esc(phoneQR(entry))}" alt="手机扫码进入一题两练"><p class="copy">用手机浏览器扫码，或直接打开<a target="_blank" rel="noreferrer" href="${esc(entry)}">练习网址</a>。首次打开需要联网，无需登录。</p>
    </div><h3>iPhone</h3><p class="copy">在 Safari 里点分享，选择「添加到主屏幕」。如有「作为网页 App 打开」，请开启。</p>
    <h3>安卓手机</h3><p class="copy">在 Chrome 菜单里选「安装应用」或「添加到主屏幕」。如果当前浏览器没有安装入口，也可以直接用网页。</p>
    ${deferInstall?btn('installNow','现在安装','Download','primary wide'):''}
    <div class="quote">${statusText()} · 从主屏幕图标联网打开一次，看到「离线就绪」即可断网练习。手机和电脑各自保存记录，通过设置里的备份合并。</div>`)
}
function settings(){
  popup('设置与备份',`${row('install','手机安装',statusText()+' · 查看安装方式','Smartphone')}
    ${row('updates','题库管理',s.core.length+' 道内置题 · '+s.extra.length+' 道导入题','Database')}
    ${row('pathsync','同步进度','用进度码合并八周计划的打卡','RefreshCw')}
    ${row('export','导出学习备份',s.backup?'上次导出于 '+today(0,s.backup):'包含打卡、答题记录、收藏、笔记、草稿和导入题','Download')}
    <h3>合并其他设备的进度</h3><p class="copy">备份文件含个人答案，请妥善保存。导入时合并打卡，按作答编号去重，当前练习位置仍以这台设备为准。</p>
    ${fileButton('backup','选择备份文件','Upload','.json')}
    <p class="hint">学习数据保存在当前浏览器。清理网站数据、换机或更换网址前请先导出。题库联网更新时只取回题目，不发送你的答案。</p>
    <a href="lucide-license.txt" target="_blank" class="tiny">Lucide 图标许可</a> · <a href="yao-license.txt" target="_blank" class="tiny">开源面试题许可</a> · <a class="tiny" href="qr-license.txt" target="_blank">二维码许可</a>`)
}
function updates(){
  popup('题库管理',`<div class="strip">${ico('Database')}原创 ${s.core.length} 题 · 导入 ${s.extra.length} 题 · v${s.version}</div>
    ${row('yao','同步开源面试题','从 GitHub 选择题目，下载题干和参考答案','CloudDownload')}
    ${row('checkCore','检查内置题库更新',newCore?'有新版本，查看详情':'保留原有进度和笔记','RefreshCw')}
    ${row('feed','自定义在线题源',s.feed||'支持符合模板的 HTTPS JSON 地址','Link2')}
    <h3>从文件添加题目</h3><p class="copy">支持 Excel 第一张工作表、UTF-8 CSV 或 JSON。用模板填写，公式请先粘贴为值。相同编号可更新，其他题目保留。</p>
    <div class="actions">${fileButton('questions','选择题库文件','FileUp','.json,.xlsx,.csv')}${btn('csv','表格模板','FileDown','link')}${btn('json','JSON 模板','','link')}</div>
    <div class="hint">导入的题目只保存在本机，你可以通过学习备份带到另一台设备。</div>`,'settings')
}
function customFeed(){
  popup('自定义在线题源',`<p class="copy">填写可公开读取、允许跨域访问的 JSON 直链。请勿填账号、密钥或普通文章地址。只有点击检查时才会请求这个地址。</p>
  <input type="url" id="feedurl" placeholder="https://…" value="${esc(s.feed)}">
  <div class="actions">${btn('json','下载模板','Download','link')}${btn('fetchFeed','检查题源','RefreshCw','primary')}</div>${s.feed?btn('forget','清除已保存的地址','','link'):''}`,'updates')
}
function guardUpdates(ids){
  for(const session of Object.values(s.sessions)){
    if(!sessionDone(session)&&session.ids.some(id=>ids.has(id)))throw Error('正在练习的题目有修订。请完成该组练习后再更新。')
  }
}
function preview(list,source='custom',feed=''){
  const rows=validate(list,source);
  const add=rows.filter(q=>!questions[q.id]);
  const edits=rows.filter(q=>questions[q.id]&&JSON.stringify(q)!==JSON.stringify(questions[q.id]));
  if(!edits.length&&!add.length){toast('题目已是最新，无需重复导入');return}
  guardUpdates(new Set(edits.map(q=>q.id)));
  const merged=new Map(s.extra.map(q=>[q.id,q]));
  for(const q of rows)merged.set(q.id,q);
  if(merged.size>5000)throw Error('扩展题库最多保存 5000 题');
  confirmDialog('确认加入题库？',`新增 ${add.length} 道，修订 ${edits.length} 道，跳过重复 ${rows.length-add.length-edits.length} 道。旧作答保留。`,()=>{
    if(feed)s.feed=feed;
    s.extra=[...merged.values()];save();reindex();navigate('bank',{source:source==='extra'?'yao':'ext'});toast('题库已更新，按岗位查看已导入的题目')
  },'确认导入',`<div class="preview">${[...add,...edits].slice(0,6).map(q=>`<p>${roles[q.role]} · ${esc(q.title)}</p>`).join('')}</div>`)
}
async function webJson(url){
  const r=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
  if(!r.ok||Number(r.headers.get('content-length'))>12*1024*1024)throw Error('题源无法访问，或文件过大');
  const t=await r.text();if(t.length>12000000)throw Error('题库文件过大');
  return JSON.parse(t)
}
async function coreVersion(){
  const r=await fetch('./bank.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('暂时无法获取题库');
  const obj=await r.json();
  if(!Number.isSafeInteger(obj.version)||obj.version<1)throw Error('题库版本无效');
  obj.questions=validate(obj.questions,'core');return obj
}
async function checkCore(){
  if(!newCore){
    if(localFile)return toast('本地版请通过文件导入新题，或使用在线版');
    const pack=await coreVersion();
    if(pack.version<=s.version)return toast(navigator.onLine?'未发现更新版本':'正在离线使用，请联网后再检查');
    newCore=pack
  }
  const byId=new Map(s.core.map(q=>[q.id,q]));
  const changed=new Set(newCore.questions.filter(q=>JSON.stringify(q)!==JSON.stringify(questions[q.id])).map(q=>q.id));
  guardUpdates(changed);
  for(const q of newCore.questions)byId.set(q.id,q);
  confirmDialog('更新到 v'+newCore.version+'？','新增 '+(byId.size-s.core.length)+' 道，修订 '+(changed.size-byId.size+s.core.length)+' 道。保留历史记录。',()=>{
    s.core=[...byId.values()];s.version=newCore.version;newCore=null;reindex();save();render();toast('内置题库已更新')
  },'更新题库')
}
let catalog=[],selected=new Set(),yaoBusy=false;
async function github(force=false){
  popup('同步开源面试题','<div class="loading">正在读取 GitHub 目录…</div>','updates');
  const pageMark=modal.firstElementChild;
  try{
    if(force||!catalog.length)catalog=await Yao.list();
    if(pageMark!==modal.firstElementChild||!modal.open)return;
    selected.clear();
    popup('同步开源面试题',`<p class="copy">来自 <a href="https://github.com/luyao618/Agent-Interview-CheatSheet" target="_blank" rel="noreferrer">Agent Interview CheatSheet</a> · © 2026 Yao · <a href="yao-license.txt" target="_blank">MIT</a>。答案可能由 AI 生成，另配通用自评要点。</p>
    <div class="sourceFilter"><input id="ys" type="search" placeholder="搜索开源面试题" aria-label="搜索开源面试题"><select id="yr" aria-label="开源题岗位">${Object.entries(roles).map(([r,n])=>`<option value="${r}" ${r===s.role?'selected':''}>${r==='dev'?'Agent 开发':n}</option>`).join('')}</select></div>
    <div id="yrows"></div><div class="actions dock">${btn('refreshY','刷新目录','RefreshCw','link')}${btn('loadY','下载所选题目','','primary','id="ydown" disabled')}</div>`,'updates');
    $('#ys').oninput=yaoRows;$('#yr').onchange=yaoRows;yaoRows()
  }catch{
    if(pageMark===modal.firstElementChild&&modal.open)popup('开源题源暂不可用','<p class="copy">无法连接 GitHub 目录。检查网络或稍后再试，内置题和已下载内容仍然可用。</p>'+btn('refreshY','重新连接','RefreshCw','primary'),'updates')
  }
}
function yaoRows(){
  const text=$('#ys').value.toLowerCase().trim(),role=$('#yr').value;
  const list=catalog.filter(q=>q.role===role&&(q.title+q.topic).toLowerCase().includes(text));
  $('#yrows').innerHTML=`<div class="muted">匹配 ${list.length} 道，每次最多选 8 道</div>`+list.map(q=>{
    const old=questions[q.id],unchanged=old&&old.updated===q.updated;
    return `<label class="yrow"><input type="checkbox" value="${esc(q.id)}" ${unchanged?'disabled':''} ${selected.has(q.id)?'checked':''}><span>${esc(q.title)}<small>${esc(q.topic)} · ${levels[q.level]}${old?unchanged?' · 已导入':' · 有新版本':''}</small></span></label>`
  }).join('');
  $('#yrows').onchange=e=>{
    if(e.target.checked&&selected.size>=8){e.target.checked=false;toast('每次最多下载 8 道');return}
    if(e.target.checked)selected.add(e.target.value);else selected.delete(e.target.value);
    $('#ydown').disabled=!selected.size;$('#ydown').textContent='下载所选 '+selected.size+' 题'
  }
}
async function loadOnline(){
  const b=$('#ydown');if(!b||yaoBusy)return;yaoBusy=true;b.disabled=true;b.textContent='正在下载…';
  const batch=catalog.filter(q=>selected.has(q.id));
  try{
    const p=await Promise.allSettled(batch.map(q=>Yao.load(q)));
    if($('#ydown')!==b||!modal.open)return;
    const good=p.filter(x=>x.status==='fulfilled').map(x=>x.value);
    if(!good.length)throw Error('下载失败，请检查网络或更换题目');
    if(good.length<p.length)toast((p.length-good.length)+' 道无法读取，仅预览成功的题目');
    preview(good,'extra')
  }finally{b.textContent='下载所选题目';b.disabled=false;yaoBusy=false}
}

function exportData(){
  const {attempts,notes,drafts,stars,extra}=s;
  const backup={format:'dual-v1',attempts,notes,drafts,stars,extra,path8:planState(),study:s.study};
  if(extra.some(q=>q.id.startsWith('yao-')))backup.license=yaoLicense;
  download('一题两练-'+today()+'.json',backup);
  s.backup=Date.now();save();modal.close();render();toast('已生成备份，请保存文件')
}
function importBackup(data){
  const bad=()=>{throw Error('备份格式不正确，请选择本应用导出的备份')};
  if(data?.format!=='dual-v1'||!Array.isArray(data.attempts)||!Array.isArray(data.extra))bad();
  const merged=new Map(s.extra.map(q=>[q.id,q]));
  for(const q of data.extra.length?validate(data.extra,'extra'):[])if(!merged.has(q.id))merged.set(q.id,q);
  if(merged.size>5000)throw Error('合并后题目数量超过上限');
  const seen=new Set(s.attempts.map(a=>a.uid)),added=[];
  for(const a of data.attempts){
    if(!a||!allowedID(a.id)||!allowedID(a.uid)||!['dev','pm'].includes(a.role)||!Number.isSafeInteger(a.time)||a.time<0||a.time>8640000000000000||
      !Object.hasOwn(types,a.type)||typeof a.ok!=='boolean'||typeof a.unsure!=='boolean'||!isText(a.title,500)||
      typeof a.answer!=='string'||typeof a.key!=='string'||!isText(a.due,10)||!/^\d{4}-\d\d-\d\d$/.test(a.due)||
      (a.type==='interview'&&![0,1,2,3,4].includes(a.score)))bad();
    if(!seen.has(a.uid)){added.push(a);seen.add(a.uid)}
  }
  const parts={};let changes=0;
  for(const k of ['stars','notes','drafts']){
    if(!data[k]||typeof data[k]!=='object'||Array.isArray(data[k]))bad();
    const out=parts[k]={...s[k]};
    for(const [id,v] of Object.entries(data[k])){
      if(!allowedID(id)||!v||!Number.isFinite(v.time)||(k==='stars'?typeof v.on!=='boolean':typeof v.text!=='string'))bad();
      const old=out[id];
      if(!old){out[id]=v;changes++;continue}
      if(k==='stars'){if(v.time>old.time){out[id]=v;changes++}continue}
      if(!v.text||old.text.includes(v.text))continue;
      out[id]={time:Math.max(v.time,old.time),text:!old.text||v.text.includes(old.text)?v.text:old.text+'\n\n【其他设备】\n'+v.text};changes++
    }
  }
  parts.study=mergeStudy(data.study);
  confirmDialog('合并学习备份？',`新增 ${pathAdded(data.path8)} 天打卡、${added.length} 条作答、${merged.size-s.extra.length} 道题，合并 ${changes} 条收藏、笔记或草稿。同时合并课程笔记和自检。重复记录会跳过，冲突文本保留两份。`,()=>{
    restorePlan(data.path8);Object.assign(s,parts);s.attempts=s.attempts.concat(added);s.extra=[...merged.values()];save();reindex();render();toast('已合并备份')
  },'合并备份')
}
document.addEventListener('change',async e=>{
  const input=e.target;if(!input.dataset.file)return;
  const file=input.files[0];input.value='';if(!file)return;
  try{
    if(file.size>30*1024*1024)throw Error('文件超过 30 MB');
    if(input.dataset.file==='backup')return importBackup(JSON.parse(await file.text()));
    if(/\.(xlsx|csv)$/i.test(file.name))preview(await Sheet.read(file));
    else {const raw=JSON.parse(await file.text());preview(raw.questions||raw)}
  }catch(err){report(err)}
});
async function sourceAction(action){
  switch(action){
    case 'install':installInfo();break;
    case 'installNow':if(deferInstall){await deferInstall.prompt();deferInstall=null;modal.close()}break;
    case 'settings':settings();break;
    case 'updates':updates();break;
    case 'export':exportData();break;
    case 'feed':customFeed();break;
    case 'forget':s.feed='';save();customFeed();break;
    case 'fetchFeed':{
      let u;try{u=new URL($('#feedurl').value)}catch{}
      if(!u||u.protocol!=='https:'||u.username||u.password)throw Error('请输入有效的 HTTPS 直链');
      const b=$('#feedurl'),obj=await webJson(u.href);
      if(modal.open&&b===$('#feedurl'))preview(obj.questions||obj,'custom',u.href);
      break
    }
    case 'checkCore':await checkCore();break;
    case 'yao':case 'refreshY':await github(action==='refreshY');break;
    case 'loadY':await loadOnline();break;
    case 'json':download('一题两练-题库模板.json',{questions:['base-001','dev-016','pm-031'].map((id,i)=>({...questions[id],id:'sample-'+(i+1)}))});break;
    case 'csv':download('一题两练-题库模板.csv',Sheet.template());break
  }
}
