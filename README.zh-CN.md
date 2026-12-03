# arc-kit

[English](./README.md) · 简体中文

**一个自包含的 Arc 设计系统 React 实现：370 个组件、区块与特殊组件，附带实时预览、文档、MCP 服务与 agent skill。**

整套库遵循同一套视觉语言（中性表面、克制的层次、一个经过推敲的交互），并且可以完全离线使用：每个条目都是一份可读源码目录、一个可打开的预览页，以及一份 agent 可检索的 markdown 文档。

![条目页：实时预览、代码页与文档](docs/screenshot-component.png)

| | |
| --- | --- |
| 条目 | 370（134 组件 + 133 区块 + 103 特殊组件） |
| 预览页 | 233 个，每个都有实时 demo 与代码页 |
| 技术栈 | Vite 8 · React 19 · TypeScript strict · CSS Modules · `motion` · Radix UI · lucide |
| 质量门槛 | 全库视觉一致度均值 99.91，另有结构级 DOM 差异比对 |
| 报告 | [REPORT.md](REPORT.md) |
| 架构 | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |

## 快速开始

```bash
pnpm install
pnpm dev        # http://localhost:5183
pnpm build      # tsc --noEmit && vite build
```

条目页面：`/components/<slug>`（组件与特殊组件）、`/components/blocks/<slug>`（区块）；`/frame/<slug>` 是不带文档外壳的裸预览。

## 目录里有什么

- **`src/components/arc/<slug>/`** —— 每个条目一个目录：`<slug>.tsx`、`<slug>.module.css`，以及自动注册进预览页的 `demo.tsx`。使用时引入组件，不要引 demo。
- **`src/components/arc/foundation.css`** —— 设计令牌：颜色、圆角、层级、间距、缓动，明暗两套。
- **`src/site/`** —— 文档外壳：带搜索与筛选的侧栏、Preview/Code 双页签、条目 markdown、页内导航。
- **`public/docs`、`public/media`、`public/block-logos`** —— demo 与文档用到的 markdown 与图片素材。
- **`ai/`** —— agent 层：全量索引、stdio MCP 服务、两个 skill，以及常见客户端的安装器。

运行时不会去拉任何 registry：代码页通过 `import.meta.glob` 读本地文件，整个目录可离线工作。

## 给 AI agent 用

```bash
cd ai/mcp && pnpm install && cd ../..   # 只需一次：@modelcontextprotocol/sdk + zod
node ai/install.mjs --claude            # 写入项目级 .mcp.json 与 .claude/skills/arc-kit 链接
node ai/install.mjs --all               # 全部客户端（见下表）
node ai/mcp/smoke.mjs                   # 工具面与意图排序自检
```

| MCP 工具 | 回答什么 |
| --- | --- |
| `search_components` | 意图 → 排序后的 id，附“为什么用它 / 为什么别用” |
| `list_components` | 按种类或分组浏览 55 个组 |
| `get_component` | 文档（何时用、用法、API、键盘、可达性、动效、响应式）与源码文件 |
| `get_install_command` | 某个 id 的引入或复制方式 |
| `get_skill` | 任意 skill 文件，含分组目录与 playbook |

### 装进各个客户端

`ai/install.mjs` 按客户端写入它期望的配置，并复制或链接两个 skill。已存在的文件是合并而非覆盖；不带参数运行会列出它将要写什么，`--print` 打印原始 JSON。

| 参数 | 写入 | 谁读取 |
| --- | --- | --- |
| `--claude` | `.mcp.json`（项目级，已提交）+ `.claude/skills/arc-kit` 软链 | 本仓库内的 Claude Code |
| `--claude-user` | `~/.claude/skills/arc-kit` | Claude Code，全项目 |
| `--cursor` | `.cursor/mcp.json` + `.cursor/rules/arc.mdc` | Cursor，本仓库 |
| `--vscode` | `.vscode/mcp.json` | VS Code Copilot Chat agent 模式 |
| `--codex` | `~/.codex/config.toml` 中的 `[mcp_servers.arc-kit]` | Codex |
| `--agents` | `~/.agents/skills/arc-kit` | 读取该目录的 agent |
| `--dsh` | `.dsh/skills/{arc,arc-kit}` 副本 + Harness 配置中的 `mcp-arc-kit` 条目 | DeepSeek Harness，仅本项目 |
| `--dsh-user` | 同上两个 skill 复制到 `~/.dsh/skills/` + 同一条目 | DeepSeek Harness，所有会话 |

手动配置同样简单：

```json
{ "mcpServers": { "arc-kit": { "command": "node", "args": ["/abs/path/uiarc/ai/mcp/server.mjs"] } } }
```

```bash
claude mcp add arc-kit -- node "$PWD/ai/mcp/server.mjs"
```

### 两个 skill 的分工

