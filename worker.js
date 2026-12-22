const pages={'/':'首页','/knowledge':'知识域','/research':'研究方向','/library':'文献库','/posts':'研究手记','/community':'社区','/team':'团队','/stop':'STOP 共读','/transfer':'迁移实验','/rsi':'RSI 入门'}
const events={open_knowledge:'进入知识域',open_library:'打开文献库',paper_open:'查阅论文',export_csv:'导出 CSV',export_ris:'导出 RIS',join_community:'访问社区',discussion_open:'前往讨论区',open_github:'访问仓库'}
Object.assign(events,{search:'首次搜索',chapter:'知识章节'})
const origin='https://rsiclub.online'
const headers={'Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"}
const html=(body,status=200)=>new Response(body,{status,headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
const date=t=>new Date(t).toISOString().slice(0,10)
const day=86400000
async function collect(req,db){
 if(req.method!=='POST'||req.headers.get('Origin')!==origin||Number(req.headers.get('content-length')||9999)>1024)return new Response(null,{status:403})
 const x=await req.json().catch(()=>null)
 const uuid=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v)
 if(!x||!uuid(x.sid)||!uuid(x.id)||!Object.hasOwn(pages,x.page)||typeof x.page!=='string'||typeof x.action!=='string'||!(Object.hasOwn(events,x.action)||['view','leave'].includes(x.action))||!['SEO','AI','Social','Referral','Direct','UTM'].includes(x.channel))return new Response(null,{status:400})
 const safe=(v,re)=>typeof v==='string'&&re.test(v)?v:''
 const detail=x.action==='paper_open'?safe(x.detail,/^(100|[1-9]\d?)$/):x.action==='chapter'?safe(x.detail,/^[a-z][a-z0-9-]{1,48}$/):''
 const limit=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0
 await db.prepare('INSERT OR IGNORE INTO hits VALUES(?,?,?,?,?,?,?,?,?,?)').bind(x.id,Date.now(),x.sid,x.page,x.action,x.channel,safe(x.campaign,/^[a-z][a-z0-9_-]{0,39}$/),detail,limit(x.seconds,3600),limit(x.depth,100)).run()
 return new Response(null,{status:204})
}
function count(list,key){
 const m=new Map()
 for(const x of list){const k=key(x);if(k)m.set(k,(m.get(k)||0)+1)}
 return [...m].sort((a,b)=>b[1]-a[1])
}
export function report(rows){
 const views=rows.filter(x=>x.action==='view'),leaves=rows.filter(x=>x.action==='leave')
 const sessions=new Map()
 for(const x of rows){
 if(!sessions.has(x.sid))sessions.set(x.sid,{path:[],step:0})
 const s=sessions.get(x.sid)
 if(x.action==='view'){
 s.path.push(pages[x.page])
 if(x.page==='/library')s.step=Math.max(s.step,1)
 }
 if(x.page==='/library'&&s.step===1&&x.action==='paper_open')s.step=2
 if(s.step===2&&['export_csv','export_ris'].includes(x.action))s.step=3
 }
 const active=[...sessions.values()].filter(s=>s.path.length)
 const funnel=[active.length,...[1,2,3].map(i=>active.filter(s=>s.step>=i).length)]
 return {pv:views.length,funnel,paths:count(active,s=>s.path.slice(0,4).join(' → ')),entry:count(active,s=>s.path[0]),daily:count(views,x=>date(x.ts)).sort((a,b)=>b[0].localeCompare(a[0])),pages:count(views,x=>pages[x.page]),channels:count(views,x=>x.channel),campaigns:count(views,x=>x.campaign),details:count(rows,x=>x.detail&&(x.action==='paper_open'?'论文 #':'章节 ')+x.detail),events:count(rows,x=>events[x.action]),samples:leaves.length,seconds:leaves.length?Math.round(leaves.reduce((n,x)=>n+x.seconds,0)/leaves.length):null,deep:leaves.length?Math.round(100*leaves.filter(x=>x.depth>=90).length/leaves.length):null}
}
function rank(title,pairs){
 const peak=Math.max(1,...pairs.map(x=>x[1]))
 return '<section><h2>'+title+'</h2>'+(pairs.slice(0,10).map(([k,n])=>'<div class="bar"><span>'+k+'</span><b>'+n+'</b></div><i style="width:'+100*n/peak+'%"></i>').join('')||'<p>所选范围暂无记录</p>')+'</section>'
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
async function dashboard(req,env,u,admin){
 const n=[1,7,30,90].includes(+u.searchParams.get('days'))?+u.searchParams.get('days'):30
 const channel=['SEO','AI','Direct','Social','Referral','UTM'].find(c=>c===u.searchParams.get('channel'))||''
 const start=Date.parse(date(Date.now()))-(n-1)*day
 const {results}=await env.DB.prepare("SELECT * FROM hits WHERE ts>=? AND (?='' OR channel=?) ORDER BY ts DESC,rowid DESC LIMIT 20001").bind(start,channel,channel).all()
 const r=report(results.slice(0,20000).reverse())
 const q='?days='+n+'&channel='+channel
 if(admin&&u.pathname==='/stats/admin/export')return new Response(JSON.stringify(r,null,2),{headers:{...headers,'Content-Disposition':'attachment; filename=rsiclub.json','Content-Type':'application/json'}})
 let advice=r.funnel[0]<30?'当前不足 30 个会话。先核查来源和埋点覆盖，暂不判断内容优劣。':'建议对照测试文献库入口文案，比较两组进入文献库后点击论文的会话比例。'
 if(admin&&req.method==='POST'){
 if(req.headers.get('Origin')!==origin&&req.headers.get('Sec-Fetch-Site')!=='same-origin')return html('拒绝跨站提交',403)
 try{
 const result=await env.AI.run('@cf/meta/llama-3.1-8b-instruct-fast',{messages:[{role:'system',content:'你是研究网站的分析员。用中文写一条观察、一个局限、一个有对照组和主指标的实验建议。不要编造数据。funnel 顺序为访问、文献库、点击论文、导出。小样本不作因果推断。150字以内。'},{role:'user',content:JSON.stringify({days:n,channel,pv:r.pv,funnel:r.funnel,channels:r.channels,events:r.events,samples:r.samples})}],max_tokens:400})
 const response=result.response||result.choices?.[0]?.message?.content; if(!response)throw Error()
 advice='AI 分析 · '+escape(response)
 }catch(err){advice='AI 服务暂不可用 '+(err.message.match(/[0-9]{4,5}/ )?.[0]||'')+'。规则提示 · '+advice}
 }
 return html(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>数据中心 · RSI Club</title><style>
*{box-sizing:border-box}body{margin:0;background:#f3f6f5;color:#153833;font:15px/1.65 system-ui}main{width:min(1120px,92%);margin:auto;padding:24px 0 60px}a{color:#00665b;text-decoration:none}header,.bar,form{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}header{font-weight:700}h1{margin:32px 0 0}h2{font-size:17px;margin:0 0 12px}p{color:#53706b;font-size:14px}button,select{border-radius:7px;padding:9px 14px;border:1px solid #c8ddd8;background:white;color:#075448;font:inherit;cursor:pointer}button{background:#086657;color:white}.k,.panels{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:18px 0}.k{background:#073d37;color:#bbede2;padding:26px;border-radius:17px}.k b{display:block;font-size:32px;color:white}.panels{grid-template-columns:1fr 1fr}section{background:white;border:1px solid #dce6e3;border-radius:15px;padding:22px;min-width:0;overflow-wrap:anywhere}.bar{margin-top:12px}i{display:block;background:#239e86;height:5px;border-radius:10px;margin-top:5px}.note{background:#e0f2ec;white-space:pre-wrap}@media(max-width:700px){.k{grid-template-columns:1fr 1fr;padding:16px;font-size:13px}.panels{grid-template-columns:1fr}button,select{padding:7px;font-size:14px}}
</style><main><header><a href="/">RSI Club　/　首页</a><a href="${admin?'/stats':'/stats/admin'}">${admin?'公开概览':'管理员登录'} ↗</a></header>
<h1>${admin?'研究运营分析':'站点统计'}</h1><p>自有数据库 · UTC 自然日 · ${date(start)} 至 ${date(Date.now())}　${results.length>20000?'仅显示最近 20,000 条事件':''}</p>
<form><select name="days" aria-label="日期范围">${[1,7,30,90].map(v=>'<option '+(v===n?'selected':'')+' value="'+v+'">'+(v===1?'今天':'近 '+v+' 天')+'</option>').join('')}</select>
<select name="channel" aria-label="首访渠道"><option value="">全部渠道</option>${['AI','SEO','Social','Direct','Referral','UTM'].map(v=>'<option '+(channel===v?'selected':'')+'>'+v+'</option>').join('')}</select><button>应用筛选</button></form>
<div class="k">${[['页面浏览',r.pv],['会话',r.funnel[0]],['平均可见时间',r.seconds===null?'—':r.seconds+'s'],['滚动达到 90%',r.deep===null?'—':r.deep+'%']].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')}</div>
<p>停留样本 ${r.samples} · 只计同意统计的访问。会话按标签页估算，30 分钟无事件后重置。仅统计首次离开前的可见时间，最长一小时。</p>
${admin?'<section class="note"><h2>分析与实验建议</h2>'+advice+'<form method="post" action="/stats/admin'+q+'"><button>生成 AI 分析</button><a href="/stats/admin/export'+q+'">导出汇总 JSON ↓</a></form></section>':''}
<div class="panels">${rank('每日浏览 · 最近 10 个活跃日',r.daily)}${rank('首访渠道 · 浏览量',r.channels)}${rank('热门内容 · 浏览量',r.pages)}${rank('入口页 · 会话',r.entry)}${rank('关键动作 · 次数',r.events)}
${admin?rank('有序漏斗 · 会话 / 起点占比',r.funnel.map((v,i)=>[['访问','进入文献库','点击论文','随后导出'][i]+' · '+(r.funnel[0]?Math.round(100*v/r.funnel[0])+'%':'—'),v]))+rank('阅读路径 · 前四页',r.paths)+rank('推广代号 · 浏览量',r.campaigns)+rank('论文与章节 · 点击或打开',r.details):''}</div>
<p>AI 和 SEO 按首访来源或 UTM 识别，不等同于搜索曝光。无来源的流量可能归到 Direct。点击不代表下载成功。筛选边界可能截断会话。</p><a href="/stats-backup">旧系统历史快照</a>　<a href="/team#privacy">隐私与统计说明</a></main></html>`)
}
export default {
 async scheduled(_,env){await env.DB.prepare('DELETE FROM hits WHERE ts < ?').bind(Date.now()-90*day).run()},
 async fetch(req,env){
 const u=new URL(req.url),p=u.pathname.replace(/\/$/,'')
 if(p==='/api/measure')return collect(req,env.DB)
 const admin=p==='/stats/admin'||p==='/stats/admin/export'
 if(!admin&&p!=='/stats')return env.ASSETS.fetch(req)
 if(admin&&(!env.STATS_KEY||req.headers.get('Authorization')!=='Basic '+btoa('admin:'+env.STATS_KEY)))return new Response('需要管理员身份',{status:401,headers:{...headers,'WWW-Authenticate':'Basic realm="RSI Analytics"'}})
 if(req.method!=='GET'&&!(admin&&req.method==='POST'))return html('Method not allowed',405)
 try{return await dashboard(req,env,u,admin)}catch{return html('<meta charset="utf-8">统计暂不可用，请稍后刷新。',503)}
 }}
