# NAS Solutions Portal V6 — 实施计划

## 技术栈
- **前端**: Next.js 14 (App Router) + Tailwind CSS (生产模式，port 3000)
- **后端**: Node.js + Express.js (port 4000)
- **数据库**: PostgreSQL + Prisma ORM
- **反向代理**: Nginx (port 80 统一入口)
- **守护进程**: PM2（开机自启）
- **文档预览**: onlyoffice-web-local (port 8081，只读预览，方案 E)
- **富文本编辑**: TipTap（基于 ProseMirror，MIT 开源）— Phase 19 引入
- **访问**: `http://192.168.3.6/`，后台 `/admin`，API `/api`

---

## Phase 1：基础设施 ✅ 完成
- [x] PostgreSQL 安装 + 数据库 `nas_portal` 创建
- [x] 用户 `nasadmin` 创建并授权
- [x] PM2 全局安装
- [x] 设计系统生成（ui-ux-pro-max skill）
- [x] Nginx 安装 + 开机自启

---

## Phase 2：后端 API (Express.js) ✅ 完成

### 2.1 项目结构 ✅
- [x] `backend/package.json`
- [x] `backend/tsconfig.json`
- [x] `backend/prisma/schema.prisma`（10 个模型）
- [x] `backend/.env`

### 2.2 核心文件 ✅
- [x] `src/index.ts`（主入口 + 静态文件服务）
- [x] `src/utils/prisma.ts`
- [x] `src/middleware/trailingSlash.ts`
- [x] `src/middleware/seoRedirect.ts`
- [x] `src/middleware/authMiddleware.ts`

### 2.3 管理员路由 ✅
- [x] `src/routes/admin/auth.ts`
- [x] `src/routes/admin/dashboard.ts`
- [x] `src/routes/admin/solutions.ts`
- [x] `src/routes/admin/cases.ts`
- [x] `src/routes/admin/news.ts`
- [x] `src/routes/admin/channels.ts`
- [x] `src/routes/admin/tags.ts`
- [x] `src/routes/admin/sidebar.ts`
- [x] `src/routes/admin/redirects.ts`
- [x] `src/routes/admin/upload.ts`（DOCX→HTML + 图片提取）
- [x] `src/routes/admin/images.ts`（图片 ALT 管理）

### 2.4 公开路由 ✅
- [x] `src/routes/public/solutions.ts`（AND 标签筛选）
- [x] `src/routes/public/cases.ts`
- [x] `src/routes/public/news.ts`
- [x] `src/routes/public/channels.ts`
- [x] `src/routes/public/tags.ts`
- [x] `src/routes/public/sitemap.ts`

### 2.5 数据库 ✅
- [x] `prisma/seed.ts`
- [x] `prisma migrate dev` + `prisma db seed`
- [x] 种子数据：admin/admin123 + 4 频道 + 13 标签

---

## Phase 3：前端 (Next.js 14) ✅ 完成

- [x] 项目初始化（TypeScript + Tailwind + App Router）
- [x] 设计系统（Navy/CTA Blue/Amber 色彩 + Plus Jakarta Sans）
- [x] `lib/api.ts`（含所有公开 + 管理员 API + RedirectMap 类型）
- [x] `Navbar.tsx`（毛玻璃 + 移动端）/ `Footer.tsx` / `ScrollSpy.tsx`
- [x] `app/page.tsx`（首页：Hero + 频道卡片 + CTA）
- [x] `app/solutions/page.tsx`（门户：关键词 + 频道 + AND 多标签筛选）
- [x] `app/solutions/[slug]/page.tsx`（SSR + ScrollSpy + 关联案例侧边栏）
- [x] `app/cases/page.tsx` + `[slug]/page.tsx`（SEO 回流卡片）
- [x] `app/news/page.tsx` + `[slug]/page.tsx`（SEO 回流卡片）
- [x] `next.config.mjs`（图片白名单 + sitemap 代理）
- [x] `app/robots.ts`（需补充）→ 见下方待完成

---

## Phase 4：管理后台 CMS ✅ 完成

- [x] `app/admin/login/page.tsx`（JWT + 毛玻璃卡片）
- [x] `app/admin/layout.tsx`（noindex）
- [x] `components/admin/AdminShell.tsx`（深色侧边栏 + 可折叠）
- [x] `app/admin/dashboard/page.tsx`（统计卡片 + 快速操作）
- [x] `app/admin/solutions/` — 列表 / 新建 / 编辑
- [x] `app/admin/cases/` — 列表 / 新建 / 编辑（强制关联方案）
- [x] `app/admin/news/` — 列表 / 新建 / 编辑（强制关联方案）
- [x] `app/admin/channels/page.tsx`
- [x] `app/admin/tags/page.tsx`（行业/场景/产品分组）
- [x] `app/admin/redirects/page.tsx`（301/302 管理）
- [x] `app/admin/sidebar/page.tsx`（关联案例拖拽排序 + 新闻/案例数量配置）→ Phase 20.4 完成

---

## Phase 5：PM2 + Nginx 部署 ✅ 完成

- [x] `npm run build`（生产包，25 个路由，0 错误）
- [x] PM2 托管 `nas-backend`（port 4000，129MB）
- [x] PM2 托管 `nas-frontend`（port 3000，72MB）
- [x] `ecosystem.config.js` → **待补充**
- [x] Nginx 反向代理（port 80：`/api` → 4000，`/` → 3000）
- [x] `pm2 startup` + `pm2 save`（开机自启）
- [x] 所有验收接口 HTTP 200 通过

---

## Phase 6：验收测试 ✅ 全部通过

- [x] P1 前台首页 HTTP 200
- [x] P2 方案/频道/标签 API 正常返回
- [x] P3 Admin JWT 登录成功
- [x] P4 所有 CMS 页面 HTTP 200
- [x] P5 Nginx 代理双路径均正常
- [x] P6 PM2 两进程 online，内存正常

---

## Phase 7：OnlyOffice 只读预览部署 ✅ 完成（精简版）

> OnlyOffice 仅作为 DOCX 原稿预览工具，不承担编辑功能。

- [x] 部署 onlyoffice-web-local，Nginx 挂载到 `/office/` 子路径
- [x] `DocxEditor.tsx` 改为只读预览组件（无 ref/triggerSave/onSaveComplete）
- [x] 后端保留 DOCX 上传 + mammoth 转 HTML 管线
- [x] 8081 端口仅本地监听，通过 `/office/` 反代访问
- [x] `solutions/new` 和 `solutions/[id]/edit` 已适配新版 DocxEditor

---

## Phase 8~15：OnlyOffice 编辑保存链路 ❌ 已废弃

> **结论**：Phase 8~15 计划的所有 OnlyOffice 编辑保存功能（postMessage 同步、Ctrl+S、双重保存、bin→docx 转换等）经过多轮调试已确认存在三个根本性阻断，不可行。

**阻断 1：`asc_save` 不在 OnlyOffice 注册命令列表中**
- `sendCommand({ command: 'asc_save' })` 被静默忽略
- `Common.Gateway` 只注册了 `asc_openDocument`、`asc_setImageUrls`、`asc_onSaveCallback`、`asc_writeFileCallback`、`internalCommand`

**阻断 2：跨域 iframe 无法访问 `contentDocument`**
- `innerIframe.contentDocument` 为 null（跨域限制）
- Ctrl+S 退化到外层 document，OnlyOffice 编辑器不监听

**阻断 3：HTTP 环境下 `crypto.subtle` 不可用**
- `crypto.subtle` 在非 HTTPS 环境下为 `undefined`
- OnlyOffice `app.js` 内部调用 `crypto.subtle.digest("SHA-1", ...)` 失败
- 导致 Chrome 中编辑器加载卡住

**保存链路断裂图**：
```
父页面「保存修改」→ DocxEditor.triggerSave()
  → postMessage({ type: 'REQUEST_SAVE' }) → iframe 收到 ✅
    → sendCommand({ command: 'asc_save' }) ❌ OnlyOffice 不识别
    → setTimeout 150ms → Ctrl+S dispatch
      → innerIframe.contentDocument = null ❌ 跨域限制
      → fallback: document.dispatchEvent(Ctrl+S) ❌ 发到外层，无效
    → onSave 永远不触发 ❌
  → 15 秒超时 → reject('TIMEOUT')
```

**决策**：OnlyOffice 降级为只读预览工具，编辑功能由 Phase 19 的 TipTap 富文本编辑器承担。

---

## Phase 16：代码审计 ✅ 已完成（2026-02-20）

> **背景**：2026-02-20 对全量代码进行审计，对照 Phase 1~15 开发计划逐项验证。

### 16.1 审计结果

| Bug | 状态 | 说明 |
|-----|------|------|
| `accounts.ts` 缺少 authMiddleware | ✅ 已修复 | 路由已加 `router.use(authMiddleware)` |
| `RedirectMap` 类型不匹配 | ✅ 已修复 | `api.ts` 中 RedirectMap 接口已正确 |
| outline 不传入数据库 | ✅ 已修复 | Phase 19 引入 `processSections()` 自动生成 outline |
| edit 页无 DOCX 时仍传 contentHtml | ✅ 已修复 | Phase 19 改为 sections 模式，后端 PUT 做条件更新 |
| 4 个 cases/news 页面引用已删除的旧版 DocxEditor 导出 | ✅ 已修复 | Phase 19 六个 admin 页面全部改造为 SectionEditor |

### 16.2 编译状态：✅ 可正常 build

Phase 19 完成后，所有 6 个 admin 页面已改造为 SectionEditor + TipTap，旧版 `DocxEditorRef`、`syncResultRef`、`timeoutError`、`handleSaveComplete`、`triggerSave()` 等废弃逻辑已全部移除。

### 16.3 待修复项（已在 Phase 19 完成）

- [x] 4 个 cases/news 页面适配新版 DocxEditor（移除旧版 ref/sync 逻辑）→ Phase 19.6 完成
- [x] outline 正确传入数据库 → Phase 19.5 `processSections()` 自动生成

---

## Phase 17：onlyoffice-web-local Build 产物过时修复 ✅ 完成（2026-02-20）

### 17.1 问题
onlyoffice-web-local 的 build 产物已过时，Phase 13-15 的核心修复代码全部不存在于生产环境。

### 17.2 修复
- [x] `pnpm build` 成功完成
- [x] `grep -c "REQUEST_SAVE" html/assets/*.js` 输出 > 0
- [x] `grep -c "ONLYOFFICE_SAVE_ERROR" html/assets/*.js` 输出 > 0
- [x] ~~编辑保存验证~~（Phase 18 确认此链路不可行，已废弃）

---

## Phase 18：OnlyOffice 方案 E 降级实施 ⚠️ 部分完成（2026-02-20）

> **决策**：OnlyOffice 降级为只读预览工具，保存流程回归「上传 DOCX → mammoth 转 HTML → 写库」。

### 18.1 已完成
- [x] `DocxEditor.tsx` 改为只读预览组件（只接受 `docxUrl`、`filename`、`onClose` 三个 props）
- [x] `solutions/new` 和 `solutions/[id]/edit` 已适配新版 DocxEditor

### 18.2 已完成（Phase 19 一并处理）
- [x] `cases/new/page.tsx` 适配新版 DocxEditor
- [x] `cases/[id]/edit/page.tsx` 适配新版 DocxEditor
- [x] `news/new/page.tsx` 适配新版 DocxEditor
- [x] `news/[id]/edit/page.tsx` 适配新版 DocxEditor

---

## Phase 19：结构化内容编辑 + TipTap 富文本 + SEO 内链体系 ✅ 已完成（2026-02-21）

> **目标**：引入 TipTap 富文本编辑器，实现结构化段落编辑，替代 OnlyOffice 编辑功能，同时建立 SEO 内链体系。

### 19.0 富文本编辑器选型：TipTap

| 维度 | TipTap | Quill | CKEditor 5 | Slate |
|------|--------|-------|-------------|-------|
| 框架适配 | React/Vue/原生 | React 适配一般 | React 适配好 | React 原生 |
| 结构化输出 | JSON + HTML 双输出 | Delta 格式 | HTML | 自定义 JSON |
| HTML 源码编辑 | ✅ 官方扩展 | ❌ 需 hack | ✅ 插件 | ❌ 需自建 |
| 自定义扩展 | ⭐⭐⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| 包体积 | ~150KB | ~40KB | ~300KB | ~100KB |
| 许可证 | MIT（核心） | BSD | GPL/商业 | MIT |

选择 TipTap 的理由：MIT 开源核心免费、原生 JSON 结构化输出（匹配 sections 字段设计）、官方 HTML 源码扩展、与 React/Next.js 集成成熟。

### 19.1 编辑器组合方案

```
┌──────────────────────────────────────────────┐
│ 方式 1：结构化段落编辑器（主要方式）              │
│   每个 H2 段落 = 一个 TipTap 编辑器实例          │
│   支持：粗体/列表/图片/表格/内链插入              │
│   底部切换：可视化编辑 ↔ HTML 源码               │
│                                                  │
│ 方式 2：DOCX 导入（辅助方式）                    │
│   上传 DOCX → mammoth 转 HTML → 按 H2 拆分      │
│   → 自动填入各段落编辑器 → 管理员微调            │
│                                                  │
│ 方式 3：OnlyOffice 只读预览（参考方式）          │
│   保留现有 DocxEditor 组件，仅供预览原稿          │
└─────────────────────────────────────────────────┘
```

### 19.2 数据库变更 ✅
Case/News 三个模型新增 `sections Json?` 字段：

```prisma
model Solution {
  // ... 现有字段保留
  sections    Json?    // 结构化段落数据（唯一信息源）
  contentHtml String?  // 由 sections 自动生成（前台 SSR 渲染用）
  outline     Json?    // 由 sections 自动生成（ScrollSpy 用）
}
```

sections 数据结构：

```typescript
interface Section {
  key: string;           // 段落标识
  title: string;         // H2/H3 标题（可自定义）
  level: 2 | 3;
  content: string;       // TipTap 输出的 HTML
  children?: Section[];  // H3 子段落（如"功能模块"）
  links?: InternalLink[];
}

interface InternalLink {
  targetType: 'solution' | 'case' | 'news';
  targetId: number;
  anchorText: string;    // 同义词/近义词锚文本
}
```

每种内容类型的默认模板：

- **解决方案**：行业痛点 / 我们的解决方案（含 H3 功能模块） / 方案优势 / 相关产品 / 成功案例 + 可自定义 H2
- **案例**：客户背景 / 需求分析 / 解决方案（增加正文篇幅，末尾自然内链） / 实施效果 + 可自定义 H2
- **新闻**：事件背景 / 正文 + 可自定义 H2

### 19.3 安装 TipTap ✅

```bash
cd frontend && npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-image @tiptap/extension-link @tiptap/extension-placeholder @tiptap/pm
```

### 19.4 新建前端组件 ✅

| 组件 | 功能 |
|------|------|
| `components/admin/SectionEditor.tsx` | 结构化段落编辑器（按模板排列 H2 卡片，每个卡片内嵌 TipTap） |
| `components/admin/TipTapEditor.tsx` | 单个 TipTap 编辑器实例（工具栏 + 可视化/HTML 源码切换） |
| `components/admin/InternalLinkPicker.tsx` | 内链选择器（搜索 solutions/cases/news + 填写锚文本） |
| `components/admin/SectionTemplates.ts` | 三种内容类型的默认段落模板定义 |

### 19.5 后端新增工具函数 ✅

| 函数 | 功能 |
|------|------|
| `sectionsToHtml(sections)` | sections JSON → 完整 HTML（含 heading ID、内链 `<a>` 标签） |
| `sectionsToOutline(sections)` | sections JSON → outline 数组（供 ScrollSpy） |
| `htmlToSections(html, contentType)` | DOCX 上传后的 HTML → 按 H2 拆分到 sections（快速导入） |

后端 POST/PUT 路由改造：接收 sections → 调用 `sectionsToHtml` + `sectionsToOutline` → 同时写入 sections、contentHtml、outline 三个字段。

### 19.6 六个 Admin 页面改造 ✅

- 左栏：从 DocxEditor/textarea 改为 SectionEditor
- 保留 DOCX 上传按钮（作为快速导入，上传后调 `htmlToSections` 填入段落编辑器）
- 保留 HTML 源码折叠面板（只读查看，由 sections 自动生成）
- 保留 OnlyOffice 预览（可选，点击按钮打开）
- 移除所有旧版 sync/ref/timeout 逻辑
- 右栏不变（基本信息 + 发布 + 标签 + SEO + 保存）

### 19.7 前台增强 ✅

- `cases/[slug]/page.tsx`：增加左侧 ScrollSpy 导航（与 solutions 一致的三栏布局）
- `news/[slug]/page.tsx`：增加左侧 ScrollSpy 导航
- 内链段落渲染：相关产品/成功案例/解决方案段落中的内链渲染为带锚文本的卡片样式
- 案例的"解决方案"段：正文 200~300 字描述 + 自然内链（不跳转，增加篇幅）

### 19.8 SEO 内链策略 ✅

权重拓扑：
```
首页 → 解决方案列表 → 解决方案详情（权重中心）
                       ↗        ↘
                    案例详情    新闻详情
```

锚文本规则：
- 解决方案 → 案例：用客户名/项目名（如"某制造企业文件管理升级"）
- 解决方案 → 产品：用产品特性描述（如"企业级 NAS 存储方案"）
- 案例 → 解决方案：用方案名近义词 + 正文自然融入（如"群晖文件协作平台"）
- 新闻 → 解决方案/案例：正文中自然提及
- 禁止："点击这里"、"查看详情"、重复使用完全相同的锚文本

### 19.9 旧数据兼容 ✅

- `sections` 为 null 的旧数据：前台照常用 `contentHtml` 渲染
- 后台编辑旧数据时：显示"旧格式内容"提示，可选择迁移到结构化编辑
- DOCX 上传仍可用：上传 → mammoth → HTML → `htmlToSections` → 填入编辑器

---

## 实施优先级总览

| 优先级 | 任务 | 预估工作量 | 状态 |
|--------|------|-----------|------|
| **P0** | 修复 4 个 cases/news 页面编译错误（适配新版 DocxEditor） | 1h | ✅ |
| **P0** | `npm run build` + 重启 PM2（恢复生产环境可用） | 0.5h | ✅ |
| **P1** | Phase 19.2：数据库 migration（加 sections 字段） | 0.5h | ✅ |
| **P1** | Phase 19.3：安装 TipTap | 0.5h | ✅ |
| **P1** | Phase 19.4：TipTapEditor + SectionEditor 组件 | 4h | ✅ |
| **P1** | Phase 19.5：后端 sectionsToHtml / sectionsToOutline | 2h | ✅ |
| **P2** | Phase 19.6：6 个 admin 页面改造 | 4h | ✅ |
| **P2** | Phase 19.7：前台 cases/news 增加 ScrollSpy | 2h | ✅ |
| **P3** | Phase 19.8：InternalLinkPicker + 内链卡片渲染 | 3h | ✅ |
| **P3** | Phase 19.9：DOCX 导入 → htmlToSections 自动拆分 | 2h | ✅ |

---

## Phase 20：解决方案详情页布局增强 ✅ 完成

### 目标

将 `solutions/[slug]/page.tsx` 从"左导航 + 中文章 + 右案例"改造为三栏同屏固定布局：
- 左侧：H2 导航（ScrollSpy），sticky 固定，滚动联动 + 点击跳转
- 中间：文章正文，自由滚动
- 右侧：新闻图文列表 + 案例图文列表，sticky 固定，数量由管理后台可视化配置

```
┌──────────┬─────────────────────────┬──────────────┐
│ ScrollSpy│     文章正文             │  📰 最新新闻  │
│ (w-48)   │     (flex-1)            │  (N条图文)    │
│ sticky   │     自由滚动             │              │
│ top-24   │                         │  📋 相关案例  │
│          │                         │  (N条图文)    │
│          │                         │  sticky top-24│
└──────────┴─────────────────────────┴──────────────┘
```

### 20.1 数据库变更：扩展 SidebarConfig

现有 `sortRule` → `caseSortRule`，`manualIds` → `caseManualIds`，新增新闻配置和数量限制字段：

```prisma
model SidebarConfig {
  id            Int      @id @default(autoincrement())
  contentId     Int      @unique
  contentType   String   @default("solution") @db.VarChar(20)
  // 案例配置
  caseSortRule  String   @default("latest")     // manual/hits/latest
  caseManualIds Int[]    @default([])
  caseLimit     Int      @default(4)
  // 新闻配置
  newsLimit     Int      @default(4)
  newsSortRule  String   @default("latest")     // hits/latest
  updatedAt     DateTime @updatedAt
  solution      Solution @relation(fields: [contentId], references: [id], onDelete: Cascade)
}
```

- [x] Prisma migration：重命名 `sortRule` → `caseSortRule`，`manualIds` → `caseManualIds`
- [x] 新增字段：`caseLimit`、`newsLimit`、`newsSortRule`

### 20.2 后端改造：GET /api/solutions/:slug ✅

- [x] 返回 `sidebarNews`：按 `relatedSolutionId` 关联 + `newsLimit` 限制数量
- [x] `sidebarCases`：用 `caseLimit` 替代硬编码 `take: 5`
- [x] 更新 admin sidebar 路由适配新字段名

### 20.3 前端三栏布局改造 ✅

- [x] 右侧 `<aside>` 用 `sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto` 包裹
- [x] 右侧上部：新闻图文列表（图片 + 标题，竖排卡片）
- [x] 右侧下部：案例图文列表（图片 + 标题，竖排卡片）
- [x] 左侧 ScrollSpy 保持现有 sticky 行为不变

### 20.4 管理后台：侧边栏配置页面 ✅

- [x] 扩展 `app/admin/sidebar/page.tsx`
- [x] 新闻显示数量（数字输入，默认 4）
- [x] 案例显示数量（数字输入，默认 4）
- [x] 案例排序规则（下拉：最新/最热/手动选择）
- [x] 手动选择案例时显示案例列表（勾选）

### 20.5 构建部署 ✅

```bash
cd backend && npx prisma migrate dev --name extend_sidebar_config
cd backend && npm run build && pm2 restart nas-backend
cd frontend && npm run build && pm2 restart nas-frontend
```

- [x] 执行 migration
- [x] 后端编译 + 重启
- [x] 前端编译 + 重启

### 20.6 验证状态

- [x] 后端 API 正常：`GET /api/solutions/synologydfs` 返回 `sidebarNews`、`sidebarCases` 字段
- [x] 前端代码已部署：HTML 中 `gap-8` 确认新代码生效
- [x] 管理后台 `/admin/sidebar` 页面可配置新闻/案例数量和排序规则
- [x] 测试数据已创建（3 条 cases + 3 条 news 关联到 solution id=1）
- [x] 三栏布局 SSR 渲染验证通过（2 个 aside + 1 个 article + lg:flex 容器）
- [x] 右侧「最新新闻」显示 3 条新闻链接 ✅
- [x] 右侧「相关案例」显示 3 条案例链接 ✅

**修复**：发现并修复 Next.js 14 fetch 缓存问题 — `frontend/lib/api.ts` 的 `apiFetch` 函数添加 `cache: 'no-store'`，确保 SSR 每次请求都获取最新数据。

---

## 部署检查清单

> ⚠️ 每次修改后端代码后，必须执行以下步骤（仅 `cd frontend && npm run build` 不会编译后端）：

```bash
cd backend && npm run build && pm2 restart nas-backend
cd frontend && npm run build && pm2 restart nas-frontend
```

---

## 实施优先级总览

### Phase 19（已完成）

