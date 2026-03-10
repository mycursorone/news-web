import React from 'react';

interface FaqItem {
    q: string;
    a: string;
}

interface Props {
    faqs: FaqItem[];
}

export default function FaqVisualSync({ faqs }: Props) {
    if (!faqs || faqs.length === 0) return null;

    return (
        <section id="faq-section" className="mt-16 pt-10 border-t-2 border-dashed border-slate-200">
            <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </span>
                    常见问题与解答
                </h2>
                <p className="text-sm text-slate-500 mt-2">为您整理的关于此内容的常见疑惑及专业解答</p>
            </div>
            <div className="space-y-4">
                {faqs.map((faq, idx) => (
                    <details key={idx} className="group bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
                        <summary className="flex items-center justify-between gap-4 px-6 py-5 cursor-pointer list-none select-none hover:bg-slate-100/50 transition-colors">
                            <h3 className="text-[15px] font-bold text-slate-800 leading-snug">{faq.q}</h3>
                            <div className="w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center flex-shrink-0 group-open:rotate-180 transition-transform duration-300">
                                <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </div>
                        </summary>
                        <div className="px-6 pb-6 pt-2 text-sm text-slate-600 leading-relaxed border-t border-slate-100 relative">
                            <div className="absolute left-6 top-6 w-1 h-1 rounded-full bg-blue-400"></div>
                            <p className="pl-4 whitespace-pre-wrap">{faq.a}</p>
                        </div>
                    </details>
                ))}
            </div>
        </section>
    );
}
