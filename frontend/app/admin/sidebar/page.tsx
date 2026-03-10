'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import CoverImageUpload from '@/components/admin/editor/CoverImageUpload';
import { adminApi, type Solution, type CasePreview, type Product } from '@/lib/api';

// ── Types ─────────────────────────────────────────────────────────────────────
interface SolutionSidebarConfig {
    caseSortRule: string; caseManualIds: number[]; caseLimit: number;
    newsSortRule: string; newsLimit: number;
    productSortRule: string; productManualIds: number[]; productLimit: number;
    solutionManualIds: number[]; solutionLimit: number;
}
interface CaseSidebarConfig {
    caseSortRule: string; caseManualIds: number[]; caseLimit: number;
    solutionSortRule: string; solutionManualIds: number[]; solutionLimit: number;
    productSortRule: string; productManualIds: number[]; productLimit: number;
}

const DEFAULT_SOL_CFG: SolutionSidebarConfig = {
    caseSortRule: 'latest', caseManualIds: [], caseLimit: 4,
    newsSortRule: 'latest', newsLimit: 4,
    productSortRule: 'manual', productManualIds: [], productLimit: 4,
    solutionManualIds: [], solutionLimit: 4,
};
const DEFAULT_CASE_CFG: CaseSidebarConfig = {
    caseSortRule: 'latest', caseManualIds: [], caseLimit: 4,
    solutionSortRule: 'latest', solutionManualIds: [], solutionLimit: 3,
    productSortRule: 'manual', productManualIds: [], productLimit: 3,
};