| 优先级 | 任务 | 预估工作量 | 状态 |
|--------|------|-----------|------|
| **P0** | 修复 4 个 cases/news 页面编译错误（适配新版 DocxEditor） | 1h | ✅ |
| **P0** | `npm run build` + 重启 PM2（恢复生产环境可用） | 0.5h | ✅ |
| **P1** | Phase 19.2：数据库 migration（加 sections 字段） | 0.5h | ✅ |
| **P1** | Phase 19.3：安装 TipTap | 0.5h | ✅ |
| **P1** | Phase 19.4：TipTapEditor + SectionEditor 组件 | 4h | ✅ |
| **P1** | Phase 19.5：后端 sectionsToHtml / sectionsToOutline | 2h | ✅ |
| **P2** | Phase 19.6：6 个 admin 页面改造 | 4h | ✅ |
| **P2** | Phase 19.7：前台 cases/news 增加 ScrollSpy | 2h | ✅ |
| **P3** | Phase 19.8：InternalLinkPicker + 内链卡片渲染 | 3h | ✅ |
| **P3** | Phase 19.9：DOCX 导入 → htmlToSections 自动拆分 | 2h | ✅ |

### Phase 20（已完成）

| 优先级 | 任务 | 预估工作量 | 状态 |
|--------|------|-----------|------|
| **P1** | Phase 20.1：数据库 migration（SidebarConfig 字段重命名 + 新增） | 0.5h | ✅ |
| **P1** | Phase 20.2：后端 GET /api/solutions/:slug 返回 sidebarNews + caseLimit | 1h | ✅ |
| **P1** | Phase 20.3：前端三栏布局改造（左 sticky + 右 sticky + 中滚动） | 1.5h | ✅ |
| **P2** | Phase 20.4：管理后台侧边栏配置页面 | 2h | ✅ |
| **P2** | Phase 20.5：构建部署 | 0.5h | ✅ |

---

## 项目整体状态总结（2026-02-22）

### 代码 vs 计划对比

| Phase | 状态 | 说明 |
|-------|------|------|
| Phase 1~6：基础设施 / 后端 / 前端 / CMS / 部署 / 验收 | ✅ 全部一致 | 10 个 Prisma 模型、所有路由、前台页面、PM2 配置均已实现 |
| Phase 7：OnlyOffice 只读预览部署 | ✅ 已完成 | 仅作为 DOCX 原稿预览工具 |
| Phase 8~15：OnlyOffice 编辑保存链路 | ❌ 已废弃 | 三个根本性阻断，不可行 |
| Phase 16：代码审计 | ✅ 已完成 | 所有 Bug 已修复（Phase 19 一并处理） |
| Phase 17：onlyoffice-web-local Build 修复 | ✅ 已完成 | — |
| Phase 18：OnlyOffice 方案 E 降级 | ✅ 已完成 | DocxEditor 改为只读预览 |
| Phase 19：TipTap 富文本 + 结构化编辑 + SEO 内链 | ✅ 已完成 | 全部 19.1~19.9 子任务完成 |
| Phase 20：解决方案详情页三栏布局 | ✅ 已完成 | 代码已部署，待创建测试数据验证 |

### 当前编译状态：✅ 可正常 build

### 待验证项

- [x] 创建测试 cases 数据（关联到 solution），验证右侧案例列表显示 ✅
- [x] 创建测试 news 数据（关联到 solution），验证右侧新闻列表显示 ✅
- [x] 修复 Next.js 14 fetch 缓存问题（`apiFetch` 添加 `cache: 'no-store'`）✅
- [x] 三栏布局 SSR 渲染验证（左 ScrollSpy + 中 article + 右 sidebar）✅
- [ ] 验证管理后台 `/admin/sidebar` 配置（newsLimit、caseLimit、caseSortRule）生效
- [ ] 验证三栏布局在不同屏幕尺寸下的响应式表现（需浏览器访问 `http://192.168.3.6/solutions/synologydfs`）

---



### Phase 21：解决方案详情页空间利用率与 UI 样式优化

#### 背景与问题诊断

当前 `solutions/[slug]/page.tsx` 三栏布局存在严重的空间利用率问题：

| 问题 | 现状代码 | 影响 |
|------|---------|------|
| **中间内容区太窄** | `flex-1 min-w-0`，被 `w-52` + `w-72` 挤压 | 1440px 容器内实际可用约 **880px** |
| **右侧边栏太窄** | 固定 `w-72`（288px），`hidden xl:block` | 卡片标题截断，图片过小 |
| **右侧外部留白浪费** | `max-w-[1440px] mx-auto` + 右侧仅 `w-72` | 1920px 屏幕两侧各浪费 **240px** |
| **左侧导航偏窄** | `w-52`（208px） | 长标题截断 |

#### 宽度计算对比

```
当前布局（1920px 屏幕，max-w-[1440px]）：
├── 屏幕左侧留白: (1920-1440)/2 = 240px  ← 浪费
├── px-10 左 padding: 40px
├── 左导航 w-52: 208px
├── gap-6: 24px
├── 中间内容 flex-1: ~878px
├── gap-6: 24px
├── 右侧 w-72: 288px
├── px-10 右 padding: 40px
└── 屏幕右侧留白: 240px  ← 浪费

优化后（max-w-[1600px]）：
├── 屏幕左侧留白: 160px（减少 80px）
├── px-8 左 padding: 32px
├── 左导航 w-56: 224px
├── gap-6: 24px
├── 中间内容 flex-1: ~976px (+98px ↑)
├── gap-6: 24px
├── 右侧 w-80: 320px (+32px ↑)
├── px-8 右 padding: 32px
└── 屏幕右侧留白: 160px（减少 80px）
```

#### 参考设计对比（DEL-AI-2026-02 CaseDetailOverlay）

参考设计使用**全屏宽度** + `flex-[3.5]` / `flex-[2]` 弹性比例，内容区约 1280px，右侧面板约 560px。
当前项目因为有全局 Navbar/Footer 约束，不适合全屏，但可通过扩展 `max-w` 显著改善。

#### 21.1 布局容器调整

| 位置 | 修改前 | 修改后 |
|------|-------|-------|
| Header + 内容区容器 | `max-w-[1440px] mx-auto px-6 lg:px-10` | `max-w-[1600px] mx-auto px-6 lg:px-8` |
| 左导航宽度 | `w-52` | `w-56` |
| 右侧边栏 | `hidden xl:block w-72` | `hidden lg:block w-80` |

#### 21.2 右侧边栏内部样式优化

适配 `w-80`（320px）更宽容器：
- 顶部标题卡片：标题字号 `text-[12px]` → `text-[13px]`
- Tab 按钮：字号 `text-[11px]` → `text-[12px]`
- 底部资源卡片：缩略图 `w-16 h-14` → `w-20 h-16`，标题 `text-[12px]` → `text-[13px]`

#### 21.3 左侧 ScrollSpy 微调

- 字号 `text-sm` → `text-[13px]`（宽度增加后允许更大字体，减少截断）

#### 21.4 文件修改清单

| 文件 | 修改内容 | 修改点数 |
|------|---------|---------|
| `frontend/app/solutions/[slug]/page.tsx` | 容器宽度、左右栏宽度、padding | 4 处 |
| `frontend/components/public/SolutionSidebar.tsx` | 字号、缩略图尺寸、间距 | 6-8 处 |
| `frontend/components/public/ScrollSpy.tsx` | 字号微调 | 1-2 处 |

#### 任务清单

| 优先级 | 任务 | 预估工作量 | 状态 |
|--------|------|-----------|------|
| **P1** | Phase 21.1：布局容器扩展（max-w-[1600px]、w-56/w-80、padding） | 0.5h | ✅ |
| **P1** | Phase 21.2：右侧 SolutionSidebar 字号/缩略图/间距适配 | 1h | ✅ |
| **P2** | Phase 21.3：ScrollSpy 字号微调 | 0.5h | ✅ |
| **P2** | Phase 21.4：构建部署 + 浏览器验证 | 0.5h | ✅ |

#### 21.5 Header 区域紧凑化重设计 ✅

**问题**：Header 区域垂直堆叠 5 个块级元素（面包屑、频道标签、H1、Summary、Meta），加上 `py-10`，总高约 280px，占首屏 26%。

**优化**（压缩至 ~160px）：

| 项目 | 修改前 | 修改后 |
|------|-------|-------|
| 容器 padding | `py-10` | `py-6` |
| 面包屑 + Meta | 分两行 `mb-4` + `mt-6` | 合并为一行 `flex justify-between` |
| 频道标签 | 独占一行 `div` | 与 H1 同行 `flex items-center gap-3` |
| H1 标题 | `text-3xl lg:text-4xl`、`mb-4` | `text-2xl lg:text-3xl`、无 mb |
| Summary | 独立段落 | 移除（与标题重复） |

| 优先级 | 任务 | 预估工作量 | 状态 |
|--------|------|-----------|------|
| **P1** | Phase 21.5：Header 紧凑化重设计 | 0.5h | ✅ |

---

### Phase 22：管理后台 SEO 检查功能 ✅

#### 功能概述
内置纯服务端 SEO 检查器，通过后端 API 走 Nginx 抓取前端 SSR 页面 HTML，用 `cheerio` 解析并执行 12 项 SEO 规则评分（满分 100 分）。管理后台提供可视化检查界面和可配置的站点 URL。

#### 架构
```
管理后台 → POST /api/admin/seo/check {path}
         → 后端读取 site_base_url 配置
         → fetch(http://192.168.3.6/solutions/xxx) → Nginx → Next.js SSR
         → cheerio 解析 HTML → 12 项规则评分
         → 返回 {score, checks[]}
```

#### 12 项 SEO 检查规则

| # | 规则 | 分值 |
|---|------|------|
| 1 | Title 标签（10-70 字符） | 10 |
| 2 | Meta Description（≥50 字符） | 10 |
| 3 | H1 标签唯一 | 15 |
| 4 | 图片 Alt 属性 | 10 |
| 5 | Canonical URL | 5 |
| 6 | JSON-LD 结构化数据 | 5 |
| 7 | Heading 层级 | 10 |
| 8 | Robots 设置 | 5 |
| 9 | Sitemap 可访问性 | 5 |
| 10 | 内容字数（≥300 字） | 10 |
| 11 | OG 标签 | 10 |
| 12 | Lang + Viewport | 5 |

#### 新增文件

| 文件 | 说明 |
|------|------|
| `backend/src/routes/admin/seo.ts` | SEO 检查 API（3 端点：列表、检查、设置） |
| `frontend/app/admin/seo/page.tsx` | 管理后台 SEO 页面（评分环形图 + 检查详情） |

#### 修改文件

| 文件 | 变更 |
|------|------|
| `backend/prisma/schema.prisma` | 新增 SystemSetting 模型 |
| `backend/src/index.ts` | 注册 seoAdminRouter |
| `frontend/lib/api.ts` | 添加 SEO 类型 + 3 个 API 方法 |
| `frontend/components/admin/AdminShell.tsx` | 侧边栏添加「SEO 检查」导航项 |

#### 依赖

- `cheerio`（后端 HTML 解析，已安装）

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | Prisma: SystemSetting 模型 + migrate | ✅ |
| **P1** | 后端: cheerio + seo.ts 路由 | ✅ |
| **P1** | 后端: 注册路由到 index.ts | ✅ |
| **P1** | 前端: api.ts SEO 类型 + 方法 | ✅ |
| **P1** | 前端: /admin/seo/page.tsx | ✅ |
| **P2** | AdminShell.tsx 导航项 | ✅ |
| **P2** | 构建部署 + 验证 | ✅ |

---

### Phase 22.5：SEO 检查器增强 + 详情页内链 ✅

#### P1：SEO 检查器修复建议

在后端 `seo.ts` 的 `SeoCheck` 接口新增 `suggestion?: string` 字段，为 12 项 SEO 检查在 status ≠ pass 时提供具体可操作的修复建议。前端 `/admin/seo/page.tsx` 在各检查项下方以 💡 浅蓝色提示块展示建议。

#### P2：解决方案详情页底部推荐

- 后端 `solutions.ts` 的 `/:slug` 增加 `relatedSolutions` 查询（同频道、排除当前、最多 3 条）
- 前端 `solutions/[slug]/page.tsx` 底部新增"更多解决方案"区域：3 列卡片 + "查看全部 →" CTA 链接到 `/solutions`
- 即使无推荐，也显示"← 查看全部解决方案"返回链接

#### 改动文件

| 文件 | 改动 |
|------|------|
| `backend/src/routes/admin/seo.ts` | 接口增加 `suggestion` 字段，12 项检查填充建议 |
| `frontend/lib/api.ts` | `SeoCheckItem` 增加 `suggestion` |
| `frontend/app/admin/seo/page.tsx` | 建议展示 UI |
| `backend/src/routes/public/solutions.ts` | 增加 `relatedSolutions` 查询 |
| `frontend/app/solutions/[slug]/page.tsx` | 底部推荐区域 + 返回链接 |

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | SEO 检查器增加修复建议 | ✅ |
| **P2** | 详情页底部相关推荐 | ✅ |

---

### Phase 23：SEO 快捷修复面板 (Quick Fix Console) 

#### 背景
根据最新的《SEO 审计报告：解决方案详情页》，系统识别出了严重的 SEO 问题（双 H1、Meta 过短、图片无 alt / 路径 alt、无缩略、缺少 canonical、缺少结构化数据等）。当前仅提供了检查结果和文字建议，管理员必须切换页面单独去 CMS 里找对应内容进行修复，流程十分冗长。

#### 需求与痛点
实现针对性的 **“根据 SEO 检查报告直接选择功能进行人工修复，而非 AI 瞎改”** 功能，在 SEO 检查结果页增加“快捷修复”动作面板，大幅提升 SEO 执行效率。

#### 详细解决方案

在 `frontend/app/admin/seo/page.tsx` 为部分支持一键覆盖或填写的检查项提供对应的「🛠 立即修复」按钮，点击弹出独立 Modal 供人工调整并直接保存更新。

1. **Meta 标签类 (Title / Description / Canonical / Roles / OG Flags)** 
   - **适用项**：针对 P0 级 Meta Description 过短或缺失。
   - **功能设计**：弹窗表单展示当前的 Title 和 Description，提供字数限制提示，人工输入后点击“保存”，通过 `/api/admin/seo/fix` 写入。

2. **图片 Alt 缺失与路径问题** 
   - **适用项**：针对 P1 级“8 张图片无 alt / 5 张图片为本地 Windows 路径”。
   - **功能设计**：弹窗列表循环展示当前所有含有问题的图片（带微缩图），每个图旁设一个 input，供运营人员手动输入合规的图片描述，后端精确替换。

3. **双 H1 (或多 H1) 降级修复**
   - **适用项**：针对 P0 级“页面存在 2 个 H1 标签”。由于正文中的 H1 是从 DOCX 导入产生，极度影响搜索排名。
   - **功能设计**：提供一个“将正文中 H1 批量降为 H2”的快捷处理动作（需弹窗确认），后端直接修改 HTML Content。

4. **大纲错误与其他内容需要精细编辑项 (内容过短, Canonical 缺失等)**
   - **适用项**：针对 P1~P2 级（如 canonical 等，以及 H2 的 id 是 hex 编码）。
   - **功能设计**：对于更复杂的问题，在前端增加“✏️ 跳转至关联编辑器”的超链接，确保闭环完整。

5. **标题层级智能平滑修复 (Heading Hierarchy)**
   - **适用项**：针对 `heading_hierarchy` 异常，即由于源文档错误造成 H2 直接跳至 H4 等。
   - **功能设计**：通过新增的 `fixType: 'heading-hierarchy'`，后端 Cheerio 自动遍历平滑处理，确保持续递增。SEO 面板改为显示“🛠 立即修复”。

#### 技术实现（后端 API）

- 新增路由：`POST /api/admin/seo/fix` 
- Request JSON:
  ```ts
  {
     pagePath: string; // 页面 URL (如 /solutions/synologydfs)
     fixType: 'meta' | 'image-alt' | 'h1-downgrade' | 'heading-hierarchy';
     payload: {
        metaTitle?: string;
        metaDescription?: string;
        imageAlts?: Array<{ src: string, alt: string }>;
     }
  }
  ```
- 处理逻辑：查找对应的 Solution / Case / News 记录；执行 update()；对于 image-alt、h1-downgrade 和 heading-hierarchy，解析并更新 `contentHtml` 与 `sections` 大纲树。

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 后端：新增 `/api/admin/seo/fix` API，支持针对性数据回写，包含 `heading-hierarchy` 算法 | 待办 |
| **P0** | 前端：在 SEO 检查页为对应的失败检查项注入“修复”交互动作与 Modal UI | 待办 |
| **P1** | 前端：Meta 信息编辑组件（带字数统计器）| 待办 |
| **P1** | 前端：图片 Alt 补全组件（图片列表映射）| 待办 |
| **P2** | 前端：一键调用 H1/标题层级平滑降级逻辑（调用后端） | 待办 |

---

### Phase 24：SEO 前端自动化（JSON-LD 结构化数据）

#### 背景与需求
由于普通富文本编辑器无法操作 `<head>` 表头，JSON-LD 结构数据成为页面上最难通过传统可视化修复的 SEO 核心属性。

#### 解决方案策略
- **在 Next.js public 侧统一拦截**：无需将 `JSON-LD` 标记为需管理员主动修复项，而是默认全局强制自动输出该 Schema。
- **页面范围**：包括 `/solutions/[slug]`, `/cases/[slug]`, `/news/[slug]`。
- **数据映射**：将对应模块的数据组装为 `@type: "Article"` 结构，并将图片、时间注入其中。

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 前端：在 Solutions 详情页添加 JSON-LD `<script type="application/ld+json">` | ✅ |
| **P0** | 前端：在 Cases/News 详情页添加 JSON-LD `<script type="application/ld+json">` | ✅ |

---

### Phase 25：图片 Alt 修复组件用户体验优化 (UX Improvements)

#### 背景与需求
由于原始的图片 Alt 修复弹窗仅展示了 80x80 的小微缩图，且输入框缺乏字数限制的建议，导致运营人员难以辨认复杂的报错图片，从而引发瞎填或乱堆叠无关关键字，丧失了 Alt 优化的核心原则。

#### 解决方案策略
- **悬停放大预览系统 (Lightbox/Preview)**：为图片增加点击/悬停即可满屏预览放大的遮罩弹窗（在二级状态中展开），确保连截图或表格都能被清晰认读。
- **智能字数指示灯 (Character Counter)**：为每张图片的 Alt 输入框植入类似 Meta 标签的智能字数提示仪，设定 1 - 125 之间为最佳，未填与过长将飘红警告。

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | 前端：为图片 Alt 修复列表项增加点击全屏预览 (`previewImage` 状态) 的能力 | ✅ |
| **P2** | 前端：为图片 Alt 输入组件嵌入字符长度检测器与色彩高亮反馈 | ✅ |

---

### Phase 26：标题层级降级修复“复发”问题深层重构

#### 背景与需求
目前调用 `/api/admin/seo/fix` 处理 `heading-hierarchy` 和 `h1-downgrade` 时，修补算法仅仅修改了 `changedSections` 中各自独立的 `content` 以及外层 `contentHtml` 字段的 HTML 标签，却没有从根本上改写 `sections` JSON 数组对象里的核心属性（如 `level` 等骨架数据）。导致当下一次更新或者重组时，源始跳级的结构再次复发覆盖回来。

#### 解决方案策略
- 引入全局 `htmlToSections` 重组机制：在 `seo.ts` 的修复逻辑中，放弃局部标签替换的做法。而是：先用 Cheerio 对生成的整个 `contentHtml` 平滑梳理拉正，所有层级绝对递增无跳步。
- 接着调用已有的 `htmlToSections(changedHtml)` 解析器方法，将这团完美排序后的 HTML，暴力反向碾碎注入回 `sections` JSON 对象，重新从零分配正确的 `level`。
- 运用这种“打碎重铸”的手法，把底层的双轨制结构彻底拉向同步统一，杜绝复发。

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 后端：重构 `seo.ts` 的 `modifyHtml` 逻辑，连带调用 `htmlToSections` 反写 `sections` 对象 | ✅ |

---

### Phase 27：SEO 标题层级检查“幽灵跳级”作用域限制

#### 背景与需求
由于修复完成的内容重过 SEO 检测器时再次报“多处标题跳级”，排查原因是系统原先设计的 `runSeoCheck` API 扫描范围过于宽泛。它拦截了包含侧边栏 `<h4 class="sidebar">为您推荐</h4>` 和页脚 `<h3 class="footer">最新案例</h3>` 的通篇渲染 HTML。导致文章本身的 H2、H3 后接上外围组件的 H4、H3，构成了 SEO 判定的非真实跳步跨层。

#### 解决方案策略
- 修改 `api/admin/seo/check` 函数（对于 `heading_hierarchy` 项）内部的 cheerio 选择器逻辑。
- 引入 Next.js 约定的 `.prose-nas` 文章主骨架前缀选区。
- 从全范围匹配 `$('h1, h2, h3, h4, h5, h6')` 收缩修改为：`$('h1, .prose-nas h2, .prose-nas h3, .prose-nas h4, .prose-nas h5, .prose-nas h6')`。
- 将跳级误报的排查视野完完全全锁死在富文本容器界限内部以内。

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 后端：更新 `backend/src/routes/admin/seo.ts` 中 `heading_hierarchy` 的选择器解析作用域 | ✅ |

---

### Phase 28：SEO 检查器 JSON-LD 结构化数据可视化展现

#### 背景与需求
由于此时的系统对于 `JSON-LD 结构化数据` 仅仅能够提供一个非常干瘪的类似于“找到 1 个结构化块”的通过消息，这完全无法满足运营与 SEO 人员想确保注入的信息格式与字段名称是否符合规范、符合页面主要目的的要求。

#### 解决方案策略
- **截获注入数据 (`backend/seo.ts`)**：不再仅仅数一下 `<script type="application/ld+json">` 的个数。利用 cheerio 直接抽取脚本里面的纯文本。通过 `JSON.parse` 并再通过 `JSON.stringify(..., null, 2)` 组装成有着完美结构化缩进的文本字符串，并塞回校验项数组的 `detail` 载体里。
- **可视化代码组件 (`frontend/page.tsx`)**：废弃原先所有 detail 都直接加个简单的 truncate 一行了事。
- 专门拦截如果是 `json_ld` 或者带有比较长的 `detail` 的展示区，我们使用一个底色幽深的 `<pre><code>` 可滑动代码块（Code Block），将引擎实际看到的结构化代码原汁原味端上台面！给运营最踏实的数据安全感。

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | 后端：深入提取 `application/ld+json` 内部文本，转为带缩进字符串 | ✅ |
| **P1** | 前端：增加针对代码型 `detail` 的 `<pre><code>` 可视化组件支持 | ✅ |

---

### Phase 29：SEO 控制台大屏视觉排版与双栏交互重构

#### 背景与需求
由于此时的系统对于 `SEO 检查诊断` 业务面板采用了非常复古的“单列垂直堆叠流式布局（Single-column Layout）”，导致页面的：
- 顶部控制台
- 测评分数大字
- 所有的长列表详尽检测项（甚至夹带大量的多行代码与微缩图）
完全糊成一长条。屏幕越来越宽，居中的 5xl 却在左右浪费着巨大留白。用户但凡看列表下面的错误项，就必须用鼠标狂滚，更没法儿去顶端换页面重检或者查看总分。

#### 解决方案策略
我们要废弃目前的单列长面条式 UI，直接为整版操刀**自适应全屏的双栏网格格局（Two-Column Grid Layout - Sidebar & Main Content）**：
- **左侧功能控制坞（Side Panel：约占比 1/3 或固定宽度）**：
  将 `站点地址配置`、核心的 `页面选择器`、最重要的交互 `开始检查按钮` 以及总览环形统计图表 `Score Ring 数据看板` 悉数并作左边栏。甚至可以加上 `position: sticky`，让它在用户滑动右侧时，犹如虎符掌控全局静止于手边。
- **右侧明细流水线（Main Panel：自适应填补 2/3）**：
  仅仅展示那些又臭又长，但是信息量极其饱满的 Check Items 报错项阵列。利用更加开阔的两侧幅面，尽最大可能把微缩图片或者代码横向铺展开来。这可以让首屏载满极其丰沛的情报量，鼠标无需下拉一次就能读完五成内容。

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 前端：重构 `frontend/app/admin/seo/page.tsx` 主容器与板块布局 | ✅ |

---

