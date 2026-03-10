import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { publicApi } from '@/lib/api';
import ArticleDetailLayout from '@/components/public/ArticleDetailLayout';
import SolutionSidebar from '@/components/public/SolutionSidebar';

interface Props {
    params: { slug: string };
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/:\d+$/, '') || 'http://192.168.3.6';

function resolveImageUrl(src: string | undefined | null): string {
    if (!src) return '';
    if (src.startsWith('http')) return src;
    const base = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || '';
    return `${base}${src}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    try {
        const solution = await publicApi.getSolution(params.slug);
        return {
            title: solution.metaTitle || solution.title,
            description: solution.metaDescription || solution.summary || '',
            alternates: {
                canonical: `${SITE_URL}/solutions/${params.slug}`,
            },
            openGraph: {
                title: solution.metaTitle || solution.title,
                description: solution.metaDescription || solution.summary || '',
                images: solution.coverImage ? [solution.coverImage] : [],
            },
        };
    } catch {
        return { title: 'Not Found' };
    }
}

export default async function SolutionDetailPage({ params }: Props) {
    let solution: any;
    try {
        solution = await publicApi.getSolution(params.slug);
    } catch {
        notFound();
    }

    const outline = solution.outline as { id: string; title: string; level: number }[] || [];
    const sidebarCases = solution.sidebarCases || [];
    const sidebarProducts = ((solution as any).sidebarProducts || []) as {
        id: number; name: string; model: string; slug: string; summary: string | null; coverImage: string | null;
    }[];
    const relatedSolutions = ((solution as any).relatedSolutions || []) as {
        id: number; title: string; slug: string; summary: string; coverImage: string | null;
        channel?: { name: string; slug: string } | null;
    }[];

    // ── JSON-LD ──────────────────────────────────────────────────────────────
    const jsonLdItems: any[] = [];

    // 1. BreadcrumbList
    jsonLdItems.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: '解决方案', item: `${SITE_URL}/solutions` },
            solution.channel ? { '@type': 'ListItem', position: 3, name: solution.channel.name, item: `${SITE_URL}/solutions/channel/${solution.channel.slug}` } : null,
            { '@type': 'ListItem', position: solution.channel ? 4 : 3, name: solution.title, item: `${SITE_URL}/solutions/${params.slug}` }
        ].filter(Boolean)
    });

    // 2. Service
    jsonLdItems.push({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: solution.metaTitle || solution.title,
        description: solution.metaDescription || solution.summary || '',
        provider: { '@type': 'Organization', name: '系统提供商' },
        url: `${SITE_URL}/solutions/${params.slug}`,
        image: solution.coverImage ? [resolveImageUrl(solution.coverImage)] : [],
        audience: solution.targetAudience ? {
            '@type': 'Audience',
            audienceType: solution.targetAudience
        } : undefined,
    });

    // 3. FAQPage
    if (solution.faqJson && Array.isArray(solution.faqJson) && solution.faqJson.length > 0) {
        jsonLdItems.push({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: solution.faqJson.map((faq: any) => ({
                '@type': 'Question',
                name: faq.q,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.a
                }
            }))
        });
    }

    // ── Meta items ───────────────────────────────────────────────────────────
    const metaItems = [];
    if (solution.publishedAt) {
        metaItems.push({
            icon: 'calendar' as const,
            label: new Date(solution.publishedAt).toLocaleDateString('zh-CN'),
        });
    }
    metaItems.push({
        icon: 'eye' as const,
        label: `${solution.hits} 次浏览`,
    });

    const hasSidebar = relatedSolutions.length > 0 || sidebarCases.length > 0 || sidebarProducts.length > 0;

    // ── 底部 ─────────────────────────────────────────────────────────────────
    const footer = (
        <div className="border-t border-slate-100">
            <div className="max-w-[1600px] mx-auto px-6 lg:px-8 py-8 text-center">
                <Link
                    href="/solutions"
                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                    </svg>
                    查看全部解决方案
                </Link>
            </div>
        </div>
    );

    return (
        <ArticleDetailLayout
            jsonLdItems={jsonLdItems}
            breadcrumbs={[
                { label: '首页', href: '/' },
                { label: '解决方案', href: '/solutions' },
                ...(solution.channel ? [{ label: solution.channel.name, href: `/solutions/channel/${solution.channel.slug}` }] : []),
                { label: solution.title },
            ]}
            metaItems={metaItems}
            channelBadge={solution.channel ? {
                label: solution.channel.name,
                href: `/solutions/channel/${solution.channel.slug}`,
            } : undefined}
            title={solution.title}
            outline={outline}
            contentHtml={solution.contentHtml}
            faqs={solution.faqJson}
            sidebar={hasSidebar ? (
                <SolutionSidebar
                    relatedSolutions={relatedSolutions as any}
                    cases={sidebarCases}
                    products={sidebarProducts as any}
                    apiBaseUrl={process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}
                />
            ) : undefined}
            footer={footer}
        />
    );
}
