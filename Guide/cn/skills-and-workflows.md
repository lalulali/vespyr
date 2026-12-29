# 4. 技能与工作流

> [← 返回指南](index.md) | [上一章：配置](configuration.md) | [下一章：参考 →](reference.md)

## 所有斜杠命令

Vespyr 将复杂操作组织为原子化技能。每个技能是一个文件夹，包含 `SKILL.md` 路由器；多步骤技能还会包含 `steps/` 目录。

### 核心工作流（生命周期与执行）

| 命令 | 阶段 | 描述 |
|---------|-------|-------------|
| `/validate-idea` | -1 | 在研究前对产品概念进行压力测试 |
| `/explore-idea` | 0-1 | 市场、竞品和用户调研 |
| `/unpack-problem` | 0-1 | 在解决方案构思前先探索问题 |
| `/shape-up` | 1-2 | 将半成品创意塑形为设计就绪简报（独立使用或生命周期桥梁） |
| `/design` | 2-3 | PRD 和界面规格创建 — reverse（原型优先：**generated** Vespyr 生成的原型，或 **imported** 你自己的 Figma/Stitch/手写原型）、create、edit、validate 模式 |
| `/statechart` | 2-5 | 以 Mermaid 审查状态、转换、不变量与失败路径，可选接入形式化模型检查 |
| `/motion` | 2-4 | 动效调研、动效规格，以及移交 `/develop` 的明确流程 |
| `/plan` | 4 | 独立或冲刺执行计划 |
| `/develop` | 5 | MVP 开发周期（QA 前含保真评审与孤儿 AC 扫描） |
| `/launch` | 6 | 发布准备和部署 |
| `/iterate` | 7 | 发布后的行为改进 |
| `/retro` | 9 | 周期回顾和记忆压缩 |
| `/incident` | 运维 | 生产事故响应与分诊 |
| `/legal-safety-audit` | 运维 | 合规安全审计——生成政策草稿（隐私、条款、退款、Cookie），并审计应用的同意、数据、暗黑模式、无障碍与数据删除风险 |

### 设计思维与发现

| 命令 | 描述 |
|---------|-------------|
| `/research-plan` | 研究目标、方法论和访谈指南 |
| `/empathy-map` | 用户共情四象限画布（说/想/做/感） |
| `/journey-map` | 用户触点与情绪状态旅程图 |
| `/jtbd` | Jobs-to-be-Done 声明 + How Might We 机会问题 |
| `/discovery-report` | 将设计思维输出编译为统一报告 |
| `/root-cause` | 苏格拉底式 5-Whys 和鱼骨图根因分析 |
| `/validation-patterns` | 从 30 种验证方法目录中选择 |
| `/brainstorming` | 从 60 种头脑风暴方法中选择（SCAMPER、六顶思考帽等） |
| `/synthetic-consumers` | 可选的合成消费者小组筛选；结果始终标注为未验证，不能当作需求证据 |

### 学习与教学

| 命令 | 描述 |
|---------|-------------|
| `/teach-me` | 个人学习伙伴——快速、80/20 核心、解释或深度学习任何主题 |
| `/craft-lesson` | 创建多种格式的教育材料（大纲、详细手册、速查表、演示、课堂、视频脚本） |

### 苏格拉底对齐与智能

| 命令 | 描述 |
|---------|-------------|
| `/grill-me` | 无状态决策树前沿轮次拷问，附带权衡代价、对敷衍“yes”的反问及矛盾检查 |
| `/in-your-own-words` | 用自然散文复述目标与问题（重新组织表达、保留精确名称与数字、无僵化表单） |
| `/elicitation` | 98 种结构化提示引导，推动模型完善输出 |
| `/round-table` | 多智能体分阶段圆桌讨论（覆盖全 11 个阶段与 20 个智能体角色） |
| `/arena` | 为同一交付物运行多个完整候选，交叉评审后取长补短 |

### 数据与分析

| 命令 | 描述 |
|---------|-------------|
| `/analyze-data` | 数据分析助手——EDA、可视化映射与 PM 指标协作 |

### 运维与状态