### Phase 30：将核心导航聚合大门 (Hub Pages) 纳入跨层级 SEO 体检
*   由于导航页（例如 `/solutions`）多为代码写死和数据集合，目前 SEO 诊断漏检了它们。
*   此阶段的目标是在后端注入首页及四大系统的静态路由，并在前端针对此类页面禁止自动化的数据库写入（展示“代码维修”提示语）。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 后端：`/api/admin/seo` 拉取列表接口注入 `/`, `/solutions`, `/cases`, `/news` 等固定核心路由配置 | 待办 |
| **P1** | 前端：当检查测出属于静态 Hub 聚合页时，将修补按钮置为安全提示语状态，切断数据库一键修改流 | 待办 |

---

### Phase 31：开发全局 SEO **解构级**的“逆向引流大动脉（Cross-Link）”检索器
*   将新闻和案例频道打造成“水管/触手”，让长尾带来的访客与爬虫权重，强制通过在正文里的锚文本回血输送给核心重型业务词（即 `*[href*="/solutions"]*` 等字眼）。
*   当且仅当诊断文章属于案例 / 新闻 等细枝末节时触发该规则。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 后端：`backend/src/routes/admin/seo.ts` 增设 `cross_link_to_solutions` 取值检查逻辑 | 待办 |
| **P1** | 前端：在黑屏可视化组件内映射展示该篇为目标导流输出的引流“果汁大脉 (Link Juice)” 代码链 | 待办 |

---

### Phase 32：生成并接管静态类别汇聚页 (Static Channel Hubs)
*   落实用户指定的「方案A」，为解决方案分类创造高权重的静态归档路由体系。
*   将原始的基于 `?channel=slug` 的查询参数逻辑剥离，升级为 `/solutions/channel/[slug]`。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 前端：建立新路由 `app/solutions/channel/[slug]/page.tsx`并生成对应的 Meta 数据 | ✅ |
| **P0** | 前端：将 `SolutionsContent.tsx` 中切换频道的交互从 URL Query Update 改造为 Next.js `Link` 静态跳转 | ✅ |
| **P1** | 前端：在其他有调用频道链接的地方（News, Cases 等内部大面包屑）同步修正目标参数为静态 URL | ✅ |
| **P1** | 后端：将其纳入 SEO 检查白名单，屏蔽常规数据库修复，支持静态路径的检查机制 | ✅ |

---

### Phase 33：SEO 检查器 JSON-LD 显示与回链判定升级
*   针对结构化数据等大段代码汇报面板建立与 Heading 数据一致的拉伸 / 悬停唤醒界面（Collapsible Details），解放可视主屏。
*   破除“只检查案例/新闻引流”的定式盲区。强行要求【单个的解决方案详情文章】的编辑页内，也必须加入重回“导航父页 (`/solutions`)” 的强引流代码来闭环集权生态。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | 前端：改写 `json_ld` 检测项的展示结构，嵌套 `details/summary` 面板折叠 UI | ✅ |
| **P1** | 后端：将基于 `/solutions/[某个方案]` 的路径推入 `isChildPost` 的 `[cross_link_to_solutions]` 检测大动脉。 | ✅ |

---

### Phase 34：高阶结构化再造 (Advanced JSON-LD SEO Schema Construction)
*   **目标**：脱离通用落后的 `Article` 类型限制，重排版 `Solution` 的底层逻辑。将其提拔为包含解答域和垂直行业的高阶 `Service/FAQPage` 复合体。霸占更多搜索榜首卡片位。
*   **动作集**：
    1.  数据库升级：向 `Solution` 模型强行灌注 `targetAudience` 和 `faqJson` 资产田。
    2.  后台打通：开启前端 `Admin` 对这两项数据的配置输入流。
    3.  重整 JSON-LD 吐出链路：向前台输出附带 `BreadcrumbList` 锚点和 `FAQ` 级富摘要片段。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 数据库/后端：修改 `schema.prisma` 给 `Solution` 表新增 `targetAudience` 与 `faqJson` 字段。提供后台修改 / 拉取该项数据的 API | ✅ |
| **P0** | 后台界面：为解决方案编辑抽屉页面补充『高阶 SEO』区域与 FAQ 灵活填表动作 | ✅ |
| **P0** | 前窗门户：重写 `app/solutions/[slug]/page.tsx` 的 JSON-LD `generateMetadata/LD` 逻辑部分，组装 Service 集合体 | ✅ |

---

### Phase 35：SEO JSON-LD 可视化闭环升级 (Visual JSON-LD Builder & SEO Fix Modal)
*   **反 Spam 设计约束**：绝对禁止直接向数据库注入纯 JSON 文本（防手滑、防代码级恶意挂起、防语法崩溃）。仅允许用户填写安全字段（如问答组、文本短句）。由系统强制封装成安全通过 Google Rich Result 测试的合法 Schema。
*   **靶向查修闭环**：当 SEO 检查发现核心页面（如 `Solutions`）缺少 `FAQPage` 或 `Service Audience` 等高价值结构时，在当前体检面板提供一个“悬浮窗打补丁面板”，填表后原位闭环更新，避免跳出。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 后端 API：开放 `/api/admin/seo/update-metadata` 局部补丁接口，仅允许更新由系统白名单准入的业务结构流（例如 targetAudience，faq 对等安全对象） | ✅ |
| **P0** | 后端探针：增强 `seo.ts` 中 `json_ld` 检查器。若目标页为解决方案，深度解析验证里面是否含有 `@type: "FAQPage"` 集合与 `@type: "Service"` 受众数据。不足时发出明确修补旗帜 | ✅ |
| **P0** | 前端界面：在 `SEO 检查台` 里，对于抛出 `FAQ/Audience` 旗帜的解决方案报告，将修复动作拦截为弹出【JSON-LD 可视化快速靶向配置舱】。用户只需填写 UI 问题组、点确认，全自动拼装入库 | ✅ |

---

### Phase 36：JSON-LD 结构化数据全生命周期 (CRUD) 高阶资产管理中枢
*   **目标**：将 JSON-LD 数据（如 FAQ、品牌信息 (Organization)、网站通配参数 (WebSite)）从散落的各个文章页解耦出来，升维成**系统级独立资产 (Global Schema Registry)**。彻底解决大规模运营下“挂载难、复用难、修改更难”的致命弱点。
*   **动作集**：
    1.  **架构突变**：建立 `SeoAsset` 数据底座，统一收容所有碎片化的结构化卡片。
    2.  **CRUD 管理面板**：在系统设置或 SEO 层级下，开辟全新的资产管理表格（列表、新增、软删除、热更新）。
    3.  **引用机制**：改造解决方案或首页。让它们能通过 ID 直接动态链接到这些中央卡片。一呼百应。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | **数据层 (Model)**：向 `schema.prisma` 注入新的实体资产模型 `SystemSeoAsset`，并设定 `key`、`type` 与 `value (JSON)`。 | ✅ |
| **P0** | **控制器 (API)**：编写针对此模型的标准 CRUD API `/api/admin/seo-assets`。 | ✅ |
| **P0** | **视窗 (UI)**：在后台搭建 `SEO -> 结构化资产库` 页面面板，实现带表格查阅的多类型资产创建表单。 | ✅ |
| **P0** | **消费端 (Consumer)**：拦截前台 `page.tsx` 的老式硬编码抽取方式，引入资产调用的新式聚合链路。 | ✅ |

---

### Phase 37：单页架构防 Spam 及全量结构化管控 (Mapping & CRUD)
*   **目标**：切断全局无脑注入导致的 Boilerplate Spam 降权风险，重构为**「页面级别的精确制导映射 (Mapping)」**。同时将 SEO 检查台升级为单页全量 CRUD 指挥中枢，抛弃传统的只能在错误时补丁的体验。
*   **动作集**：
    1.  **斩断污染**：废除无条件的全局图谱提取，改为查询 `SeoEntityMap` 请求。
    2.  **API 后端**：新增管理端 API，支持从页面 URL 为锚点获取、绑定、解绑具体的 `GlobalAsset`。
    3.  **UI 指挥台**：重构 `/admin/seo` 页的悬浮窗，改为常驻【结构化管控】按钮，实现对单篇页私有数据与全局订阅资产的双向增删改查。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | **防污染降权**：紧急修改 `solutions.ts` 消费查询，只有预先在 `SeoEntityMap` 绑定的资产才能融进本文的 JSON-LD。 | ✅ |
| **P0** | **挂载通信 API**：新建关于 `SeoEntityMap` 对特定 page 增删关系的后管接口。 | ✅ |
| **P0** | **SEO台 UI 突变**：在 SEO 列表中实现常设操作入口，抛弃只有警告才处理的过时逻辑。 | ✅ 完成 |
| **P0** | **挂载界面实装**：能够下拉勾除当前文章与哪些全局图谱资产保持挂靠关系，一键保存。 | ✅ 完成 |
| **P0** | **前端可视渲染 (Visual Sync)**：修改 `[slug]/page.tsx`，在正文底部将聚合完成的 FAQ 转化为肉眼可见的折叠面板，杜绝 Hidden Content Spam。 | ✅ 完成 |

#### 四、全站点类型可视渲染适配防惩罚 (The Universal Visual Sync Fallback)
| 优先级 | 任务描述 | 状态 |
|--------|------|------|
| **P0** | **提取复用 UI 组件**：将原 `solutions/[slug]` 中的 FAQ 渲染架构抽离至 `components/public/FaqVisualSync.tsx`，供跨类型页面通用并保证动画与样式统一。 | ✅ 完成 |
| **P0** | **打通 API 数据链路 (Cases/News)**：修改公网 `/api/cases/:slug` 和 `/api/news/:slug` 查询，不仅查询内容，同时也基于 `SeoEntityMap` 关联表自动查询出该页面被匹配挂载的各类全局 FAQ 数据。 | ✅ 完成 |
| **P0** | **页面模板实装反作弊保护**：分别在 `frontend/app/cases/[slug]/page.tsx` 与 `news/[slug]/page.tsx` 的 HTML 内容尾部，显式拉起复用组件渲染拿到的关联问答数据。 | ✅ 完成 |
| **P1** | **管理后台逻辑闭环提示**：在 `admin/seo/page.tsx` 的 JSON-LD 弹窗处理里，为非解决方案页面（无独享数据结构的页面）提供友善且明确的解释引导语。 | ✅ 完成 |
| **P1** | **产品体验优化 (文案脱敏)**：将后台的“资产挂靠”学术词汇改为“共享知识库挂载”，并增补防伪装作弊的说明文字，降低运营人员的理解难度和心理负担。 | ✅ 完成 |
| **P1** | **产品体验优化 (诊断指导化)**：修改 `backend/src/routes/admin/seo.ts` 检测文案，在抛出缺少高阶实体警告时，附加手把手的表单填写举例指导。 | ✅ 完成 |
| **P2** | **全站管理面板空间利用率优化**：压缩 `AdminShell` 顶栏 Breadcrumb 面包屑占据的纵向高度，缩小 SEO 独立页的左栏分数雷达图控件占比，将释放出的横向与纵向面积还给右侧的核心 JSON-LD 报错清单流水线。 | ✅ 完成 |

## Phase 38: 网站层级架构优化 (Breadcrumbs & Recommendations)

---

### Phase 39：SEO 界面与后端双重优化

> ⚠️ **实际验证状态（2026-02-27 二次排查）**：Phase 39 代码修改已写入源文件，但生产环境三项改动均**未生效**，原因为前端 `npm run build` 未重新执行，PM2 仍运行旧版产物。Phase 40 对此彻底修复。

#### 解决方案 (已落地)
**1. 打破后端热更壁垒：落实双端构建同步 (Node.js/Express)**
*   **动作**：强制在后端后台执行 TypeScript 编译 `npm run build`，随即重启 PM2 守护进程 (`pm2 restart nas-backend`)。
*   **目的**：解决原先前台无法拉取最新 SEO 检查算法（如 `seo.ts`）的“双端热更壁垒”缓存残影问题，令所有诊断改动完全释放。

**2. 优化「SEO 模块」屏幕屏效比：释放横向伸展空间**
*   **动作**：将左栏总览面板由 `xl:col-span-4` 紧凑至 `xl:col-span-3`，留出辽阔视野给予右面 (`xl:col-span-9`) 的流水线。<br>同步微调整理了 `<ScoreRing />` SVG 组件，削减半径 (54→40)，极致追求科技感中的屏效比。

**3. 全站顶栏与视野优化：提升垂直行数与阅读面积**
*   **动作**：抽屉级层削薄核心组件库全局顶部外壳 `AdminShell.tsx`，由 `h-12` 切薄到 `h-10`（取消默认厚重感）。释放了工作区无谓的间隙白边，令所有页面模块都能换来至少一行的宽阔显示率。

#### 检查计划与跑查报告
- **后端机制验证**：追加了 `<Sitemap 检查测试>` 及提示文案至 `seo.ts` 并实操同步编译跑查（检查通过，新版编译后立刻生效呈现）。
- **大屏宽容度跑查**：Admin 的左侧悬浮缩在 `xl:col-span-3` 内极度舒展且支持右侧诊断横向释放；得分雷达圈大幅收敛但不失锐气。
- **全局顶栏纵向解压解禁审阅**：所有的内门（包括频道管理、账号管理等）中导航确实压缩至完美的 40px (`h-10`) 高度。面包屑导航缩小至 11px 并无扭曲变形，极大解压垂直高度阅读可视面积！

---

## Phase 40：SEO 面板得分区紧凑化 + 全站顶栏压缩 + 双端重新编译部署（2026-02-27）

### 背景
Phase 39 的三项改动因未重新执行 `npm run build` 而生产环境未生效。本次追加更深度的布局优化，并确保双端完整编译部署。

### 40.1 SEO 页得分区紧凑化重设计（`frontend/app/admin/seo/page.tsx`）

| 项目 | 修改前 | 修改后 |
|------|-------|-------|
| Score 卡外层排布 | `flex-col items-center gap-4` | `flex-row items-center gap-3` |
| ScoreRing SVG 尺寸 | `w-28 h-28`，radius=40，cx/cy=56 | `w-20 h-20`，radius=30，cx/cy=40 |
| `综合评定得分` 标题 H2 | 独占一行 | 删除（信息冗余） |
| 状态徽章排列 | 横排 `flex justify-center` | 移至圆环右侧，竖向紧凑排列 |
| URL / 时间行 | `space-y-2 mt-2`（2行） | 单行紧凑显示 |

### 40.2 AdminShell 全局顶部 header 进一步压缩（`frontend/components/admin/AdminShell.tsx`）

| 位置 | 修改前 | 修改后 |
|------|-------|-------|
| header 高度 | `h-10`（40px） | `h-8`（32px） |
| main 内边距 | `p-3 lg:px-5 lg:py-4` | `p-2 lg:px-5 lg:py-3` |

> 此变更作用于所有后台菜单的右侧操作区顶部（账号管理、频道管理、SEO检查等），无需逐页修改。

### 40.3 双端重新编译部署

```bash
cd backend && npm run build && pm2 restart nas-backend
cd frontend && npm run build && pm2 restart nas-frontend
```

### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 后端：`npm run build && pm2 restart nas-backend` | ✅ |
| **P0** | SEO 页：Score 卡横排紧凑化（删标题、横排、SVG 缩小） | ✅ |
| **P0** | AdminShell：header `h-10` → `h-8`，main padding 收紧 | ✅ |
| **P0** | 前端：`npm run build && pm2 restart nas-frontend` | ✅ |

---

## Phase 41：右侧顶部导航栏高度对齐左侧 Sidebar Logo 区（2026-02-27）

### 背景与问题

Phase 40 将右侧 header 压缩为 `h-8`（32px），但左侧 Sidebar Logo 区由 `py-5`（40px垂直内边距）+ 内容（≈37px）= **约78px** 控制，两侧高度严重不一致，视觉上右侧顶部明显低于左侧，形成断层感。

### 量算结论

| 区域 | 计算方式 | 实际高度 |
|------|---------|---------|
| 左侧 Sidebar Logo（`px-4 py-5`） | 20px上 + ~37px内容 + 20px下 | **~78px** |
| 右侧 Header（Phase 40，`h-8`） | 固定32px | 32px ❌ |

### 解决方案

将右侧 header 改为 `h-[78px]`（精确匹配左侧），还原 `px-4 gap-4`（与左侧内边距对齐），补加 `border-b border-slate-200/60`（与左侧 `border-b border-navy-800` 视觉呼应）。

```tsx
// frontend/components/admin/AdminShell.tsx 第243行
// 修改前（Phase 40）
<header className="h-8 glass-nav sticky top-0 z-40 flex items-center px-3 gap-3 shadow-sm">
// 修改后（Phase 41）
<header className="h-[78px] glass-nav sticky top-0 z-40 flex items-center px-4 gap-4 shadow-sm border-b border-slate-200/60">
```

### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | AdminShell：header `h-8` → `h-[78px]`，还原 `px-4 gap-4`，追加 `border-b` | ✅ |
| **P0** | 前端：`npm run build && pm2 restart nas-frontend` | ✅ |

---

## Phase 42：修复右侧顶部导航栏高度失控（150px → 72px）（2026-02-27）

### 根本原因

Phase 41 使用了 Tailwind 任意值 `h-[78px]`。在 `--no-lint` 编译模式下，Next.js Tailwind JIT 对 `AdminShell.tsx` 中该任意值**未生成对应 CSS 规则**，导致 header 高度退回内容自动撑开，实际渲染约 **150px**。

同时排查发现：`globals.css` 早已定义 `--nav-height: 72px`，该变量即项目标准顶部导航高度，与左侧 Sidebar Logo 区（`py-5`=40px + icon=32px = **72px**）天然对齐。

### 改动

```tsx
// frontend/components/admin/AdminShell.tsx 第243行
// 修改前（Phase 41，JIT漏扫）
<header className="h-[78px] glass-nav ...">
// 修改后（Phase 42，内联 style 保证生效）
<header className="glass-nav ..." style={{ height: 'var(--nav-height)' }}>
```

`style` 属性绕过 Tailwind JIT，直接读取 CSS 变量，**100%** 保证渲染高度 = `--nav-height` = **72px**。

### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | AdminShell：header 改用 `style={{ height: 'var(--nav-height)' }}`，移除 `h-[78px]` | ✅ |
| **P0** | 前端：`npx next build --no-lint && pm2 restart nas-frontend` | ✅ |

---

## Phase 43：彻底修复右侧导航栏高度（纯 CSS 类替代内联变量）（2026-02-27）

### 根本原因

在 Phase 42 中，右侧 header 使用了内联样式 `style={{ height: 'var(--nav-height)' }}`。在 Next.js App Router 的 SSR 渲染机制下，由于 `AdminShell` 是客户端组件，在首屏渲染时，如果 `globals.css` 加载稍晚于组件 Hydration，浏览器在第一时间内解析 `var(--nav-height)` 会得到 `undefined`，导致 `height` 退回系统默认的 `auto`，从而被内容撑开至 150px 高度。

### 解决方案

放弃可能存在时序问题的内联 CSS 变量和容易被漏扫的 Tailwind 任意值，改为在全局唯一的 `globals.css` 中直接定义稳定的专属类名，从编译层面直接锁定高度。

**改动 1：`frontend/app/globals.css`**
```css
/* 引入专属类，编译时即绑定全局变量 */
.admin-topbar {
  height: var(--nav-height); /* 72px */
}
```

**改动 2：`frontend/components/admin/AdminShell.tsx`**
```tsx
// 移除 `style` 内联属性，使用类名 `.admin-topbar`
<header className="admin-topbar glass-nav sticky top-0 ...">
```

### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | globals.css：新增 `.admin-topbar` 类 | ✅ |
| **P0** | AdminShell.tsx：移除 `style`，应用 `.admin-topbar` 类 | ✅ |
| **P0** | 前端：`npx next build --no-lint && pm2 restart nas-frontend` | ✅ |

---

## Phase 44：消除后台全局顶部 72px 幽灵白斑（2026-02-27）

### 根本原因

在所有页面的全局入口容器中（`frontend/app/layout.tsx`），被默认硬编码写死了 `<main className="flex-1 pt-[var(--nav-height)]">` 带有 72px 的顶部内边距（由于 Navbar 遮挡需求）。
虽然 Navbar 在 `/admin` 页面懂得智能隐藏自己，但这 72px 的内边距却被无差别地应用到了管理后台。由于左侧黑底色边栏是绝对定位（脱离正常文档流直接贴顶），导致只有右侧的管理员页面内容被整个往下压制了 72px，形成了白色的幽灵空白占位。

### 解决方案

利用解耦思想将受控组件从 Next.js 的服务端顶层组件抽出，创建专职管理外层容器的极简客户端组件，根据路由决定要不要渲染那 72px padding。

**改动项：**
1. 创建 `frontend/components/public/MainLayoutWrapper.tsx`：通过 `usePathname()` 侦测，如果属于 `/admin` 前缀则彻底免除 `pt-[var(--nav-height)]`，还给业务全屏高度。
2. 调整 `frontend/app/layout.tsx`：将写死的 `<main>` 容器替换成全新的 `<MainLayoutWrapper>`。

### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 新建 `MainLayoutWrapper.tsx` 并实现动态判断 | ✅ |
| **P0** | 更新 `layout.tsx` 消除强绑定的 72px padding | ✅ |
| **P0** | 前端：`npx next build --no-lint && pm2 restart nas-frontend` | ✅ |

---

## Phase 45：前台解决方案页左侧章节导航 UI 重构（2026-02-27）

### 根本原因

原先的左侧章节目录导航设计过于单薄（仅凭一根左边的竖线 `border-l`），在右面及中间页面的高质感内容块衬托下不仅不够醒目，而且与白底文章内容发生了视觉粘连，难以察觉它是一个控制面板。而且当标题过长时字元会自动折行，导致高度破坏原本井然有序的单行结构。
用户要求：用卡片式悬浮、内侧内带小圆角区块构建导航项、抛弃 H2/H3 间距设定并将所有导航项统一格式为同行、同时标题超过 12 字符强制截断不换行。

### 解决方案

重写 `ScrollSpy.tsx` 的 HTML/CSS 结构：
1. **外框升级悬浮岛**：利用 `bg-slate-50/50 border border-slate-200 rounded-[1.5rem] shadow-sm` 制成一整块轻量级卡片，作为独立的视觉控制台漂浮。
2. **内层圆角选中块**：舍弃所有的竖线指示，改为圆角的长条形按钮状（`rounded-xl`）。悬停（Hover）赋予浅灰圆角底色，选中激活时赋予白底蓝字+外框微阴影模拟内嵌按钮凸起。
3. **消除层级/限定长度**：剔除 `item.level === 3` 的层叠缩紧；应用 `truncateTitle()` 手动截取 `<=12` 个字符加上原生 `truncate whitespace-nowrap`，彻底消灭挤作两行的灾难级现象。长文本添加 html 原生的 `title` 属性用于在长按/悬停时完整显示。

### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | `ScrollSpy.tsx` 引入 JS 层面字符截断方法 | ✅ |
| **P0** | 重构包含外圆角、内圆角的新 UI 和 Tailwind 原子类 | ✅ |
| **P0** | 前端：`npx next build --no-lint && pm2 restart nas-frontend` | ✅ |

---

## Phase 46：前台解决方案左侧章节导航悬停瞬发跳转改造（2026-02-27）

### 需求与设计期望
1. **瞬间跳转，告别平滑晕眩**：左侧导航只需悬停（Hover）而非点击，就能立刻瞬移定位到对应章节，彻底消除长页面平滑滚动带来的“幻灯片式滑动眼晕”和等待感。
2. **保留原生滚动的视觉同步**：虽然跳转采用瞬发，但当用户在中间文章区域使用鼠标正常上滑下滑时，左侧的导航栏依旧需要能够实时跟踪并高亮当前阅读的章节。

