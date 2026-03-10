import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { publicApi } from '@/lib/api';
import ArticleDetailLayout from '@/components/public/ArticleDetailLayout';
import CaseSidebar from '@/components/public/CaseSidebar';
import { buildBreadcrumbs, buildArticle, buildFaqPage, resolveImageUrl, SITE_URL } from '@/lib/jsonld';

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || '';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    try {
        const item = await publicApi.getCase(params.slug);
        return {
            title: item.metaTitle || item.title,
            description: item.metaDescription || item.summary || '',
            alternates: { canonical: `${SITE_URL}/cases/${params.slug}` },
            openGraph: {
                title: item.metaTitle || item.title,
                description: item.metaDescription || item.summary || '',
                images: item.coverImage ? [item.coverImage] : [],
            },
        };
    } catch { return { title: 'Not Found' }; }
}

export default async function CaseDetailPage({ params }: Props) {
    let item: any;
    try { item = await publicApi.getCase(params.slug); } catch { notFound(); }

    const outline = (item.outline ?? []) as { id: string; title: string; level: number }[];

    // ── JSON-LD ──────────────────────────────────────────────────────────────
    const jsonLdItems: any[] = [];
    jsonLdItems.push(buildBreadcrumbs([
        { name: '首页', url: `${SITE_URL}/` },
        { name: '案例', url: `${SITE_URL}/cases` },
        { name: item.title },
    ]));
    jsonLdItems.push(buildArticle({
        title: item.metaTitle || item.title,
        description: item.metaDescription || item.summary || '',
        url: `${SITE_URL}/cases/${params.slug}`,
        publishedAt: item.publishedAt,
        updatedAt: item.updatedAt,
        image: resolveImageUrl(item.coverImage),
    }));
    if (Array.isArray(item.faqJson) && item.faqJson.length > 0) {
        const faqLd = buildFaqPage(item.faqJson);
        if (faqLd) jsonLdItems.push(faqLd);
    }

    // ── Meta items ───────────────────────────────────────────────────────────
    const metaItems = [];
    if (item.publishedAt) {
        metaItems.push({
            icon: 'calendar' as const,
            label: new Date(item.publishedAt).toLocaleDateString('zh-CN'),
        });
    }
    if (item.hits !== undefined) {
        metaItems.push({ icon: 'eye' as const, label: `${item.hits} 次浏览` });
    }
    if (item.targetSolution) {
        metaItems.push({
            label: item.targetSolution.title,
            href: `/solutions/${item.targetSolution.slug}`,
        });
    }


    // ── 底部 ─────────────────────────────────────────────────────────────────
    const footer = (
        <div className="border-t border-slate-100">
            <div className="max-w-[1600px] mx-auto px-6 lg:px-8 py-8 flex items-center justify-between">
                <Link
                    href="/cases"
                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                    </svg>
                    查看全部案例
                </Link>
                {item.targetSolution && (
                    <Link
                        href={`/solutions/${item.targetSolution.slug}`}
                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                    >
                        {item.targetSolution.title}
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                    </Link>
                )}
            </div>
        </div>
    );

    return (
        <ArticleDetailLayout
            jsonLdItems={jsonLdItems}
            breadcrumbs={[
                { label: '首页', href: '/' },
                { label: '案例', href: '/cases' },
                { label: item.title },
            ]}
            metaItems={metaItems}
            title={item.title}
            outline={outline}
            contentHtml={item.contentHtml}
            faqs={item.faqJson}
            sidebar={
                <CaseSidebar
                    sidebarCases={item.sidebarCases ?? []}
                    sidebarSolutions={item.sidebarSolutions ?? []}
                    sidebarProducts={item.sidebarProducts ?? []}
                    currentCaseSlug={params.slug}
                    apiBaseUrl={API_BASE}
                />
            }
            footer={footer}
        />
    );
}
