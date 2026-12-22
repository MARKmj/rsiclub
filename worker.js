const pages={'/':'首页','/knowledge':'知识域','/research':'研究方向','/library':'文献库','/posts':'研究手记','/community':'社区','/team':'团队','/stop':'STOP 共读','/transfer':'迁移实验','/rsi':'RSI 入门'}
const events={open_knowledge:'进入知识域',open_library:'打开文献库',paper_open:'查阅论文',export_csv:'导出 CSV',export_ris:'导出 RIS',join_community:'访问社区',discussion_open:'前往讨论区',open_github:'访问仓库'}
const clean=s=>s.replace(/<[^>]*>/g,'').trim()
const integer=s=>/^\d[\d,]*$/.test(s||'')?Number(s.replaceAll(',','')):null
export function parse(html){
 const time=html.match(/生成于\s*([\d-]{10} [\d:]{8})/)?.[1]
 const cards=[...html.matchAll(/class="label">([^<]+).*?class="value">([\d,.%]+)/g)]
 const metric=name=>cards.find(m=>m[1].trim()===name)?.[2]??'—'
 if(!time||metric('今日 PV')==='—'||!html.includes('访问统计 · rsiclub'))throw Error('format')
 function rows(name){
  const section=html.split('<h2>'+name)[1]?.split('</table>')[0].split('<h2>')[0]
  if(!section)return []
  return [...section.matchAll(/<tr>(.*?)<\/tr>/gs)].map(r=>[...r[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(v=>clean(v[1]))).filter(r=>r.length>=3)
 }
 const days=rows('每日趋势').filter(([d,p,u])=>/^\d{4}-\d\d-\d\d$/.test(d)&&integer(p)!=null&&integer(u)!=null).sort(([a],[b])=>a.localeCompare(b)).slice(-30)
 const list=(name,map)=>rows(name).filter(r=>Object.hasOwn(map,r[1])&&integer(r[2])!=null).map(r=>[map[r[1]],integer(r[2])])
 return {time,metric,days,top:list('热门页面',pages),entry:list('入口页面',pages),actions:new Map(list('自定义事件',events))}
}
export function render(html){
 const {time,metric,days,top,entry,actions}=parse(html)
 const stats=[['今日 PV','今日浏览'],['今日访客（UV）','今日访客 · 估算'],['近 30 天 PV','近 30 天浏览'],['平均停留时长','平均停留 · 秒'],['读到底比例','滚动达到 90%']]
 const max=Math.max(1,...days.map(d=>integer(d[1])))
 function rank(title,items){
 const peak=Math.max(...items.map(r=>r[1]),1)
 return '<section><h2>'+title+'</h2>'+(items.map(([name,n])=>'<div class="rank">'+name+'<i style="--v:'+100*n/peak+'%"></i><b>'+n+'</b></div>').join('')||'暂无匹配记录')+'</section>'
 }
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>站点统计 · RSI Club</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#123933;background:#f3f6f5;font:15px/1.6 system-ui,sans-serif}main{max-width:1170px;margin:auto;padding:28px 4%}header,.row,.rank,.bars,.head{display:flex;align-items:center;justify-content:space-between;gap:14px}a{color:#07685a;text-decoration:none}header a:first-child{font-size:23px;font-weight:800}h1{font-size:32px;margin:0}h2{font-size:18px;margin:0 0 15px}p,small,summary{color:#55716b}p{font-size:14px;margin:6px 0}.head{margin:32px 0 20px;flex-wrap:wrap}.head a,select{border:1px solid #ccdeda;background:white;color:#12685b;padding:7px 14px;border-radius:8px}.metrics,.pair,.actions{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}.metrics{background:#083c35;color:white;padding:25px;border-radius:16px}.metrics small{color:#b2e7d9}.metrics b{display:block;font-size:30px}.pair{grid-template-columns:1fr 1fr}section{background:white;border:1px solid #dce6e4;border-radius:15px;margin-top:16px;padding:22px;min-width:0}.rank{margin:12px 0;font-size:14px}.rank i{flex:1;background:linear-gradient(90deg,#259781 var(--v),#edf3f1 var(--v));height:7px;border-radius:8px}.bars{align-items:end;justify-content:start;overflow:auto;gap:18px;padding:20px 0 7px}.bars div{text-align:center;flex:1;min-width:54px;max-width:98px}.bars i{display:inline-block;width:16px;border-radius:4px 4px 0 0;background:#087867}.bars i+i{background:#93d6c7}.bars small{display:block}.actions{grid-template-columns:repeat(auto-fit,minmax(175px,1fr))}.actions div{padding:12px;background:#f4f8f7;border-radius:9px}.actions b{float:right}.actions small{display:block}summary{cursor:pointer}details{margin:20px 0} @media(max-width:740px){.pair{display:block}.metrics{grid-template-columns:1fr 1fr}.metrics div:first-child{grid-column:1/-1}section{padding:16px}.head{margin-top:18px}.actions{grid-template-columns:1fr 1fr;gap:7px}.actions div{font-size:13px;padding:8px}}
</style><main><header><a href="/">RSI Club</a><a href="/">返回首页 ↗</a></header>
<div class="head"><div><h1>站点统计</h1><p>公开汇总 · 数据生成于 ${time} · 约每 5 分钟更新</p></div><a href="/stats">刷新数据 ↻</a></div>
<div class="metrics">${stats.map(([key,label])=>'<div><small>'+label+'</small><b>'+metric(key)+'</b></div>').join('')}</div>
<p>停留样本 ${metric('停留样本数')} · 深度样本 ${metric('深度样本数')} · 滚动到底不等于读完</p>
<section><div class="row"><h2>访问趋势</h2><select aria-label="趋势范围" onchange="document.querySelectorAll('.bars div').forEach(x=>x.hidden=+x.dataset.age>=+this.value)"><option value="30">近 30 天</option><option value="7">近 7 天</option></select></div>
<small>深色 PV 浏览量　浅色 UV 估算访客 · 仅列有数据的日期</small>
<div class="bars">${days.map(([d,v,u])=>`<div data-age="${(Date.parse(time.slice(0,10))-Date.parse(d))/86400000}"><small>${v} / ${u}</small><i style="height:${integer(v)*115/max}px"></i><i style="height:${integer(u)*115/max}px"></i><small>${d.slice(5)}</small></div>`).join('')||'暂无趋势数据'}</div></section>
<div class="pair">${rank('热门页面 · PV',top)}${rank('首次进入页面 · 次数',entry)}</div>
<section><h2>关键动作 · 点击次数</h2><div class="actions">${Object.entries(events).map(([key,name])=>`<div><b>${actions.get(name)??'—'}</b>${name}<small>${key}</small></div>`).join('')}</div><p>— 表示来源未列出。点击可能重复，不代表已完成下载或投稿。</p></section>
<details open><summary>统计口径与局限</summary><p>来源为 Harness 前端统计。访客按 IP 估算。阅读指标、排行和事件沿用来源汇总范围，日期筛选只改变趋势图。排行只列来源前十中可识别的站内路径。测试访问也会计入，拦截器或异常退出可能漏报。看板自身不计入访问。</p></details></main></html>`
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname
 if(!['/stats','/stats/'].includes(path))return env.ASSETS.fetch(request)
 const headers={'content-type':'text/html;charset=UTF-8','x-robots-tag':'noindex, nofollow','cache-control':'no-store','referrer-policy':'no-referrer'}
 try{
 const r=await fetch('https://harness.zhigouread.com/stats/sites/rsiclub/',{redirect:'manual',cf:{cacheEverything:true,cacheTtl:60}})
 if(!r.ok)throw Error('upstream'+r.status)
 return new Response(render(await r.text()),{headers})
 }catch(err){headers['x-stats-state']=/^(upstream[0-9]+|format)$/.test(err.message)?err.message:err.name;const snap=await env.ASSETS.fetch(new URL('/stats-backup.html',request.url));if(snap.ok)return new Response((await snap.text()).replace('公开汇总','离线快照 · 实时服务不可用'),{headers});return new Response('<meta charset="utf-8"><h1>统计数据暂不可用</h1><a href="/stats">重试</a> · <a href="/">返回首页</a>',{headers,status:503})}
}}
