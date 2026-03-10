import { Suspense } from 'react';
import { Metadata } from 'next';
import CasesContent from './CasesContent';

export const metadata: Metadata = {
    title: '案例研究',
    description: '浏览 NAS 存储与备份解决方案的成功案例，了解不同行业的实际应用场景。',
};

export default function CasesPage() {
    return (
        <>
            {/* Header — 紧凑两行式布局 */}
            <section className="sticky top-[var(--nav-height)] z-40 transition-all duration-300">
                <div className="bg-slate-50/95 backdrop-blur-xl shadow-sm">
                    <div className="max-w-[1600px] mx-auto px-6 lg:px-8 pt-2.5 pb-2.5 border-b border-slate-200/80">
                        {/* Row 1: 面包屑 */}
                        <div className="flex items-center justify-between mb-1">
                            <div className="breadcrumb">
                                <a href="/">首页</a>
                                <span className="separator">/</span>
                                <span className="text-slate-800 font-medium">案例研究</span>
                            </div>
                        </div>

                        {/* Row 2: H1 标题同行 */}
                        <div className="flex items-center justify-center gap-3">
                            <h1 className="text-2xl lg:text-3xl font-black text-slate-900 leading-tight tracking-tight text-center">案例研究</h1>
                        </div>
                    </div>
                </div>
                {/* 分隔留白区 */}
                <div className="h-6 bg-[var(--bg-primary)]"></div>
            </section>

            {/* Content */}
            <Suspense fallback={
                <div className="max-w-[1600px] mx-auto px-6 lg:px-8 py-0 pb-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <div key={i} className="skeleton h-72 rounded-2xl" />
                        ))}
                    </div>
                </div>
            }>
                <CasesContent />
            </Suspense>
        </>
    );
}
