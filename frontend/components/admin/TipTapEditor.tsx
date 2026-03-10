'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { useState, useCallback, useEffect } from 'react';
import InternalLinkPicker, { type InternalLink } from './InternalLinkPicker';

interface TipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

/**
 * 简易 HTML 格式化：在块级标签前后插入换行 + 缩进
 * 适合 TipTap 产出的干净 HTML（无嵌套 div 地狱），足够日常编辑
 */
function formatHtml(raw: string): string {
  // 块级标签列表
  const blockTags = 'p|h[1-6]|div|ul|ol|li|blockquote|table|thead|tbody|tr|th|td|hr|br|img|figure|figcaption|pre|section|article';

  let formatted = raw
    // 在块级开始标签前换行
    .replace(new RegExp(`<(${blockTags})(\\s|>|/)`, 'gi'), '\n<$1$2')
    // 在块级结束标签后换行
    .replace(new RegExp(`</(${blockTags})>`, 'gi'), '</$1>\n');

  // 清理连续多余空行 → 只保留单换行，不刻意留白空行
  formatted = formatted.replace(/\n{2,}/g, '\n');

  // 简单缩进：li、td、th 等子级标签缩进 2 空格
  const lines = formatted.split('\n');
  let indent = 0;
  const indentedLines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '';

    // 结束标签先减缩进
    if (/^<\/(ul|ol|table|thead|tbody|tr|blockquote)>/i.test(trimmed)) {
      indent = Math.max(0, indent - 1);
    }

    const result = '  '.repeat(indent) + trimmed;

    // 开始标签后加缩进
    if (/^<(ul|ol|table|thead|tbody|tr|blockquote)(\s|>)/i.test(trimmed) &&
      !trimmed.includes('</')) {
      indent += 1;
    }

    return result;
  });

  return indentedLines.join('\n').trim();
}

