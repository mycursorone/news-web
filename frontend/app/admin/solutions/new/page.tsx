'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import AdminShell from '@/components/admin/AdminShell';
import DocxEditor from '@/components/admin/DocxEditor';
import { type Section, getDefaultSections, htmlToSections } from '@/components/admin/SectionTemplates';
import CoverImageUpload from '@/components/admin/editor/CoverImageUpload';
import { adminApi, type Channel, type Tag } from '@/lib/api';

const SectionEditor = dynamic(() => import('@/components/admin/SectionEditor'), { ssr: false });

export default function NewSolutionPage() {
    const router = useRouter();
    const [channels, setChannels] = useState<Channel[]>([]);
    const [allTags, setAllTags] = useState<Tag[]>([]);
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
    const [error, setError] = useState('');
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const [generatingSlug, setGeneratingSlug] = useState(false); // Phase 59
    const [docxUrl, setDocxUrl] = useState('');
    const [uploadedFilename, setUploadedFilename] = useState('');
    const [showDocxPreview, setShowDocxPreview] = useState(false);
    const [token, setToken] = useState('');
    const [sections, setSections] = useState<Section[]>(() => getDefaultSections('solution'));

    const [form, setForm] = useState({
        title: '', slug: '', summary: '',
        metaTitle: '', metaDescription: '', coverImage: '', targetAudience: '',
        status: 'draft', channelId: '', tagIds: [] as number[],
    });
    const [faqs, setFaqs] = useState<{ q: string, a: string }[]>([]);

    useEffect(() => {
        const t = localStorage.getItem('admin_token') || '';
        setToken(t);
        adminApi.getChannels(t).then(setChannels).catch(() => { });
        adminApi.getTags(t).then(setAllTags).catch(() => { });
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerateSlug = async () => {
        if (!form.title) {
            setError('请先输入标题以生成 Slug');
            return;
        }
        setGeneratingSlug(true);
        try {
            const { slug } = await adminApi.generateSlug(token, {
                title: form.title,
                summary: form.summary,
                type: 'solution'
            });
            setForm(prev => ({ ...prev, slug }));
        } catch (err) {
            setError('自动生成 Slug 失败');
        } finally {
            setGeneratingSlug(false);
        }
    };

    const toggleTag = (tagId: number) => {
        setForm(prev => ({
            ...prev,
            tagIds: prev.tagIds.includes(tagId)
                ? prev.tagIds.filter(id => id !== tagId)
                : [...prev.tagIds, tagId],
        }));
    };

    const handleDocxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingDoc(true);
        setError('');
        try {
            const result = await adminApi.uploadDocx(token, file);
            if (result.docxUrl) { setDocxUrl(result.docxUrl); setUploadedFilename(file.name); }
            if (result.contentHtml) {
                const imported = htmlToSections(result.contentHtml);
                if (imported.length > 0) setSections(imported);
            }

            // Phase 60: Auto-fill form title with DOCX filename (without extension) if title is empty
            const filenameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
            setForm(prev => ({
                ...prev,
                title: prev.title || filenameWithoutExt
            }));

        } catch { setError('DOCX 解析失败'); }
        setUploadingDoc(false);
    };

    const handleSave = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!form.title || !form.slug) { setError('标题和 Slug 为必填'); return; }
        setSaving(true);
        setError('');
        try {
            const payload: Record<string, any> = {
                title: form.title, slug: form.slug, summary: form.summary,
                sections,
                metaTitle: form.metaTitle, metaDescription: form.metaDescription,
                targetAudience: form.targetAudience, faqJson: faqs.filter(f => f.q.trim() && f.a.trim()),
                coverImage: form.coverImage, status: form.status,
                channelId: form.channelId ? parseInt(form.channelId) : null,
                tagIds: form.tagIds,
                publishedAt: form.status === 'published' ? new Date().toISOString() : null,
            };
            if (docxUrl) payload.docxUrl = docxUrl;
            await adminApi.createSolution(token, payload as any);
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 3000);
            router.push('/admin/solutions');
        } catch (err: any) {
            setError(err.message || '保存失败');
        } finally { setSaving(false); }
    };

    const tagGroupLabels: Record<string, string> = { industry: '行业', scenario: '场景', product: '产品' };
    const groupedTags = allTags.reduce((acc, tag) => {
        if (!acc[tag.groupType]) acc[tag.groupType] = [];
        acc[tag.groupType].push(tag);
        return acc;
    }, {} as Record<string, Tag[]>);

    const saveBtn = saveStatus === 'saved'
        ? { cls: 'w-full bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl', label: '✅ 已保存' }
        : { cls: 'btn-primary w-full', label: saving ? '⏳ 保存中...' : '💾 保存方案' };

    return (
        <AdminShell>
            <div className="w-full">
                <div className="flex items-center gap-4 mb-4">
                    <button onClick={() => router.back()} className="btn-ghost text-sm flex items-center gap-1.5">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                        </svg>
                        返回
                    </button>
                    <h1 className="text-h2 text-navy-900">新建解决方案</h1>
                </div>
                <form onSubmit={handleSave}>
                    {error && <div className="mb-4 p-3 rounded-xl bg-danger-50 border border-danger-200 text-danger-600 text-sm">{error}</div>}
                    <div className="flex gap-5 items-start">
                        {/* 左栏：结构化段落编辑器 */}
                        <div className="flex-1 min-w-0 space-y-4">
                            <div className="card border border-navy-100">
                                <div className="flex items-center justify-between px-5 py-3 border-b border-navy-100">
                                    <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider">正文内容</h2>
                                    <div className="flex items-center gap-3">
                                        <label className="btn-secondary text-xs cursor-pointer inline-flex items-center gap-1.5">
                                            <input type="file" accept=".docx" onChange={handleDocxUpload} className="hidden" disabled={uploadingDoc} />
                                            {uploadingDoc ? '导入中...' : '导入 DOCX'}
                                        </label>
                                        {docxUrl && (
                                            <button type="button" onClick={() => setShowDocxPreview(!showDocxPreview)}
                                                className="text-xs text-navy-400 hover:text-cta-500 transition-colors">
                                                {showDocxPreview ? '隐藏预览' : '预览原稿'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <SectionEditor sections={sections} onChange={setSections} contentType="solution" />
                                </div>
                            </div>
                            {showDocxPreview && docxUrl && (
                                <div className="card border border-navy-100">
                                    <DocxEditor docxUrl={docxUrl} filename={uploadedFilename} onClose={() => setShowDocxPreview(false)} />
                                </div>
                            )}
                        </div>
                        {/* 右栏：设置面板 */}
                        <div className="w-80 flex-shrink-0 space-y-4 sticky top-4">
                            <div className="card p-5 border border-navy-100 space-y-3">
                                <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider">基本信息</h2>
                                <div>
                                    <label className="block text-xs font-medium text-navy-700 mb-1">标题 *</label>
                                    <input type="text" name="title" value={form.title} onChange={handleChange} className="input text-sm" placeholder="方案标题..." required />
                                </div>
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="block text-xs font-medium text-navy-700">Slug *</label>
                                        <button type="button" onClick={handleGenerateSlug} disabled={generatingSlug}
                                            className="text-[10px] text-cta-600 hover:text-cta-700 font-bold bg-cta-50 hover:bg-cta-100 px-2 py-0.5 rounded transition-colors disabled:opacity-50">
                                            {generatingSlug ? '生成中...' : '✨ 智能生成 (唯一)'}
                                        </button>
                                    </div>
                                    <input type="text" name="slug" value={form.slug} onChange={handleChange} className="input font-mono text-xs" placeholder="url-friendly-slug" required />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-navy-700 mb-1">摘要</label>
                                    <textarea name="summary" value={form.summary} onChange={handleChange} rows={2} className="input resize-none text-sm" placeholder="一句话描述..." />
                                </div>
                            </div>
                            <div className="card p-5 border border-navy-100 space-y-3">
                                <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider">发布</h2>
                                <div>
                                    <label className="block text-xs font-medium text-navy-700 mb-1">状态</label>
                                    <select name="status" value={form.status} onChange={handleChange} className="input text-sm">
                                        <option value="draft">草稿</option>
                                        <option value="published">发布</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-navy-700 mb-1">封面图</label>
                                    <input type="text" name="coverImage" value={form.coverImage} onChange={handleChange}
                                        className="input text-sm mb-2" placeholder="URL 或上传图片" />
                                    <CoverImageUpload
                                        currentImage={form.coverImage}
                                        onUploaded={url => setForm(prev => ({ ...prev, coverImage: url }))}
                                        recommendSize="1200 × 675"
                                        recommendNote="16:9，展示在文章列表等卡片缩略图中"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-navy-700 mb-1">频道</label>
                                    <select name="channelId" value={form.channelId} onChange={handleChange} className="input text-sm">
                                        <option value="">不绑定频道</option>
                                        {channels.map(ch => <option key={ch.id} value={ch.id}>{ch.name}</option>)}
                                    </select>
                                </div>
                            </div>
                            {Object.keys(groupedTags).length > 0 && (
                                <div className="card p-5 border border-navy-100">
                                    <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider mb-3">标签</h2>
                                    <div className="space-y-2.5">
                                        {Object.entries(groupedTags).map(([group, tags]) => (
                                            <div key={group}>
                                                <div className="text-xs text-navy-400 mb-1">{tagGroupLabels[group] || group}</div>
                                                <div className="flex flex-wrap gap-1">
                                                    {tags.map(tag => (
                                                        <button key={tag.id} type="button" onClick={() => toggleTag(tag.id)}
                                                            className={form.tagIds.includes(tag.id) ? 'tag-active text-xs' : 'tag-neutral text-xs hover:bg-navy-200 cursor-pointer'}>
                                                            {tag.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <details className="card border border-navy-100">
                                <summary className="px-5 py-3 text-sm font-semibold text-navy-600 uppercase tracking-wider cursor-pointer select-none list-none">SEO 设置</summary>
                                <div className="px-5 pb-4 space-y-3">
                                    <div>
                                        <label className="block text-xs font-medium text-navy-700 mb-1">Meta Title <span className="text-navy-400">{form.metaTitle.length}/70</span></label>
                                        <input type="text" name="metaTitle" value={form.metaTitle} onChange={handleChange} className="input text-sm" maxLength={70} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-navy-700 mb-1">Meta Description <span className="text-navy-400">{form.metaDescription.length}/160</span></label>
                                        <textarea name="metaDescription" value={form.metaDescription} onChange={handleChange} rows={2} className="input resize-none text-sm" maxLength={160} />
                                    </div>
                                    <div className="pt-3 border-t border-navy-100">
                                        <label className="block text-xs font-medium tracking-wide text-amber-600 mb-1">
                                            🎯 高阶实体: 目标受众 (Target Audience)
                                        </label>
                                        <input type="text" name="targetAudience" value={form.targetAudience} onChange={handleChange} className="input text-sm border-amber-200 focus:border-amber-400 bg-amber-50/30" placeholder="如: 医疗行业、跨国制造企业" />
                                        <p className="text-[10px] text-navy-400 mt-1">Schema.org Service 核心属性属性，强匹配搜索意图</p>
                                    </div>
                                    <div className="pt-3 border-t border-navy-100">
                                        <label className="block text-xs font-medium tracking-wide text-amber-600 mb-2">
                                            💬 问答霸权 (FAQ Schema)
                                        </label>
                                        <div className="space-y-3">
                                            {faqs.map((faq, idx) => (
                                                <div key={idx} className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg space-y-2 relative">
                                                    <button type="button" onClick={() => setFaqs(prev => prev.filter((_, i) => i !== idx))} className="absolute top-2 right-2 text-navy-400 hover:text-danger-500">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                                    </button>
                                                    <input type="text" placeholder="常见问题 (Q)..." value={faq.q} onChange={e => {
                                                        const newFaqs = [...faqs];
                                                        newFaqs[idx].q = e.target.value;
                                                        setFaqs(newFaqs);
                                                    }} className="input text-sm bg-white" />
                                                    <textarea placeholder="专业回答 (A)..." value={faq.a} onChange={e => {
                                                        const newFaqs = [...faqs];
                                                        newFaqs[idx].a = e.target.value;
                                                        setFaqs(newFaqs);
                                                    }} rows={2} className="input text-sm bg-white resize-none" />
                                                </div>
                                            ))}
                                            <button type="button" onClick={() => setFaqs(prev => [...prev, { q: '', a: '' }])} className="w-full py-2 border-2 border-dashed border-amber-200 text-amber-600 text-xs font-bold rounded-lg hover:bg-amber-50 transition-colors">
                                                + 添加一组结构化问答
                                            </button>
                                            <p className="text-[10px] text-navy-400 leading-tight">添加后，Google 极大概率以巨大的多行折叠框将其展现在搜索结果第一排 (Rich Snippets)</p>
                                        </div>
                                    </div>
                                </div>
                            </details>
                            <div className="flex flex-col gap-2">
                                <button type="submit" className={saveBtn.cls} disabled={saving}>{saveBtn.label}</button>
                                <button type="button" onClick={() => router.back()} className="btn-ghost w-full text-sm">取消</button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AdminShell>
    );
}