| 命令 | 描述 |
|---------|-------------|
| `/help-me` | 对话式项目导航助手 |
| `/status` | 当前项目状态快照，包含遥测与近期决策 |
| `/phase` | 显示/切换阶段并列出阶段制品 |
| `/kanban` | 显示并更新看板 |
| `/memory` | 搜索归档项目上下文 |
| `/show-me-your-work` | 为长周期或无人值守工作维护只追加的决策、证据与结果日志 |
| `/self-learning` | 经人工批准，把重复出现的经验提升为团队习惯 |

### 工程智能与质量关口

| 命令 | 描述 |
|---------|-------------|
| `/shut-up` | 单次静默执行模式 — 直接执行任务，零主动批判与冗余废话 |
| `/review` | 独立代码审查，含注释债检查与缺陷修复证据门 |
| `/test` | 运行测试，分析失败（含孤儿 AC 扫描与缺陷复现门）并生成 QA 报告 |
| `/verification-harness` | 创建或维护项目级验证技能，启动真实应用并采集证据（含 S10 浏览器验证模式） |
| `/design-polish` | 发布前 27 项视觉与去 AI 感检查清单、静态检查及手机/桌面截图规范 |
| `/performance-audit` | 基于基线的性能审计，通过 `record_timing.js` 区分真实速度与感知速度 |
| `/extract-and-verify-claims` | 对照一手来源核验帖子、短视频和清单中的主张，并标注受限内容 |
| `/shared-context` | 只读拉取工单系统上下文（Redmine/Linear MCP），附带日期链接、过期标记和逐条审批写入建议 |
| `/procedural-pixel-landscape` | 基于 JSON 场景规格生成确定性浏览器等距像素风景，含哈希与占位检查 |
| `/video-production` | 脚本-分镜-渲染视频流程，含素材授权检查与确定性项目清单 |
| `/game-prototype` | 浏览器可玩游戏原型模式，含种子关卡确定性与 S05/S10 去 AI 感检查 |
| `/verify-skill` | 使用示例输入夹具逐项验证技能并分别报告每项检查结果 |
| `/skill-audit` | 只读审计人格与技能的路由重叠、边界缺失、冗余内容及嵌入流程 |
| `/formal-verification` | 创建或维护项目级模型检查或形式化证明技能 |
| `/issue-triage` | 为单个问题给出有证据的结论、去重与工单决策 |
| `/authorized-pentest-engagement` | 基于授权范围书的渗透测试计划与证据评审；由人工执行 |
| `/humanize` | AI 写作风格检测器和规范化工具 |
| `/deslop` | `/humanize` 的简明语言别名，用于去除 AI 写作痕迹 |

### 创作与自定义

| 命令 | 描述 |
|---------|-------------|
| `/create-skill` | 创建新技能、重大重写及评估集 |
| `/customize-skill` | 对现有技能进行手术式自定义 |
| `/create-agent` | 创建并注册新的智能体角色 |
| `/customize-agent` | 预览智能体 TOML 自定义声明 |

### 内部引擎维护

与产品流水线分离。这些技能使用各自的外部状态根运行引擎维护，绝不会推进或完成任何产品阶段——包括试用转付费阶段。

| 命令 | 描述 |
|---------|-------------|
| `/maintenance-plan` | 为已批准的维护运行起草一份有来源链接、绑定修订版本的维护计划 |
| `/maintenance-execute` | 执行唯一一份已获所有者授权的维护计划修订版本，并采集绑定修订版本的证据 |

## 流水线阶段表

Vespyr 的 11 阶段流水线。`.agents/references/phase-table.md` 是权威来源。

| 阶段 | ID | 目录 | 主要技能 |
|-------|-----|------|------|
| 验证 | 1 | `01-discovery/` | `/validate-idea` |
| 发现 | 1 | `01-discovery/` | `/unpack-problem` |
| 调研 | 2 | `02-research/` | `/explore-idea` |
| 塑形桥梁 | 1-2 | `01-discovery/` | `/shape-up` |
| 战略 | 3 | `03-strategy/` | `/design` |
| 架构 | 4 | `04-architecture/` | Architecture ADRs |
| 规划 | 5 | `05-planning/` | `/plan` |
| 实现 | 6 | `root` | `/develop` |
| 发布 | 7 | `06-launch/` | `/launch` |
| 迭代 | 8 | `07-iteration/` | `/iterate` |
| 文档 | 9 | （贯穿） | 技术文档撰写 |
| 回顾 | 10 | `09-retro/` | `/retro` |

