'use client';

import { useState } from 'react';
import Link from 'next/link';

// Phase 55: new sidebar types
interface SolutionPreview {
    id: number;
    slug: string;
    title: string;
    coverImage?: string | null;
}

interface SidebarCaseItem {
    id: number;
    slug: string;
    title: string;
    coverImage?: string | null;
    summary?: string | null;
}

interface SidebarProductItem {
    id: number;
    slug: string;
    name: string;
    model: string;
    coverImage?: string | null;
    summary?: string | null;
}

interface Props {
    /** Top section: related solutions list (replaces old "news") */
    relatedSolutions: SolutionPreview[];
    /** Bottom Tab: related cases */
    cases: SidebarCaseItem[];
    /** Bottom Tab: related products (Phase 55) */
    products: SidebarProductItem[];
    apiBaseUrl: string;
}

function resolveImg(src: string | undefined | null, base: string): string {
    if (!src) return '';
    if (src.startsWith('http')) return src;
    return `${base}${src}`;
}

export default function SolutionSidebar({ relatedSolutions, cases, products, apiBaseUrl }: Props) {
    const hasCases = cases.length > 0;
    const hasProducts = products.length > 0;
    const hasRelated = relatedSolutions.length > 0;

    // Default tab: cases (or products if no cases)
    const [activeTab, setActiveTab] = useState<'cases' | 'products'>(hasCases ? 'cases' : 'products');
    const tabItems = activeTab === 'cases' ? cases : products;

    return (
        <div className="space-y-4">
            {/* ═══ A. TOP: 相关方案列表（替换原新闻） ═══ */}
            {hasRelated && (
                <div className="bg-white border border-slate-200 rounded-[2rem] p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                            <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mr-2.5 animate-pulse" />
                            <span className="text-[13px] font-black text-blue-600 uppercase tracking-wide">解决方案</span>
                        </div>
                        <Link
                            href="/solutions"
                            className="text-[11px] font-semibold text-slate-400 hover:text-blue-600 transition-colors duration-200"
                        >
                            更多 →
                        </Link>
                    </div>

                    {/* Solutions list — DEL-AI-2026-02 hover style */}
                    <div className="flex flex-col space-y-1.5">
                        {relatedSolutions.map((sol, i) => (
                            <Link
                                key={sol.id}
                                href={`/solutions/${sol.slug}`}
                                className={`
                                    flex items-center space-x-3 p-2.5 rounded-xl
                                    transition-all duration-300
                                    bg-slate-50 text-slate-600
                                    hover:bg-blue-600 hover:text-white hover:translate-x-1
                                    group
                                `}
                            >
                                <span className="text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-lg bg-slate-200/50 group-hover:bg-white/20 text-slate-400 group-hover:text-white/80 flex-shrink-0 transition-colors duration-300">
                                    {i + 1}
                                </span>
                                <span className="text-[13px] font-bold tracking-tight truncate leading-tight">
                                    {sol.title}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* ═══ B. BOTTOM TAB: 相关案例 / 相关产品 ═══ */}
            {(hasCases || hasProducts) && (
                <>
                    {/* Tab selector — only show tabs if both types exist */}
                    {hasCases && hasProducts && (
                        <div className="bg-slate-200/40 p-1.5 rounded-2xl border border-slate-200/60 shadow-inner flex">
                            <button
                                onClick={() => setActiveTab('cases')}
                                className={`flex-1 py-2.5 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'cases'
                                    ? 'bg-white text-slate-900 shadow-md -translate-y-px'
                                    : 'text-slate-400 hover:text-blue-600'
                                    }`}
                            >
                                相关案例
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

                    {/* Only cases */}
                    {hasCases && !hasProducts && (
                        <div className="bg-white border border-slate-200 rounded-2xl px-4 pt-3 pb-2">
                            <div className="flex items-center mb-3">
                                <div className="w-2 h-2 rounded-full bg-blue-600 mr-2 animate-pulse" />
                                <span className="text-[12px] font-black text-blue-600 uppercase tracking-wide">相关案例</span>
                            </div>
                        </div>
                    )}

                    {/* Only products */}
                    {hasProducts && !hasCases && (
                        <div className="bg-white border border-slate-200 rounded-2xl px-4 pt-3 pb-2">
                            <div className="flex items-center mb-3">
                                <div className="w-2 h-2 rounded-full bg-blue-600 mr-2 animate-pulse" />
                                <span className="text-[12px] font-black text-blue-600 uppercase tracking-wide">相关产品</span>
                            </div>
                        </div>
                    )}

                    {/* Card list — DEL-AI-2026-02 hover style */}
                    <div className="flex flex-col gap-3">
                        {tabItems.map((item) => {
                            const isCaseItem = activeTab === 'cases';
                            const caseItem = item as SidebarCaseItem;
                            const prodItem = item as SidebarProductItem;
                            const href = isCaseItem ? `/cases/${caseItem.slug}` : `/products/${prodItem.slug}`;
                            const coverImage = item.coverImage;
                            const label = isCaseItem ? caseItem.title : prodItem.name;
                            const sublabel = isCaseItem ? 'Case Study' : `型号 ${prodItem.model}`;

                            return (
                                <Link
                                    key={item.id}
                                    href={href}
                                    className="group flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-2xl transition-all duration-500 hover:border-blue-500 hover:shadow-2xl hover:-translate-y-1"
                                >
                                    {coverImage ? (
                                        <div className="w-20 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100">
                                            <img
                                                src={resolveImg(coverImage, apiBaseUrl)}
                                                alt={label}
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
                                            {sublabel}
                                        </p>
                                        <h4 className="text-slate-900 font-bold text-[13px] leading-snug line-clamp-2 group-hover:text-blue-900 transition-colors duration-300">
                                            {label}
                                        </h4>
                                    </div>
                                </Link>
                            );
                        })}

                        {tabItems.length === 0 && (
                            <p className="text-center text-slate-400 text-sm py-6">暂无内容</p>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