/** 工具栏按钮 */
function ToolbarButton({ active, onClick, title, children }: {
  active?: boolean; onClick: () => void; title: string; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded text-xs transition-colors ${active ? 'bg-cta-500 text-white' : 'text-navy-500 hover:bg-navy-100'
        }`}
    >
      {children}
    </button>
  );
}

export default function TipTapEditor({ content, onChange, placeholder = '输入内容...' }: TipTapEditorProps) {
  const [sourceMode, setSourceMode] = useState(false);
  const [sourceHtml, setSourceHtml] = useState('');
  const [showLinkPicker, setShowLinkPicker] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [imgUrl, setImgUrl] = useState('');
  const [imgAlt, setImgAlt] = useState('');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [3, 4] },
      }),
      Image.configure({ inline: false, allowBase64: true }),
      Link.configure({ openOnClick: false, autolink: true }),
      Placeholder.configure({ placeholder }),
    ],
    content,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none min-h-[120px] px-3 py-2 text-navy-800',
      },
    },
  });

  // 同步外部 content 变化（如 DOCX 导入）
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSource = useCallback(() => {
    if (!editor) return;
    if (sourceMode) {
      editor.commands.setContent(sourceHtml, { emitUpdate: false });
      onChange(sourceHtml);
      setSourceMode(false);
    } else {
      setSourceHtml(formatHtml(editor.getHTML()));
      setSourceMode(true);
    }
  }, [editor, sourceMode, sourceHtml, onChange]);

  const openImageDialog = useCallback(() => {
    setImgUrl('');
    setImgAlt('');
    setShowImageDialog(true);
  }, []);

  const insertImage = useCallback(() => {
    if (!editor || !imgUrl.trim()) return;
    editor.chain().focus().setImage({ src: imgUrl.trim(), alt: imgAlt.trim() || undefined }).run();
    setShowImageDialog(false);
  }, [editor, imgUrl, imgAlt]);

  const addLink = useCallback(() => {
    if (!editor) return;
    const url = window.prompt('链接 URL');
    if (url) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }
  }, [editor]);

  const insertInternalLink = useCallback((link: InternalLink) => {
    if (!editor) return;
    const typePrefix: Record<string, string> = { solution: 'solutions', case: 'cases', news: 'news' };
    const href = `/${typePrefix[link.targetType]}/${link.targetSlug}`;
    editor.chain().focus()
      .insertContent(`<a href="${href}" data-internal-link="${link.targetType}:${link.targetId}">${link.anchorText}</a> `)
      .run();
    setShowLinkPicker(false);
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="border border-navy-200 rounded-lg overflow-hidden bg-white">
      {/* 工具栏 */}
      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-navy-100 bg-navy-50 flex-wrap">
        <ToolbarButton active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} title="粗体">
          <span className="font-bold">B</span>
        </ToolbarButton>
        <ToolbarButton active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} title="斜体">
          <span className="italic">I</span>
        </ToolbarButton>
        <div className="w-px h-4 bg-navy-200 mx-1" />
        <ToolbarButton active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} title="H3">
          H3
        </ToolbarButton>
        <ToolbarButton active={editor.isActive('heading', { level: 4 })} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} title="H4">
          H4
        </ToolbarButton>
        <div className="w-px h-4 bg-navy-200 mx-1" />
        <ToolbarButton active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} title="无序列表">
          •
        </ToolbarButton>
        <ToolbarButton active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} title="有序列表">
          1.
        </ToolbarButton>
        <div className="w-px h-4 bg-navy-200 mx-1" />
        <ToolbarButton onClick={openImageDialog} title="插入图片">
          🖼
        </ToolbarButton>
        <ToolbarButton active={editor.isActive('link')} onClick={addLink} title="插入链接">
          🔗
        </ToolbarButton>
        <ToolbarButton active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()} title="引用">
          &ldquo;
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="分隔线">
          ─
        </ToolbarButton>
        <ToolbarButton onClick={() => setShowLinkPicker(true)} title="插入内链">
          📎
        </ToolbarButton>
        {/* 源码切换 */}
        <div className="ml-auto">
          <ToolbarButton active={sourceMode} onClick={toggleSource} title="HTML 源码">
            &lt;/&gt;
          </ToolbarButton>
        </div>
      </div>

      {/* 编辑区 */}
      {sourceMode ? (
        <div className="grid grid-cols-2 min-h-[400px]">
          {/* 左侧实时预览区 (依然是绑定的 editor，且可被选区) */}
          <div className="bg-white overflow-y-auto border-r border-navy-200">
            <EditorContent editor={editor} />
          </div>
          {/* 右侧 HTML 源码编辑区 */}
          <textarea
            value={sourceHtml}
            onChange={e => {
              const val = e.target.value;
              setSourceHtml(val);
              // 双向绑定：HTML敲下去瞬间，左边和父组件就会跟着变
              editor.commands.setContent(val, { emitUpdate: false });
              onChange(val);
            }}
            className="w-full h-full px-4 py-3 font-mono text-[13px] leading-relaxed text-slate-800 bg-slate-50 border-l border-navy-100 resize-y focus:outline-none focus:ring-inset focus:ring-1 focus:ring-cta-200 placeholder-slate-400 custom-scrollbar"
            spellCheck={false}
            placeholder="<!-- 在此编写原生 HTML 或 Tailwind 类名，左侧将实时渲染预览... -->"
          />
        </div>
      ) : (
        <EditorContent editor={editor} />
      )}

      {showImageDialog && (
        <div className="border-t border-navy-100 bg-navy-50 px-3 py-3">
          <div className="text-xs font-bold text-navy-600 mb-2">插入图片</div>
          <div className="flex flex-col gap-2">
            <input
              type="text" placeholder="图片 URL" value={imgUrl}
              onChange={e => setImgUrl(e.target.value)}
              className="px-2 py-1.5 text-sm border border-navy-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-cta-500"
              autoFocus
            />
            <input
              type="text" placeholder="Alt 描述文字（SEO 必填）" value={imgAlt}
              onChange={e => setImgAlt(e.target.value)}
              className="px-2 py-1.5 text-sm border border-navy-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-cta-500"
            />
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowImageDialog(false)}
                className="px-3 py-1 text-xs text-navy-500 hover:bg-navy-100 rounded transition-colors">取消</button>
              <button type="button" onClick={insertImage} disabled={!imgUrl.trim()}
                className="px-3 py-1 text-xs bg-cta-500 text-white rounded hover:bg-cta-600 transition-colors disabled:opacity-50">插入</button>
            </div>
          </div>
        </div>
      )}

      {showLinkPicker && (
        <InternalLinkPicker
          onInsert={insertInternalLink}
          onClose={() => setShowLinkPicker(false)}
        />
      )}
    </div>
  );
}
