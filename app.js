'use strict';
const lastStudyTab='study-tab@'+new URL('./',location.href).pathname;
function initialStudyTab(){
  if(location.pathname.endsWith('/plan.html')||location.hash.startsWith('#p='))return 'path8';
  try{return localStorage.getItem(lastStudyTab)==='path8'?'path8':'home'}catch{return 'home'}
}
const main=$('#main'),topbar=$('#top'),modal=$('#modal');
const ico=(name,size=20)=>`<svg aria-hidden="true" class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]||''}</svg>`;
const btn=(action,text,icon='',cls='',other='')=>`<button type="button" data-a="${esc(action)}" class="${cls}" ${other}>${icon?ico(icon,18):''}${text}</button>`;
const ib=(action,icon,title,cls='')=>btn(action,'',icon,'icon '+cls,`aria-label="${title}" title="${title}"`);
const box=(ic,c)=>`<span class="tile ${c}">${ico(ic,23)}</span>`;
const colors={quiz:'blue',case:'amber',interview:'purple'};
const icons={quiz:'BookOpen',case:'Workflow',interview:'Mic'};
const titles={quiz:'知识速练',case:'场景实战',interview:'模拟面试'};
const stars=[['due','到期复习','Clock3','green'],['wrong','错题本','BookMarked','red'],['star','我的收藏','Star','amber'],['note','我的笔记','NotebookPen','blue']];
const filters={due,wrong,star:q=>isStar(q.id),note:q=>hasNote(q.id),new:q=>!progress(q),done:progress};
const tabs=[['path8','学习路线','GraduationCap'],['home','练习台','LayoutGrid'],['bank','题库','BookOpen'],['oral','模拟面试','Mic'],['review','复习本','NotebookText']];
let page=initialStudyTab(),special='type',filter={},query='',toastId,confirmAct,more=false;
const panelNames={home:'今日练习',bank:'全部题库',oral:'模拟面试',review:'复习本'};
const statusText=()=>localFile?'本地版':offlineReady?'离线就绪':navigator.onLine?'在线':'离线中';
const niceDate=t=>new Date(t).toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'}).replace(/周|星期/,' · $&');
function toast(msg){const n=$('#notice');n.textContent=msg;n.classList.add('on');clearTimeout(toastId);toastId=setTimeout(()=>n.classList.remove('on'),3000)}
function popup(title,contents,back=''){
  const notice=$('#notice');if(notice)document.body.append(notice);
  modal.innerHTML=`<div class="modalTop">${back?ib(back,'ChevronLeft','上一级'):''}<h2 id="modalTitle">${title}</h2>${ib('close','X','关闭')}</div><div class="modalIn">${contents}</div>`;
  if(!modal.open)modal.showModal();
  if(notice)modal.append(notice);
  modal.scrollTop=0;
}
function confirmDialog(title,msg,act,button='确认',extra=''){
  confirmAct=act;popup(title,`<p class="copy">${esc(msg)}</p>${extra}<div class="actions">${btn('close','取消','','outline')}${btn('confirm',button,'','primary')}</div>`)
}
function header(){
  topbar.innerHTML=`<div class="wrap bar">
    <button data-a="home" class="brand"><img src="mark.svg" width="36" height="36" alt="">一题两练</button>
    <nav>${tabs.map(([a,t,i])=>btn(a,t,i,page===a?'selected':'',page===a?'aria-current="page"':'')).join('')}</nav>
    <div class="tools">${btn('install','<span>手机安装</span>','Smartphone','install','aria-label="手机安装"')}${ib('settings','Settings','设置与备份')}</div></div>`;
}
function rolePicker(){
  return `<div class="seg roles" role="group" aria-label="练习岗位">${['dev','pm'].map((r,i)=>btn('role:'+r,i?'AI 产品经理':'Agent 开发',i?'BriefcaseBusiness':'CodeXml',s.role===r?'selected':'','aria-pressed="'+(s.role===r)+'"')).join('')}</div>`
}
function navigate(to,opts={}){
  if(to!=='session')try{localStorage.setItem(lastStudyTab,to)}catch{}
  if(to==='path8'&&page==='session')afterDailyQuiz();
  stopClock();modal.close();page=to;query='';filter=opts;more=false;
  if(to==='review'&&!opts.tab)filter.tab='due';
  if(to==='oral')filter.type='interview';
  render();window.scrollTo(0,0)
}
function render(){
  header();
  if(page==='path8'){try{localStorage.setItem(lastStudyTab,page)}catch{}return showPath()}
  if(page==='session'){showPractice();return}
  main.innerHTML=`<div class="wrap"><div class="headline"><div><h1>${panelNames[page]}</h1>${page==='home'?`<span class="date">${ico('CalendarDays',16)}${niceDate(Date.now())}</span>`:''}</div>${rolePicker()}</div>
  ${newCore?`<div class="strip">新版内置题库已就绪 ${btn('updates','查看更新','RefreshCw','link')}</div>`:''}
  ${s.attempts.length&&Date.now()-(s.backup||s.attempts[0].time)>604800000?`<div class="strip">记得保存本机的学习记录 ${btn('export','导出备份','Download','link')}</div>`:''}
  <div id="content"></div></div>`;
  if(page==='home')home();else library()
}
function home(){
  const list=scope(),sess=current(),resume=sess&&!sessionDone(),complete=sess?.daily&&sessionDone()&&sess.day===today();
  const total=list.length,n=list.filter(progress).length,pct=Math.round(n/total*100),ongoing=resume&&!sess.daily;
  const headline=ongoing?esc(sess.name):roles[s.role];
  const sub=resume?`已完成 ${sess.results.length} / ${sess.ids.length} 题 · 进度已保存`:complete?'今天的 8 道题已完成':'<span class="fullSub">5 道知识题　·　2 道场景题　·　1 道面试题</span><span class="shortSub">知识 5 题 · 场景 2 题 · 面试 1 题</span>';
  $('#content').innerHTML=`<div class="dashboard">
    <section class="hero">
      <div class="heroText">
        <div class="overline">${ico(ongoing?'History':complete?'CircleCheck':'CalendarCheck',17)}${ongoing?'继续上次练习':complete?'今日已完成':'每日一组'}<span></span>${resume?'第 '+(sess.i+1)+' 题':'约 15 分钟'}</div>
        <h2>${headline}</h2><p>${sub}</p>
        ${btn(resume?'resume':'daily',resume?'继续练习':complete?'再练一组':'开始练习','Play','start')}
      </div><img class="art" src="art.svg" alt="">
    </section>
    <section class="card progressbox"><div class="sect"><h2>岗位进度</h2><span class="muted">共 ${total} 题</span></div>
      <div class="progressbody"><div class="ring" style="--p:${pct}%"><div><b>${pct}<small>%</small></b><span>完成度</span></div></div>
      <div class="legend">${Object.keys(types).map(t=>{const a=list.filter(q=>q.type===t);return `<button data-a="browse:${t}"><i class="dot ${colors[t]}"></i>${types[t]}<span><b>${a.filter(progress).length}</b> / ${a.length}</span></button>`}).join('')}</div></div>
    </section>
    <section class="card practices"><div class="sect"><h2>专项练习</h2><div class="seg">${btn('special:type','按题型','',special==='type'?'selected':'')}${btn('special:topic','按知识点','',special==='topic'?'selected':'')}</div></div>
      <div id="choices"></div></section>
    <section class="card reviewbox"><div class="sect"><h2>我的复习</h2>${btn('history','练习记录','History','link')}</div>
      ${stars.map(([key,title,i,c])=>`<button data-a="rev:${key}" class="sideRow">${box(i,c)}<span>${title}</span><b>${list.filter(filters[key]).length}</b>${ico('ChevronRight',17)}</button>`).join('')}
    </section>
    </div><footer><div id="connection">${connection()}</div>${btn('pair','双岗对练','Layers','footBtn')}${btn('updates','题库管理','Database','footBtn')}${btn('settings','备份与恢复','HardDriveDownload','footBtn')}</footer>`;
  specials()
}
const connection=()=>`${ico(offlineReady||localFile?'CloudCheck':'Database',17)}${statusText()}<span>·</span>题库共 ${all.length} 题`;
function specials(){
  const desc={quiz:'速答单选题，巩固核心概念',case:s.role==='dev'?'分析代码和日志，定位问题':'分析业务数据，判断产品取舍',interview:'限时口述，按要点复盘回答'};
  const list=scope();
  $('#choices').innerHTML=special==='type'?Object.entries(titles).map(([t,name])=>`<div class="modeRow">
    ${box(icons[t],colors[t])}<button class="modeText" data-a="browse:${t}"><strong>${name}<small>${list.filter(q=>q.type===t).length} 题</small></strong><span>${desc[t]}</span></button>
    ${btn('train:'+t,t==='interview'?'去面试':'去练习','','outline small')}</div>`).join(''):
    `<div class="topics">${[...new Set(list.map(q=>q.topic))].map((topic,i)=>{
      const qs=list.filter(q=>q.topic===topic);return `<button data-a="topic:${i}">${esc(topic)}<span>${qs.filter(progress).length}/${qs.length}</span></button>`
    }).join('')}</div>`;
}
function select(k,values,defaultLabel){
  return `<select aria-label="${defaultLabel}" data-filter="${k}"><option value="">${defaultLabel}</option>${Object.entries(values).map(([v,t])=>`<option value="${esc(v)}" ${filter[k]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`
}
function library(){
  const topics=[...new Set(scope().map(q=>q.topic))];
  const subs=stars.concat([['done','已练过','History','green']]);
  const review=page==='review',oral=page==='oral';
  $('#content').innerHTML=`${review?`<div class="subnav">${subs.map(([k,n,i])=>btn('rev:'+k,n+' '+scope().filter(filters[k]).length,i,filter.tab===k?'selected':'' )).join('')}</div>`:''}
    ${oral?`<div class="strip">${ico('Mic')} 每题 2 分钟，口述或打字后对照四个要点自评。不会录音。</div>`:''}
    <section class="card lib">
      <div class="filters"><label class="search">${ico('Search',18)}<input id="search" placeholder="搜索题目或知识点" aria-label="搜索题目或知识点" type="search"></label>
      ${oral?'':select('type',types,'全部题型')}${select('topic',Object.fromEntries(topics.map(v=>[v,v])),'全部知识点')}${select('level',{1:'基础',2:'进阶',3:'挑战'},'全部难度')}
      ${review?'':select('state',{new:'未练习',done:'已练过',wrong:'需加强',star:'已收藏'},'练习状态')}
      ${!review?select('source',{base:'共通题',job:'岗位专项',core:'内置原创',yao:'开源面试题',ext:'自定义'},'题目来源'):''}
      </div><div id="results"></div>
    </section>`;
  $('#search').oninput=e=>{query=e.target.value.trim().toLowerCase();showList()};
  document.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{filter[el.dataset.filter]=el.value;showList()});
  showList()
}
const matches=()=>scope().filter(q=>
  (!filter.type||filter.type===q.type)&&(!filter.level||Number(filter.level)===q.level)&&(!filter.topic||filter.topic===q.topic)&&
  (!filter.state||filters[filter.state](q))&&(!filter.tab||filters[filter.tab](q))&&
  (!filter.source||({base:q.role==='base',job:q.role===s.role,core:!q.id.match(/^(ext|yao)-/),ext:q.id.startsWith('ext-'),yao:q.id.startsWith('yao-')})[filter.source])&&
  (!query||[q.topic,q.title,q.context,s.notes[q.id]?.text].join(' ').toLowerCase().includes(query)));
function starBtn(id){return ib('star:'+id,'Star',isStar(id)?'取消收藏':'收藏',isStar(id)?'fav':'')}
function showList(){
  let rows=matches();
  if(page==='review')rows.sort((a,b)=>(last[b.id]?.time||0)-(last[a.id]?.time||0));
  const empty={note:'还没有笔记。练习时可随时记录想法。',due:'暂时没有到期的题。答错的题明天会再出现。',wrong:'还没有错题。答错、没把握或面试要点没答全的题会出现在这里。',star:'点击题目旁的星标，就能在这里找到它。',done:'练习后可以在这里回看。'};
  $('#results').innerHTML=`<div class="sect resultBar"><span class="muted">共 ${rows.length} 题</span><div>${page==='bank'?btn('updates','题库管理','Database','link'):page==='review'?btn('history','练习记录','History','link'):''}${rows.length?btn('random',page==='oral'?'随机面试 3 题'.replace(3,Math.min(3,rows.length)):'随机练习','Shuffle','primary small'):''}</div></div>
  ${rows.length?rows.map(q=>{
    const a=last[q.id],status=a?(q.type==='interview'?'自评 '+a.score+'/4':a.ok?a.unsure?'没把握':'已答对':'待复习'):'未练习';
    return `<div class="qrow"><button class="qtext" data-a="single:${q.id}"><span class="meta"><span class="label ${colors[q.type]}">${types[q.type]}</span>${esc(q.topic)} · ${levels[q.level]}${q.role==='base'?' · 共通':''}${q.id.startsWith('yao-')?' · 开源':q.id.startsWith('ext-')?' · 导入':''}</span><strong>${esc(q.title)}</strong>${filter.tab==='note'?`<span class="excerpt">${esc(s.notes[q.id].text)}</span>`:''}</button>
    <span class="stat ${a?(a.ok&&!a.unsure?'good':'bad'):''}">${status}</span>${starBtn(q.id)}</div>`
  }).join(''):`<div class="empty">${ico('BookOpenCheck',36)}<p>${!query&&!filter.type&&!filter.level&&!filter.topic&&empty[filter.tab]||'没有符合条件的题目'}</p>${btn(page==='review'?'bank':page,page==='review'?'去题库看看':'清除筛选','','outline')}</div>`}`
}

let clockHandle=0,deadline=0,returnPage='home',returnOpt={},fromScroll=0,returnQuery='';
const timeDisplay=v=>Math.floor(v/60)+':'+String(v%60).padStart(2,'0');
function stopClock(){
  if(clockHandle){
    clearInterval(clockHandle);clockHandle=0;
    const se=current();if(se)se.seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));save()
  }
}
function clockToggle(){
  const se=current();
  if(clockHandle){stopClock();showPractice();return}
  if(!se.seconds)se.seconds=120;
  deadline=Date.now()+se.seconds*1000;
  clockHandle=setInterval(()=>{
    const rem=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    if(rem!==se.seconds){se.seconds=rem;if($('#time'))$('#time').textContent=timeDisplay(rem);save()}
    if(!rem){stopClock();showPractice();toast('两分钟到了，可以继续补充或开始自评')}
  },250);showPractice()
}
function runSet(label,rows,isDaily=false){
  if(!rows.length)return;
  const launch=()=>{
    returnPage=page;returnOpt={...filter};returnQuery=query;fromScroll=scrollY;
    newSession(label,rows,isDaily);navigate('session')
  };
  if(current()&&!sessionDone())confirmDialog('开始新的练习？','之前的「'+current().name+'」尚未完成。开始新练习后将替换这组进度，已提交的成绩、草稿和笔记都会保留。',launch,'开始新练习');
  else launch()
}
function leavePractice(){
  navigate(returnPage,returnOpt);if($('#search')){$('#search').value=returnQuery;query=returnQuery;showList()}window.scrollTo(0,fromScroll)
}
function showPractice(){
  const se=current();if(!se)return navigate('home');
  if(sessionDone())return finishView();
  const q=questions[se.ids[se.i]],oral=q.type==='interview',done=se.results.length>se.i;
  const source=q.id.startsWith('yao-')?`开源题 · Yao（MIT） · <a href="https://github.com/luyao618/Agent-Interview-CheatSheet/blob/main/questions/${encodeURIComponent(q.file||'')}" rel="noreferrer" target="_blank">原文</a> · <a href="yao-license.txt" target="_blank">许可</a>`:q.id.startsWith('ext-')?'自定义题库':'原创题 · '+q.id.toUpperCase();
  const qa=oral?`<div class="timerbar">${btn('timer','<span id="time">'+timeDisplay(se.seconds)+'</span> '+(clockHandle?'暂停':se.seconds===120?'开始计时':se.seconds?'继续':'重新计时'),clockHandle?'Pause':'Timer','outline small',se.revealed?'disabled':'')}<span class="muted">口述或打字，不录音</span></div>
  <textarea id="draft" maxlength="10000" rows="6" placeholder="写下你的思路，或直接口述…" aria-label="面试回答" ${se.revealed?'readonly':''}>${esc(s.drafts[q.id]?.text)}</textarea>
  ${se.revealed?'':btn('reveal','回答完毕，开始自评','ListChecks','primary wide')}`:
  `<div class="options">${q.options.map((op,i)=>`<button class="option ${done&&q.answer===i?'right':se.chosen===i?done?'incorrect':'picked':''}" data-a="choice:${i}" aria-pressed="${se.chosen===i}" ${done?'disabled':''}><span>${String.fromCharCode(65+i)}</span><div>${esc(op)}</div>${done&&i===q.answer?ico('CircleCheck'):done&&i===se.chosen?ico('CircleX'):''}</button>`).join('')}</div>
   ${done?'':`<div class="bottom"><label><input type="checkbox" id="unsure" ${se.unsure?'checked':''}> 没把握，加入复习</label>${btn('submit','提交答案','','primary',se.chosen<0?'disabled':'')}</div>`}`;
  const result=oral?`<div class="scorebox"><h3>勾选回答中提到的要点</h3>${q.checks.map((v,i)=>`<label><input data-bit="${i}" type="checkbox" ${se.bits[i]?'checked':''}>${esc(v)}</label>`).join('')}<span id="score"></span></div>
      <h3>参考答法</h3><p class="prose">${esc(q.explain)}</p><div class="quote"><b>面试官追问</b><p>${esc(q.follow)}</p></div>`:
    `<h3 class="${se.chosen===q.answer?'good':'bad'}">${se.chosen===q.answer?'回答正确':'答错了，正确答案是 '+String.fromCharCode(q.answer+65)}</h3><p class="prose">${esc(q.explain)}</p><span class="muted">${se.unsure||!se.results[se.i]?.ok?'已加入错题本，明天再练':'7 天后复习'}</span>`;
  main.innerHTML=`<div class="wrap focus">
    <div class="sessionTop">${btn('leave','返回','ChevronLeft','plain')}<b>${esc(se.name)}</b><span>${se.i+1} / ${se.ids.length}</span></div>
    <div class="track"><div style="width:${100*(se.i+1)/se.ids.length}%"></div></div>
    <div class="workarea"><section class="card prompt"><div class="sect"><span class="meta"><span class="label ${colors[q.type]}">${types[q.type]}</span>${esc(q.topic)} · ${levels[q.level]}</span>${starBtn(q.id)}</div>
     ${q.context?`<div class="case prose">${esc(q.context)}</div>`:''}
     <h2>${esc(q.title)}</h2><span class="muted source">${roles[q.role]} · ${source}</span>
     <details class="notes" ${hasNote(q.id)?'open':''}><summary>${ico('NotebookPen',17)} 我的笔记</summary><textarea rows="4" id="note" maxlength="5000" placeholder="记下难点和易忘的细节，自动保存">${esc(s.notes[q.id]?.text)}</textarea></details>
    </section>
    <section class="card responses">${qa}
      ${se.revealed?`<div class="answer" id="explain">${result}${btn('next',(oral?'保存自评，':'')+(se.i===se.ids.length-1?'查看结果':'下一题'),'','primary wide')}</div>`:''}
    </section></div></div>`;
  $('#note').oninput=e=>memorize(q.id,e.target.value);
  if($('#draft'))$('#draft').oninput=e=>memorize(q.id,e.target.value,'drafts');
  if($('#unsure'))$('#unsure').onchange=e=>{se.unsure=e.target.checked;save()};
  if($('#score')){
    const score=()=>{const n=se.bits.filter(Boolean).length;$('#score').textContent='已覆盖 '+n+' / 4 项 · '+(n===4?'7 天后':n>=2?'3 天后':'明天')+'复习'};
    document.querySelectorAll('[data-bit]').forEach(el=>el.onchange=()=>{se.bits[Number(el.dataset.bit)]=el.checked;save();score()});score()
  }
}
function finishView(){
  const se=current(),a=se.results,tests=a.filter(r=>r.type!=='interview'),oral=a.filter(r=>r.type==='interview');
  const retry=a.filter(r=>!r.ok||r.unsure);
  main.innerHTML=`<div class="wrap focus"><section class="card summary"><div class="success">${ico('CheckCheck',30)}</div><h1>本组练习完成</h1>
    <p class="muted">${esc(se.name)} · 已完成 ${a.length} 道题</p>
    <div class="metrics">${tests.length?`<div><b>${accuracy(tests)}</b>选择题正确率</div>`:''}
     ${oral.length?`<div><b>${oral.reduce((n,x)=>n+x.score,0)} / ${4*oral.length}</b>面试自评要点</div>`:''}
     <div><b>${retry.length}</b>需加强</div></div>
    <div class="actions">${returnPage==='path8'||/^第 \d+ [·] (配套练习|产品选练)$/.test(se.name)?btn('path8','返回学习路线','','outline'):btn('home','返回练习台','','outline')}${retry.length?btn('retry','再练薄弱题','RotateCcw','primary'):btn('bank','继续选题','BookOpen','primary')}</div>
    <div class="summaryList">${a.map(historyRow).join('')}</div></section></div>`
}
function historyRow(a){
  return `<div class="historyRow"><time>${today(0,a.time)} · ${esc(types[a.type])}</time><b class="${a.ok&&!a.unsure?'good':'bad'}">${a.type==='interview'?'自评 '+a.score+'/4':a.ok?a.unsure?'没把握':'正确':'错误'}</b>
  <details><summary>${esc(a.title)}</summary><p class="prose">${esc(a.answer||'口述作答')}${a.key?'<br>正确答案为 '+esc(a.key):''}</p>
  ${questions[a.id]?btn('single:'+a.id,'重新练习','RotateCcw','link'):''}</details></div>`
}
function historyPage(){
  const ids=new Set(scope().map(q=>q.id)),arr=s.attempts.filter(a=>ids.has(a.id)).sort((a,b)=>b.time-a.time);
  const stats=[...new Set(scope().map(q=>q.topic))].map(t=>{const rows=arr.filter(r=>questions[r.id].topic===t&&r.type!=='interview');return [t,rows]}).filter(x=>x[1].length).sort((a,b)=>parseInt(accuracy(a[1]))-parseInt(accuracy(b[1])));
  popup('练习记录',`<div class="copy">${roles[s.role]}（含共通题）· 已答 ${arr.length} 次</div>
    ${stats.length?`<h3>各知识点选择题正确率</h3>${stats.map(([t,rows])=>`<div class="statrow">${esc(t)}<b>${accuracy(rows)} · ${rows.length} 次</b></div>`).join('')}`:''}
    <h3>最近作答</h3>${arr.slice(0,100).map(historyRow).join('')||'<p class="muted">完成练习后可查看作答和薄弱知识点。</p>'}`)
}
function practiceAction(a,v){
  const se=current(),list=scope();
  switch(a){
    case 'pathsync':case 'readcode':case 'copycode':case 'practicepath':case 'extendpath':case 'pickweek':case 'skipto':case 'completepath':pathStep(a,v);return;
    case 'special':special=v;home();return;
    case 'role':if(v!==s.role){s.role=v;save();navigate(page)}return;
    case 'pair':confirmDialog('双岗对练 · 差旅助手','同一条报销规则答错了，开发工程师怎么排查，产品经理怎么决定是否上线？分别练两个岗位的场景题和面试题，共 4 道。',()=>{
      const r=s.role,o=r==='dev'?'pm':'dev';
      runSet('双岗对练',[r+'-016',o+'-016',r+'-031',o+'-031'].map(id=>questions[id]))
    },'开始对练');return;
    case 'daily':runSet('每日一组',daily(),true);return;
    case 'resume':returnPage='home';returnOpt={};returnQuery='';fromScroll=0;navigate('session');return;
    case 'train':runSet(titles[v],pick(list.filter(q=>q.type===v),v==='interview'?3:5));return;
    case 'topic':navigate('bank',{topic:[...new Set(list.map(q=>q.topic))][+v]});return;
    case 'rev':navigate('review',{tab:v});return;
    case 'browse':navigate(v==='interview'?'oral':'bank',{type:v});return;
    case 'history':historyPage();return;
    case 'single':modal.close();runSet(types[questions[v].type]+'练习',[questions[v]]);return;
    case 'retry':returnPage='home';returnQuery='';returnOpt={};fromScroll=0;newSession('薄弱题重练',se.results.filter(r=>!r.ok||r.unsure).map(a=>questions[a.id]));navigate('session');return;
    case 'random':runSet(page==='oral'?'模拟面试':'随机练习',pick(matches(),page==='oral'?3:8));return;
    case 'leave':leavePractice();return;
    case 'star':s.stars[v]={on:!isStar(v),time:Date.now()};save();if(page==='session')showPractice();else showList();toast(isStar(v)?'已收藏':'已取消收藏');return;
    case 'choice':if(se.revealed)return;se.chosen=+v;save();showPractice();return;
    case 'timer':clockToggle();return;
    case 'submit':if(se.chosen<0)return;logAnswer();
    case 'reveal':stopClock();se.revealed=true;save();showPractice();$('#explain').scrollIntoView({block:'nearest'});return;
    case 'next':
      if(!se.revealed)return;
      if(se.results.length===se.i)logAnswer();
      Object.assign(se,{i:se.i+1,chosen:-1,unsure:false,bits:[false,false,false,false],revealed:false,seconds:120});
      save();showPractice();window.scrollTo(0,0);return;
    default:return false
  }
}
