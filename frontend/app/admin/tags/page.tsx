'use client';

import { useState, useEffect } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type Tag } from '@/lib/api';

export default function AdminTagsPage() {
    const [tags, setTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);
    const [form, setForm] = useState({ groupType: 'industry', label: '', sortOrder: 99 });
    const [error, setError] = useState('');

    const loadTags = async () => {
        setLoading(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const data = await adminApi.getTags(token);
            setTags(data);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { loadTags(); }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.label) { setError('标签名不能为空'); return; }
        setSaving(true);
        setError('');
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.createTag(token, form);
            setForm({ groupType: 'industry', label: '', sortOrder: 99 });
            loadTags();
        } catch { setError('创建失败'); }
        setSaving(false);
    };

    const handleDelete = async (id: number, label: string) => {
        if (!confirm(`确认删除标签"${label}"？`)) return;
        setDeleting(id);
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.deleteTag(token, id);
            loadTags();
        } catch { alert('删除失败'); }
        setDeleting(null);
    };

    const groupLabels: Record<string, string> = { industry: '行业', scenario: '场景', product: '产品' };
    const grouped = tags.reduce((acc, tag) => {
        if (!acc[tag.groupType]) acc[tag.groupType] = [];
        acc[tag.groupType].push(tag);
        return acc;
    }, {} as Record<string, Tag[]>);

    return (
        <AdminShell>
            <div className="max-w-3xl">
                <div className="mb-6">
                    <h1 className="text-h2 text-navy-900">标签管理</h1>
                    <p className="text-navy-500 text-sm mt-1">管理筛选标签（行业 / 场景 / 产品）</p>
                </div>

                {/* Create form */}
                <div className="card p-6 border border-navy-100 mb-6">
                    <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider mb-4">新建标签</h2>
                    <form onSubmit={handleCreate} className="flex flex-wrap gap-3 items-end">
                        <div>
                            <label className="block text-xs text-navy-500 mb-1">类型</label>
                            <select
                                value={form.groupType}
                                onChange={(e) => setForm(f => ({ ...f, groupType: e.target.value }))}
                                className="input text-sm w-32"
                            >
                                <option value="industry">行业</option>
                                <option value="scenario">场景</option>
                                <option value="product">产品</option>
                            </select>
                        </div>
                        <div className="flex-1 min-w-[160px]">
                            <label className="block text-xs text-navy-500 mb-1">标签名称</label>
                            <input
                                type="text"
                                value={form.label}
                                onChange={(e) => setForm(f => ({ ...f, label: e.target.value }))}
                                className="input text-sm"
                                placeholder="例: 金融行业"
                            />
                        </div>
                        <div className="w-24">
                            <label className="block text-xs text-navy-500 mb-1">排序</label>
                            <input
                                type="number"
                                value={form.sortOrder}
                                onChange={(e) => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 99 }))}
                                className="input text-sm"
                                min={1}
                            />
                        </div>
                        <button type="submit" className="btn-primary" disabled={saving}>
                            {saving ? '创建中...' : '创建'}
                        </button>
                    </form>
                    {error && <p className="text-danger-500 text-sm mt-2">{error}</p>}
                </div>

                {/* Tags grouped */}
                {loading ? (
                    <div className="skeleton h-48 rounded-2xl" />
                ) : (
                    <div className="space-y-4">
                        {Object.entries(grouped).map(([group, groupTags]) => (
                            <div key={group} className="card p-5 border border-navy-100">
                                <h3 className="text-sm font-semibold text-navy-600 mb-3">{groupLabels[group] || group}</h3>
                                <div className="space-y-2">
                                    {groupTags.map(tag => (
                                        <div key={tag.id} className="flex items-center justify-between py-2 border-b border-navy-50 last:border-0">
                                            <div className="flex items-center gap-3">
                                                <span className="tag-neutral text-xs">{tag.label}</span>
                                                <span className="text-xs text-navy-400">排序: {tag.sortOrder}</span>
                                            </div>
                                            <button
                                                onClick={() => handleDelete(tag.id, tag.label)}
                                                disabled={deleting === tag.id}
                                                className="btn text-xs py-1 px-2.5 text-danger-500 hover:bg-danger-50 rounded-lg disabled:opacity-40"
                                            >
                                                {deleting === tag.id ? '...' : '删除'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminShell>
    );
}
