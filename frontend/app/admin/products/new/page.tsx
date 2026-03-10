'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AdminShell from '@/components/admin/AdminShell';
import { adminApi } from '@/lib/api';

export default function NewProductPage() {
    const router = useRouter();
    const [form, setForm] = useState({
        name: '', model: '', slug: '', summary: '',
        description: '', coverImage: '', status: 'draft', publishedAt: '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [uploadingImg, setUploadingImg] = useState(false); // Phase 56

    const handleChange = (field: string, value: string) =>
        setForm(prev => ({ ...prev, [field]: value }));

    const generateSlug = (name: string) =>
        name.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^\w-]/g, '').replace(/--+/g, '-');

    const handleNameChange = (v: string) => {
        handleChange('name', v);
        if (!form.slug) handleChange('slug', generateSlug(v));
    };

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
            await adminApi.createProduct(token, {
                ...form,
                publishedAt: form.status === 'published' ? (form.publishedAt || new Date().toISOString()) : null,
            });
            router.push('/admin/products');
        } catch (err: any) {
            setError(err?.message || '保存失败');
        }
        setSaving(false);
    };

    return (
        <AdminShell>
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center gap-3 mb-6">
                    <Link href="/admin/products" className="btn-ghost text-sm">← 返回列表</Link>
                    <h1 className="text-h2 text-navy-900">新建产品</h1>
                </div>

                {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 mb-6 text-sm">{error}</div>}

                <div className="card border border-navy-100 p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1">产品名称 *</label>
                            <input type="text" className="input" value={form.name}
                                onChange={e => handleNameChange(e.target.value)} placeholder="如：企业级网盘" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1">型号 *</label>
                            <input type="text" className="input" value={form.model}
                                onChange={e => handleChange('model', e.target.value)} placeholder="如：DS923+" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-navy-700 mb-1">Slug（URL）*</label>
                        <input type="text" className="input font-mono text-sm" value={form.slug}
                            onChange={e => handleChange('slug', e.target.value)} placeholder="ds923-plus" />
                        <p className="text-xs text-navy-400 mt-1">全小写英文、数字、短横线，唯一标识</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-navy-700 mb-1">简介摘要</label>
                        <textarea rows={2} className="input resize-none" value={form.summary}
                            onChange={e => handleChange('summary', e.target.value)} placeholder="一句话描述产品..." />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-navy-700 mb-1">详细描述</label>
                        <textarea rows={4} className="input resize-none" value={form.description}
                            onChange={e => handleChange('description', e.target.value)} placeholder="产品详细介绍..." />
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
                            {saving ? '保存中...' : '创建产品'}
                        </button>
                        <Link href="/admin/products" className="btn-ghost px-6">取消</Link>
                    </div>
                </div>
            </div>
        </AdminShell>
    );
}
