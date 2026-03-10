'use client';

import { useState } from 'react';
import Link from 'next/link';

interface SidebarCase {
    id: number;
    title: string;
    slug: string;
    coverImage?: string | null;
}
interface SidebarSolution {
    id: number;
    title: string;
    slug: string;
    coverImage?: string | null;
}
interface SidebarProduct {
    id: number;
    name: string;
    model?: string;
    slug: string;
    coverImage?: string | null;
}

interface Props {
    sidebarCases?: SidebarCase[];
    sidebarSolutions?: SidebarSolution[];
    sidebarProducts?: SidebarProduct[];
    currentCaseSlug?: string;
    apiBaseUrl?: string;
}

function resolveImg(src: string | null | undefined, base: string): string {
    if (!src) return '';
    return src.startsWith('http') ? src : `${base}${src}`;
}

export default function CaseSidebar({
    sidebarCases = [],
    sidebarSolutions = [],
    sidebarProducts = [],
    currentCaseSlug,
    apiBaseUrl = '',
}: Props) {
    const hasCases = sidebarCases.length > 0;
    const hasSolutions = sidebarSolutions.length > 0;
    const hasProducts = sidebarProducts.length > 0;

    // Bottom tab: solutions OR products
    const [activeTab, setActiveTab] = useState<'solutions' | 'products'>(
        hasSolutions ? 'solutions' : 'products'
    );

    return (
        <div className="space-y-4">
            {/* ═══ A. TOP: 相关案例列表 ═══ */}
            {hasCases && (
                <div className="bg-white border border-slate-200 rounded-[2rem] p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mr-2.5 animate-pulse" />
                            <span className="text-[13px] font-black text-blue-600 uppercase tracking-wide">相关案例</span>
                        </div>
                        <Link
                            href="/cases"
                            className="text-[11px] font-semibold text-slate-400 hover:text-blue-600 transition-colors duration-200"
                        >
                            更多 →
                        </Link>
                    </div>
                    <div className="flex flex-col space-y-1.5">
                        {sidebarCases.map((c, i) => (
                            <Link
                                key={c.id}
                                href={`/cases/${c.slug}`}
                                className={`
                                    flex items-center space-x-3 p-2.5 rounded-xl
                                    transition-all duration-300
                                    group
                                    ${c.slug === currentCaseSlug
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-slate-50 text-slate-600 hover:bg-blue-600 hover:text-white hover:translate-x-1'
                                    }
                                `}
                            >
                                <span className={`text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-lg flex-shrink-0 transition-colors duration-300
                                    ${c.slug === currentCaseSlug
                                        ? 'bg-white/20 text-white/80'
                                        : 'bg-slate-200/50 text-slate-400 group-hover:bg-white/20 group-hover:text-white/80'
                                    }`}>
                                    {i + 1}
                                </span>
                                <span className="text-[13px] font-bold tracking-tight truncate leading-tight">
                                    {c.title}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* ═══ B. BOTTOM TAB: 解决方案 / 产品 ═══ */}
            {(hasSolutions || hasProducts) && (
                <>
                    {/* Tab selector */}
                    {hasSolutions && hasProducts && (
                        <div className="bg-slate-200/40 p-1.5 rounded-2xl border border-slate-200/60 shadow-inner flex">
                            <button
                                onClick={() => setActiveTab('solutions')}
                                className={`flex-1 py-2.5 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'solutions'
                                    ? 'bg-white text-slate-900 shadow-md -translate-y-px'
                                    : 'text-slate-400 hover:text-blue-600'
                                    }`}
                            >
                                解决方案
                            </button>
                            <button
                                onClick={() => setActiveTab('products')}
                                className={`flex-1 py-2.5 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'products'
                                    ? 'bg-white text-slate-900 shadow-md -translate-y-px'
                                    : 'text-slate-400 hover:text-blue-600'
                                    }`}
                            >
                                相关产品
                            </button>
                        </div>
                    )}

                    {/* Only solutions header */}
                    {hasSolutions && !hasProducts && (
                        <div className="bg-white border border-slate-200 rounded-2xl px-4 pt-3 pb-2">
                            <div className="flex items-center mb-3">
                                <div className="w-2 h-2 rounded-full bg-blue-600 mr-2 animate-pulse" />
                                <span className="text-[12px] font-black text-blue-600 uppercase tracking-wide">解决方案</span>
                            </div>
                        </div>
                    )}

                    {/* Only products header */}
                    {hasProducts && !hasSolutions && (
                        <div className="bg-white border border-slate-200 rounded-2xl px-4 pt-3 pb-2">
                            <div className="flex items-center mb-3">
                                <div className="w-2 h-2 rounded-full bg-blue-600 mr-2 animate-pulse" />
                                <span className="text-[12px] font-black text-blue-600 uppercase tracking-wide">相关产品</span>
                            </div>
                        </div>
                    )}

                    {/* Card list — same style as SolutionSidebar */}
                    <div className="flex flex-col gap-3">
                        {activeTab === 'solutions' && hasSolutions && sidebarSolutions.map(sol => (
                            <Link
                                key={sol.id}
                                href={`/solutions/${sol.slug}`}
                                className="group flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-2xl transition-all duration-500 hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1"
                            >
                                {sol.coverImage ? (
                                    <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
                                        <img
                                            src={resolveImg(sol.coverImage, apiBaseUrl)}
                                            alt={sol.title}
                                            className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-20 h-16 rounded-xl flex-shrink-0 bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="text-[9px] font-black uppercase text-blue-600 mb-1 group-hover:text-blue-700">Solution</p>
                                    <h4 className="text-slate-900 font-bold text-[13px] leading-snug line-clamp-2 group-hover:text-blue-900 transition-colors duration-300">
                                        {sol.title}
                                    </h4>
                                </div>
                            </Link>
                        ))}

                        {activeTab === 'products' && hasProducts && sidebarProducts.map(prod => (
                            <Link
                                key={prod.id}
                                href={`/products/${prod.slug}`}
                                className="group flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-2xl transition-all duration-500 hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1"
                            >
                                {prod.coverImage ? (
                                    <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
                                        <img
                                            src={resolveImg(prod.coverImage, apiBaseUrl)}
                                            alt={prod.name}
                                            className="w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-20 h-16 rounded-xl flex-shrink-0 bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-blue-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="text-[9px] font-black uppercase text-blue-600 mb-1 group-hover:text-blue-700">
                                        {prod.model ? `型号 ${prod.model}` : 'Product'}
                                    </p>
                                    <h4 className="text-slate-900 font-bold text-[13px] leading-snug line-clamp-2 group-hover:text-blue-900 transition-colors duration-300">
                                        {prod.name}
                                    </h4>
                                </div>
                            </Link>
                        ))}

                        {((activeTab === 'solutions' && !hasSolutions) || (activeTab === 'products' && !hasProducts)) && (
                            <p className="text-center text-slate-400 text-sm py-6">暂无内容</p>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
