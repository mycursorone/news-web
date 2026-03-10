'use client';

import { useState, useEffect, useCallback } from 'react';

interface SearchResult {
    id: number;
    title: string;
    slug: string;
    type: 'solution' | 'case' | 'news';
}

export interface InternalLink {
    targetType: 'solution' | 'case' | 'news';
    targetId: number;
    targetSlug: string;
    targetTitle: string;
    anchorText: string;
}

interface Props {
    onInsert: (link: InternalLink) => void;
    onClose: () => void;
}

const TYPE_LABELS: Record<string, string> = {
    solution: '解决方案',
    case: '案例',
    news: '新闻',
};

export default function InternalLinkPicker({ onInsert, onClose }: Props) {
    const [query, setQuery] = useState('');
    const [filterType, setFilterType] = useState<'all' | 'solution' | 'case' | 'news'>('all');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState<SearchResult | null>(null);
    const [anchorText, setAnchorText] = useState('');

    const search = useCallback(async () => {
        if (!query.trim()) { setResults([]); return; }
        setLoading(true);
        try {
            const token = localStorage.getItem('admin_token') || '';
            const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
            const items: SearchResult[] = [];

            const fetchType = async (type: 'solution' | 'case' | 'news', endpoint: string) => {
                const res = await fetch(`${apiBase}/admin/${endpoint}?limit=10`, { headers });
                if (!res.ok) return;
                const data = await res.json();
                const list = data.items || data;
                (Array.isArray(list) ? list : []).forEach((item: any) => {
                    if (item.title?.toLowerCase().includes(query.toLowerCase())) {
                        items.push({ id: item.id, title: item.title, slug: item.slug, type });
                    }
                });
            };

            if (filterType === 'all' || filterType === 'solution') await fetchType('solution', 'solutions');
            if (filterType === 'all' || filterType === 'case') await fetchType('case', 'cases');
            if (filterType === 'all' || filterType === 'news') await fetchType('news', 'news');

            setResults(items.slice(0, 20));
        } catch { setResults([]); }
        setLoading(false);
    }, [query, filterType]);

    useEffect(() => {
        const timer = setTimeout(search, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleSelect = (item: SearchResult) => {
        setSelected(item);
        setAnchorText(item.title);
    };

    const handleInsert = () => {
        if (!selected || !anchorText.trim()) return;
        onInsert({
            targetType: selected.type,
            targetId: selected.id,
            targetSlug: selected.slug,
            targetTitle: selected.title,
            anchorText: anchorText.trim(),
        });
    };

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-navy-100">
                    <h3 className="text-sm font-semibold text-navy-700">插入内链</h3>
                    <button onClick={onClose} className="text-navy-400 hover:text-navy-600">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Search */}
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            placeholder="搜索标题..."
                            className="input flex-1 text-sm"
                            autoFocus
                        />
                        <select
                            value={filterType}
                            onChange={e => setFilterType(e.target.value as any)}
                            className="input w-28 text-sm"
                        >
                            <option value="all">全部</option>
                            <option value="solution">解决方案</option>
                            <option value="case">案例</option>
                            <option value="news">新闻</option>
                        </select>
                    </div>

                    {/* Results */}
                    <div className="max-h-48 overflow-y-auto border border-navy-100 rounded-xl">
                        {loading ? (
                            <div className="p-4 text-center text-sm text-navy-400">搜索中...</div>
                        ) : results.length === 0 ? (
                            <div className="p-4 text-center text-sm text-navy-400">
                                {query ? '无匹配结果' : '输入关键词搜索'}
                            </div>
                        ) : (
                            results.map(item => (
                                <button
                                    key={`${item.type}-${item.id}`}
                                    onClick={() => handleSelect(item)}
                                    className={`w-full text-left px-4 py-2.5 text-sm border-b border-navy-50 last:border-0 hover:bg-navy-50 transition-colors ${
                                        selected?.id === item.id && selected?.type === item.type ? 'bg-cta-50' : ''
                                    }`}
                                >
                                    <span className="inline-block text-xs font-medium text-white bg-navy-400 rounded px-1.5 py-0.5 mr-2">
                                        {TYPE_LABELS[item.type]}
                                    </span>
                                    <span className="text-navy-700">{item.title}</span>
                                </button>
                            ))
                        )}
                    </div>

                    {/* Anchor text */}
                    {selected && (
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-navy-500">锚文本（避免"点击这里"等通用文字）</label>
                            <input
                                type="text"
                                value={anchorText}
                                onChange={e => setAnchorText(e.target.value)}
                                placeholder="输入锚文本..."
                                className="input text-sm w-full"
                            />
                            <p className="text-xs text-navy-400">
                                已选：<span className="font-medium text-navy-600">{TYPE_LABELS[selected.type]}</span> →{' '}
                                <span className="font-medium text-navy-600">{selected.title}</span>
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3 px-5 py-4 border-t border-navy-100">
                    <button onClick={onClose} className="btn-ghost text-sm">取消</button>
                    <button
                        onClick={handleInsert}
                        disabled={!selected || !anchorText.trim()}
                        className="btn-primary text-sm disabled:opacity-50"
                    >
                        插入链接
                    </button>
                </div>
            </div>
        </div>
    );
}
