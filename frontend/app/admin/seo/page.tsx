'use client';

import { useState, useEffect } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, type SeoPage, type SeoResult, type SeoCheckItem, type SystemSeoAsset } from '@/lib/api';

// ─── Score ring component ─────────────────────────────────────────────────────
function ScoreRing({ score, maxScore }: { score: number; maxScore: number }) {
    const pct = Math.round((score / maxScore) * 100);
    const radius = 30;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;
    const color = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';

    return (
        <div className="relative inline-flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90">
                <circle cx="40" cy="40" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="5" />
                <circle
                    cx="40" cy="40" r={radius} fill="none"
                    stroke={color} strokeWidth="5" strokeLinecap="round"
                    strokeDasharray={circumference} strokeDashoffset={offset}
                    className="transition-all duration-1000 ease-out"
                />
            </svg>
            <div className="absolute flex flex-col items-center">
                <span className="text-xl font-black" style={{ color }}>{pct}</span>
                <span className="text-[9px] text-slate-400 font-medium">/ 100</span>
            </div>
        </div>
    );
}

// ─── Status icon ──────────────────────────────────────────────────────────────
function StatusIcon({ status }: { status: SeoCheckItem['status'] }) {
    if (status === 'pass') return <span className="text-lg">✅</span>;
    if (status === 'warn') return <span className="text-lg">⚠️</span>;
    return <span className="text-lg">❌</span>;
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SeoCheckPage() {
    const [pages, setPages] = useState<SeoPage[]>([]);
    const [siteBaseUrl, setSiteBaseUrl] = useState('');
    const [editUrl, setEditUrl] = useState('');
    const [selectedPath, setSelectedPath] = useState('');
    const [result, setResult] = useState<SeoResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Fix Modal State
    const [fixModalVisible, setFixModalVisible] = useState(false);
    const [fixType, setFixType] = useState<'meta' | 'image-alt' | 'h1-downgrade' | 'heading-hierarchy' | 'solution_advanced_schema' | null>(null);
    const [fixItem, setFixItem] = useState<SeoCheckItem | null>(null);
    const [metaTitle, setMetaTitle] = useState('');
    const [metaDescription, setMetaDescription] = useState('');
    const [imageAlts, setImageAlts] = useState<{ src: string, alt: string }[]>([]);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    // Advanced Schema State
    const [targetAudience, setTargetAudience] = useState('');
    const [faqs, setFaqs] = useState<{ q: string, a: string }[]>([]);
    const [globalAssets, setGlobalAssets] = useState<SystemSeoAsset[]>([]);
    const [selectedAssetIds, setSelectedAssetIds] = useState<number[]>([]);

    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (!token) return;
        adminApi.getSeoPages(token).then(data => {
            setPages(data.pages);
            setSiteBaseUrl(data.siteBaseUrl);
            setEditUrl(data.siteBaseUrl);
        }).catch(() => { });
    }, []);

    const handleSaveUrl = async () => {
        const token = localStorage.getItem('admin_token');
        if (!token || !editUrl.trim()) return;
        setSaving(true);
        try {
            const res = await adminApi.updateSeoSettings(token, editUrl.trim());
            setSiteBaseUrl(res.siteBaseUrl);
            setEditUrl(res.siteBaseUrl);
        } catch { setError('保存失败'); }
        setSaving(false);
    };

    const handleCheck = async (path?: string) => {
        const token = localStorage.getItem('admin_token');
        const checkPath = path || selectedPath;
        if (!token || !checkPath) return;
        setLoading(true);
        setError('');
        setResult(null);
        try {
            const res = await adminApi.runSeoCheck(token, checkPath);
            setResult(res);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'SEO 检查失败');
        }
        setLoading(false);
    };

    const handleFixClick = async (check: SeoCheckItem) => {
        const activePage = pages.find(p => p.path === selectedPath);
        if (!activePage) return;

        if (activePage.type === 'hub') {
            alert('这是站点门面聚合页 (Hub Page)，由框架源码及系统基础配置渲染生成 \n\n🔒 为保障系统安全，不支持数据库一键直修。 \n\n💡 建议方案：\n1. 要求开发修改对应的 page.tsx 源码中 <title> 或 json-ld，或\n2. 前往“系统配置”面板编辑元数据');
            return;
        }

        const token = localStorage.getItem('admin_token');
        if (!token) return;

        setFixItem(check);
        setSaving(true);

        if (check.id === 'title' || check.id === 'meta_description' || check.id === 'og_tags') {
            setFixType('meta');
            setMetaTitle('');
            setMetaDescription('');
            try {
                if (activePage.type === 'solution') {
                    const data = await adminApi.getSolution(token, activePage.id);
                    setMetaTitle(data.metaTitle || '');
                    setMetaDescription(data.metaDescription || '');
                } else if (activePage.type === 'case') {
                    const data = await adminApi.getCase(token, activePage.id);
                    setMetaTitle(data.metaTitle || '');
                    setMetaDescription(data.metaDescription || '');
                } else if (activePage.type === 'news') {
                    const data = await adminApi.getNewsItem(token, activePage.id);
                    setMetaTitle(data.metaTitle || '');
                    setMetaDescription(data.metaDescription || '');
                }
            } catch (e) { }
            setFixModalVisible(true);
        } else if (check.id === 'img_alt') {
            setFixType('image-alt');
            setImageAlts([]);
            try {
                let html = '';
                if (activePage.type === 'solution') {
                    const data = await adminApi.getSolution(token, activePage.id);
                    html = data.contentHtml || '';
                } else if (activePage.type === 'case') {
                    const data = await adminApi.getCase(token, activePage.id);
                    html = data.contentHtml || '';
                } else if (activePage.type === 'news') {
                    const data = await adminApi.getNewsItem(token, activePage.id);
                    html = data.contentHtml || '';
                }
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                const imgs = Array.from(doc.querySelectorAll('img'));
                const list = imgs.map(img => ({
                    src: img.getAttribute('src') || '',
                    alt: img.getAttribute('alt') || '',
                })).filter(img => !img.alt || img.alt.includes('\\') || img.alt.includes('C:'));
                setImageAlts(list);
            } catch (e) { }
            setFixModalVisible(true);
        } else if (check.id === 'h1_unique') {
            setFixType('h1-downgrade');
            setFixModalVisible(true);
        } else if (check.id === 'heading_hierarchy') {
            setFixType('heading-hierarchy');
            setFixModalVisible(true);
        } else if (check.id === 'json_ld' || check.fixAction === 'solution_advanced_schema') {
            setFixType('solution_advanced_schema');
            setTargetAudience('');
            setFaqs([{ q: '', a: '' }]); // Start with one empty slot
            try {
                if (activePage.type === 'solution') {
                    const data = await adminApi.getSolution(token, activePage.id);
                    setTargetAudience(data.targetAudience || '');
                    if (data.faqJson && Array.isArray(data.faqJson) && data.faqJson.length > 0) {
                        setFaqs(data.faqJson);
                    }
                }
                const [assetsRes, mappingsRes] = await Promise.all([
                    adminApi.getSeoAssets(token),
                    adminApi.getSeoMappings(token, selectedPath)
                ]);
                setGlobalAssets(assetsRes);
                setSelectedAssetIds(mappingsRes.map(m => m.id));
            } catch (e) { }
            setFixModalVisible(true);
        } else {
            // 跳转至编辑器修复
            window.open(`/admin/${activePage.type}s/${activePage.id}/edit`, '_blank');
        }
        setSaving(false);
    };

    const submitFix = async () => {
        const token = localStorage.getItem('admin_token');
        if (!token) return;
        setSaving(true);
        try {
            let payload: any = {};
            if (fixType === 'meta') {
                payload = { metaTitle, metaDescription };
            } else if (fixType === 'image-alt') {
                payload = { imageAlts };
            }

            if (fixType === 'solution_advanced_schema') {
                // Save Mappings first
                await adminApi.saveSeoMappings(token, selectedPath, selectedAssetIds);

                // Only perform fixSeoIssue for solutions
                const activePage = pages.find(p => p.path === selectedPath);
                if (activePage && activePage.type === 'solution') {
                    payload = {
                        targetAudience,
                        faqJson: faqs.filter(f => f.q.trim() && f.a.trim())
                    };
                    await adminApi.fixSeoIssue(token, selectedPath, fixType, payload);
                }
            } else {
                await adminApi.fixSeoIssue(token, selectedPath, fixType!, payload);
            }

            setFixModalVisible(false);
            handleCheck();
        } catch (err: unknown) {
            alert(err instanceof Error ? err.message : '修复失败');
        }
        setSaving(false);
    };

    // Group pages by type
    const groupedPages: Record<string, SeoPage[]> = {};
    pages.forEach(p => {
        const label = p.type === 'hub' ? '🔰 系统级聚合门面 (Hub Pages)' : p.type === 'solution' ? '解决方案' : p.type === 'case' ? '案例' : '新闻';
        if (!groupedPages[label]) groupedPages[label] = [];
        groupedPages[label].push(p);
    });

    return (
        <AdminShell>
            <div className="max-w-[1400px] mx-auto xl:grid xl:grid-cols-12 gap-6 items-start">

                {/* 👇 左栏：控制与总览面板 (固定悬浮) 👇 */}
                <div className="xl:col-span-3 xl:sticky xl:top-6 space-y-5 mb-8 xl:mb-0 max-h-screen overflow-y-auto no-scrollbar pb-6">
                    {/* Title */}
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">SEO 检查与诊断</h1>
                        <p className="text-sm text-slate-500 mt-1">检测页面的 SEO 优化状况并提供极速修复功能，确保绝佳机器可读性。</p>
                    </div>

                    {/* Site URL Config */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">站点地址 (URL Base)</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={editUrl}
                                onChange={e => setEditUrl(e.target.value)}
                                placeholder="如: http://192.168.3.6"
                                className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button
                                onClick={handleSaveUrl}
                                disabled={saving || editUrl === siteBaseUrl}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${editUrl !== siteBaseUrl
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    }`}
                            >
                                {saving ? '保存中' : '更新地址'}
                            </button>
                        </div>
                        {siteBaseUrl && editUrl === siteBaseUrl && (
                            <p className="text-xs text-slate-400 mt-2 truncate" title={siteBaseUrl}>当前：{siteBaseUrl}</p>
                        )}
                    </div>

                    {/* Page Selector + Check Button */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">选择目标页面</label>
                        <div className="flex flex-col gap-3">
                            <select
                                value={selectedPath}
                                onChange={e => setSelectedPath(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none"
                            >
                                <option value="">-- 请下拉选择需要检查的文章 --</option>
                                {Object.entries(groupedPages).map(([group, items]) => (
                                    <optgroup key={group} label={group}>
                                        {items.map(p => (
                                            <option key={p.path} value={p.path}>
                                                {p.title}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </select>
                            <button
                                onClick={() => handleCheck()}
                                disabled={loading || !selectedPath}
                                className={`w-full py-3 rounded-xl text-sm font-bold transition-all flex justify-center items-center gap-2 ${selectedPath && !loading
                                    ? 'gradient-cta text-white shadow-md hover:shadow-lg hover:-translate-y-px'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                    }`}
                            >
                                {loading ? (
                                    <>
                                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                        </svg>
                                        多线程扫描中...
                                    </>
                                ) : '一键开始检查'}
                            </button>
                        </div>
                    </div>

                    {/* Score Overview */}
                    {result && (
                        <div className="bg-slate-900 text-white rounded-2xl p-3.5 shadow-xl relative overflow-hidden">
                            <div className="absolute -top-10 -right-10 w-28 h-28 bg-blue-500/20 blur-3xl rounded-full"></div>
                            <div className="flex flex-row items-center gap-3 relative z-10">
                                <ScoreRing score={result.score} maxScore={result.maxScore} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-col gap-1 text-[10px] font-bold mb-2">
                                        <span className="flex items-center gap-1.5 border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 rounded-md text-emerald-400">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                                            优良 {result.checks.filter(c => c.status === 'pass').length}
                                        </span>
                                        <span className="flex items-center gap-1.5 border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 rounded-md text-amber-400">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                                            警告 {result.checks.filter(c => c.status === 'warn').length}
                                        </span>
                                        <span className="flex items-center gap-1.5 border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 rounded-md text-rose-400">
                                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]" />
                                            失败 {result.checks.filter(c => c.status === 'fail').length}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-slate-500 font-mono bg-black/30 px-1.5 py-1 rounded truncate" title={result.url}>{result.url}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 👇 右栏：明细流水线与报错处理 (自适应宽度展平) 👇 */}
                <div className="xl:col-span-9 space-y-6">
                    {/* Error Msg */}
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 rounded-r-2xl p-5 text-sm text-red-700 shadow-sm">
                            <span className="font-bold block mb-1">检查被意外中断</span>
                            {error}
                        </div>
                    )}

                    {/* Results: Check Items list only, without the overhead header */}
                    {result && (
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <h3 className="text-base font-black text-slate-800 tracking-tight">内容机器可读性诊断明细</h3>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white border border-slate-200 px-2 py-1 rounded">System Auditing Logs</span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {result.checks.map(check => (
                                    <div key={check.id} className="flex flex-col gap-4 px-5 py-4 hover:bg-slate-50/50 transition-colors">
                                        <div className="flex items-start gap-4">
                                            <div className="mt-0.5">
                                                <StatusIcon status={check.status} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <span className="text-sm font-bold text-slate-800">{check.name}</span>
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${check.status === 'pass' ? 'bg-green-50 text-green-600' :
                                                        check.status === 'warn' ? 'bg-amber-50 text-amber-600' :
                                                            'bg-red-50 text-red-600'
                                                        }`}>
                                                        {check.score}/{check.maxScore}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-500">{check.message}</p>
                                                {check.detail && (
                                                    check.id === 'heading_hierarchy' ? (
                                                        <details className="mt-3 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden group">
                                                            <summary className="px-4 py-3 text-sm font-bold text-slate-700 cursor-pointer hover:bg-slate-100 flex items-center justify-between outline-none list-none">
                                                                <span>查看真实 Heading 层级分布树状图</span>
                                                                <svg className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                                </svg>
                                                            </summary>
                                                            <div className="p-4 bg-white border-t border-slate-100 overflow-x-auto max-h-[400px] overflow-y-auto">
                                                                <pre className="text-xs text-slate-700 font-mono leading-relaxed m-0 whitespace-pre">
                                                                    {(() => {
                                                                        try {
                                                                            return JSON.parse(check.detail).outline || check.detail;
                                                                        } catch (e) {
                                                                            return check.detail;
                                                                        }
                                                                    })()}
                                                                </pre>
                                                            </div>
                                                        </details>
                                                    ) : check.id === 'json_ld' || check.detail.includes('{') ? (
                                                        <details className="mt-3 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden group">
                                                            <summary className="px-4 py-3 text-sm font-bold text-slate-700 cursor-pointer hover:bg-slate-100 flex items-center justify-between outline-none list-none">
                                                                <span className="flex items-center gap-2">
                                                                    <span className="text-slate-400 font-mono">{"{ }"}</span> 查看 JSON 数据明细
                                                                </span>
                                                                <svg className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                                                </svg>
                                                            </summary>
                                                            <div className="bg-[#0d1117] border-t border-slate-800 shadow-inner">
                                                                <div className="px-4 py-2.5 bg-slate-800/80 border-b border-slate-700/80 flex items-center gap-2">
                                                                    <div className="flex gap-1.5">
                                                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                                                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                                                                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600"></div>
                                                                    </div>
                                                                    <span className="text-[11px] font-bold text-slate-400 font-mono ml-2">source.json</span>
                                                                </div>
                                                                <div className="p-4 overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
                                                                    <pre className="text-[13px] text-emerald-400 font-mono leading-relaxed m-0">
                                                                        <code>{check.detail}</code>
                                                                    </pre>
                                                                </div>
                                                            </div>
                                                        </details>
                                                    ) : (
                                                        <p className="text-sm text-slate-400 mt-2 bg-slate-50 p-3 rounded-lg border border-slate-100" title={check.detail}>
                                                            {check.detail}
                                                        </p>
                                                    )
                                                )}
                                                {check.id === 'json_ld' ? (
                                                    <div className="mt-3 flex items-start justify-between gap-4 bg-purple-50/50 border border-purple-100 rounded-xl p-4">
                                                        <div className="flex items-start gap-2">
                                                            <span className="text-lg flex-shrink-0 mt-px">⚙️</span>
                                                            <div className="space-y-1">
                                                                <p className="text-xs font-bold text-purple-900">结构化管控 (JSON CRUD) & 全局挂载</p>
                                                                <p className="text-xs text-purple-700 leading-relaxed whitespace-pre-wrap">
                                                                    {check.suggestion || '原位修改本页高阶实体，或下拉勾挂全局复用 SEO 资产（杜绝隐藏内容惩罚）。'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => handleFixClick(check)}
                                                            disabled={saving}
                                                            className={`flex-shrink-0 text-xs font-bold py-1.5 px-4 rounded-full shadow-sm transition-colors ${pages.find(p => p.path === selectedPath)?.type === 'hub'
                                                                ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                                                : 'text-white bg-purple-600 hover:bg-purple-700'
                                                                }`}
                                                        >
                                                            {pages.find(p => p.path === selectedPath)?.type === 'hub' ? '💡 源码运维' : '🛠 结构数据管理'}
                                                        </button>
                                                    </div>
                                                ) : check.suggestion && check.status !== 'pass' && (
                                                    <div className="mt-3 flex items-start justify-between gap-4 bg-blue-50/50 border border-blue-100 rounded-xl p-4">
                                                        <div className="flex items-start gap-2">
                                                            <span className="text-lg flex-shrink-0 mt-px">💡</span>
                                                            <div className="space-y-1">
                                                                <p className="text-xs font-bold text-blue-900">修复建议</p>
                                                                <p className="text-xs text-blue-700 leading-relaxed whitespace-pre-wrap">{check.suggestion}</p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => handleFixClick(check)}
                                                            disabled={saving}
                                                            className={`flex-shrink-0 text-xs font-bold py-1.5 px-4 rounded-full shadow-sm transition-colors ${pages.find(p => p.path === selectedPath)?.type === 'hub'
                                                                ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                                                                : 'text-white bg-blue-600 hover:bg-blue-700'
                                                                }`}
                                                        >
                                                            {pages.find(p => p.path === selectedPath)?.type === 'hub'
                                                                ? '💡 源码运维'
                                                                : (check.id === 'h1_unique' || check.id === 'img_alt' || check.id === 'title' || check.id === 'meta_description' || check.id === 'og_tags' || check.id === 'heading_hierarchy'
                                                                    ? '🛠 立即修复' : '✏️ 去编辑器修改')
                                                            }
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Empty state */}
                    {!result && !loading && !error && (
                        <div className="border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-3xl p-16 text-center flex flex-col items-center justify-center min-h-[500px]">
                            <div className="w-20 h-20 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6">
                                <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" />
                                </svg>
                            </div>
                            <p className="text-xl font-black text-slate-800 tracking-tight">等待检查使命</p>
                            <p className="text-sm text-slate-500 mt-2 max-w-sm">请在左侧主控面板中指定您需要深入摸底优化的文章并启动诊断。</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Fix Modal */}
            {fixModalVisible && fixItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                🛠 修复 {fixItem.name}
                            </h3>
                            <button onClick={() => setFixModalVisible(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto w-full">
                            {fixType === 'meta' && (
                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">
                                            Meta Title 标题
                                            <span className={`float-right text-xs font-normal ${metaTitle.length >= 10 && metaTitle.length <= 70 ? 'text-green-500' : 'text-red-500'}`}>
                                                {metaTitle.length} 字符 (建议 10-70)
                                            </span>
                                        </label>
                                        <input
                                            value={metaTitle}
                                            onChange={e => setMetaTitle(e.target.value)}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="请输入包含关键词的页面标题"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">
                                            Meta Description 描述
                                            <span className={`float-right text-xs font-normal ${metaDescription.length >= 50 && metaDescription.length <= 160 ? 'text-green-500' : 'text-red-500'}`}>
                                                {metaDescription.length} 字符 (建议 50-160)
                                            </span>
                                        </label>
                                        <textarea
                                            value={metaDescription}
                                            onChange={e => setMetaDescription(e.target.value)}
                                            rows={4}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="请输入用一句话概述页面核心内容的文本"
                                        />
                                    </div>
                                </div>
                            )}

                            {fixType === 'image-alt' && (
                                <div className="space-y-4">
                                    <p className="text-sm text-slate-500 mb-4 whitespace-pre-wrap leading-relaxed bg-amber-50 rounded-lg p-3 text-amber-800 border-amber-100 border">
                                        共发现 {imageAlts.length} 张缺失 Alt 文本或使用错乱路径的图片。请为其补充与业务相关的描述。
                                    </p>
                                    <div className="space-y-4">
                                        {imageAlts.length === 0 ? (
                                            <div className="text-center py-8 text-sm text-slate-400">检查期间似乎暂无图片需要修复。</div>
                                        ) : imageAlts.map((img, idx) => (
                                            <div key={idx} className="flex gap-4 items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                                                <div
                                                    className="w-20 h-20 rounded bg-slate-200 overflow-hidden flex-shrink-0 flex items-center justify-center relative cursor-zoom-in group ring-2 ring-transparent hover:ring-blue-500 transition-all"
                                                    onClick={() => setPreviewImage(img.src)}
                                                >
                                                    <img src={img.src} alt="预览" className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform" />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                                                        <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 drop-shadow-md transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                                        </svg>
                                                    </div>
                                                </div>
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-xs text-slate-400 truncate w-full max-w-[300px]" title={img.src}>{img.src.split('/').pop()}</p>
                                                        <span className={`text-xs font-bold ${img.alt.length > 0 && img.alt.length <= 125 ? 'text-green-500' : 'text-red-500'}`}>
                                                            {img.alt.length} 字符 {img.alt.length > 125 ? '(过长)' : img.alt.length === 0 ? '(未填)' : ''}
                                                        </span>
                                                    </div>
                                                    <input
                                                        value={img.alt}
                                                        onChange={e => setImageAlts(imageAlts.map((im, i) => i === idx ? { ...im, alt: e.target.value } : im))}
                                                        className={`w-full px-4 py-2 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${img.alt.length === 0 || img.alt.length > 125 ? 'border-red-300' : 'border-slate-200'}`}
                                                        placeholder="请填写图片描述 (建议 1-125 字符)"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {fixType === 'solution_advanced_schema' && (
                                <div className="space-y-6">
                                    <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
                                        <div className="flex gap-3 mb-2">
                                            <span className="text-xl">🚀</span>
                                            <h4 className="font-bold text-amber-800 text-sm">全局挂载 & 高级结构化数据控制</h4>
                                        </div>
                                        <p className="text-xs text-amber-700 leading-relaxed">
                                            对当前网页绑定全局的图谱资产映射 (支持所有类型)，并注入局部结构化数据 (仅限解决方案)。
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">💎 共享知识库挂载 (继承全站公共资产)</label>
                                        <p className="text-[11px] text-slate-500 mb-3 whitespace-pre-wrap">在这里勾选的公共 FAQ 问答，将被安全合规地在当前网页底部展现，并转化为专属结构化数据，绝无隐藏作弊风险。</p>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {globalAssets.map(asset => (
                                                <label key={asset.id} className="flex items-center gap-2 bg-slate-50 p-2.5 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100">
                                                    <input
                                                        type="checkbox"
                                                        className="w-4 h-4 text-purple-600 rounded border-slate-300 focus:ring-purple-500"
                                                        checked={selectedAssetIds.includes(asset.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) setSelectedAssetIds(prev => [...prev, asset.id]);
                                                            else setSelectedAssetIds(prev => prev.filter(id => id !== asset.id));
                                                        }}
                                                    />
                                                    <span className="text-sm font-medium text-slate-800 truncate">{asset.name}</span>
                                                    <span className="text-[10px] bg-slate-200 px-1 rounded text-slate-500 uppercase">{asset.type}</span>
                                                </label>
                                            ))}
                                            {globalAssets.length === 0 && (
                                                <div className="col-span-full py-2 text-xs text-slate-400">尚未创建任何全局 SEO 资产。</div>
                                            )}
                                        </div>
                                    </div>

                                    {pages.find(p => p.path === selectedPath)?.type !== 'solution' && (
                                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mt-4">
                                            <p className="text-sm font-bold text-slate-700 mb-1">💡 为什么只有挂载选项？</p>
                                            <p className="text-xs text-slate-500 leading-relaxed">
                                                当前您正在编辑的是<strong>非解决方案类型</strong>的网页（如案例实战或资讯）。此类文章的结构化数据将隐式继承您上方勾选的全局资产。若您需要为该内容添加独特长尾问题的 FAQ 问答面板或配置 Service (业务实体) 的目标受众画像，请前往「解决方案」模型中进行操作。
                                            </p>
                                        </div>
                                    )}

                                    {pages.find(p => p.path === selectedPath)?.type === 'solution' && (
                                        <>
                                            <hr className="border-slate-100" />
                                            <div>
                                                <label className="block text-sm font-bold text-slate-700 mb-1">🎯 目标受众 (Target Audience)</label>
                                                <input
                                                    value={targetAudience}
                                                    onChange={e => setTargetAudience(e.target.value)}
                                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    placeholder="例: 高教机房运营者, 跨国企业网络部..."
                                                />
                                                <p className="text-[11px] text-slate-400 mt-1">补全 `Service` 实体内的受众字段</p>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold text-slate-700 mb-2">💬 常见问题与回答库 (FAQPage)</label>
                                                <div className="space-y-3">
                                                    {faqs.map((faq, idx) => (
                                                        <div key={idx} className="relative bg-slate-50 p-3 rounded-lg border border-slate-200 group">
                                                            <button type="button" onClick={() => setFaqs(prev => prev.filter((_, i) => i !== idx))} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 opacity-50 group-hover:opacity-100 transition-opacity">
                                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                            </button>
                                                            <input
                                                                value={faq.q}
                                                                onChange={e => {
                                                                    const n = [...faqs];
                                                                    n[idx].q = e.target.value;
                                                                    setFaqs(n);
                                                                }}
                                                                className="w-full px-3 py-1.5 mb-2 bg-white border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                                placeholder="Q: 用户可能搜索的痛点/问题文本..."
                                                            />
                                                            <textarea
                                                                value={faq.a}
                                                                onChange={e => {
                                                                    const n = [...faqs];
                                                                    n[idx].a = e.target.value;
                                                                    setFaqs(n);
                                                                }}
                                                                rows={2}
                                                                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                                                                placeholder="A: 对应的专业解答内容 (需如实与文章正文相符)..."
                                                            />
                                                        </div>
                                                    ))}
                                                    <button
                                                        onClick={() => setFaqs(prev => [...prev, { q: '', a: '' }])}
                                                        className="w-full py-2 border-2 border-dashed border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 text-xs font-bold transition-colors"
                                                    >
                                                        + 添加一组问答
                                                    </button>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {fixType === 'h1-downgrade' && (
                                <div className="text-center py-6 space-y-4">
                                    <div className="mx-auto w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-4">
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                        </svg>
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-800">确认批量将正文中的 H1 降为 H2？</h4>
                                    <p className="text-sm text-slate-500 px-8 text-center leading-relaxed">
                                        系统检测到正文内部包含 H1 标签（通常是 DOCX 原稿导入导致）。<br />
                                        继续操作将会安全地将其批量替换为 H2（二级标题），<br />从而符合“整个页面只能存在一个 H1”的标准。
                                    </p>
                                </div>
                            )}

                            {fixType === 'heading-hierarchy' && (
                                <div className="text-center py-6 space-y-4">
                                    <div className="mx-auto w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h13M3 8h9m-9 4h6m-6 4h3m3-12l4-4m0 0l4 4m-4-4v12" />
                                        </svg>
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-800">确认平滑修正标题层级 (Heading Hierarchy)？</h4>
                                    <p className="text-sm text-slate-500 px-8 text-center leading-relaxed">
                                        系统检测到正文中存在标题跳级的问题（例如，H2 内容块下方直接跟随了 H4 标题，缺失了 H3 结构）。<br />
                                        继续操作将会由程序自动贯穿整篇文档，对所有错误跳跃的标题等级作 <b>“安全拉平降级与逐级补全”</b> 处理。<br />此操作不影响原始文字内容，仅修复源代码标题标签顺位，极大有利于 SEO 收录。
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={() => setFixModalVisible(false)}
                                className="px-5 py-2 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                            >
                                取消
                            </button>
                            <button
                                onClick={submitFix}
                                disabled={saving}
                                className="px-5 py-2 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all flex items-center gap-2"
                            >
                                {saving ? '保存中...' : '提交修复保存'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Lightbox / Preview Modal */}
            {previewImage && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm cursor-zoom-out"
                    onClick={() => setPreviewImage(null)}
                >
                    <div className="relative max-w-[90vw] max-h-[90vh] object-contain flex items-center justify-center">
                        <img
                            src={previewImage}
                            alt="全屏预览"
                            className="max-w-full max-h-[90vh] rounded shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <button
                            className="absolute -top-12 right-0 text-white hover:text-slate-300 text-3xl font-light"
                            onClick={() => setPreviewImage(null)}
                        >
                            &times;
                        </button>
                    </div>
                </div>
            )}
        </AdminShell>
    );
}
