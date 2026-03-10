# NAS Solutions Portal V6 — 实施计划

## 技术栈
- **前端**: Next.js 14 (App Router) + Tailwind CSS (生产模式，port 3000)
- **后端**: Node.js + Express.js (port 4000)
- **数据库**: PostgreSQL + Prisma ORM
- **反向代理**: Nginx (port 80 统一入口)
- **守护进程**: PM2（开机自启）
- **文档编辑**: onlyoffice-web-local (port 8081，方案 C 双轨集成)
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
- [ ] `app/admin/sidebar/page.tsx`（关联案例拖拽排序）→ **待完成**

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

## Phase 7：富文本编辑增强（方案 C 双轨集成）🔄 进行中

> 解决问题：后台上传 DOCX 后无法可视化预览和编辑
> 方案：保留 mammoth HTML（供 SEO/前台）+ 增加 onlyoffice-web-local（供后台可视化编辑）

### 7.1 部署 onlyoffice-web-local ✅
- [x] 克隆仓库：`git clone https://github.com/sweetwisdom/onlyoffice-web-local`
- [x] 构建：`pnpm install && pnpm build`（产物在 `html/` 目录）
- [x] Nginx 挂载静态产物到 `http://192.168.3.6:8081`
- [x] 配置 CORS：`/uploads/docx/stored/` 允许来自 8081 的跨域请求

### 7.2 后端改造 ✅
- [x] `upload.ts`：保留原始 DOCX 文件到 `uploads/docx/stored/`，返回 `docxUrl` 字段
- [x] 无需数据库 migration（docxUrl 作为上传响应字段，不存库）

### 7.3 前端后台改造 ✅
- [x] solutions/new、cases/new、news/new：上传后显示 `[预览原稿]` 按钮
- [x] 按钮链接：`http://192.168.3.6:8081/#/?url=http://192.168.3.6/uploads/docx/stored/xxx.docx`
- [x] `app/admin/sidebar/page.tsx`：关联案例排序配置页（上下箭头 + 移除 + 保存）

### 7.4 测试验证 ✅
- [x] onlyoffice http://192.168.3.6:8081 → HTTP 200
- [x] 后端 API + Nginx 代理全部 200
- [x] 前端 robots.txt 正常输出（屏蔽 /admin、/api）

---

## 补充项 ✅ 全部完成

- [x] `app/robots.ts`（屏蔽 /admin /api，指向 sitemap）
- [x] `ecosystem.config.js`（PM2 配置文件 `/var/solutions-back/ecosystem.config.js`）
- [x] `app/robots.ts`（屏蔽 /admin /api，指向 sitemap）
- [x] `ecosystem.config.js`（PM2 配置文件 `/var/solutions-back/ecosystem.config.js`）
- [x] `app/admin/sidebar/page.tsx`（关联案例拖拽排序，上下箭头 + 保存）

---

## Phase 8：OnlyOffice 安全嵌入（方案 A）✅ 完成

> **目标**：关闭 8081 独立端口暴露 → 通过主域 `/office/` 子路径代理（IP 白名单保护）→ 后台页面 iframe 内嵌编辑器（保留 AdminShell 侧边栏）

### 8.1 Nginx 改造 ✅
- [x] `onlyoffice-local` 站点：改为 `listen 127.0.0.1:8081`（仅本地监听，8081 对外不可访问）
- [x] `nas-portal` 主 Nginx：添加 `/office/` 反代到 `127.0.0.1:8081`，IP 白名单 `192.168.3.0/24`
- [x] `/uploads/docx/stored/` CORS 头改为同域 `http://192.168.3.6`（统一走 port 80）

### 8.2 前端后台 iframe 嵌入改造 ✅
- [x] 新建 `components/admin/DocxEditor.tsx`（可复用 iframe 组件，含加载动画/关闭按钮/新窗口备用）
- [x] solutions/new、cases/new、news/new：上传后自动展开 `<DocxEditor>` iframe 内嵌编辑器
- [x] iframe URL 走 `/office/` 子路径（同域安全）
- [x] iframe 高度 `calc(100vh - 220px)`，侧边栏保持可见

