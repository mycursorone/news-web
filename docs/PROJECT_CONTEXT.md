# PROJECT_CONTEXT.md — NAS Solutions Portal (项目 B)
# 完整开发者迁移上下文文档

> **文档目的**：本文档供 AI（Claude / ChatGPT / Gemini 等）快速理解此项目的完整架构、数据库设计、API 约定和前端结构，以便将本项目（Project B）的解决方案/案例/新闻模块迁移合并到另一个已有完整产品管理的项目（Project A）中。
>
> **生成时间**：2026-03-10
> **项目路径**：`/var/solutions-back`

---

## 一、项目总体描述 (Project Overview)

这是一个面向企业级 B2B 用户的 **NAS 存储解决方案内容官网 + CMS 管理后台**，核心业务是展示存储解决方案、行业案例和行业新闻。

### 技术栈

| 层级 | 技术 | 版本/备注 |
|------|------|----------|
| 前端 | Next.js (App Router) | 14.x，TypeScript |
| 前端样式 | TailwindCSS | 自定义设计系统 (navy/cta 色板) |
| 后端 API | Express.js | TypeScript，运行在独立端口 |
| ORM | Prisma | PostgreSQL 数据库 |
| 数据库 | PostgreSQL | 通过 `DATABASE_URL` 环境变量配置 |
| 运行环境 | PM2 + Nginx | `nas-frontend`(端口3000) + `nas-backend` 两个进程 |
| 图片上传 | 本地 multer | 上传至 `/uploads` 目录，通过 `/uploads/:filename` 公开访问 |

### 目录结构

```
/var/solutions-back/
├── frontend/           # Next.js 14 前端（公开网站 + 管理后台）
│   ├── app/
│   │   ├── admin/      # 管理后台路由（/admin/*）
│   │   ├── cases/      # 前台案例页
│   │   ├── news/       # 前台新闻页
│   │   └── solutions/  # 前台解决方案页
│   ├── components/
│   │   ├── admin/      # 管理后台组件（AdminShell, TipTapEditor 等）
│   │   └── public/     # 前台公共组件（Navbar, Footer, Sidebar 等）
│   └── lib/
│       └── api.ts      # 前端所有 API 调用函数
├── backend/
│   ├── prisma/
│   │   └── schema.prisma   # 完整数据库 Schema
│   └── src/
│       ├── routes/
│       │   ├── admin/      # 管理端路由（需 JWT 认证）
│       │   └── public/     # 公开端路由（无需认证）
│       ├── middleware/
│       │   └── authMiddleware.ts  # JWT 验证中间件
│       └── utils/
│           ├── prisma.ts          # Prisma Client 单例
│           └── sections.ts        # Section 内容块处理工具（生成 contentHtml + outline）
└── docs/
    └── implementation_plan.md  # 详细开发日志（Phase 1~77）
```

---

## 二、数据库完整 Schema 说明 (Database Schema)

数据库使用 **PostgreSQL**，ORM 为 **Prisma**。

### 2.1 实体关系图 (ER Diagram)

```
AdminUser          （独立，无外键）
Channel ──────────── Solution（一对多，channelId）
Solution ─────────── Case（一对多，targetSolutionId，必填）
Solution ─────────── News（一对多，relatedSolutionId，必填）
Solution ─────────── Product（多对多，Prisma 隐式关联表）
Solution ─────────── SidebarConfig（一对一，contentId）
Case ─────────────── CaseSidebarConfig（一对一，caseId）
NewsChannel ──────── News（一对多，newsChannelId，可选）
NewsChannel ──────── NewsChannel（自引用树，parentId）
FilterTag ────────── ContentTagMap（多对多，tagId）
ContentTagMap 多态：contentId + contentType('solution'|'case'|'news')
SystemSeoAsset ───── SeoEntityMap（一对多，assetId）
```

### 2.2 各表详细字段说明

#### `admin_users`（管理员账号）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | 自增主键 |
| username | VarChar(50) UNIQUE | 登录用户名 |
| passwordHash | VarChar(255) | bcrypt 哈希密码 |
| email | VarChar(255)? | 可选邮箱 |
| role | VarChar(20) | 角色，默认 "admin" |
| createdAt/updatedAt | DateTime | 时间戳 |

