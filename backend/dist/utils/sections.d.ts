/**
 * sections 工具函数
 * - sectionsToHtml: sections JSON → 完整 HTML（含 heading ID、内链 <a> 标签）
 * - sectionsToOutline: sections JSON → outline 数组（供 ScrollSpy）
 * - htmlToSections: DOCX 上传后的 HTML → 按 H2 拆分到 sections
 */
export interface InternalLink {
    targetType: 'solution' | 'case' | 'news';
    targetId: number;
    anchorText: string;
}
export interface Section {
    key: string;
    title: string;
    level: 2 | 3;
    content: string;
    children?: Section[];
    links?: InternalLink[];
}
export interface OutlineItem {
    id: string;
    title: string;
    level: number;
}
/**
 * sections JSON → 完整 HTML
 * 每个 section 生成一个 <h2 id="..."> + 内容 HTML
 * 内链生成 <a href="/solutions/..." class="internal-link">锚文本</a>
 */
export declare function sectionsToHtml(sections: Section[]): string;
/**
 * sections JSON → outline 数组（供 ScrollSpy 导航）
 */
export declare function sectionsToOutline(sections: Section[]): OutlineItem[];
/**
 * DOCX 上传后的 HTML → 按 H2 拆分到 sections
 * 将 mammoth 输出的 HTML 按 <h2> 标签拆分为结构化段落
 */
export declare function htmlToSections(html: string, _contentType?: string): Section[];
/**
 * 处理请求体中的 sections：生成 contentHtml 和 outline
 * 返回要写入数据库的字段对象
 */
export declare function processSections(sections: Section[] | undefined | null): {
    sections?: any;
    contentHtml?: string;
    outline?: any;
};
//# sourceMappingURL=sections.d.ts.map