'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { publicApi, type Case, type Tag, type Channel } from '@/lib/api';

export default function CasesContent({ fixedChannelSlug }: { fixedChannelSlug?: string }) {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [items, setItems] = useState<Case[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);

    // Filter state
    const [keyword, setKeyword] = useState(searchParams.get('q') || '');
    const [selectedTags, setSelectedTags] = useState<number[]>([]);
    const [selectedChannel, setSelectedChannel] = useState(fixedChannelSlug || searchParams.get('channel') || '');

    // Reference data
    const [tags, setTags] = useState<Record<string, Tag[]>>({});
    const [channels, setChannels] = useState<Channel[]>([]);

    // Load tags and channels
    useEffect(() => {
        publicApi.getTags().then(data => setTags(data.grouped)).catch(() => { });
        publicApi.getChannels().then(data => setChannels(data)).catch(() => { });
    }, []);

    // Load cases
    const loadItems = useCallback(async () => {
        setLoading(true);
        try {
            const data = await publicApi.getCases({
                q: keyword || undefined,
                tags: selectedTags.length ? selectedTags.join(',') : undefined,
                channel: selectedChannel || undefined,
                page,
                limit: 12,
            });
            setItems(data.items as any);
            setTotal(data.total);
            setTotalPages(data.totalPages);
        } catch {
            setItems([]);
        }
        setLoading(false);
    }, [keyword, selectedTags, selectedChannel, page]);

    useEffect(() => {
        loadItems();
    }, [loadItems]);

    // Debounced keyword search
    const [debouncedKeyword, setDebouncedKeyword] = useState(keyword);
    useEffect(() => {
        const timer = setTimeout(() => setKeyword(debouncedKeyword), 300);
        return () => clearTimeout(timer);
    }, [debouncedKeyword]);

    const toggleTag = (tagId: number) => {
        setSelectedTags(prev =>
            prev.includes(tagId)
                ? prev.filter(id => id !== tagId)
                : [...prev, tagId]
        );
        setPage(1);
    };

    const clearFilters = () => {
        setDebouncedKeyword('');
        setKeyword('');
        setSelectedTags([]);
        if (!fixedChannelSlug) {
            setSelectedChannel('');
        }
        setPage(1);
    };

    const hasFilters = keyword || selectedTags.length || selectedChannel;

    const tagGroupLabels: Record<string, string> = {
        industry: '行业',
        scenario: '场景',
        product: '产品',
    };

    return (
        <div className="max-w-[1600px] mx-auto px-6 lg:px-8 py-0 pb-10">
            <div className="lg:flex gap-8">
                {/* ─── Filter Sidebar ──────────────────────── */}
                <aside className="lg:w-64 flex-shrink-0 mb-8 lg:mb-0">
                    <div className="lg:sticky lg:top-24 space-y-6">
                        {/* Search */}
                        <div>
                            <label className="block text-xs font-semibold text-navy-500 uppercase tracking-wider mb-2">
                                关键词搜索
                            </label>
                            <div className="relative">
                                <svg className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    placeholder="搜索案例..."
                                    value={debouncedKeyword}
                                    onChange={(e) => { setDebouncedKeyword(e.target.value); setPage(1); }}
                                    className="input pl-10 text-sm"
                                />
                            </div>
                        </div>

                        {/* Channel filter */}
                        <div>
                            <label className="block text-xs font-semibold text-navy-500 uppercase tracking-wider mb-2">
                                频道
                            </label>
                            <div className="flex flex-wrap gap-2">
                                <Link
                                    href="/cases"
                                    className={!selectedChannel ? 'tag-active' : 'tag-primary hover:bg-cta-100 cursor-pointer'}
                                >
                                    全部
                                </Link>
                                {channels.map(ch => (
                                    <Link
                                        key={ch.id}
                                        href={`/cases?channel=${ch.slug}`}
                                        className={selectedChannel === ch.slug ? 'tag-active' : 'tag-primary hover:bg-cta-100 cursor-pointer'}
                                    >
                                        {ch.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Tag filters by group */}
                        {Object.entries(tags).map(([group, groupTags]) => (
                            <div key={group}>
                                <label className="block text-xs font-semibold text-navy-500 uppercase tracking-wider mb-2">
                                    {tagGroupLabels[group] || group}
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {groupTags.map(tag => (
                                        <button
                                            key={tag.id}
                                            onClick={() => toggleTag(tag.id)}
                                            className={selectedTags.includes(tag.id) ? 'tag-active' : 'tag-neutral hover:bg-navy-200 cursor-pointer'}
                                        >
                                            {tag.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {/* Clear filters */}
                        {hasFilters && (
                            <button
                                onClick={clearFilters}
                                className="btn-ghost text-xs w-full"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                                清除全部筛选
                            </button>
                        )}
                    </div>
                </aside>

                {/* ─── Solution Grid ──────────────────────── */}
                <div className="flex-1">
                    {/* Result count */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm text-navy-500">
                            找到 <span className="font-semibold text-navy-800">{total}</span> 个案例
                            {selectedTags.length > 0 && (
                                <span className="ml-1">
                                    （{selectedTags.length} 个标签 AND 筛选）
                                </span>
                            )}
                        </p>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                <div key={i} className="skeleton h-72 rounded-2xl" />
                            ))}
                        </div>
                    ) : items.length === 0 ? (
                        <div className="text-center py-20">
                            <svg className="w-16 h-16 text-navy-200 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-navy-500 mb-4">没有找到匹配的案例</p>
                            <button onClick={clearFilters} className="btn-secondary text-sm">
                                清除筛选条件
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                                {items.map((item, index) => (
                                    <Link
                                        key={item.id}
                                        href={`/cases/${item.slug}`}
                                        className="card-interactive overflow-hidden group animate-fade-in-up border border-navy-100"
                                        style={{ animationDelay: `${index * 0.05}s` }}
                                    >
                                        {/* Cover image */}
                                        <div className="h-44 bg-gradient-to-br from-cta-50 to-navy-50 flex items-center justify-center relative overflow-hidden">
                                            {item.coverImage ? (
                                                <img
                                                    src={item.coverImage.startsWith('http') ? item.coverImage : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${item.coverImage}`}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                />
                                            ) : (
                                                <svg className="w-16 h-16 text-navy-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.5}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                                                </svg>
                                            )}
                                            {(item as any).targetSolution && (
                                                <span className="absolute top-3 left-3 tag-primary text-xs bg-white/90 backdrop-blur-sm shadow-sm inline-block">
                                                    {(item as any).targetSolution.title}
                                                </span>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="p-5">
                                            <h3 className="text-h4 text-navy-900 mb-2 line-clamp-2 group-hover:text-cta-600 transition-colors">
                                                {item.title}
                                            </h3>
                                            {item.summary && (
                                                <p className="text-small text-navy-500 line-clamp-2 mb-3">
                                                    {item.summary}
                                                </p>
                                            )}
                                            <div className="flex items-center justify-between text-xs text-navy-400">
                                                <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString('zh-CN') : ''}</span>
                                                <span className="flex items-center gap-1">
                                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {item.hits}
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex items-center justify-center gap-2 mt-10">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="btn-ghost text-sm disabled:opacity-30"
                                    >
                                        ← 上一页
                                    </button>
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                        <button
                                            key={p}
                                            onClick={() => setPage(p)}
                                            className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${p === page
                                                ? 'bg-cta-500 text-white'
                                                : 'text-navy-600 hover:bg-navy-50'
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        className="btn-ghost text-sm disabled:opacity-30"
                                    >
                                        下一页 →
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
