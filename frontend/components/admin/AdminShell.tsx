'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api';

type NavItem = {
    label: string;
    href?: string;
    icon?: React.ReactNode;
    children?: { label: string; href: string }[];
};

type NavGroup = {
    groupLabel: string;
    items: NavItem[];
};

const navGroups: NavGroup[] = [
    {
        groupLabel: '工作台',
        items: [
            {
                label: '仪表盘',
                href: '/admin/dashboard',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                ),
            },
        ]
    },
    {
        groupLabel: '内容管理',
        items: [
            {
                label: '解决方案',
                href: '/admin/solutions',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                ),
            },
            {
                label: '案例',
                href: '/admin/cases',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                ),
            },
            {
                label: '产品',
                href: '/admin/products',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                ),
            },
            {
                label: '新闻管理',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6V7.5z" />
                ),
                children: [
                    { label: '新闻列表', href: '/admin/news' },
                    { label: '新闻分类', href: '/admin/news-channels' },
                ]
            },
        ]
    },
    {
        groupLabel: '架构与配置',
        items: [
            {
                label: '频道',
                href: '/admin/channels',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                ),
            },
            {
                label: '标签',
                href: '/admin/tags',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                ),
            },
            {
                label: '侧边栏配置',
                href: '/admin/sidebar',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
                ),
            },
        ]
    },
    {
        groupLabel: '系统与运维',
        items: [
            {
                label: 'SEO 检查',
                href: '/admin/seo',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                ),
            },
            {
                label: '配置与资产',
                href: '/admin/seo-assets',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
                ),
            },
            {
                label: '重定向',
                href: '/admin/redirects',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
                ),
            },
            {
                label: '账号管理',
                href: '/admin/accounts',
                icon: (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                ),
            },
        ]
    }
];

interface AdminShellProps {
    children: React.ReactNode;
}

