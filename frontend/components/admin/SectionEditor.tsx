'use client';

import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { type Section, type ContentType, createSection, getDefaultSections } from './SectionTemplates';

// TipTap 必须客户端渲染
const TipTapEditor = dynamic(() => import('./TipTapEditor'), { ssr: false });

interface SectionEditorProps {
  sections: Section[];
  onChange: (sections: Section[]) => void;
  contentType: ContentType;
}

export default function SectionEditor({ sections, onChange, contentType }: SectionEditorProps) {
  const [collapsedKeys, setCollapsedKeys] = useState<Set<string>>(new Set());

  /** 重置为默认模板 */
  const resetToTemplate = useCallback(() => {
    if (!window.confirm('确定要重置为默认模板？当前内容将丢失。')) return;
    onChange(getDefaultSections(contentType));
  }, [contentType, onChange]);

  /** 添加自定义段落 */
  const addSection = useCallback(() => {
    const title = window.prompt('段落标题（H2）', '新段落');
    if (!title) return;
    onChange([...sections, createSection(title)]);
  }, [sections, onChange]);

  /** 更新段落标题 */
  const updateTitle = useCallback((key: string, title: string) => {
    onChange(sections.map(s => s.key === key ? { ...s, title } : s));
  }, [sections, onChange]);

  /** 更新段落内容 */
  const updateContent = useCallback((key: string, content: string) => {
    onChange(sections.map(s => s.key === key ? { ...s, content } : s));
  }, [sections, onChange]);

  /** 删除段落 */
  const removeSection = useCallback((key: string) => {
    if (!window.confirm('确定删除此段落？')) return;
    onChange(sections.filter(s => s.key !== key));
  }, [sections, onChange]);

  /** 上移 */
  const moveUp = useCallback((index: number) => {
    if (index === 0) return;
    const arr = [...sections];
    [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
    onChange(arr);
  }, [sections, onChange]);

  /** 下移 */
  const moveDown = useCallback((index: number) => {
    if (index >= sections.length - 1) return;
    const arr = [...sections];
    [arr[index], arr[index + 1]] = [arr[index + 1], arr[index]];
    onChange(arr);
  }, [sections, onChange]);

  /** 折叠/展开 */
  const toggleCollapse = useCallback((key: string) => {
    setCollapsedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  return (
    <div className="space-y-3">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-navy-400">{sections.length} 个段落</span>
        <div className="flex items-center gap-2">
          <button type="button" onClick={resetToTemplate} className="text-xs text-navy-400 hover:text-navy-600 transition-colors">
            重置模板
          </button>
          <button type="button" onClick={addSection} className="btn-secondary text-xs py-1 px-2.5">
            + 添加段落
          </button>
        </div>
      </div>

      {/* 段落卡片列表 */}
      {sections.length === 0 ? (
        <div className="border-2 border-dashed border-navy-200 rounded-xl p-8 text-center">
          <p className="text-sm text-navy-500">暂无段落</p>
          <p className="text-xs text-navy-400 mt-1">点击"添加段落"或"重置模板"开始编辑</p>
        </div>
      ) : (
        sections.map((section, index) => {
          const collapsed = collapsedKeys.has(section.key);
          return (
            <div key={section.key} className="card border border-navy-100 overflow-hidden">
              {/* 段落头部 */}
              <div className="flex items-center gap-2 px-4 py-2.5 bg-navy-50 border-b border-navy-100">
                {/* 折叠按钮 */}
                <button type="button" onClick={() => toggleCollapse(section.key)} className="text-navy-400 hover:text-navy-600 transition-colors">
                  <svg className={`w-4 h-4 transition-transform ${collapsed ? '' : 'rotate-90'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>

                {/* H2 标题（可编辑） */}
                <input
                  type="text"
                  value={section.title}
                  onChange={e => updateTitle(section.key, e.target.value)}
                  className="flex-1 bg-transparent text-sm font-semibold text-navy-700 focus:outline-none focus:ring-1 focus:ring-cta-300 rounded px-1"
                  placeholder="段落标题..."
                />

                {/* 排序 + 删除 */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button type="button" onClick={() => moveUp(index)} disabled={index === 0}
                    className="p-1 text-navy-400 hover:text-navy-600 disabled:opacity-30 transition-colors" title="上移">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                    </svg>
                  </button>
                  <button type="button" onClick={() => moveDown(index)} disabled={index >= sections.length - 1}
                    className="p-1 text-navy-400 hover:text-navy-600 disabled:opacity-30 transition-colors" title="下移">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>
                  <button type="button" onClick={() => removeSection(section.key)}
                    className="p-1 text-navy-400 hover:text-red-500 transition-colors" title="删除段落">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* 段落内容（TipTap 编辑器） */}
              {!collapsed && (
                <div className="p-3">
                  <TipTapEditor
                    content={section.content}
                    onChange={html => updateContent(section.key, html)}
                    placeholder={`在此编辑「${section.title}」的内容...`}
                  />
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
