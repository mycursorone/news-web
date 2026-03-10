'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi } from '@/lib/api';

interface NewsChannel {
    id: number;
    name: string;
    slug: string;
    parentId: number | null;
    sortOrder: number;
    parent?: { id: number; name: string } | null;
    _count?: { news: number };
}

export default function AdminNewsChannelsPage() {
    const [items, setItems] = useState<NewsChannel[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editItem, setEditItem] = useState<NewsChannel | null>(null);
    const [form, setForm] = useState({ name: '', slug: '', parentId: '', sortOrder: 0 });

    const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') || '' : '';

    const load = useCallback(async () => {
        try {
            const data = await adminApi.getNewsChannelsList(token);
            setItems(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => { load(); }, [load]);

    const handleSave = async () => {
        const payload = {
            name: form.name,
            slug: form.slug,
            parentId: form.parentId ? parseInt(form.parentId) : null,
            sortOrder: form.sortOrder,
        };
        try {
            if (editItem) {
                await adminApi.updateNewsChannel(token, editItem.id, payload);
            } else {
                await adminApi.createNewsChannel(token, payload);
            }
            setShowForm(false);
            setEditItem(null);
            setForm({ name: '', slug: '', parentId: '', sortOrder: 0 });
            load();
        } catch (e: any) {
            alert(e.message || 'Save failed');
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`确定删除分类「${name}」？`)) return;
        try {
            await adminApi.deleteNewsChannel(token, id);
            load();
        } catch (e: any) {
            alert(e.message || 'Delete failed');
        }
    };

    const openEdit = (item: NewsChannel) => {
        setEditItem(item);
        setForm({
            name: item.name,
            slug: item.slug,
            parentId: item.parentId ? String(item.parentId) : '',
            sortOrder: item.sortOrder,
        });
        setShowForm(true);
    };

    const openNew = () => {
        setEditItem(null);
        setForm({ name: '', slug: '', parentId: '', sortOrder: 0 });
        setShowForm(true);
    };

    // Top-level channels (for parent dropdown)
    const topLevels = items.filter(i => !i.parentId);

    return (
        <AdminShell>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-800">新闻分类管理</h1>
                <button onClick={openNew} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                    + 新建分类
                </button>
            </div>

            {/* Form */}
            {showForm && (
                <div className="bg-white rounded-xl shadow-sm border p-6 mb-6 space-y-4">
                    <h2 className="text-lg font-bold text-gray-800">{editItem ? '编辑分类' : '新建分类'}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">名称 *</label>
                            <input
                                type="text" value={form.name}
                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="如：技术SEO"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Slug *</label>
                            <input
                                type="text" value={form.slug}
                                onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                                className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="如：technical-seo"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">父分类</label>
                            <select
                                value={form.parentId}
                                onChange={e => setForm(f => ({ ...f, parentId: e.target.value }))}
                                className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                <option value="">无（顶级分类）</option>
                                {topLevels.filter(t => t.id !== editItem?.id).map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 mb-1">排序</label>
                            <input
                                type="number" value={form.sortOrder}
                                onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
                                className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button onClick={handleSave} className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                            保存
                        </button>
                        <button onClick={() => { setShowForm(false); setEditItem(null); }} className="px-5 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 text-sm font-medium">
                            取消
                        </button>
                    </div>
                </div>
            )}

            {/* Table */}
            {loading ? (
                <div className="text-center py-20 text-gray-400">加载中...</div>
            ) : items.length === 0 ? (
                <div className="text-center py-20 text-gray-400">暂无分类，点击上方按钮创建</div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 text-gray-500">
                            <tr>
                                <th className="px-6 py-3 text-left font-medium">名称</th>
                                <th className="px-4 py-3 text-left font-medium">Slug</th>
                                <th className="px-4 py-3 text-left font-medium">父分类</th>
                                <th className="px-4 py-3 text-center font-medium">排序</th>
                                <th className="px-4 py-3 text-center font-medium">文章数</th>
                                <th className="px-4 py-3 text-center font-medium">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {items.map(item => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {item.parentId ? (
                                            <span className="pl-6 text-gray-600">↳ {item.name}</span>
                                        ) : (
                                            item.name
                                        )}
                                    </td>
                                    <td className="px-4 py-4 text-gray-500 font-mono text-xs">{item.slug}</td>
                                    <td className="px-4 py-4 text-gray-500">{item.parent?.name || '—'}</td>
                                    <td className="px-4 py-4 text-center text-gray-500">{item.sortOrder}</td>
                                    <td className="px-4 py-4 text-center">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                            {item._count?.news ?? 0}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3">编辑</button>
                                        <button onClick={() => handleDelete(item.id, item.name)} className="text-red-500 hover:text-red-700 text-sm font-medium">删除</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </AdminShell>
    );
}
