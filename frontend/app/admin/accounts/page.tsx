'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type AdminAccount } from '@/lib/api';

type FormMode = 'create' | 'edit' | null;

const ROLE_LABELS: Record<string, string> = { admin: '管理员', superadmin: '超级管理员' };

export default function AdminAccountsPage() {
    const [accounts, setAccounts] = useState<AdminAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [mode, setMode] = useState<FormMode>(null);
    const [editTarget, setEditTarget] = useState<AdminAccount | null>(null);
    const [saving, setSaving] = useState(false);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const [form, setForm] = useState({ username: '', password: '', email: '', role: 'admin' });

    const token = typeof window !== 'undefined' ? (localStorage.getItem('admin_token') || '') : '';

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await adminApi.getAccounts(token);
            setAccounts(data);
        } catch {
            setError('加载账号列表失败');
        }
        setLoading(false);
    }, [token]);

    useEffect(() => { load(); }, [load]);

    const openCreate = () => {
        setEditTarget(null);
        setForm({ username: '', password: '', email: '', role: 'admin' });
        setMode('create');
        setError(''); setSuccess('');
    };

    const openEdit = (account: AdminAccount) => {
        setEditTarget(account);
        setForm({ username: account.username, password: '', email: account.email || '', role: account.role });
        setMode('edit');
        setError(''); setSuccess('');
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.username) { setError('用户名必填'); return; }
        if (mode === 'create' && !form.password) { setError('创建账号时密码必填'); return; }
        setSaving(true); setError(''); setSuccess('');
        try {
            const payload: Record<string, string> = { username: form.username, role: form.role };
            if (form.email) payload.email = form.email;
            if (form.password) payload.password = form.password;

            if (mode === 'create') {
                await adminApi.createAccount(token, payload as { username: string; password: string; email?: string; role?: string });
                setSuccess(`账号 "${form.username}" 创建成功`);
            } else if (mode === 'edit' && editTarget) {
                await adminApi.updateAccount(token, editTarget.id, payload);
                setSuccess(`账号 "${form.username}" 已更新`);
            }
            setMode(null);
            load();
        } catch (err: any) {
            setError(err.message || '操作失败');
        }
        setSaving(false);
    };

    const handleDelete = async (id: number) => {
        setDeleteId(null);
        try {
            await adminApi.deleteAccount(token, id);
            setSuccess('账号已删除');
            load();
        } catch (err: any) {
            setError(err.message || '删除失败');
        }
    };

    return (
        <AdminShell>
            <div className="max-w-3xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-h2 text-navy-900">账号管理</h1>
                        <p className="text-sm text-navy-500 mt-1">管理后台管理员账号，密码经 bcrypt 加密存储</p>
                    </div>
                    <button onClick={openCreate} className="btn-primary flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        新建账号
                    </button>
                </div>

                {/* Alerts */}
                {error && (
                    <div className="mb-4 p-4 rounded-xl bg-danger-50 border border-danger-200 text-danger-600 text-sm flex items-center gap-2">
                        <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mb-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
                        <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        {success}
                    </div>
                )}

                {/* Create / Edit Form */}
                {mode && (
                    <div className="card p-6 border border-navy-100 mb-6 animate-fade-in-up">
                        <h2 className="text-sm font-semibold text-navy-700 uppercase tracking-wider mb-4">
                            {mode === 'create' ? '新建管理员账号' : `编辑账号：${editTarget?.username}`}
                        </h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-navy-700 mb-1.5">用户名 *</label>
                                    <input
                                        type="text"
                                        value={form.username}
                                        onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                                        className="input"
                                        placeholder="admin"
                                        autoComplete="off"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-navy-700 mb-1.5">
                                        密码 {mode === 'edit' && <span className="text-navy-400 font-normal">（留空不修改）</span>}
                                        {mode === 'create' && ' *'}
                                    </label>
                                    <input
                                        type="password"
                                        value={form.password}
                                        onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                                        className="input"
                                        placeholder={mode === 'edit' ? '留空则不修改密码' : '至少 8 位'}
                                        autoComplete="new-password"
                                        minLength={mode === 'create' ? 8 : undefined}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-navy-700 mb-1.5">邮箱（可选）</label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                                        className="input"
                                        placeholder="admin@example.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-navy-700 mb-1.5">角色</label>
                                    <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} className="input">
                                        <option value="admin">管理员</option>
                                        <option value="superadmin">超级管理员</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="submit" className="btn-primary" disabled={saving}>
                                    {saving ? '保存中...' : mode === 'create' ? '创建账号' : '保存修改'}
                                </button>
                                <button type="button" onClick={() => setMode(null)} className="btn-ghost">取消</button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Accounts Table */}
                <div className="card border border-navy-100 overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-navy-400">
                            <div className="w-6 h-6 border-2 border-cta-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            加载中...
                        </div>
                    ) : accounts.length === 0 ? (
                        <div className="p-8 text-center text-navy-400">暂无管理员账号</div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-navy-100 bg-navy-50">
                                    <th className="text-left px-5 py-3 font-semibold text-navy-600 text-xs uppercase tracking-wider">用户名</th>
                                    <th className="text-left px-5 py-3 font-semibold text-navy-600 text-xs uppercase tracking-wider">邮箱</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600 text-xs uppercase tracking-wider">角色</th>
                                    <th className="text-left px-4 py-3 font-semibold text-navy-600 text-xs uppercase tracking-wider">创建时间</th>
                                    <th className="px-4 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-navy-50">
                                {accounts.map(acc => (
                                    <tr key={acc.id} className="hover:bg-navy-50/50 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-cta-100 flex items-center justify-center text-cta-600 font-semibold text-xs flex-shrink-0">
                                                    {acc.username[0].toUpperCase()}
                                                </div>
                                                <span className="font-medium text-navy-900">{acc.username}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-navy-500">{acc.email || <span className="text-navy-300">—</span>}</td>
                                        <td className="px-4 py-4">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${acc.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-cta-100 text-cta-700'}`}>
                                                {ROLE_LABELS[acc.role] || acc.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-navy-400 text-xs">
                                            {new Date(acc.createdAt).toLocaleDateString('zh-CN')}
                                        </td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2 justify-end">
                                                <button
                                                    onClick={() => openEdit(acc)}
                                                    className="text-xs text-navy-500 hover:text-cta-600 transition-colors px-2 py-1 rounded hover:bg-cta-50"
                                                >
                                                    编辑
                                                </button>
                                                {accounts.length > 1 && (
                                                    deleteId === acc.id ? (
                                                        <div className="flex items-center gap-1">
                                                            <button onClick={() => handleDelete(acc.id)} className="text-xs text-danger-600 font-medium px-2 py-1 rounded hover:bg-danger-50">
                                                                确认删除
                                                            </button>
                                                            <button onClick={() => setDeleteId(null)} className="text-xs text-navy-400 px-2 py-1">
                                                                取消
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => setDeleteId(acc.id)}
                                                            className="text-xs text-navy-400 hover:text-danger-500 transition-colors px-2 py-1 rounded hover:bg-danger-50"
                                                        >
                                                            删除
                                                        </button>
                                                    )
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <p className="text-xs text-navy-400 mt-4">
                    💡 密码经 bcrypt 加密（12轮）不可逆存储，安全可靠。至少保留一个管理员账号。
                </p>
            </div>

            {/* Delete Confirm Overlay */}
            {deleteId !== null && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
                        <h3 className="text-base font-semibold text-navy-900 mb-2">确认删除账号？</h3>
                        <p className="text-sm text-navy-500 mb-5">该操作不可撤销，被删除后无法恢复。</p>
                        <div className="flex gap-3">
                            <button onClick={() => handleDelete(deleteId)} className="btn-primary bg-danger-600 hover:bg-danger-700 flex-1">删除</button>
                            <button onClick={() => setDeleteId(null)} className="btn-ghost flex-1">取消</button>
                        </div>
                    </div>
                </div>
            )}
        </AdminShell>
    );
}
