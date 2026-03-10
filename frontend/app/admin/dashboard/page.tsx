'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type DashboardData } from '@/lib/api';

export default function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('admin_token') || '';
        adminApi.getDashboard(token)
            .then(setData)
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const stats = data?.stats;

    const cards = stats ? [
        {
            label: '解决方案',
            total: stats.solutions.total,
            published: stats.solutions.published,
            draft: stats.solutions.draft,
            href: '/admin/solutions',
            color: 'from-cta-500 to-cta-600',
            icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            ),
        },
        {
            label: '案例研究',
            total: stats.cases.total,
            published: stats.cases.published,
            draft: stats.cases.draft,
            href: '/admin/cases',
            color: 'from-indigo-500 to-indigo-600',
            icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            ),
        },
        {
            label: '新闻资讯',
            total: stats.news.total,
            published: stats.news.published,
            draft: stats.news.draft,
            href: '/admin/news',
            color: 'from-violet-500 to-violet-600',
            icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6V7.5z" />
            ),
        },
        {
            label: '频道',
            total: stats.channels,
            published: stats.channels,
            draft: 0,
            href: '/admin/channels',
            color: 'from-amber-500 to-amber-600',
            icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
            ),
        },
    ] : [];

    const quickActions = [
        { label: '新建解决方案', href: '/admin/solutions/new', color: 'btn-primary' },
        { label: '新建案例', href: '/admin/cases/new', color: 'btn-secondary' },
        { label: '新建新闻', href: '/admin/news/new', color: 'btn-secondary' },
        { label: '管理标签', href: '/admin/tags', color: 'btn-outline' },
    ];

    return (
        <AdminShell>
            <div className="max-w-screen-xl">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-h2 text-navy-900">仪表盘</h1>
                    <p className="text-navy-500 mt-1">
                        {new Date().toLocaleDateString('zh-CN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                {/* Stats cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                    {loading ? (
                        [1, 2, 3, 4].map(i => <div key={i} className="skeleton h-36 rounded-2xl" />)
                    ) : (
                        cards.map((card) => (
                            <Link key={card.label} href={card.href} className="card p-6 border border-navy-100 group">
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                            {card.icon}
                                        </svg>
                                    </div>
                                    <svg className="w-4 h-4 text-navy-300 group-hover:text-cta-500 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                    </svg>
                                </div>
                                <div className="text-3xl font-bold text-navy-900 mb-1">{card.total}</div>
                                <div className="text-sm text-navy-500 mb-3">{card.label}</div>
                                {card.draft > 0 && (
                                    <div className="flex items-center gap-3 text-xs">
                                        <span className="flex items-center gap-1 text-success-600">
                                            <span className="w-1.5 h-1.5 bg-success-500 rounded-full" />
                                            {card.published} 已发布
                                        </span>
                                        <span className="flex items-center gap-1 text-amber-600">
                                            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                                            {card.draft} 草稿
                                        </span>
                                    </div>
                                )}
                            </Link>
                        ))
                    )}
                </div>

                {/* Quick actions + Recent activity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Quick actions */}
                    <div className="card p-6 border border-navy-100">
                        <h2 className="text-sm font-semibold text-navy-700 mb-4 uppercase tracking-wider">
                            快速操作
                        </h2>
                        <div className="space-y-2">
                            {quickActions.map((action) => (
                                <Link
                                    key={action.href}
                                    href={action.href}
                                    className={`${action.color} w-full justify-start text-sm`}
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                    </svg>
                                    {action.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Recent solutions */}
                    <div className="lg:col-span-2 card p-6 border border-navy-100">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-sm font-semibold text-navy-700 uppercase tracking-wider">
                                最近内容
                            </h2>
                            <Link href="/admin/solutions" className="text-xs text-cta-500 hover:text-cta-600">
                                查看全部
                            </Link>
                        </div>

                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map(i => <div key={i} className="skeleton h-12 rounded-xl" />)}
                            </div>
                        ) : data?.recent && (
                            <div className="space-y-2">
                                {[
                                    ...data.recent.solutions.map(r => ({ ...r, type: '方案' })),
                                    ...data.recent.cases.map(r => ({ ...r, type: '案例' })),
                                    ...data.recent.news.map(r => ({ ...r, type: '新闻' })),
                                ]
                                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                                    .slice(0, 8)
                                    .map((item, i) => (
                                        <div key={`${item.type}-${item.id}-${i}`} className="flex items-center gap-3 py-2 border-b border-navy-50 last:border-0">
                                            <span className="tag-neutral text-xs flex-shrink-0">{item.type}</span>
                                            <span className="text-sm text-navy-700 flex-1 line-clamp-1">{item.title}</span>
                                            <span className={item.status === 'published' ? 'status-published' : 'status-draft'}>
                                                {item.status === 'published' ? '已发布' : '草稿'}
                                            </span>
                                            <span className="text-xs text-navy-400 flex-shrink-0">
                                                {new Date(item.createdAt).toLocaleDateString('zh-CN')}
                                            </span>
                                        </div>
                                    ))
                                }
                                {[...data.recent.solutions, ...data.recent.cases, ...data.recent.news].length === 0 && (
                                    <p className="text-sm text-navy-400 text-center py-8">
                                        暂无内容，开始创建吧！
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminShell>
    );
}
