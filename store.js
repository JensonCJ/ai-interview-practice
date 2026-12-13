'use strict';
const roles={dev:'AI Agent 开发工程师',pm:'AI 产品经理',base:'共通基础'};
const types={quiz:'知识题',case:'场景题',interview:'面试题'};
const levels=['','基础','进阶','挑战'];
const counts={quiz:5,case:2,interview:1};
const localFile=location.protocol==='file:';
const $=s=>document.querySelector(s);
const esc=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const idgen=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
const today=(offset=0,t=Date.now())=>{const d=new Date(t);d.setDate(d.getDate()+offset);return [d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')};
const pick=(array,n=array.length)=>{const a=array.slice();for(let i=a.length-1;i>0;i--){const r=Math.floor(Math.random()*(i+1));[a[i],a[r]]=[a[r],a[i]]}return a.slice(0,n)};
const isText=(x,max)=>typeof x==='string'&&x.trim()&&x.length<=max;
const allowedID=x=>typeof x==='string'&&/^[a-zA-Z0-9][\w.-]{0,99}$/.test(x)&&!(x in Object.prototype);
function validate(arr,origin='custom'){
  if(!Array.isArray(arr)||!arr.length||arr.length>5000)throw Error('题库应包含 1 至 5000 道题');
  const ids=new Set();
  return arr.map((q,i)=>{
    const bad=x=>{throw Error('第 '+(i+1)+' 题的'+x+'不符合模板')};
    if(!q||!allowedID(q.id))bad('编号');
    const id=origin==='custom'?'ext-'+q.id:q.id;
    if(ids.has(id)||!allowedID(id))bad('编号重复或过长，');
    if(origin==='extra'&&!/^(ext|yao)-/.test(id))bad('扩展编号');
    ids.add(id);
    if(!Object.hasOwn(roles,q.role)||!Object.hasOwn(types,q.type)||![1,2,3].includes(q.level))bad('岗位、题型或难度');
    if(!isText(q.topic,50)||!isText(q.title,500)||!isText(q.explain,20000)||(q.context&&!isText(q.context,8000)))bad('知识点、题干、背景或解析');
    const out={id,role:q.role,type:q.type,level:q.level,topic:q.topic,title:q.title,context:q.context||'',explain:q.explain};
    if(q.type==='interview'){
      if(!Array.isArray(q.checks)||q.checks.length!==4||!q.checks.every(x=>isText(x,500))||!isText(q.follow,1000))bad('四个自评要点或追问');
      Object.assign(out,{checks:q.checks,follow:q.follow})
    }else{
      if(!Array.isArray(q.options)||q.options.length<2||q.options.length>6||!q.options.every(x=>isText(x,1500))||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)bad('选项或正确答案');
      Object.assign(out,{options:q.options,answer:q.answer});
    }
    if(id.startsWith('yao-')&&/^[\w.-]{1,190}\.md$/.test(q.file))Object.assign(out,{file:q.file,updated:String(q.updated||'').slice(0,20)});
    return out
  });
}
let s={role:'dev',attempts:[],stars:{},notes:{},drafts:{},sessions:{},extra:[],backup:0,feed:'',version:0,core:[]};
let db,saveFailed=false,all=[],questions={},last={},deferInstall,offlineReady=false,newCore=null;
function reindex(){
  all=s.core.concat(s.extra);
  questions=Object.fromEntries(all.map(q=>[q.id,q]));
  last={};
  for(const a of s.attempts)if(!last[a.id]||last[a.id].time<=a.time)last[a.id]=a;
}
function dbOpen(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('double-practice-v1@'+new URL('./',location.href).pathname,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('data');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      db=req.result;
      const r=db.transaction('data').objectStore('data').get('profile');
      r.onerror=()=>reject(r.error); r.onsuccess=()=>resolve(r.result)
    }
  })
}
function writeWarning(){
  if(saveFailed)return;saveFailed=true;
  const alert=document.createElement('div');alert.className='warn';alert.textContent='浏览器存储不可用，请在关闭前从设置导出备份。';document.body.prepend(alert)
}
function save(afterCommit){
  try{
    if(!db){localStorage.setItem('dual-backup@'+new URL('./',location.href).pathname,JSON.stringify(s));afterCommit?.();return}
    const tx=db.transaction('data','readwrite');tx.onabort=writeWarning;
    if(afterCommit)tx.oncomplete=afterCommit;
    tx.objectStore('data').put(s,'profile')
  }catch{writeWarning()}
}
// Keep the last keystroke recoverable while the IndexedDB transaction is pending.
function writeText(field,id){
  const key='dual-pending@'+new URL('./',location.href).pathname+'-'+field;
  const data=JSON.stringify({id,...s[field][id]});
  try{localStorage.setItem(key,data)}catch{}
  save(()=>{try{if(localStorage.getItem(key)===data)localStorage.removeItem(key)}catch{}})
}
function recoverText(){
  if(!s.study)s.study={};
  for(const field of ['notes','drafts','study'])try{
    const item=JSON.parse(localStorage.getItem('dual-pending@'+new URL('./',location.href).pathname+'-'+field));
    if(!item||!allowedID(item.id)||typeof item.text!=='string'||!Number.isFinite(item.time))continue;
    if((s[field][item.id]?.time||0)<item.time){
      if(field==='study')s.study=mergeStudy({[item.id]:item});
      else s[field][item.id]={text:item.text,time:item.time};
      writeText(field,item.id)
    }else localStorage.removeItem('dual-pending@'+new URL('./',location.href).pathname+'-'+field)
  }catch{}
}
function memorize(id,value,field='notes'){
  s[field][id]={text:value,time:Date.now()};writeText(field,id)
}
const scope=()=>all.filter(q=>q.role===s.role||q.role==='base');
const current=()=>s.sessions[s.role];
const isStar=id=>!!s.stars[id]?.on;
const hasNote=id=>!!s.notes[id]?.text?.trim();
const wrong=q=>last[q.id]?.ok===false||!!last[q.id]?.unsure;
const due=q=>last[q.id]?.due<=today();
const progress=q=>!!last[q.id];
const accuracy=rows=>rows.length?Math.round(100*rows.filter(x=>x.ok).length/rows.length)+'%':'—';
function daily(){
  const pool=scope();
  return Object.keys(counts).flatMap(type=>pick(pool.filter(q=>q.type===type)).sort((x,y)=>{
    const rank=q=>due(q)?0:!progress(q)?1:2;
    return rank(x)-rank(y)||(last[x.id]?.time||0)-(last[y.id]?.time||0)
  }).slice(0,counts[type]));
}
function newSession(name,list,dailyMode=false){
  s.sessions[s.role]={name,ids:list.map(q=>q.id),i:0,results:[],day:today(),daily:dailyMode,chosen:-1,unsure:false,bits:[false,false,false,false],revealed:false,seconds:120};
  save()
}
function logAnswer(){
  const sess=current(),q=questions[sess.ids[sess.i]];
  if(sess.results.length>sess.i)return;
  const oral=q.type==='interview',score=oral?sess.bits.filter(Boolean).length:null;
  const ok=oral?score===4:q.answer===sess.chosen;
  const days=oral?(score===4?7:score>=2?3:1):(!ok||sess.unsure)?1:7;
  const a={uid:idgen(),id:q.id,role:q.role==='base'?s.role:q.role,time:Date.now(),type:q.type,ok,score,unsure:!!sess.unsure,choice:sess.chosen,due:today(days),title:q.title,answer:oral?s.drafts[q.id]?.text||'':q.options[sess.chosen],key:oral?'':q.options[q.answer],version:s.version};
  s.attempts.push(a);sess.results.push(a);last[q.id]=a;
  if(oral)s.drafts[q.id]={text:'',time:Date.now()};
  save()
}
function sessionDone(sess=current()){return sess&&sess.i>=sess.ids.length}
function recordDay(){return s.sessions[s.role]?.daily&&current().day===today()?current():null}
function download(filename,obj){
  const blob=new Blob([typeof obj==='string'?obj:JSON.stringify(obj,null,2)],{type:filename.endsWith('.csv')?'text/csv;charset=utf-8':'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
