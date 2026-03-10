
import React, { useState, useRef, useEffect } from 'react';
import { SolutionSection, RelatedCase, RelatedProduct, CaseSubPage } from '../types';

interface Props {
  caseItem: SolutionSection | null;
  onClose: () => void;
  onSwitchCase?: (newCase: SolutionSection) => void;
}

export const CaseDetailOverlay: React.FC<Props> = ({ caseItem, onClose, onSwitchCase }) => {
  // 1. 扩展 viewingMode 类型，支持 'product'
  const [viewingMode, setViewingMode] = useState<'solution' | 'case' | 'product'>('solution');
  const [activePageIndex, setActivePageIndex] = useState(0); // 当前选中的解决方案文章
  const [activeCaseIndex, setActiveCaseIndex] = useState(0); // 当前选中的实施案例文章
  const [activeProductIndex, setActiveProductIndex] = useState(0); // 当前选中的产品
  const [activeChapterIndex, setActiveChapterIndex] = useState(0); // 文章内部选中的章节
  
  // 扩展 rightPanelMode，支持 product 模式下的 tab
  const [rightPanelMode, setRightPanelMode] = useState<'products' | 'extra' | 'solutions' | 'cases'>('products');
  
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [isIndexView, setIsIndexView] = useState(false);
  
  const navHoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resourceHoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastScrollTime = useRef<number>(0);

  // 切换方案、文章或案例模式时重置索引
  useEffect(() => {
    setActiveChapterIndex(0);
    setHoveredItemId(null);
  }, [caseItem?.id, activePageIndex, activeCaseIndex, activeProductIndex, viewingMode]);

  // 重置视图状态
  useEffect(() => {
    setIsIndexView(false);
    setViewingMode('solution');
    setRightPanelMode('products');
  }, [caseItem?.id]);

  // 当进入产品模式时，默认右侧显示“关联方案”
  useEffect(() => {
    if (viewingMode === 'product') {
        setRightPanelMode('solutions');
    } else {
        // 退出产品模式时，默认显示产品列表
        setRightPanelMode('products');
    }
  }, [viewingMode]);

  if (!caseItem || !caseItem.details) return null;

  // 获取当前正在显示的文章对象（方案、案例或产品）
  const getCurrentArticle = () => {
    if (viewingMode === 'solution') {
      return caseItem.details!.pages[activePageIndex];
    } else if (viewingMode === 'case') {
      return caseItem.details!.relatedCases[activeCaseIndex];
    } else {
      // 构造产品详情对象，复用文章结构
      const prod = caseItem.details!.relatedProducts[activeProductIndex];
      return {
        title: `${prod.model} ${prod.name}`,
        content: prod.description,
        // 构造虚拟章节以适配 UI
        sections: [
          { title: '产品概览', content: prod.description },
          { title: '核心参数', content: `型号: ${prod.model}\n定位: ${prod.name}\n\n该设备专为企业级高可用环境设计，支持 Synology High Availability (SHA) 双机热备，确保业务零中断。搭配 Btrfs 文件系统，提供快照复制、数据自愈等高级数据保护功能。` }
        ],
        image: prod.image // 携带图片信息
      };
    }
  };

  const activeArticle = getCurrentArticle();
  if (!activeArticle) return null;

  const chapters = activeArticle.sections || [];
  const activeChapter = chapters[activeChapterIndex] || { title: activeArticle.title || (activeArticle as RelatedCase).client, content: activeArticle.content };
  const paragraphs = (activeChapter.content || "").split('\n\n').filter(p => p.trim().length > 0);

  const handleChapterMouseEnter = (index: number) => {
    if (navHoverTimeout.current) clearTimeout(navHoverTimeout.current);
    navHoverTimeout.current = setTimeout(() => {
      setActiveChapterIndex(index);
      setIsIndexView(false);
    }, 200);
  };

  const handleResourceMouseEnter = (id: string) => {
    if (resourceHoverTimeout.current) clearTimeout(resourceHoverTimeout.current);
    resourceHoverTimeout.current = setTimeout(() => {
      setHoveredItemId(id);
    }, 300);
  };

  const handleResourceMouseLeave = () => {
    if (resourceHoverTimeout.current) clearTimeout(resourceHoverTimeout.current);
    setHoveredItemId(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (isIndexView) return; 
    const now = Date.now();
    if (now - lastScrollTime.current < 800) return; 

    if (e.target instanceof HTMLElement && !e.target.closest('.scrollable-content')) {
        if (e.deltaY > 50) {
          if (activeChapterIndex < chapters.length - 1) {
            setActiveChapterIndex(prev => prev + 1);
            lastScrollTime.current = now;
          }
        } else if (e.deltaY < -50) {
          if (activeChapterIndex > 0) {
            setActiveChapterIndex(prev => prev - 1);
            lastScrollTime.current = now;
          }
        }
    }
  };

  const currentIndustryName = caseItem.title.split('：')[0];

  return (
    <div 
      className="fixed inset-0 z-[100] bg-white flex animate-in fade-in duration-700 overflow-hidden"
      onWheel={handleWheel}
    >
      {/* 1. 顶部导航 */}
      <header className="fixed top-0 left-0 w-full h-16 lg:h-20 px-6 lg:px-12 flex justify-between items-center bg-white border-b border-slate-100 z-[120]">
        <div className="flex items-center space-x-8">
          <button 
            onClick={() => isIndexView ? setIsIndexView(false) : onClose()} 
            className="group flex items-center space-x-2 text-slate-500 hover:text-blue-600 transition-all pr-6 border-r border-slate-200"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
              <svg className="w-4 h-4 transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] hidden lg:block">
              {isIndexView ? '返回正文' : '退出阅读'}
            </span>
          </button>
          <div className="flex flex-col">
            <span className="text-[9px] font-black text-blue-600 uppercase tracking-[0.4em] mb-1">
              {isIndexView ? 'DIRECTORY' : `${viewingMode.toUpperCase()} SECTION 0${activeChapterIndex + 1}`}
            </span>
            <h2 className="text-base lg:text-lg font-black text-slate-900 tracking-tighter truncate max-w-[400px]">
              {isIndexView ? `${currentIndustryName}实战矩阵` : activeChapter.title}
            </h2>
          </div>
        </div>
        
        {!isIndexView && chapters.length > 0 && (
          <nav className="hidden xl:flex items-center space-x-1 bg-slate-50 p-1 rounded-xl">
            {chapters.map((ch, i) => (
              <button 
                key={i} 
                onMouseEnter={() => handleChapterMouseEnter(i)}
                onClick={() => setActiveChapterIndex(i)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all 
                  ${activeChapterIndex === i ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-blue-600'}`}
              >
                <span>{ch.title.slice(0, 4)}</span>
              </button>
            ))}
          </nav>
        )}

        <button onClick={onClose} className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-all shadow-lg active:scale-90">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </header>

      <aside className="w-16 lg:w-20 border-r border-slate-50 flex flex-col items-center justify-center space-y-5 z-20 bg-slate-50/10 pt-20">
         {!isIndexView && chapters.length > 0 && chapters.map((_, i) => (
           <button 
            key={i}
            onClick={() => setActiveChapterIndex(i)}
            className={`w-1 transition-all duration-500 rounded-full ${activeChapterIndex === i ? 'h-10 bg-blue-600' : 'h-3 bg-slate-200 hover:bg-blue-300'}`}
           />
         ))}
         {isIndexView && <div className="w-1 h-10 bg-blue-600 rounded-full shadow-lg"></div>}
      </aside>

      <div className="flex-1 flex pt-16 lg:pt-20">
        {/* 2. 左侧正文区 - 深度克隆设计 */}
        <main className="flex-[3.5] px-10 lg:px-16 xl:px-24 pt-8 pb-10 flex flex-col relative overflow-hidden bg-white">
          {isIndexView ? (
            /* 3x3 矩阵索引视图 */
            <div className="animate-in fade-in slide-in-from-bottom-5 duration-700 h-full flex flex-col">
               <div className="mb-6 lg:mb-8 flex-shrink-0">
                  <h1 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tighter mb-4">
                    {currentIndustryName}<span className="text-blue-600">案例/方案矩阵</span>
                  </h1>
                  <p className="text-slate-500 font-medium max-w-2xl">
                    深度解析群晖在{currentIndustryName}的核心落地实践。
                  </p>
               </div>
               <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 pb-10 overflow-y-auto custom-scrollbar pr-2">
                  {(viewingMode === 'solution' ? caseItem.details.pages : caseItem.details.relatedCases).map((item: any, i) => (
                    <div 
                      key={i}
                      onClick={() => { viewingMode === 'solution' ? setActivePageIndex(i) : setActiveCaseIndex(i); setIsIndexView(false); }}
                      className="group p-5 bg-slate-50 rounded-[2rem] border border-slate-100 cursor-pointer transition-all hover:bg-white hover:shadow-2xl hover:border-blue-300 relative overflow-hidden"
                    >
                       <div className="flex justify-between items-start mb-5 relative z-10">
                          <span className="text-4xl font-black text-slate-200 group-hover:text-blue-200 transition-colors">0{i+1}</span>
                          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:rotate-45">
                             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                          </div>
                       </div>
                       <h3 className="text-slate-900 text-[15px] lg:text-[17px] font-black mb-3 group-hover:text-blue-600 transition-colors leading-tight relative z-10">
                         {viewingMode === 'solution' ? item.title : (item.client + ': ' + item.title)}
                       </h3>
                    </div>
                  ))}
               </div>
            </div>
          ) : (
            /* 经典双栏文章视图 - 克隆设计 */
            <div key={viewingMode + '-' + activeChapterIndex + '-' + activeProductIndex} className="animate-in fade-in slide-in-from-bottom-5 duration-700 flex flex-col h-full w-full">
              <div className="mb-6 lg:mb-10 flex-shrink-0">
                 <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 leading-tight tracking-tighter mb-4">
                   {activeChapter.title}
                 </h1>
                 <div className="w-16 h-1 bg-blue-600"></div>
              </div>

              <div className="flex-1 relative overflow-hidden mb-12"> 
                 <div 
                   className="w-full text-slate-600 leading-[2.2] text-base lg:text-[1.125rem] font-medium text-justify 
                              lg:columns-2 gap-16 xl:gap-24 h-full scrollable-content overflow-y-auto pr-4 custom-scrollbar"
                   style={{ columnFill: 'auto', WebkitColumnFill: 'auto' }}
                 >
                    {/* 产品模式下显式展示图片 */}
                    {viewingMode === 'product' && (activeArticle as any).image && (
                       <div className="mb-8 break-inside-avoid">
                          <img src={(activeArticle as any).image} className="w-full h-auto rounded-2xl shadow-lg border border-slate-100 mix-blend-multiply" alt="Product" />
                       </div>
                    )}

                    {paragraphs.map((para, index) => (
                      <p key={index} className="mb-8 last:mb-0">
                        {index === 0 ? (
                          <><span className="text-6xl font-black text-slate-900 float-left mr-4 mt-1 leading-[0.8] select-none">{para.charAt(0)}</span>{para.slice(1)}</>
                        ) : para}
                      </p>
                    ))}
                 </div>
              </div>

              <div className="mt-auto pt-6 border-t border-slate-100 flex items-center justify-between flex-shrink-0 bg-white">
                 <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">DOC TYPE:</span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded text-[9px] font-black uppercase border border-blue-100">
                      {viewingMode === 'solution' ? 'Architecture Analysis' : viewingMode === 'case' ? 'Practical Case Report' : 'Product Specs'}
                    </span>
                 </div>
                 <div className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.4em]">
                     {viewingMode === 'solution' ? 'Solution Brief' : viewingMode === 'case' ? 'Case Study' : 'Hardware Info'}
                 </div>
              </div>
            </div>
          )}
        </main>

        {/* 3. 右侧资源面板 - 克隆设计逻辑 */}
        <aside className="flex-[2] bg-slate-50/50 border-l border-slate-100 flex flex-col overflow-hidden">
           <div className="p-6 lg:p-8 flex-shrink-0">
              <div className="bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-sm">
                <button 
                  onClick={() => setIsIndexView(!isIndexView)}
                  className="w-full text-[13px] font-black text-blue-600 uppercase tracking-[0.1em] mb-6 flex items-center justify-between hover:text-blue-700 transition-colors group"
                >
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full bg-blue-600 mr-3 animate-pulse"></div>
                    {currentIndustryName}{viewingMode === 'solution' ? '解决方案' : viewingMode === 'case' ? '实施案例' : '硬件详情'}
                  </div>
                  <svg className={`w-5 h-5 transition-all duration-300 ${isIndexView ? 'rotate-90 text-slate-300' : 'group-hover:translate-x-1'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
                
                {/* 行业/产品 标题列表 (Top List) */}
                <div className="flex flex-col space-y-3">
                  {(() => {
                    let listItems: any[] = [];
                    // 如果在产品模式，Top List 可以显示产品列表，或者当前类别
                    // 按照需求：点击产品后，右侧有“解决方案列表”和“案件方案列表”（下方 Tab），
                    // Top List 保持一致或者显示产品列表比较合理，让用户切换产品。
                    // 这里逻辑：如果 viewingMode 是 product，显示相关产品列表。
                    if (viewingMode === 'product') {
                         listItems = caseItem.details.relatedProducts;
                    } else {
                         // 否则显示当前模式的列表（方案 或 案例）
                         listItems = (viewingMode === 'solution' ? caseItem.details.pages : caseItem.details.relatedCases);
                    }

                    return listItems.slice(0, 4).map((item, i) => (
                        <button
                          key={i}
                          onClick={() => { 
                            if(viewingMode === 'solution') setActivePageIndex(i); 
                            else if(viewingMode === 'case') setActiveCaseIndex(i);
                            else setActiveProductIndex(i); // Product mode switch
                            setIsIndexView(false); 
                          }}
                          className={`flex items-center justify-between p-3.5 rounded-2xl transition-all text-left group
                            ${(!isIndexView && (
                                (viewingMode === 'solution' && activePageIndex === i) || 
                                (viewingMode === 'case' && activeCaseIndex === i) ||
                                (viewingMode === 'product' && activeProductIndex === i)
                            )) 
                              ? 'bg-blue-600 text-white shadow-xl translate-x-1' 
                              : 'bg-slate-50 text-slate-600 hover:bg-white hover:shadow-md hover:text-blue-600'}`}
                        >
                          <div className="flex items-center space-x-4 min-w-0">
                            <span className={`text-[11px] font-black w-7 h-7 flex items-center justify-center rounded-lg transition-colors
                              ${(!isIndexView && (
                                    (viewingMode === 'solution' && activePageIndex === i) || 
                                    (viewingMode === 'case' && activeCaseIndex === i) ||
                                    (viewingMode === 'product' && activeProductIndex === i)
                                )) ? 'bg-blue-500/50' : 'bg-slate-200/50 text-slate-400'}`}>
                              {i+1}
                            </span>
                            <span className="text-[13px] font-black tracking-tight truncate leading-none">
                              {viewingMode === 'product' 
                                ? (item as RelatedProduct).model 
                                : viewingMode === 'solution' 
                                    ? item.title.split('解决方案')[0] 
                                    : (item as RelatedCase).client}
                            </span>
                          </div>
                          <div className={`w-1.5 h-1.5 rounded-full transition-all ${(!isIndexView && (
                                (viewingMode === 'solution' && activePageIndex === i) || 
                                (viewingMode === 'case' && activeCaseIndex === i) ||
                                (viewingMode === 'product' && activeProductIndex === i)
                            )) ? 'bg-white scale-150' : 'bg-transparent'}`}></div>
                        </button>
                    ));
                  })()}
                </div>
              </div>
           </div>

           {/* 下方标签页切换 */}
           <div className="px-6 lg:px-8 pb-5 flex-shrink-0">
              <div className="flex bg-slate-200/40 p-1.5 rounded-2xl border border-slate-200/60 shadow-inner">
                {viewingMode === 'product' ? (
                   // 产品模式下的 Tab：关联方案 | 实战案例
                   <>
                    <button 
                      onMouseEnter={() => setRightPanelMode('solutions')}
                      className={`flex-1 py-3 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300
                        ${rightPanelMode === 'solutions' ? 'bg-white text-slate-900 shadow-md translate-y-[-1px]' : 'text-slate-400 hover:text-blue-600'}`}
                    >
                      关联方案
                    </button>
                    <button 
                      onMouseEnter={() => setRightPanelMode('cases')}
                      className={`flex-1 py-3 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300
                        ${rightPanelMode === 'cases' ? 'bg-white text-slate-900 shadow-md translate-y-[-1px]' : 'text-slate-400 hover:text-blue-600'}`}
                    >
                      实战案例
                    </button>
                   </>
                ) : (
                   // 普通模式下的 Tab：核心硬件 | 切换方案/案例
                   <>
                    <button 
                      onMouseEnter={() => setRightPanelMode('products')}
                      className={`flex-1 py-3 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300
                        ${rightPanelMode === 'products' ? 'bg-white text-slate-900 shadow-md translate-y-[-1px]' : 'text-slate-400 hover:text-blue-600'}`}
                    >
                      核心硬件
                    </button>
                    <button 
                      onMouseEnter={() => setRightPanelMode('extra')}
                      onClick={() => {
                        const nextMode = viewingMode === 'solution' ? 'case' : 'solution';
                        setViewingMode(nextMode);
                        setIsIndexView(true);
                        setRightPanelMode('extra');
                        if (nextMode === 'solution') setActivePageIndex(0);
                        else setActiveCaseIndex(0);
                      }}
                      className={`flex-1 py-3 rounded-xl text-[12px] font-black uppercase tracking-widest transition-all duration-300
                        ${rightPanelMode === 'extra' ? 'bg-white text-slate-900 shadow-md translate-y-[-1px]' : 'text-slate-400 hover:text-blue-600'}`}
                    >
                      {viewingMode === 'solution' ? '实施案例' : '解决方案'}
                    </button>
                   </>
                )}
              </div>
           </div>

           {/* 详细资源列表 - 修复 Hover 边框遮挡 Bug */}
           <div className="flex-1 px-6 lg:px-8 overflow-y-auto custom-scrollbar pb-10 pt-2">
              <div key={rightPanelMode + viewingMode} className="animate-in fade-in slide-in-from-right-4 duration-500 flex flex-col gap-4">
                 {/* 渲染产品列表 */}
                 {rightPanelMode === 'products' && (
                   caseItem.details.relatedProducts.map((prod, i) => (
                     <div 
                        key={i} 
                        // 点击产品进入产品详情模式
                        onClick={() => {
                            setViewingMode('product');
                            setActiveProductIndex(i);
                            setIsIndexView(false);
                        }}
                        className={`group min-h-[104px] flex items-center space-x-5 p-4 bg-white border rounded-[2rem] transition-all duration-500 cursor-pointer
                          ${(viewingMode === 'product' && activeProductIndex === i) || hoveredItemId === `prod-${i}` ? 'border-blue-500 shadow-2xl -translate-y-1 relative z-10' : 'border-slate-100 shadow-sm relative z-0'}`}
                        onMouseEnter={() => handleResourceMouseEnter(`prod-${i}`)}
                        onMouseLeave={handleResourceMouseLeave}
                     >
                        <div className="w-24 h-20 bg-slate-50 rounded-2xl flex items-center justify-center p-2.5 flex-shrink-0 border border-slate-100">
                          <img src={prod.image} className="w-full h-full object-contain mix-blend-multiply" alt="" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[9px] font-black px-2 py-1 bg-blue-50 text-blue-600 rounded-lg uppercase mb-2 inline-block">{prod.model}</span>
                          <h4 className="text-slate-900 font-black text-sm truncate leading-tight">{prod.name}</h4>
                        </div>
                     </div>
                   ))
                 )}

                 {/* 渲染方案列表 (extra in case/sol mode, or solutions in product mode) */}
                 {(rightPanelMode === 'extra' && viewingMode === 'case') || rightPanelMode === 'solutions' ? (
                     caseItem.details.pages.slice(0, 5).map((item, i) => (
                        <div 
                           key={i} 
                           onClick={() => {
                             setViewingMode('solution');
                             setActivePageIndex(i);
                             setIsIndexView(false);
                             setRightPanelMode('extra'); // Reset if coming from product
                           }}
                           className={`group min-h-[104px] flex items-center space-x-5 p-3 bg-white border rounded-[2rem] transition-all duration-500 cursor-pointer
                             ${hoveredItemId === `sol-${i}` ? 'border-blue-500 shadow-2xl -translate-y-1 relative z-10' : 'border-slate-100 shadow-sm relative z-0'}`}
                           onMouseEnter={() => handleResourceMouseEnter(`sol-${i}`)}
                           onMouseLeave={handleResourceMouseLeave}
                        >
                           <div className="w-24 h-full min-h-[80px] rounded-2xl overflow-hidden flex-shrink-0 bg-slate-100 flex items-center justify-center">
                                {/* 解决方案列表通常显示序号或图标，这里显示序号以保持一致 */}
                                <div className="text-2xl font-black text-slate-300">0{i+1}</div>
                           </div>
                           <div className="min-w-0 flex-1">
                             <p className="text-[9px] font-black uppercase text-blue-600 mb-1.5">Solution</p>
                             <h4 className="text-slate-900 font-black text-sm leading-snug line-clamp-2">{item.title}</h4>
                           </div>
                        </div>
                     ))
                 ) : null}

                 {/* 渲染案例列表 (extra in solution mode, or cases in product mode) */}
                 {(rightPanelMode === 'extra' && viewingMode === 'solution') || rightPanelMode === 'cases' ? (
                     caseItem.details.relatedCases.slice(0, 5).map((item, i) => (
                        <div 
                           key={i} 
                           onClick={() => {
                             setViewingMode('case');
                             setActiveCaseIndex(i);
                             setIsIndexView(false);
                             setRightPanelMode('extra');
                           }}
                           className={`group min-h-[104px] flex items-center space-x-5 p-3 bg-white border rounded-[2rem] transition-all duration-500 cursor-pointer
                             ${hoveredItemId === `case-${i}` ? 'border-blue-500 shadow-2xl -translate-y-1 relative z-10' : 'border-slate-100 shadow-sm relative z-0'}`}
                           onMouseEnter={() => handleResourceMouseEnter(`case-${i}`)}
                           onMouseLeave={handleResourceMouseLeave}
                        >
                           <div className="w-24 h-full min-h-[80px] rounded-2xl overflow-hidden flex-shrink-0 bg-slate-100 flex items-center justify-center">
                                <img src={item.image} className="w-full h-full object-cover" alt="" />
                           </div>
                           <div className="min-w-0 flex-1">
                             <p className="text-[9px] font-black uppercase text-blue-600 mb-1.5">Case Study</p>
                             <h4 className="text-slate-900 font-black text-sm leading-snug line-clamp-2">{item.client}</h4>
                           </div>
                        </div>
                     ))
                 ) : null}
              </div>
           </div>
        </aside>
      </div>
    </div>
  );
};
