import Link from 'next/link';
import NewsSidebar from '@/components/public/NewsSidebar';

interface Props {
    data: any;
    channels: any[];
    popular: any;
    searchParams: { page?: string; q?: string };
    activeChannelSlug?: string;
    channelName?: string;
    apiBaseUrl: string;
}

function resolveImageUrl(src: string | null | undefined, apiBaseUrl: string): string {
    if (!src) return '';
    return src.startsWith('http') ? src : `${apiBaseUrl}${src}`;
}

export default function NewsListLayout({
    data,
    channels,
    popular,
    searchParams,
    activeChannelSlug,
    channelName,
    apiBaseUrl
}: Props) {
    const page = parseInt(searchParams.page || '1');
    const queryStr = searchParams.q ? `&q=${encodeURIComponent(searchParams.q)}` : '';
    // Next.js Link needs query param format for pagination
    const basePaginationUrl = activeChannelSlug
        ? `/news/category/${activeChannelSlug}?`
        : `/news?`;

    return (
        <>
            {/* ── Sticky Header ─────────────────────────── */}
            <section className="sticky top-[var(--nav-height)] z-40 transition-all duration-300">
                <div className="bg-slate-50/95 backdrop-blur-xl shadow-sm">
                    <div className="max-w-[1600px] mx-auto px-6 lg:px-8 pt-2.5 pb-2.5 border-b border-slate-200/80">
                        {/* Row 1: 面包屑 + 搜索 */}
                        <div className="flex items-center justify-between mb-1 relative">
                            <div className="breadcrumb">
                                <Link href="/">首页</Link>
                                <span className="separator">/</span>
                                <Link href="/news" className={!channelName ? "text-slate-800 font-medium" : "text-slate-600 font-medium"}>新闻中心</Link>
                                {channelName && (
                                    <>
                                        <span className="separator">/</span>
                                        <span className="text-slate-800 font-medium whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px] md:max-w-none">{channelName}</span>
                                    </>
                                )}
                            </div>
                            <form className="absolute right-0 top-1/2 -translate-y-1/2 w-64 hidden md:block" action={activeChannelSlug ? `/news/category/${activeChannelSlug}` : "/news"} method="GET">
                                <input
                                    type="text"
                                    name="q"
                                    placeholder="搜索文章..."
                                    defaultValue={searchParams.q || ''}
                                    className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                />
                                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                                </svg>
                            </form>
                        </div>

                        {/* Row 2: H1 标题同行 */}
                        <div className="flex items-center justify-center gap-3">
                            <h1 className="text-2xl lg:text-3xl font-black text-slate-900 leading-tight tracking-tight text-center">
                                新闻中心与行业洞察
                                {channelName && (
                                    <span className="text-xl text-blue-600 font-medium ml-2">- {channelName}</span>
                                )}
                            </h1>
                        </div>
                    </div>
                </div>
                {/* 分隔留白区 */}
                <div className="h-6 bg-[var(--bg-primary)]" />
            </section>

            <main className="max-w-[1600px] mx-auto px-6 lg:px-8 pb-10">
                <div className="flex flex-col lg:flex-row gap-8 relative">
                    {/* 左侧：卡片网格 */}
                    <div className="flex-1 min-w-0">
                        {data.items.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                <p className="text-slate-500 text-lg">暂无新闻</p>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
                                    {data.items.map((item: any) => (
                                        <article key={item.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col">
                                            <Link href={`/news/${item.slug}`} className="block relative aspect-[16/9] w-full overflow-hidden">
                                                {item.coverImage ? (
                                                    <img
                                                        src={resolveImageUrl(item.coverImage, apiBaseUrl)}
                                                        alt={item.title}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
                                                        <svg className="w-10 h-10 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.5}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6V7.5z" />
                                                        </svg>
                                                    </div>
                                                )}
                                                {item.newsChannel && (
                                                    <div className="absolute top-4 left-4 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                                                        {item.newsChannel.name}
                                                    </div>
                                                )}
                                            </Link>
                                            <div className="p-6 flex flex-col flex-1">
                                                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2 font-medium tracking-wide uppercase">
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                                                    </svg>
                                                    <time>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString('zh-CN') : ''}</time>
                                                </div>
                                                <Link href={`/news/${item.slug}`} className="block group-hover:text-blue-600 transition-colors mb-2 min-h-[2.5rem]">
                                                    <h2 className="text-[15px] font-bold text-slate-900 line-clamp-2 leading-snug">{item.title}</h2>
                                                </Link>
                                                <p className="text-slate-600 text-xs line-clamp-1 mb-4">
                                                    {item.summary}
                                                </p>
                                                <div className="mt-auto">
                                                    <Link href={`/news/${item.slug}`} className="inline-flex items-center text-blue-600 font-semibold text-[13px] hover:text-blue-800">
                                                        阅读全文
                                                        <svg className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                                        </svg>
                                                    </Link>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>

                                {/* 分页 */}
                                {data.totalPages > 1 && (
                                    <div className="mt-14 flex justify-center">
                                        <nav className="flex items-center gap-2">
                                            {page > 1 && (
                                                <Link href={`${basePaginationUrl}page=${page - 1}${queryStr}`} className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                                                    <svg className="w-5 h-5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                                    </svg>
                                                </Link>
                                            )}
                                            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
                                                <Link key={p} href={`${basePaginationUrl}page=${p}${queryStr}`}
                                                    className={`w-10 h-10 flex items-center justify-center rounded-lg font-medium text-sm ${p === page
                                                        ? 'bg-blue-600 text-white shadow-sm'
                                                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                                                        }`}
                                                >
                                                    {p}
                                                </Link>
                                            ))}
                                            {page < data.totalPages && (
                                                <Link href={`${basePaginationUrl}page=${page + 1}${queryStr}`} className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                                    </svg>
                                                </Link>
                                            )}
                                        </nav>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* 右侧：Sticky 边栏 */}
                    <aside className="hidden lg:block w-80 xl:w-96 flex-shrink-0">
                        <div className="sticky top-[180px] max-h-[calc(100vh-194px)] overflow-y-auto pr-1 custom-scrollbar">
                            <NewsSidebar
                                channels={channels}
                                popularPosts={popular.items.map((p: any) => ({
                                    id: p.id, title: p.title, slug: p.slug,
                                    coverImage: p.coverImage, publishedAt: p.publishedAt,
                                }))}
                                activeChannelSlug={activeChannelSlug}
                                apiBaseUrl={apiBaseUrl}
                            />
                        </div>
                    </aside>
                </div>
            </main>
        </>
    );
}
