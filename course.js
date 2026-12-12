const pathTitle="AI 应用开发实战",courseText="先定目标岗位|用三份招聘要求选出能力缺口，画出差旅助手的一条完整操作流程。|知道用户是谁、哪一步需要模型、哪一步必须由程序决定。|p17 p22\n从一条差旅问题开始|把“下周去北京住两晚，每晚 700 元能报多少”画成四步。先问实际日期，再查适用条款，算上限，最后展示可核对的草稿。|如果直接让模型给金额，出错时你怎么知道是哪一步？|b3 d10 p2\n从招聘要求倒推|找 3 份你真想投的招聘说明，优先看 AI 应用开发、智能体前端和全栈。每条要求标成能证明、缺证据、没做过。写下最常重复的两项缺口。|哪段经历最能证明你会独立解决业务问题？|p1\n设定小而清楚的范围|写一页需求。用户是出差员工，难点是新旧规则容易用错。第一版只查标准和存草稿，先不接审批、付款或真实公司系统。|为什么员工需要助手？只放一张规则表是否就够了？|p36\n制作模拟资料|自编 2 个城市各 2 版制度。假设北京 7 月 1 日前每晚 500 元，之后 650 元，按入住当晚逐日计算。每条写上编号、生效区间、金额和原文。|怎样避免把演示用的模拟规则说成真实公司政策？|b5 b10\n写第一批验收样例|先写 6 个输入和期望结果，覆盖新旧规则、跨生效日、日期缺失、城市未知和超上限。跨界两晚旧版加新版，模拟上限共 1150 元。|怎样区分“答对金额”和“真的引用了适用条款”？|b4 p3\n跑通静态原型|用合适的界面框架做输入、依据卡片和草稿预览。先用本地模拟返回，留出加载、缺条件和查询失败三种状态。|怎么让看起来很肯定但没有证据的回答不误导用户？|b11 p12\n复盘并确定投递方向|录一次 60 秒演示。选一项已有项目经历，用“难点、我的判断、实现、结果”改写成简历要点。只用能核实的事实。|为什么选择 AI 应用开发？能迁移的能力是什么？|b16\n接入模型与服务端|本周以 JavaScript 或 TypeScript 配合 Node.js 为例，打通一次真正的请求。|页面能显示进度、停止生成，对无效字段有明确处理。|p7 p18\n把边界画清楚|画出浏览器、服务端、模型和规则表之间的数据流。定义城市、入住日、退房日、每晚报价四个字段，给缺失字段单独留值。|模型返回得很快，就表示这个请求成功了吗？|b1 b6\n写第一个服务端接口|用 Node.js 写一个接收问题、返回结构化字段的接口。先返回固定样例，再用一个测试请求确认页面能拿到数据。|如果用户没说日期，你的接口是留空还是自己补全？|b2 b7\n接一次真实模型|有可用模型就从服务端调用，让它只抽取字段。可以用已有本地模型。暂时没有就保留模拟适配器，在清单记下“待接真实模型”。凭据只放服务端。|如何证明演示中哪一段真的由模型完成？|b17\n校验模型输出|先检查 JSON 结构，再检查退房日晚于入住日、报价非负。手动喂一组格式合法但业务矛盾的数据，确认页面会要求修正。|为什么模型严格按格式返回，仍可能产生错误？|b12 d2\n实现流式响应|用流式接口逐步显示解释文本，提供中止按钮。金额和制度要等校验通过再展示。没有模型时，可模拟分段响应来测试交互。|用户连续提问两次，如何防止前一次的结果覆盖后一次？|d3\n处理网络与错误|模拟超时、非法输入和服务不可用，区分能重试的错误与需要补充信息的错误。保留用户已经输入的字段。|失败时用户最想知道哪两件事？|d22 p23\n交付第一版演示|录一条正常路径和一条中断后恢复的路径。标注真实与模拟部分，列出服务端、模型和界面各自负责的工作。|请用两分钟解释为什么选择这个技术方案。|p33\n让回答有据可查|做一个可核对来源的知识库问答流程，保留规则查询作为对照。|旧规、新规和跨日期三组样例能查到匹配原文。|p8 p13 p26\n先建简单基线|按城市和每个住宿日匹配本地规则，写纯函数算每晚上限与可报金额。对固定字段先验证确定性查询。|为什么这部分直接查表更合适？|b8 d16\n把原文切成可检索片段|增加几段例外条款。每个片段保留城市、版本、标题及时间范围，避免把表头和金额拆开。|为什么搜到了正确数字，却解释错了单位？|d9\n尝试两种检索方法|为自由文本问题做关键词检索。条件允许再加向量检索，选 3 个口语化问法对照。没有做过的部分只写进设计备选。|精确城市名和口语问题，分别适合怎么找？|d8 d7\n把证据交给模型|先用城市和日期过滤，再把少量命中的原文传给模型。让解释带条款编号，保留实际传入的内容供排查。|检索到的材料为何不一定被模型用上？|b13 d21\n实现可点击的引用|点击“依据”打开原始段落，高亮生效时间和金额。找不到匹配证据时追问或返回无法确认。|怎么证明引用真的支持这个结论？|d36\n复现一个坏答案|故意混入旧政策，记录查询、候选片段、最终上下文和回答。修正过滤逻辑后用同一道题再跑一次。|如何分别排查检索错误、输入截断和生成错误？|b18\n完成第一段项目讲解|保存修复前后的截图，用一页图解释数据如何从提问走到引用。对照第 2 天的招聘要求改一次简历。|新规生效后助手还报旧金额，你会如何定位？|d31\n从问答走到工具调用|让助手提议调用工具，用户可以改动并确认，完成第一次小范围投递。|可以完整演示查询、确认、保存和防重复。|p27\n定义两个工具|分别设计“查询住宿规则”和“保存草稿”的输入、输出和错误状态。只读查询可以直接执行，写入必须有用户确认。|普通函数、工具调用和 MCP 各承担什么职责？|d1 d17\n验证工具选择|给模型列出两个工具，分别输入查询、计划与明确保存三类请求。记录它选择哪个工具，保留本地校验。|如何知道改工具说明后，选错工具的次数减少了？|d14\n设计确认界面|把抽出的字段填进可编辑表单。保存前给一张摘要，列出日期、城市、总金额和超标部分，支持取消。|用户确认的是哪一版内容？用户修改后该怎么办？|p28 d27\n处理重复执行|一次保存操作对应一个请求编号。让服务端识别同一操作的重试，再模拟连点两次和请求超时。|为什么只禁用前端按钮还不够？|d12 d6\n添加停止条件|给自动调用设最大步数。连续拿不到必要条件就向用户提问，把“处理中、失败、已保存”对应到真实执行结果。|工具反复给出相同错误时，什么时候停止重试？|d20\n小范围试投|把 90 秒演示、项目说明和一份简历整理好。选 2～3 个匹配的 AI 应用岗位试投，记录岗位、差距、日期和反馈。不要写未实现功能。|项目中最有价值的一次取舍是什么？|d34\n做第一次技术模拟|口述工具调用从模型建议到本地校验、确认、写入、重试的全过程。用自己的代码解释每一步。|两套工具重名如何处理？写操作如何避免重复？|d32 d37\n处理状态与失败|设计状态管理方案，补齐多轮会话、恢复和服务端一致性。|修改日期能重新算，切换会话不串数据，超时可恢复。|p5 p15 p25\n区分三种状态|把用户偏好、当前对话和单次申请分别建模。创建两个不同城市的草稿来验证隔离。|哪些信息跨轮次保留，哪些信息切换任务就应清掉？|d4 d18\n支持多轮修改|让用户把“明天”改成“下个月”，只重新计算受影响的规则、金额和确认状态。|怎么确定用户修改的是哪份申请？|d5 d28\n处理慢请求|模拟两个请求先后发出却乱序到达。比较请求编号或取消请求两种方案，演示旧结果不会覆盖新表单。|哪些步骤能并行，哪些步骤必须等待上一个结果？|d11 d25\n恢复中断任务|在保存前后各模拟一次刷新或断线。再次进入时显示最后确认的状态，避免重新执行已成功操作。|用户看到超时时，如何区分未保存和结果未知？|d30\n保护并发修改|模拟两处同时修改同一草稿。给数据加版本号并拒绝过期写入，或者保留一份冲突说明。|怎样避免后返回的请求悄悄覆盖用户已做的更改？|d23\n练习读后端代码|把一段字段校验函数改写成 Python，并写一个失败测试。若目标岗位偏 Node.js，就给实际接口补一个自动化测试。|跨会话数据意外共享，排查顺序是什么？|d33\n按反馈调整方向|整理一次异常恢复的录屏，对照已投岗位反馈。若多份目标岗位要求 Python，把下一轮扩展任务换成用 FastAPI 重写一个接口。|服务升级时，旧会话如何继续工作？|d38\n用数据证明有效|完成一个 20 条的模拟评测集，对比纯规则、模型与工具结合的结果。|交付原始用例、失败记录、修改前后对比和样本局限。|p9 p19 p24\n补齐评测集|将首周的 6 条扩至 20 条，另含日期模糊、资料冲突、网络超时、重复点击。留 8 条先不看结果，用 12 条调试。|你会如何防止只针对已知题调优？|b14 d40\n明确成功定义|记录城市和日期是否正确、证据是否支持、金额是否正确、保存是否重复。按任务算成功率，单列严重错误。|为什么选对一段原文也可能没完成任务？|b9 d13\n测时间与成本|分别记录检索、模型、工具和渲染耗时。对比一次成功和一次重试的耗时。没有账单数据就记录调用次数。|平均单次调用成本下降，完成任务的总成本一定下降吗？|d15 d29 p4\n分析失败集中点|用 12 条调试用例跑一次基线，按缺字段、检索、生成、工具四类记录失败。先修影响最大的一类。|如何区分版本退化与问题难度变化？|d19 d24\n做一次独立检查|冻结版本后跑保留的 8 条。写成“实际通过数 / 8”，列出错在哪。改过后再测应注明是回归测试。|如何判断新版有改进，结论有哪些局限？|d26 d35\n整理可展示的日志|删掉真实姓名、个人对话和密钥。只保留模拟输入、耗时、条款编号、错误原因和修复版本。|哪类异常日志最容易意外保存用户输入？|b15 b20\n完成技术作品集|把架构图、启动方法、模型与模拟边界、评测表和一次失败复盘整理进项目说明。让别人按说明试着运行。|如果改成多城市并发查询，如何保证结果一致并处理部分失败？|d39\n补一轮产品验证|围绕同一个应用补齐用户任务、需求取舍、指标和上线判断。|写一页产品决策说明，把真实反馈与个人假设分开。|p10 p20 p30 p38\n观察真实任务|找 1～2 位有出差经历的人，请他回忆上次查报销标准的过程。若约不到人，先写访谈提纲，明确标为待验证。|如何区分“用户说想要”和“愿意在工作里使用”？|p1 p11\n写一页产品说明|用一个用户、一个困难、一个目标、三个验收条件，说明为什么首版止于存草稿。列出明确不做的两项功能。|业务方要全自动审批，你怎么回答？|p6 p32\n对比两种流程|用同一条模拟任务，比较纯表单与“对话预填加表单确认”。记录步骤数、误填和修正过程。|在什么条件下你会保留纯表单？|p36\n测试可用性|请体验者在不讲解的情况下修正一次跨日期的申请。记录哪里停顿、是否主动核对引用。没有体验者就标成自测。|哪些现象说明“有引用”仍然不够？|p16 b19\n计算真实价值|把完成一次草稿的用时、核对时间和可能返工分开。给出保守估算，单独注明假设，避免把节省工时写成实际收入。|如何说清效率收益和真实现金节省的区别？|p14 p34\n做一次上线评审|写出首批试用范围、监测指标、停止扩大条件和退回人工查询的方法。挑一个高风险错误说明处理方案。|整体满意度上升，但新规金额仍报错，能上线吗？|p31\n用一件事讲两种能力|把同一次修复讲两遍。开发版讲定位、实现和测试，产品版讲影响、取舍和验证。按兴趣和岗位反馈决定是否试投技术型产品岗。|如果不能继续增加模型预算，你会优先优化哪里？|p37\n完成面试与投递|用一个能演示的项目和一段真实项目经历，完成针对性投递。|准备 90 秒演示、两分钟技术讲解、一页项目说明和投递跟踪表。|p21 p29 p35 p39 p40\n写出可追问的简历|保留已有项目的真实职责，新增个人项目。每条写清场景、你的动作和有记录的结果，把原始样本数留在手边。|你为什么适合做 AI 应用开发？|d10 b16\n第一次模拟面试|限时讲解新规答错的原因和修复方式，画出从查询到证据的路径。选一个没说清的环节再答一次。|如何证明问题出在检索阶段？|d31 d36\n第二次模拟面试|不看代码讲出工具参数校验、用户确认和失败恢复。再打开实际实现，找出讲得不准确的地方。|如果保存成功却没有收到响应，下一步是什么？|d32 d34\n针对岗位修改材料|选择 3 个目标岗位，分别标出你能举证的 3 项能力，投递最匹配的一批。记录可能在面试被问到的缺口。|为什么这个项目不能只靠一段提示词实现？|d40 p3\n补最弱的一环|从复习本选最近一次答错或没把握的技术题，在项目中补一个对应测试。没有答错就找一个从未验证过的边界条件。|如何判断效果下降是模型问题还是数据变化？|d35\n模拟产品追问|向非技术朋友演示草稿工具。用两分钟说明解决什么问题、为什么做这些功能、该如何衡量。根据反馈删掉一句空话。|如果用户更愿意用表单，你会保留哪些 AI 能力？|p31 p36\n决定下一步|复盘哪些岗位愿意见你、哪类追问卡住、自己更享受哪种工作。选下一周唯一要补的短板，继续投递并导出学习备份。|现在能否脱稿演示一次成功、一次失败、一次修复及其结果？|d31 p31";
const studyDays=[],studyWeeks=[];
for(const [i,line] of courseText.split('\n').entries()){
  const [title,task,challenge,codes]=line.split('|');
  const ids=codes.split(' ').map(c=>({b:'base',d:'dev',p:'pm'}[c[0]]+'-'+c.slice(1).padStart(3,'0')));
  (i%8===0?studyWeeks:studyDays).push({title,task,challenge,ids})
}
const pathKey=localFile?'path8-pending-plan':'path8-pending-plan@'+new URL('./',location.href).pathname;
let pathRestored=false;
function savePlan(){
  const payload=JSON.stringify(s.path8);
  try{localStorage.setItem(pathKey,payload)}catch{}
  save(()=>{try{if(localStorage.getItem(pathKey)===payload)localStorage.removeItem(pathKey)}catch{}})
}
function planState(){
  if(!pathRestored){
    pathRestored=true;
    try{
      const copy=JSON.parse(localStorage.getItem(pathKey));
      if(copy&&Number.isInteger(copy.day)&&copy.day>=0&&copy.day<56&&Array.isArray(copy.done)&&copy.done.every(n=>Number.isInteger(n)&&n>=0&&n<56)){
        s.path8={day:copy.day,done:[...new Set(copy.done)]};savePlan()
      }
    }catch{}
  }
  if(!s.path8)s.path8={day:0,done:[]};
  return s.path8
}
function restorePlan(data){
  if(!Array.isArray(data?.done))return;
  const p=planState(),days=data.done.filter(x=>Number.isInteger(x)&&x>=0&&x<56);
  if(Number.isInteger(data.day)&&data.day>=0&&data.day<56&&(!p.done.length||days.some(n=>!p.done.includes(n))))p.day=data.day;
  p.done=[...new Set([...p.done,...days])];savePlan()
}
function chooseDay(n){
  planState().day=Math.min(55,Math.max(0,n));savePlan();navigate('path8')
}
function showPath(){
 const p=planState(),d=p.day,w=Math.floor(d/7),a=studyDays[d],wk=studyWeeks[w],checked=p.done.includes(d);
 const pending=current()&&!sessionDone(),active=pending&&current().name==='第 '+(d+1)+' 天 · 配套练习';
 const studied=a.ids.filter(x=>last[x]).length;
 const remaining=studyDays.findIndex((_,i)=>!p.done.includes(i));
 main.innerHTML=`<div class="wrap trail">
 <div class="trail-top"><div><div class="eyeline">个人学习计划　/　8 周</div>
 <h1>${pathTitle}</h1></div>
 <div class="trl-total"><strong>${p.done.length} / 56 天</strong><div class="track"><div style="width:${p.done.length/56*100}%"></div></div>${btn('pathsync','同步进度','RefreshCw','link syncbtn')}</div></div>
 <div class="trail-grid">
 <aside class="card trailmenu"><h2>八周安排</h2>
 <div class="wklinks">${studyWeeks.map((u,i)=>`<button data-a="pickweek:${i}" class="${i===w?'active':''}" aria-pressed="${i===w}"><span>第 ${i+1} 周</span><b>${u.title}</b><small>${p.done.filter(n=>Math.floor(n/7)===i).length}/7</small></button>`).join('')}</div>
 <select id="chooseweek" aria-label="选择周次">${studyWeeks.map((u,i)=>`<option value="${i}" ${i===w?'selected':''}>第 ${i+1} 周 · ${u.title}</option>`).join('')}</select>
 <div class="weekfoot">${remaining>=0?btn('skipto:'+remaining,'去第 '+(remaining+1)+' 天','CalendarDays','link','title="回到首个未完成日"'): '已完成'}</div></aside>
 <section class="trailwork">
 <div class="tr-hero"><small>第 ${w+1} 周　·　差旅助手项目</small><h2>${wk.title}</h2><p>${wk.task}</p><p class="tr-check">${ico('CheckCircle2',17)} <span>${wk.challenge}</span></p></div>
 <div class="card dailybox">
 <div class="daylinks">${studyDays.slice(w*7,w*7+7).map((x,i)=>{const n=w*7+i;return `<button data-a="skipto:${n}" aria-pressed="${n===d}" class="${n===d?'active':''} ${p.done.includes(n)?'finished':''}" aria-label="第 ${n+1} 天 ${x.title}${p.done.includes(n)?' 已完成':''}">${p.done.includes(n)?ico('Check',13):''}${n+1}</button>`}).join('')}</div>
 <div class="eyeline">第 ${d+1} 天　·　约 60 分钟${checked?'　✓ 已打卡':''}</div>
 <h2>${a.title}</h2>
 <div class="taskrow"><strong>15 分钟　练习与回顾</strong><p>${d===0?'先凭直觉答题，再看解析，把不熟悉的词写进笔记。':'先回想昨天最难的一点，再做配套题。遇到面试题，先脱稿讲两分钟。'}</p>
 <div class="taskqs">${a.ids.map(id=>{const q=questions[id];return `<div><span class="label ${colors[q.type]}">${q.role==='dev'?'开发':q.role==='pm'?'产品':'共通'}</span> <span>${esc(q.topic)} · ${types[q.type]}</span> <small>${last[id]?'已练':id.toUpperCase()}</small></div>`}).join('')}</div>
 ${btn('practicepath',active?'继续今天的题':(studied===a.ids.length?'重练':'开始')+'这 '+a.ids.length+' 道题','Play','primary')}</div>
 <div class="taskrow"><strong>35 分钟　动手做</strong><p>${a.task}</p></div>
 <div class="taskrow"><strong>10 分钟　讲给面试官听</strong><p>${a.challenge}</p></div>
 <div class="trail-actions">${btn('completepath',checked?'已完成 · 撤销标记':'标记今天已完成',checked?'CheckCheck':'SquareCheckBig',checked?'plain':'primary')}${d<55?btn('skipto:'+(d+1),'下一天','','outline'):btn('settings','导出学习备份','Download','outline')}</div>
 <details class="extraq"><summary>本周产品选练 · ${wk.ids.length} 题</summary><p>时间充裕再做，主线已包含 17 道产品题。</p>${btn('extendpath','练习本周选做题','BriefcaseBusiness','link')}</details>
 </div></section></div>
 <div class="pathHint">进度保存在当前浏览器。换设备可点「同步进度」合并打卡，或在设置中导出含答案和笔记的完整备份。练习金额均为虚构。${localFile?' <a href="'+pathEntry+'" target="_blank" rel="noreferrer">手机网页版</a>':''}</div></div>`;
 $('#chooseweek').onchange=e=>jumpWeek(+e.target.value)
}
function jumpWeek(w){
 const n=studyDays.findIndex((_,k)=>Math.floor(k/7)===w&&!planState().done.includes(k));
 chooseDay(n<0?w*7:n)
}
function pathStep(k,v){
 const p=planState(),d=p.day;
 if(k==='skipto')chooseDay(+v);
 if(k==='pickweek')jumpWeek(+v);
 if(k==='completepath'){
   p.done=p.done.includes(d)?p.done.filter(x=>x!==d):[...p.done,d];savePlan();showPath();
   toast(p.done.includes(d)?'已记录第 '+(d+1)+' 天':'已撤销完成标记')
 }
 if(k==='pathsync')syncPanel();
 if(k==='copycode')copyPathCode();
 if(k==='readcode')previewCode($('#incomingPath').value);
 if(k==='practicepath'||k==='extendpath'){
    const w=Math.floor(d/7),core=k==='practicepath',label=core?'第 '+(d+1)+' 天 · 配套练习':'第 '+(w+1)+' 周 · 产品选练';
    if(current()&&!sessionDone()&&current().name===label){
      returnPage='path8';returnOpt={};fromScroll=0;returnQuery='';navigate('session')
    }else runSet(label,(core?studyDays[d]:studyWeeks[w]).ids.map(id=>questions[id]))
 }
}

