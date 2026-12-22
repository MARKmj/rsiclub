# RSI Club 自有统计 V2

公开 /stats。管理员 /stats/admin，浏览器 Basic 登录，用户名 admin，密码使用 Worker Secret STATS_KEY。共享设备请使用私密窗口并关闭所有私密窗口退出。/stats/admin/export 输出筛选后的汇总 JSON，无原始日志。旧系统 /stats-backup 是固定快照，第三方已收集的数据由其独立管理。

## 采集和口径
同意后 measure.js 发送同源信标至 /api/measure。偏好保存在 localStorage，会话在 sessionStorage，事件唯一编号去重。仅收白名单页面和动作。点击可重复，网络上报顺序与真实点击可能有差异。首访渠道按 utm_source 或来源域名启发式分类。utm_campaign 请用字母开头的英文小写代号，最多 40 位，可带数字、连字符和下划线，禁止填个人信息。DNT/GPC 开启不采集。标签页首次隐藏时上报停留与深度，章节内部滚动可能低估。

- view、leave 为页面进入和首次离开。search 为每次页面加载首次搜索，不保存搜索词。
- open_knowledge、open_library、join_community 是首页入口。chapter 是知识域锚点切换。
- paper_open 记录文献编号。export_csv、export_ris 记录导出点击。discussion_open、open_github 记录外链意向。
- 以 UTC 自然日筛选，按接收时间计算访问、文献库浏览、论文点击、随后导出的顺序漏斗。分母为窗口内有浏览的会话。路径只显示前四页。仅取最近 20000 条事件，超过会提示。访客、成交、真实发帖与搜索曝光不能由此直接推算。
- AI 按管理员提交生成分析，仅向 Workers AI 提交数值、固定渠道和事件标签。结果不自动发布或修改网站。少于 30 个会话提示谨慎，此为运营提醒，非统计显著性门槛。

## 部署
使用 wrangler.example.json 作为模板，填写自有 D1 绑定并执行 schema.sql。用 wrangler secret put STATS_KEY 配置高熵密码。随后运行 python3 build.py 和 wrangler deploy。定时任务每天 UTC 02:11 清理超过 90 天的事件。定期核对数据库读写和推理用量。公开统计端点可能被伪造，禁止用作结算依据。