#### `channels`（解决方案频道）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| name | VarChar(100) | 频道显示名称，如"企业文件共享" |
| slug | VarChar(100) UNIQUE | URL 标识符 |
| coverImage | VarChar(500)? | 封面图 URL |
| description | Text? | 频道描述 |
| sortOrder | Int | 排序权重，默认 0 |

#### `solutions`（解决方案）— 核心内容表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| title | VarChar(255) | 标题 |
| slug | VarChar(100) UNIQUE | URL 标识符（锁定后不可改） |
| summary | Text? | 摘要文字 |
| sections | Json? | 内容块数组 `[{type, title, content(HTML)}]`，编辑器源数据 |
| contentHtml | Text? | 由 sections 自动生成的完整 HTML |
| outline | Json? | 由 sections 自动提取的目录 `[{id, text, level}]` |
| docxUrl | VarChar(500)? | 源 DOCX 文件路径（可选） |
| metaTitle | VarChar(70)? | SEO 标题，70字以内 |
| metaDescription | VarChar(160)? | SEO 描述，160字以内 |
| targetAudience | VarChar(100)? | 目标受众，用于 Schema.org Service |
| faqJson | Json? | FAQ数组 `[{q: string, a: string}]`，用于 FAQPage Schema |
| coverImage | VarChar(500)? | 封面图 URL，推荐 1200×675 (16:9) |
| status | VarChar | "draft" 或 "published" |
| publishedAt | DateTime? | 发布时间 |
| hits | Int | 浏览量，每次访问详情页自动 +1 |
| channelId | Int? FK→channels | 所属频道（可为空） |

#### `cases`（案例）— 核心内容表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| title, slug, summary, sections, contentHtml, outline, docxUrl, metaTitle, metaDescription, coverImage, status, publishedAt, hits | — | 同 solutions，字段对齐 |
| targetSolutionId | Int FK→solutions | **必填**，关联所属解决方案 |
| faqJson | Json? | FAQ 数组，用于 FAQPage Schema |
| targetAudience | VarChar(200)? | 目标受众，用于 Schema.org Article.audience |

#### `news`（新闻）— 核心内容表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| title, slug, summary, sections, contentHtml, outline, docxUrl, metaTitle, metaDescription, coverImage, status, publishedAt, hits | — | 同 solutions |
| relatedSolutionId | Int FK→solutions | **必填**，关联解决方案 |
| newsChannelId | Int? FK→news_channels | 可选，所属新闻分类 |
| faqJson | Json? | FAQ 数组 |

#### `news_channels`（新闻分类）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| name | VarChar(100) | 分类名称 |
| slug | VarChar(100) UNIQUE | URL 标识符 |
| parentId | Int? 自引用 | 父级分类（实现树状结构） |
| sortOrder | Int | 排序 |

#### `products`（产品）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| name | VarChar(255) | 产品名称 |
| model | VarChar(100) | 型号 |
| slug | VarChar(100) UNIQUE | URL 标识符 |
| summary | Text? | 简介 |
| description | Text? | 详细描述 |
| coverImage | VarChar(500)? | 封面图 |
| status | VarChar | "draft"/"published" |
| publishedAt | DateTime? | |
| solutions | Solution[] | 多对多（Prisma 隐式关联） |

#### `filter_tags`（筛选标签）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| groupType | VarChar(20) | 分组类型："industry"（行业）/ "scene"（场景）/ "product"（产品） |
| label | VarChar(50) | 标签显示名称 |
| sortOrder | Int | 排序 |

#### `content_tag_map`（内容-标签多态关联）
| 字段 | 类型 | 说明 |
|------|------|------|
| contentId | Int | 内容 ID（solution/case/news 的 id） |
| tagId | Int FK→filter_tags | 标签 ID |
| contentType | VarChar(20) | 多态类型：'solution' / 'case' / 'news' |
| PK | 复合主键 | (contentId, tagId, contentType) |

