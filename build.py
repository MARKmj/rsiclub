import csv,json,pathlib
p=pathlib.Path('public')
rows=list(csv.reader((p/'RSI100.csv').open(encoding='utf-8-sig')))[1:]
assert len(rows)==100 and all(len(r)==12 and r[9].startswith('https://') for r in rows)
(p/'papers.json').write_text(json.dumps(rows,ensure_ascii=False))
import math,html
from math import sin,cos,pi
from html import escape as e
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 400"><g transform="translate(300 200) rotate(-25)" fill="none">'
for j in range(132):
 t=j*pi/66
 svg+=f'<ellipse cx="{153*cos(t):.1f}" cy="{105*sin(t):.1f}" rx="99" ry="54" transform="rotate({j*180/132:.1f} {153*cos(t):.1f} {105*sin(t):.1f})" stroke="rgb({int(160+88*sin(t))},232,255)" opacity=".77"/>'
(p/'orbit.svg').write_text(svg+'</g></svg>')
base='https://rsiclub.online'
git='https://github.com/MARKmj/rsiclub'
dis=git+'/discussions'
nav={'/':'首页','/knowledge':'知识域','/posts':'手记','/research':'研究','/library':'文献库','/community':'社区','/team':'团队'}
urls=[]
def page(path,title,desc,body,tab='',kind='WebPage'):
 url=base+path;urls.append(url)
 links=''.join(f'<a class="{"on" if k==(tab or path) else ""}" href="{k}">{v}</a>' for k,v in nav.items())
 data={'@context':'https://schema.org','@type':kind,'name':title,'url':url,'description':desc,'inLanguage':'zh-CN'}
 if kind=='Article':data.update(headline=title,datePublished='2026-12-20',author={'@type':'Organization','name':'RSI Club','url':base+'/team'})
 (p/((path[1:] or 'index')+'.html')).write_text(f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title} | RSI Club</title><meta name="description" content="{desc}"><link rel="canonical" href="{url}"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><link rel="stylesheet" href="/style.css"><script type="application/ld+json">{json.dumps(data,ensure_ascii=False)}</script></head><body><header><div><a class="brand" href="/"><i></i>RSI Club</a><nav>{links}</nav><a data-event="open_github" class="repo" href="{git}">GitHub ↗</a></div></header><main>{body}</main><footer>© 2026 RSI Club <a href="/team#privacy">访问统计说明</a> <a href="/team">团队与编辑原则</a><a href="{git}">GitHub ↗</a><a href="/stats">站点统计</a><a href="/sitemap.xml">网站地图</a></footer></body></html>''')
posts=[
('rsi','概念入门','什么是 AI 递归自我改进？','判断递归的关键，是看上一轮的改变能否提升下一轮改进系统的能力。','先找出被修改的对象','假设一个写作助手反复润色同一篇文章。文章是产物，润色规则是改进方法。即便文章越来越好，固定的规则也可能完全没有变化。','怎样识别递归','记录两个版本的改进方法，让它们从相同起点处理未见过的问题。固定模型、时间和调用预算，使用独立评分标准比较每轮增益。如果新方法还能产出更好的下一代方法，才有理由继续检验递归效应。',[27,19]),
('stop','论文共读','STOP 与 Darwin Gödel Machine 如何选择下一次修改？','从优化器改写代码，到智能体保留多个历史版本，比较两条研究路线。','STOP 的切入点','把一段改进程序也当成可以优化的对象。读论文时，先画出候选程序、评分函数和改进器之间的调用关系，检查究竟是哪部分在跨轮次变化。','为什么保留历史版本','Darwin Gödel Machine 让智能体修改自身代码，并从存档中选择后续演化的起点。复现时可比较两组策略，一组只保留当前最优版本，另一组保留多条分支。两组都应记录失败成本，避免把更多搜索预算误判为更好的改进机制。',[3,2]),
('transfer','实验方案','换一个市场，AI 还能更快学会写文案吗？','实验 001 · 跨境增长。用未见市场检验复盘方法能否迁移，尚无实测结果。','对照设计','两组都能修改文案。A 组沿用固定复盘表，B 组还可以改写下一轮的复盘问题。固定模型、商品、预算和评审标准。进入新市场时只带走复盘方法，不带走胜出的文案。','何时算有效','预先定义合格线索和目标成本，比较达到目标需要几轮实验，并计入未达标任务。按语言和市场分别报告结果。如果优势只留在旧市场，仍缺少学习方法可迁移的证据。',[48,27])]
def card(r):
 k,t,h,d,*_=r
 return f'<a class="item" href="/{k}"><span class="tag">{t}</span><small>RSI Club · 2026.12.20</small><h3>{h}</h3><p>{d}</p></a>'
feed=''.join(map(card,posts))
for k,t,h,d,a,b,c,f,refs in posts:
 sources=''.join(f'<a class="item" href="{rows[i-1][9]}">{e(rows[i-1][6])} ↗</a>' for i in refs)
 page('/'+k,h,d,f'<article><a href="/posts">内容 / {t}</a><h1>{h}</h1><small>RSI Club · 2026.12.20</small><p>{d}</p><h2>{a}</h2><p>{b}</p><h2>{c}</h2><p>{f}</p><a href="{git}/blob/main/research/{k}.md">在 GitHub 阅读同版全文 ↗</a><h2>参考文献</h2>{sources}<a class="btn" href="{dis}">参与讨论 ↗</a></article>','/posts','Article')
side=f'''<aside><div><h2>本期开放问题</h2><p>如果评估器也在自我更新，谁来判断系统真的变好了？</p><a data-event="discussion_open" href="{dis}/new?category=general">分享你的方法 ↗</a></div><div><h2>研究方向</h2><a class="item" href="/research#mechanism">01　递归机制 →</a><a class="item" href="/research#evaluation">02　能力评估 →</a><a class="item" href="/research#growth">03　跨境增长实验 →</a></div><div><h2>100 篇研究文献</h2><p>10 个专题 · 附中文精读问题</p><a href="/library">进入文献库 →</a></div></aside>'''
import subprocess
query='{repository(owner:"MARKmj",name:"rsiclub"){discussions(first:8,orderBy:{field:UPDATED_AT,direction:DESC}){nodes{title url comments{totalCount}}}}}'
threads=json.loads(subprocess.check_output(['gh','api','graphql','-f','query='+query]))['data']['repository']['discussions']['nodes']
topiclinks=''.join(f'<a class="item" href="{e(t["url"])}">{e(t["title"])} · {t["comments"]["totalCount"]} 回复 ↗</a>' for t in threads)
topics=topiclinks or f'<p>还没有公开帖子。你会怎样验证一个智能体真的改进了自己的学习方法？</p><a data-event="discussion_open" href="{dis}/new/choose">发起首个讨论 ↗</a>'
md=pathlib.Path('research');md.mkdir(exist_ok=True)
readme=pathlib.Path('README.md')
index=readme.read_text().split('<!-- research -->')[0].rstrip()+'\n\n<!-- research -->\n## 研究内容\n\n'
for k,t,h,d,a,b,c,f,refs in posts:
 sources=''.join(f'- [{rows[i-1][6]}]({rows[i-1][9]})\n' for i in refs)
 (md/(k+'.md')).write_text(f'# {h}\n\n{t} · RSI Club · 2026.12.20\n\n{d}\n\n## {a}\n\n{b}\n\n## {c}\n\n{f}\n\n## 参考文献\n\n{sources}\n[网站阅读]({base}/{k}) · [参与讨论]({dis})\n')
 index+=f'- {t} · [{h}](research/{k}.md) · [网站]({base}/{k})\n'
readme.write_text(index+'\n[100 篇文献](public/RSI100.csv) · [研究方向](https://rsiclub.online/research) · [团队](https://rsiclub.online/team)\n')
tabs=['全部','概念入门','论文共读','实验方案','开放讨论']
controls=''.join(f'<button aria-pressed="{str(i==0).lower()}">{x}</button>' for i,x in enumerate(tabs))
briefs=''.join(f'<a class="item" href="{rows[i-1][9]}"><small>{rows[i-1][3]} · {rows[i-1][4]}</small><br>{e(rows[i-1][6].split(":")[0])} ↗</a>' for i in [3,2,27])
page('/','AI 递归自我改进研究社区','阅读 AI RSI 研究手记、复现实验与 GitHub 社区讨论。',f"""<div class="portal"><small>RSI CLUB　 /　 OPEN RESEARCH</small>
<h1>递归自我改进研究社区</h1><p>AI 能否改进自己的学习方法？从概念、论文到可复现的实验，一起检验证据。</p>
<a class="btn" href="/knowledge" data-event="open_knowledge">进入 RSI 知识域　→</a><a href="/community" data-event="join_community">参与讨论 ↗</a></div>
<div class="paths">
<a href="/rsi"><small>01　概念入门</small><strong>什么是 RSI？</strong>区分策略迭代与递归改进　→</a>
<a href="/library" data-event="open_library"><small>02　文献检索</small><strong>{len(rows)} 篇研究文献</strong>按主题、年份和引用量查找　→</a>
<a href="/research"><small>03　实验设计</small><strong>研究方向与验证</strong>查看假设、对照组与迁移任务　→</a>
</div><div class="grid"><div><div class="line"><h2>研究手记与讨论</h2><a href="/posts">全部手记 →</a></div>
<section class="stream"><div class="tabs">{controls}</div><div id="entries">{feed}<div class="item"><span class="tag">开放讨论</span><h3>GitHub Discussions</h3>{topics}</div></div></section></div>
<aside><div><b>社区协作</b><h2>带着问题参与研究</h2><p>分享实验、提出质疑，或为一篇论文补充复现记录。</p><a data-event="discussion_open" href="{dis}/new/choose" class="btn">＋ 发起讨论</a>　<a href="/community">投稿指南 →</a></div><div><div class="line"><h2>共读文献</h2><a href="/library">全部 →</a></div>{briefs}</div></aside></div>
<script>const tabs=document.querySelectorAll('.tabs button');tabs.forEach((t,i)=>t.onclick=()=>{{tabs.forEach(x=>x.setAttribute('aria-pressed',x===t));[...document.querySelector('#entries').children].forEach(x=>x.hidden=i>0&&x.querySelector('.tag').textContent!==t.textContent)}})</script>""",kind='WebSite')
page('/posts','内容中心','从概念入门到论文共读、实验方案，了解 RSI 研究。',f'<div class="grid"><section><h1>内容中心</h1>{feed}</section>{side}</div>')
page('/research','研究方向与实验','递归机制、独立评估与跨市场迁移的研究问题和验证方案。','<section><h1>研究方向与实验</h1>'+''.join(f'<h2 id="{i}">{t}</h2><p>{d}</p>{card(posts[j])}' for i,t,d,j in [('mechanism','01 · 递归机制','研究优化器能否修改自身，以及如何保存可复现的版本历史。',1),('evaluation','02 · 能力评估','区分产物改善与方法改善，检查预算、独立评估和未见任务。',0),('growth','03 · 跨境增长','设计阶段 · 向社区征集对照组设计及失败判据。',2)])+'</section>')
page('/team','团队介绍与编辑原则','了解 RSI Club 的维护者、研究范围与投稿审校原则。',f'''<article><h1>关于 RSI Club</h1><p>我们围绕一个问题开展开放研究，AI 能否持续提升自己改进方法的能力？社区连接理论阅读、工程复现与跨境业务实验。</p><h2>项目维护</h2><p><a href="{git}">MARKmj ↗</a> · GitHub 仓库维护账号，负责网站版本与研究资料发布。内容以 RSI Club 名义整理，使用 AI 辅助检索和撰写。</p><h2 id="privacy">访问统计</h2><p>本站使用第三方服务 harness.zhigouread.com 统计页面路径、推广参数、来源、停留时间、滚动深度及部分入口点击。服务端长期保留采集日志。请勿在链接中放入个人信息。浏览器启用 Do Not Track 时本站不加载统计脚本。</p><h2>编辑原则</h2><p>区分论文主张、编辑解读与待验证假设。研究记录需注明来源、版本、预算和失败案例。更正保留在 GitHub 提交历史中。</p><h2>参与团队</h2><p>欢迎论文领读者、复现实验者和行业实践者参与。首次贡献可从一条文献勘误开始。</p><a href="/community">查看参与方式 →</a></article>''',kind='AboutPage')
page('/community','社区讨论与投稿','在 GitHub Discussions 发起提问、分享复现与提交研究建议。',f'''<article><h1>加入研究社区</h1><p>公开阅读，无需注册。发帖和回复使用 GitHub 账号。</p><a class="btn" href="{dis}">浏览全部讨论 ↗</a><h2>公开讨论</h2>{topics}<h2>本期议题</h2><p>如果评估器也在自我更新，谁来判断系统真的变好了？请给出一个独立验证方案，以及它可能失效的条件。</p><a data-event="discussion_open" href="{dis}/new/choose">发起主题 ↗</a><h2>提交复现报告</h2><p>请写明原文链接、模型版本、对照组、资源预算、失败次数与结果。隐去客户身份、账号凭据及未公开经营数据。</p><a href="{git}/issues/new">报告文献错误 ↗</a>　<a href="{git}/pulls">贡献研究资料 ↗</a></article>''')
items=''.join(f'<div class="item" data-g="{x[4]}" data-c="{x[2]}" data-y="{x[3]}"><small>#{x[0]} · {x[4]} · {x[3]} · 被引 {x[2]}</small><h3><a data-event="paper_open" href="{x[9]}">{e(x[6])} ↗</a></h3><small>{e(x[7])}</small><p>{e(x[8])}</p></div>' for x in rows)
opts=''.join('<option>'+v+'</option>' for v in dict.fromkeys(x[4] for x in rows))
page('/library','AI RSI 文献库','检索 100 篇递归自我改进相关文献，按专题、被引量和年份浏览。','''<section><h1>研究文献库</h1><p>OpenAlex · 2026.12.20 快照。按专题与被引量选编，含预印本。问题为编辑拟定。</p><div class="line"><a data-event="export_csv" href="/RSI100.csv">下载 CSV ↓</a><a data-event="export_ris" href="/RSI100.ris">Zotero RIS ↓</a></div><div class="line"><input id="query" aria-label="检索" placeholder="搜索作者、标题、问题"><select id="topic" aria-label="专题"><option value="">全部专题</option>'''+opts+'''</select><select id="order" aria-label="排序"><option>综合排序</option><option>被引最多</option><option>最新发表</option></select></div><b id="total" aria-live="polite">100 篇</b><div id="papers">'''+items+'''</div></section><script>
const box=document.querySelector('#papers'),a=[...box.children],q=document.querySelector('#query'),g=document.querySelector('#topic'),o=document.querySelector('#order');
document.oninput=()=>{let b=a.slice(),k=['','c','y'][o.selectedIndex];if(k)b.sort((x,y)=>y.dataset[k]-x.dataset[k]);let n=0;for(let x of b){x.hidden=!!((g.value&&x.dataset.g!==g.value)||!x.textContent.toLowerCase().includes(q.value.trim().toLowerCase()));if(!x.hidden)n++;box.append(x)}document.querySelector('#total').textContent=n+' 篇'}</script>''')
knowledge=p/'knowledge.html'
k=knowledge.read_text()
if 'id="club-home"' not in k:
 k=k.replace('<span class="brand-mark">RSI</span>','').replace('<a href="#overview" class="brand internal-spa-link">','<a href="/" id="club-home" class="brand-mark" aria-label="返回 RSI Club 首页">←</a><a href="#overview" class="brand internal-spa-link">',1)
 k=k.replace('</head>', '<link rel="canonical" href="https://rsiclub.online/knowledge"><meta name="description" content="探索递归自我改进的命题、研究框架、机制、证据与边界。"></head>',1)
 knowledge.write_text(k)
urls.append(base+'/knowledge')
tracker="""<meta name="referrer" content="strict-origin"><script>
if(location.hostname==='rsiclub.online' && navigator.doNotTrack!=='1' && !navigator.globalPrivacyControl &&
 [...new URLSearchParams(location.search).keys()].every(k=>/^utm_(source|medium|campaign|content|term)$/.test(k))){
 const stats=document.createElement('script');
 stats.src='https://harness.zhigouread.com/t/tracker.js';
 stats.dataset.site='rsiclub';stats.async=true;document.head.append(stats);
}
</script>"""
for file in p.glob('*.html'):
 text=file.read_text()
 if 'harness.zhigouread.com/t/tracker.js' not in text:
  file.write_text(text.replace('</head>',tracker+'</head>',1))
(p/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc></url>' for u in urls)+'</urlset>')
(p/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
