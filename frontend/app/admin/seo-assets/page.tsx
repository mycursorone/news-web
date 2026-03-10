'use client';

import { useState, useEffect } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi, SystemSeoAsset } from '@/lib/api';

type FormState = {
    name: string;
    type: string;
    content: any;
    isActive: boolean;
};

export default function SeoAssetsPage() {
    const [assets, setAssets] = useState<SystemSeoAsset[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [form, setForm] = useState<FormState>({
        name: '',
        type: 'FAQPage',
        content: [], // Will change based on type
        isActive: true,
    });

    const loadData = async () => {
        const token = localStorage.getItem('admin_token');
        if (!token) return;
        setLoading(true);
        try {
            const data = await adminApi.getSeoAssets(token);
            setAssets(data);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    useEffect(() => {
        loadData();
    }, []);

    const openModal = (asset?: SystemSeoAsset) => {
        if (asset) {
            setEditingId(asset.id);
            setForm({
                name: asset.name,
                type: asset.type,
                content: asset.content,
                isActive: asset.isActive,
            });
        } else {
            setEditingId(null);
            setForm({
                name: '',
                type: 'FAQPage',
                content: [{ q: '', a: '' }], // default for FAQ
                isActive: true,
            });
        }
        setModalVisible(true);
    };

    const handleTypeChange = (newType: string) => {
        setForm(prev => {
            let defaultContent: any = {};
            if (newType === 'FAQPage') defaultContent = [{ q: '', a: '' }];
            else if (newType === 'Organization') defaultContent = { name: '', url: '', logo: '' };
            else if (newType === 'WebSite') defaultContent = { name: '', url: '' };
            else defaultContent = {};

            return { ...prev, type: newType, content: defaultContent };
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('admin_token');
        if (!token) return;
        setSaving(true);
        try {
            // Clean up FAQ array before saving
            let payloadContent = form.content;
            if (form.type === 'FAQPage' && Array.isArray(form.content)) {
                payloadContent = form.content.filter((f: any) => f.q?.trim() && f.a?.trim());
            }

            if (editingId) {
                await adminApi.updateSeoAsset(token, editingId, {
                    name: form.name,
                    type: form.type,
                    content: payloadContent,
                    isActive: form.isActive,
                });
            } else {
                await adminApi.createSeoAsset(token, {
                    name: form.name,
                    type: form.type,
                    content: payloadContent,
                    isActive: form.isActive,
                });
            }
            setModalVisible(false);
            loadData();
        } catch (e) {
            alert('保存失败，请检查输入');
            console.error(e);
        }
        setSaving(false);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('确定要彻底删除该资产吗？如果有前台页面绑定了它，会导致输出缺失。建议首选修改 [启用状态] 为关。')) return;
        const token = localStorage.getItem('admin_token');
        if (!token) return;
        try {
            await adminApi.deleteSeoAsset(token, id);
            loadData();
        } catch (err) {
            alert('删除失败');
        }
    };

    const handleToggleState = async (asset: SystemSeoAsset) => {
        const token = localStorage.getItem('admin_token');
        if (!token) return;
        try {
            await adminApi.updateSeoAsset(token, asset.id, { isActive: !asset.isActive });
            loadData();
        } catch (err) { }
    };

    return (
        <AdminShell>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">结构化资产库库 (JSON-LD)</h1>
                    <p className="text-sm text-slate-500 mt-1">全局管理诸如 FAQ 题库、企业名片、搜索枢纽等高阶富文本结构片段，实现“一次修改，万处自动更新”。</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition"
                >
                    + 新建全局实体资产
                </button>
            </div>

            <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-bold text-slate-500">ID</th>
                            <th className="px-6 py-4 font-bold text-slate-500 w-1/4">资产名称 / 备注</th>
                            <th className="px-6 py-4 font-bold text-slate-500">归属实体模型 (Type)</th>
                            <th className="px-6 py-4 font-bold text-slate-500">资产规模</th>
                            <th className="px-6 py-4 font-bold text-slate-500">全局启停</th>
                            <th className="px-6 py-4 font-bold text-slate-500 text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">加载中...</td></tr>
                        ) : assets.length === 0 ? (
                            <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">尚无任何全局资产记录</td></tr>
                        ) : assets.map(asset => {
                            let sizeStr = '复杂对象';
                            if (asset.type === 'FAQPage' && Array.isArray(asset.content)) sizeStr = `包含 ${asset.content.length} 组问题`;
                            return (
                                <tr key={asset.id} className={`hover:bg-slate-50/50 transition-colors ${!asset.isActive ? 'opacity-50' : ''}`}>
                                    <td className="px-6 py-4 font-mono text-xs text-slate-400">#{asset.id}</td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{asset.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded-md text-xs font-bold font-mono border ${asset.type === 'FAQPage' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                asset.type === 'Organization' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                                                    'bg-slate-100 text-slate-700 border-slate-200'
                                            }`}>
                                            {asset.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">{sizeStr}</td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => handleToggleState(asset)}
                                            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${asset.isActive ? 'bg-blue-600' : 'bg-slate-200'}`}
                                        >
                                            <span aria-hidden="true" className={`pointer-events-none absolute left-0 inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${asset.isActive ? 'translate-x-4' : 'translate-x-0.5'}`} />
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => openModal(asset)} className="text-blue-600 hover:text-blue-800 font-medium mr-4">编辑配置</button>
                                        <button onClick={() => handleDelete(asset.id)} className="text-red-500 hover:text-red-700 font-medium">粉碎</button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {modalVisible && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-slate-800">
                                {editingId ? '编辑实体资产: ' + form.name : '熔铸新的全局资产'}
                            </h3>
                            <button onClick={() => setModalVisible(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto w-full">
                            <form id="asset-form" onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">资产名称摘要 (仅后台可见)</label>
                                        <input
                                            required
                                            value={form.name}
                                            onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="例: 全局通用退换货问答"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Google Data Type</label>
                                        <select
                                            disabled={!!editingId}
                                            value={form.type}
                                            onChange={e => handleTypeChange(e.target.value)}
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <option value="FAQPage">📚 FAQPage (全局问答库)</option>
                                            <option value="Organization">🏢 Organization (企业名片/图谱)</option>
                                            <option value="WebSite">🌐 WebSite (网站枢纽配置)</option>
                                            <option value="Custom">⚙️ Custom (纯代码 JSON)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="border-t border-slate-100 pt-6">
                                    {form.type === 'FAQPage' && (
                                        <div className="space-y-4">
                                            <label className="block text-sm font-bold text-slate-700 flex justify-between items-center">
                                                <span>问答列表</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setForm(prev => ({ ...prev, content: Array.isArray(prev.content) ? [...prev.content, { q: '', a: '' }] : [{ q: '', a: '' }] }))}
                                                    className="text-xs text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded hover:bg-blue-100"
                                                >
                                                    + 追加一个问题
                                                </button>
                                            </label>
                                            {Array.isArray(form.content) && form.content.map((faq: any, idx: number) => (
                                                <div key={idx} className="relative bg-slate-50 p-4 rounded-xl border border-slate-200 group">
                                                    <button type="button" onClick={() => setForm(prev => ({ ...prev, content: prev.content.filter((_: any, i: number) => i !== idx) }))} className="absolute top-3 right-3 text-slate-400 hover:text-red-500 opacity-50 group-hover:opacity-100">
                                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                    </button>
                                                    <input
                                                        value={faq.q}
                                                        onChange={e => {
                                                            const n = [...form.content];
                                                            n[idx].q = e.target.value;
                                                            setForm(prev => ({ ...prev, content: n }));
                                                        }}
                                                        className="w-full px-3 py-2 mb-3 bg-white border border-slate-200 rounded font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                        placeholder={`Q${idx + 1}: 患者/客户可能会搜什么？`}
                                                    />
                                                    <textarea
                                                        value={faq.a}
                                                        onChange={e => {
                                                            const n = [...form.content];
                                                            n[idx].a = e.target.value;
                                                            setForm(prev => ({ ...prev, content: n }));
                                                        }}
                                                        rows={2}
                                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                                                        placeholder={`A${idx + 1}: 公司的标准解答 (严禁乱写，必须与正文事实相符)`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {form.type === 'Organization' && (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-1">企业/归属主体全称</label>
                                                <input value={form.content.name || ''} onChange={e => setForm(prev => ({ ...prev, content: { ...prev.content, name: e.target.value } }))} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="如: 星际联合重工科技" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-1">官网主域名</label>
                                                <input value={form.content.url || ''} onChange={e => setForm(prev => ({ ...prev, content: { ...prev.content, url: e.target.value } }))} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="https://..." />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-1">Logo URL (必须是绝对路径)</label>
                                                <input value={form.content.logo || ''} onChange={e => setForm(prev => ({ ...prev, content: { ...prev.content, logo: e.target.value } }))} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="https://.../logo.png" />
                                            </div>
                                        </div>
                                    )}

                                    {form.type === 'WebSite' && (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-1">站点系统名称</label>
                                                <input value={form.content.name || ''} onChange={e => setForm(prev => ({ ...prev, content: { ...prev.content, name: e.target.value } }))} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="My Enterprise Portal" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-1">首页路由</label>
                                                <input value={form.content.url || ''} onChange={e => setForm(prev => ({ ...prev, content: { ...prev.content, url: e.target.value } }))} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="https://..." />
                                            </div>
                                        </div>
                                    )}

                                    {form.type === 'Custom' && (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-bold text-slate-700">Payload (JSON)</label>
                                            <textarea
                                                value={typeof form.content === 'string' ? form.content : JSON.stringify(form.content, null, 2)}
                                                onChange={e => {
                                                    try {
                                                        const parsed = JSON.parse(e.target.value);
                                                        setForm(prev => ({ ...prev, content: parsed }));
                                                    } catch {
                                                        setForm(prev => ({ ...prev, content: e.target.value }));
                                                    }
                                                }}
                                                rows={10}
                                                className="w-full px-3 py-2 bg-slate-900 text-green-400 font-mono text-xs border border-slate-200 rounded-lg focus:outline-none"
                                            />
                                            <p className="text-xs text-amber-600">⚠ 注意：系统不会对纯代码模式进行严格拦截保护，请确保输入合法的对象。</p>
                                        </div>
                                    )}
                                </div>
                            </form>
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={() => setModalVisible(false)}
                                className="px-5 py-2 rounded-xl text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                            >
                                取消并放弃
                            </button>
                            <button
                                type="submit"
                                form="asset-form"
                                disabled={saving}
                                className="px-5 py-2 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
                            >
                                {saving ? '存储中...' : '提交封包至全局'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminShell>
    );
}