#### `sidebar_configs`（解决方案侧边栏配置）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| contentId | Int UNIQUE FK→solutions | 关联解决方案 ID，一对一 |
| contentType | VarChar(20) | 固定值 "solution" |
| caseSortRule | VarChar | 案例排序："latest"/"hits"/"manual" |
| caseManualIds | Int[] | 手动选择的案例 ID 数组 |
| caseLimit | Int | 显示数量，默认 4 |
| newsSortRule | VarChar | 新闻排序 |
| newsLimit | Int | 默认 4 |
| productSortRule | VarChar | 产品排序 |
| productManualIds | Int[] | 手动选择的产品 ID 数组 |
| productLimit | Int | 默认 4 |
| solutionManualIds | Int[] | 手动选择的相关解决方案 ID 数组 |
| solutionLimit | Int | 默认 4 |

#### `case_sidebar_configs`（案例侧边栏配置）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| caseId | Int UNIQUE FK→cases | 关联案例，一对一，Cascade 删除 |
| caseSortRule/caseManualIds/caseLimit | — | 右上：相关案例，默认 latest/[]/4 |
| solutionSortRule/solutionManualIds/solutionLimit | — | 右下左：解决方案，默认 latest/[]/3 |
| productSortRule/productManualIds/productLimit | — | 右下右：产品，默认 manual/[]/3 |

#### `content_images`（内容图片，多态）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| contentId | Int | 内容 ID |
| contentType | VarChar(20) | 'solution'/'case'/'news' |
| filename | VarChar(255) | 上传文件名 |
| altText | VarChar(255)? | Alt 文本 |
| sortOrder | Int | 排序 |

#### `redirect_map`（URL 重定向规则）
| 字段 | 类型 | 说明 |
|------|------|------|
| oldPath | VarChar(255) PK | 旧路径 |
| newPath | VarChar(255) | 新路径 |
| statusCode | Int | 默认 301 |

#### `system_settings`（系统设置）
| 字段 | 类型 | 说明 |
|------|------|------|
| key | VarChar(100) PK | 设置键名 |
| value | Text | 设置值 |

#### `system_seo_assets`（全局 SEO JSON-LD 资产）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| name | VarChar(255) | 资产名称，如 "Organization Schema" |
| type | VarChar(50) | 类型：'Organization'/'WebSite'/'FAQPage' 等 |
| content | Json | JSON-LD 内容对象 |
| isActive | Boolean | 是否启用 |
| mappings | SeoEntityMap[] | |

#### `seo_entity_maps`（SEO 资产-URL 绑定）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int PK | |
| assetId | Int FK→system_seo_assets | Cascade 删除 |
| targetUrl | VarChar(500) | 绑定的前台页面路径，如 `/solutions/xxx` |
| 唯一约束 | (assetId, targetUrl) | |
| 索引 | targetUrl | 查询优化 |

---

## 三、后端 API 完整规范 (Backend API)

### 3.1 认证机制

- 管理端所有接口均需 `Authorization: Bearer <token>` Header
- Token 通过 `POST /api/admin/auth/login` 获取
- 前端存储 token 至 `localStorage('admin_token')`

### 3.2 管理端 API（`/api/admin/*`，需 JWT）

#### 认证
```
POST /api/admin/auth/login
Body: { username, password }
Response: { token, user: { id, username, role } }

GET /api/admin/auth/me
Response: { id, username, role }
```

#### 解决方案 CRUD
```
GET    /api/admin/solutions?page=1&limit=20&q=keyword&status=published
       Response: { items[], total, page, limit, totalPages }
       每个 item 含: id, title, slug, summary, coverImage, status, hits, publishedAt,
                    channel{name,slug}, tags[]

GET    /api/admin/solutions/:id
       Response: item + tags[] + tagIds[] + images[] + sidebarConfig

POST   /api/admin/solutions
       Body: { title*, slug*, summary, sections(JSON), contentHtml, outline,
               docxUrl, metaTitle, metaDescription, targetAudience, faqJson,
               coverImage, status, publishedAt, channelId, tagIds[] }
       注：传入 sections 时，后端自动生成 contentHtml 和 outline（调用 processSections 工具）
       Response: 201 + 创建的 item

PUT    /api/admin/solutions/:id
       Body: 同 POST（全量更新，tagIds 先删后插）

DELETE /api/admin/solutions/:id
       先删 content_tag_map 和 content_images，再删 solution
```

