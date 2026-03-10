"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../../middleware/authMiddleware");
const prisma_1 = require("../../utils/prisma");
const cheerio = __importStar(require("cheerio"));
const http = __importStar(require("http"));
const https = __importStar(require("https"));
const sections_1 = require("../../utils/sections");
const router = (0, express_1.Router)();
router.use(authMiddleware_1.authMiddleware);
// ─── Helper: HTTP GET via Node.js built-in modules ────────────────────────────
function httpGet(url) {
    return new Promise((resolve, reject) => {
        const client = url.startsWith('https') ? https : http;
        const req = client.get(url, { headers: { 'User-Agent': 'NAS-SEO-Checker/1.0' } }, (res) => {
            let body = '';
            res.on('data', (chunk) => { body += chunk.toString(); });
            res.on('end', () => resolve({ statusCode: res.statusCode || 0, body }));
        });
        req.on('error', reject);
        req.setTimeout(15000, () => { req.destroy(); reject(new Error('Request timeout')); });
    });
}
// ─── Helper: get site base URL from DB or fallback ────────────────────────────
async function getSiteBaseUrl() {
    const setting = await prisma_1.prisma.systemSetting.findUnique({ where: { key: 'site_base_url' } });
    if (setting?.value)
        return setting.value.replace(/\/+$/, '');
    return (process.env.FRONTEND_URL || 'http://192.168.3.6').replace(/\/+$/, '');
}
function runSeoChecks(html, url) {
    const $ = cheerio.load(html);
    const checks = [];
    // 1. Title
    const title = $('title').first().text().trim();
    const titleLen = title.length;
    checks.push({
        id: 'title',
        name: 'Title 标签',
        maxScore: 10,
        score: !title ? 0 : (titleLen >= 10 && titleLen <= 70 ? 10 : 5),
        status: !title ? 'fail' : (titleLen >= 10 && titleLen <= 70 ? 'pass' : 'warn'),
        message: !title ? '缺少 <title> 标签' :
            (titleLen < 10 ? `Title 过短（${titleLen} 字符，建议 10-70）` :
                titleLen > 70 ? `Title 过长（${titleLen} 字符，建议 10-70）` :
                    `Title 长度合理（${titleLen} 字符）`),
        detail: title || undefined,
        suggestion: (!title || titleLen < 10 || titleLen > 70) ? '在 CMS 编辑器中修改 metaTitle 字段，建议 10-70 字符，包含页面核心关键词' : undefined,
    });
    // 2. Meta Description
    const metaDesc = $('meta[name="description"]').attr('content')?.trim() || '';
    const descLen = metaDesc.length;
    checks.push({
        id: 'meta_description',
        name: 'Meta Description',
        maxScore: 10,
        score: !metaDesc ? 0 : (descLen >= 50 ? 10 : 5),
        status: !metaDesc ? 'fail' : (descLen >= 50 ? 'pass' : 'warn'),
        message: !metaDesc ? '缺少 meta description' :
            (descLen < 50 ? `描述过短（${descLen} 字符，建议 ≥50）` : `描述长度合理（${descLen} 字符）`),
        detail: metaDesc || undefined,
        suggestion: (!metaDesc || descLen < 50) ? '在 CMS 编辑器中修改 metaDescription 字段，建议 50-160 字符，用一句话概述页面核心内容' : undefined,
    });
    // 3. H1 unique
    const h1s = $('h1');
    const h1Count = h1s.length;
    checks.push({
        id: 'h1_unique',
        name: 'H1 标签唯一',
        maxScore: 15,
        score: h1Count === 1 ? 15 : (h1Count === 0 ? 0 : 5),
        status: h1Count === 1 ? 'pass' : 'fail',
        message: h1Count === 0 ? '页面缺少 H1 标签' :
            h1Count === 1 ? 'H1 标签唯一 ✓' :
                `发现 ${h1Count} 个 H1 标签（应只有 1 个）`,
        detail: h1s.map((_, el) => $(el).text().trim().slice(0, 80)).get().join(' | ') || undefined,
        suggestion: h1Count !== 1 ? '检查页面模板，确保只有文章标题使用 H1 标签。导航栏、Logo、侧边栏标题应使用 H2 或更低级别' : undefined,
    });
    // 4. Image alt
    const imgs = $('img');
    const imgTotal = imgs.length;
    const imgNoAlt = [];
    const imgBadAlt = [];
    imgs.each((_, el) => {
        const alt = $(el).attr('alt');
        const src = $(el).attr('src') || '';
        if (!alt || alt.trim() === '') {
            imgNoAlt.push(src.slice(-40));
        }
        else if (alt.includes('\\') || alt.includes('AppData') || alt.includes('C:')) {
            imgBadAlt.push(alt.slice(0, 60));
        }
    });
    const imgIssues = imgNoAlt.length + imgBadAlt.length;
    checks.push({
        id: 'img_alt',
        name: '图片 Alt 属性',
        maxScore: 10,
        score: imgTotal === 0 ? 10 : Math.max(0, Math.round(10 * (1 - imgIssues / imgTotal))),
        status: imgIssues === 0 ? 'pass' : (imgIssues <= 2 ? 'warn' : 'fail'),
        message: imgTotal === 0 ? '页面无图片' :
            imgIssues === 0 ? `${imgTotal} 张图片全部有有效 alt` :
                `${imgNoAlt.length} 张缺少 alt，${imgBadAlt.length} 张 alt 为文件路径`,
        detail: imgNoAlt.length > 0 ? `缺少 alt: ${imgNoAlt.slice(0, 3).join(', ')}` : undefined,
        suggestion: imgIssues > 0 ? '在 CMS 图片管理中为每张图片添加描述性 alt 文本，避免使用 Windows 文件路径作为 alt 值' : undefined,
    });
    // 5. Canonical
    const canonical = $('link[rel="canonical"]').attr('href') || '';
    checks.push({
        id: 'canonical',
        name: 'Canonical URL',
        maxScore: 5,
        score: canonical ? 5 : 0,
        status: canonical ? 'pass' : 'warn',
        message: canonical ? `Canonical: ${canonical}` : '缺少 <link rel="canonical">',
        suggestion: !canonical ? '在页面 <head> 中添加 <link rel="canonical" href="当前页面完整URL">，防止搜索引擎将不同URL视为重复内容' : undefined,
    });
    // 6. JSON-LD
    const jsonLdScripts = $('script[type="application/ld+json"]');
    let jsonLdOutput = '';
    let parsedJson = null;
    if (jsonLdScripts.length > 0) {
        try {
            const rawJson = jsonLdScripts.first().html() || '';
            parsedJson = JSON.parse(rawJson);
            jsonLdOutput = JSON.stringify(parsedJson, null, 2);
        }
        catch (e) {
            jsonLdOutput = '无法解析为有效的 JSON，内容可能已损坏或含有语法错误。';
        }
    }
    let jsonStatus = jsonLdScripts.length > 0 ? 'pass' : 'warn';
    let jsonScore = jsonLdScripts.length > 0 ? 5 : 0;
    let jsonMessage = jsonLdScripts.length > 0 ? `发现并成功提纯了结构化数据` : '无结构化数据';
    let jsonFixAction = undefined;
    let jsonSuggestion = jsonLdScripts.length === 0 ? '添加类型的 JSON-LD 结构化数据，帮助搜索引擎理解页面内容，提升富摘要展示机会' : undefined;
    // Advanced Schema Check for Solutions
    const isSolutionPage = url.includes('/solutions/') && !url.includes('/solutions/channel/');
    if (isSolutionPage && parsedJson) {
        const items = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
        const hasService = items.some((item) => item['@type'] === 'Service');
        const hasFAQ = items.some((item) => item['@type'] === 'FAQPage');
        const hasAudience = items.some((item) => item['@type'] === 'Service' && item.audience);
        if (!hasFAQ || !hasAudience) {
            const missingFields = [];
            if (!hasAudience)
                missingFields.push('🎯目标受众');
            if (!hasFAQ)
                missingFields.push('💬FAQ问答');
            jsonStatus = 'warn';
            jsonScore = 2;
            jsonMessage = `缺少高阶实体 (未填写: ${missingFields.join(' 以及 ')}) - 已检测到 ${hasService ? 'Service' : '基础'} 模型`;
            jsonFixAction = 'solution_advanced_schema';
            jsonSuggestion = '强烈建议补充缺失的高阶参数，以获取 Google 富文本霸屏特权。\n👇 【如何操作】点击右侧的“结构化数据管理”按钮：\n1. 🎯 目标受众：填写您的核心客户画像 (如：高教机房网络管理员)。\n2. 💬 FAQ 问答：补充 1-2 个客户长尾痛点 (如 问：支持断网私有化部署吗？ 答：系统核心功能支持 100% 离线使用...)。';
        }
        else {
            jsonMessage = '✅ 高阶 Service 与 FAQ 结构化数据完整';
            jsonScore = 10; // Bonus points conceptually, but max is set to 5/10 depending on the check
        }
    }
    checks.push({
        id: 'json_ld',
        name: 'JSON-LD 结构化数据',
        maxScore: isSolutionPage ? 10 : 5,
        score: jsonScore,
        status: jsonStatus,
        message: jsonMessage,
        detail: jsonLdOutput || undefined,
        suggestion: jsonSuggestion,
        fixAction: jsonFixAction,
    }); // using any for fixAction extension temporarily
    // 7. Heading hierarchy
    const headings = [];
    $('h1, .prose-nas h2, .prose-nas h3, .prose-nas h4, .prose-nas h5, .prose-nas h6').each((_, el) => {
        const level = parseInt(el.tagName?.replace(/^h/i, '') || '0');
        const text = $(el).text().trim();
        if (level > 0) {
            headings.push({ level, text });
        }
    });
    let skipIssues = 0;
    for (let i = 1; i < headings.length; i++) {
        if (headings[i].level - headings[i - 1].level > 1)
            skipIssues++;
    }
    // Create a visual tree representation to be passed in detail
    const outlineData = headings.map(h => {
        return `${'  '.repeat(h.level - 1)}<H${h.level}> ${h.text.substring(0, 40)}${h.text.length > 40 ? '...' : ''}`;
    }).join('\n');
    checks.push({
        id: 'heading_hierarchy',
        name: 'Heading 层级',
        maxScore: 10,
        score: skipIssues === 0 ? 10 : Math.max(0, 10 - skipIssues * 3),
        status: skipIssues === 0 ? 'pass' : 'warn',
        message: skipIssues === 0 ? `标题层级正确（共 ${headings.length} 个标题）` :
            `发现 ${skipIssues} 处标题跳级`,
        detail: JSON.stringify({ outline: outlineData }),
        suggestion: skipIssues > 0 ? '检查文章内容中的标题级别，确保从 H2 开始递增，不跳级（如 H2→H4 应改为 H2→H3→H4）' : undefined,
    });
    // 8. Robots meta
    const robotsMeta = $('meta[name="robots"]').attr('content') || '';
    const hasNoindex = robotsMeta.includes('noindex');
    checks.push({
        id: 'robots',
        name: 'Robots 设置',
        maxScore: 5,
        score: hasNoindex ? 0 : 5,
        status: hasNoindex ? 'fail' : 'pass',
        message: hasNoindex ? '页面设置了 noindex，不会被搜索引擎收录' : '页面允许搜索引擎收录',
        suggestion: hasNoindex ? '如果页面需要被搜索引擎收录，请移除 <meta name="robots" content="noindex"> 标签' : undefined,
    });
    // 9. Sitemap (placeholder, updated later)
    checks.push({
        id: 'sitemap',
        name: 'Sitemap 检查测试',
        maxScore: 5,
        score: 5,
        status: 'pass',
        message: '检查中...[测试文案生效验证]',
    });
    // 10. Content length
    const bodyText = $('article').text().trim() || $('main').text().trim() || $('body').text().trim();
    const wordCount = bodyText.replace(/\s+/g, '').length;
    checks.push({
        id: 'content_length',
        name: '内容字数',
        maxScore: 10,
        score: wordCount >= 300 ? 10 : (wordCount >= 100 ? 5 : 0),
        status: wordCount >= 300 ? 'pass' : (wordCount >= 100 ? 'warn' : 'fail'),
        message: `正文约 ${wordCount} 字${wordCount < 300 ? '（建议 ≥300 字）' : ''}`,
        suggestion: wordCount < 300 ? '建议补充正文内容至 300 字以上，搜索引擎更偏好有充足信息量的页面' : undefined,
    });
    // 11. OG tags
    const ogTitle = $('meta[property="og:title"]').attr('content') || '';
    const ogDesc = $('meta[property="og:description"]').attr('content') || '';
    const ogScore = (ogTitle ? 5 : 0) + (ogDesc ? 5 : 0);
    checks.push({
        id: 'og_tags',
        name: 'OG 标签',
        maxScore: 10,
        score: ogScore,
        status: ogScore === 10 ? 'pass' : (ogScore >= 5 ? 'warn' : 'fail'),
        message: ogScore === 10 ? 'og:title + og:description 完整' :
            `缺少 ${!ogTitle ? 'og:title ' : ''}${!ogDesc ? 'og:description' : ''}`.trim(),
        suggestion: ogScore < 10 ? '在 <head> 中添加 og:title 和 og:description meta 标签，提升在微信、Facebook 等社交平台的分享展示效果' : undefined,
    });
    // 12. Lang + Viewport
    const lang = $('html').attr('lang') || '';
    const viewport = $('meta[name="viewport"]').attr('content') || '';
    const lvScore = (lang ? 2.5 : 0) + (viewport ? 2.5 : 0);
    checks.push({
        id: 'lang_viewport',
        name: 'Lang + Viewport',
        maxScore: 5,
        score: Math.round(lvScore),
        status: lang && viewport ? 'pass' : 'warn',
        message: `lang="${lang || '缺失'}"，viewport=${viewport ? '已设置' : '缺失'}`,
        suggestion: (!lang || !viewport) ? `确保 ${!lang ? '<html lang="zh-CN"> ' : ''}${!viewport ? '<meta name="viewport" content="width=device-width, initial-scale=1">' : ''} 已正确设置` : undefined,
    });
    // 13. Cross-link to Solutions (Only for cases, news, and solution articles)
    try {
        let isChildPost = false;
        try {
            const urlObj = new URL(url);
            const p = urlObj.pathname;
            isChildPost = p.startsWith('/cases/') || p.startsWith('/news/') || (p.startsWith('/solutions/') && !p.startsWith('/solutions/channel/'));
        }
        catch (e) {
            // fallback if string parsing
            isChildPost = url.includes('/cases/') || url.includes('/news/') || (url.includes('/solutions/') && !url.includes('/solutions/channel/'));
        }
        if (isChildPost) {
            const solutionLinks = $('a[href*="/solutions"]:not([rel*="nofollow"])');
            const hasValidSolutionLink = solutionLinks.length > 0;
            let linkDetails = '';
            if (hasValidSolutionLink) {
                linkDetails = solutionLinks.map((_, el) => {
                    const href = $(el).attr('href');
                    const text = $(el).text().trim().slice(0, 40);
                    return `<a href="${href}">${text || '(图片或无文字链接)'}</a>`;
                }).get().join('\n');
            }
            checks.push({
                id: 'cross_link_to_solutions',
                name: '解决方案内链回流 (Link Juice)',
                maxScore: 10,
                score: hasValidSolutionLink ? 10 : 0,
                status: hasValidSolutionLink ? 'pass' : 'fail',
                message: hasValidSolutionLink ? '检测到向解决方案枢纽的安全引流链路 ✓' : '警告：文章孤岛，未建立回归(Solutions)的引流链',
                detail: linkDetails || '缺失指向 /solutions 的超链接锚文本',
                suggestion: !hasValidSolutionLink ? '请在文章正文内（或富文本里）自然植入指向 /solutions 或具体解决方案的业务术语链接，以聚拢全站核心业务权重。' : undefined,
            });
        }
    }
    catch (e) {
        // Skip safely
    }
    return checks;
}
// ─── GET /api/admin/seo — list checkable pages + current settings ─────────────
router.get('/', async (_req, res) => {
    try {
        const [solutions, cases, news, channels, setting] = await Promise.all([
            prisma_1.prisma.solution.findMany({
                where: { status: 'published' },
                select: { id: true, title: true, slug: true },
                orderBy: { createdAt: 'desc' },
            }),
            prisma_1.prisma.case.findMany({
                where: { status: 'published' },
                select: { id: true, title: true, slug: true },
                orderBy: { createdAt: 'desc' },
            }),
            prisma_1.prisma.news.findMany({
                where: { status: 'published' },
                select: { id: true, title: true, slug: true },
                orderBy: { createdAt: 'desc' },
            }),
            prisma_1.prisma.channel.findMany({
                select: { id: true, name: true, slug: true },
                orderBy: { sortOrder: 'asc' },
            }),
            prisma_1.prisma.systemSetting.findUnique({ where: { key: 'site_base_url' } }),
        ]);
        const pages = [
            { type: 'hub', id: 'hub_home', title: '🎯 全局系统首页 (Home)', path: '/' },
            { type: 'hub', id: 'hub_solutions', title: '🎯 解决方案大门 (Solutions Hub)', path: '/solutions' },
            { type: 'hub', id: 'hub_cases', title: '🎯 客户案例大门 (Cases Hub)', path: '/cases' },
            { type: 'hub', id: 'hub_news', title: '🎯 新闻资讯大门 (News Hub)', path: '/news' },
            ...channels.map(ch => ({ type: 'hub', id: `hub_channel_${ch.id}`, title: `🎯 分类目录 - ${ch.name}`, path: `/solutions/channel/${ch.slug}` })),
            ...solutions.map(s => ({ type: 'solution', id: s.id, title: s.title, path: `/solutions/${s.slug}` })),
            ...cases.map(c => ({ type: 'case', id: c.id, title: c.title, path: `/cases/${c.slug}` })),
            ...news.map(n => ({ type: 'news', id: n.id, title: n.title, path: `/news/${n.slug}` })),
        ];
        res.json({
            pages,
            siteBaseUrl: setting?.value || process.env.FRONTEND_URL?.replace(/:\d+$/, '') || 'http://192.168.3.6',
        });
    }
    catch (err) {
        console.error('[SEO] List error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});
// ─── POST /api/admin/seo/check — run SEO check on a page ─────────────────────
router.post('/check', async (req, res) => {
    try {
        const { path } = req.body;
        if (!path || typeof path !== 'string') {
            return res.status(400).json({ error: 'Missing path parameter' });
        }
        const baseUrl = await getSiteBaseUrl();
        const fullUrl = `${baseUrl}${path.startsWith('/') ? path : '/' + path}`;
        // Fetch the page via Node.js http/https
        const pageRes = await httpGet(fullUrl);
        if (pageRes.statusCode < 200 || pageRes.statusCode >= 400) {
            return res.status(400).json({
                error: `无法访问页面：HTTP ${pageRes.statusCode}`,
                url: fullUrl,
            });
        }
        const html = pageRes.body;
        const checks = runSeoChecks(html, fullUrl);
        // Also check sitemap accessibility
        try {
            const sitemapRes = await httpGet(`${baseUrl}/sitemap.xml`);
            const sitemapCheck = checks.find(c => c.id === 'sitemap');
            if (sitemapCheck) {
                if (sitemapRes.statusCode === 200) {
                    sitemapCheck.score = 5;
                    sitemapCheck.status = 'pass';
                    sitemapCheck.message = 'Sitemap 可访问 ✓';
                }
                else {
                    sitemapCheck.score = 0;
                    sitemapCheck.status = 'fail';
                    sitemapCheck.message = `Sitemap 不可访问（HTTP ${sitemapRes.statusCode}）`;
                }
            }
        }
        catch { /* ignore */ }
        const finalScore = checks.reduce((sum, c) => sum + c.score, 0);
        const maxScore = checks.reduce((sum, c) => sum + c.maxScore, 0);
        res.json({
            url: fullUrl,
            score: finalScore,
            maxScore,
            checks,
            checkedAt: new Date().toISOString(),
        });
    }
    catch (err) {
        console.error('[SEO] Check error:', err);
        res.status(500).json({ error: 'SEO 检查失败' });
    }
});
// ─── PUT /api/admin/seo/settings — update site base URL ───────────────────────
router.put('/settings', async (req, res) => {
    try {
        const { siteBaseUrl } = req.body;
        if (!siteBaseUrl || typeof siteBaseUrl !== 'string') {
            return res.status(400).json({ error: 'Missing siteBaseUrl' });
        }
        const cleaned = siteBaseUrl.replace(/\/+$/, '');
        const setting = await prisma_1.prisma.systemSetting.upsert({
            where: { key: 'site_base_url' },
            update: { value: cleaned },
            create: { key: 'site_base_url', value: cleaned },
        });
        res.json({ success: true, siteBaseUrl: setting.value });
    }
    catch (err) {
        console.error('[SEO] Settings error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});
// ─── POST /api/admin/seo/fix — quick fix SEO issues ─────────────────────
router.post('/fix', async (req, res) => {
    try {
        const { path, fixType, payload } = req.body;
        if (!path || !fixType)
            return res.status(400).json({ error: 'Missing parameters' });
        let type;
        let slug;
        if (path.startsWith('/solutions/')) {
            type = 'solution';
            slug = path.split('/')[2];
        }
        else if (path.startsWith('/cases/')) {
            type = 'case';
            slug = path.split('/')[2];
        }
        else if (path.startsWith('/news/')) {
            type = 'news';
            slug = path.split('/')[2];
        }
        else
            return res.status(400).json({ error: 'Unsupported URL path' });
        let record;
        if (type === 'solution')
            record = await prisma_1.prisma.solution.findUnique({ where: { slug } });
        else if (type === 'case')
            record = await prisma_1.prisma.case.findUnique({ where: { slug } });
        else if (type === 'news')
            record = await prisma_1.prisma.news.findUnique({ where: { slug } });
        if (!record)
            return res.status(404).json({ error: 'Record not found' });
        if (fixType === 'meta') {
            const dataToUpdate = {
                metaTitle: payload.metaTitle || record.metaTitle,
                metaDescription: payload.metaDescription || record.metaDescription,
            };
            if (type === 'solution')
                await prisma_1.prisma.solution.update({ where: { id: record.id }, data: dataToUpdate });
            else if (type === 'case')
                await prisma_1.prisma.case.update({ where: { id: record.id }, data: dataToUpdate });
            else if (type === 'news')
                await prisma_1.prisma.news.update({ where: { id: record.id }, data: dataToUpdate });
        }
        else if (fixType === 'solution_advanced_schema') {
            if (type === 'solution') {
                await prisma_1.prisma.solution.update({
                    where: { id: record.id },
                    data: {
                        targetAudience: payload.targetAudience !== undefined ? payload.targetAudience : record.targetAudience,
                        faqJson: payload.faqJson !== undefined ? payload.faqJson : record.faqJson
                    }
                });
            }
            else {
                return res.status(400).json({ error: 'advanced_schema 仅适用于解决方案页面' });
            }
        }
        else if (fixType === 'image-alt' || fixType === 'h1-downgrade' || fixType === 'heading-hierarchy') {
            let changedHtml = record.contentHtml || '';
            let changedSections = record.sections ? (Array.isArray(record.sections) ? [...record.sections] : record.sections) : null;
            if (fixType === 'h1-downgrade' || fixType === 'heading-hierarchy') {
                // For hierarchy issues, we must rebuild the global document to fix levels properly
                const fullHtml = record.contentHtml || '';
                const $ = cheerio.load(fullHtml, null, false);
                if (fixType === 'h1-downgrade') {
                    $('h1').each((_, el) => { el.tagName = 'h2'; });
                }
                else if (fixType === 'heading-hierarchy') {
                    const headings = $('h1, h2, h3, h4, h5, h6').toArray();
                    if (headings.length > 0) {
                        let prevLevel = parseInt(headings[0].tagName.replace('h', ''));
                        // Ensure first heading isn't an H1 if we have strict policies (optional)
                        for (let i = 1; i < headings.length; i++) {
                            const currLevel = parseInt(headings[i].tagName.replace('h', ''));
                            if (currLevel - prevLevel > 1) {
                                const newLevel = prevLevel + 1;
                                headings[i].tagName = `h${newLevel}`;
                                prevLevel = newLevel;
                            }
                            else {
                                prevLevel = currLevel;
                            }
                        }
                    }
                }
                const consolidatedHtml = $.html();
                changedHtml = consolidatedHtml;
                // CRITICAL FIX: Rebuild the sections JSON entirely from the perfectly graded HTML 
                // so the deep structure reflects the fixed hierarchy and won't relapse.
                changedSections = (0, sections_1.htmlToSections)(consolidatedHtml);
            }
            else if (fixType === 'image-alt') {
                // Image alt purely manipulates targeted elements, so we do both caches
                const modifyHtml = (htmlStr) => {
                    const $ = cheerio.load(htmlStr, null, false);
                    $('img').each((_, el) => {
                        const src = $(el).attr('src');
                        const patch = payload.imageAlts?.find((a) => a.src === src);
                        if (patch && patch.alt)
                            $(el).attr('alt', patch.alt);
                    });
                    return $.html();
                };
                if (changedHtml)
                    changedHtml = modifyHtml(changedHtml);
                if (changedSections && Array.isArray(changedSections)) {
                    for (const sec of changedSections) {
                        if (sec.content)
                            sec.content = modifyHtml(sec.content);
                        if (sec.children && Array.isArray(sec.children)) {
                            for (const child of sec.children) {
                                if (child.content)
                                    child.content = modifyHtml(child.content);
                            }
                        }
                    }
                }
            }
            const dataToUpdate = {
                contentHtml: changedHtml,
                sections: changedSections,
            };
            if (type === 'solution')
                await prisma_1.prisma.solution.update({ where: { id: record.id }, data: dataToUpdate });
            else if (type === 'case')
                await prisma_1.prisma.case.update({ where: { id: record.id }, data: dataToUpdate });
            else if (type === 'news')
                await prisma_1.prisma.news.update({ where: { id: record.id }, data: dataToUpdate });
        }
        else {
            return res.status(400).json({ error: 'Unsupported fixType' });
        }
        res.json({ success: true, message: '修复并保存成功！' });
    }
    catch (err) {
        console.error('[SEO] Fix error:', err);
        res.status(500).json({ error: 'SEO 修复失败' });
    }
});
// ─── Entity Mappings (Phase 37) ────────────────────────────────────────────────
router.get('/mappings', async (req, res) => {
    try {
        const targetUrl = req.query.targetUrl;
        if (!targetUrl)
            return res.status(400).json({ error: 'targetUrl is required' });
        const mappings = await prisma_1.prisma.seoEntityMap.findMany({
            where: { targetUrl },
            include: { asset: true }
        });
        res.json(mappings.map(m => m.asset));
    }
    catch (err) {
        console.error('[SEO] Get mappings error:', err);
        res.status(500).json({ error: '获取挂载配置失败' });
    }
});
router.post('/mappings', async (req, res) => {
    try {
        const { targetUrl, assetIds } = req.body;
        if (!targetUrl || !Array.isArray(assetIds)) {
            return res.status(400).json({ error: 'Invalid payload' });
        }
        // We completely overwrite the mappings for this targetUrl
        await prisma_1.prisma.seoEntityMap.deleteMany({
            where: { targetUrl }
        });
        if (assetIds.length > 0) {
            await prisma_1.prisma.seoEntityMap.createMany({
                data: assetIds.map(id => ({
                    assetId: id,
                    targetUrl
                }))
            });
        }
        res.json({ success: true, message: '挂载配置已更新' });
    }
    catch (err) {
        console.error('[SEO] Save mappings error:', err);
        res.status(500).json({ error: '更新挂载配置失败' });
    }
});
exports.default = router;
//# sourceMappingURL=seo.js.map