
import React, { useEffect, useState, useRef } from 'react';
import { CASES } from './constants';
import { ChatWidget } from './components/ChatWidget';
import { CaseDetailOverlay } from './components/CaseDetailOverlay';
import { SolutionSection } from './types';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState(0);
  const [viewingCase, setViewingCase] = useState<SolutionSection | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 动态更新 TDK (SEO 优化)
  useEffect(() => {
    const currentCase = CASES[activeSection];
    if (viewingCase) {
      document.title = `${viewingCase.title} - 技术解析 | Synology`;
    } else if (currentCase) {
      document.title = `${currentCase.title} - 群晖行业方案`;
    }
  }, [activeSection, viewingCase]);

  // 滚动监听与 Section 切换
  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        const scrollPosition = containerRef.current.scrollTop;
        const height = window.innerHeight;
        const newIndex = Math.round(scrollPosition / height);
        if (newIndex !== activeSection && newIndex >= 0 && newIndex < CASES.length) {
          setActiveSection(newIndex);
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    return () => container?.removeEventListener('scroll', handleScroll);
  }, [activeSection]);

  const scrollToSection = (index: number) => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: index * window.innerHeight,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-white text-slate-900 selection:bg-blue-100">
      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 w-full z-50 px-8 py-5 flex justify-between items-center bg-white/70 backdrop-blur-xl border-b border-slate-100 shadow-sm">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => scrollToSection(0)}>
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-xl text-white shadow-lg shadow-blue-200">S</div>
          <div>
            <p className="font-black text-xl leading-none text-slate-800">Synology</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600">Solutions</p>
          </div>
        </div>
        <nav className="hidden lg:flex space-x-10 text-xs font-bold tracking-widest uppercase text-slate-400">
          {CASES.map((item, i) => (
            <button 
              key={item.id} 
              onClick={() => scrollToSection(i)}
              className={`hover:text-blue-600 transition-colors ${activeSection === i ? 'text-blue-600' : ''}`}
            >
              {item.subtitle.split('与')[0]}
            </button>
          ))}
        </nav>
        <button className="px-6 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-full hover:bg-blue-600 transition-all shadow-lg">
          获取方案
        </button>
      </header>

      {/* 侧边导航锚点 */}
      <nav className="fixed right-10 top-1/2 -translate-y-1/2 z-40 flex flex-col space-y-6">
        {CASES.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollToSection(i)}
            className="group flex items-center justify-end"
          >
            <div className={`w-1.5 transition-all duration-300 rounded-full ${activeSection === i ? 'h-10 bg-blue-600' : 'h-3 bg-slate-200 group-hover:bg-slate-300'}`}></div>
          </button>
        ))}
      </nav>

      {/* 主滚动容器 */}
      <main 
        ref={containerRef}
        className="h-screen w-full overflow-y-auto snap-y snap-mandatory hide-scrollbar scroll-smooth"
      >
        {CASES.map((item, index) => (
          <section 
            key={item.id}
            id={item.id}
            className={`relative h-screen w-full snap-start flex items-center justify-center ${item.bgColor} overflow-hidden`}
          >
            <div className="container mx-auto px-6 lg:px-24 grid lg:grid-cols-2 gap-12 items-center">
              
              {/* 内容区 */}
              <article className={`space-y-8 transition-all duration-1000 transform ${activeSection === index ? 'translate-x-0 opacity-100' : '-translate-x-12 opacity-0'}`}>
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <span className={`w-12 h-1 rounded-full ${item.accentColor.replace('text', 'bg')}`}></span>
                    <span className={`text-xs font-black tracking-widest uppercase ${item.accentColor}`}>{item.subtitle}</span>
                  </div>
                  <h2 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
                    {item.title}
                  </h2>
                  <p className="text-lg text-slate-500 max-w-lg leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {item.features.map((feat, fi) => (
                    <div key={fi} className="px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-100 text-xs font-bold text-slate-600 shadow-sm">
                      {feat}
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => setViewingCase(item)}
                  className="inline-flex items-center space-x-4 px-8 py-4 bg-slate-900 text-white rounded-2xl hover:bg-blue-600 transition-all group"
                >
                  <span className="text-sm font-bold uppercase tracking-wider">深度技术报告</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </button>
              </article>

              {/* 预览图区 */}
              <div className={`relative transition-all duration-1000 delay-200 transform ${activeSection === index ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-12 opacity-0 scale-95'}`}>
                <div className="relative group">
                  <div className={`absolute -inset-10 rounded-[3rem] blur-[80px] opacity-10 ${item.accentColor.replace('text', 'bg')}`}></div>
                  <div 
                    className="relative aspect-[4/3] rounded-[2rem] overflow-hidden shadow-2xl border-[8px] border-white cursor-pointer"
                    onClick={() => setViewingCase(item)}
                  >
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        ))}
      </main>

      {/* 弹窗与 AI 组件 */}
      <CaseDetailOverlay 
        caseItem={viewingCase} 
        onClose={() => setViewingCase(null)} 
        onSwitchCase={(item) => setViewingCase(item)}
      />
      <ChatWidget />

      {/* 滚动提示 */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 opacity-20 animate-bounce flex flex-col items-center">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] mb-2">SCROLL</span>
        <div className="w-px h-8 bg-slate-900"></div>
      </div>
    </div>
  );
};

export default App;