#### 案例 CRUD
```
GET    /api/admin/cases?page=1&limit=20&q=keyword&status=published&solutionId=N
GET    /api/admin/cases/:id  → item + tags[] + images[] + sidebarConfig + targetSolution
POST   /api/admin/cases
       Body: { title*, slug*, summary, sections, metaTitle, metaDescription,
               coverImage, status, publishedAt, targetSolutionId*, faqJson, targetAudience, tagIds[] }
PUT    /api/admin/cases/:id
DELETE /api/admin/cases/:id
```

#### 新闻 CRUD
```
GET    /api/admin/news?page=1&limit=20&q=keyword&status=published
GET    /api/admin/news/:id → item + relatedSolution + newsChannel
POST   /api/admin/news
       Body: { title*, slug*, summary, sections, metaTitle, metaDescription,
               coverImage, status, publishedAt, relatedSolutionId*, newsChannelId, faqJson, tagIds[] }
PUT    /api/admin/news/:id
DELETE /api/admin/news/:id
```

#### 新闻分类 CRUD
```
GET    /api/admin/news-channels    → 返回扁平列表（含 parentId）
POST   /api/admin/news-channels    Body: { name, slug, parentId?, sortOrder }
PUT    /api/admin/news-channels/:id
DELETE /api/admin/news-channels/:id
```

#### 产品 CRUD
```
GET    /api/admin/products?page=1&limit=20&status=published
GET    /api/admin/products/:id
POST   /api/admin/products  Body: { name, model, slug, summary, description, coverImage, status, publishedAt }
PUT    /api/admin/products/:id
DELETE /api/admin/products/:id
```

#### 频道 CRUD
```
GET    /api/admin/channels
POST   /api/admin/channels  Body: { name, slug, coverImage, description, sortOrder }
PUT    /api/admin/channels/:id
DELETE /api/admin/channels/:id
```

#### 标签管理
```
GET    /api/admin/tags?groupType=industry   → FilterTag[]
POST   /api/admin/tags  Body: { groupType, label, sortOrder }
PUT    /api/admin/tags/:id
DELETE /api/admin/tags/:id
```

#### 侧边栏配置
```
GET    /api/admin/sidebar/:solutionId
PUT    /api/admin/sidebar/:solutionId
       Body: { caseSortRule, caseManualIds[], caseLimit,
               newsSortRule, newsLimit,
               productSortRule, productManualIds[], productLimit,
               solutionManualIds[], solutionLimit }
       逻辑：upsert（存在则更新，不存在则创建）

GET    /api/admin/sidebar/case/:caseId
PUT    /api/admin/sidebar/case/:caseId
       Body: { caseSortRule, caseManualIds[], caseLimit,
               solutionSortRule, solutionManualIds[], solutionLimit,
               productSortRule, productManualIds[], productLimit }
```

#### 图片上传
```
POST   /api/admin/upload/image
       Content-Type: multipart/form-data
       Field: image (file)
       Response: { url: "/uploads/filename.jpg" }
       图片存放：backend/uploads/ 目录，通过 Express static 对外提供
```

#### 账号管理
```
GET    /api/admin/accounts
POST   /api/admin/accounts  Body: { username, password, email, role }
PUT    /api/admin/accounts/:id  Body: { email, role, password? }
DELETE /api/admin/accounts/:id
```

#### SEO 相关
```
GET    /api/admin/seo          → 对全站各页面进行 SEO 检查，返回评分报告
GET    /api/admin/seo-assets   → SystemSeoAsset[]
POST   /api/admin/seo-assets   Body: { name, type, content(JSON), isActive, targetUrls[] }
PUT    /api/admin/seo-assets/:id
DELETE /api/admin/seo-assets/:id

GET    /api/admin/redirects
POST   /api/admin/redirects  Body: { oldPath, newPath, statusCode }
DELETE /api/admin/redirects/:oldPath
```

