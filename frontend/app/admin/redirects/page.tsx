'use client';

import { useState, useEffect } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type RedirectMap } from '@/lib/api';

export default function AdminRedirectsPage() {
    const [redirects, setRedirects] = useState<RedirectMap[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [form, setForm] = useState({ oldPath: '', newPath: '', statusCode: 301 });
    const [error, setError] = useState('');

    const loadData = async () => {
        setLoading(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const data = await adminApi.getRedirects(token);
            setRedirects(data);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { loadData(); }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.oldPath || !form.newPath) { setError('来源路径和目标路径必填'); return; }
        if (!form.oldPath.startsWith('/')) { setError('路径必须以 / 开头'); return; }
        setSaving(true);
        setError('');
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.createRedirect(token, form);
            setForm({ oldPath: '', newPath: '', statusCode: 301 });
            loadData();
        } catch (err: any) { setError(err.message || '创建失败'); }
        setSaving(false);
    };

    const handleDelete = async (oldPath: string) => {
        if (!confirm('确认删除该重定向规则？')) return;
        setDeleting(oldPath);
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.deleteRedirect(token, oldPath);
            loadData();
        } catch { alert('删除失败'); }
        setDeleting(null);
    };

    return (
        <AdminShell>
            <div className="max-w-4xl">
                <div className="mb-6">
                    <h1 className="text-h2 text-navy-900">重定向管理</h1>
                    <p className="text-navy-500 text-sm mt-1">
                        配置 SEO 301/302 重定向规则，旧 URL 永久重定向至新地址
                    </p>
                </div>

                {/* Info Card */}
                <div className="card p-4 mb-6 border border-amber-200 bg-amber-50/50 flex gap-3">
                    <svg className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                    <div className="text-sm text-amber-700">
                        <strong>提示：</strong>重定向规则由后端中间件处理。修改后立即生效，无需重启。
                        来源路径 (From) 必须以 <code className="bg-amber-100 px-1 rounded">/</code> 开头。
                    </div>
                </div>

                {/* Create form */}
                <div className="card p-6 border border-navy-100 mb-6">
                    <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider mb-4">新建重定向</h2>
                    <form onSubmit={handleCreate} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                            <div className="sm:col-span-2">
                                <label className="block text-xs text-navy-500 mb-1">来源路径 (From) *</label>
                                <input
                                    type="text"
                                    value={form.oldPath}
                                    onChange={(e) => setForm(f => ({ ...f, oldPath: e.target.value }))}
                                    className="input text-sm font-mono"
                                    placeholder="/old-url"
                                    required
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-xs text-navy-500 mb-1">目标路径 (To) *</label>
                                <input
                                    type="text"
                                    value={form.newPath}
                                    onChange={(e) => setForm(f => ({ ...f, newPath: e.target.value }))}
                                    className="input text-sm font-mono"
                                    placeholder="/new-url"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-navy-500 mb-1">状态码</label>
                                <select
                                    value={form.statusCode}
                                    onChange={(e) => setForm(f => ({ ...f, statusCode: parseInt(e.target.value) }))}
                                    className="input text-sm"
                                >
                                    <option value={301}>301 永久</option>
                                    <option value={302}>302 临时</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button type="submit" className="btn-primary" disabled={saving}>
                                {saving ? '创建中...' : '创建重定向'}
                            </button>
                            {error && <p className="text-danger-500 text-sm">{error}</p>}
                        </div>
                    </form>
                </div>

                {/* List */}
                {loading ? (
                    <div className="skeleton h-48 rounded-2xl" />
                ) : (
                    <div className="card border border-navy-100 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-navy-50 border-b border-navy-100">
                                <tr>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">来源路径 (From)</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600">目标路径 (To)</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600 w-24">状态码</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600 w-28">创建时间</th>
                                    <th className="text-right px-4 py-3 font-semibold text-navy-600 w-20">操作</th>
                                </tr>
                            </thead>
                            <tbody>
                                {redirects.map((r) => (
                                    <tr key={r.oldPath} className="border-b border-navy-50 hover:bg-navy-50/50 transition-colors">
                                        <td className="px-4 py-3 font-mono text-xs text-navy-700">{r.oldPath}</td>
                                        <td className="px-4 py-3 font-mono text-xs text-cta-600">
                                            <span className="flex items-center gap-1.5">
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                                                </svg>
                                                {r.newPath}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`tag text-xs font-mono ${r.statusCode === 301 ? 'tag-primary' : 'tag-neutral'}`}>
                                                {r.statusCode}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-navy-400">
                                            {new Date(r.createdAt).toLocaleDateString('zh-CN')}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                onClick={() => handleDelete(r.oldPath)}
                                                disabled={deleting === r.oldPath}
                                                className="btn text-xs py-1 px-2.5 text-danger-500 hover:bg-danger-50 rounded-lg disabled:opacity-40"
                                            >
                                                {deleting === r.oldPath ? '...' : '删除'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {redirects.length === 0 && (
                                    <tr><td colSpan={5} className="text-center py-12 text-navy-400">暂无重定向规则</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AdminShell>
    );
}
