/**
 * 结构化段落模板定义
 * 每种内容类型有默认的 H2 段落模板，管理员可自定义增删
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

export type ContentType = 'solution' | 'case' | 'news';

/** 创建一个空段落 */
export function createSection(title: string, level: 2 | 3 = 2): Section {
  return {
    key: `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title,
    level,
    content: '',
  };
}

/** 解决方案默认模板 */
const solutionTemplate: Section[] = [
  createSection('行业痛点'),
  createSection('我们的解决方案'),
  createSection('方案优势'),
  createSection('相关产品'),
  createSection('成功案例'),
];

/** 案例默认模板 */
const caseTemplate: Section[] = [
  createSection('客户背景'),
  createSection('需求分析'),
  createSection('解决方案'),
  createSection('实施效果'),
];

/** 新闻默认模板 */
const newsTemplate: Section[] = [
  createSection('事件背景'),
  createSection('正文'),
];

const templates: Record<ContentType, Section[]> = {
  solution: solutionTemplate,
  case: caseTemplate,
  news: newsTemplate,
};

/** 获取指定内容类型的默认段落模板（深拷贝） */
export function getDefaultSections(type: ContentType): Section[] {
  return templates[type].map(s => ({
    ...s,
    key: `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    children: s.children?.map(c => ({ ...c })),
  }));
}

/** 将 HTML（如 mammoth 输出）按 H2 拆分为 sections */
export function htmlToSections(html: string, _contentType?: ContentType): Section[] {
  if (!html || !html.trim()) return [];
  const parts = html.split(/(?=<h2[\s>])/i);
  const sections: Section[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const h2Match = trimmed.match(/^<h2[^>]*>(.*?)<\/h2>/i);
    if (h2Match) {
      const title = h2Match[1].replace(/<[^>]+>/g, '').trim();
      const content = trimmed.slice(h2Match[0].length).trim();
      sections.push(createSection(title || '未命名段落', 2));
      sections[sections.length - 1].content = content;
    } else if (sections.length === 0) {
      const s = createSection('概述', 2);
      s.content = trimmed;
      sections.push(s);
    } else {
      sections[sections.length - 1].content += '\n' + trimmed;
    }
  }
  return sections;
}
