/**
 * 共享 JSON-LD 结构化数据生成工具（Phase 64）
 * 所有内容类型（解决方案、案例、新闻）的详情页均调用此处统一生成
 */

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/:\d+$/, '') || 'http://192.168.3.6';
const ORG_NAME = process.env.NEXT_PUBLIC_ORG_NAME || '企业';

export interface BreadcrumbItem {
    name: string;
    url?: string;
}

/** 生成 BreadcrumbList */
export function buildBreadcrumbs(items: BreadcrumbItem[]) {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: item.name,
            ...(item.url ? { item: item.url } : {}),
        })),
    };
}

/** 生成 Service（解决方案专用：B2B 服务类） */
export function buildService(data: {
    title: string;
    description: string;
    url: string;
    image?: string | null;
    targetAudience?: string | null;
}) {
    return {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: data.title,
        description: data.description,
        provider: { '@type': 'Organization', name: ORG_NAME },
        url: data.url,
        ...(data.image ? { image: [data.image] } : {}),
        ...(data.targetAudience ? {
            audience: { '@type': 'Audience', audienceType: data.targetAudience }
        } : {}),
    };
}

/** 生成 Article（案例专用，标注 articleSection: CaseStudy） */
export function buildArticle(data: {
    title: string;
    description: string;
    url: string;
    publishedAt?: string | Date | null;
    updatedAt?: string | Date | null;
    image?: string | null;
}) {
    return {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: data.title,
        description: data.description,
        articleSection: 'CaseStudy',
        url: data.url,
        ...(data.image ? { image: [data.image] } : {}),
        ...(data.publishedAt ? { datePublished: new Date(data.publishedAt).toISOString() } : {}),
        ...(data.updatedAt ? { dateModified: new Date(data.updatedAt).toISOString() } : {}),
        author: { '@type': 'Organization', name: ORG_NAME },
        publisher: { '@type': 'Organization', name: ORG_NAME },
    };
}

/** 生成 NewsArticle（新闻专用，比 Article 更精确，Google 新闻优先收录） */
export function buildNewsArticle(data: {
    title: string;
    description: string;
    url: string;
    publishedAt?: string | Date | null;
    updatedAt?: string | Date | null;
    image?: string | null;
}) {
    return {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: data.title,
        description: data.description,
        url: data.url,
        ...(data.image ? { image: [data.image] } : {}),
        ...(data.publishedAt ? { datePublished: new Date(data.publishedAt).toISOString() } : {}),
        ...(data.updatedAt ? { dateModified: new Date(data.updatedAt).toISOString() } : {}),
        author: { '@type': 'Organization', name: ORG_NAME },
        publisher: {
            '@type': 'Organization',
            name: ORG_NAME,
        },
    };
}

/** 生成 FAQPage（案例/新闻/解决方案通用） */
export function buildFaqPage(faqs: { q: string; a: string }[]) {
    if (!faqs || faqs.length === 0) return null;
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(faq => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: {
                '@type': 'Answer',
                text: faq.a,
            },
        })),
    };
}

/** 解析图片 URL（相对路径转绝对路径） */
export function resolveImageUrl(src: string | null | undefined): string {
    if (!src) return '';
    if (src.startsWith('http')) return src;
    const base = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || '';
    return `${base}${src}`;
}

export { SITE_URL, ORG_NAME };
