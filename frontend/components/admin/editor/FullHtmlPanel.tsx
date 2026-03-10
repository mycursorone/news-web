'use client';

import { useMemo, useState } from 'react';
import type { Section } from '@/components/admin/SectionTemplates';

interface Props {
    sections: Section[];
    className?: string;
}

/** 从 sections 还原完整 HTML（与后端 processSections 逻辑一致） */
function sectionsToHtml(sections: Section[]): string {
    return sections
        .map(s => {
            const tag = s.level === 3 ? 'h3' : 'h2';
            const heading = `<${tag}>${s.title}</${tag}>`;
            const body = s.content?.trim() || '';
            return body ? `${heading}\n${body}` : heading;
        })
        .join('\n\n');
}

/** 简单 HTML 格式化（缩进，控制空行） */
function formatHtml(html: string): string {
    return html
        .replace(/>\s*</g, '>\n<')
        .replace(/\n{2,}/g, '\n')
        .trim();
}

export default function FullHtmlPanel({ sections, className }: Props) {
    const [copied, setCopied] = useState(false);

    const rawHtml = useMemo(() => sectionsToHtml(sections), [sections]);
    const formatted = useMemo(() => formatHtml(rawHtml), [rawHtml]);

    // 纯文字字数（去除所有 HTML 标签）
    const charCount = useMemo(
        () => rawHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, '').length,
        [rawHtml]
    );

    const handleCopy = () => {
        navigator.clipboard.writeText(formatted).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };

    return (
        <details className={`card border border-navy-100 overflow-hidden ${className ?? ''}`}>
            <summary className="px-5 py-3 flex items-center justify-between cursor-pointer select-none list-none hover:bg-navy-50/50 transition-colors">
                <span className="text-sm font-semibold text-navy-600 uppercase tracking-wider flex items-center gap-2">
                    <span className="font-mono text-navy-400 text-xs">&lt;/&gt;</span>
                    全文 HTML 源码
                </span>
                <div className="flex items-center gap-3">
                    <span className="text-xs text-navy-400">
                        字数: <span className="font-semibold text-navy-600">{charCount.toLocaleString()}</span>
                    </span>
                    <button
                        type="button"
                        onClick={e => { e.preventDefault(); handleCopy(); }}
                        className="text-xs text-cta-500 hover:text-cta-700 font-semibold transition-colors"
                    >
                        {copied ? '✅ 已复制' : '📋 复制'}
                    </button>
                </div>
            </summary>
            <div className="border-t border-navy-100">
                <pre className="px-4 py-3 font-mono text-[12px] leading-relaxed text-slate-700
                    bg-slate-50 overflow-x-auto max-h-80 custom-scrollbar whitespace-pre-wrap break-all">
                    {formatted || '（暂无内容）'}
                </pre>
            </div>
        </details>
    );
}