## 技能工作原理

每个技能都遵循同一套路由器模式。多步骤技能把工作拆到 `steps/`；单文件技能把完整工作流放在 `SKILL.md` 中。

```
.agents/skills/<skill-name>/
├── SKILL.md              # 路由器：何时使用、工作流、边界
└── steps/                # 可选的操作步骤（每步 30-80 行）
    ├── step-01-read.md
    ├── step-02-plan.md
    └── ...
```

每个步骤文件声明：
- **停止条件** — 在继续前必须满足的条件
- **委托契约** — 由哪些子代理处理读取、写入和运行
- **输出规格** — 产出什么制品

### 多模式技能

部分技能根据已有制品自动检测模式：

```
.agents/skills/design/
├── SKILL.md
└── steps/
    ├── step-01a-load-prd-brief.md   # 创建模式（当 PRD/规格不存在时运行）
    ├── step-01b-load-existing.md    # 编辑模式（PRD/规格存在且需要修改时）
    ├── step-01c-heuristic-eval.md   # 验证模式（验证现有设计时）
    ├── step-01d-ingest-prototype.md # 逆向模式 · generated 子轨道（Vespyr 生成的原型，已有 SPEC.md 内核）
    ├── step-01e-ingest-imported.md  # 逆向模式 · imported 子轨道（你自己的 Figma/Stitch/手写原型，放在 artifacts/input/prototype/）
    ├── step-00e-derive-kernel.md    # 逆向模式 · imported 子轨道（逆向推导 SPEC.md 内核 — 无上游 PM 流程）
    └── ...
```

### 可恢复执行

输出文档的 YAML 前置元数据中包含 `stepsCompleted` 数组：

```yaml
stepsCompleted: [1, 2, 3]
```

重新调用技能时自动从步骤 4 恢复。无需在智能体上下文中维护状态。

### 多智能体圆桌讨论 (/round-table)

`/round-table` 协调多智能体小组讨论，每个智能体作为一个具有独立推理能力的真实子代理参与。该技能跨越所有 11 个产品开发阶段，动态选择阶段感知的智能体阵容：

- **验证 (阶段 -1)**: `@founder`, `@product-manager`, `@researcher`
- **探索与研究 (阶段 0 & 1)**: `@founder`, `@researcher`, `@user-researcher`, `@ux-researcher`
- **策略与需求 (阶段 2)**: `@product-manager`, `@founder`, `@product-designer`, `@user-researcher`
- **架构与系统设计 (阶段 3)**: `@architect`, `@tech-lead`, `@security-engineer`, `@performance-engineer`
- **规划与拆解 (阶段 4)**: `@tech-lead`, `@product-manager`, `@architect`, `@devops-engineer`
- **开发与实现 (阶段 5)**: `@tech-lead`, `@developer`, `@qa-engineer`, `@code-reviewer`
- **发布与部署 (阶段 6)**: `@devops-engineer`, `@product-manager`, `@qa-engineer`, `@technical-writer`
- **发布后迭代与遥测 (阶段 7)**: `@product-manager`, `@data-analyst`, `@ux-researcher`, `@performance-engineer`
- **文档与知识传递 (阶段 8)**: `@technical-writer`, `@shifu`, `@architect`, `@developer`
- **复盘与流程改进 (阶段 9)**: `@product-manager`, `@tech-lead`, `@shifu`, `@qa-engineer`

跨领域专家（`@security-engineer`、`@performance-engineer`、`@ml-ai-engineer`、`@ml-ai-ops`、`@devops-engineer`、`@data-analyst`、`@technical-writer`、`@shifu`）可根据话题相关性动态引入任何讨论中。