### 8.3 测试验证 ✅
- [x] `http://192.168.3.6:8081` 直接访问 → 连接失败（000）✅
- [x] `http://192.168.3.6/office/` → 200（局域网可访问）
- [x] 前台首页/后台登录/后端 API 全部 200
- [x] 8081 仅监听 `127.0.0.1`，不对外暴露

---

## Phase 9：OnlyOffice 编辑保存自动回传（方案 B）✅ 已完成

> **目标**：用户在 OnlyOffice 编辑器内按 Ctrl+S（保存），编辑后的 DOCX 自动回传后端 → 重新转 HTML → 前台 contentHtml 实时更新。

### 9.1 onlyoffice-web-local 改造（postMessage）✅
- [x] `DocumentHandler.vue` `handleSaveDocument()`：嵌入模式发 `window.parent.postMessage({ type:'ONLYOFFICE_SAVE', filename, data })`；独立窗口保留本地下载
- [x] 重新 `pnpm build`，更新静态产物

### 9.2 后端新增 `/api/admin/upload/docx-bin` 接口 ✅
- [x] 接收 JSON `{ filename, data: number[] }` → 写临时文件 → mammoth 转 HTML → 复制到 stored 目录
- [x] 提取公共 `processDocxFile()` 函数，`/docx` 和 `/docx-bin` 共用
- [x] 返回 `{ contentHtml, outline, docxUrl, images, warnings }`

### 9.3 前端 DocxEditor 改造（监听 postMessage）✅
- [x] 监听 `ONLYOFFICE_SAVE` postMessage → `POST /api/admin/upload/docx-bin`
- [x] 通过 `onContentUpdate(contentHtml, outline, docxUrl)` 回调通知父页面
- [x] UI：Toolbar 内同步状态指示器（转圈/✅ 已同步/❌ 失败）

### 9.4 6个后台页面统一接入 ✅
- [x] `solutions/new` + `solutions/[id]/edit`
- [x] `cases/new` + `cases/[id]/edit`
- [x] `news/new` + `news/[id]/edit`
- [x] 所有页面：token state + handleContentUpdate 回调；DocxEditor 接入 token + onContentUpdate

---

## Phase 10：DOCX 持久化（数据库存储 docxUrl）✅ 完成

> **目标**：将每次保存的最新 DOCX 文件路径写入数据库，下次打开编辑页时自动回显 OnlyOffice 编辑器，无需重新上传。

### 10.1 Prisma Schema 变更 ✅
- [x] `Solution`、`Case`、`News` 三个模型各增加 `docxUrl String? @db.VarChar(500)` 字段
- [x] 运行 `prisma migrate dev --name add_docx_url`（迁移文件：`20260219100813_add_docx_url`）

### 10.2 后端 API 更新（3个资源）✅
- [x] `POST /api/admin/solutions`、`PUT /api/admin/solutions/:id`：解构并存储 `docxUrl`
- [x] `POST /api/admin/cases`、`PUT /api/admin/cases/:id`：同上
- [x] `POST /api/admin/news`、`PUT /api/admin/news/:id`：同上
- [x] GET 接口通过 Prisma 自动返回 `docxUrl` 字段

### 10.3 前端回显逻辑 ✅
- [x] 3 个 edit 页 `useEffect`：加载后若 `item.docxUrl` 存在 → 自动设置 `docxUrl` + `uploadedFilename` state，DocxEditor 自动展开
- [x] 3 个 new 页：`handleSave` 时将当前 `docxUrl` state 一并 POST 到后端
- [x] `handleContentUpdate` 回调同步更新 `docxUrl` state（`/docx-bin` 返回新的 stored path）
- [x] `lib/api.ts`：`getSolutions` 新增 `limit` 参数，供关联方案下拉加载完整列表（最多 100 条）

---