#### 仪表盘
```
GET    /api/admin/dashboard
Response: {
  solutions: { total, published, draft },
  cases: { total, published },
  news: { total, published },
  products: { total },
  recentSolutions: Solution[5],
  recentCases: Case[5],
  recentNews: News[5]
}
```

---

### 3.3 公开端 API（`/api/*`，无需认证）

#### 解决方案
```
GET  /api/solutions?q=keyword&channel=slug&tags=1,2,3&page=1&limit=12
     标签筛选：AND 逻辑（必须同时匹配所有选中标签）
     Response: { items[], total, page, limit, totalPages }
     每个 item: id, title, slug, summary, coverImage, publishedAt, hits, channel{name,slug}, tags[]

GET  /api/solutions/:slug
     自动 hits+1
     Response: 完整 solution 对象 + tags[] + images[] +
               sidebarCases[]   (按配置排序，fallback: 同方案下最新案例)
               sidebarProducts[] (按 productManualIds 或 latest)
               sidebarNews[]    (按配置排序)
               relatedSolutions[] (按 solutionManualIds 或同频道，fallback 全局最新)
               faqJson[]        (合并文章自带 faqJson + 全局 SEO 资产中的 FAQPage)
               mappedAssets[]   (绑定的其他 JSON-LD 资产)
```

#### 案例
```
GET  /api/cases?q=keyword&channel=slug&tags=1,2&page=1&limit=12
     注：channel 筛选通过 targetSolution.channel.slug 间接过滤
     Response: { items[], total, page, limit, totalPages }
     每个 item: id, title, slug, summary, coverImage, publishedAt, hits,
                targetSolution{id, title, slug}

GET  /api/cases/:slug
     自动 hits+1
     Response: 完整 case + tags[] + images[] + faqJson[] + additionalAssets[] +
               sidebarCases[]     (同方案其他案例，fallback 全局)
               sidebarSolutions[] (同频道方案，fallback 全局)
               sidebarProducts[]  (手动或全局最新)
```

#### 新闻
```
GET  /api/news?channel=slug&page=1&limit=18&sort=hits
     Response: { items[], total, page, limit, totalPages }
     每个 item: id, title, slug, summary, coverImage, publishedAt, hits, newsChannel{name,slug}

GET  /api/news/:slug
     自动 hits+1
     Response: 完整 news + relatedSolution + newsChannel

GET  /api/news-channels
     Response: 树状结构 NewsChannel[]（含 children[]）
```

#### 其他公开接口
```
GET  /api/channels       → Channel[]（前台频道列表）
GET  /api/tags?groupType=industry  → FilterTag[]
GET  /sitemap.xml        → 动态生成的 XML sitemap（含所有 published 内容）
```

---

## 四、前台（公开网站）页面描述 (Frontend Public Pages)

### 4.1 全局布局
- **Navbar**：顶部固定导航，包含品牌 Logo + 主导航链接（解决方案/案例/新闻）
- **Footer**：全局页脚，含内链、版权信息（SEO 重要）
- **MainLayoutWrapper**：控制全局最大宽度和 padding
- 全局 CSS 变量：`--nav-height`, `--sidebar-width`, `--bg-primary`, `--bg-secondary`

### 4.2 解决方案模块 (`/solutions`)

**列表页 `/solutions`**：
- 三栏布局：左侧筛选栏（频道切换 pill + 关键词搜索 + 行业/场景/产品标签多选）| 中间卡片网格（12条分页）| 右侧 Sticky SolutionSidebar
- 频道切换：使用 `?channel=slug` URL 参数软路由，列表无缝刷新
- 标签筛选：AND 逻辑，多标签需同时匹配

**频道页 `/solutions/channel/[slug]`**：
- 与 `/solutions` 共用相同的紧凑两行式 Sticky Header
- 预渲染 (SSG) 所有频道页

**详情页 `/solutions/[slug]`**：
- 三栏布局：左侧 `<aside>` ScrollSpy 目录导航（sticky top-[180px]）| 中间 `<article>` 富文本正文 | 右侧 `<aside>` SolutionSidebar（sticky）
- Sticky Header：`top-[var(--nav-height)] z-40`，两行式（Row1: 面包屑+Meta | Row2: 居中H1）
- SolutionSidebar：Tab 切换（相关案例/相关产品），大圆角卡片，蓝色 hover 动效
- JSON-LD：`BreadcrumbList + Service + FAQPage`（条件性，有 faqJson 时）

