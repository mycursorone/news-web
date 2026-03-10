'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type Solution } from '@/lib/api';

export default function AdminSolutionsPage() {
    const [items, setItems] = useState<Solution[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('');
    const [deleting, setDeleting] = useState<number | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const data = await adminApi.getSolutions(token, { page, q: q || undefined, status: status || undefined });
            setItems(data.items);
            setTotal(data.total);
            setTotalPages(data.totalPages);
        } catch { }
        setLoading(false);
    }, [page, q, status]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleDelete = async (id: number, title: string) => {
        if (!confirm(`确认删除"${title}"？此操作不可撤销。`)) return;
        setDeleting(id);
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.deleteSolution(token, id);
            loadData();
        } catch { alert('删除失败'); }
        setDeleting(null);
    };

    return (
        <AdminShell>
            <div className="max-w-screen-xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-h2 text-navy-900">解决方案</h1>
                        <p className="text-navy-500 text-sm mt-1">共 {total} 个方案</p>
                    </div>
                    <Link href="/admin/solutions/new" className="btn-primary">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        新建方案
                    </Link>
                </div>

                {/* Filters */}
                <div className="card border border-navy-100 p-4 mb-6 flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <svg className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            placeholder="搜索方案..."
                            value={q}
                            onChange={(e) => { setQ(e.target.value); setPage(1); }}
                            className="input pl-10 text-sm"
                        />
                    </div>
                    <select
                        value={status}
                        onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                        className="input text-sm w-full sm:w-36"
                    >
                        <option value="">全部状态</option>
                        <option value="published">已发布</option>
                        <option value="draft">草稿</option>
                    </select>
                </div>

                {/* Table */}
                <div className="card border border-navy-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-navy-50 border-b border-navy-100">
                                <tr>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600 w-[45%]">标题</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">频道</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">状态</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">浏览</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">更新时间</th>
                                    <th className="text-right px-4 py-3 font-semibold text-navy-600">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    [1, 2, 3, 4, 5].map(i => (
                                        <tr key={i} className="border-b border-navy-50">
                                            <td colSpan={6} className="px-4 py-3">
                                                <div className="skeleton h-5 rounded" />
                                            </td>
                                        </tr>
                                    ))
                                ) : items.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-center py-16 text-navy-400">
                                            暂无数据
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((item) => (
                                        <tr key={item.id} className="border-b border-navy-50 hover:bg-navy-50/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-navy-800 line-clamp-1">{item.title}</div>
                                                <div className="text-xs text-navy-400 mt-0.5 font-mono">{item.slug}</div>
                                            </td>
                                            <td className="px-4 py-3 text-navy-500">
                                                {(item as any).channel?.name || '—'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={item.status === 'published' ? 'status-published' : 'status-draft'}>
                                                    {item.status === 'published' ? '已发布' : '草稿'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-navy-500">{item.hits}</td>
                                            <td className="px-4 py-3 text-xs text-navy-400">
                                                {new Date((item as any).updatedAt || item.publishedAt || '').toLocaleDateString('zh-CN')}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={`/admin/solutions/${item.id}/edit`}
                                                        className="btn-ghost text-xs py-1.5 px-2.5"
                                                    >
                                                        编辑
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(item.id, item.title)}
                                                        disabled={deleting === item.id}
                                                        className="btn text-xs py-1.5 px-2.5 text-danger-500 hover:bg-danger-50 rounded-lg disabled:opacity-40"
                                                    >
                                                        {deleting === item.id ? '...' : '删除'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-4 py-3 border-t border-navy-100 flex items-center justify-between">
                            <span className="text-xs text-navy-400">第 {page} / {totalPages} 页</span>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="btn-ghost text-xs py-1.5 disabled:opacity-30"
                                >
                                    上一页
                                </button>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="btn-ghost text-xs py-1.5 disabled:opacity-30"
                                >
                                    下一页
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminShell>
    );
}