// ── ManualSelectorPanel ────────────────────────────────────────────────────────
function ManualSelectorPanel({
    title, description, selectedIds, availableItems, onAdd, onRemove, onMove,
}: {
    title: string; description?: string;
    selectedIds: number[];
    availableItems: { id: number; label: string }[];
    onAdd: (id: number) => void; onRemove: (id: number) => void;
    onMove: (index: number, dir: 'up' | 'down') => void;
}) {
    const selectedItems = selectedIds.map(id => availableItems.find(i => i.id === id)).filter(Boolean) as { id: number; label: string }[];
    const remaining = availableItems.filter(i => !selectedIds.includes(i.id));
    return (
        <div className="card p-6">
            <h2 className="text-lg font-semibold text-navy-800 mb-1">{title}</h2>
            {description && <p className="text-sm text-navy-500 mb-4">{description}</p>}
            {!description && <div className="mb-4" />}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                    <h3 className="text-sm font-semibold text-navy-600 uppercase tracking-wider mb-3">
                        已选 <span className="ml-1 tag-neutral text-xs">{selectedItems.length}</span>
                    </h3>
                    {selectedItems.length === 0 ? (
                        <p className="text-navy-400 text-sm text-center py-8 border-2 border-dashed border-navy-100 rounded-xl">从右侧点击"+"添加</p>
                    ) : (
                        <div className="space-y-2">
                            {selectedItems.map((item, index) => (
                                <div key={item.id} className="flex items-center gap-2 p-3 rounded-xl bg-navy-50 border border-navy-100">
                                    <span className="text-xs text-navy-400 w-5 shrink-0">{index + 1}</span>
                                    <span className="flex-1 text-sm text-navy-800 truncate">{item.label}</span>
                                    <button onClick={() => onMove(index, 'up')} disabled={index === 0} className="p-1 rounded hover:bg-navy-200 disabled:opacity-30 transition-colors text-xs">↑</button>
                                    <button onClick={() => onMove(index, 'down')} disabled={index === selectedItems.length - 1} className="p-1 rounded hover:bg-navy-200 disabled:opacity-30 transition-colors text-xs">↓</button>
                                    <button onClick={() => onRemove(item.id)} className="p-1 rounded text-red-500 hover:bg-red-50 transition-colors text-xs">✕</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div>
                    <h3 className="text-sm font-semibold text-navy-600 uppercase tracking-wider mb-3">
                        可选 <span className="ml-1 tag-neutral text-xs">{remaining.length}</span>
                    </h3>
                    {remaining.length === 0 ? (
                        <p className="text-navy-400 text-sm text-center py-8 border-2 border-dashed border-navy-100 rounded-xl">全部已选</p>
                    ) : (
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                            {remaining.map(item => (
                                <button key={item.id} onClick={() => onAdd(item.id)}
                                    className="w-full text-left flex items-center gap-2 p-3 rounded-xl border border-navy-100 hover:border-cta-300 hover:bg-cta-50 transition-colors">
                                    <span className="text-cta-600 font-bold">+</span>
                                    <span className="flex-1 text-sm text-navy-800 truncate">{item.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function AdminSidebarPage() {
    const [tab, setTab] = useState<'solution' | 'case'>('solution');

    // Solution sidebar state
    const [solutions, setSolutions] = useState<Solution[]>([]);
    const [allSolutions, setAllSolutions] = useState<Solution[]>([]);
    const [selectedSolutionId, setSelectedSolutionId] = useState<number | null>(null);
    const [solConfig, setSolConfig] = useState<SolutionSidebarConfig>(DEFAULT_SOL_CFG);
    const [allCases, setAllCases] = useState<any[]>([]);
    const [allProducts, setAllProducts] = useState<Product[]>([]);

    // Case sidebar state
    const [caseList, setCaseList] = useState<any[]>([]);
    const [selectedCaseId, setSelectedCaseId] = useState<number | null>(null);
    const [caseCfg, setCaseCfg] = useState<CaseSidebarConfig>(DEFAULT_CASE_CFG);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [loadError, setLoadError] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('admin_token') || '';
        adminApi.getSolutions(token, { page: 1, limit: 200 } as any)
            .then(d => { setSolutions(d.items); setAllSolutions(d.items); })
            .catch(err => setLoadError(`加载解决方案失败：${err?.message || '请检查登录状态'}`));
        adminApi.getProducts(token, { page: 1 })
            .then(d => setAllProducts(d.items))
            .catch(err => console.error('[Sidebar] getProducts failed:', err));
        adminApi.getCases(token, { limit: 200 } as any)
            .then(d => setCaseList(d.items as any))
            .catch(() => { });
    }, []);

    // ── Solution Sidebar ─────────────────────────────────────────────────────
    const loadSolSidebar = useCallback(async (solutionId: number) => {
        setLoading(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const [sidebarData, casesData] = await Promise.all([
                adminApi.getSidebarConfig(token, solutionId),
                adminApi.getCases(token, { limit: 200 } as any),
            ]);
            setSolConfig({
                caseSortRule: sidebarData.caseSortRule || 'latest',
                caseManualIds: sidebarData.caseManualIds || [],
                caseLimit: sidebarData.caseLimit ?? 4,
                newsLimit: sidebarData.newsLimit ?? 4,
                newsSortRule: sidebarData.newsSortRule || 'latest',
                productSortRule: sidebarData.productSortRule || 'manual',
                productManualIds: sidebarData.productManualIds || [],
                productLimit: sidebarData.productLimit ?? 4,
                solutionManualIds: sidebarData.solutionManualIds || [],
                solutionLimit: sidebarData.solutionLimit ?? 4,
            });
            setAllCases(casesData.items as any);
        } catch { }
        setLoading(false);
    }, []);

    const handleSolutionChange = (id: number) => {
        setSelectedSolutionId(id); setSolConfig(DEFAULT_SOL_CFG);
        loadSolSidebar(id);
    };

    const makeSolAdder = (field: 'caseManualIds' | 'productManualIds' | 'solutionManualIds') => (id: number) =>
        setSolConfig(prev => ({ ...prev, [field]: [...prev[field], id] }));
    const makeSolRemover = (field: 'caseManualIds' | 'productManualIds' | 'solutionManualIds') => (id: number) =>
        setSolConfig(prev => ({ ...prev, [field]: prev[field].filter(x => x !== id) }));
    const makeSolMover = (field: 'caseManualIds' | 'productManualIds' | 'solutionManualIds') => (index: number, dir: 'up' | 'down') =>
        setSolConfig(prev => {
            const ids = [...prev[field]];
            const si = dir === 'up' ? index - 1 : index + 1;
            if (si < 0 || si >= ids.length) return prev;
            [ids[index], ids[si]] = [ids[si], ids[index]];
            return { ...prev, [field]: ids };
        });

    const handleSolSave = async () => {
        if (!selectedSolutionId) return;
        setSaving(true); setMessage('');
        const token = localStorage.getItem('admin_token') || '';
        try { await adminApi.saveSidebarConfig(token, selectedSolutionId, solConfig as any); setMessage('保存成功 ✓'); }
        catch { setMessage('保存失败'); }
        setSaving(false); setTimeout(() => setMessage(''), 3000);
    };

    // ── Case Sidebar ──────────────────────────────────────────────────────────
    const loadCaseSidebar = useCallback(async (caseId: number) => {
        setLoading(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const data = await (adminApi as any).getCaseSidebarConfig(token, caseId);
            setCaseCfg({
                caseSortRule: data.caseSortRule || 'latest',
                caseManualIds: data.caseManualIds || [],
                caseLimit: data.caseLimit ?? 4,
                solutionSortRule: data.solutionSortRule || 'latest',
                solutionManualIds: data.solutionManualIds || [],
                solutionLimit: data.solutionLimit ?? 3,
                productSortRule: data.productSortRule || 'manual',
                productManualIds: data.productManualIds || [],
                productLimit: data.productLimit ?? 3,
            });
        } catch { setCaseCfg(DEFAULT_CASE_CFG); }
        setLoading(false);
    }, []);

    const handleCaseChange = (id: number) => {
        setSelectedCaseId(id); setCaseCfg(DEFAULT_CASE_CFG);
        loadCaseSidebar(id);
    };

    const makeCaseAdder = (field: 'caseManualIds' | 'solutionManualIds' | 'productManualIds') => (id: number) =>
        setCaseCfg(prev => ({ ...prev, [field]: [...prev[field], id] }));
    const makeCaseRemover = (field: 'caseManualIds' | 'solutionManualIds' | 'productManualIds') => (id: number) =>
        setCaseCfg(prev => ({ ...prev, [field]: prev[field].filter(x => x !== id) }));
    const makeCaseMover = (field: 'caseManualIds' | 'solutionManualIds' | 'productManualIds') => (index: number, dir: 'up' | 'down') =>
        setCaseCfg(prev => {
            const ids = [...prev[field]];
            const si = dir === 'up' ? index - 1 : index + 1;
            if (si < 0 || si >= ids.length) return prev;
            [ids[index], ids[si]] = [ids[si], ids[index]];
            return { ...prev, [field]: ids };
        });

    const handleCaseSave = async () => {
        if (!selectedCaseId) return;
        setSaving(true); setMessage('');
        const token = localStorage.getItem('admin_token') || '';
        try { await (adminApi as any).saveCaseSidebarConfig(token, selectedCaseId, caseCfg); setMessage('保存成功 ✓'); }
        catch { setMessage('保存失败'); }
        setSaving(false); setTimeout(() => setMessage(''), 3000);
    };

    // ── Derived data ────────────────────────────────────────────────
    const solutionCases = allCases.filter(c => c.targetSolutionId === selectedSolutionId);
    const caseItems = solutionCases.map(c => ({ id: c.id, label: c.title }));
    const productItems = allProducts.map(p => ({ id: p.id, label: `${p.name} (${p.model})` }));
    const otherSolutionItems = allSolutions.filter(s => s.id !== selectedSolutionId).map(s => ({ id: s.id, label: s.title }));

    const allCaseItems = caseList.filter(c => c.id !== selectedCaseId).map(c => ({ id: c.id, label: c.title }));
    const allSolutionItems = allSolutions.map(s => ({ id: s.id, label: s.title }));
    const selectedCaseInfo = caseList.find(c => c.id === selectedCaseId);

    return (
        <AdminShell>
            <div className="max-w-5xl mx-auto">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-navy-900">侧边栏配置</h1>
                </div>

                {loadError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-4 text-sm">⚠️ {loadError}</div>
                )}

                {/* Tab 切换 */}
                <div className="flex gap-1 p-1 bg-navy-100/60 rounded-xl w-fit mb-6">
                    {[
                        { key: 'solution' as const, label: '解决方案侧栏', icon: '💡' },
                        { key: 'case' as const, label: '案例详情侧栏', icon: '📂' },
                    ].map(t => (
                        <button key={t.key} onClick={() => setTab(t.key)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.key ? 'bg-white text-navy-900 shadow-sm' : 'text-navy-500 hover:text-navy-700'}`}>
                            {t.icon} {t.label}
                        </button>
                    ))}
                </div>

                {/* ── 解决方案侧栏 Tab ─────────────────────────────── */}
                {tab === 'solution' && (
                    <div className="space-y-6">
                        <div className="card p-5">
                            <label className="block text-sm font-medium text-navy-700 mb-2">选择解决方案</label>
                            <select className="input-field max-w-lg" value={selectedSolutionId || ''}
                                onChange={e => handleSolutionChange(Number(e.target.value))}>
                                <option value="">请选择...</option>
                                {solutions.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                            </select>
                        </div>

                        {loading && (
                            <div className="space-y-4">
                                <div className="skeleton h-40 rounded-xl" />
                                <div className="skeleton h-60 rounded-xl" />
                            </div>
                        )}

                        {selectedSolutionId && !loading && (
                            <div className="space-y-8">
                                <div className="card p-6">
                                    <h2 className="text-lg font-semibold text-navy-800 mb-4">显示数量配置</h2>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                        {([
                                            { label: '相关方案数量', field: 'solutionLimit' },
                                            { label: '案例显示数量', field: 'caseLimit' },
                                            { label: '产品显示数量', field: 'productLimit' },
                                            { label: '新闻显示数量', field: 'newsLimit' },
                                        ] as { label: string; field: keyof SolutionSidebarConfig }[]).map(({ label, field }) => (
                                            <div key={field}>
                                                <label className="block text-sm font-medium text-navy-700 mb-1">{label}</label>
                                                <input type="number" min={0} max={20} className="input-field w-24"
                                                    value={solConfig[field] as number}
                                                    onChange={e => setSolConfig(prev => ({ ...prev, [field]: parseInt(e.target.value) || 0 }))} />
                                            </div>
                                        ))}
                                        <div>
                                            <label className="block text-sm font-medium text-navy-700 mb-1">案例排序规则</label>
                                            <select className="input-field w-36" value={solConfig.caseSortRule}
                                                onChange={e => setSolConfig(prev => ({ ...prev, caseSortRule: e.target.value }))}>
                                                <option value="manual">手动选择</option>
                                                <option value="latest">最新发布</option>
                                                <option value="hits">最多浏览</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <ManualSelectorPanel title="手动选择关联方案（右上展示）"
                                    description="不选则自动展示全站最新方案。"
                                    selectedIds={solConfig.solutionManualIds} availableItems={otherSolutionItems}
                                    onAdd={makeSolAdder('solutionManualIds')} onRemove={makeSolRemover('solutionManualIds')} onMove={makeSolMover('solutionManualIds')} />
                                {solConfig.caseSortRule === 'manual' && (
                                    <ManualSelectorPanel title="手动选择关联案例"
                                        selectedIds={solConfig.caseManualIds} availableItems={caseItems}
                                        onAdd={makeSolAdder('caseManualIds')} onRemove={makeSolRemover('caseManualIds')} onMove={makeSolMover('caseManualIds')} />
                                )}
                                <ManualSelectorPanel title="手动选择关联产品（右下产品 Tab）"
                                    selectedIds={solConfig.productManualIds} availableItems={productItems}
                                    onAdd={makeSolAdder('productManualIds')} onRemove={makeSolRemover('productManualIds')} onMove={makeSolMover('productManualIds')} />
                                <div className="flex items-center gap-4">
                                    <button onClick={handleSolSave} disabled={saving} className="btn-primary px-6 py-2">
                                        {saving ? '保存中...' : '保存配置'}
                                    </button>
                                    {message && <span className={`text-sm font-medium ${message.includes('成功') ? 'text-green-600' : 'text-red-600'}`}>{message}</span>}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ── 案例详情侧栏 Tab ─────────────────────────────── */}
                {tab === 'case' && (
                    <div className="space-y-6">
                        <div className="card p-5">
                            <label className="block text-sm font-medium text-navy-700 mb-2">选择案例</label>
                            <select className="input-field max-w-lg" value={selectedCaseId || ''}
                                onChange={e => handleCaseChange(Number(e.target.value))}>
                                <option value="">请选择...</option>
                                {caseList.map(c => (
                                    <option key={c.id} value={c.id}>{c.title}</option>
                                ))}
                            </select>
                            {selectedCaseInfo && (
                                <div className="mt-3 p-3 bg-navy-50 rounded-xl flex items-center gap-3 text-sm text-navy-600">
                                    <span className="text-navy-400">关联方案:</span>
                                    <span className="font-medium">{selectedCaseInfo.targetSolution?.title || `ID: ${selectedCaseInfo.targetSolutionId}`}</span>
                                    <a href={`/cases/${selectedCaseInfo.slug}`} target="_blank" rel="noopener"
                                        className="ml-auto text-xs text-cta-500 hover:text-cta-700 flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                                        </svg>
                                        前台预览
                                    </a>
                                </div>
                            )}
                        </div>

                        {loading && (
                            <div className="space-y-4">
                                <div className="skeleton h-40 rounded-xl" />
                                <div className="skeleton h-60 rounded-xl" />
                            </div>
                        )}

                        {selectedCaseId && !loading && (
                            <div className="space-y-8">
                                {/* 右上：案例列表配置 */}
                                <div className="card p-6 space-y-4">
                                    <h2 className="text-lg font-semibold text-navy-800">右上：相关案例列表</h2>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-navy-700 mb-1">显示数量</label>
                                            <input type="number" min={1} max={10} className="input-field w-24"
                                                value={caseCfg.caseLimit}
                                                onChange={e => setCaseCfg(prev => ({ ...prev, caseLimit: parseInt(e.target.value) || 4 }))} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-navy-700 mb-1">排序规则</label>
                                            <select className="input-field w-36" value={caseCfg.caseSortRule}
                                                onChange={e => setCaseCfg(prev => ({ ...prev, caseSortRule: e.target.value }))}>
                                                <option value="latest">自动（同方案最新）</option>
                                                <option value="manual">手动选择</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                {caseCfg.caseSortRule === 'manual' && (
                                    <ManualSelectorPanel title="手动选择右上案例"
                                        description="当选择'手动'时生效，将按此顺序显示在右上的相关案例列表"
                                        selectedIds={caseCfg.caseManualIds} availableItems={allCaseItems}
                                        onAdd={makeCaseAdder('caseManualIds')} onRemove={makeCaseRemover('caseManualIds')} onMove={makeCaseMover('caseManualIds')} />
                                )}

                                {/* 右下左：解决方案列表 */}
                                <div className="card p-6 space-y-4">
                                    <h2 className="text-lg font-semibold text-navy-800">右下左：解决方案列表</h2>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-navy-700 mb-1">显示数量</label>
                                            <input type="number" min={1} max={10} className="input-field w-24"
                                                value={caseCfg.solutionLimit}
                                                onChange={e => setCaseCfg(prev => ({ ...prev, solutionLimit: parseInt(e.target.value) || 3 }))} />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-navy-700 mb-1">排序规则</label>
                                            <select className="input-field w-36" value={caseCfg.solutionSortRule}
                                                onChange={e => setCaseCfg(prev => ({ ...prev, solutionSortRule: e.target.value }))}>
                                                <option value="latest">自动（同频道方案）</option>
                                                <option value="manual">手动选择</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                {caseCfg.solutionSortRule === 'manual' && (
                                    <ManualSelectorPanel title="手动选择右下解决方案"
                                        description="推荐选3个，展示在双列布局的左侧，含封面图  (建议图 320×200 px)"
                                        selectedIds={caseCfg.solutionManualIds} availableItems={allSolutionItems}
                                        onAdd={makeCaseAdder('solutionManualIds')} onRemove={makeCaseRemover('solutionManualIds')} onMove={makeCaseMover('solutionManualIds')} />
                                )}

                                {/* 右下右：产品列表 */}
                                <ManualSelectorPanel title="右下右：手动选择产品"
                                    description="展示在双列布局的右侧，含封面图 (建议图 320×200 px)"
                                    selectedIds={caseCfg.productManualIds} availableItems={productItems}
                                    onAdd={makeCaseAdder('productManualIds')} onRemove={makeCaseRemover('productManualIds')} onMove={makeCaseMover('productManualIds')} />

                                <div className="flex items-center gap-4">
                                    <button onClick={handleCaseSave} disabled={saving} className="btn-primary px-6 py-2">
                                        {saving ? '保存中...' : '保存案例侧栏配置'}
                                    </button>
                                    {message && <span className={`text-sm font-medium ${message.includes('成功') ? 'text-green-600' : 'text-red-600'}`}>{message}</span>}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminShell>
    );
}
