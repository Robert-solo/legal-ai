# Legal AI Debate System — 项目文档

> 版本：v1.0　|　更新：2026-05-22　|　仓库：https://github.com/Robert-solo/legal-ai

---

## 一、项目概述

Legal AI Debate System 是一个多智能体法律辩论平台。用户输入案件信息，由 6 个 AI 法律角色按照 6 轮结构化流程展开辩论，最终由 Judge 智能体作出判决并给出结案意见与和解方案。

**核心特性：**
- 6 智能体 × 6 轮辩论，SSE 实时流式输出
- 运行时切换 LLM 提供商（无需重启服务）
- 辩论历史持久化存储（SQLite 数据库）
- 对话记录下载（TXT / JSON）
- 一键管理脚本（启动 / 停止 / 重启 / 健康监控）

---

## 二、技术栈

| 层次 | 技术 |
|------|------|
| 前端框架 | Next.js 14 (App Router) + TypeScript |
| UI 组件 | shadcn/ui + Tailwind CSS + Framer Motion |
| 流程可视化 | React Flow |
| 后端框架 | FastAPI + Uvicorn |
| 数据验证 | Pydantic v2 |
| 数据存储 | SQLite（`backend/debate_history.db`） |
| LLM 接入 | OpenAI / Anthropic / Qwen / 本地 OpenAI-Compatible / Mock |
| 流式通信 | SSE（Server-Sent Events） |

---

## 三、目录结构

```
legal-ai/
├── manage.sh                   # 一键管理脚本
├── .env.example                # 环境变量模板
├── docker-compose.yml          # Docker 编排（可选）
├── design.md                   # 原始设计文档
│
├── backend/
│   ├── main.py                 # FastAPI 入口，所有路由
│   ├── database.py             # SQLite 操作（历史记录）
│   ├── .env                    # 后端环境变量（不入 git）
│   ├── requirements.txt        # Python 依赖
│   ├── agents/                 # 6 个智能体
│   │   ├── base_agent.py       # 基类
│   │   ├── plaintiff_agent.py
│   │   ├── defendant_agent.py
│   │   ├── judge_agent.py
│   │   ├── mediator_agent.py
│   │   ├── evidence_analyst_agent.py
│   │   └── legal_research_agent.py
│   ├── prompts/
│   │   └── agent_prompts.py    # 各角色系统提示词
│   ├── schemas/
│   │   └── debate_schemas.py   # Pydantic 数据模型
│   ├── services/
│   │   ├── config_manager.py   # LLM 配置单例，运行时热切换
│   │   └── llm_service.py      # 多 provider LLM 调用封装
│   └── workflows/
│       └── debate_graph.py     # 辩论流程编排（DebateOrchestrator）
│
└── frontend/
    ├── .env.local              # 前端环境变量（不入 git）
    ├── app/
    │   ├── page.tsx            # 首页
    │   ├── demo/page.tsx       # 实时辩论演示页（核心功能）
    │   ├── debate/[id]/page.tsx # 辩论详情页
    │   ├── architecture/page.tsx
    │   ├── research/page.tsx
    │   └── use-cases/page.tsx
    ├── components/
    │   ├── demo/ProviderSettings.tsx  # LLM 提供商配置 UI
    │   ├── layout/Navbar.tsx
    │   ├── layout/Footer.tsx
    │   └── ui/                        # shadcn/ui 组件
    └── lib/
        ├── api.ts              # 后端 API 调用封装 + SSE 流
        └── history.ts          # 历史记录 CRUD（调用后端 /api/history）
```

---

## 四、智能体与辩论流程

### 6 个智能体

| 角色 | 标识 | 职责 |
|------|------|------|
| Plaintiff | PL（红） | 原告方陈述与论证 |
| Defendant | DF（绿） | 被告方陈述与论证 |
| Evidence Analyst | EA（紫） | 证据分析与可信度评估 |
| Legal Research | LR（青） | 相关法条与判例检索 |
| Mediator | MD（蓝） | 调解方案与和解促进 |
| Judge | JG（金） | 综合判决与最终裁定 |

### 6 轮辩论结构

```
Round 1  OPENING          — 原告 / 被告 开场陈词
Round 2  EVIDENCE         — 证据分析师 + 法律研究员 提交证据
Round 3  CROSS_EXAMINATION — 原告 / 被告 交叉质询
Round 4  ARGUMENTS        — 原告 / 被告 核心论点
Round 5  NEGOTIATION      — 调解员介入，提出和解方案
Round 6  JUDGMENT         — 法官综合裁定，给出判决
```

每轮每个智能体输出：论点（argument）、法律依据（legal_basis）、使用证据（evidence_used）、置信度（confidence 0~1）。

---

## 五、API 接口

**Base URL：** `http://localhost:8001`  
**交互文档：** `http://localhost:8001/docs`

### 健康检查
```
GET  /api/health
→ {"status":"healthy","service":"Legal AI Debate System","version":"1.0.0"}
```

### 辩论接口
```
POST /api/debate/start        注册案件，返回 case_id
POST /api/debate/run          同步执行完整辩论，返回 DebateResult
POST /api/debate/stream       SSE 流式辩论（前端主要使用此接口）
GET  /api/debate/{case_id}    查询已完成的辩论（内存缓存，重启丢失）
```

### 历史记录接口（SQLite 持久化）
```
GET    /api/history            获取所有历史记录（最新 50 条）
POST   /api/history            保存一条记录（body: DebateRecord JSON）
DELETE /api/history/{id}       删除指定记录
DELETE /api/history            清空所有记录
```

### LLM 配置接口
```
GET  /api/config               获取当前 LLM 配置
POST /api/config               更新配置（运行时生效，无需重启）
POST /api/config/models        查询指定 provider 的可用模型列表
```