export default function AdminShell({ children }: AdminShellProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState<{ username: string } | null>(null);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});

    const toggleSubmenu = (label: string) => {
        setExpandedMenus(prev => ({ ...prev, [label]: !prev[label] }));
        if (sidebarCollapsed) setSidebarCollapsed(false);
    };

    // Auto-expand the correct submenu when landing on a page
    useEffect(() => {
        navGroups.forEach(group => {
            group.items.forEach(item => {
                if (item.children) {
                    const hasActiveChild = item.children.some(child => pathname === child.href || pathname?.startsWith(child.href + '/'));
                    if (hasActiveChild) {
                        setExpandedMenus(prev => ({ ...prev, [item.label]: true }));
                    }
                }
            });
        });
    }, [pathname]);

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (!token) {
            router.replace('/admin/login');
            return;
        }
        adminApi.me(token)
            .then((u) => setUser(u))
            .catch(() => {
                localStorage.removeItem('admin_token');
                router.replace('/admin/login');
            });
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        router.replace('/admin/login');
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-navy-50 flex items-center justify-center">
                <div className="flex items-center gap-3 text-navy-500">
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span>验证中...</span>
                </div>
            </div>
        );
    }

    const isActive = (href?: string) => {
        if (!href) return false;
        return pathname === href || pathname?.startsWith(href + '/');
    };

    const getActiveLabel = () => {
        let activeLabel = '';
        navGroups.forEach(group => {
            group.items.forEach(item => {
                if (item.href && isActive(item.href)) activeLabel = item.label;
                if (item.children) {
                    item.children.forEach(child => {
                        if (isActive(child.href)) activeLabel = child.label;
                    });
                }
            });
        });
        return activeLabel;
    };
    const activeLabel = getActiveLabel();

    return (
        <div className="min-h-screen bg-[var(--bg-secondary)] flex">
            {/* ─── Sidebar ─────────────────────────────────── */}
            <aside className={`fixed inset-y-0 left-0 z-50 bg-navy-950 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-[var(--sidebar-width)]'
                }`}>
                {/* Logo */}
                <div className="flex items-center justify-between px-4 py-5 border-b border-navy-800">
                    {!sidebarCollapsed && (
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl gradient-cta flex items-center justify-center flex-shrink-0">
                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <div>
                                <div className="text-sm font-bold text-white">NAS CMS</div>
                                <div className="text-xs text-navy-500">管理后台</div>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="p-1.5 rounded-lg text-navy-400 hover:text-white hover:bg-navy-800 transition-colors flex-shrink-0"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            {sidebarCollapsed ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Nav items */}
                <nav className="flex-1 py-4 overflow-y-auto">
                    {navGroups.map((group, groupIdx) => (
                        <div key={group.groupLabel} className={groupIdx > 0 ? "mt-6" : ""}>
                            {!sidebarCollapsed && (
                                <div className="px-5 mb-2 text-[10px] font-bold tracking-wider text-navy-500/70 uppercase">
                                    {group.groupLabel}
                                </div>
                            )}
                            <ul className="space-y-1 px-2">
                                {group.items.map((item) => {
                                    const isParentActive = item.href ? isActive(item.href) : (item.children && item.children.some(c => isActive(c.href)));
                                    const isExpanded = expandedMenus[item.label] || false;

                                    if (item.children) {
                                        return (
                                            <li key={item.label}>
                                                <button
                                                    onClick={() => toggleSubmenu(item.label)}
                                                    title={sidebarCollapsed ? item.label : undefined}
                                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${isParentActive
                                                            ? 'bg-cta-500/10 text-cta-300 font-medium'
                                                            : 'text-navy-400 hover:bg-navy-800 hover:text-white'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <svg className={`w-5 h-5 flex-shrink-0 ${isParentActive ? 'text-cta-400' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                            {item.icon}
                                                        </svg>
                                                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                                                    </div>
                                                    {!sidebarCollapsed && (
                                                        <svg className={`w-4 h-4 flex-shrink-0 text-navy-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                                                        </svg>
                                                    )}
                                                </button>
                                                {/* Submenu */}
                                                {!sidebarCollapsed && isExpanded && (
                                                    <ul className="mt-1 space-y-1 pl-11 pr-2 animate-in slide-in-from-top-2 fade-in duration-200">
                                                        {item.children.map(child => {
                                                            const childActive = isActive(child.href);
                                                            return (
                                                                <li key={child.href}>
                                                                    <Link
                                                                        href={child.href}
                                                                        className={`block px-3 py-2 rounded-lg text-xs transition-colors ${childActive
                                                                                ? 'bg-cta-500/20 text-cta-300 font-semibold'
                                                                                : 'text-navy-400 hover:bg-navy-800 hover:text-white'
                                                                            }`}
                                                                    >
                                                                        {child.label}
                                                                    </Link>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                )}
                                            </li>
                                        );
                                    }

                                    return (
                                        <li key={item.href || item.label}>
                                            <Link
                                                href={item.href!}
                                                title={sidebarCollapsed ? item.label : undefined}
                                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${isParentActive
                                                        ? 'bg-cta-500/20 text-cta-300 font-medium'
                                                        : 'text-navy-400 hover:bg-navy-800 hover:text-white'
                                                    }`}
                                            >
                                                <svg className={`w-5 h-5 flex-shrink-0 ${isParentActive ? 'text-cta-400' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                    {item.icon}
                                                </svg>
                                                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                {/* User */}
                <div className="border-t border-navy-800 p-3">
                    {!sidebarCollapsed ? (
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-navy-700 flex items-center justify-center flex-shrink-0">
                                <span className="text-sm font-bold text-navy-300">
                                    {user.username.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium text-white truncate">{user.username}</div>
                                <div className="text-xs text-navy-500">管理员</div>
                            </div>
                            <button
                                onClick={handleLogout}
                                title="退出登录"
                                className="p-1.5 rounded-lg text-navy-400 hover:text-danger-400 hover:bg-danger-900/30 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                                </svg>
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={handleLogout}
                            title="退出登录"
                            className="w-full flex items-center justify-center p-2 rounded-lg text-navy-400 hover:text-danger-400 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                            </svg>
                        </button>
                    )}
                </div>
            </aside>

            {/* ─── Main Content ─────────────────────────────── */}
            <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-[var(--sidebar-width)]'
                }`}>
                {/* Topbar */}
                <header className="admin-topbar glass-nav sticky top-0 z-40 flex items-center px-4 gap-4 shadow-sm border-b border-slate-200/60">
                    <div className="flex-1 flex items-center gap-1.5 text-[11px] text-navy-500">
                        {activeLabel && (
                            <>
                                <span>CMS / </span>
                                <span className="text-navy-800 font-bold">
                                    {activeLabel}
                                </span>
                            </>
                        )}
                    </div>

                    {/* Quick links */}
                    <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 px-2 py-1 rounded bg-slate-100/50 hover:bg-slate-200/50 text-[11px] font-medium text-slate-600 transition-colors"
                    >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                        </svg>
                        预览前台
                    </a>
                </header>

                {/* Page content */}
                <main className="flex-1 p-2 lg:px-5 lg:py-3 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}