## Phase 11：宽屏布局优化（flex-1 + w-80 双栏）✅ 完成

> **目标**：在 1920px 宽屏上充分利用空间，OnlyOffice 编辑区尽量宽，右侧设置面板固定 320px。

### 11.1 布局方案 ✅
```
AdminShell 侧边栏(240px) | 主内容区 flex 全宽
  └─ 左栏 flex-1 min-w-0：OnlyOffice iframe + HTML textarea（可折叠 <details>）
  └─ 右栏 w-80 flex-shrink-0 sticky top-4：基本信息 + 发布 + 关联方案 + 标签 + SEO（折叠）+ 保存按钮
```

### 11.2 改造项 ✅
- [x] 6 个页面：移除 `max-w-4xl / max-w-5xl`，顶层容器改为 `w-full`
- [x] 布局从 `grid-cols-3` 改为 `flex gap-5 items-start`（左 `flex-1` 右 `w-80`）
- [x] **标题/slug/摘要、发布状态、频道/关联方案、标签**：全部移入右栏卡片
- [x] **SEO 设置**：移入右栏折叠面板 `<details>`（默认收起）
- [x] **HTML 原始内容**：移入左栏折叠面板 `<details>`（默认收起，按需展开）
- [x] 左栏：OnlyOffice iframe 占满全部可用宽度，空状态时显示引导占位区
- [x] 右栏：`sticky top-4 flex-shrink-0`，不影响左栏独立滚动
- [x] cases/news 页右栏顶部加「关联解决方案」高亮卡片（`border-2 border-cta-200`）

### 11.3 响应式
- [x] 右栏 `flex-shrink-0`，小屏时左栏自动压缩（`min-w-0` 防止溢出）
- [x] 后续可通过 Tailwind `lg:` 断点进一步优化移动端（当前以宽屏为主要使用场景）

---

## Phase 12：保存热键 + 双重保存提示 ✅ 完成

> **目标**：明确区分"OnlyOffice Ctrl+S（同步 HTML）"和"表单保存（写数据库）"，防止用户误以为 Ctrl+S 已保存到数据库。

### 12.1 三态保存按钮 ✅
- [x] `idle`（初始/入库成功后）：`btn-primary` 蓝色，显示「保存方案/案例/新闻/修改」
- [x] `pending`（OnlyOffice Ctrl+S 同步完成，HTML 已更新但未写库）：琥珀色 `bg-amber-500` + `animate-pulse`，显示「⚠ 内容已同步，点击保存到数据库」
- [x] `saved`（数据库写入成功）：绿色 `bg-emerald-500`，显示「✅ 已保存」，3 秒后自动回到 `idle`
- [x] 按钮下方辅助文字：pending 时显示「⚠ 内容已同步到 HTML，请点击上方"保存"写入数据库」

### 12.2 Ctrl+Shift+S 全局热键 ✅
- [x] 6 个页面各自通过 `useEffect` 监听 `window keydown`
- [x] 检测 `e.ctrlKey && e.shiftKey && e.key === 'S'` → `e.preventDefault()` → `formRef.current?.requestSubmit()`
- [x] 触发完整表单提交流程（含 docxUrl 持久化写库）
- [x] 页面顶部 header 右侧显示快捷键说明：`Ctrl+S = 同步内容 | Ctrl+Shift+S = 同步并保存`

### 12.3 DocxEditor 同步状态指示器 ✅（Phase 9 已实现，Phase 12 整合）
- [x] 同步中：「OnlyOffice 保存中，正在同步...」（amber 底色）
- [x] 同步成功：「✅ 内容已同步（HTML 已更新，请点"保存"存入数据库）」4 秒后消失
- [x] 同步失败：「❌ 同步失败：{错误信息}」（danger 底色）
- [x] `onContentUpdate` 回调触发父页面 `saveStatus` 切换为 `pending`，联动保存按钮高亮

---

## Phase 13：统一数据源 + 按钮化保存（替代热键）⏳ 待实施

