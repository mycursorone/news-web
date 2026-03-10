import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { publicApi } from '@/lib/api';
import NewsListLayout from '@/components/public/NewsListLayout';

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || '';

interface Props { params: { slug: string }; searchParams: { page?: string; q?: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const channels = await publicApi.getNewsChannels().catch(() => []);
    let channelName: string | undefined;
    for (const ch of channels) {
        if (ch.slug === params.slug) { channelName = ch.name; break; }
        const child = ch.children?.find((c: any) => c.slug === params.slug);
        if (child) { channelName = child.name; break; }
    }
    if (!channelName) return { title: 'Not Found' };
    return {
        title: `${channelName} - 新闻中心`,
        description: `阅读关于${channelName}的最新文章。`,
    };
}

export default async function NewsCategoryPage({ params, searchParams }: Props) {
    const page = parseInt(searchParams.page || '1');

    const [channels, data, popular] = await Promise.all([
        publicApi.getNewsChannels().catch(() => []),
        publicApi.getNews({ channel: params.slug, page, q: searchParams.q, limit: 18 }).catch(() => ({
            items: [] as any[], total: 0, totalPages: 0, page: 1, limit: 18,
        })),
        publicApi.getNews({ limit: 5, sort: 'hits' }).catch(() => ({
            items: [] as any[], total: 0, totalPages: 0, page: 1, limit: 5,
        })),
    ]);

    let channelName: string | undefined;
    for (const ch of channels) {
        if (ch.slug === params.slug) { channelName = ch.name; break; }
        const child = ch.children?.find((c: any) => c.slug === params.slug);
        if (child) { channelName = child.name; break; }
    }
    if (!channelName) notFound();

    return (
        <NewsListLayout
            data={data}
            channels={channels}
            popular={popular}
            searchParams={searchParams}
            activeChannelSlug={params.slug}
            channelName={channelName}
            apiBaseUrl={API_BASE}
        />
    );
}
