"use strict";
/**
 * sections 工具函数
 * - sectionsToHtml: sections JSON → 完整 HTML（含 heading ID、内链 <a> 标签）
 * - sectionsToOutline: sections JSON → outline 数组（供 ScrollSpy）
 * - htmlToSections: DOCX 上传后的 HTML → 按 H2 拆分到 sections
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.sectionsToHtml = sectionsToHtml;
exports.sectionsToOutline = sectionsToOutline;
exports.htmlToSections = htmlToSections;
exports.processSections = processSections;
/** 将标题转为 URL-safe 的 anchor ID */
function slugify(text) {
    return text
        .toLowerCase()
        .replace(/[\u4e00-\u9fa5]/g, m => encodeURIComponent(m).replace(/%/g, '').toLowerCase())
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}
/**
 * sections JSON → 完整 HTML
 * 每个 section 生成一个 <h2 id="..."> + 内容 HTML
 * 内链生成 <a href="/solutions/..." class="internal-link">锚文本</a>
 */
function sectionsToHtml(sections) {
    if (!sections || sections.length === 0)
        return '';
    return sections.map(section => {
        const id = slugify(section.title);
        const tag = section.level === 3 ? 'h3' : 'h2';
        let html = `<${tag} id="${id}">${escapeHtml(section.title)}</${tag}>\n`;
        html += section.content || '';
        // 内链渲染
        if (section.links && section.links.length > 0) {
            html += '\n<div class="internal-links">';
            for (const link of section.links) {
                const prefix = link.targetType === 'solution' ? '/solutions'
                    : link.targetType === 'case' ? '/cases'
                        : '/news';
                html += `<a href="${prefix}/${link.targetId}" class="internal-link">${escapeHtml(link.anchorText)}</a>`;
            }
            html += '</div>';
        }
        // 子段落
        if (section.children && section.children.length > 0) {
            html += '\n' + sectionsToHtml(section.children);
        }
        return html;
    }).join('\n');
}
/**
 * sections JSON → outline 数组（供 ScrollSpy 导航）
 */
function sectionsToOutline(sections) {
    if (!sections || sections.length === 0)
        return [];
    const outline = [];
    for (const section of sections) {
        outline.push({
            id: slugify(section.title),
            title: section.title,
            level: section.level,
        });
        if (section.children) {
            for (const child of section.children) {
                outline.push({
                    id: slugify(child.title),
                    title: child.title,
                    level: child.level,
                });
            }
        }
    }
    return outline;
}
/**
 * DOCX 上传后的 HTML → 按 H2 拆分到 sections
 * 将 mammoth 输出的 HTML 按 <h2> 标签拆分为结构化段落
 */
function htmlToSections(html, _contentType) {
    if (!html || !html.trim())
        return [];
    // 按 <h2...> 拆分
    const parts = html.split(/(?=<h2[\s>])/i);
    const sections = [];
    for (const part of parts) {
        const trimmed = part.trim();
        if (!trimmed)
            continue;
        // 提取 H2 标题
        const h2Match = trimmed.match(/^<h2[^>]*>(.*?)<\/h2>/i);
        if (h2Match) {
            const title = h2Match[1].replace(/<[^>]+>/g, '').trim(); // 去除内部 HTML 标签
            const content = trimmed.slice(h2Match[0].length).trim();
            sections.push({
                key: `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                title: title || '未命名段落',
                level: 2,
                content,
            });
        }
        else {
            // 没有 H2 的前导内容，作为"概述"段落
            if (sections.length === 0) {
                sections.push({
                    key: `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                    title: '概述',
                    level: 2,
                    content: trimmed,
                });
            }
            else {
                // 追加到上一个段落
                sections[sections.length - 1].content += '\n' + trimmed;
            }
        }
    }
    return sections;
}
/**
 * 处理请求体中的 sections：生成 contentHtml 和 outline
 * 返回要写入数据库的字段对象
 */
function processSections(sections) {
    if (!sections || !Array.isArray(sections) || sections.length === 0) {
        return {};
    }
    return {
        sections: JSON.parse(JSON.stringify(sections)),
        contentHtml: sectionsToHtml(sections),
        outline: JSON.parse(JSON.stringify(sectionsToOutline(sections))),
    };
}
/** HTML 转义 */
function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
//# sourceMappingURL=sections.js.map