`ai/skill/arc/` 是规则：`design.md`、`composition.md`、`copy.md`、`motion.md`、`accessibility.md`、
`responsive.md`、`checklist.md`、`components.md`，加三个完整示例（设置页、定价区、仪表盘）和一份可直接粘进
`AGENTS.md` 的 `INSTRUCTIONS.md`。

`ai/skill/arc-kit/` 补上规则文件不可能知道的部分：覆盖全部 370 个 id 的 `components.md`、逐条细节的
`catalog/<group>.md`，以及面向整页/整站的 `playbooks/`：

| Playbook | 什么时候用 |
| --- | --- |
| `playbooks/full-page-generation.md` | 逐区搭一个完整页面（或只出方案） |
| `playbooks/design-system-generation.md` | 基于 Arc 令牌做品牌主题，明暗两套对比度都过 |
| `playbooks/refactor-to-arc.md` | 从 shadcn/ui、MUI、Chakra 或手写 CSS 迁移并对齐 |
| `playbooks/motion-recommendations.md` | 盘点动效、指派令牌、删掉不解释任何事的动画 |
| `playbooks/responsive-optimization.md` | 五个宽度实测、修溢出与触控、复测 |
| `playbooks/accessibility-audit.md` | 按影响排序的发现与补丁，而不是清单 |

每个条目都是 `src/components/arc/` 下的目录，所以 MCP 与 skill 只读本地文件。
`node ai/build.mjs` 会从 `src/data/catalog.json`、`public/docs/*.md` 与源码重建 `ai/data/index.json` 与 skill 目录；
`node scripts/sync-free.mjs` 用于把注册表来源的那一半与它的公开来源做比对。

逐文件说明见 [docs/SKILLS.md](docs/SKILLS.md)。

### 接手这个仓库

[AGENTS.md](AGENTS.md) 是交接文档：命令、验收门槛、不许为单个条目改动的共享文件、以及本库遵守的 UI 规则。
[ai/README.md](ai/README.md) 记录了各客户端配置与工具契约。

## 一个条目是怎么来的

每个条目都对着录下来的参考渲染维护：

1. **参考** —— `scripts/capture.mjs <slug>` 记录条目 demo 的 DOM、它自己的 CSS 模块与驱动它的 JavaScript。
2. **重建** —— 写成可读的 TypeScript：props、状态机、弹簧参数、ARIA、键盘模型、canvas 渲染、种子数据、断点。
3. **验收** —— `scripts/compare.mjs` 比对两次渲染（像素得分），`scripts/dom-diff.mjs` 走两棵树（路径、标签、盒 ±1px、文本、role、aria），再对每个状态做交互探针。
4. **报告** —— `scripts/report.mjs` 分片跑完全库，写出 [REPORT.md](REPORT.md)。

长时间循环的 demo 在静止窗口里比对（报告里逐条给 `KNOWN_WAIT`），所以循环相位不会被当成一致度差距。`captures/` 是生成物，不入库。

## 工具

| 脚本 | 作用 |
| --- | --- |
| `scripts/capture.mjs <slug> [--kind=block]` | 把 DOM、CSS 与行为录进 `captures/<slug>/` |
| `scripts/compare.mjs <slug>` | 截两次渲染并打印 `diff N% of pixels · score N`；支持 `STABLE=1`、`WAIT=ms`、`--local=` |
| `scripts/dom-diff.mjs <slug>` | 结构级比对；支持 `--struct`、`--tags`、`WAIT=ms` |
| `scripts/report.mjs`、`report-all.sh`、`report-merge.mjs` | 全库一致度报告（分片） |
| `scripts/smoke.mjs` | 每个页面 200、预览挂载、代码页有文件、无控制台错误 |
| `pnpm ai:build` | 重建索引与两个 skill |
| `scripts/sync-free.mjs` | 把注册表来源的条目与公开来源比对 |

## 已知残差

八个条目低于 99.5，且都不是功能缺失：无阻尼旋转（`customer-galaxy`，它跟自己比也只有 ~96）、随机揭示循环（`source-cards`）、实时时钟数字（`revenue-globe`）、17 秒赛跑（`race-bar-chart`）、转盘（`prize-wheel`）、WebGL 流体噪声（`ink-fluid`）、逐格 RNG（`sand-text`）、时钟提前量（`orbit-logos`）。实测数据见
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#known-residues)。

## 许可与来源

本仓库的代码为 MIT，见 [LICENSE](LICENSE)。

视觉语言、组件集合与文档遵循 **Arc**（[uiarc.dev](https://uiarc.dev)）。注册表来源的条目保留上游原文，其余条目是对着参考渲染在本仓库重建的。本仓库不进行任何认证、不绕过访问控制、不包含任何许可证令牌，也不存储任何上游凭据。本项目与 uiarc.dev 无隶属关系；若要在商业产品中使用这套设计语言，请向原作者取得授权以获得支持与更新。见 [NOTICE](NOTICE)。
