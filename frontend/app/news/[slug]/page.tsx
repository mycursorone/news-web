import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { publicApi } from '@/lib/api';
import ArticleDetailLayout from '@/components/public/ArticleDetailLayout';
import NewsSidebar from '@/components/public/NewsSidebar';
import { buildBreadcrumbs, buildNewsArticle, buildFaqPage, resolveImageUrl, SITE_URL } from '@/lib/jsonld';

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || '';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    try {
        const item = await publicApi.getNewsItem(params.slug);
        return {
            title: item.metaTitle || item.title,
            description: item.metaDescription || item.summary || '',
            alternates: { canonical: `${SITE_URL}/news/${params.slug}` },
            openGraph: {
                title: item.metaTitle || item.title,
                description: item.metaDescription || item.summary || '',
                images: item.coverImage ? [item.coverImage] : [],
            },
        };
    } catch { return { title: 'Not Found' }; }
}

export default async function NewsDetailPage({ params }: Props) {
    let item: any;
    try { item = await publicApi.getNewsItem(params.slug); } catch { notFound(); }

    const outline = (item.outline ?? []) as { id: string; title: string; level: number }[];

    // Sidebar data
    const [channels, popular] = await Promise.all([
        publicApi.getNewsChannels().catch(() => []),
        publicApi.getNews({ limit: 5, sort: 'hits' }).catch(() => ({
            items: [] as any[], total: 0, totalPages: 0, page: 1, limit: 5,
        })),
    ]);

    // ── JSON-LD ──────────────────────────────────────────────────────────────
    const jsonLdItems: any[] = [];
    jsonLdItems.push(buildBreadcrumbs([
        { name: '首页', url: `${SITE_URL}/` },
        { name: '新闻中心', url: `${SITE_URL}/news` },
        { name: item.title },
    ]));
    jsonLdItems.push(buildNewsArticle({
        title: item.metaTitle || item.title,
        description: item.metaDescription || item.summary || '',
        url: `${SITE_URL}/news/${params.slug}`,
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
        metaItems.push({ icon: 'calendar' as const, label: new Date(item.publishedAt).toLocaleDateString('zh-CN') });
    }
    if (item.hits !== undefined) {
        metaItems.push({ icon: 'eye' as const, label: `${item.hits} 次阅读` });
    }


    // ── 底部 ─────────────────────────────────────────────────────────────────
    const footer = (
        <div className="border-t border-slate-100">
            <div className="max-w-[1600px] mx-auto px-6 lg:px-8 py-8 flex items-center justify-between">
                <Link
                    href="/news"
                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                    </svg>
                    返回新闻中心
                </Link>
                {item.relatedSolution && (
                    <Link
                        href={`/solutions/${item.relatedSolution.slug}`}
                        className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
                    >
                        {item.relatedSolution.title}
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                        </svg>
                    </Link>
                )}
            </div>
        </div>
    );

    // ── 获取频道信息 ──────────────────────────────────────────────────────────
    const newsChannelSlug = item.newsChannel?.slug;

    return (
        <ArticleDetailLayout
            jsonLdItems={jsonLdItems}
            breadcrumbs={[
                { label: '首页', href: '/' },
                { label: '新闻中心', href: '/news' },
                ...(item.newsChannel ? [{ label: item.newsChannel.name, href: `/news/category/${item.newsChannel.slug}` }] : []),
                { label: item.title },
            ]}
            metaItems={metaItems}
            channelBadge={item.newsChannel ? {
                label: item.newsChannel.name,
                href: `/news/category/${item.newsChannel.slug}`,
            } : undefined}
            title={item.title}
            outline={outline}
            contentHtml={item.contentHtml}
            faqs={item.faqJson}
            sidebar={
                <NewsSidebar
                    channels={channels}
                    popularPosts={popular.items.map((p: any) => ({
                        id: p.id, title: p.title, slug: p.slug,
                        coverImage: p.coverImage, publishedAt: p.publishedAt,
                    }))}
                    activeChannelSlug={newsChannelSlug}
                    apiBaseUrl={API_BASE}
                />
            }
            footer={footer}
        />
    );
}
