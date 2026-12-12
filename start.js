'use strict';
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferInstall=e});
function report(err){
  const msg=err.name==='SyntaxError'?'JSON 格式有误，请参照模板检查':err.name==='TypeError'||err.name==='TimeoutError'?'无法获取题目，请检查网络、题源地址或跨域设置。':err.message||'操作未完成';
  toast(msg)
}
function refreshStatus(){
  if($('#connection'))$('#connection').innerHTML=connection()
}
window.addEventListener('offline',refreshStatus);
window.addEventListener('online',refreshStatus);
window.addEventListener('pagehide',()=>{if(clockHandle){stopClock();if(page==='session')showPractice()}});
document.addEventListener('click',async e=>{
  const el=e.target.closest('button[data-a]');if(!el||el.disabled)return;
  const [a,v]=el.dataset.a.split(':');
  try{
    if(a==='close'){modal.close();return}
    if(a==='confirm'){modal.close();confirmAct?.();return}
    if(tabs.some(t=>t[0]===a)){navigate(a);return}
    if(practiceAction(a,v)===false)await sourceAction(a)
  }catch(err){report(err)}
});
modal.addEventListener('close',()=>{if(!modal.open&&modal.contains($('#notice')))document.body.append($('#notice'))});
async function init(){
  let prior;
  try{prior=await dbOpen()}catch{try{prior=JSON.parse(localStorage.getItem('dual-backup@'+new URL('./',location.href).pathname))}catch{writeWarning()}}
  if(prior)s=prior;
  if(!s.core.length){
    const pack=localFile&&window.embedded?window.embedded:await coreVersion();
    s.core=validate(pack.questions,'core');s.version=pack.version;save()
  }
  recoverText();reindex();planState();render();
  receivePathCode();window.addEventListener('hashchange',receivePathCode);
  if(localFile)return;
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(reg=>{
      const testCache=()=>{
        const channel=new MessageChannel();
        channel.port1.onmessage=e=>{
          channel.port1.close();
          if(e.data==='course-ready'){offlineReady=true;refreshStatus()}
          else if(e.data===true&&navigator.onLine&&!reg.installing&&!reg.waiting)reg.update().catch(()=>{})
        };
        reg.active?.postMessage('ready',[channel.port2])
      };
      navigator.serviceWorker.addEventListener('controllerchange',testCache);
      testCache()
    }).catch(()=>{offlineReady=false;refreshStatus()})
  }
  if(prior&&navigator.onLine)coreVersion().then(obj=>{
    if(obj.version>s.version){newCore=obj;if(page==='home'&&!modal.open)render()}
  }).catch(()=>{})
}
init().catch(e=>{
  main.innerHTML='<div class="loading"><h2>暂时不能载入题库</h2><p>首次使用需要联网，请刷新后重试。<br>本地使用请打开「一题两练.html」。</p></div>';
  console.error(e)
});