### 示例案件
```
GET  /api/sample-cases         返回 3 个内置示例案件
```

### SSE 事件格式
```
data: {"type":"stream_start",  "case_id":"..."}
data: {"type":"agent_start",   "round":1, "round_type":"OPENING", "role":"PLAINTIFF"}
data: {"type":"agent_response","round":1, "round_type":"OPENING", "role":"PLAINTIFF",
       "position":"...", "argument":"...", "legal_basis":[...],
       "evidence_used":[...], "confidence":0.82, "timestamp":"..."}
data: {"type":"round_complete","round":1, "summary":"..."}
data: {"type":"debate_complete","case_id":"...", "winner":"...",
       "confidence":0.76, "judgment":"...", "settlement":"..."}
data: {"type":"error",         "message":"..."}
```

---

## 六、数据模型

### DebateRecord（历史记录，存 SQLite）
```typescript
{
  id: string             // UUID，来自 backend case_id
  case_title: string
  case_type: "CIVIL" | "CRIMINAL" | "COMMERCIAL" | "FAMILY"
  plaintiff: string
  defendant: string
  jurisdiction: string
  winner: string
  confidence: number     // 0~1
  judgment: string
  settlement: string | null
  round_count: number
  agent_count: number
  created_at: string     // ISO 8601
  responses: AgentResponse[]  // 完整对话记录
}
```

### AgentResponse
```typescript
{
  role: string           // PLAINTIFF | DEFENDANT | JUDGE | ...
  position: string       // 角色立场描述
  argument: string       // 论点全文
  legal_basis: string[]  // 引用法条
  evidence_used: string[]
  confidence: number
  round: number
  round_type: string
}
```

---

## 七、LLM 提供商配置

| Provider | 标识 | 需要配置 |
|----------|------|----------|
| Mock（内置） | `mock` | 无需 API Key，开箱即用 |
| OpenAI | `openai` | `OPENAI_API_KEY` |
| Anthropic Claude | `anthropic` | `ANTHROPIC_API_KEY` |
| Qwen / 阿里云 | `qwen` | `DASHSCOPE_API_KEY` |
| CodexZH | `codexzh` | API Key + Base URL |
| 本地 OpenAI-Compatible | `local` | Base URL（Key 可选） |
| 自定义 | `custom` | Base URL + API Key |

**配置方式一：** 修改 `backend/.env` 文件后重启服务

**配置方式二：** 在前端 Demo 页 → Provider Settings → 选择提供商 → 输入 Key → Apply（实时生效，无需重启）

**配置方式三：** 直接 POST JSON 配置到 `/api/config`

---

## 八、环境变量

### backend/.env
```bash
LLM_PROVIDER=mock          # 启动时默认 provider

OPENAI_API_KEY=
ANTHROPIC_API_KEY=
DASHSCOPE_API_KEY=

# 可选覆盖
# OPENAI_MODEL=gpt-4o
# ANTHROPIC_MODEL=claude-sonnet-4-6
# QWEN_MODEL=qwen-max
# CODEXZH_BASE_URL=https://api.codexzh.com/v1
# CODEXZH_API_KEY=
# LOCAL_BASE_URL=http://192.168.31.176:19527/v1
```

### frontend/.env.local
```bash
NEXT_PUBLIC_API_URL=http://localhost:8001
```

> 生产部署（HTTPS）时，前端通过反向代理访问后端（如 Nginx 将 `/api` 转发到 `:8001`），`NEXT_PUBLIC_API_URL` 填本地地址，`history.ts` / `api.ts` 会自动在 HTTPS 环境下使用相对路径。

---

## 九、服务管理（manage.sh）

```bash
# 首次使用
chmod +x manage.sh

./manage.sh start              # 启动后端 + 前端
./manage.sh stop               # 停止所有
./manage.sh restart            # 重启所有
./manage.sh status             # 查看状态 + 数据库记录数
./manage.sh health             # 持续监控，宕机自动重启（每 10s）
./manage.sh health 30          # 每 30s 检查一次
./manage.sh logs               # 实时查看全部日志
./manage.sh logs backend       # 只看后端日志
./manage.sh logs frontend      # 只看前端日志
./manage.sh build              # 生产构建（构建后 start 自动用 next start）
```

**端口配置（可覆盖）：**
```bash
BACKEND_PORT=8001 FRONTEND_PORT=3001 ./manage.sh start
```

**日志位置：**
```
logs/backend.log
logs/frontend.log
```

---

## 十、本地启动（手动）

```bash
# 后端
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8001 --reload

# 前端（新终端）
cd frontend
npm install
npm run dev -- --port 3001
```

**访问地址：**
- 前端：http://localhost:3001
- 后端 API：http://localhost:8001
- API 文档：http://localhost:8001/docs

---

## 十一、生产部署要点

1. **构建前端**：`./manage.sh build`，然后 `NODE_ENV=production ./manage.sh start`
2. **Nginx 反向代理**（HTTPS 部署必须）：
   ```nginx
   location /api/ { proxy_pass http://127.0.0.1:8001; }
   location /     { proxy_pass http://127.0.0.1:3001; }
   ```
3. **数据库备份**：`backend/debate_history.db` 直接复制即可备份
4. **密钥安全**：`.env` 和 `.env.local` 已在 `.gitignore` 中，不会提交

---

## 十二、已知限制

| 项目 | 说明 |
|------|------|
| `/api/debate/{case_id}` | 辩论结果存内存，服务重启后丢失（历史记录不受影响，存 SQLite） |
| 历史记录上限 | 每次查询最多返回 50 条，超出按时间截断 |
| 并发辩论 | 未实现请求队列，高并发下 LLM 调用可能超时 |
| Mock 模式 | 使用固定模板回答，不受案件内容影响，仅用于测试 |
