'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const footerLinks = {
    solutions: [
        { label: '国产超融合备份', href: '/solutions?channel=hci-backup' },
        { label: '医疗影像存储', href: '/solutions?channel=medical-imaging' },
        { label: '制造业数据管理', href: '/solutions?channel=manufacturing' },
        { label: '教育科研存储', href: '/solutions?channel=education' },
    ],
    resources: [
        { label: '案例研究', href: '/cases' },
        { label: '行业新闻', href: '/news' },
    ],
};

export default function Footer() {
    const pathname = usePathname();

    // Don't render footer on admin routes
    if (pathname?.startsWith('/admin')) return null;

    return (
        <footer className="bg-navy-950 text-white mt-auto">
            {/* Top gradient line */}
            <div className="h-1 gradient-cta" />

            <div className="section-container py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl gradient-cta flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <div>
                                <div className="font-bold text-lg">NAS Solutions</div>
                                <div className="text-xs text-navy-400">存储与备份行业方案</div>
                            </div>
                        </div>
                        <p className="text-navy-400 text-sm leading-relaxed">
                            面向企业级用户的 NAS 存储解决方案，帮助您构建安全、可靠、高效的数据基础设施。
                        </p>
                    </div>

                    {/* Solutions */}
                    <div>
                        <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                            解决方案
                        </h3>
                        <ul className="space-y-3">
                            {footerLinks.solutions.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-navy-400 hover:text-cta-300 transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                            资源中心
                        </h3>
                        <ul className="space-y-3">
                            {footerLinks.resources.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-navy-400 hover:text-cta-300 transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact / Newsletter */}
                    <div>
                        <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                            联系我们
                        </h3>
                        <p className="text-sm text-navy-400 mb-4">
                            获取最新的存储解决方案与行业资讯
                        </p>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                placeholder="your@email.com"
                                className="flex-1 px-3 py-2 rounded-lg bg-navy-900 border border-navy-700 text-sm text-white placeholder:text-navy-500 focus:outline-none focus:border-cta-500 transition-colors"
                            />
                            <button className="px-4 py-2 rounded-lg gradient-cta text-sm font-semibold text-white hover:opacity-90 transition-opacity">
                                订阅
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="mt-12 pt-8 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-navy-500">
                        © {new Date().getFullYear()} NAS Solutions Portal. All rights reserved.
                    </p>
                    <div className="flex items-center gap-4 text-xs text-navy-500">
                        <Link href="/sitemap.xml" className="hover:text-navy-300 transition-colors">Sitemap</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
