'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type Product } from '@/lib/api';

export default function AdminProductsPage() {
    const [items, setItems] = useState<Product[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [q, setQ] = useState('');
    const [deleting, setDeleting] = useState<number | null>(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const data = await adminApi.getProducts(token, { page, q: q || undefined });
            setItems(data.items);
            setTotal(data.total);
            setTotalPages(data.totalPages);
        } catch { }
        setLoading(false);
    }, [page, q]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`确认删除"${name}"？`)) return;
        setDeleting(id);
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.deleteProduct(token, id);
            loadData();
        } catch { alert('删除失败'); }
        setDeleting(null);
    };

    return (
        <AdminShell>
            <div className="max-w-screen-xl">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-h2 text-navy-900">产品管理</h1>
                        <p className="text-navy-500 text-sm mt-1">共 {total} 个产品</p>
                    </div>
                    <Link href="/admin/products/new" className="btn-primary">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        新建产品
                    </Link>
                </div>

                {/* Search */}
                <div className="card border border-navy-100 p-4 mb-6">
                    <div className="relative">
                        <svg className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input type="text" placeholder="搜索产品名称或型号..." value={q}
                            onChange={(e) => { setQ(e.target.value); setPage(1); }}
                            className="input pl-10 text-sm" />
                    </div>
                </div>

                {/* Table */}
                <div className="card border border-navy-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-navy-50 border-b border-navy-100">
                                <tr>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600 w-16">图片</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">名称</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">型号</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">状态</th>
                                    <th className="text-right px-4 py-3 font-semibold text-navy-600">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    [1, 2, 3].map(i => (
                                        <tr key={i} className="border-b border-navy-50">
                                            <td colSpan={5} className="px-4 py-3"><div className="skeleton h-5 rounded" /></td>
                                        </tr>
                                    ))
                                ) : items.length === 0 ? (
                                    <tr><td colSpan={5} className="text-center py-16 text-navy-400">暂无产品，点击"新建产品"开始</td></tr>
                                ) : (
                                    items.map((item) => (
                                        <tr key={item.id} className="border-b border-navy-50 hover:bg-navy-50/50 transition-colors">
                                            <td className="px-4 py-3">
                                                {item.coverImage ? (
                                                    <div className="w-12 h-10 rounded overflow-hidden bg-navy-100">
                                                        <img src={item.coverImage} alt={item.name} className="w-full h-full object-cover" />
                                                    </div>
                                                ) : (
                                                    <div className="w-12 h-10 rounded bg-navy-100 flex items-center justify-center">
                                                        <svg className="w-4 h-4 text-navy-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-navy-800">{item.name}</div>
                                                <div className="text-xs text-navy-400 font-mono">{item.slug}</div>
                                            </td>
                                            <td className="px-4 py-3 text-navy-600 font-mono text-xs">{item.model}</td>
                                            <td className="px-4 py-3">
                                                <span className={item.status === 'published' ? 'status-published' : 'status-draft'}>
                                                    {item.status === 'published' ? '已发布' : '草稿'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link href={`/admin/products/${item.id}/edit`} className="btn-ghost text-xs py-1.5 px-2.5">编辑</Link>
                                                    <button onClick={() => handleDelete(item.id, item.name)} disabled={deleting === item.id}
                                                        className="btn text-xs py-1.5 px-2.5 text-danger-500 hover:bg-danger-50 rounded-lg disabled:opacity-40">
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
                    {totalPages > 1 && (
                        <div className="px-4 py-3 border-t border-navy-100 flex items-center justify-between">
                            <span className="text-xs text-navy-400">第 {page} / {totalPages} 页</span>
                            <div className="flex gap-2">
                                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-ghost text-xs py-1.5 disabled:opacity-30">上一页</button>
                                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-ghost text-xs py-1.5 disabled:opacity-30">下一页</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminShell>
    );
}