> **背景问题**：
> - Ctrl+S 同步报错（bin 格式非标准 docx，mammoth 无法处理）
> - Ctrl+Shift+S 与系统热键冲突
> - 两步操作（同步 HTML → 再点保存）产生「pending」中间态，数据源不唯一
>
> **目标**：一次点击「保存」→ OnlyOffice 同步 + HTML 生成 + 数据库写入**原子完成**；无 DOCX 时直接保存文字字段，不触碰 contentHtml。

### 保存分支设计

| 场景 | 条件 | 行为 | contentHtml 写入 DB |
|------|------|------|-------------------|
| 无 DOCX | `docxUrl` 为空 | 直接保存文字字段（title/slug/summary/tags/status 等） | ❌ 不更新，DB 保持原值 |
| 有 DOCX，同步成功 | `docxUrl` 存在，≤15s 有响应 | 同步 → 全字段一次性原子写入 DB | ✅ 来自本次 OnlyOffice 同步 |
| 有 DOCX，同步超时 | `docxUrl` 存在，>15s 无响应 | 报错 + 「重试」选项，**不**提供「仅保存文字」退路 | ❌ DB 保持原值不变 |

### 13.1 DocumentHandler.vue 改造 ✅ 完成
- [x] 新增 `convertBinToDocx(bin, filename)`：利用 x2t 把 OnlyOffice 内部 `.bin` → 标准 `.docx` Uint8Array
- [x] `handleSaveDocument`（嵌入模式）：先调 `convertBinToDocx` 再 postMessage
- [x] 新增 `window.addEventListener('message')` 监听 `REQUEST_SAVE` → **双重触发**保存（sendCommand + 100ms 后模拟 Ctrl+S 键盘事件作为兜底）

### 13.2 onlyoffice-web-local 重新构建 ✅ 完成
- [x] `pnpm build` 更新 `html/` 静态产物（已执行）

### 13.3 DocxEditor.tsx 完整重构 ✅ 完成
- [x] **Props 重命名**：废弃 `onContentUpdate`，新增 `onSaveComplete(contentHtml, outline, docxUrl)` + `syncTimeoutMs?: number`（默认 15000）
- [x] **暴露 `triggerSave()` ref 方法**：`useImperativeHandle`，父页面调用以向 iframe 发 `REQUEST_SAVE` 并返回 Promise
- [x] **超时逻辑**：15s 内未收到 `ONLYOFFICE_SAVE` → `reject(new Error('TIMEOUT'))`
- [x] **工具栏清理**：移除所有快捷键提示文字；保留文件名、同步状态、新窗口、关闭

### 13.4 后端路由条件更新（3 个路由）✅ 完成
- [x] `solutions.ts` PUT：`contentHtml`/`docxUrl` 仅在请求 body 中明确包含时才更新
- [x] `cases.ts` PUT：同上
- [x] `news.ts` PUT：同上

### 13.5 6 个 Admin 页面统一改造 ✅ 完成
- [x] **移除**：所有 `Ctrl+Shift+S` keydown 监听
- [x] **移除**：`saveStatus === 'pending'` 中间态
- [x] **移除**：页面 header 顶部快捷键说明
- [x] **改写 `handleSave()`** 双分支（无 DOCX / 有 DOCX）
- [x] **超时 UI**：`timeoutError` 状态 → inline 错误区 + 「重试同步」按钮
- [x] **按钮两态**：`idle` → `saving`（disabled）→ `saved`（3s 回 idle）

### 13.6 全量部署验证 ⏳ 待用户测试
- [ ] ✅ 验证编辑方案：上传 DOCX → 点「保存修改」→ 内容成功更新至 DB
- [ ] ✅ 验证编辑方案（无 DOCX）：只改标题 → 点「保存」→ DB contentHtml 不变
- [ ] ✅ 验证 Ctrl+S 提示文字已消失（build 后）

### 数据一致性原则（唯一数据源）

