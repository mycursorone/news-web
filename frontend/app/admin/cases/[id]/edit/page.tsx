'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import AdminShell from '@/components/admin/AdminShell';
import DocxEditor from '@/components/admin/DocxEditor';
import FaqSchemaPanel from '@/components/admin/editor/FaqSchemaPanel';
import CoverImageUpload from '@/components/admin/editor/CoverImageUpload';
import { adminApi, type Solution, type Tag } from '@/lib/api';
import { type Section, getDefaultSections, htmlToSections } from '@/components/admin/SectionTemplates';

const SectionEditor = dynamic(() => import('@/components/admin/SectionEditor'), { ssr: false });
const FullHtmlPanel = dynamic(() => import('@/components/admin/editor/FullHtmlPanel'), { ssr: false });

interface Props { params: { id: string } }

export default function EditCasePage({ params }: Props) {
    const router = useRouter();
    const id = parseInt(params.id);
    const [solutions, setSolutions] = useState<Solution[]>([]);
    const [allTags, setAllTags] = useState<Tag[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
    const [error, setError] = useState('');
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const [docxUrl, setDocxUrl] = useState('');
    const [uploadedFilename, setUploadedFilename] = useState('');
    const [showDocxPreview, setShowDocxPreview] = useState(false);
    const [sections, setSections] = useState<Section[]>(getDefaultSections('case'));
    const [token, setToken] = useState('');
    const [faqs, setFaqs] = useState<{ q: string; a: string }[]>([]);
    const [slugUnlocked, setSlugUnlocked] = useState(false);

    const [form, setForm] = useState({
        title: '', slug: '', summary: '', contentHtml: '',
        metaTitle: '', metaDescription: '', coverImage: '',
        status: 'draft', targetSolutionId: '', tagIds: [] as number[],
        targetAudience: '',
    });

    useEffect(() => {
        const t = localStorage.getItem('admin_token') || '';
        setToken(t);
        Promise.all([
            adminApi.getCase(t, id),
            adminApi.getSolutions(t, { limit: 100 } as any),
            adminApi.getTags(t),
        ]).then(([caseItem, solutionsData, tags]) => {
            setSolutions(solutionsData.items);
            setAllTags(tags);
            setForm({
                title: caseItem.title || '',
                slug: caseItem.slug || '',
                summary: caseItem.summary || '',
                contentHtml: caseItem.contentHtml || '',
                metaTitle: caseItem.metaTitle || '',
                metaDescription: caseItem.metaDescription || '',
                coverImage: caseItem.coverImage || '',
                status: caseItem.status || 'draft',
                targetSolutionId: caseItem.targetSolutionId ? String(caseItem.targetSolutionId) : '',
                tagIds: caseItem.tagIds || [],
                targetAudience: (caseItem as any).targetAudience || '',
            });
            if ((caseItem as any).faqJson && Array.isArray((caseItem as any).faqJson)) {
                setFaqs((caseItem as any).faqJson);
            }
            if ((caseItem as any).docxUrl) {
                setDocxUrl((caseItem as any).docxUrl);
                setUploadedFilename((caseItem as any).docxUrl.split('/').pop() || '');
            }
            if ((caseItem as any).sections && Array.isArray((caseItem as any).sections)) {
                setSections((caseItem as any).sections);
            } else {
                setSections(getDefaultSections('case'));
            }
        }).catch(() => setError('加载失败'))
            .finally(() => setLoading(false));
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

    const toggleTag = (tagId: number) =>
        setForm(prev => ({
            ...prev,
            tagIds: prev.tagIds.includes(tagId) ? prev.tagIds.filter(i => i !== tagId) : [...prev.tagIds, tagId],
        }));

    const handleDocxUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingDoc(true);
        setError('');
        try {
            const result = await adminApi.uploadDocx(token, file);
            if (result.contentHtml) {
                const parsed = htmlToSections(result.contentHtml, 'case');
                setSections(parsed);
                if (!form.title) setForm(prev => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, '') }));
            }
            if (result.docxUrl) { setDocxUrl(result.docxUrl); setUploadedFilename(file.name); }
        } catch { setError('DOCX 解析失败'); }
        setUploadingDoc(false);
    };

    const handleUnlockSlug = () => {
        if (window.confirm('⚠️ 警告：修改已发布的 URL Slug 将导致过去建立的 SEO 外链和被搜索引擎收录的页面失效变死链。\n\n您确定要解锁并修改吗？')) {
            setSlugUnlocked(true);
        }
    };

    const handleSave = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!form.targetSolutionId) { setError('必须关联解决方案'); return; }
        setSaving(true);
        setError('');

        try {
            const payload: Record<string, any> = {
                title: form.title,
                slug: form.slug,
                summary: form.summary,
                sections: sections,
                metaTitle: form.metaTitle,
                metaDescription: form.metaDescription,
                coverImage: form.coverImage,
                status: form.status,
                targetSolutionId: parseInt(form.targetSolutionId),
                tagIds: form.tagIds,
                publishedAt: form.status === 'published' ? new Date().toISOString() : null,
                faqJson: faqs.filter(f => f.q.trim() && f.a.trim()),
                targetAudience: form.targetAudience || null,
            };
            if (docxUrl) payload.docxUrl = docxUrl;

            await adminApi.updateCase(token, id, payload as any);
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 3000);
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
        : { cls: 'btn-primary w-full', label: saving ? '⏳ 保存中...' : '💾 保存修改' };

    if (loading) return (
        <AdminShell>
            <div className="flex items-center justify-center h-64">
                <svg className="w-8 h-8 animate-spin text-navy-400" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
            </div>
        </AdminShell>
    );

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
                    <h1 className="text-h2 text-navy-900">编辑案例</h1>
                    {form.slug && (
                        <a href={`/cases/${form.slug}`} target="_blank" rel="noopener noreferrer" className="ml-2 btn-ghost text-xs flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                            </svg>
                            预览前台
                        </a>
                    )}
                </div>

                <form onSubmit={handleSave}>
                    {error && <div className="mb-4 p-3 rounded-xl bg-danger-50 border border-danger-200 text-danger-600 text-sm">{error}</div>}

                    <div className="flex gap-5 items-start">
                        {/* 左列：正文内容 + 全文HTML */}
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
                                    <SectionEditor sections={sections} onChange={setSections} contentType="case" />
                                </div>
                            </div>

                            {/* 全文 HTML 面板（只读） */}
                            <FullHtmlPanel sections={sections} />

                            {showDocxPreview && docxUrl && (
                                <div className="card border border-navy-100">
                                    <DocxEditor docxUrl={docxUrl} filename={uploadedFilename} onClose={() => setShowDocxPreview(false)} />
                                </div>
                            )}
                        </div>

                        {/* 右列：基本信息 + 发布 + 标签 + SEO */}
                        <div className="w-80 flex-shrink-0 space-y-4 sticky top-4">
                            {/* 关联解决方案 */}
                            <div className="card p-5 border-2 border-cta-200 bg-cta-50/50 space-y-2">
                                <div className="flex items-center gap-2">
                                    <svg className="w-4 h-4 text-cta-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                                    </svg>
                                    <h2 className="text-sm font-semibold text-cta-700">关联解决方案 *</h2>
                                </div>
                                <select name="targetSolutionId" value={form.targetSolutionId} onChange={handleChange} className="input text-sm">
                                    <option value="">选择方案</option>
                                    {solutions.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                                </select>
                            </div>

                            {/* 基本信息 */}
                            <div className="card p-5 border border-navy-100 space-y-3">
                                <h2 className="text-sm font-semibold text-navy-600 uppercase tracking-wider">基本信息</h2>
                                <div>
                                    <label className="block text-xs font-medium text-navy-700 mb-1">标题 *</label>
                                    <input type="text" name="title" value={form.title} onChange={handleChange} className="input text-sm" required />
                                </div>
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="block text-xs font-medium text-navy-700">Slug</label>
                                        {!slugUnlocked ? (
                                            <button type="button" onClick={handleUnlockSlug}
                                                className="text-[10px] text-danger-500 hover:text-danger-600 bg-danger-50 px-2 py-0.5 rounded transition-colors" title="为了保护 SEO 收录，Slug 默认锁定">
                                                🔒 解锁修改
                                            </button>
                                        ) : (
                                            <span className="text-[10px] text-danger-500 font-semibold">⚠️ 已解锁</span>
                                        )}
                                    </div>
                                    <input type="text" name="slug" value={form.slug} onChange={handleChange}
                                        className={`input font-mono text-xs ${!slugUnlocked ? 'bg-navy-50 text-navy-400 cursor-not-allowed border-transparent' : ''}`}
                                        disabled={!slugUnlocked} required />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-navy-700 mb-1">摘要</label>
                                    <textarea name="summary" value={form.summary} onChange={handleChange} rows={2} className="input resize-none text-sm" />
                                </div>
                            </div>

                            {/* 发布 */}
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
                                    <input type="text" name="coverImage" value={form.coverImage}
                                        onChange={handleChange} className="input text-sm mb-2" placeholder="URL 或上传图片" />
                                    <CoverImageUpload
                                        currentImage={form.coverImage}
                                        onUploaded={url => setForm(prev => ({ ...prev, coverImage: url }))}
                                        recommendSize="1200 × 675"
                                        recommendNote="16:9，展示在列表卡片缩略图"
                                    />
                                </div>
                            </div>

                            {/* 标签 */}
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

                            {/* SEO 设置 */}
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
                                            🎯 目标受众 (Target Audience)
                                        </label>
                                        <input type="text" name="targetAudience" value={form.targetAudience} onChange={handleChange}
                                            className="input text-sm border-amber-200 focus:border-amber-400 bg-amber-50/30"
                                            placeholder="如: 医疗行业、跨国制造企业" />
                                        <p className="text-[10px] text-navy-400 mt-1">Schema.org Article.audience 属性，强匹配搜索意图</p>
                                    </div>
                                    <FaqSchemaPanel faqs={faqs} onChange={setFaqs} />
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