const pathEntry=localFile?'https://jensoncj.github.io/ai-interview-practice/plan.html':new URL('plan.html',location.href).href;
const pathDigits='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function pathChecksum(raw){
  let check=17;
  for(const x of raw)check=(check*33+pathDigits.indexOf(x))%97;
  return String(check).padStart(2,'0')
}
// Consecutive check-ins only need a day, count and checksum. Otherwise encode 56 bits.
function pathCode(p=planState()){
  let body=String(p.day+1).padStart(2,'0');
  if(p.done.every(x=>x<p.done.length))body+=String(p.done.length).padStart(2,'0');
  else{
    for(let i=0;i<56;i+=5){
      let mask=0;
      for(let k=0;k<5;k++)if(p.done.includes(i+k))mask|=1<<k;
      body+=pathDigits[mask]
    }
  }
  const code=body+pathChecksum(body);
  return code.length===6?code:code.match(/.{4}/g).join('-')
}
function readPathCode(value){
  const code=value.trim().split('#p=').pop().replace(/[\s-]/g,'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1');
  const invalid=()=>{throw Error('进度码有误，请核对另一台设备上的数字和字母。')};
  const day=Number(code.slice(0,2))-1,body=code.slice(0,-2);
  if(!/^[0-9]{2}/.test(code)||day<0||day>=56||!Array.from(body).every(c=>pathDigits.includes(c))||pathChecksum(body)!==code.slice(-2))invalid();
  const done=[];
  if(code.length===6&&/^\d+$/.test(code)&&Number(body.slice(2))<=56){
    for(let n=0;n<Number(body.slice(2));n++)done.push(n)
  }else if(code.length===16&&pathDigits.indexOf(body[13])<2){
    for(let n=0;n<56;n++)if(pathDigits.indexOf(body[2+Math.floor(n/5)])&(1<<(n%5)))done.push(n)
  }else invalid();
  return {day,done}
}
function pathAdded(data){
  const p=planState();
  return Array.isArray(data?.done)?new Set(data.done.filter(n=>Number.isInteger(n)&&n>=0&&n<56&&!p.done.includes(n))).size:0
}
function syncPanel(){
  const p=planState(),code=pathCode(p);
  const qr=phoneQR(pathEntry+'#p='+code);
  popup('同步进度','<div class="pathshare">'+
    '<p class="copy">两台设备各自保存。把本机进度码填到另一台设备的「同步进度」里，即可合并打卡。</p>'+
    '<div class="codebox"><span>本机进度码 · 已完成 '+p.done.length+' 天</span><div><output id="outgoingPath">'+code+'</output>'+btn('copycode','复制','Copy','link')+'</div></div>'+
    '<details class="scanpath"><summary>用手机扫描本机进度二维码</summary><img width="200" height="200" src="'+esc(qr)+'" alt="手机扫码打开学习路线并预览打卡进度"><p class="hint">请用常用浏览器打开。若平时从桌面图标进入，请直接在应用里输入进度码。</p></details>'+
    '<label for="incomingPath">接收另一台设备的进度</label><div class="pathentry"><input id="incomingPath" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="240" placeholder="输入或粘贴进度码">'+btn('readcode','预览合并','','primary')+'</div>'+
    '<p class="hint">只合并已完成的天数，保留本机打卡。撤销标记需在两端分别操作。进度码不含答案、笔记和草稿。</p>'+
    '<div class="allbackup">'+btn('settings','转移答题记录和笔记 · 完整备份','Download','link')+'</div></div>');
  $('#incomingPath').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#modal [data-a=readcode]').click()}}
}
async function copyPathCode(){
  const out=$('#outgoingPath');
  try{await navigator.clipboard.writeText(out.textContent);toast('已复制本机进度码')}
  catch{
    const range=document.createRange();range.selectNodeContents(out);
    const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    toast('请长按或按 Ctrl+C 复制进度码')
  }
}
function previewCode(value){
  const other=readPathCode(value),p=planState(),more=pathAdded(other);
  confirmDialog('合并打卡进度？','本机已完成 '+p.done.length+' 天，对方已完成 '+other.done.length+' 天。合并后共 '+(p.done.length+more)+' 天，新增 '+more+' 天。将打开对方正在看的第 '+(other.day+1)+' 天。',()=>{
    restorePlan(other);chooseDay(other.day);toast(more?'已新增 '+more+' 天打卡':'进度已合并，没有重复打卡')
  },'确认合并')
}
function receivePathCode(){
  if(!location.hash.startsWith('#p='))return;
  const code=location.hash.slice(3);
  try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
  navigate('path8');
  try{previewCode(code)}catch(err){toast(err.message)}
}