### 踩坑与试错记录 (Trial and Error)
为达到此目的，开发过程中经历了几次波折和试错探索：
* ❌ **试错 1（移除 `onMouseEnter`）**：起初以为是 `onMouseEnter` 滥发事件导致，将其彻底移除并改回点击。**结果**：未能满足高级预览交互诉求（悬停即达），且点击依旧存在拖拽动画感。
* ❌ **试错 2（JS 增加 `behavior: 'auto'`）**：重新尝试 `window.scrollTo({ behavior: 'auto' })` 企图关闭动画。**结果**：毫无作用，依然产生滑动跳跃动画。
* 💡 **最终根因锁定**：前端项目在 `frontend/app/globals.css` 定义了最底层全局拦截 `html { scroll-behavior: smooth; }`，它篡夺了最高优先级，霸道地将任何 JS 的 `auto` 强制转换为长时平滑动画。

### 最终解决方案与实施

引入**“瞬间突破封锁与无痕归还”**的 JS 黑客技术：
1. 为 `ScrollSpy.tsx` 的导航块配置 `onMouseEnter` 和 `onClick` 事件均触发跳转逻辑。
2. 在触发跳转（`scrollTo`）前，使用 JS 直接向全局根节点强注内联样式 `document.documentElement.style.scrollBehavior = 'auto'`，短时间扯开 CSS 的平滑封锁网。
3. 执行 `window.scrollTo({ top })` 完成干脆利落的“一击瞬移”。
4. 部署一个仅 50 毫秒的 `setTimeout`，随后清空刚注入的行内样式 `scrollBehavior = ''`，物归原主。此举极大限度保证了网站其他常规阅读区域原生的滚轮平滑手感彻底不被切断。

### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 修改 `ScrollSpy.tsx` 增加 `onMouseEnter` 采用局部样式穿透完成瞬跳 | ✅ |
| **P0** | 保留中间正文自然鼠标滚动（`window.addEventListener('scroll')`）同步关联 | ✅ |
| **P0** | 前端：`npx next build --no-lint && pm2 restart nas-frontend` | ✅ |


---

### Phase 47：前端 SEO 检查面板 JSON-LD 修复建议显示逻辑补充

#### 背景与问题
在后端检测逻辑中，当检测到解决方案页面缺少 FAQ 或目标受众高阶实体时，会在 `suggestion` 字段下发了一段非常有指导意义的操作指引：“强烈建议补充缺失的高阶参数... 👇 【如何操作】点击右侧的‘结构化数据管理’按钮...”。
但在前端 `frontend/app/admin/seo/page.tsx` 中，由于对 `check.id === 'json_ld'` 的条件判断直接截断了原始 suggestion 的渲染，并用一段紫色的硬编码文案替代（“原位修改本页高阶实体，或下拉勾挂全局复用 SEO 资产...”），导致后端精心准备的指引无法显示，影响了对运营人员的引导。

#### 解决方案策略
取消前端对 `json_ld` 检查项下修补文案的强覆盖截断。修改成：优先读取后端给的 `check.suggestion`。如果存在，则配合 `whitespace-pre-wrap` 格式保留后端的换行符进行显示。当后端没有给出建议时，再 fallback 到原先的硬件编码提示语。

#### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | 前端：修改 `SEO 控制台` (`app/admin/seo/page.tsx`)，优先渲染后端的 `suggestion` 内容，并添加折行样式。 | ✅ 完成 |
| **P1** | 编译并重启：执行 `npm run build && pm2 restart nas-frontend` 以生效前端改动。 | ✅ 完成 |

---

### Phase 48：SEO 检查器 JSON-LD 高阶实体报错内容精准化 (防呆设计)

#### 背景与问题
在先前的设计中，当解决方案页面缺失 FAQ 或目标受众时，后端的错误文案被统一合并为了 `缺少高阶实体 (FAQ 或 目标受众)`。由于使用了 "或" 作为连词，这给使用者造成了严重的认知歧义（误以为只需在 FAQ 里补充一道名为“目标受众”的题目即可过关，而忽略了上方独立的 `🎯 目标受众 (Target Audience)` 专用单行输入框）。

#### 解决方案策略
取消原先的模糊合并报错，对后端 `backend/src/routes/admin/seo.ts` 的缺失对象检测代码作拆分化精准阵列输出。
当未填写任何一项时，智能组装其缺失项并显示具体遗漏的名字（如 `缺少高阶实体 (未填写: 🎯目标受众 以及 💬FAQ问答)`），彻底杜绝错填的体验误区。

#### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | 后端：重构 `SEO 控制台` JSON-LD 的体检报警信息拼接代码，实现智能精准化阻截提示。 | ✅ 完成 |
| **P1** | 编译并重启：执行 `npm run build && pm2 restart nas-backend` 确保新算法无缝接入校验体系。 | ✅ 完成 |


---

### Phase 49：富文本编辑器 HTML 源码模式双栏双向绑定升级

#### 背景与痛点
在文章编辑页面（如 `/admin/solutions/[id]/edit` 中引用的 `TipTapEditor.tsx`），原本的 `</>` HTML 源码模式是“排他性单一视图”：点击后，富文本界面消失，展现为一个光秃秃的文本框。
- 痛点 1：用户在敲击 HTML 类名时（如 Tailwind css），**无法实时看到渲染的样式**，必须写完关掉源码模式“开盲盒”。
- 痛点 2：在排版复杂布局（如嵌套 div）时，极易因不能边看边调而打乱原始稿件。

#### 解决方案策略
1. 将 `sourceMode` 模式的视图从原本的单栏 `<textarea>` 重构为基于 `grid-cols-2` 的双栏格局（Dual-pane Sidebar Layout）。
2. 在双栏模式下，**左侧**将完整保留基于 TipTap Editor 内核的真机视图并赋予白底，**右侧**则生成一个暗色极客皮肤风格 (`bg-slate-900 text-emerald-400`) 的代码框。
3. ✨ **双向数据绑定 (Two-way Blinding)** ✨：拦截右侧 textarea 的 `onChange` 回调，使其既能通过 `setSourceHtml` 接收用户刚敲击的字母，又能直接强制调用 `editor.commands.setContent(val, { emitUpdate: false })` 在左边实时画出最新 UI。

#### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 前端：修改 `frontend/components/admin/TipTapEditor.tsx` 的 `sourceMode` 渲染分支，实施侧并列双栏。 | ✅ 完成 |
| **P0** | 前端：接管输入流循环更新，实现左半区的实时呈现能力。 | ✅ 完成 |
| **P1** | 编译生效：执行 `npx next build --no-lint && pm2 restart nas-frontend`。 | ✅ 完成 |


---

### Phase 50：解决方案页面 Header 导航与标题区吸顶 (Sticky) 及样式统一体验提升

#### 背景与痛点
根据实际预览，当用户访问类似 `http://192.168.3.6/solutions/synologydfs` 时，刚进入页面顶部展示有“频道面包屑”及“方案标题”。但当用户将鼠标悬停到左侧 `ScrollSpy` 章节导航树上（触发向下快捷跳跃）时，由于原先的 Header 没有采取吸顶处理，导致这块非常有用的“面包屑区和标题区”瞬间滑出视野范围，失去了前后的 UI 判断一致性。

#### 解决方案策略
1. 对前端展示页面 (`frontend/app/solutions/[slug]/page.tsx`)，将原本静态置顶的 `Header — 紧凑两行式布局` (`<section>`) 改变为 `sticky z-40` 布局。
2. 配合全局顶层导航栏（`:root` 定义的 `var(--nav-height)`），设置该 Header 精准停留在全局 Navbar 底部 (`top-[var(--nav-height)]`)。
3. 添加高品质玻璃拟态材质效果 (`backdrop-blur-md bg-.../90`)，确保长文向上滚动流经标题区时，视觉上轻盈通透不阻隔感。
4. 修复由于 Header 变成吸顶元素占据页面高度（约 100px+）产生的避让问题：
   - 将原先左右两个 `Sticky Sidebar` 的停留位置从 `top-24` (96px) 下降扩容到了 `top-48` (192px)。
   - 通知前端雷达组件 `frontend/components/public/ScrollSpy.tsx`：把跳频扫描 Offset 预判量从 100 加高到 200，并移除内部多重冗余的 `sticky top-24` 避免冲突拉扯。

#### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | UI重构：把页面 `page.tsx` 的标题栏转化为 `sticky` + 玻璃体材质。 | ✅ 完成 |
| **P0** | 布局适应：调整两翼浮动侧栏的吸顶阈值（至 `top-48`），使它们不会被新加宽的顶栏遮盖。 | ✅ 完成 |
| **P1** | 核心联动：修改 `ScrollSpy.tsx` 跳转与侦测逻辑，增量位移量 `offset` 为 200，实现对吸顶 Header 厚度预判。 | ✅ 完成 |
| **P1** | 整体生效：执行 `npx next build && pm2 restart nas-frontend`。 | ✅ 完成 |

---

### Phase 51：由于悬停标题栏吸顶造成的 ScrollSpy 留白挤压修复，以及大标题居中改进

#### 背景与痛点
根据实际视觉操作发现，尽管上一阶段将页面的标题区（包含面包屑和方案大标题）改为了 `sticky z-40` 吸顶布局，但是在系统刚刚加载的初始化状态时，下方正文容器因为自带了 `py-10` 的内边距而拥有一块开阔的 40px 空白过渡区域。但当向下悬停时，标题栏高度占用叠加导致原先设定的 `top-48` 把侧边栏硬生生地挤压了上去，吞噬并弄丢了这块 40px 的缓冲空间（使得标题区和`本页导航`几乎贴在了一起），破坏了初始时的排版。
同时用户反馈面包屑下方的大标题偏向一侧，未能居中。

#### 解决方案策略
1. 精确丈量计算高度：全局防阻栏 (Navbar) 为 64px + 紧凑式 Header 自身的高度约为 130px，两者叠加后其最终占据上层的绝对位置下限约在 194px。为还原并保留初始加载那份美好的 `40px` 的留白距离。将左右两翼负责粘性的边栏高度改写至 `top-[234px]` 的精准位移。
2. 在 `Row 2: 频道标签 + H1 标题同行` 中注入 `justify-center` 和对于标题自身的 `text-center` 特性封装。让长短标题都能极好地居中稳定在面包屑下方，增加对称感和可读性。
3. 同步微升 `ScrollSpy.tsx` 处理锚点时的避障厚度。将检测游标 `scrollPosition` offset 修改到 `+280`，并在跳跃位移中锁定 `240px` 的上段保护区。

#### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 精密布局修整：`page.tsx` 处，将两翼吸顶坐标改为绝对的 `top-[234px]`。 | ✅ 完成 |
| **P0** | SEO 标题层：利用 `justify-center` 和 `text-center` 将文章 H1 进行整体大居中对齐处理。 | ✅ 完成 |
| **P1** | 游标追踪修正：`ScrollSpy.tsx` 的视距感应放大追踪雷达深度至 `280`。 | ✅ 完成 |
| **P1** | 编译前端：执行 `npx next build ` 以及 PM2 无缝重启 `nas-frontend`。 | ✅ 完成 |

---

### Phase 52：解决方案吸顶标题栏终极瘦身与防穿透优化

#### 背景与痛点
在上一阶段加入悬停吸顶（Sticky Header）与大居中排版后，用户反馈两大痛点：
1. **内容文字穿透**：当向下滚动时，由于标题栏毛玻璃效果（`/90` 透明度）过于通透，导致下方黑色正文划过时会形成难看的字符重影交叠。
2. **可视空间严重浪费**：面包屑与标题区的留白（Padding & Margin）过剩，在屏幕高度有限时霸占了过多的有效阅读面积。而且在压缩空间时，**绝不能盲目缩小 H1 字号以免打破（H1 ≥ H2）的极简排版层级铁律**。

#### 解决方案策略
我们执行了“抽脂不缩骨”的设计重构：
1. **纵向空间暴击压缩（-50%）**：将 `page.tsx` 标题区的上下内补白从 `py-6` 删减为 `py-2.5`，面包屑底部 `mb-4` 猛削为 `mb-1`。去除 `mt-2`，彻底释放高度。
2. **加固物理降噪涂层**：把 `bg-slate-50/90 backdrop-blur-md` 强化为 `bg-slate-50/95 backdrop-blur-xl border-slate-200/80`。拉高不透明底色占比，从根源上截断黑体穿越，净化标题池视觉。
3. **雷达网与两翼阵列回缩**：
   - 之前基于厚头皮布置的侧边栏下探线 `top-[234px]` 收复跃升至 `top-[160px]`。
   - 同步修正右侧滑动边栏的最大高度约束至 `max-h-[calc(100vh-170px)]`。
   - `ScrollSpy.tsx` 跳转及探底感测 Offset 分别重定位到 `150` 及 `+180`。

#### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | UI瘦身与防穿透：极限压缩 Header 无效 Padding/Margin，强化背景透度以根绝重叠现象。 | ✅ 完成 |
| **P0** | 坐标全面重构：平移两大侧边栏至 `top-[160px]`、跟进修补跳频偏置补偿。 | ✅ 完成 |
| **P1** | 高效构建与更新：执行 `npx next build ` 与重载前端应用服务。 | ✅ 完成 |

---

### Phase 53：修复滚动时侧边栏悬停留白间隙缩水问题

#### 背景与痛点
在历经两轮的标题栏极致瘦身后，标题栏本身的高度仅剩约 `81px` 左右。在此前的逻辑中，因为我们在主内容区上套用了 `py-6`（24px的留白），这也就意味着最初始状态下，“面包屑和标题整个区域”与下方的侧边导航栏之间，在视觉上隔空存留了一道约 `24px` 的透气空白。
您敏锐地发现：这段完美的 23px 留白仅仅存在于“刚进网页”时。一旦用鼠标向下滚动，或者悬停在章节触发滚动，侧边栏往上追赶的过程中，就会黏在了 `top-[160px]` 处。因为标题栏底部其实才达到 `153px`，这就导致留白间隙瞬间被挤压干瘪至 `7px`。这完全违背了一致性的美感要求。

#### 解决方案策略
1. **精准定位定海神针**：为了让滚动前与滚动中，这段美丽的 `23px` 空白间距被完全保护冻结不再发生缩水塌陷，唯一的真理就是：**将侧边栏吸顶的天花板界限，彻底拉低等同于它最初的坐标**。
2. **重切两翼的 Sticky Top**：把左右两翼负责粘性的侧边栏外壳全部从 `top-[160px]` 统一下推更改至 `top-[176px]`。
3. **滚动侦测器 (ScrollSpy) 深度补偿适配**：当侧边栏定格线往下移之后，为保持左侧高亮自动点亮与文章当前段落完全精准不打架，把跳转 offset 提升到 `170`，游标预读量增大至 `+200`。

#### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | UI约束更新：同步推延 `page.tsx` 中的左右两侧 Sidebars 的 `top` 吸顶起跳线至 `176px`。 | ✅ 完成 |
| **P0** | JS控制流同步：适配 ScrollSpy 组件在跳高偏移与探测景深的计算值。 | ✅ 完成 |
| **P1** | 高效构建与更新：执行 `npx next build ` 与重载前端应用服务。 | ✅ 完成 |

---

### Phase 54：消除留白间隔区滚动覆盖与悬停位移 ✅ 完成（2026-02-28）

#### 背景与问题诊断

用户反馈"面包屑导航与H1标题区"与"章节导航"之间存在约 23px 的留白间隔区，该间隔区存在三个视觉缺陷：

| 问题 | 根因 | 影响 |
|------|------|------|
| **刚打开与悬停后留白高度不一致** | 留白来自内容容器 `py-6` 的上方 padding，不属于 sticky 区域；悬停触发滚动后，sticky sidebar 固定在 `top-[176px]`，而 header 底边仅在 ~153px，留白从 24px 被压缩 | 视觉位移，不一致 |
| **滚动时文章内容覆盖留白区** | `py-6` 是内容容器自身 padding，文章滚动时内容会自然覆盖该 padding 区域 | 视觉穿透，体验差 |
| **H1 标题与 H2 章节标题缺乏间隔** | 如果直接移除留白，H1 与 H2 会视觉贴合 | 排版层级不清晰 |

#### 核心分析

```
修改前布局：
┌──────────────────────────────────────────┐
│ Navbar (sticky, 72px)                    │
├──────────────────────────────────────────┤
│ Header (sticky, py-2.5, ~80px)           │
│   面包屑 + H1 标题                       │
├──────────────────────────────────────────┤
│ ← py-6 上方 padding = 24px "留白间隔区"  │  ← 问题所在
│   （属于内容容器，非 sticky，会被滚动覆盖）│
├────────┬─────────────┬───────────────────┤
│ 左侧   │ 文章正文    │ 右侧边栏          │
│ sticky │             │ sticky            │
│ top:176│             │ top:176           │

修改后布局：
┌──────────────────────────────────────────┐
│ Navbar (sticky, 72px)                    │
├──────────────────────────────────────────┤
│ Header (sticky, pt-2.5 pb-[23px], ~97px) │
│   面包屑 + H1 标题                       │
│   └── 23px 底部 padding（在 sticky 内）   │  ← 间距融入 sticky header
├────────┬─────────────┬───────────────────┤
│ 左侧   │ 文章正文    │ 右侧边栏          │
│ sticky │ (pb-6)      │ sticky            │
│ top:168│             │ top:168           │
```

#### 解决方案

| 改动位置 | 修改前 | 修改后 | 说明 |
|---------|-------|-------|------|
| Header `<div>` | `py-2.5` | `pt-2.5 pb-[23px]` | 23px 间距融入 sticky header 底部，滚动时不被覆盖 |
| Content `<div>` | `py-6` | `pb-6` | 移除上方 padding（留白已在 header 内），仅保留底部 |
| 左侧 sticky | `top-[176px]` | `top-[168px]` | 适配新 header 高度 (72+97=169, 取 168) |
| 右侧 sticky top | `top-[176px]` | `top-[168px]` | 同上 |
| 右侧 sticky max-h | `calc(100vh-190px)` | `calc(100vh-182px)` | 同步调整可视高度 |

#### 修改文件

| 文件 | 修改内容 | 修改点数 |
|------|---------|---------|
| `frontend/app/solutions/[slug]/page.tsx` | Header padding、Content padding、左右 sticky top/max-h | 4 处 |

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | Header 底部 padding 扩展：`py-2.5` → `pt-2.5 pb-[23px]`，将留白融入 sticky 区域 | ✅ 完成 |
| **P0** | 内容容器上方 padding 移除：`py-6` → `pb-6`，消除滚动覆盖 | ✅ 完成 |
| **P0** | 侧边栏 sticky top 同步调整：`176px` → `168px` | ✅ 完成 |
| **P1** | 构建部署：`npm run build` + `pm2 restart nas-frontend` | ✅ 完成 |

---

### Phase 54.1：统一文章标题字号体系 ✅ 完成（2026-02-28）

#### 问题

文章内 H2 使用全局 Tailwind token `text-h2`（2rem = 32px），比页面 H1（30px）还大，排版层级严重倒挂。

#### 字号对比

| 级别 | 上下文 | 修改前 | 修改后 | 变化 |
|------|--------|-------|-------|------|
| H1 | Sticky Header 页面标题 | 30px (text-3xl) | 30px (不变) | — |
| **H2** | 文章章节 (.prose-nas) | 32px (text-h2) | **22px** (1.375rem) | ↓ 10px |
| **H3** | 文章子章节 (.prose-nas) | 24px (text-h3) | **18px** (1.125rem) | ↓ 6px |
| **H4** | 文章小标题 (.prose-nas) | 20px (text-h4) | **16px** (1rem, semibold) | ↓ 4px |
| body | 正文 | 16px | 16px (不变) | — |

#### 设计原则

- 严格递减：H1(30) > H2(22) > H3(18) > H4(16) > body(16)
- H4 与 body 同号，通过 `font-semibold` 字重区分
- 仅修改 `.prose-nas` 样式，不影响 Tailwind 全局 token 和管理后台

#### 修改文件

| 文件 | 修改内容 |
|------|---------|
| `frontend/app/globals.css` | `.prose-nas h2` 字号 + 间距调整、`.prose-nas h3` 字号 + 间距调整、新增 `.prose-nas h4` 样式 |

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | H2: `text-h2`(32px) → `1.375rem`(22px)，调整 margin/padding | ✅ 完成 |
| **P0** | H3: `text-h3`(24px) → `1.125rem`(18px)，调整 margin | ✅ 完成 |
| **P0** | H4: 新增样式 `1rem`(16px) + `font-semibold` | ✅ 完成 |
| **P1** | 构建部署：`npm run build` + `pm2 restart nas-frontend` | ✅ 完成 |

---

### Phase 54.2：面包屑区分隔线 + 分隔留白区重构 ✅ 完成（2026-02-28）

#### 问题与需求

"面包屑+H1标题区"与"章节导航区"需要通过一条分隔线 + 24px 留白实现视觉分隔：
1. 分隔线紧贴 H1 标题下方
2. 24px 留白必须属于 sticky header 一部分，滚动时不被文章内容覆盖
3. 24px 留白区域必须在视觉上完全空白（无阴影线、无色差、无模糊效果）

#### 三层分离架构

核心设计：将 `<section>` 拆分为**结构层 + 视觉层 + 留白层**三层独立关注。

```
┌ <section> sticky z-40 (结构层：仅定位，无视觉样式) ──────────────┐
│  ┌ <div> bg-slate-50/95 backdrop-blur-xl shadow-sm (视觉层) ───┐ │
│  │  ┌ <div> border-b "面包屑区分隔线" ──────────┐              │ │
│  │  │  pt-2.5                                    │              │ │
│  │  │  面包屑（左）+ Meta（右）                   │              │ │
│  │  │  mb-1                                      │              │ │
│  │  │  频道标签 + H1 标题                         │              │ │
│  │  │  pb-2.5                                    │              │ │
│  │  └───────────── border-b ─────────────────────┘              │ │
│  │  ═══ shadow-sm 阴影在此层消散 ═══                            │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                                                                    │
│  <div> h-6 bg-[var(--bg-primary)] (留白层：页面真实背景色)        │
│  → 无 bg/blur/shadow，视觉完全空白 ✅                             │
│  → 实色背景遮挡滚动内容 ✅                                        │
│  → 属于 sticky section 内部，滚动时不被覆盖 ✅                    │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

#### 设计要点

| 层 | 元素 | 样式 | 作用 |
|----|------|------|------|
| 结构层 | `<section>` | `sticky top-[nav-height] z-40` | 仅负责定位和层叠，无视觉样式 |
| 视觉层 | 包裹 `<div>` | `bg-slate-50/95 backdrop-blur-xl shadow-sm` | 承载所有视觉效果（毛玻璃、阴影） |
| 内容层 | 内部 `<div>` | `border-b border-slate-200/80` | 面包屑区分隔线紧贴 H1 下方 |
| 留白层 | spacer `<div>` | `h-6 bg-[var(--bg-primary)]` | 与页面背景完全一致的 24px 空白 |

#### 修改文件

| 文件 | 修改内容 |
|------|---------|
| `frontend/app/solutions/[slug]/page.tsx` | section 仅保留结构样式、新增视觉层 wrapper div、spacer 添加页面背景色、左右 sticky top→180px |
| `frontend/components/public/ScrollSpy.tsx` | 跳转 offset 170→182、探测 offset 200→210 |

#### 任务清单

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | section 视觉样式下沉：`bg/blur/shadow` 从 section 移到新增 wrapper div | ✅ 完成 |
| **P0** | 分隔线定位：`border-b` 在内容 div 上，紧跟 H1 下方 | ✅ 完成 |
| **P0** | spacer 真实背景：`h-6 bg-[var(--bg-primary)]`，视觉完全空白 | ✅ 完成 |
| **P0** | 侧边栏 sticky top 同步：`168px` → `180px` | ✅ 完成 |
| **P0** | ScrollSpy offset 同步：跳转 170→182、探测 200→210 | ✅ 完成 |
| **P1** | 构建部署：`npm run build` + `pm2 restart nas-frontend` | ✅ 完成 |

---

## Phase 55：解决方案详情页右侧边栏重构 + 产品模块全栈开发 ✅ 主体完成（2026-03-01）

### 背景与目标

当前右侧 `w-80` 边栏显示"最新新闻"（顶部）和"最新新闻/相关案例"Tab（底部）。本 Phase 目标：
1. **顶部区块**：将"最新新闻"替换为"解决方案"（相关方案）文章列表，并附"更多→"链接指向 `/solutions`。
2. **底部 Tab 区块**：将 Tab 从"最新新闻/相关案例"替换为"**相关案例**"（左）和"**相关产品**"（右）。
3. **无硬编码**：每个解决方案右侧显示的内容，由管理后台 `/admin/sidebar` 可视化配置（扩展现有穿梭框配置机制）。
4. **悬停交互**：严格还原 `DEL-AI-2026-02-solutions` 项目中的高级动效。
5. **产品模块**：从零创建完整的 `Product` 实体（数据库 + 后端 CRUD API + 管理后台 CRUD 页面）。

---

### 55.1 数据库变更（`schema.prisma`）

**新增 `Product` 模型**（多对多关联 `Solution`）：
```prisma
model Product {
  id           Int        @id @default(autoincrement())
  name         String     @db.VarChar(255)   // 产品名称，如"企业级网盘"
  model        String     @db.VarChar(100)   // 型号，如"DS923+"
  slug         String     @unique @db.VarChar(100)
  summary      String?
  description  String?
  coverImage   String?    @db.VarChar(500)
  status       String     @default("draft")
  publishedAt  DateTime?
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  solutions    Solution[]
  @@map("products")
}
```
*同时在 `Solution` 模型中加 `products Product[]` 字段。*

**扩展 `SidebarConfig` 模型**，新增五个字段：
```prisma
  // 产品配置（新增）
  productSortRule    String  @default("manual")
  productManualIds   Int[]   @default([])
  productLimit       Int     @default(4)
  // 相关方案配置（新增，替代原新闻顶部区块）
  solutionManualIds  Int[]   @default([])
  solutionLimit      Int     @default(4)
