'use client';

import { useState, useEffect } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type Channel } from '@/lib/api';

export default function AdminChannelsPage() {
    const [channels, setChannels] = useState<Channel[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<number | null>(null);
    const [form, setForm] = useState({ name: '', slug: '', description: '', sortOrder: 99 });
    const [error, setError] = useState('');

    const loadData = async () => {
        setLoading(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const data = await adminApi.getChannels(token);
            setChannels(data);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { loadData(); }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        if (name === 'name' && !form.slug) {
            const slug = value.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
            setForm(prev => ({ ...prev, slug }));
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.slug) { setError('频道名和 Slug 必填'); return; }
        setSaving(true);
        setError('');
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.createChannel(token, { ...form, sortOrder: Number(form.sortOrder) });
            setForm({ name: '', slug: '', description: '', sortOrder: 99 });
            loadData();
        } catch { setError('创建失败'); }
        setSaving(false);
    };

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`确认删除频道"${name}"？`)) return;
        setDeleting(id);
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.deleteChannel(token, id);
            loadData();
        } catch { alert('删除失败，可能有内容关联到该频道'); }
        setDeleting(null);
    };

    return (
        <AdminShell>
            <div className="max-w-3xl">
                <div className="mb-6">
                    <h1 className="text-h2 text-navy-900">频道管理</h1>
                    <p className="text-navy-500 text-sm mt-1">管理内容频道（行业分类）</p>
                </div>

                {/* Create form */}
                <div className="card p-6 border border-navy-100 mb-6">
                    <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider mb-4">新建频道</h2>
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-navy-500 mb-1">频道名称 *</label>
                                <input type="text" name="name" value={form.name} onChange={handleChange} className="input text-sm" placeholder="例: 医疗影像存储" required />
                            </div>
                            <div>
                                <label className="block text-xs text-navy-500 mb-1">Slug *</label>
                                <input type="text" name="slug" value={form.slug} onChange={handleChange} className="input text-sm font-mono" required />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs text-navy-500 mb-1">描述</label>
                            <input type="text" name="description" value={form.description} onChange={handleChange} className="input text-sm" />
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-24">
                                <label className="block text-xs text-navy-500 mb-1">排序</label>
                                <input type="number" name="sortOrder" value={form.sortOrder} onChange={handleChange} className="input text-sm" min={1} />
                            </div>
                            <button type="submit" className="btn-primary mt-4" disabled={saving}>{saving ? '创建中...' : '创建频道'}</button>
                        </div>
                        {error && <p className="text-danger-500 text-sm">{error}</p>}
                    </form>
                </div>

                {/* Channel list */}
                {loading ? (
                    <div className="skeleton h-48 rounded-2xl" />
                ) : (
                    <div className="card border border-navy-100 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-navy-50 border-b border-navy-100">
                                <tr>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">频道名称</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">Slug</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">排序</th>
                                    <th className="text-right px-4 py-3 font-semibold text-navy-600">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {channels.map(ch => (
                                    <tr key={ch.id} className="border-b border-navy-50 hover:bg-navy-50/50">
                                        <td className="px-4 py-3 font-medium text-navy-800">{ch.name}</td>
                                        <td className="px-4 py-3 font-mono text-xs text-navy-500">{ch.slug}</td>
                                        <td className="px-4 py-3 text-navy-500">{ch.sortOrder}</td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                onClick={() => handleDelete(ch.id, ch.name)}
                                                disabled={deleting === ch.id}
                                                className="btn text-xs py-1 px-2.5 text-danger-500 hover:bg-danger-50 rounded-lg disabled:opacity-40"
                                            >
                                                {deleting === ch.id ? '...' : '删除'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {channels.length === 0 && (
                                    <tr><td colSpan={4} className="text-center py-10 text-navy-400">暂无频道</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminShell>
    );
}
