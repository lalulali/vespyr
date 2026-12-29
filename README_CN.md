# Vespyr

> [English](README.md) | 中文

**一个平台无关、基于文件的多智能体引擎。** 将 20 个专业 AI 角色直接安装到你的仓库中。它们规划、设计、构建、审查、测试和交付——拥有跨会话持久化的结构化记忆，以及两大其他框架无法同时具备的架构护城河。

[![Vespyr Version](https://img.shields.io/badge/version-2.1.1-blue)](https://github.com/lalulali/vespyr)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

📖 **[完整文档 →](Guide/cn/index.md)**

---

## 🏛️ 为什么选择 Vespyr

| 差异化能力 | 成本影响 | 质量影响 |
|---|---|---|
| **苏格拉底式深度方法** — 每个智能体声明其挑战的内容。`/grill-me` 技能持续追问，直到每条线索站得住脚或被推翻。 | 在代码编写*之前*捕捉隐藏假设——避免代价高昂的重写。 | 架构冲突和边界情况在设计阶段就被暴露，而非在审查中才发现。 |
| **三级渐进式记忆** — 上下文分三层加载（核心 → 角色专属 → 任务相关），配合主动模式预取。 | 不会因加载全部内容导致上下文膨胀，也不会因什么都不加载导致遗忘。 | 智能体在需要时获取相关的历史决策、模式和风险，不受上下文窗口洪泛影响。 |

**意图与范围分诊门（DNA 4）：** 未激活角色的领域请求在执行前即被拦截——模糊提示立即暂停，输出 2–3 个分支的决策卡（附推荐的 `@agent` / `/skill` 句柄）；琐碎任务直接执行，零分诊开销。

**展示与输出规范（DNA 6）：** 结构化与表格数据必须使用标准 Markdown 表格；流程与架构图必须使用 Mermaid；ASCII 仅限用于 UI 线框图/视觉原型、终端交互预览及无法用 Mermaid 表达的图形。

---

## ⚡ 快速开始

```bash
# 全局安装
npm install vespyr
npx vespyr
```

```bash
# 或从克隆的仓库安装
git clone https://github.com/lalulali/vespyr.git
cd vespyr
npm install
node bin/cli.js --yes --target /path/to/my-project --harness opencode,claude
```

交互式 CLI 向导为你的 IDE 平台配置 Vespyr 并初始化项目。

```bash
# 非交互式（跳过向导）
npx vespyr --yes --target /path/to/my-project --harness opencode,claude
```

然后运行你的第一个工作流：

```
/validate-idea   →   /explore-idea   →   /design   →   /develop   →   /launch
```

涵盖从 `/validate-idea`、`/design`、`/design-polish`、`/round-table` 到 `/shut-up`、`/motion`、`/develop`、`/performance-audit`、`/extract-and-verify-claims`、`/shared-context`、`/procedural-pixel-landscape`、`/video-production`、`/game-prototype`、`/launch`、`/verification-harness`、`/verify-skill`、`/skill-audit`、`/formal-verification`、`/statechart`、`/show-me-your-work`、`/issue-triage`、`/arena`、`/in-your-own-words` 等 62 个端到端工作流（全部 62 个技能都通过 CI 校验符合 [agentskills.io](https://agentskills.io) 智能体技能规范；基准测试为共享覆盖，并非每个技能都有独立套件，两个维护技能没有独立套件）。
- **可核查的运行证据** — `/verification-harness` 启动真实 UI、CLI 或服务并采集证据；`/formal-verification` 记录一项有边界、工具版本与超时限制的模型检查；`/statechart` 审查状态与失败路径；`/show-me-your-work` 维护只追加的运行日志。
- **原型优先逆向模式** — `/design` 将冻结的原型转化为有证据锚定的 PRD：每条陈述都可追溯到 `path#id` 锚点，哈希见证在范围门处拦截过期规格。
- **实现覆盖契约** — `/develop` 在 QA 前扫描每条验收标准的实现证据：孤儿 AC 会使构建失败，10 个细节类别要么被审计实现，要么显式延期。

> **初次使用 Vespyr？** 跟随[快速上手指南](Guide/cn/getting-started.md)逐步学习。

---

## 👥 团队（20 个智能体）

### 核心群体

| `@founder` 🧭 | `@product-manager` 📋 | `@product-designer` 🎨 | `@architect` 🏗️ |
| `@tech-lead` 📐 | `@developer` 💻 | `@code-reviewer` 🔍 | `@qa-engineer` 🧪 |

### 领域专家

| `@researcher` 🔬 | `@user-researcher` 👥 | `@ux-researcher` 🎭 | `@shifu` 🎓 |
| `@data-analyst` 📊 | `@security-engineer` 🔒 | `@performance-engineer` ⚡ | `@ml-ai-engineer` 🤖 |
| `@ml-ai-ops` ⚙️ | `@devops-engineer` 🚀 | `@technical-writer` ✍️ |

### 记忆层

`@memory-controller` 🧠 — 基于脚本的记忆服务（渐进式上下文加载、经校验的写入、压缩）

---

## 🛠 工作原理

```
┌──────────────────────────────────────────┐
│           推理智能体 (19)                  │
│  founder、PM、architect、developer...     │
└──────────────┬───────────────────────────┘
                │ 委托至
                ▼
┌──────────────────────────────────────────┐
│           记忆服务                        │
│  @memory-controller (基于脚本)            │
│  三级渐进式加载 + 模式预取                  │
└──────────────────────────────────────────┘
```

**智能体直接行动。** 每个智能体都使用自己的工具直接执行读取、写入和命令运行；记忆操作经由 `@memory-controller`（基于脚本的服务，而非推理智能体的委托对象）。

---

## 📋 流水线一览

```
validate → explore → design → plan → develop → launch → iterate → retro
```

从创意验证到发布后迭代共 11 个阶段。`/help-me` 始终告诉你下一步。`.agents/references/phase-table.md` 是权威来源。

[完整流水线指南 →](Guide/cn/skills-and-workflows.md)

---

## 🧩 核心功能

- **62 个精心策划的技能** — 涵盖从 `/validate-idea`、`/design`、`/design-polish`、`/round-table` 到 `/shut-up`、`/motion`、`/develop`、`/performance-audit`、`/extract-and-verify-claims`、`/shared-context`、`/procedural-pixel-landscape`、`/video-production`、`/game-prototype`、`/launch`、`/verification-harness`、`/verify-skill`、`/skill-audit`、`/formal-verification`、`/statechart`、`/show-me-your-work`、`/issue-triage`、`/arena`、`/in-your-own-words` 等。
- **整合的三级记忆与机器状态栅栏** — `project-context.md` 原子状态自动同步、精简的 5 文件共享记忆与阶段边界自动归档压缩。
- **确定性护栏与行为证据** — 仓库级护栏模板（`repo-guardrails-template.md`，含静态与 `375px` 前端 UI 护栏）、语料卫生检查（`corpus_hygiene.js`）、借口注释检查（`excuse_comment_check.js`）、双出口自学习晋升（`self_learn.js graduate-check`）及运行时证据校验（`qa_check.js --require-behavioral-proof`）。
- **可选社区技能与 TUI 安装器** — 交互式备用屏幕 TUI 向导，支持分组复选框（`Recommended` 与 `Extras (opt-in)`）、固定 commit 与哈希校验下载，以及 `vespyr skill list` / `vespyr skill audit`。
- **安全与完整性引擎** — 固定的 SHA-256 清单校验（`vespyr verify`；暂未签名，仅用于检测意外漂移，见 ADR-002 §2.1.1）、供应链安全审计（`vespyr audit`）、封闭权限注册表与 T3 数据信任边界准入控制。
- **智能体自定义** — 双文件 TOML 合并。升级时你的覆盖配置保持不变。
- **多平台支持** — 对 OpenCode、Claude Code、Kiro、GitHub Copilot 提供一等安装支持；Kiro 的 20 个人格会安装为原生自定义 agent，可直接在 Kiro 中选择（用 `kiro-cli agent list` 验证）；通用 `.agents/` 存储可被 Google Antigravity 与 Codex 原生读取，Aider 与 Gemini CLI 通过根目录 `AGENTS.md` 接入。各平台的验证机制与注意事项见[开发工具矩阵](Guide/cn/installation.md#支持的开发工具)。
- **11 阶段流水线** — 带强制执行。无越序执行。

[完整技能目录 →](Guide/cn/skills-and-workflows.md) · [自定义 →](Guide/cn/configuration.md)

---

## 🔒 完整性与安全工具

```bash
# 校验 .agents/ 文件与固定的 SHA-256 清单的完整性（暂未签名，见 ADR-002 §2.1.1）
npx vespyr verify

# 运行供应链安全与内容完整性审计扫描
npx vespyr audit

# 生成或更新 .agents/manifest.json 校验和文件
npx vespyr manifest

# 查看或审计已安装的社区技能
npx vespyr skill list
npx vespyr skill audit

# 运行语法、语料卫生、技能规范、frontmatter 与技能目录新鲜度检查
npm run lint
```

---

## 📚 文档

| 层级 | 资源 |
|-------|----------|
| **从这里开始** | [快速上手指南](Guide/cn/getting-started.md) — 首个项目、调用智能体、基础流水线 |
| **综合指南** | [完整指南](Guide/cn/index.md) — 安装、配置、技能、参考 |
| **快速概览** | [QUICK-REFERENCE.md](QUICK-REFERENCE.md) — 单页系统速查表 |
| **智能体参考** | [AGENTS.md](AGENTS.md) — 完整智能体框架与行为准则 |

---

MIT License. [GitHub Issues](https://github.com/lalulali/vespyr/issues)