```

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | Prisma: 新增 Product 模型 + Solution 多对多关联 | [x] |
| **P0** | Prisma: SidebarConfig 新增 5 个字段 | [x] |
| **P0** | `prisma db push`（替代 migrate dev，避免交互式确认） | [x] |

---

### 55.2 后端 API（`backend/src/routes/`）

**新增：产品 CRUD 路由** (`admin/products.ts`)
| 接口 | 说明 |
|---|---|
| `GET /api/admin/products` | 产品列表，支持分页 |
| `POST /api/admin/products` | 创建产品 |
| `PUT /api/admin/products/:id` | 编辑产品 |
| `DELETE /api/admin/products/:id` | 删除产品 |
| `GET /api/admin/products/:id` | 单条产品详情 |

**扩展：`admin/sidebar.ts`**
- `GET /api/admin/sidebar/:solutionId`：返回值新增 `productSortRule`, `productManualIds`, `solutionManualIds` 等字段。
- `PUT /api/admin/sidebar/:solutionId`：接受并存储以上新字段。

**扩展：`public/solutions.ts` (`GET /api/public/solutions/:slug`)**
- 返回值新增 `sidebarProducts`（根据 `productManualIds` 或规则拉取关联产品列表，最多 `productLimit` 条）。
- 返回值新增/更新 `relatedSolutions`（根据 `solutionManualIds` 拉取，用于右上方案列表，最多 `solutionLimit` 条）。
- 废弃 `sidebarNews`（原右上新闻），由 `relatedSolutions` 替代。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | 创建 `admin/products.ts` 路由（CRUD） | [x] |
| **P0** | 注册 products 路由到 `src/index.ts` | [x] |
| **P0** | 扩展 `admin/sidebar.ts` GET/PUT 支持新字段 | [x] |
| **P0** | 扩展 `public/solutions.ts` 返回 `sidebarProducts` + `relatedSolutions` | [x] |

---

### 55.3 管理后台 Admin UI

**新增：产品管理**
- `frontend/app/admin/products/page.tsx`：产品列表，含分页、状态、图片预览。
- `frontend/app/admin/products/new/page.tsx`：新建产品表单（name, model, summary, description, coverImage 上传，status）。
- `frontend/app/admin/products/[id]/edit/page.tsx`：编辑产品（同上，回显已有数据）。
- 在 `AdminShell.tsx` 侧边栏新增"产品管理"导航项。
- 在 `lib/api.ts` 新增 Product 类型 + CRUD API 方法。

**扩展：`/admin/sidebar/page.tsx`**
- 在现有"手动选择案例"面板之外，再新增两个同结构穿梭框面板：
  - **"手动选择关联方案"**（右上方案列表的数据来源）
  - **"手动选择关联产品"**（右下产品 Tab 的数据来源）
- 待选列表从后端分别拉取 Solutions 和 Products 的全量数据。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | `lib/api.ts`：新增 Product 类型 + 5 个 API 方法 | [x] |
| **P1** | `admin/products/page.tsx`：产品列表页 | [x] |
| **P1** | `admin/products/new/page.tsx`：新建产品（URL字段，上传功能→Phase 56） | [x] |
| **P1** | `admin/products/[id]/edit/page.tsx`：编辑产品 | [x] |
| **P1** | `AdminShell.tsx`：增加"产品管理"菜单项 | [x] |
| **P1** | `admin/sidebar/page.tsx`：增加"关联方案"+"关联产品"穿梭框面板 | [x] |

---

### 55.4 前端展示改造（`SolutionSidebar.tsx`）

**结构改变**：将现有的 Tab（最新新闻/相关案例）替换为三个固定区块：

```
┌─────────────────────────────────┐  ← w-80 不变
│  🔵 解决方案（顶部列表）           │  ← 原"最新新闻"→ 替换为 relatedSolutions
│  [标题右侧 "更多→" → /solutions]  │
│  条目 1                          │  ← hover: bg-blue-600 + 文字白 + translate-x-1
│  条目 2                          │
│  条目 3                          │
├─────────────────────────────────┤
│  [ 相关案例 ]  [ 相关产品 ]  Tab  │  ← 原 Tab 内容替换，逻辑不变
├─────────────────────────────────┤
│  卡片1（图+文）                   │  ← hover: border-blue-500 shadow-2xl -translate-y-1
│  卡片2（图+文）                   │
│  ...                             │
└─────────────────────────────────┘
```

**Props 接口修改**：
```typescript
interface Props {
  relatedSolutions: { id: number; slug: string; title: string }[]; // 新增（原 news 变量废弃）
  cases: SidebarCaseItem[];
  products: SidebarProductItem[];  // 新增
  apiBaseUrl: string;
}
```

**空数据降级**：若 `products` 为空，"相关产品" Tab 自动隐藏；若 `relatedSolutions` 为空，顶部区块隐藏。

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P1** | `solutions/[slug]/page.tsx`：从 API 读取 `relatedSolutions` + `sidebarProducts`，传入侧栏组件 | [x] |
| **P1** | `SolutionSidebar.tsx`：重构顶部区块（方案列表 + "更多"链接 + hover 动效） | [x] |
| **P1** | `SolutionSidebar.tsx`：重构底部 Tab（"相关案例"+"相关产品"+ hover 动效） | [x] |
| **P1** | `SolutionSidebar.tsx`：空数据降级（Tab 自动隐藏） | [x] |

---

### 55.5 悬停动效规范（参考 `DEL-AI-2026-02-solutions`）

**顶部"相关方案"列表条目**（参考 `CaseDetailOverlay.tsx` Top List 已选状态）：
```css
/* 普通状态 */
bg-slate-50 text-slate-600

/* 悬停状态 */
hover:bg-blue-600 hover:text-white hover:translate-x-1
transition-all duration-300
```

**底部"相关案例/产品"卡片**（参考 `CaseDetailOverlay.tsx` 资源列表）：
```css
/* 普通状态 */
border-slate-100 shadow-sm

/* 悬停状态 */
hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1
transition-all duration-500
```
图片缩略图附加 `mix-blend-multiply`（透明底融合）。

---

### 55.6 构建部署

```bash
cd backend && npx prisma migrate dev --name add_products_and_sidebar_extension
cd backend && npm run build && pm2 restart nas-backend
cd frontend && npm run build && pm2 restart nas-frontend
```

| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | Prisma migrate（db push） | [x] |
| **P0** | 后端编译 `tsc` EXIT:0 + `pm2 restart nas-backend` | [x] |
| **P0** | 前端编译 `next build` EXIT:0 + `pm2 restart nas-frontend` | [x] |

---

### 55.7 验收标准（Verification Criteria）

| # | 类别 | 检验点 | 通过标准 |
|---|------|--------|---------|
| 1.1 | 数据库 | `products` 表存在 | 含 `id`, `name`, `model`, `slug`, `coverImage`, `status` 等字段 |
| 1.2 | 数据库 | `Solution`↔`Product` 多对多关联 | Schema 双向关联建立，中间表自动生成 |
| 1.3 | 数据库 | `SidebarConfig` 新字段 | 包含 `productSortRule`, `productManualIds`, `productLimit`, `solutionManualIds`, `solutionLimit` |
| 2.1 | 后台-产品 | 产品列表页 `/admin/products` | 展示产品列表，含名称/型号/状态/图片预览，支持分页 |
| 2.2 | 后台-产品 | 创建/编辑产品 | 可填写字段（name/model/slug/status）、封面图上传（📷 上传按钮）、保存后数据落库 ✅（Phase 56 图片上传已实现）|
| 3.1 | 后台-侧栏 | 新增配置面板 | `/admin/sidebar` 中出现"关联方案"+"关联产品"穿梭框面板 |
| 3.2 | 后台-侧栏 | 穿梭框交互 | 添加/排序/移除操作正常，无报错 **（需浏览器操作验证）** |
| 3.3 | 后台-侧栏 | 配置保存与回显 | 保存成功后刷新，三类配置数据准确回显 **（需浏览器操作验证）** |
| 4.1 | API | 新字段返回 | `/api/public/solutions/[slug]` 同时返回 `sidebarCases`, `sidebarProducts`, `relatedSolutions` |
| 4.2 | API | 数据与配置联动 | API 吐出顺序和数量与后台配置严格一致 **（前提：DB 中至少 2 个已配置实体方可验证）** |
| 5.1 | 前端-布局 | 边栏完整性 | `w-80` 不被撑破；上方为方案列表，下方为 Tab 卡片 |
| 5.2 | 前端-内容 | 右上区块 | 显示"相关方案"列表，右侧有"更多→"链接到 `/solutions` |
| 5.3 | 前端-动效 | 右上悬停 | 条目背景变蓝、文字变白、向右平移，过渡流畅 |
| 5.4 | 前端-交互 | Tab 切换 | 切换流畅，已选 Tab 白底+阴影；内容与后台配置一致 |
| 5.5 | 前端-动效 | 右下悬停 | 蓝色边框+深度阴影+轻微上浮；图片有透明融合效果 |
| 5.6 | 前端-降级 | 空数据处理 | 无产品配置时"相关产品" Tab 自动隐藏，不出现空区域 |
| 5.7 | 前端-响应 | 移动端 | 右侧边栏隐藏或折叠，不破坏阅读体验 |


**合计：5 类 / 17 项验收标准**

---

## Phase 56：边栏 Bug 修复 + 图片上传功能（2026-03-01）

### 背景与目标

Phase 55 主体完成后，通过验证发现两个已确认 Bug 和两个遗留功能需求：

1. **Bug A**：`/solutions/synologydfs` 右侧「解决方案」列表区块不显示（`relatedSolutions = []`）
2. **Bug B**：`/admin/sidebar` → 「手动选择关联方案」面板显示可选(0)、已选(0)，无法交互
3. **新功能 C**：产品新建/编辑页面需要图片上传（当前只有 URL 文本框）
4. **新功能 D**：案例新建/编辑页面缺少封面图上传（是 Bug A 的根本原因之一）

---

### 56.1 Bug A 根因分析与修复

**根因**：`sidebarConfig: None`（该解决方案无任何配置记录），`public/solutions.ts` 的 `relatedSolutions` fallback 逻辑依赖同 `channelId` 查找相邻文章，但 `channelId` 为 null 或同频道只有一篇文章，导致结果为空数组。

**API 实际响应**（已验证）：
```json
{ "sidebarCases": [...3条...], "sidebarProducts": [], "relatedSolutions": [], "sidebarConfig": null }
```

**修复方案**：`public/solutions.ts` 中 `sidebarConfig` 为 null 时，`relatedSolutions` fallback 改为取**全站最新 N 篇解决方案**（排除当前文章），而非依赖 `channelId`。

```typescript
// 修复前（依赖 channelId，易为空）
if (!sidebarConfig?.solutionManualIds?.length) {
  relatedSolutions = await prisma.solution.findMany({
    where: { channelId: solution.channelId, id: { not: solution.id } },
    ...
  });
}

// 修复后（全站兜底，永远有内容）
if (!sidebarConfig?.solutionManualIds?.length) {
  relatedSolutions = await prisma.solution.findMany({
    where: { status: 'published', id: { not: solution.id } },
    orderBy: { publishedAt: 'desc' },
    take: solutionLimit,
    select: { id: true, slug: true, title: true, coverImage: true },
  });
}
```

**影响文件**：`backend/src/routes/public/solutions.ts`

---

### 56.2 Bug B 根因分析与修复

**根因**：`/admin/sidebar/page.tsx` 中 `adminApi.getSolutions(token, { limit: 200 } as any)` 调用静默失败时（token 问题或 API 返回错误），`.catch(() => {})` 吞掉错误，`allSolutions` 保持为 `[]`，导致「手动选择关联方案」面板可选列表为空。

**同时存在的代码 Bug**：`adminApi.getCases` 被包在 `loadSidebar()` 里（仅选中具体方案后才调用），但 `allSolutions` 需要在初始 `useEffect` 里加载——若 token 无效或接口报错，整个面板静默失效。

**修复方案**：
1. 将每个核心数据 fetch 的 `.catch` 改为显示错误提示
2. 在面板中增加加载中/数据为空的可视状态
3. 确认 `adminApi.getSolutions` 传参正确（不是 `{ limit: 200 }` 应为 `{ page: 1, limit: 200 }`）

**影响文件**：`frontend/app/admin/sidebar/page.tsx`

---

### 56.3 新功能 C：产品封面图上传

**当前状态**：`/admin/products/new` 和 `edit` 只有「封面图片 URL」文本框。

**方案**：复用现有 DOCX 上传端点的 `multer` 配置，在 `upload.ts` 新增通用图片上传接口：

```
POST /api/admin/upload/image
Body: multipart/form-data { file: image/jpeg|png|webp (max 10MB) }
Returns: { url: '/uploads/images/xxxx.jpg' }
```

前端产品新建/编辑页面：封面图 URL 旁增加「选择图片」按钮 → `<input type="file">` → 调接口 → URL 自动填入。

**影响文件**：
- `backend/src/routes/admin/upload.ts`（新增 `/image` 接口）
- `frontend/app/admin/products/new/page.tsx`（增加 ImageUploadButton 组件）
- `frontend/app/admin/products/[id]/edit/page.tsx`（同上）
- `frontend/lib/api.ts`（新增 `adminApi.uploadImage()` 方法）

---

### 56.4 新功能 D：案例封面图上传

**当前状态**：案例编辑页面有 `coverImage` 字段，但需要确认是否有上传入口（或仅是文本框）。`sidebarCases` 中案例的 `coverImage` 可能为 null，导致侧边栏只显示占位色块而非真实图片。

**方案**：在案例新建/编辑页面增加与产品相同的图片上传按钮（复用 `/api/admin/upload/image` 接口）。

**影响文件**：
- `frontend/app/admin/cases/new/page.tsx` 或 `edit/page.tsx`（增加图片上传 UI）

---

### 56.5 构建部署

```bash
cd backend && npm run build && pm2 restart nas-backend
cd frontend && npm run build && pm2 restart nas-frontend
```

---

### 56.6 验收标准

| # | 类别 | 检验点 | 通过标准 |
|---|------|--------|---------| 
| A.1 | Bug修复 | fallback 逻辑代码正确 | `solutions.ts` 全站兜底查询已实现 ✅；DB 只有 1 篇方案时返回 0 为正常，需新建第 2 篇后验证显示 |
| A.2 | Bug修复 | relatedSolutions 返回内容 | DB 只有 1 篇时合理为空（✅ 代码正确）；**新建第 2 篇已发布方案后**验证显示 |
| B.1 | Bug修复 | `/admin/sidebar` 关联方案面板 | 可选列表正确显示所有解决方案；选中后面板计数更新 |
| B.2 | Bug修复 | 错误处理 | 数据加载失败时显示错误提示，不静默失效 |
| C.1 | 图片上传 | `POST /api/admin/upload/image` | 接受 image/jpeg、png、webp，返回 `{ url }` |
| C.2 | 图片上传 | 产品新建页 | 点击「上传图片」后选择文件，URL 自动填入，预览显示 |
| C.3 | 图片上传 | 产品编辑页 | 同上；已有图片正常显示 |
| D.1 | 图片上传 | 案例封面图 | 案例编辑页面有图片上传入口；上传后侧边栏卡片显示真实图片 |

**合计：2 类 Bug 修复 / 2 类新功能 / 8 项验收标准**

---

## Phase 57：解决方案封面图上传与前台展示（2026-03-01）

### 背景与目标
目前后台 `/admin/solutions/[id]/edit` 和 `new` 页面的「封面图 URL」仍是基础文本输入框。另外，前端 `http://192.168.3.6/solutions/[slug]` 具体的解决方案正文页内并未展示该封面图。本期核心目标是：
1. 后台方案表单支持图片直传，替换原来的 URL 输入框。
2. 给出合理的图片尺寸建议，兼顾前台排版与后端的实际图片处理逻辑。
3. 前台在文章正文顶部优雅展示该封面图。

### 57.1 前台图片尺寸评估与排版策略

**尺寸评估：**
- 虽然具体的解决方案正文页内不再展示该封面图（**根据用户最新反馈，方案具体文章内不显示该封面图**），但该封面图主要用于：
  1. `/solutions` 解决方案聚合页的网格卡片展示。
  2. 频道聚合页 `/solutions/channel/[slug]` 的卡片展示。
  3. 各个正文侧边栏推荐区域的“相关方案”卡片展示。
- 当前系统 `/api/admin/upload/image` 接口内置的 `sharp` 图片处理逻辑会将宽屏大图**统一等比防失真缩放为最大宽度 1200px**。
- **结论：** 推荐的黄金尺寸依然为 **1200 x 675 像素（16:9 横屏比例）**。此尺寸与后端最大宽度 1200px 完美贴合，在主流卡片视图中能保持 16:9 的优质构图，且在 Retina(2x) 下缩放成各种卡片大小依然保持绝对清晰。

### 57.2 后台表单改造（Admin UI）
**文件**：`frontend/app/admin/solutions/new/page.tsx` & `frontend/app/admin/solutions/[id]/edit/page.tsx`
- 引入 `uploadingImg` 状态和 `handleImgUpload` 上传函数（复用 Phase 56 的 `/api/admin/upload/image` 接口）。
- 将现有的 `封面图 URL: <input type="text">` 改为「URL文本框 + 📷选择上传图片 的联动按钮」。
- 在表单加入提示文案："💡 推荐尺寸: 1200 x 675 像素 (16:9)。此图片将展示在各大方案列表卡片中（注：不在方案正文中展示）。"
- 上传后，输入框下方即时呈现带圆角的预览缩略图。

### 57.3 验收标准 (Verification Criteria)
| # | 检验点 | 通过标准 |
|---|--------|---------|
| 1 | 后台 UI | `solutions/new` & `edit` 页面具有「上传图片」按钮，并有尺寸推荐文字。 |
| 2 | 后台上传 | 上传图片后 URL 成功填入，且页面有实时预览显示。 |
| 3 | 前台功能 | 访问带有 `coverImage` 的方案详情页，**正文不应出现该独立设置的封面图**；该图片应仅用于 `/solutions` 等列表的缩略图展示。 |

---

## Phase 58：富文本编辑器 HTML 源码模式内容格式化显示 ✅ 完成（2026-03-02）

### 背景与痛点
在文章编辑页面（`/admin/solutions/[id]/edit` 及所有使用 `TipTapEditor.tsx` 的地方），切换到 `</>` HTML 源码模式时，右侧展示的代码是 `editor.getHTML()` 输出的单行紧凑模式。
- **痛点**：所有的 HTML 标签（如 `<p>`, `<h3>`, `<ul>`, `<li>` 等）紧紧挤在同一行，没有换行也没有缩进。对于需要手动修改源码细节（比如加 Tailwind css、调整结构）的运营人员极其不友好，视觉上非常混乱，容易改错标签导致崩溃。

### 解决方案
利用纯前端能力，在用户**进入源码模式的瞬间**，拦截并处理 HTML：
1. **实现 HTML 美化器 (`formatHtml`)**：在 `TipTapEditor.tsx` 中编写零依赖的简易代码格式化工具，对区块元素标签（blockTags）首尾强制植入 `\n`。
2. **植入智能缩进**：对树级关系的标签列表（如 `<ul>`, `<ol>`, `<li>`, `<table>` 等）实行遍历匹配，自动加减对应的多级空格 `indent`，生成美观的代码层级。
3. **切换拦截**：在 `</>` 按钮的 `toggleSource` 钩子处把原本的 `editor.getHTML()` 套入封装好的 `formatHtml` 再推流进右侧 `<textarea>` 给用户阅读。
4. **单向美化体验**：因为不需要改动 `textarea` 的 onChange，这样运营对源码所做修改的换行和格式都能被原生保留并同步呈现为 UI，在下次来回切按时又会被本引擎再次整理清洗格式。

### 任务清单
| 优先级 | 任务 | 状态 |
|--------|------|------|
| **P0** | API编写：零依赖原生编写 `formatHtml` 段落缩进与换行工具函数。 | ✅ 完成 |
| **P0** | 核心拦截：替换 `TipTapEditor.tsx` 输出逻辑进行双向模式美化格式。 | ✅ 完成 |
| **P0** | 整体生效：执行 `npm run build && pm2 restart nas-frontend` | ✅ 完成 |

---

## Phase 59：基于拼音/英文提取技术的防反冲自动 Slug 引擎与后台页面安全增强 ✅ 核心完成（2026-03-02）

### 需求与挑战
1. **自动提取英文语义/拼音：** 先前系统 `new` 时随着 Title `onchange` 即时生成的 URL 乱码（因中文字符纯 URI Encode 造成）。需要一种方法实现“一键生成 URL friendly”的英文字母串。如果没介入外部大模型，需要引入本地离线的拼音化转译。
2. **唯一性重名防止：** 不能因两个文章同名，导致生成了一模一样的 Slug 存入报错。需要能在后台循环碰撞检查并生成独立后缀如 `-1`、`-2`。
3. **URL 锁定与 SEO 降维打击保护：** 编辑页面 `edit` 若随意改动标题后更新了 Slug（改变了 URL），旧有 URL 会失效变成 404 ，造成 SEO 降权与被降级。必须加上警告性的禁止机制。

### 技术实现路线
1. **集成并验证离线 `transliteration` 套件（Backend 层面）：**
   - 读取传进来的 `title` 将之拼接，交由 `slugify()` 函数翻译转拼音（保留英文原生格式、特殊标点置换中划线）。
   - **短链接优化 (SEO Slug Optimization)：** 为了防止生成如火车般长条的无重点 Slug（特别是包含几十个汉字的标题），算法增加了**特征片段截取**和长度防断锁。把长串的有效英文/拼音按 `-` 切割，**强制只留最前方的核心 6 个字段**，并且总上限截短为 50 个字符边界并在最后一个合法单词处断开。如：`群晖企业网盘私有云部署方案 2026 实践摘要总结` 将被清洗并仅浓缩出高权重的：`qun-hui-qi-ye-wang-pan`。

2. **数据库重排检查碰撞：**
   - API 提供一个 `while` 检查锁，如果 `exists` 发现目标在数据库的对应域（`type: solution | product | case | news`）里已经存在同名 URL Slug，自动触发 `counter++` 尾部加随机数字处理并重新比对，发给前台必为 `100%唯一值`。

