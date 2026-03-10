import Link from 'next/link';

interface ChannelNode {
    id: number;
    name: string;
    slug: string;
    newsCount?: number;
    children?: { id: number; name: string; slug: string }[];
}

interface PopularPost {
    id: number;
    title: string;
    slug: string;
    coverImage?: string | null;
    publishedAt?: string | null;
}

interface Props {
    channels: ChannelNode[];
    popularPosts: PopularPost[];
    activeChannelSlug?: string;
    apiBaseUrl?: string;
}

function resolveImg(src: string | null | undefined, base: string): string {
    if (!src) return '';
    return src.startsWith('http') ? src : `${base}${src}`;
}

export default function NewsSidebar({
    channels = [],
    popularPosts = [],
    activeChannelSlug,
    apiBaseUrl = '',
}: Props) {
    return (
        <div className="space-y-10">
            {/* ═══ 文章分类 ═══ */}
            {channels.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
                    <div className="flex items-center justify-between mb-4 pl-3 border-l-4 border-blue-600">
                        <Link href="/news" className="group flex items-center gap-2">
                            <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">文章分类</h3>
                            <span className="text-sm font-normal text-slate-400 group-hover:text-blue-600 transition-colors">(全部)</span>
                        </Link>
                    </div>
                    <ul className="space-y-1">
                        {channels.map(cat => {
                            const isActiveParent = cat.slug === activeChannelSlug;
                            const isActiveChild = cat.children?.some(c => c.slug === activeChannelSlug);
                            const isOpen = isActiveParent || isActiveChild;

                            return (
                                <li key={cat.slug} className="border-b border-slate-50 last:border-0 pb-1 last:pb-0 group">
                                    {cat.children && cat.children.length > 0 ? (
                                        <>
                                            <div className={`flex items-center justify-between cursor-pointer font-medium py-2.5 px-2 rounded-lg transition-colors ${isActiveParent && !isActiveChild ? 'text-blue-600 bg-blue-50' : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50'}`}>
                                                <Link href={`/news/category/${cat.slug}`} className="flex-1">
                                                    {cat.name}
                                                </Link>
                                                <svg className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-90 text-blue-600' : 'text-slate-400 group-hover:rotate-90'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                                </svg>
                                            </div>
                                            <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96' : 'max-h-0 group-hover:max-h-96'}`}>
                                                <ul className="pl-4 mt-1 mb-2 space-y-1 border-l-2 border-slate-100 ml-3">
                                                    {cat.children.map(child => {
                                                        const isChildActive = child.slug === activeChannelSlug;
                                                        return (
                                                            <li key={child.slug}>
                                                                <Link
                                                                    href={`/news/category/${child.slug}`}
                                                                    className={`block text-sm font-medium py-2 px-2 rounded-md transition-colors ${isChildActive ? 'text-blue-600 bg-blue-50' : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50'}`}
                                                                >
                                                                    {child.name}
                                                                </Link>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </div>
                                        </>
                                    ) : (
                                        <Link
                                            href={`/news/category/${cat.slug}`}
                                            className={`flex items-center justify-between font-medium py-2.5 px-2 rounded-lg transition-colors ${isActiveParent ? 'text-blue-600 bg-blue-50' : 'text-slate-700 hover:text-blue-600 hover:bg-slate-50'}`}
                                        >
                                            {cat.name}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            {/* ═══ 热门文章 ═══ */}
            {popularPosts.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
                    <h3 className="text-lg font-bold text-slate-900 border-l-4 border-emerald-500 pl-3 mb-4">热门文章</h3>
                    <div className="space-y-4">
                        {popularPosts.map((item, i) => (
                            <Link
                                href={`/news/${item.slug}`}
                                key={item.id}
                                className="group flex gap-3 items-start p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-all duration-300 hover:translate-x-1"
                            >
                                <div className="relative w-24 aspect-[16/9] flex-shrink-0 rounded-lg overflow-hidden shadow-sm bg-slate-100">
                                    {item.coverImage ? (
                                        <img
                                            src={resolveImg(item.coverImage, apiBaseUrl)}
                                            alt={item.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100">
                                            <span className="text-xs font-bold text-blue-300">{i + 1}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col justify-start flex-1 min-w-0">
                                    <h4 className="text-sm font-medium text-slate-900 group-hover:text-blue-600 line-clamp-2 leading-snug mb-1 transition-colors">
                                        {item.title}
                                    </h4>
                                    {item.publishedAt && (
                                        <span className="text-xs text-slate-400 font-medium">
                                            {new Date(item.publishedAt).toLocaleDateString('zh-CN')}
                                        </span>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
