'use strict';
// Only this repository is a source. Neither the index nor Markdown may supply a URL.
const Yao = (() => {
  const repo = 'luyao618/Agent-Interview-CheatSheet';
  const origins = [
    'https://api.github.com/repos/' + repo + '/contents/',
    'https://raw.githubusercontent.com/' + repo + '/main/',
    'https://cdn.jsdelivr.net/gh/' + repo + '@main/'
  ];
  const topics = {
    llm: ['模型基础', ['用自己的话解释核心概念', '结合例子说明模型如何处理输入', '指出适用条件和局限', '说明如何验证模型的表现'], '如果换成更小的模型，哪些假设需要重新验证？'],
    agent: ['Agent 架构', ['说清要解决的任务和成功条件', '说明智能体如何选择和执行下一步', '考虑失败或需要人工介入的环节', '给出验证任务结果的方法'], '如果中途某个步骤失败了，怎样让用户知道进展并继续任务？'],
    rag: ['检索增强', ['明确回答需要哪些证据', '说明检索与生成的关系', '分析可能漏掉或误用的资料', '给出检查检索和回答质量的方法'], '如何判断一次错误回答是检索遗漏还是生成时用错证据？'],
    engineering: ['工程实践', ['明确业务量和使用约束', '结合一个实际例子解释实现思路', '分析性能、成本或稳定性的取舍', '说明用什么数据验证改进'], '如果请求量突然翻倍，你会先观察哪些指标？'],
    product: ['AI 产品', ['指出目标用户及其真实困难', '说清方案能带来的价值', '考虑出错时的用户体验和补救措施', '用可观测指标判断方案是否有效'], '如果只能做一次小规模试点，怎样判断这项功能值得继续投入？']
  };
  const roleMap = new Map([['engineer','dev'], ['pm','pm'], ['both','base']]);
  const difficulty = new Map([['easy',1], ['medium',2], ['hard',3]]);
  const unsafe = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]|<\s*\/?\s*(?:script|iframe|object|embed|svg|math|img|link|style|meta|form|base|video|audio|button|input)\b|<[^<>\n]{0,300}\bon[a-z]+\s*=|(?:javascript|vbscript)\s*:|data\s*:\s*(?:text\/html|image\/svg\+xml)/i;
  const validFile = (id, file) =>
    typeof id === 'string' && /^(agent|rag|engineering|llm|product)-\d{4,6}$/.test(id) &&
    typeof file === 'string' && file.length <= 180 && file.startsWith(id + '-') &&
    /^[a-z]+-\d{4,6}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(file);
  const validTitle = s => typeof s === 'string' && s.trim() && s.length < 500 && !/[\r\n]/.test(s) && !unsafe.test(s);
  const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s));

  async function readText(response, limit) {
    if (!response.ok || Number(response.headers.get('content-length')) > limit) throw Error('读取题库失败');
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8', {fatal:true});
    let size = 0, text = '';
    for (;;) {
      const {value, done} = await reader.read();
      if (done) return text + decoder.decode();
      size += value.byteLength;
      if (size > limit) {
        reader.cancel().catch(() => {});
        throw Error('题源文件过大');
      }
      text += decoder.decode(value, {stream:true});
    }
  }

  async function fetchSource(path, parse) {
    for (let i = 0; i < origins.length; i++) {
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), i ? 5500 : 15000);
      try {
        const response = await fetch(origins[i] + path, {
          signal:ctrl.signal, redirect:'error', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store',
          headers:i ? {} : {Accept:'application/vnd.github.raw+json'}
        });
        const text = await readText(response, path === 'index.json' ? 3000000 : 500000);
        return parse(text);
      } catch (err) {
        if (i === origins.length - 1) throw Error('暂时无法读取开源题库，可能是网络、访问限额或题源格式有变化。请稍后重试。');
      } finally {
        clearTimeout(timeout);
      }
    }
  }

  async function list() {
    return fetchSource('index.json', text => {
      const {questions} = JSON.parse(text);
      if (!Array.isArray(questions) || questions.length > 10000) throw Error('题库目录格式异常');
      const entries = new Map();
      for (const q of questions) {
        if (q?.language !== 'zh' || q.status !== 'published' || !Number.isInteger(q.answers_count) || q.answers_count < 1 ||
            !validFile(q.id,q.file) || !validTitle(q.title) || !validDate(q.updated) ||
            q.category !== q.id.split('-')[0] || !roleMap.has(q.role) || !difficulty.has(q.difficulty)) continue;
        entries.set(q.id, {
          id:'yao-' + q.id, role:roleMap.get(q.role), level:difficulty.get(q.difficulty), title:q.title.trim(),
          topic:topics[q.category][0], file:q.file, updated:q.updated
        });
      }
      if (!entries.size) throw Error('没有可用的中文题目');
      return Array.from(entries.values());
    });
  }

  // Render Markdown as inert text. Never resolve links, images, embedded markup or code blocks.
  function plain(lines) {
    return lines.join('\n')
      .replace(/^>\s*(?:🤖|AI 答案|答案来源).*$/gm,'')
      .replace(/^(?:#{1,6}\s+|>\s?)/gm,'')
      .replace(/!\[[^\]\n]*\]\([^)\n]*\)/g,'')
      .replace(/\[([^\]\n]+)\]\([^)\n]*\)/g,'$1')
      .replace(/<\/?[a-z][^<>\n]{0,200}>/gi,'')
      .replace(/(?:\*\*|\x60)/g,'')
      .replace(/^[-*+]\s+/gm,'• ')
      .replace(/\n{3,}/g,'\n\n').trim();
  }

  function parseQuestion(text, entry, category) {
    const source = text.replace(/\r\n?/g,'\n').trim();
    const header = source.match(/^---\n([\s\S]*?)\n---\n/);
    if (!header || unsafe.test(source) || header[1].match(/^id:\s*([a-z0-9-]+)\s*$/m)?.[1] !== entry.id.slice(4) ||
        !/^status:\s*published\s*$/m.test(header[1])) throw Error('题目内容不符合要求');
    const question = [], answer = [], further = [];
    let current = null, fence = '';
    for (const line of source.slice(header[0].length).split('\n')) {
      const marker = line.match(/^\s*(\x60{3,}|~{3,})/);
      if (marker && (!fence || marker[1] === fence)) {
        fence = fence ? '' : marker[1];
        continue;
      }
      if (!fence && /^##\s+/.test(line)) {
        const section = line.slice(2).trim();
        if (section.startsWith('问题')) current = question;
        else if (/^(?:参考)?答案/.test(section)) current = answer;
        else if (/追问|延伸/.test(section)) current = further;
        else current = null;
      } else if (current) current.push(line);
    }
    const body = plain(question);
    let explain = plain(answer);
    if (!body || !explain) throw Error('未找到题干或参考答案');
    let context = body.startsWith(entry.title) ? body.slice(entry.title.length).replace(/^[？?。 \n]+/,'') : body;
    if (context.length > 8000) context = context.slice(0,7950) + '\n（题干较长，完整内容请见原题）';
    if (explain.length > 19999) explain = explain.slice(0,19940) + '\n（参考答案较长，完整内容请见原题）';
    const [, checks, fallback] = topics[category];
    const follow = plain(further).split('\n').map(s => s.replace(/^(?:•|\d+[.、)])\s*/,'').replace(/^追问\s*\d*\s*[：:]\s*/,'').trim())
      .find(s => s.length > 4 && s.length < 400 && /[?？]$/.test(s)) || fallback;
    return {...entry, type:'interview', context, explain, checks:checks.slice(), follow};
  }

  async function load(entry) {
    const {id, role, level, title, topic, file, updated} = entry || {};
    if (typeof id !== 'string' || !id.startsWith('yao-') || !validFile(id.slice(4),file) ||
        !['dev','pm','base'].includes(role) || ![1,2,3].includes(level) || !validTitle(title) || !validDate(updated))
      throw Error('开源题目资料无效，请刷新目录');
    const category = id.slice(4).split('-')[0];
    if (topic !== topics[category][0]) throw Error('题目分类与目录不一致');
    const safe = {id, role, level, title, topic, file, updated};
    return fetchSource('questions/' + file, text => parseQuestion(text,safe,category));
  }
  return {list, load};
})();
