# RSI Club
[研究社区](https://rsiclub.online) · [参与讨论](https://github.com/MARKmj/rsiclub/discussions)

欢迎通过 Discussions 提交论文、复现记录与研究问题。实验投稿请说明假设、基线、预算、失败样本与可公开的证据。请勿提交客户身份、账号凭据或未脱敏的投放数据。

首期文献库来自 OpenAlex，主题分加 35 × ln(1+被引量)/ln(16586)。理论根基、递归机制与递归验证各65分，元学习与搜索35分，增长实验25分，其余45分。按专题选文后的阅读顺序，非全球引用排名。

编辑在 build.py 更新研究手记，配套书目为 CSV 和 RIS。python3 build.py 生成网页数据。维护者在本地配置 Cloudflare Worker 后使用 bash publish.sh 同步 GitHub main 和网站。仅提交可公开的定稿。

<!-- research -->
## 研究内容

- 概念入门 · [什么是 AI 递归自我改进？](research/rsi.md) · [网站](https://rsiclub.online/rsi)
- 论文共读 · [STOP 与 Darwin Gödel Machine 如何选择下一次修改？](research/stop.md) · [网站](https://rsiclub.online/stop)
- 实验方案 · [换一个市场，AI 还能更快学会写文案吗？](research/transfer.md) · [网站](https://rsiclub.online/transfer)

[100 篇文献](public/RSI100.csv) · [研究方向](https://rsiclub.online/research) · [团队](https://rsiclub.online/team)