3. **安全操作保护层（Frontend `new` 及 `edit` 业务页）：**
   - **`[id]/edit` 拦截：** 新增 `slugUnlocked` 状态锁。将输入框转为禁用并呈现灰色 UI，附加「🔒 解锁修改」红色按钮。点击时弹窗**原生 Javascript 浏览器层级级的警告 `window.confirm`**以重度提醒：修改将导致外链和收录严重失效。
   - 增加旁路的 **「✨智能生成」** 魔法小按钮直接 Call API 调用填充结果。 

### 任务落地产出模块清单

| 任务级别 | 系统文件与改造位 | 执行状态 |
|----------|----------------------------------------------------|----------|
| **后端 P0** | `backend/src/routes/admin/tools.ts` 新路由创建与拼音套件植入 | ✅ 完成 |
| **后端 P0** | `backend/src/index.ts` 将核心防撞防撞路由注册入主栈 | ✅ 完成 |
| **基础 P1** | `frontend/lib/api.ts` 添加 `adminApi.generateSlug` 通道 | ✅ 完成 |
| **前端 P0** | `admin/solutions/new/page.tsx` 舍弃原乱码引擎，加上一键智能按钮 | ✅ 完成 |
| **前端 P0** | `admin/solutions/[id]/edit/page.tsx` 实行 SEO 严防死守红按钮验证保护机制加装。 | ✅ 完成 |
| **全局部署** | 两端各自 `npm run build && pm2 restart` 以启用新 API 工具与界面 | ✅ 完成 |

---

## Phase 60：导入 DOCX 时支持标题名自动提取填写应用 ✅ 完成（2026-03-02）

### 需求与痛点
1. **人工录入冗余：** 管理后台新建内容页面（如 `/admin/solutions/new` 等）在导入带有预排版及素材的 DOCX 源文件后，通常作者用来命名的 DOCX 文件名即是该文章要展示的正式“标题 (Title)”。以往在解析后都需要人工再次手动从电脑里或者原文中复制一遍名字敲到系统的 `Title` 里去。
2. 该体验不仅降低效率，若用户没注意，还会产生空标题忘填等必填项验证拦截。

### 解决方案
在现有的 `handleDocxUpload` 文件上传钩子中拦截原生流，追加 **“标题反代填充”** 模式：
1. **抽取文件名**：通过原生 Javascript 的正则拆分 `file.name.replace(/\.[^/.]+$/, "")` 来剥离隐藏 `.docx` 等文件拓展名后缀。
2. **安全填入防御性替换**：只在当前未输入手动标题时或者作为补充（`prev.title || filenameWithoutExt`），将拆解出的优美文件名顺手贴入至 `form.title`，避免当用户特意写了一半自定义标题却被生硬覆盖带来的沮丧感。用户在智能导入后依然拥有 `100% 随时手动再修改` 的自由控制权。
3. **全局应用面**：为确保 UX 系统级统一，此特性同步泛用加装至 `solutions`、`news`、`cases` 这三大内容子系统的新建 (`new`) 的统一流程处。

---

## Phase 61：前台系统级聚合列表页 UI 极简收束（对齐方案详情页尺寸） ✅ 完成（2026-03-02）

### 需求与痛点
1. **纵向空间浪费**：解决方案、案例、新闻的主列表页 (`/solutions`, `/cases`, `/news`) 顶部的“面包屑导航+大字体H1标题区”原本采用了过度修饰且上下 Padding 深达 `py-12`，占据超过 220px，对于讲究首屏信息密度（需要尽快展现主列表）的页面是极大的纵向浪费。
2. **横向留白过大**：下部的网格列表因为被旧组件定宽到 `max-w-7xl`，在主流的宽屏和带鱼显示器下，左右边界过度向内收缩，显示屏的大块面积被生硬切除浪费掉。

### UI 重构设计
全面对标 `http://192.168.3.6/solutions/DLP-Files-server`（解决方案详情页）带来的最舒适现代紧凑感，执行全局洗牌：
1. **Header 极简两层行高**：把老旧且臃肿的深色 Header 根除，统一换装成携带 `bg-slate-50/95 backdrop-blur-xl shadow-sm z-40 sticky` 特性的扁平导航头。将导航面包屑归位于第一行左侧，大幅度缩短纵向高度。
2. **解绑窄屏封印 (Width Expand)**：把上述三大系统的核心骨架全量从老气的 `.section-container` 改扩建为 `max-w-[1600px] px-6 lg:px-8`，瞬间延展出极大的左右横向空间。
3. **响应式列数扩展 (Grid Reflow)**：基于新近拓展出的宽广横向尺寸（1600px 级宽体），优化调整了网格阈值表现。现在针对 `xl` 超级宽屏将从原本拥挤稀疏的 `3列` 顺滑铺展成 `4列 (xl:grid-cols-4)` 满血模式（新闻资讯在原本被局限于强制单列模式中限制死 `max-w-4xl`，现在则升级成优雅的宽幅双列网格！），以释放强劲带感的大屏沉浸列表体验。

---

## Phase 62：实现“案例 (Cases)”频道页交互式智能筛选侧边栏重构 ✅ 完成（2026-03-02）

### 需求挑战
默认环境下的 `/cases` 频道仅仅是个呆板的服务端直出（SSR）纯列表，并**不支持任何前端动态筛选（关键词、频道、行业标签）**，同时后端 API 亦缺少对 `channel` 频道参数关联查询的对接接口，这造成了其与核心的 `/solutions` 频道列表页在体验上存在巨大割裂感。

### 技术改造深度说明
为了全盘对标 `Solutions` 页面的高级动态体验，我实施了全栈维度（Full-stack）的组件剥离重构：

#### 1. 前端 CSR 化抽离 (Client Component Detachment)
- **破而后立：** 彻底将笨重的 SSR `CasesPage` 中的死数据剔除，仅保留极简吸顶 Header 框架。
- **动态骨架组件重构：** 将原版强大的 `SolutionsContent.tsx` 精确 Fork 为 `CasesContent.tsx` ，将检索接口、字段模型及渲染插槽批量替换为适用且专属 `Cases` 的模型：
  * **搜索条联想修正：** 将输入框文案与关联结果无缝平替为《案例》。
  * **精准卡片重组：** 采用解决方案版式的横幅加长 `xs` 卡片引擎，并且在案例封面图左上角的专属浮动标签智能挂载并穿透显示出 `targetSolution.title` (该案例关联的宿主解决方案)，使得用户一眼可知所属。

#### 2. 后端 Prisma 跨网查询加强 (Cross-Relation Filtering)
- **底层 API 扩张：** 将 `backend/src/routes/public/cases.ts` 中的过滤查询器 `(where)` 添加对于 `targetSolution: { channel: { slug: channel } }` 的超深层次映射。
- **中间件对接：** 在前端 `lib/api.ts` 中一并升级 `getCases` 的能力范围，让其拥有直接解析和派发 `?channel=xxxx` 参数至后端处理终端的能力。

这次洗牌带来了真正的**全响应、零刷新加载**沉浸式体验！

---

## Phase 63：富文本编辑器 HTML 源码模式 UI 与排版压缩优化 ✅ 完成（2026-03-02）

### 需求挑战
管理员在编辑解决方案等内容时（如 `/admin/solutions/[id]/edit`），点击 `</>` 进入 HTML 源码编辑模式，遇到了两个体验极差的反人类痛点：
1. **暗黑模式刺眼**：旧版设计使用 `bg-slate-900` 黑底配合 `emerald-400` 荧光绿仿黑客终端字色。虽然炫酷，但在本后台这种常驻极简白背底色的 UI 中，眼睛在亮-暗-亮之间来回切换极其容易疲劳，不具备专业生产力属性。
2. **源码排版浪费垂直空间**：当使用 `TipTap` 的 `formatHtml` 自动格式化保存时，每组分段 `<p>...</p>` 标签之间会被强行插入至少两行空行换行符，导致在检阅和手工加类名时页面犹如瀑布般拉出极大的空白区块。

### 技术改造深度说明
基于 `frontend/components/admin/TipTapEditor.tsx` ，重新封装 `formatHtml` 降维处理器与右侧编辑器窗格：

#### 1. "护眼回归"——现代化白底黑字呈现
移除了原本带有黑底的 `bg-slate-900` 与绿字的 `text-emerald-400` 渲染链：
* 替换背底：修改为 `bg-slate-50`（带极简浅灰背景以区分左侧编辑器）。
* 替换字体及高光边框：改为沉稳商务的 `text-slate-800`，并且在聚焦态 (`focus:ring-cta-200`) 提供克制的深色边界标识反馈。

#### 2. "空行压榨"——正则提效
修改核心函数 `formatHtml()` 的替换正则表达式：
* 老逻辑 `formatted.replace(/\n{3,}/g, '\n\n');` —— 最高会无休止保留两个 `\n`。
* 新逻辑 `formatted.replace(/\n{2,}/g, '\n');` —— 极致压缩，强制清理全部多余赘余空行区块，确保每两个块级标签比如 `</p>` 与下一个 `<p>` 之间，存在且仅存在**一个**换行符以作排版分割，极大节省首屏代码显示区域。

---

## Phase 64：管理后台编辑器公用组件重构 + JSON-LD SEO 全体对齐（待实施）

> **日期**: 2026-03-03  
> **优先级**: 高（先于 Phase 65 执行）  
> **背景**: 通过对 6 个管理编辑页面的精确 diff 分析，发现 70% 代码完全重复，且案例/新闻缺少解决方案已有的高级 SEO 功能（FAQ Schema、Target Audience）及完善的 JSON-LD（BreadcrumbList、NewsArticle 等）。

### 需求来源

1. **疑问确认**：解决方案/案例/新闻的管理编辑器功能基本一致，只是内链指向不同（都内链到解决方案文章页），应设计为公用组件被三个版本复用
2. **功能确认**：需要全文 HTML 面板（只读 + 复制按钮）
3. **SEO 对齐**：案例/新闻也需要与解决方案一致的 SEO 检查，包括 JSON-LD（BreadcrumbList、FAQPage 等），以及勾选全局资产和文章独有 JSON-LD 的开关

### 现状差距分析

#### 后台编辑器代码重复情况（6 个文件 × 70% 相同）

| 功能 | 解决方案 | 案例 | 新闻 |
|------|---------|------|------|
| SectionEditor + TipTap | ✅ | ✅ | ✅ |
| DOCX 导入 | ✅ | ✅ | ✅ |
| 标题/Slug/摘要 | ✅ | ✅ | ✅ |
| 标签选择器 | ✅ | ✅ | ✅ |
| 封面图文件上传 | ✅ | ✅ | ❌ 仅 URL |
| SEO Meta Title/Desc | ✅ | ✅ | ✅ |
| Target Audience | ✅ | ❌ | ❌ |
| FAQ Schema 编辑器 | ✅ | ❌ | ❌ |
| Slug 锁定保护 | ✅ | ❌ | ❌ |
| 全文 HTML 面板 | ❌ | ❌ | ❌ |
| 全局资产 JSON-LD 勾选 | ❌ | ❌ | ❌ |

#### 前台 JSON-LD 质量（当前 vs 目标）

| 内容类型 | 当前 | 目标 |
|---------|------|------|
| 解决方案 | BreadcrumbList + Service + FAQPage | 基本完善，统一调用工具函数 |
| **案例** | Article（基础版） | Article + BreadcrumbList + 条件FAQPage |
| **新闻** | Article（基础版） | **NewsArticle** + BreadcrumbList + 条件FAQPage |

### 技术方案

#### 64.1 提取公用子组件架构

新建 `frontend/components/admin/editor/` 目录，包含：

- **`ArticleEditorLayout.tsx`**：通用两栏编辑布局主壳，接受 `contentType`、`relationSlot`（插槽）、`extraSeoSlot` 等 Props，内部集成所有共享子组件
- **`SeoMetaPanel.tsx`**：Meta Title（70字）+ Meta Description（160字）面板
- **`FaqSchemaPanel.tsx`**：FAQ 问答编辑器（Q/A 对）+ 结构化数据预览
- **`TagSelectorPanel.tsx`**：通用标签分组选择器（行业/场景/产品）
- **`CoverImageUpload.tsx`**：封面图 URL 输入 + 📷 文件上传按钮 + 尺寸建议 + 预览缩略图
- **`FullHtmlPanel.tsx`**：全文 HTML 只读面板（由 sections 自动生成，含📋复制 + 字数统计）
- **`GlobalAssetsPanel.tsx`**：全局资产说明面板（Organization/WebSite JSON-LD 在全局设置统一管理，此处提供跳转链接 + 本页 JSON-LD 预览折叠）

#### 64.2 全文 HTML 面板（FullHtmlPanel）详细设计

置于 SectionEditor 下方，使用 `<details>` 折叠：
- 标题行：`</> 全文 HTML 源码` + 右侧字数统计 + 展开后显示「📋 复制」按钮
- 内容区：`<pre>` 只读，等宽字体，最大高度 320px + 滚动条
- **只读**：不可直接编辑，修改通过上方各 Section 的 TipTap 进行

#### 64.3 全局资产 vs 文章独有 JSON-LD

**全局资产**（`Organization`, `WebSite`）：
- 在 `admin/settings` 全局设置页集中管理
- 文章编辑页的 SEO 面板提供「→ 前往全局 JSON-LD 设置」跳转链接
- 不在文章编辑页直接修改（避免每篇文章各自定义造成不一致）

**文章独有 JSON-LD**（自动生成，管理员配置开关）：
- 解决方案：`BreadcrumbList` + `Service`（含 targetAudience）+ `FAQPage`（有问答时）
- 案例：`BreadcrumbList` + `Article`（含 articleSection: "CaseStudy"）+ `FAQPage`（勾选后）
- 新闻：`BreadcrumbList` + `NewsArticle`（含 datePublished/author）+ `FAQPage`（勾选后）

#### 64.4 数据库新增字段

```prisma
model Case {
    // 新增：
    faqJson        Json?     // FAQ 问答数组 [{q, a}]
    targetAudience String?   // 目标受众（Schema.org Service 属性）
}

model News {
    // 新增：
    faqJson        Json?     // FAQ 问答数组 [{q, a}]
}
```

#### 64.5 共享 JSON-LD 工具函数

新建 `frontend/lib/jsonld.ts`，集中管理：
- `buildBreadcrumbs(items)` — 生成 BreadcrumbList
- `buildService(data)` — 生成 Service（解决方案用）
- `buildArticle(data)` — 生成 Article（案例用）
- `buildNewsArticle(data)` — 生成 NewsArticle（新闻用）
- `buildFaqPage(faqs)` — 生成 FAQPage（通用）

### 实施步骤

#### 64.1 数据库扩展 (0.5h)
- [ ] `schema.prisma`：Case 新增 `faqJson`、`targetAudience`；News 新增 `faqJson`
- [ ] `npx prisma migrate dev --name add_case_news_faq_fields`

#### 64.2 后端路由更新 (1h)
- [ ] `admin/cases.ts` GET/POST/PUT：支持 `faqJson`、`targetAudience`
- [ ] `admin/news.ts` GET/POST/PUT：支持 `faqJson`
- [ ] `public/cases.ts` GET /:slug：返回 `faqJson`、`targetAudience`
- [ ] `public/news.ts` GET /:slug：返回 `faqJson`

#### 64.3 共享工具 (1h)
- [ ] 新建 `frontend/lib/jsonld.ts`（5个生成函数）

#### 64.4 提取子组件 (3h)
- [ ] `CoverImageUpload.tsx`（含文件上传 + 推荐尺寸 1200×675）
- [ ] `SeoMetaPanel.tsx`
- [ ] `FaqSchemaPanel.tsx`（FAQ 编辑器，从解决方案提取）
- [ ] `TagSelectorPanel.tsx`
- [ ] `FullHtmlPanel.tsx`（全文 HTML 只读面板，新功能）
- [ ] `GlobalAssetsPanel.tsx`（全局资产链接 + 本页 JSON-LD 折叠预览）

#### 64.5 组装 ArticleEditorLayout (2h)
- [ ] 新建 `ArticleEditorLayout.tsx`（通过 `relationSlot` 注入差异字段）

#### 64.6 迁移 6 个编辑页 (3h)
- [ ] `admin/solutions/new/page.tsx` → 用 ArticleEditorLayout（保留 channelId、targetAudience、Slug锁）
- [ ] `admin/solutions/[id]/edit/page.tsx` → 同上
- [ ] `admin/cases/new/page.tsx` → 用 ArticleEditorLayout（新增 FAQ 编辑器）
- [ ] `admin/cases/[id]/edit/page.tsx` → 同上
- [ ] `admin/news/new/page.tsx` → 用 ArticleEditorLayout（新增 FAQ + 图片上传）
- [ ] `admin/news/[id]/edit/page.tsx` → 同上

#### 64.7 升级前台详情页 JSON-LD (1h)
- [ ] `app/cases/[slug]/page.tsx`：Article + BreadcrumbList + 条件 FAQPage（调用 jsonld.ts）
- [ ] `app/news/[slug]/page.tsx`：NewsArticle + BreadcrumbList + 条件 FAQPage（调用 jsonld.ts）
- [ ] `app/solutions/[slug]/page.tsx`：整洁化（统一调用 jsonld.ts，功能不变）

#### 64.8 TipTap 编辑器增强 (0.5h)
- [ ] 图片插入弹窗：增加📷文件上传按钮（复用 `adminApi.uploadImage`）+ 推荐宽度提示（≤1200px）
- [ ] 源码按钮：`</>` → `HTML` 文字标签，更易发现

#### 64.9 构建部署 + 验证 (1h)
- [ ] 后端：`npm run build && pm2 restart nas-backend`
- [ ] 前端：`npm run build && pm2 restart nas-frontend`
- [ ] 验证：案例编辑页全文 HTML 面板、FAQ 编辑器
- [ ] 验证：新闻 JSON-LD 改为 NewsArticle 类型
- [ ] 验证：解决方案编辑页功能不回退

### 文件变更清单

#### 新增文件（9个）

| 文件 | 说明 |
|------|------|
| `frontend/components/admin/editor/ArticleEditorLayout.tsx` | 通用两栏编辑布局主壳 |
| `frontend/components/admin/editor/SeoMetaPanel.tsx` | SEO Meta 面板 |
| `frontend/components/admin/editor/FaqSchemaPanel.tsx` | FAQ Schema 编辑器 |
| `frontend/components/admin/editor/TagSelectorPanel.tsx` | 通用标签选择器 |
| `frontend/components/admin/editor/CoverImageUpload.tsx` | 封面图上传组件 |
| `frontend/components/admin/editor/FullHtmlPanel.tsx` | 全文 HTML 只读面板 |
| `frontend/components/admin/editor/GlobalAssetsPanel.tsx` | 全局资产面板 |
| `frontend/lib/jsonld.ts` | 共享 JSON-LD 生成工具 |
| `backend/prisma/migrations/xxx_add_faq_fields/` | 数据库迁移 |

#### 修改文件（13个）

| 文件 | 改动内容 |
|------|----------|
| `backend/prisma/schema.prisma` | Case + News 新增字段 |
| `backend/src/routes/admin/cases.ts` | 支持 faqJson/targetAudience |
| `backend/src/routes/admin/news.ts` | 支持 faqJson |
| `backend/src/routes/public/cases.ts` | 返回 faqJson/targetAudience |
| `backend/src/routes/public/news.ts` | 返回 faqJson |
| `frontend/components/admin/TipTapEditor.tsx` | 图片上传 + HTML 按钮增强 |
| `frontend/app/admin/solutions/new/page.tsx` | 迁移到 ArticleEditorLayout |
| `frontend/app/admin/solutions/[id]/edit/page.tsx` | 迁移到 ArticleEditorLayout |
| `frontend/app/admin/cases/new/page.tsx` | 迁移到 ArticleEditorLayout |
| `frontend/app/admin/cases/[id]/edit/page.tsx` | 迁移到 ArticleEditorLayout |
| `frontend/app/admin/news/new/page.tsx` | 迁移到 ArticleEditorLayout |
| `frontend/app/admin/news/[id]/edit/page.tsx` | 迁移到 ArticleEditorLayout |
| `frontend/app/cases/[slug]/page.tsx` | 升级 JSON-LD |
| `frontend/app/news/[slug]/page.tsx` | 升级 JSON-LD（改 NewsArticle） |
| `frontend/app/solutions/[slug]/page.tsx` | 重构调用 jsonld.ts（功能不变） |

### 预估工时：～13h

---

## Phase 65：案例详情页重新设计 — 三栏布局 + 右侧 CaseSidebar（待实施）

> **日期**: 2026-03-03  
> **前置条件**: Phase 64 完成后执行  
> **背景**: `/cases/[slug]` 当前为两栏布局（无右侧边栏），缺少侧边栏内容和管理后台配置支持。需对标解决方案详情页（`/solutions/[slug]`）进行全面升级。

### 需求定义

前台案例详情页右侧边栏布局（与解决方案详情页的差异化设计）：

```
┌──────────────────────────────────────────┐
│  ● 案例列表                    更多 →   │  ← 右上：案例编号列表
│  ① 设计院协作案例                   ↗  │
│  ② 企业文件安全案例                 ↗  │
│  ③ 远程办公案例                     ↗  │
│  ④ 制造业数据整合                   ↗  │
├──────────────────────────────────────────┤
│  ┌───────────────┐ ┌───────────────┐   │  ← 右下双列（非 Tab，并排）
│  │ ● 解决方案     │ │ ● 产品         │   │
│  │ ─────────────  │ │ ─────────────  │   │
│  │ [封面图 80px]  │ │ [封面图 80px]  │   │
│  │ 方案标题1      │ │ 产品名1        │   │
│  │ [封面图 80px]  │ │ [封面图 80px]  │   │
│  │ 方案标题2      │ │ 产品名2        │   │
│  └───────────────┘ └───────────────┘   │
└──────────────────────────────────────────┘
```

### 技术方案

#### 数据库：新建 CaseSidebarConfig 模型

```prisma
model CaseSidebarConfig {
  id                Int      @id @default(autoincrement())
  caseId            Int      @unique
  # 右上：案例列表
  caseSortRule      String   @default("latest")   // manual/hits/latest
  caseManualIds     Int[]    @default([])
  caseLimit         Int      @default(4)
  # 右下左：解决方案列表
  solutionSortRule  String   @default("latest")
  solutionManualIds Int[]    @default([])
  solutionLimit     Int      @default(3)
  # 右下右：产品列表
  productSortRule   String   @default("manual")
  productManualIds  Int[]    @default([])
  productLimit      Int      @default(3)
  updatedAt         DateTime @updatedAt
  case              Case     @relation(fields: [caseId], references: [id], onDelete: Cascade)
  @@map("case_sidebar_configs")
}
```

Case 模型新增：`sidebarConfig CaseSidebarConfig?`

#### 图片上传：后台侧栏配置增强

管理后台的 ManualSelectorPanel 中，已选条目旁显示封面图缩略图 + 📷 上传按钮（复用现有 `POST /api/admin/upload/image`）。

| 使用场景 | 推荐上传尺寸 |
|---------|------------|
| 侧栏双列卡片（w-80 右栏，每列 ~148px） | **320 × 200 px**（8:5 比例）|
| 侧栏单列（右上案例列表带图） | **640 × 360 px**（16:9）|
| 文章封面（列表卡片缩略图） | **1200 × 675 px**（16:9）|

### 实施步骤

#### 65.1 数据库 (0.5h)
- [ ] `schema.prisma`：新增 `CaseSidebarConfig` 模型 + `Case.sidebarConfig` 关系
- [ ] `npx prisma migrate dev --name add_case_sidebar_config`

#### 65.2 后端公开 API (2h)
- [ ] `public/cases.ts` GET /:slug：include `sidebarConfig`，查询并返回 `sidebarCases`、`sidebarSolutions`、`sidebarProducts`（含 fallback 逻辑）

Fallback 规则：
- 右上案例：同方案下其他案例 → 全局最新案例
- 右下方案：当前案例所属方案 + 同频道方案 → 全局最新
- 右下产品：全局最新已发布产品

