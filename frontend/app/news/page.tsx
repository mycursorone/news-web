import { Metadata } from 'next';
import { publicApi } from '@/lib/api';
import NewsListLayout from '@/components/public/NewsListLayout';

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || '';

export const metadata: Metadata = {
    title: '新闻中心与行业动态',
    description: '获取最新的NAS存储、数据备份与企业存储行业新闻、产品动态与技术趋势。',
};

export default async function NewsPage({
    searchParams,
}: {
    searchParams: { page?: string; q?: string };
}) {
    const page = parseInt(searchParams.page || '1');

    const [data, channels, popular] = await Promise.all([
        publicApi.getNews({ page, q: searchParams.q, limit: 18 }).catch(() => ({
            items: [] as any[], total: 0, totalPages: 0, page: 1, limit: 18,
        })),
        publicApi.getNewsChannels().catch(() => []),
        publicApi.getNews({ limit: 5, sort: 'hits' }).catch(() => ({
            items: [] as any[], total: 0, totalPages: 0, page: 1, limit: 5,
        })),
    ]);

    return (
        <NewsListLayout
            data={data}
            channels={channels}
            popular={popular}
            searchParams={searchParams}
            apiBaseUrl={API_BASE}
        />
    );
}
