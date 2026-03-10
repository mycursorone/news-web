import Link from 'next/link';
import ScrollSpy from '@/components/public/ScrollSpy';
import FaqVisualSync from '@/components/public/FaqVisualSync';

// ── Types ─────────────────────────────────────────────────────────────────────
interface BreadcrumbItem {
    label: string;
    href?: string;
}

interface MetaItem {
    icon?: 'calendar' | 'eye';
    label: string;
    href?: string;
}

/** 频道/分类 badge（仅解决方案需要） */
interface ChannelBadge {
    label: string;
    href: string;
}

interface ArticleDetailLayoutProps {
    /** JSON-LD script 内容 */
    jsonLdItems?: any[];
    /** 面包屑导航路径 */
    breadcrumbs: BreadcrumbItem[];
    /** 右侧 meta 信息（日期、浏览量等） */
    metaItems?: MetaItem[];
    /** 频道/分类 badge（可选） */
    channelBadge?: ChannelBadge;
    /** H1 标题 */
    title: string;
    /** 章节目录（左侧 ScrollSpy） */
    outline: { id: string; title: string; level: number }[];
    /** 文章 HTML 正文 */
    contentHtml?: string | null;
    /** FAQ 数据 */
    faqs?: any[];
    /** 右侧边栏插槽 */
    sidebar?: React.ReactNode;
    /** 底部插槽（底部链接、返回按钮等） */
    footer?: React.ReactNode;
    /** 正文前置插槽（摘要卡、封面图等） */
    contentHeader?: React.ReactNode;
}

// ── SVG Icons ─────────────────────────────────────────────────────────────────
function CalendarIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
        </svg>
    );
}

function EyeIcon() {
    return (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
    );
}

const ICON_MAP = { calendar: CalendarIcon, eye: EyeIcon };

// ── Component ─────────────────────────────────────────────────────────────────
export default function ArticleDetailLayout({
    jsonLdItems,
    breadcrumbs,
    metaItems,
    channelBadge,
    title,
    outline,
    contentHtml,
    faqs,
    sidebar,
    footer,
    contentHeader,
}: ArticleDetailLayoutProps) {
    return (
        <>
            {/* JSON-LD */}
            {jsonLdItems && jsonLdItems.length > 0 && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdItems) }}
                />
            )}

            {/* ── Sticky Header ──────────────────────────────────────────── */}
            <section className="sticky top-[var(--nav-height)] z-40 transition-all duration-300">
                <div className="bg-slate-50/95 backdrop-blur-xl shadow-sm">
                    <div className="max-w-[1600px] mx-auto px-6 lg:px-8 pt-2.5 pb-2.5 border-b border-slate-200/80">
                        {/* Row 1: 面包屑（左） + Meta（右） */}
                        <div className="flex items-center justify-between mb-1">
                            <div className="breadcrumb">
                                {breadcrumbs.map((bc, i) => (
                                    <span key={i}>
                                        {i > 0 && <span className="separator">/</span>}
                                        {bc.href ? (
                                            <a href={bc.href}>{bc.label}</a>
                                        ) : (
                                            <span className="text-slate-800 font-medium">{bc.label}</span>
                                        )}
                                    </span>
                                ))}
                            </div>
                            {metaItems && metaItems.length > 0 && (
                                <div className="flex items-center gap-5 text-xs text-slate-400">
                                    {metaItems.map((m, i) => {
                                        const IconComp = m.icon ? ICON_MAP[m.icon] : null;
                                        const inner = (
                                            <span key={i} className="flex items-center gap-1.5">
                                                {IconComp && <IconComp />}
                                                {m.label}
                                            </span>
                                        );
                                        if (m.href) {
                                            return (
                                                <Link key={i} href={m.href}
                                                    className="flex items-center gap-1.5 text-blue-500 hover:text-blue-700 font-semibold transition-colors">
                                                    {IconComp && <IconComp />}
                                                    {m.label}
                                                </Link>
                                            );
                                        }
                                        return inner;
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Row 2: 频道标签 + H1 标题同行 */}
                        <div className="flex items-center justify-center gap-3">
                            {channelBadge && (
                                <Link
                                    href={channelBadge.href}
                                    className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold border border-blue-100 hover:bg-blue-100 transition-colors flex-shrink-0"
                                >
                                    {channelBadge.label}
                                </Link>
                            )}
                            <h1 className="text-2xl lg:text-3xl font-black text-slate-900 leading-tight tracking-tight text-center">
                                {title}
                            </h1>
                        </div>
                    </div>
                </div>
                {/* 24px 分隔留白区 — 页面真实背景色 */}
                <div className="h-6 bg-[var(--bg-primary)]" />
            </section>

            {/* ── 三栏布局 ──────────────────────────────────────────────── */}
            <div className="max-w-[1600px] mx-auto px-6 lg:px-8 pb-6">
                <div className="lg:flex gap-6">
                    {/* 左侧：ScrollSpy 导航 */}
                    {outline.length > 0 && (
                        <aside className="hidden lg:block w-56 flex-shrink-0">
                            <div className="sticky top-[180px]">
                                <ScrollSpy outline={outline} />
                            </div>
                        </aside>
                    )}

                    {/* 中间：文章正文 */}
                    <article className="flex-1 min-w-0">
                        {contentHeader}
                        {contentHtml ? (
                            <div
                                className="prose-nas"
                                dangerouslySetInnerHTML={{ __html: contentHtml }}
                            />
                        ) : (
                            <div className="text-center py-20 text-slate-400">
                                <p>内容正在编辑中...</p>
                            </div>
                        )}
                        <FaqVisualSync faqs={faqs ?? []} />
                    </article>

                    {/* 右侧：侧边栏（插槽） */}
                    {sidebar && (
                        <aside className="hidden lg:block w-80 flex-shrink-0">
                            <div className="sticky top-[180px] max-h-[calc(100vh-194px)] overflow-y-auto pr-1 custom-scrollbar">
                                {sidebar}
                            </div>
                        </aside>
                    )}
                </div>
            </div>

            {/* ── 底部 ──────────────────────────────────────────────────── */}
            {footer}
        </>
    );
}