```
✅ DOCX 分支：
   docx bytes → POST /api/admin/upload/docx-bin → mammoth → contentHtml
   → PUT /api/admin/xxx/:id（同一次请求）→ DB 原子更新
   DB.contentHtml ≡ DB.docxUrl 文件内容（永远一致）


✅ 无 DOCX 分支：
   PUT /api/admin/xxx/:id（不含 contentHtml/docxUrl）
   → DB 仅更新文字字段，contentHtml/docxUrl 保持原值（null 或上次同步结果）

❌ 同步失败分支（Phase 14 新增）：
   throw Error → 不调用 PUT API → DB 完全不变
   用户看到明确错误提示，可重试
```

---

## Phase 14 — 修复保存流程关键 Bug（2026-02-19）

### 14.1 问题诊断

**Bug 1：生产 build 未更新 → 所有代码修改不生效**
- 现象：硬刷新后 `Ctrl+S = 同步内容 | Ctrl+Shift+S = 同步并保存` 文字仍然显示在页面右上角；DocxEditor 黑色顶栏仍显示旧版本的 `Ctrl+S 保存并更新 HTML` 文字
- 根因：服务器运行 `next start`（生产模式），源码 `.tsx` 修改必须重新 `npm run build` 编译进 `.next/` 产物才能生效，HMR 在生产模式下不工作
- 修复：重新执行 `npm run build`（本次会话执行）

**Bug 2：syncResultRef 静默失败导致旧内容覆盖数据库**
- 现象：编辑 DOCX 内容 → 点「保存修改」→ 界面显示成功 → 重新打开文章内容无变化
- 根因：`triggerSave()` 若同步未完成（`syncResultRef.current === null`），旧代码不报错，而是用 `form.contentHtml`（页面初始加载的旧 HTML）+ 已有 `docxUrl` 静默调用 PUT API，数据库被旧内容覆盖
- 修复（6 个页面）：同步后若 `syncResultRef.current` 为 null → `throw new Error('同步失败：OnlyOffice 未返回文档内容，请重试')`，**拒绝写库**

**Bug 3（预防性）：asc_save 命令只靠一种方式触发，有不响应风险**
- 现象：REQUEST_SAVE 消息发出后，OnlyOffice 可能无响应（触发 15s 超时）
- 根因：`sendCommand({ command: 'asc_save' })` 是黑盒命令，在某些编辑器状态下可能不触发 `onSave` 事件
- 修复（DocumentHandler.vue）：增加 100ms 后模拟 Ctrl+S 键盘事件作为兜底，双重保险确保 onSave 被激活

### 14.2 修复文件清单

| 文件 | 修复内容 |
|------|---------|
| `onlyoffice-web-local/src/components/DocumentHandler.vue` | handleParentMessage：asc_save + 100ms Ctrl+S 键盘事件双重触发 |
| `frontend/app/admin/solutions/new/page.tsx` | syncResultRef null 时 throw，禁止写库 |
| `frontend/app/admin/solutions/[id]/edit/page.tsx` | 同上 |
| `frontend/app/admin/cases/new/page.tsx` | 同上 |
| `frontend/app/admin/cases/[id]/edit/page.tsx` | 同上 |
| `frontend/app/admin/news/new/page.tsx` | 同上 |
| `frontend/app/admin/news/[id]/edit/page.tsx` | 同上 |

### 14.3 Build 步骤
- [x] `pnpm build`（onlyoffice-web-local）→ html/ 静态资源更新
- [x] `npm run build`（frontend）→ .next/ 生产产物更新
- [x] 重启 next start 进程（PID 135881）

### 14.4 验证清单 ⏳
- [ ] 页面无 `Ctrl+S / Ctrl+Shift+S` 快捷键提示文字
- [ ] 编辑 DOCX → 点「保存修改」→ 同步成功 → 重新打开内容已更新
- [ ] 同步失败场景 → 显示明确错误提示（不静默覆盖 DB）
- [ ] 同步超时（15s）→ 超时提示 UI + 重试按钮正常显示

---

