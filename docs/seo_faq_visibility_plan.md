# JSON-LD 可见性违规危机与视觉渲染 (Visibility Rendering) 评估报告

## 🚨 危机确诊：“幽灵数据”确实严重违规！

**您的发现非常致命且完全正确！**

如果您在 `http://192.168.3.6/solutions/synologydfs` 的源代码（或者是通过我们的后台 API 组装后）里包含了 `FAQPage` 的 JSON-LD 标签，但是在**用户的浏览器画面上，用肉眼根本没有看到这些问答**文字，这就是教科书级别的严重违规。

在 Google 的《结构化数据通用质量指南》中，明确写着：
> **Hidden content (隐藏内容欺诈)**：
> "Don't mark up content that is not visible to readers of the page. For example, if the JSON-LD markup describes a performer, the HTML body must describe that same performer."
> **翻译**：如果 JSON-LD 里标记了常见问题 FAQ，那么该页面的 HTML 视觉正文里，**必须一字不差地将这些问题和答案展示给真实用户**。

如果只在代码里塞 JSON 给机器看，而不给真人看，Google 会判定我们在利用 “幽灵数据” 欺骗搜索引擎（意图骗取多占几排的常见问题搜索结果位置）。一旦查实，整站会被下达 **Manual Action (纯手工惩罚)**，直接从 Google 索引中除名。

---

## 🛠️ 解决方案：JSON-LD 视听同步 (Visual Sync Rendering)

问题既然出在“前端没展示”，那解法就很直接：**后端查出了哪些 FAQ，前端就必须老老实实地把它画到界面上**。

### 预期改造动作 (拟定追加到 Phase 37)：

既然我们在后端 `solutions.ts` 已经把本篇文章专属的 FAQ 和挂载的“全局 FAQ”合并成了 `faqJson`，并且传给了前端，现在前端 `app/solutions/[slug]/page.tsx` 必须做以下改动：

1.  **解析渲染**：在文章正文 (`article`) 的底部，新增一个 `<section id="faq-section">`。
2.  **UI 呈现**：遍历 `solution.faqJson` 数组。用 Tailwind CSS 写一个美观的“常见问题”折叠面板 (Accordion) 或者精美的问答列表。
3.  **数据绑定**：将 Q (问题) 和 A (答案) 渲染成可视化的 HTML 文本。
4.  **最终形态**：
    *   机器看到的：`<script type="application/ld+json">` 里面的 FAQ 内容。
    *   人类看到的：文章底部的精美 FAQ 折叠问答模块。
    *   两者内容 100% 同源相同，彻底堵死 Google 的违规判定！

---
**核实验收：** 这个改动纯粹是前台 React (Next.js) 的 UI 追加渲染，不涉及复杂的数据库迁移。

**请您评估上述补救策略：**
如果您同意，请回复：**“确认可视渲染方案，并将其拉入实施计划”**。我将为您更新 `docs/implementation_plan.md`，并直接修改前台的 `page.tsx` 把 FAQ 模块画出来。
