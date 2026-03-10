'use client';

import { useState, useCallback, useMemo } from 'react';
import { adminApi } from '@/lib/api';

interface Props {
    currentImage?: string | null;
    onUploaded: (url: string) => void;
    /** 如 "1200 × 675"（16:9 文章封面）或 "320 × 200"（侧栏卡片） */
    recommendSize?: string;
    recommendNote?: string;
}

export default function CoverImageUpload({ currentImage, onUploaded, recommendSize, recommendNote }: Props) {
    const [uploading, setUploading] = useState(false);

    const handleUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const token = localStorage.getItem('admin_token') || '';
            const result = await adminApi.uploadImage(token, file);
            if (result?.url) onUploaded(result.url);
        } catch {
            // silent — parent pages can show errors
        }
        setUploading(false);
        e.target.value = '';
    }, [onUploaded]);

    const preview = useMemo(() => {
        if (!currentImage) return null;
        if (currentImage.startsWith('http')) return currentImage;
        const base = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || '';
        return `${base}${currentImage}`;
    }, [currentImage]);

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <label className={`btn-secondary text-xs cursor-pointer inline-flex items-center gap-1.5 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
                    {uploading ? (
                        <>
                            <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            上传中...
                        </>
                    ) : (
                        <>📷 上传图片</>
                    )}
                </label>
            </div>
            {(recommendSize || recommendNote) && (
                <p className="text-[10px] text-navy-400 leading-tight">
                    💡 推荐尺寸: <span className="font-semibold text-navy-500">{recommendSize}</span>
                    {recommendNote && ` — ${recommendNote}`}
                </p>
            )}
            {preview && (
                <img
                    src={preview}
                    alt="封面预览"
                    className="h-20 w-auto rounded-lg object-cover border border-navy-100"
                />
            )}
        </div>
    );
}