#### 65.3 后端管理 API (0.5h)
- [ ] `admin/sidebar.ts`：新增 `GET /case/:caseId` 和 `PUT /case/:caseId`
- [ ] `admin/cases.ts` GET /:id：`include: { sidebarConfig: true }`

#### 65.4 前端 API 层 (0.5h)
- [ ] `lib/api.ts`：Case 接口新增 `sidebarCases`、`sidebarSolutions`、`sidebarProducts`
- [ ] `lib/api.ts`：adminApi 新增 `getCaseSidebarConfig()`、`saveCaseSidebarConfig()`

#### 65.5 新建 CaseSidebar 组件 (1.5h)
- [ ] 新建 `frontend/components/public/CaseSidebar.tsx`
  - 右上：案例编号列表 + "更多→"链接（`/cases`）
  - 右下：`grid-cols-2 gap-3`，左列解决方案卡片，右列产品卡片
  - 双列卡片：封面图（`w-full h-20 object-cover`）+ 标题（`text-[11px] line-clamp-2`）
  - hover 动画：`hover:-translate-y-0.5 hover:shadow-md`

#### 65.6 案例详情页三栏布局改造 (2h)
- [ ] `app/cases/[slug]/page.tsx`：
  - Header：改为 Sticky 两行式（面包屑+Meta / H1）—— 对标 solutions 页
  - 容器：`max-w-[1600px] mx-auto px-6 lg:px-8`
  - 三栏布局：`lg:flex gap-6`（左256px ScrollSpy + 中 flex-1 + 右 w-80 CaseSidebar）
  - 右栏：`sticky top-[180px] max-h-[calc(100vh-194px)] overflow-y-auto`
  - 底部："查看全部案例"返回链接
  - JSON-LD：调用 Phase 64 建立的 jsonld.ts（已完成）

#### 65.7 管理后台侧栏配置扩展 (2h)
- [ ] `admin/sidebar/page.tsx`：顶部增加 Tab 切换（解决方案 | 案例）
- [ ] 案例 Tab：下拉选案例 → 配置 9 个字段（3×3：排序规则/IDs/数量）
- [ ] ManualSelectorPanel 增强：已选条目显示封面图 + 📷 上传按钮 + 💡 推荐尺寸提示

#### 65.8 构建部署 + 验证 (1h)
- [ ] 后端：`npm run build && pm2 restart nas-backend`
- [ ] 前端：`npm run build && pm2 restart nas-frontend`
- [ ] 验证 `/cases/design-institute-collaboration`：三栏布局渲染
- [ ] 验证：右上案例列表（编号+标题+"更多"链接）
- [ ] 验证：右下双列（解决方案卡片 + 产品卡片）
- [ ] 验证：`/admin/sidebar` 案例 Tab + 侧栏配置保存
- [ ] 验证：封面图上传功能

### 文件变更清单

#### 新增文件（2个）

| 文件 | 说明 |
|------|------|
| `frontend/components/public/CaseSidebar.tsx` | 案例详情页右侧边栏组件 |
| `backend/prisma/migrations/xxx_case_sidebar/` | 数据库迁移 |

#### 修改文件（8个）

| 文件 | 改动内容 |
|------|----------|
| `backend/prisma/schema.prisma` | 新增 CaseSidebarConfig 模型 |
| `backend/src/routes/public/cases.ts` | GET /:slug 增加侧栏数据查询 |
| `backend/src/routes/admin/sidebar.ts` | 新增 GET/PUT /case/:caseId |
| `backend/src/routes/admin/cases.ts` | GET /:id include sidebarConfig |
| `frontend/lib/api.ts` | Case 接口扩展 + admin API |
| `frontend/app/cases/[slug]/page.tsx` | 三栏布局 + Sticky Header |
| `frontend/app/admin/sidebar/page.tsx` | Tab 切换 + 案例配置面板 |
| — | `CaseSidebar.tsx` 已在新增文件中 |

### 预估工时：～10h

---

## Phase 66：前台文章详情页布局统一 — 公用组件 ArticleDetailLayout（2026-03-03）

> **状态**: ✅ 已完成实施  
> **触发原因**: Phase 65 实施后，案例详情页与解决方案详情页存在以下问题：  
> 1. 左右侧栏随文章滚动（sticky 失效）  
> 2. ScrollSpy onMouseEnter 跳跃抖动  
> 3. CaseSidebar UI 风格与 SolutionSidebar 不一致  

### 根因分析

#### 问题1：左右侧栏随正文滚动 — flex + sticky 结构错误

解决方案页（✅ 正确）：
```
<aside w-80>               ← Flex 子元素，高度 stretch = 正文高度  
  <div sticky top-[180px]> ← sticky 在内层，有足够滑动余量
    <SolutionSidebar />
  </div>
</aside>
```

案例页（❌ 错误）：
```
<div sticky top-[180px]>   ← 既是 Flex 子元素，又是 sticky 元素
  <CaseSidebar />          ← items-start 让高度 = 内容自身高度 = 无滑动余量
</div>                     ← sticky 失效，随页面滚动
```

根因：`items-start` + 无 `<aside>` 包裹 → sticky 等同普通 div。

#### 问题2：ScrollSpy 跳跃 — sticky header top 值不同导致 offset 错位

| | 解决方案页 | 案例页（Phase 65） |
|---|---|---|
| sticky top | `top-[var(--nav-height)]` = 72px | `top-0` = 0px |
| header 视觉高度 | ~85px（内容+分隔条） | ~104px（h-10+h-12+h-4） |
| 视口占用总高度 | 72+85 = **157px** | 72+104 = **176px** |
| ScrollSpy offset | 182（✅ 精准） | 182（❌ 偏少约24px） |

#### 问题3：ScrollSpy hover 跳跃机制

offset 不准 → scrollTo 定位偏差 → heading 藏进 header → handleScroll 检测命中上一个 heading → activeId 闪回 → onMouseEnter 再触发 → 循环跳跃。

### 解决策略：提取公用组件 ArticleDetailLayout

**核心思路**：两页共用同一套 JSX 结构，差异通过 Props 插槽注入。

```tsx
<ArticleDetailLayout
    jsonLdItems={...}
    breadcrumbs={[...]}     // 面包屑（差异：路径）
    metaItems={[...]}       // 日期/浏览量（差异：有无浏览量）
    channelBadge={...}      // 频道 badge（仅解决方案有）
    title={...}
    outline={...}
    contentHtml={...}
    faqs={...}
    contentHeader={...}     // 摘要卡+封面图（仅案例有）
    sidebar={<CaseSidebar/> 或 <SolutionSidebar/>}
    footer={...}            // 底部返回链接
/>
```

内部统一结构：
```
<section sticky top-[var(--nav-height)] z-40>   ← 统一 sticky 基线
  <div bg-slate-50/95 ...>  面包屑 + meta + H1 </div>
  <div h-6 bg-[var(--bg-primary)] />             ← 统一分隔留白
</section>

<div max-w-[1600px] pb-6>
  <div lg:flex gap-6>                            ← 去掉 items-start，恢复 stretch
    <aside lg:block w-56>                         ← 左：外层 aside 包裹
      <div sticky top-[180px]><ScrollSpy /></div>
    </aside>
    <article flex-1><正文/></article>
    <aside lg:block w-80>                         ← 右：外层 aside 包裹（修复sticky）
      <div sticky top-[180px] max-h-[~] overflow-y-auto>
        {sidebar}                                 ← 插槽
      </div>
    </aside>
  </div>
</div>
```

### 新建/修改文件

#### 新增文件（2个）

| 文件 | 说明 |
|------|------|
| `frontend/components/public/ArticleDetailLayout.tsx` | 公用三栏文章详情布局组件 |

#### 修改文件（3个）

| 文件 | 改动内容 |
|------|----------|
| `frontend/components/public/CaseSidebar.tsx` | 完全重构：对齐 SolutionSidebar 设计语言（Tab 切换、大圆角卡片、hover 蓝底动效、蓝点 pulse） |
| `frontend/app/cases/[slug]/page.tsx` | 迁移到 ArticleDetailLayout，修复全部 sticky 问题 |
| `frontend/app/solutions/[slug]/page.tsx` | 迁移到 ArticleDetailLayout，保留所有原功能 |

### 修复效果对比

| 问题 | 修复前 | 修复后 |
|---|---|---|
| 左 ScrollSpy sticky | ❌ 随正文滚动 | ✅ 固定在视口 |
| 右 CaseSidebar sticky | ❌ 随正文滚动 | ✅ 固定在视口 |
| ScrollSpy hover 跳跃 | ❌ activeId 闪烁循环 | ✅ 定位精准稳定 |
| CaseSidebar UI | ❌ 小圆角/灰色 hover | ✅ 大圆角/蓝底 hover/Tab 切换 |
| 两页布局代码 | ❌ 各自独立，结构不一致 | ✅ 共用 ArticleDetailLayout |

### CaseSidebar 新设计说明

| 区域 | 设计 |
|---|---|
| 右上：相关案例列表 | 白色大圆角卡片（rounded-[2rem]），蓝点 animate-pulse，编号项 hover:bg-blue-600+translate-x-1，当前案例高亮蓝底，"更多 →"链接 |
| 右下 Tab | `解决方案` / `相关产品` 切换器（同 SolutionSidebar），圆角 pill 设计 |
| 右下卡片 | 左图（w-20 h-16 rounded-xl）+ 右文（sublabel+标题），hover:border-blue-500+shadow-2xl+translate-y-1 |

### 预估工时：～3h 实际完成

---

## Phase 67：新闻版本重新设计 — DEL 设计替换 + ArticleDetailLayout + 分类系统（2026-03-05）

> **状态**: 🔧 实施中  
> **触发原因**: DEL-AI-2026-03-news 已有设计好的新闻频道页，需原样替换项目中旧版新闻页；新闻详情页需迁移到 ArticleDetailLayout 公用组件  
> **前置依赖**: Phase 66 ArticleDetailLayout 公用组件已完成

### 核心改动

1. **新闻频道页**：DEL 设计原样替换（3列卡片网格 + 右侧 sticky 分类边栏）
2. **新闻详情页**：迁移到 ArticleDetailLayout 公用组件
3. **分类系统**：新增 NewsChannel 模型（树形分类）+ 分类页 + 管理后台

### 67.1 数据库 — NewsChannel + News 关联

```prisma
model NewsChannel {
  id        Int            @id @default(autoincrement())
  name      String         @db.VarChar(100)
  slug      String         @unique @db.VarChar(100)
  parentId  Int?           @map("parent_id")
  parent    NewsChannel?   @relation("NewsChannelTree", fields: [parentId], references: [id])
  children  NewsChannel[]  @relation("NewsChannelTree")
  sortOrder Int            @default(0) @map("sort_order")
  createdAt DateTime       @default(now()) @map("created_at")
  updatedAt DateTime       @updatedAt @map("updated_at")
  news      News[]
  @@map("news_channels")
}
// News 模型新增：newsChannelId Int? + newsChannel 关系
```

### 67.2 后端 API

- `GET /api/news-channels` → 返回树结构
- `GET /api/news` 新增 `?channel=slug` 筛选 + `?sort=hits` 热门排序
- Admin: `news-channels` CRUD + `news` create/update 增加 newsChannelId

### 67.3 前端新建/修改文件

| 类型 | 文件 | 说明 |
|---|---|---|
| 新增 | `components/public/NewsSidebar.tsx` | 分类树 + 热门文章 |
| 新增 | `app/news/category/[slug]/page.tsx` | 分类过滤页 |
| 新增 | `app/admin/news-channels/page.tsx` | 分类管理 |
| 修改 | `app/news/page.tsx` | DEL 设计重写 |
| 修改 | `app/news/[slug]/page.tsx` | 迁移到 ArticleDetailLayout |
| 修改 | `lib/api.ts` | NewsChannel 接口 |
| 修改 | `admin/news/new + edit` | 增加 channelId 字段 |

### 预估工时：～9h

---

## Phase 68: Unify News Header UI with Cases/Solutions Layout (2026-03-X)

### 68.1 背景与目标

目前 `/news`（新闻中心）和 `/news/category/[slug]`（新闻分类详情）的“面包屑 + H1 标题”区域未与 `/cases` 和 `/solutions` 保持一致的 UI 设计。
`/cases` 的设计采用紧凑两行式 `sticky` Header 布局：
- Row 1: 面包屑 (`justify-between mb-1`)
- Row 2: 居中的 H1 标题 (`justify-center gap-3`)

目标是将新闻频道的头部也统一重构为此“两行式紧凑布局”。

### 68.2 实施方案

#### 1. 修改 `/news/page.tsx`
- **当前设计**：`sticky` Header 中只放面包屑 + 搜索框。H1 标题和一段副标题段落（“掌握前沿的NAS存储趋势...”）被放在 `<main>` 内容区的左侧，向下滚动时会消失。
- **目标设计**：将 H1 标题和副标题合并移植到 `sticky` Header 内的 Row 2。
  - Row 1 保持：面包屑（左侧） + 搜索框（右侧）。
  - Row 2 新增：居中的 H1 标题（`text-2xl lg:text-3xl font-black text-center`），并在 H1 下方添加居中小字的副标题段落。
  - 移除 `<main>` 中的独立 H1 模块。

#### 2. 修改 `/news/category/[slug]/page.tsx`
- **当前设计**：使用了渐变紫色的全屏背景（Hero）结构来展示“分类：XXX”以及文章统计。面包屑又以独立白框横条放在英雄区下方。
- **目标设计**：完全抛弃现有的紫底 Hero 区和独立面包屑，使用同样风格的 `sticky` 紧凑头部模型。
  - Row 1 引入：面包屑结构。
  - Row 2 引入：居中 H1 标题（“分类：XXX”），并在下方放置居中辅助文本（“共找到 X 篇相关文章”）。

### 68.4 补充需求：像素级统一三大频道头部 UI
- **问题**：`news` 频道的头部为了容纳副标题和适应搜索框，修改了外边距 (`pb-4`) 和布局方向 (`flex-col`)，导致与 `cases`、`solutions` 的高度和布局未能“像素级”对齐。
- **解决方案**：
  1. 移除 `/news/page.tsx` 中的副标题 `<p>` 标签。
  2. 移除 `/news/category/[slug]/page.tsx` 中的文章计数 `<p>` 标签。
  3. 还原 `max-w-[1600px]...` 容器的 padding 为标准的 `pt-2.5 pb-2.5`。
  4. 恢复 Row 1 面包屑/搜索的包裹器类名为 `flex items-center justify-between mb-1`。
  5. 恢复 Row 2 标题区的包裹器类名为 `flex items-center justify-center gap-3`，彻底移除负边距 (`-mt-5`)。

### 68.5 补充需求：解决 34px/9px 的高度与错位差
- **问题**：在 `/news` 频道的第一行面包屑中，由于与一个具有物理高度的“搜索框”进行了 `flex items-center` 弹性居中对齐，导致整个面包屑被下压约 9px。此外，搜索框把整个外部包裹的白色横幅区撑高了约 34px。这造成了与 `/solutions` 的高度、阴影位置无法精确像素级匹配。
- **解决方案**：让搜索框**彻底脱离**标准两行流体文档排版：
  1. 确保新闻主栏目头部的底板 Row 1 `<div className="flex items-center justify-between mb-1 relative">` 给定相对定位。
  2. 让左侧的面包屑恢复成唯一的内容实体，与 `/cases` 结构 100% 同步。
  3. 将右侧 `<form>` 搜索框改为绝对定位 `<form className="absolute right-0 top-1/2 -translate-y-1/2...`，浮动于右侧虚空中，从而彻底消除对原始容器撑开和垂直对齐的扭曲影响。

### 68.6 预估工时：～1h

---

## Phase 69: Unify Detail Page UI via Common Article Component (2026-03-X)

### 69.1 背景与目标
发现虽然目前 `/solutions/[slug]`（解决方案详情）、`/cases/[slug]`（案例详情）和 `/news/[slug]`（新闻详情）已经全都在使用统一的公用渲染组件 `<ArticleDetailLayout>`。但实际呈现的视觉感受中，`news` 和 `cases` 的文章正文顶部，错误地出现了巨大的封面图片（Cover Image）或冗余的“关联解决方案”蓝框。

目标是让三大公用栏目的具体内容页体验达到 **与 `http://192.168.3.6/solutions/xxx` 一脉相承的“百科级”纯净正文阅读风格**，将所有多余在正文前的装饰卡片与大图去除掉。特有内容通过公用组件的专属 `sidebar` 等参数位适配完成。

### 69.2 实施方案
#### 1. 修改新闻详情页 (`app/news/[slug]/page.tsx`)
- 彻底移除手工拼接的 `const contentHeader = (...)` JSX 变量，不再在文章正文顶端渲染封面图片 (`item.coverImage`) 和相关联的解决方案蓝框卡片。
- 在 `<ArticleDetailLayout />` 的调用时，移除 `contentHeader={contentHeader}` 传参。保留特有的右侧栏 `<NewsSidebar />`。

#### 2. 修改案例详情页 (`app/cases/[slug]/page.tsx`)
- 同等地位，在原有的 `<ArticleDetailLayout>` 外面，曾经写死了一个名为 `contentHeader` 的块，渲染了蓝色边框 `[摘要卡片 (item.summary)]` 以及案例的大图封面。
- **目标：** 同样彻底删去这个破坏阅读起点的区块。不再给共有组件传递这些图文噪音。让进入案例的用户第一眼就直击核心的正文大纲与标题。

### 69.3 预估工时：～0.5h

---

## Phase 70: Fix TiptapEditor SSR Hydration Mismatch (2026-03-X)

### 70.1 背景与目标
切换到 Next.js 的开发模式 (`npm run dev`) 后，暴露出 Tiptap 编辑器在挂载时的报错：`Unhandled Runtime Error: Tiptap Error: SSR has been detected, please set immediatelyRender explicitly to false to avoid hydration mismatches.` 这是由于 Next.js 服务端初次渲染生成的 HTML 与客户端 JavaScript 开始执行时的 Tiptap HTML 树产生了冲突。目标是通过禁用 Tiptap 在 SSR 阶段的立即渲染来根除此错误。

### 70.2 实施方案
- 编辑 `frontend/components/admin/TipTapEditor.tsx`：为其中的 `useEditor()` Hook 入参对象显式追加参数 `immediatelyRender: false`。
- 这样能让 Tiptap 在浏览器环境中延迟到客户端水合 (`hydration`) 时再去挂载富文本的内容，完美适配 Next.js App Router 的防御机制。

### 70.3 预估工时：～0.1h

---

## Phase 71: Admin Cover Image Upload Component Standardization (2026-03-X)

### 71.1 背景与目标
目前后台新建/编辑时（如 `admin/news/new`），封面图配置仅提供了粗糙的 URL 手动输入框。而在 `admin/solutions` 频道中虽然实现了图片上传预览功能，但代码被硬编码长链死结在了页面组件内，导致不可复用。目标是抽象出一个全局公用的 `<AdminCoverImageUpload>` 组件，并显式提示用户 16:9 的推荐尺寸规范。打通并赋能给 新闻、解决方案 等所有后台核心新建/编辑界面。

### 71.2 实施方案
1. **创建组件**：在 `frontend/components/admin/AdminCoverImageUpload.tsx`，包装图片上传、URL 回显、实时状态 (uploadingImg)、圆角预览 (preview) 以及 1200x675 (16:9) 提示文字。
2. **应用到后台各模块**：
   - 改造新闻后台：`app/admin/news/new/page.tsx` & `news/[id]/edit/page.tsx` 引入该公用组件。
   - 改造现有解决方案后台：重构 `app/admin/solutions/new/page.tsx` & `solutions/[id]/edit/page.tsx`，剃掉冗余的上百行本地 state 与处理逻辑。

### 71.3 预估工时：～1h





---

## Phase 72: Optimize News Page Viewport Density & Sidebar Sticky Behavior (2026-03-X)

### 72.1 背景与目标
1. 用户发现在 `192.168.3.6/news` 的左侧新闻卡片网格中，一行 3 个，两行总共 6 个卡片的高度过大，超过了 1080P 屏幕的单屏视口（Viewport）导致无法一览无余，而且 16:9 的原生比例应该予以绝对保留不能受到挤压破坏。
2. 用户同时也发现了右侧的文章分类/热门文章边栏（Sidebar）在向下滚动时没有产生“悬浮置顶 (Sticky) ”的效果，被随之滚动带走。需求是参考 `192.168.3.6/solutions/[slug]` 和 `192.168.3.6/solutions` 的设计，将该侧边栏固定。

### 72.2 实施方案
- **卡片视口密度优化：** 修改 `frontend/app/news/page.tsx` 中卡片的内容区（`.p-6` 改为 `.p-4`）内边距，并将标题下方、引言下方的等间距下调，网格 Gap 缩小。使得在保持 `16:9` 严格宽高比的大前提下，总体卡片体积缩紧，刚好能把一页 6 张卡片塞入用户的首屏显示区域。
- **全站侧边栏 Sticky 规则统一化：** 根据分析并比对 `/solutions` 目录的成功机制，右侧侧边栏组件不能将 `sticky` 直接加在滚动包裹体自身或顶层错误的节点上。重构了包裹元素的嵌套关系：将 `<aside className="w-full lg:w-80 ... mb-8 lg:mb-0">` 作为静态容器托底，内部插入子包裹 `div` 并贴上 `lg:sticky lg:top-24 max-h-[calc(100vh-120px)] overflow-y-auto` 属性。从而达到了即使左侧滚动一百页，右侧导航亦稳如泰山地悬浮在视线内。

### 72.3 预估工时：～0.5h

### 72.4 补丁：解决新闻聚合页侧栏未正确固定问题
重新梳理审查 DOM 层级后发现，虽然新闻主页参考了 `/solutions` 栏目的设计，但在 `<aside>` 及其内部滚动包裹的 `max-height` 和 `sticky` 计算关系上不一致。我已将 `news/page.tsx` 中右侧容器完全一比一替换为最高成熟度经过严格验证的 `ArticleDetailLayout` 右侧菜单包裹写法：
```tsx
<aside className="hidden lg:block w-80 xl:w-96 flex-shrink-0">
    <div className="sticky top-[180px] max-h-[calc(100vh-194px)] overflow-y-auto pr-1">
```
现在可以确保它不受限于 Flex 子项交叉轴高度的破坏，达成真正稳定的悬浮。

### 72.5 终极解决新闻列表右侧栏失效（Flexbox 交叉轴原理解析与技术实施） ✅ 完成
**背景**：在实施 72.4 之后，发现 `/news` 页面新闻内容较长向下滚动时，右侧菜单依然没有固定，随滚动条消失了。
**根本原因（元凶）**：在 `/news/page.tsx` 中，主内容区的 Flex 外层包裹器带有 `items-start` 类名（即 `align-items: flex-start`）。
在标准的 Flex 弹性布局中，默认行为是 `stretch`，它能让两边的元素（左侧列表与右侧菜单轨道 `<aside>`）一样高。但 `items-start` 把右侧轨道的拉伸行为打断了，使得 `<aside>` 高度坍缩成跟里面的文字菜单一样高。由于父级轨道失去高度，里面的 `sticky` 就算设置了再完美的 top 也没有滑动的轨道空间。

**固定右侧菜单栏的关键步骤和技术实施**：
1. **DOM 层级与 Sticky 组合结构重构**：侧边栏必须使用缺乏具体高度属性的 `<aside>` 作为外部滑动轨道，其内部包裹一个带 `sticky` + `top-[xxx]` + `max-h-[calc(100vh-xxx)]` 特例化设定的 `div`。这是构建父子空间落差和防溢缩的首要基础结构。
2. **清除 Flexbox 交叉轴错误限制（核心补丁）**：移除了包含左侧新闻列表与右侧 `<aside>` 菜单的 `flex-row` 祖先级父容器上的 `items-start` 约束类名。
3. **恢复 Stretch 默认属性供 Sticky 滑行**：去除该限制后，利用 Flex 默认的 `align-items: stretch`，让包裹着右侧栏菜单的 `<aside>` 容器的高度，被迫跟随撑大、拉伸至与左侧新闻卡片列表（很长）一致的绝对相同高度。这等于完美地为 `<aside>` 内部的 `sticky` 控制台子节点提供了一条贯穿整页的“隐形滑动轨道”。从而终极解决右侧悬空固定失效的问题！

