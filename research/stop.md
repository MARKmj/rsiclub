# STOP 与 Darwin Gödel Machine 如何选择下一次修改？

论文共读 · RSI Club · 2026.12.20

从优化器改写代码，到智能体保留多个历史版本，比较两条研究路线。

## STOP 的切入点

把一段改进程序也当成可以优化的对象。读论文时，先画出候选程序、评分函数和改进器之间的调用关系，检查究竟是哪部分在跨轮次变化。

## 为什么保留历史版本

Darwin Gödel Machine 让智能体修改自身代码，并从存档中选择后续演化的起点。复现时可比较两组策略，一组只保留当前最优版本，另一组保留多条分支。两组都应记录失败成本，避免把更多搜索预算误判为更好的改进机制。

## 参考文献

- [Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation](https://doi.org/10.52202/087200-0097)
- [Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents](https://doi.org/10.70777/si.v2i3.15063)

[网站阅读](https://rsiclub.online/stop) · [参与讨论](https://github.com/MARKmj/rsiclub/discussions)