### 4.3 案例模块 (`/cases`)

**列表页 `/cases`**： 与 solutions 布局对齐，支持频道/标签/关键词筛选

**详情页 `/cases/[slug]`**：
- 三栏布局（同 solutions 结构，共用 `ArticleDetailLayout` 组件）
- CaseSidebar：右侧上方相关案例编号列表 + 下方解决方案/产品 Tab 切换
- JSON-LD：`BreadcrumbList + Article（articleSection: CaseStudy）+ FAQPage`

### 4.4 新闻模块 (`/news`)

**列表页 `/news`（含 NewsListLayout 组件）**：
- 左侧：3列卡片网格，首屏精确展示6张16:9封面图
- 右侧：Sticky NewsSidebar（新闻分类树 + 热门文章列表）
- 软路由：`/news` 和 `/news/category/[slug]` 共用 `NewsListLayout` 组件，Next.js 识别相同结构后触发 Soft Navigation（点击分类无刷新切换）

**分类页 `/news/category/[slug]`**：
- 100% 复用 `NewsListLayout`，仅传入不同的 `activeChannelSlug`

**详情页 `/news/[slug]`**：
- 三栏布局（共用 `ArticleDetailLayout`）
- JSON-LD：`BreadcrumbList + NewsArticle + FAQPage`

### 4.5 公用组件

| 组件 | 路径 | 说明 |
|------|------|------|
| ArticleDetailLayout | `components/public/ArticleDetailLayout.tsx` | 三栏详情页布局壳（解决方案/案例/新闻共用） |
| SolutionSidebar | `components/public/SolutionSidebar.tsx` | 解决方案右侧边栏 |
| CaseSidebar | `components/public/CaseSidebar.tsx` | 案例右侧边栏 |
| NewsSidebar | `components/public/NewsSidebar.tsx` | 新闻右侧边栏 |
| NewsListLayout | `components/public/NewsListLayout.tsx` | 新闻列表布局（含软路由） |

---

## 五、管理后台描述 (Admin CMS)

### 5.1 认证与布局

- 登录页：`/admin/login`，登录后 token 存入 `localStorage('admin_token')`
- `AdminShell.tsx`：管理后台布局容器，深色 Navy 侧边栏，折叠/展开响应式
- 侧边栏四大板块（Type B 折叠式子菜单）：
  - **工作台**：仪表盘
  - **内容管理**：解决方案、案例、产品、新闻管理（折叠：新闻列表/新闻分类）
  - **架构与配置**：频道、标签、侧边栏配置
  - **系统与运维**：SEO 检查、配置与资产、重定向、账号管理

### 5.2 内容编辑器设计

所有内容（解决方案/案例/新闻）的编辑页均包含以下功能：

**Section 内容块系统**：
- 内容存储为 `sections: [{type, title, content(HTML)}]` JSON 数组
- 后端 `processSections(sections)` 自动生成 `contentHtml`（完整 HTML）和 `outline`（目录 JSON）
- 编辑器使用 TipTap（富文本，支持 H2/H3/Bold/Italic/Link/Image/Code）

**AdminCoverImageUpload 组件**：
- 支持 URL 手动输入或文件上传（调用 `POST /api/admin/upload/image`）
- 显示 16:9 1200×675 推荐尺寸提示 + 实时预览缩略图

**SEO Meta 面板**：
- Meta Title（70字计数）+ Meta Description（160字计数）

**FAQ Schema 编辑器**：
- 问答对列表，数据存入 `faqJson`，前台自动生成 FAQPage JSON-LD

**标签选择器**：
- 按 groupType（industry/scene/product）分组显示，多选

### 5.3 侧边栏配置页 (`/admin/sidebar`)

- Tab 切换：解决方案侧边栏配置 | 案例侧边栏配置
- 每个配置块包含3个区域的排序策略（latest/hits/manual）和手动 ID 选择器
- ManualSelectorPanel：搜索选择内容条目，展示封面缩略图

---