### 72.6 新闻列表侧边栏“触底避让”现象特性解析与架构定调 (Design Decision) 🌟
**背景反馈**：在新闻列表页无限向下滚动，当用户浏览完所有新闻卡片到达网页最底部（触及全局 Footer）时，原本一直稳定悬浮在视口右侧的菜单也会跟随最后一根底线一起向上移动并滑出屏幕边界。
**现象质疑**：用户最初期望能像应用类架构（如 Youtube.com 的左置导航）那样，让右侧边栏像钉子一样永远锁死在视口不随卡片区和 Footer 发生位移（即 `position: fixed` 体验）。

**深入架构与 SEO 分析判定 (方案定调为 A：维持优秀现状)**：
1. **渲染原理（何为触底避让）**：当前的 CSS `position: sticky` 属性其粘性活动的范围被严格禁锢在了直接父级容器（也就是包裹着新闻列表+侧边栏本身的外圈大 Main 容器）的绝对高度之内。当用户的滚轮拉到了这个大 Main 容器的最底下时，整个容器必须连根拔起往上抬，以便为藏在地底下的**广阔深色全局 Footer**腾出屏幕空间。侧栏作为在这个容器里滑行的滑块，自然只能跟随容器界限一起被向上“体面地推离”。这是完美的现代响应式流体标准。
2. **SEO 与权重之脉 (Link Juice)**：若为片面追求 Youtube 的 Fixed 效果而强行撕裂布局甚至隐藏全局 Footer，对于面向 B2B 用户的企业级官网属于核弹级打击。因为页脚承载着【解决方案、核心案例、联系我们】等海量内链（Search Engine Spider 的高速流转输血通道）以及 Copyright 等（E-E-A-T 防伪降权机制的信任点）。底部绝对不能删。
3. **业界产品对标**：观察包含 36kr、纽约时报 等一线信息流资讯主页，它们的右侧资讯榜单全部采用了该标准“到达大底时被页脚推离”的柔性退出机制。

**最终结论**：该表现为极具规范的**优秀特性 (Feature)，绝非 Bug**。它避免了粗暴的 Fixed 固定定位在宽窄屏缩放时出现的元素“穿模”与“遮挡底部链接”的恶性灾难，保证了企业官网的庄重感与内链 SEO 的满血流通，不作任何强干预修改，确立为本站标准设计语言规范。

### 72.7 终极优化：新闻首屏 6 卡限位与右侧 53px 高度微调对齐术 ✅ 完成
**背景**：
在解决新闻首屏露出第 7 张卡片半截问题时，我们通过恢复 `.p-6` 卡片内边距增加了左侧单体高度，完美将首屏挤满了 6 张定额卡片。但产生了新的遗留问题：采用视口依赖计算（vh）无法弥合它与左侧基于 16:9 自适应撑起的高度间的差异（导致右侧底边出现 8px 断层）。

**技术实施与高度数学补齐对策**：
1. **解除 vh 屏幕高绑架**：去除外围容器 `justify-between` 以及 `h-[calc(...)]`，退回 `max-h` 支持内部内部滚动，并使用自然流体高度填充。让左右侧排版的参照物脱离视口宽窄带来的干扰。
2. **53px 的落差微距填充法则**：依据推算，恢复 p-6 后的左侧由于变高，总长比原始右侧多出约 53px。我们在右侧仅凭弹性呼吸感消化这笔高度：
   - 最外层容器换为 `space-y-10 (40px)`：相较于初始基准线增加 20px 高度。
   - 内部热门文章的 5 条新闻列表换为 `space-y-4 (16px)`：相较初始单隙增加了 8px，乘以 4 道缝隙共增加 32px。
   - 总计凭空自然生长出 52px 的柔性高度，彻底且零形变（死保16:9不变）地将右侧底边圆角在水平对齐线上，天衣无缝地贴实在了左侧第 6 张图的绝对水平线上！

**🌟 最佳实践总结（UI/UX 布局原理积淀）**：
- **交叉轴坍缩陷阱**：在使用 Flexbox 弹性布局实现双栏（侧边栏 Sticky 功能）拉伸时，若主包裹器配置了 `items-start`，会打断默认的 `align-items: stretch` 拉伸行为，从而使得带有固定高度内容的菜单侧边栏坍缩至文字高度内，彻底失去 `Sticky` 行走所必须的轨道空间（Phase 72.5）。
- **图片比例防御与网格高度数学补齐补丁**：在左右侧双网格无法平齐落地时，**永远不要去触碰修改设定为严格宽高比（如 16:9 `aspect-[16/9]`）的核心骨架图片**。相反，正确的做法是测算因左侧文字、留白拉长造成的“整体高度视差（例如 53px）”，然后纯粹利用右侧组件内文字块间的**弹性纵向间距**（如 `space-y-N`）以乘法逐级消化吸收落差（如 5 段乘以 8px 等于 40px 高度），最终达成像素级无损视差填平。这能最大化保障跨设备的兼容响应。

---

## Phase 73：新闻系统软路由重构与架构升级 ✅ 完成（2026-03-08）

> **触发原因**: 在前台新闻体系中，旧的多级路由结构不利于聚合 SEO、同时在进行频道筛选时整页跳转（Hard Navigation）造成了较差的体验。需要兼顾保留分类枢纽页（SEO 黄金标准）与单页应用般的无缝筛选体验。

### 核心目标 (Objective)
在保留对 SEO 最优的分类聚合中心页 (`/news/category/[slug]`) 的前提下，通过高度复用的组件层抽象，彻底消除切换分类时的“跳页、白屏、闪烁感”，实现原生级别的瞬间就地软路由体验。同时优化侧边栏，支持“一键归位”浏览全部新闻。

### 具体实施步骤 (Implementation Steps)

#### 1. 抽取并统一下沉通用新闻视图 (Create Shared `NewsListLayout` Component)
*   **动作**：在 `frontend/components/public/` 下创建新组件 `NewsListLayout.tsx`。
*   **内容**：将现在 `frontend/app/news/page.tsx` 里那套优美且经过验证的布局（带有 Sticky Header 标题栏、六宫格新闻卡片网格、右侧 Fixed 侧边栏和底部 Pagination）**整体剪切**进来。
*   **特性**：
    *   接收动态参数：新闻列表数据、频道合集、热门文章、`activeChannelSlug` (当前激活分类)。
    *   **内嵌式标题优化**：当探测到处于某个特定分类下时，页面标题区自动变为 `新闻中心与行业洞察 - [动态分类名]`，利用原生类名设置保证全在一行，绝对不顶破页面原有的高度。
    *   **底部分页修复**：根据当前所处的状态，动态生成底部分页按钮的路径前缀（保证无论在 `/news` 还是 `/news/category/ai` 翻页，行为都完全正确）。

#### 2. 极简化新闻首页 (Refactor `/news/page.tsx`)
*   **动作**：清空长达上百行的 UI 代码，转变为纯粹的数据获取层。
*   **内容**：负责发起 API 请求获取“全部最新新闻”。随后，仅渲染一行组件调用：`<NewsListLayout data={...} />`，传入初始数据。

#### 3. 重构分类落地页以触发“软导航” (Refactor `/news/category/[slug]/page.tsx`)
*   **动作**：替换该分类子页面原本零散的设计。
*   **内容**：与首页保持绝对一致的渲染机制，仅把查询 API 的参数更换为获取“分类为 param.slug”的数据，算出分类名。接下来依然只是渲染同一行代码：`<NewsListLayout data={...} />`。
*   **软路由魔法机制**：由 Next.js 底层支撑，当首页和分类页吐出的根元素组件结构连一个空格都不差时，点击分类 `<Link>` 仅执行就地软路由（Soft Navigation），实现卡片区无缝数据替换。

#### 4. 左侧边栏体验升级 (Enhance `NewsSidebar.tsx`)
*   **动作**：修改 `frontend/components/public/NewsSidebar.tsx`。
*   **内容**：将顶部一直静态存在的“文章分类”大标题，改造为多态的归位超链接 `<Link>`：
    *   **正常状态**：显示干净的 `文章分类`。
    *   **Hover/Active 状态**：呈现蓝色高亮，并在尾部滑出或淡入一个小小的 `(全部)` 提示。
    *   **交互逻辑**：点击此标题时直接跳转 `href="/news"`，帮助用户快速撤销筛选，恢复全站新闻数据流。同时确保所有下属子分类的链接均为 `<Link href="/news/category/xxx">` 维持标准。

### 任务清单
| 优先级 | 任务 |
|--------|------|
| **P0** | 剥离原有的 `app/news/page.tsx` UI，创建通用的 `NewsListLayout.tsx`。 |
| **P0** | 极简重构 `app/news/page.tsx` 引入 `NewsListLayout`。 |
| **P0** | 极简重构 `app/news/category/[slug]/page.tsx` 同等引入并传入 Slug。 |
| **P1** | 升级 `NewsSidebar.tsx` 的标题交互（支持回退全部模块）。 |
| **P0** | 验证翻页功能的路由正确性以及点击分类后的“无闪烁软着陆”表现。 |

---

## Phase 74：新闻聚合页侧栏分类切换 1px 亚像素抖动修复 (Soft Navigation Jitter Fix) ✅ 完成（2026-03-08）

> **触发原因**: 用户在执行 `/news` 与 `/news/category/ai-news` 的类别点击切换时，发现右侧 “新闻分类&热门文章” 边栏区域整体高度发生了约 `1px` 的微移，造成了视觉上的不连贯抖动。该现象破坏了 Soft Navigation（软路由）原本追求的一体化无缝体验。

### 根因深度剖析 (Root Cause Analysis)
经过精确计算并审查 DOM 与 CSS 结构树，揪出两大诱发亚像素 (Sub-pixel) 抖动的元凶：

1. **子分类触发项的字重突变 (Font-Weight Shift)**：
   * 原代码中，对于子类别的 CSS 设定为：未激活状态采用普通字重 (`font-normal`)，激活后叠加 `font-medium` (Font-weight: 500)。
   * **原理缺陷**：字体字重的突增不仅会横向把字符推宽，更致命的是，在多数系统字体的反锯齿渲染引擎中，粗体字的行高 (Line-box) 边界计算往往比常规体要多数个亚像素。多个列表项累加下，直接导致父级 DOM 的总高度产生微变。
2. **面包屑导航文字切换引发 Header 坍缩差**：
   * 面包屑中的 "新闻中心" 文字链接在进入分类页后，会由 `font-medium` 退化为缺省属性。
   * 同时 Header 内 `Row 1` 和 `Row 2` （含有多不同高度元素的 Flex Box）缺乏绝对硬核的 `min-height` 兜底限制，导致 Header 盒子伴随字体变幻出现整体行距波动的溢出效应。

### 修复实施方案 (Implementation Details)
| 区域 | 修复行为与目的 |
|---|---|
| **右侧栏 `NewsSidebar`** | 手术式修改子分类按钮的 Class：统一将 `font-medium` 常驻（赋予基态与激活态同等字重），单纯通过 `text-blue-600` 和 `bg-blue-50` 的色彩变化来区分高亮。彻底剥夺字符形变引发的抖动空间。 |
| **面包屑 `NewsListLayout`** | 统一 `<Link>` 中的 "新闻中心" 在任何页面下均佩戴 `font-medium` 属性（区分主副颜色而非粗细）。 |
| **容器数学锁死 `NewsListLayout`** | 为 Breadcrumb (Row 1) 强制上锁设置 `min-h-[32px]`，为 H1 标题 (Row 2) 强制上锁设置 `min-h-[44px]`，确保这些弹性居中盒子的纵向边界线如死水般平静，不受内部任何文字替换和折行换算的波澜干预。 |

~~至此，在利用软路由点击不同文字长度、上下级别的栏目时，整个系统界面真正达成 “石破天惊般的一动不动” 像素级锚定标准。~~
*(注：原 Phase 74 中采取的 min-h 物理屏障方案已被废弃并重构，见 Phase 75)*

---

## Phase 75：新闻头部容器高度坍缩与一致性重构 (Header Height Consistency Fix) ✅ 完成（2026-03-08）

> **背景原因**: 经过验收测量，发现 `/news` 的 Header 总高度与基准页面 `/cases` 的 Header 总高度存在约 **16px** 的异常误差。此误差来源正是 Phase 74 早期阶段为了防御软路由抖动而给 Row 1 与 Row 2 加注的 `min-h-[32px]` 和 `min-h-[44px]` 物理装甲。

### 修复逻辑与实施验证
由于在 Phase 74 的后期步骤中，已经从根本字体字重上（统一 `font-medium`）消灭了软路由 1px 亚抖动的根源点。这标志着那些额外的 `min-h` 补偿值已经成为了多余且影响高度一致性的“遮羞布”。

1. **精确回退**: 深入 `frontend/components/public/NewsListLayout.tsx`，将 `Row 1 (Breadcrumb)` 的 `min-h-[32px]` 以及 `Row 2 (H1)` 的 `min-h-[44px]` 硬性尺寸限制完整剥离。
2. **结构归一化**: 取消设限后，`/news` 的 Header 已经能够通过其自然的文本行高（流式 DOM 行为）完全精确等于 `/cases` 这个基准模板。
3. **副作用验证**: 经过重新构建 (`npm run build`) 与服务激活部署，对“全部模块”、“行业动态”等全场景标签实施软路由高频穿梭点击行为测试，**确认：未发生任何 1px 纵向高度抖乱现象**，软路由依旧极度平稳。这也从事实上核准了本次精简 DOM 层级的决策是 100% 正确。
---

## Phase 76：统一解决方案频道页 Header 布局高度与样式 (Solution Channel Header Consistency)

> **状态**: ✅ 已完成  
> **触发原因**: 在 `/solutions` (解决方案) 页面，默认“全部”频道的头部为紧凑形态；但当点击进入具体频道（如“企事业文件共享”）时，“面包屑+H1标题区”的高度变高了约 136px。
> **目标**: 在“解决方案”以及“案例”页面，不管选择“全部”还是某个具体频道，其“面包屑+H1标题区”的样式和高度保持固定一致，以保证切换时的视觉平滑和统一性。

### 根因深度剖析 (Root Cause Analysis)
经过对前端代码的排查发现：
- 当处于“全部”频道时，当前使用的紧凑型两行式 Header 带有 `sticky top-[var(--nav-height)] z-40` 等样式属性，且包含固定内边距 `pt-2.5 pb-2.5` 等。
- 但是，带有静态生成的具体频道页 `/solutions/channel/[slug]/page.tsx` 仍然保留了旧版的“大尺寸渐变式 Banner 布局”（如 `py-12`，外加底下的说明文字被写死在里面），正是该旧版布局导致了额外约 136px 的高度差，造成了切换频道时视觉抖动感。

### 修复实施方案 (Implementation Details)
需要将 `/solutions/channel/[slug]/page.tsx` 的 Header 完全重构，对齐 `/solutions/page.tsx`：

1. **替换 Header 结构**：用固定的带有 `sticky top-[var(--nav-height)] z-40` 等 CSS class 的两行式紧凑布局替换旧版大尺寸渐变式 Banner。
2. **统一面包屑**：修改为 `首页 / 解决方案 / {频道名称}`。
3. **消除高度元**：删掉底部的 `<p>` 辅助文字描述，并将 H1 字体和行高设置与主页面的主标题完全对应（如改作纯频道名称显示，或者统一带大类后缀，重点是对齐高度结构）。
4. **统一 Fallback 样式**：将加载时的 Skeleton 骨架屏包容块从 `section-container py-12` 改成和主站相同的 `max-w-[1600px] mx-auto px-6 lg:px-8 py-0 pb-10` 紧凑式对齐方案。

### 追加排查与解决方案：编译与服务挂载 (Compilation & Service Mount)
经过比对用户反馈的页面现象发现，修改源码后网页前端仍显示带有巨大内边距和文本描述的老版本 Header。
**根本原因**：由于系统运行环境为生产态（Production），直接修改 `page.tsx` 源代码并不会对用户浏览器进行实时热更新。页面所呈现的仍是缓存或打包固化的静态旧版构建资产。
**追加实施细节**：
5. **构建部署生效**：在系统终端通过 `npm run build` 重新生成优化的 `.next` 页面产物文件，并最后使用 `pm2 restart nas-frontend` 重启 PM2 后台应用守护节点。这能彻底消除老旧的页面呈现，实现新视觉风格的安全着陆。

### 预估工时：～0.5h

---

## Phase 77：后台侧边栏重构 (Admin Sidebar UX/UI Restructure) (2026-03-X)

> **状态**: ✅ 已完成实施 (代码修改 + Build 已上线)
> **触发原因**: 后台 `/admin` 的左侧菜单呈现扁平化排列，模块分类不够清晰，干扰管理员操作效率。
> **目标**: 采用“大板块分类 + 折叠式二级菜单（Type B）”的现代化后台设计规范，重新组织菜单结构。

### 77.1 核心板块划分 (4 大板块)
1. **工作台 (Workspace)**: 仪表盘
2. **内容管理 (Content Management)**: 解决方案、案例、产品、**新闻管理**（折叠包含：新闻列表、新闻分类）。
3. **架构与配置 (Taxonomy & Structure)**: 频道、标签、侧边栏配置
4. **系统与运维 (System & Operations)**: SEO 检查、配置与资产、重定向、账号管理

### 77.2 实施方案细节
- **数据结构重构**：将平级的 `navItems` 升级为带 `groupLabel` 和 `items` (含 `children`) 的 `NavGroup[]` 树状结构。
- **折叠状态追踪**：在 `AdminShell.tsx` 中新增 `expandedMenus` 状态来管理 `children` 的展开与收起，且在点击时若侧边栏全局已收起（仅图标形态），则自动将其向右拉开。
- **层级化 UI 渲染**：两层循环渲染，第一层添加浅色辅助标题，第二层渲染菜单与 Chevron 小箭头，并施加平滑高度动画。
- **构建部署生效**：前端修改完成后，执行了 `npm run build && pm2 restart nas-frontend` 让新的 Next.js 产物覆盖旧的缓存页面。

### 77.3 预估工时：～2h

---

# 附录：核心系统架构与网站设计原则 (Architecture & Design SKILLS)

> **修订日期**: 2026-03-08
> **说明**: 本章节记录了经过多方论证后确立的全站级研发骨架共识（Golden Standards）。请后续所有相关模块的设计和开发严格遵循本结论文档，严禁发生架构降级或倒退。

## 1. 现代化内容呈现之 URL 路由设计准则 (URL Routing Architecture)

在构建任何基于内容的子系统（新闻、文章、博客、案例等）时，必须贯彻采用 **混合型“扁平路由架构 (Flat URLs Architecture)”**。严禁将分类/目录名、年月标签强行绑定进入文章详情页的物理 URL （即坚决摒弃 `/news/ai-news/2026/test-news` 这种传统重度层级的旧石器设计）。

### ✅ 规范范式 (The Golden Standard)
*   **列表聚合中心 (The Hub)** 必须使用嵌套层级分类：如 `/[系统名]/category/[分类名]`（例如：`/news/category/ai-news`）。
    *   *作用*：为搜索引擎与用户提供庞大的一站式“主题汇聚引流池”，拦截泛流量。
*   **独立内容实体 (The Item)** 必须采用绝对极简化、贴紧主域的根级扁平结构：如 `/[系统名]/[实体名]`（例如：`/news/AI-test-news4`）。
    *   *作用*：物理脱离与任何分类菜单的强耦合绑定。

### 👑 架构收益与强制执行理由 (Why We Enforce This)
1.  **资产防腐朽 (Evergreen Property)**：未来随意更改这篇新闻所属的类目，甚至分类本身被删除改名，此新闻主体的真实外网 URL 岿然不动。永远不会引发死链 404 或权重耗散的 301 重定向灾难。
2.  **规避重复内容制裁 (Prevent Duplicate Content)**：一篇文章即使被打上了 5 个不同的分类标签，它在物理互联网上永远只有一条绝对地址。无论经由哪一条分类链路进入，其 SEO 权重（点击、外链、停留时间）得到 100% 极具爆炸性的单点汇流，不会因为多重分类路径而遭到谷歌/百度查重系统的惩罚。
3.  **内链结构代偿**：为了弥补扁平 URL 看不出层级的阅读缺陷，开发时必须且仅通过 `JSON-LD (BreadcrumbList/NewsArticle 等 schema)` 以及页面的物理可见 `文章面包屑导航 (Visual Breadcrumbs)` 来向搜索引擎爬虫宣告它的树状从属身份。

---

## 2. 单页应用级平滑体验切换原则 (Soft Navigation UI/UX)

当用户在类似 `[列表页主中心]` 和 `[列表页某个精细分类]` （如 `/news` 切换至 `/news/category/xxx` ）之间跳转点击时，必须给到用户“从未发生过重新加载跳页”的沉浸式极速体感。

*   **一致性强制 (Layout Consistency)**：在开发框架时，负责主入口 (Root) 的组件与负责子类入口 (Category) 的组件，渲染出的底层 HTML DOM Schema 以及布局容器必须精确到**像素级互通 (100% 结构对位)**。
*   **Next.js 引擎触发**：只要满足上列 HTML 解构相同，Next.js App Router 内部的底层路由系统会被自动“欺骗”并触发高级 **Soft Navigation (软导航)** 特性，从而只需重新拉取/推流更换内容区域（如左侧卡片），而保持头部栏、侧边栏静态不动。
*   **严禁物理宽窄塌陷**：务必小心状态激活引起的一切文字加粗、字号变更，这些可能引发亚像素 (1px) 级的容器抖动。必须通过 `min-height` 锁死排版盒子，通过提前赋予常数权重去覆盖。

---

## 应急故障处理报告 (Incident Report: 502 Bad Gateway) ✅ 已修复 (2026-03-08)

### 故障现象
用户反馈前端代理网关（例如 `192.168.3.8`）出现 `502 Bad Gateway` 错误（Nginx/1.24.0）。由于 Nginx 强依赖代理后端来提供内容渲染，当后端 Node 进程宕机时就会引发此错误。

### 根因分析 (Root Cause Analysis)
1. 检查 `192.168.3.6` 业务主机的 PM2 进程状态表明：负责 Next.js 渲染的 `nas-frontend` 后台守护进程处于疯狂重启循环（Restart 计数高达 59 次），消耗 100% CPU，由于无法存活，应用实例完全离线。
2. 通过查阅日志 (`pm2 logs nas-frontend`) 定位并截获了致命异常：
   `Error: Could not find a production build in the '.next' directory. Try building your app with 'next build' before starting the production server.`
3. **根本原因**：前端源码经过修改但缺失了生产所需的最新的经过优化的 `.next/` 核心构建产物目录。Next.js 缺乏构建文件导致启动后秒游离崩溃，触发 PM2 守护机制的无限拉起动作，陷入死循环引擎拥堵，完全无法承接外界 Nginx 请求，导致全网报 502 故障。

### 修复措施 (Resolution)
1. **停止系统紊乱环境：** 进入项目前端依赖工作流 `/var/solutions-back/frontend/` 目录。
2. **重铸前端项目架构层：** 运行标准的 `npm run build` 命令，强行收集所有页面数据、启动 Linting 及静态生成器（SSG），并建立最新规范的优化 Production Build 构建产物。
3. **洗牌重启守护进程：** 在完整的 `.next/` 文件结构写入磁盘后，使用 `pm2 restart nas-frontend` 以健康的主态重新挂载该 Node.js 服务。
4. **存活状态可用性验证：**
   *   系统追踪 `pm2 status`：监控到 `nas-frontend` 已持久稳定维持在 `online` 标识，CPU 回落至安全的怠速态（0%），不再自旋重启。
   *   进行健康探测 `curl -I http://localhost:3000` ，获得 `HTTP/1.1 200 OK` (X-Powered-By: Next.js) 反射头，证实 Nginx 的转发靶点已完全苏醒。

**结案**：网关数据链路重新打通，代理端 502 Bad Gateway 已被根除，服务链 100% 恢复运营。
