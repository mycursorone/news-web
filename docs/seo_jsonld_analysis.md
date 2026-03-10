# SEO JSON-LD 结构化数据可视化需求分析与解决方案

## 1. 需求分析

用户目前在“管理后台 -> SEO检查”遇到关于 `JSON-LD 结构化数据` 的痛点：
系统虽然已经自动在前端页面挂载了 `<script type="application/ld+json">` 标签，并且 SEO Checker 也已经能够成功识别到并标记为 Pass。
但是，**当运营人员或者管理员在检查面板中展开这条记录时，无法直观地看到系统到底为这篇具体文章生成了什么样的 JSON-LD 结构**。如果页面提示存在结构化数据，管理员需要有一个方式去验证或者预览这份数据的实际字段构成（如 Headline, Description, Images, Date 等），以确保其实际质量。

## 2. 解决方案设计

要在现有的纯打分机制上加入具体数据预览，需要前后端协同改造：

### 后端改造 (`/api/admin/seo/check` - `backend/src/routes/admin/seo.ts`)
目前关于 JSON-LD 的检查代码：
```typescript
const jsonLd = $('script[type="application/ld+json"]').length;
checks.push({
    id: 'json_ld',
    name: 'JSON-LD 结构化数据',
    // ...
    message: jsonLd > 0 ? `发现 ${jsonLd} 个 JSON-LD 块` : '无结构化数据',
});
```
**改进计划**：
我们需要不仅仅是计算 `length`。而是：
1. 用 Cheerio 提取匹配到的 `<script type="application/ld+json">` 标签的 `html()` 文本。
2. 尝试 `JSON.parse` 这个文本并在格式化后赋给当前 Check 项的 `detail` 字段。
这样一来，只要拿到了数据，`detail` 就携带了完整的 JSON 格式化字符串返回给前端。

### 前端改造 (`frontend/app/admin/seo/page.tsx`)
目前前端渲染检查项列表的代码对于 `check.detail` 的处理方式是：
```tsx
{check.detail && (
    <p className="text-xs text-slate-400 mt-1 truncate" title={check.detail}>
        {check.detail}
    </p>
)}
```
**改进计划**：
这种粗暴的 `truncate` 加单行截断文本对普通报错或许够用，但对于 JSON-LD 这样庞大且具备缩进格式的代码块完全不可读。我们需要：
1. 针对 `check.id === 'json_ld'` 这个特定项进行特殊渲染。
2. 只要 `detail` 中有内容，就在报错卡片内提供一个优雅的 `<pre><code>` 可展开式/固定高度带滚动条的代码域（Code Block）来进行可视化高亮展示。
3. 让管理员能够清晰地审视引擎抓取到了哪些 Structured Data。

---

我们将以上计划分为两个 P1 优先级的改动落实。
