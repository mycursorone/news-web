'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi } from '@/lib/api';

export default function EditProductPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const [form, setForm] = useState({
        name: '', model: '', slug: '', summary: '',
        description: '', coverImage: '', status: 'draft', publishedAt: '',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [uploadingImg, setUploadingImg] = useState(false); // Phase 56

    useEffect(() => {
        const token = localStorage.getItem('admin_token') || '';
        adminApi.getProduct(token, parseInt(params.id)).then(p => {
            setForm({
                name: p.name || '',
                model: p.model || '',
                slug: p.slug || '',
                summary: p.summary || '',
                description: p.description || '',
                coverImage: p.coverImage || '',
                status: p.status || 'draft',
                publishedAt: p.publishedAt ? p.publishedAt.slice(0, 16) : '',
            });
            setLoading(false);
        }).catch(() => { setError('加载失败'); setLoading(false); });
    }, [params.id]);

    const handleChange = (field: string, value: string) =>
        setForm(prev => ({ ...prev, [field]: value }));

    const handleImgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingImg(true);
        const token = localStorage.getItem('admin_token') || '';
        try {
            const result = await adminApi.uploadImage(token, file);
            if (result?.url) handleChange('coverImage', result.url);
        } catch { setError('图片上传失败'); }
        setUploadingImg(false);
        e.target.value = '';
    };

    const handleSave = async () => {
        if (!form.name || !form.model || !form.slug) {
            setError('产品名称、型号、Slug 为必填项');
            return;
        }
        setSaving(true);
        setError('');
        const token = localStorage.getItem('admin_token') || '';
        try {
            await adminApi.updateProduct(token, parseInt(params.id), {
                ...form,
                publishedAt: form.status === 'published' ? (form.publishedAt || new Date().toISOString()) : null,
            });
            router.push('/admin/products');
        } catch (err: any) {
            setError(err?.message || '保存失败');
        }
        setSaving(false);
    };

    if (loading) return <AdminShell><div className="skeleton h-96 rounded-xl max-w-2xl mx-auto" /></AdminShell>;

    return (
        <AdminShell>
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center gap-3 mb-6">
                    <Link href="/admin/products" className="btn-ghost text-sm">← 返回列表</Link>
                    <h1 className="text-h2 text-navy-900">编辑产品</h1>
                </div>

                {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm">{error}</div>}

                <div className="card border border-navy-100 p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1">产品名称 *</label>
                            <input type="text" className="input" value={form.name}
                                onChange={e => handleChange('name', e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1">型号 *</label>
                            <input type="text" className="input" value={form.model}
                                onChange={e => handleChange('model', e.target.value)} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-navy-700 mb-1">Slug *</label>
                        <input type="text" className="input font-mono text-sm" value={form.slug}
                            onChange={e => handleChange('slug', e.target.value)} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-navy-700 mb-1">简介摘要</label>
                        <textarea rows={2} className="input resize-none" value={form.summary}
                            onChange={e => handleChange('summary', e.target.value)} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-navy-700 mb-1">详细描述</label>
                        <textarea rows={4} className="input resize-none" value={form.description}
                            onChange={e => handleChange('description', e.target.value)} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-navy-700 mb-1">封面图片</label>
                        <div className="flex gap-2">
                            <input type="text" className="input text-sm flex-1" value={form.coverImage}
                                onChange={e => handleChange('coverImage', e.target.value)}
                                placeholder="URL 或点击上传图片" />
                            <label className={`btn-secondary text-xs cursor-pointer shrink-0 inline-flex items-center gap-1 ${uploadingImg ? 'opacity-50 pointer-events-none' : ''}`}>
                                <input type="file" accept="image/*" onChange={handleImgUpload} className="hidden" disabled={uploadingImg} />
                                {uploadingImg ? '上传中...' : '📷 上传'}
                            </label>
                        </div>
                        {form.coverImage && (
                            <img src={form.coverImage} alt="preview" className="mt-2 h-24 w-auto rounded-lg object-cover border border-navy-100" />
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1">状态</label>
                            <select className="input" value={form.status} onChange={e => handleChange('status', e.target.value)}>
                                <option value="draft">草稿</option>
                                <option value="published">已发布</option>
                            </select>
                        </div>
                        {form.status === 'published' && (
                            <div>
                                <label className="block text-sm font-medium text-navy-700 mb-1">发布时间</label>
                                <input type="datetime-local" className="input text-sm" value={form.publishedAt}
                                    onChange={e => handleChange('publishedAt', e.target.value)} />
                            </div>
                        )}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button onClick={handleSave} disabled={saving} className="btn-primary px-6">
                            {saving ? '保存中...' : '保存更改'}
                        </button>
                        <Link href="/admin/products" className="btn-ghost px-6">取消</Link>
                    </div>
                </div>
            </div>
        </AdminShell>
    );
}
