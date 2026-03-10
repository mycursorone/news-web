'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api';

export default function AdminLoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [checking, setChecking] = useState(true);

    // Check if already logged in
    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            adminApi.me(token)
                .then(() => router.replace('/admin/dashboard'))
                .catch(() => { localStorage.removeItem('admin_token'); })
                .finally(() => setChecking(false));
        } else {
            setChecking(false);
        }
    }, [router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username || !password) { setError('请填写用户名和密码'); return; }
        setLoading(true);
        setError('');

        try {
            const res = await adminApi.login(username, password);
            localStorage.setItem('admin_token', res.token);
            localStorage.setItem('admin_user', JSON.stringify(res.user));
            router.replace('/admin/dashboard');
        } catch (err: any) {
            setError(err.status === 401 ? '用户名或密码错误' : '登录失败，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    if (checking) return null;

    return (
        <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-cta-500/20 rounded-full blur-[120px]" />
                <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-cta-400/10 rounded-full blur-[100px]" />
            </div>

            <div className="relative w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8 animate-fade-in">
                    <div className="w-16 h-16 rounded-2xl gradient-cta flex items-center justify-center mx-auto mb-4 shadow-elevated">
                        <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-white">NAS Portal CMS</h1>
                    <p className="text-navy-400 text-sm mt-1">内容管理系统</p>
                </div>

                {/* Login Card */}
                <div className="glass-card p-8 animate-fade-in-up">
                    <h2 className="text-xl font-bold text-navy-900 mb-6">管理员登录</h2>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1.5">
                                用户名
                            </label>
                            <input
                                id="admin-username"
                                type="text"
                                autoComplete="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="输入管理员用户名"
                                className="input"
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1.5">
                                密码
                            </label>
                            <input
                                id="admin-password"
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="输入密码"
                                className="input"
                                disabled={loading}
                            />
                        </div>

                        {error && (
                            <div className="p-3 rounded-xl bg-danger-50 border border-danger-200 flex items-center gap-2 text-sm text-danger-600 animate-scale-in">
                                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                                </svg>
                                {error}
                            </div>
                        )}

                        <button
                            id="admin-login-btn"
                            type="submit"
                            className="btn-primary w-full py-3 mt-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center gap-2 justify-center">
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    登录中...
                                </span>
                            ) : '登录'}
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-navy-600 mt-6">
                    仅供授权管理员访问
                </p>
            </div>
        </div>
    );
}