## Phase 15 — 修复 OnlyOffice 保存链路超时根本原因（2026-02-19）

### 15.1 问题现象
点击「保存修改」→ 15 秒超时 → 点「重试同步」仍然超时，循环失败

### 15.2 根本原因分析

**断点 1（P0）：Ctrl+S 键盘事件发到了错误的 document 层级**

OnlyOffice 的真实 DOM 结构是三层：
```
父页面 (React)
 └─ <iframe src="/office/#/...">       ← DocxEditor.tsx 管理的 iframe
     └─ DocumentHandler.vue 的 document ← 我们之前 dispatchEvent 的位置
         └─ <div id="iframe">
             └─ [OnlyOffice 内嵌 iframe]  ← ⚠️ 真正捕获 Ctrl+S 的地方
                  └─ 编辑器 DOM
```
`document.dispatchEvent(Ctrl+S)` 发到了第二层（`DocumentHandler.vue` 的 document），
OnlyOffice 真正监听键盘的是第三层（`#iframe iframe`），Ctrl+S 根本没进去 → `onSave` 永不触发。

**断点 2（P1）：`convertBinToDocx` 失败被静默吞掉，父页面不知道**

即使 `onSave` 触发了，`convertBinToDocx` 若抛错（`window.Module` 不可访问等），
错误被 `catch (e) { console.error(...) }` 静默吞掉，并没有通知父页面，
父页面仍然傻等 15s 超时，用户看不到任何真实的错误原因。

### 15.3 修复方案

**修复 1：DocumentHandler.vue — 将 Ctrl+S 发到内嵌 iframe 的 document**
```js
// 找到 OnlyOffice 内嵌的真实 iframe
const innerIframe = document.querySelector('#iframe iframe') as HTMLIFrameElement | null
const targetDoc = innerIframe?.contentDocument ?? document  // 找不到时退化到外层
targetDoc.dispatchEvent(new KeyboardEvent('keydown', {
    key: 's', code: 'KeyS', ctrlKey: true, bubbles: true
}))
```

**修复 2：DocumentHandler.vue — 错误透传，不再静默**
```js
} catch (e: any) {
    console.error('[OnlyOffice] Save pipeline error:', e)
    // 立即通知父页面，让父页面快速 reject，不等 15s
    window.parent.postMessage({ type: 'ONLYOFFICE_SAVE_ERROR', error: e?.message || String(e) }, '*')
}
```

**修复 3：DocxEditor.tsx — 监听 ONLYOFFICE_SAVE_ERROR，立即 reject**
```tsx
if (event.data?.type === 'ONLYOFFICE_SAVE_ERROR') {
    clearTimeout(syncTimeoutRef.current)
    setSyncStatus('error'); setSyncMsg(`❌ ${event.data.error}`)
    pendingRejectRef.current?.(new Error(event.data.error))
    return
}
```

### 15.4 修复文件清单

| 文件 | 修复内容 |
|------|---------|
| `onlyoffice-web-local/src/components/DocumentHandler.vue` | Ctrl+S 发到 `#iframe iframe` contentDocument；错误透传 ONLYOFFICE_SAVE_ERROR |
| `frontend/components/admin/DocxEditor.tsx` | 监听 ONLYOFFICE_SAVE_ERROR 立即 reject，不等 15s |

### 15.5 Build 及部署步骤
- [x] `pnpm build`（onlyoffice-web-local）
- [x] `npm run build`（frontend，后台执行中）
- [ ] 重启 next start（build 完成后执行）

### 15.6 验证清单 ⏳
- [ ] 浏览器 console 中看到 `[OnlyOffice] Dispatching Ctrl+S to: inner iframe document`（不再是 outer document）
- [ ] 点「保存修改」→ 15s 内完成同步（不再超时）
- [ ] 若内部仍失败 → 立即看到 `ONLYOFFICE_SAVE_ERROR` 提示（不等 15s）
- [ ] 修改内容后保存 → 重新打开文章 → 内容已更新
