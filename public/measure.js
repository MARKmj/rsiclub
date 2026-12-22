(()=>{
if(location.hostname!=='rsiclub.online')return
const pref='rsi-permission',key='rsi-session'
document.querySelector('#privacyReset')?.addEventListener('click',()=>{localStorage.removeItem(pref);sessionStorage.removeItem(key);location.reload()})
if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return
function start(){
 const params=new URLSearchParams(location.search)
 let ref=document.referrer?new URL(document.referrer).hostname:''
 const source=(params.get('utm_source')||ref).toLowerCase()
 const match=(re)=>re.test(source)
 const channel=match(/chatgpt|openai|perplexity|claude|gemini|deepseek|copilot/)?'AI':match(/google|bing|baidu|duckduckgo|yahoo|sogou/)?'SEO':match(/facebook|twitter|x\.com|reddit|linkedin|zhihu|wechat|xiaohongshu|youtube/)?'Social':params.has('utm_source')?'UTM':ref&&ref!==location.hostname?'Referral':'Direct'
 const code=params.get('utm_campaign')||''
 function send(action,detail='',seconds=0,depth=0){
 if(localStorage.getItem(pref)!=='yes')return
 let s=JSON.parse(sessionStorage.getItem(key)||'null')
 if(!s||Date.now()-s.last>1800000)s={sid:crypto.randomUUID(),channel,campaign:/^[a-z][a-z0-9_-]{0,39}$/.test(code)?code:''}
 s.last=Date.now();sessionStorage.setItem(key,JSON.stringify(s))
 const body=JSON.stringify({...s,id:crypto.randomUUID(),page:location.pathname,action,detail,seconds,depth})
 navigator.sendBeacon('/api/measure',body)
 }
 let since=performance.now(),elapsed=0,depth=0,done=false
 function scroll(){depth=Math.max(depth,Math.min(100,Math.round(100*(scrollY+innerHeight)/document.documentElement.scrollHeight)))}
 function leave(){if(done)return;done=true;scroll();send('leave','',Math.round((elapsed+performance.now()-since)/1000),depth)}
 send('view')
 addEventListener('scroll',scroll,{passive:true})
 addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else since=performance.now()})
 document.addEventListener('click',e=>{
 const t=e.target.closest('[data-event],a');if(!t)return
 let a=t.dataset.event
 if(!a&&t.href?.startsWith('https://github.com/MARKmj/rsiclub/discussions'))a='discussion_open'
 if(a)send(a,a==='paper_open'?String(t.dataset.paper):'')
 })
 for(const id of ['query','globalSearch'])document.getElementById(id)?.addEventListener('input',e=>{if(e.target.value.trim())send('search')},{once:true})
 let last=''
 function chapter(){let v=location.hash.slice(1);if(location.pathname==='/knowledge'&&v!==last&&document.querySelector('[data-nav="'+CSS.escape(v)+'"]')){last=v;send('chapter',v)}}
 addEventListener('hashchange',chapter);chapter()
}
if(localStorage.getItem(pref)==='yes')start()
else if(!localStorage.getItem(pref)){
 const box=document.createElement('div')
 box.style='position:fixed;bottom:14px;right:14px;z-index:99999;padding:16px;border-radius:14px;box-shadow:0 6px 28px #0014;background:white;color:#153934;width:min(355px,92vw);font:14px/1.6 system-ui'
 box.innerHTML='允许本站记录浏览与点击，用于改进研究内容？ <a href="/team#privacy">统计说明</a><br><button>暂不允许</button> <button>允许统计</button>'
 box.querySelectorAll('button').forEach((b,i)=>{b.style='background:#12665c;color:white;border:0;padding:7px 14px;border-radius:6px;margin-top:8px;cursor:pointer';b.onclick=()=>{localStorage.setItem(pref,i?'yes':'no');box.remove();if(i)start()}})
 document.body.append(box)
}
})()
