'use client';

import { useState } from 'react';

interface DocxEditorProps {
    /** 通过 /uploads/docx/stored/ 访问的 DOCX 路径 */
    docxUrl: string;
    /** 显示的文件名 */
    filename: string;
    /** 关闭预览 */
    onClose?: () => void;
}

/**
 * DocxEditor — OnlyOffice 只读预览组件（方案 E）
 *
 * 仅用于在后台管理页面中预览 DOCX 原稿，不负责编辑和保存。
 * 内容更新通过重新上传 DOCX 实现。
 */
export default function DocxEditor({ docxUrl, filename, onClose }: DocxEditorProps) {
    const [loaded, setLoaded] = useState(false);

    // 构造 onlyoffice URL（通过 /office/ 子路径，同域访问）
    const officeUrl = `/office/#/?url=http://192.168.3.6${docxUrl}&filename=${encodeURIComponent(filename)}`;

    return (
        <div
            className="relative w-full rounded-xl overflow-hidden border border-navy-200 bg-navy-900"
            style={{ height: 'calc(100vh - 180px)', minHeight: '600px' }}
        >
            {/* ── 顶部工具栏 ──────────────────────────────────── */}
            <div className="flex items-center justify-between px-4 py-2 bg-navy-800 border-b border-navy-700 flex-shrink-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    <svg className="w-4 h-4 text-cta-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    <span className="text-xs text-navy-300 font-medium truncate max-w-[200px]" title={filename}>
                        {filename}
                    </span>
                    <span className="text-xs text-navy-500 px-2 py-0.5 rounded bg-navy-700/50">只读预览</span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                    {/* 新窗口打开 */}
                    <a
                        href={officeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-navy-400 hover:text-cta-300 transition-colors flex items-center gap-1"
                        title="在新窗口中打开"
                    >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                        </svg>
                    </a>

                    {/* 关闭按钮 */}
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="text-navy-400 hover:text-red-400 transition-colors"
                            title="关闭预览"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {/* ── 加载动画 ──────────────────────────────────── */}
            {!loaded && (
                <div className="absolute inset-0 top-[41px] flex items-center justify-center bg-navy-900/80 z-10">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-8 h-8 border-2 border-cta-400 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm text-navy-300">正在加载文档预览...</span>
                    </div>
                </div>
            )}

            {/* ── iframe ──────────────────────────────────── */}
            <iframe
                src={officeUrl}
                className="w-full border-0"
                style={{ height: 'calc(100% - 41px)' }}
                onLoad={() => setLoaded(true)}
                sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups allow-modals"
            />
        </div>
    );
}