## 六、重要设计决策与规范 (Design Decisions)

### 6.1 URL 路由设计规范（扁平路由）
- ✅ 文章详情用扁平根路径：`/news/[slug]`，不包含分类
- ✅ 分类聚合页：`/news/category/[slug]`（SEO 引流池）
- ❌ 禁止：`/news/ai-news/2026/article-title`（沉重层级旧路由）

### 6.2 Sticky Header 规范
- 所有频道列表页和详情页统一使用两行式紧凑 Sticky Header
- `sticky top-[var(--nav-height)] z-40`，Row1: 面包屑，Row2: 居中 H1
- 高度保持一致，不加 `min-h` 防止 Soft Navigation 抖动

### 6.3 三栏布局 Sticky Sidebar 规范（防踩坑）
```tsx
// ✅ 正确写法：aside 作外部拉伸轨道，内部 div 做 sticky
<div className="lg:flex gap-6">  {/* 不加 items-start！默认 stretch */}
  <aside className="hidden lg:block w-56 flex-shrink-0">
    <div className="sticky top-[180px]"><ScrollSpy /></div>
  </aside>
  <article className="flex-1">正文</article>
  <aside className="hidden lg:block w-80 flex-shrink-0">
    <div className="sticky top-[180px] max-h-[calc(100vh-194px)] overflow-y-auto">
      <Sidebar />
    </div>
  </aside>
</div>
// ❌ 错误：items-start 会让 aside 坍缩，sticky 失效
```

### 6.4 Soft Navigation 规范
- `/news` 和 `/news/category/[slug]` 使用完全相同的 DOM 结构（共用 NewsListLayout）
- Next.js App Router 识别相同根组件时自动触发 Soft Navigation（无白屏切换）
- 切换时不改变字重（统一 `font-medium`），防止 1px 抖动

### 6.5 JSON-LD 策略
- **解决方案**：`BreadcrumbList + Service（含 targetAudience）+ FAQPage（有 faqJson 时）`
- **案例**：`BreadcrumbList + Article（articleSection: CaseStudy）+ FAQPage`
- **新闻**：`BreadcrumbList + NewsArticle（含 datePublished）+ FAQPage`
- **全局资产**（Organization/WebSite）：统一在 `/admin/seo-assets` 管理，通过 `SeoEntityMap` 绑定到特定页面

---

## 七、迁移到项目 A 的关键注意事项 (Migration Notes)

当将本项目（B）的解决方案/案例/新闻模块迁移到项目 A 时，需要注意：

1. **数据库合并**：项目 A 若已有 `solutions/cases/news` 相关表，需对齐以下本项目特有字段：
   - `solutions.faqJson`, `solutions.targetAudience`, `solutions.sections`, `solutions.outline`
   - `cases.faqJson`, `cases.targetAudience`
   - `news.faqJson`, `news.newsChannelId`
   - 新增表：`news_channels`, `sidebar_configs`, `case_sidebar_configs`, `system_seo_assets`, `seo_entity_maps`

2. **API 合并**：本项目的管理端 API 需在项目 A 的 Express 路由中注册，注意路径前缀冲突

3. **侧边栏数据**：解决方案和案例详情页的公开 API 返回包含复杂的侧边栏聚合数据（`sidebarCases`, `sidebarProducts`, `sidebarSolutions`），是业务核心，不可丢失

4. **sections 处理工具**：`backend/src/utils/sections.ts` 中的 `processSections` 函数需复制到项目 A，否则内容块编辑器将无法正常生成 HTML

5. **前端公用组件**：`ArticleDetailLayout.tsx` 是三大内容类型详情页的统一骨架，需整体迁移

6. **软路由架构**：新闻的 NewsListLayout 组件实现是 Soft Navigation 的核心，需保持 `/news` 和 `/news/category/[slug]` 两个路由都渲染同一根组件

7. **图片上传路径**：本项目图片存在 `backend/uploads/`，通过 Express static 提供。迁移时需确认项目 A 的图片存储方案（本地/CDN）并做相应适配

---

*文档结束 — 如需进一步了解特定模块，请查阅 `docs/implementation_plan.md`（Phase 1~77 完整开发日志）*
