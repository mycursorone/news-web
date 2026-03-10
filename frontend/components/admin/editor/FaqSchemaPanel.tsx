'use client';

interface Faq { q: string; a: string; }

interface Props {
    faqs: Faq[];
    onChange: (faqs: Faq[]) => void;
}

export default function FaqSchemaPanel({ faqs, onChange }: Props) {
    const addFaq = () => onChange([...faqs, { q: '', a: '' }]);
    const removeFaq = (i: number) => onChange(faqs.filter((_, idx) => idx !== i));
    const updateFaq = (i: number, field: 'q' | 'a', value: string) => {
        const next = [...faqs];
        next[i] = { ...next[i], [field]: value };
        onChange(next);
    };

    return (
        <div className="pt-3 border-t border-navy-100">
            <label className="block text-xs font-medium tracking-wide text-amber-600 mb-2">
                💬 问答霸权 (FAQ Schema)
            </label>
            <div className="space-y-3">
                {faqs.map((faq, idx) => (
                    <div key={idx} className="p-3 bg-amber-50/50 border border-amber-100 rounded-lg space-y-2 relative">
                        <button
                            type="button"
                            onClick={() => removeFaq(idx)}
                            className="absolute top-2 right-2 text-navy-400 hover:text-danger-500"
                            aria-label="删除此问答"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <input
                            type="text"
                            placeholder="常见问题 (Q)..."
                            value={faq.q}
                            onChange={e => updateFaq(idx, 'q', e.target.value)}
                            className="input text-sm bg-white"
                        />
                        <textarea
                            placeholder="专业回答 (A)..."
                            value={faq.a}
                            onChange={e => updateFaq(idx, 'a', e.target.value)}
                            rows={2}
                            className="input text-sm bg-white resize-none"
                        />
                    </div>
                ))}
                <button
                    type="button"
                    onClick={addFaq}
                    className="w-full py-2 border-2 border-dashed border-amber-200 text-amber-600 text-xs font-bold rounded-lg hover:bg-amber-50 transition-colors"
                >
                    + 添加一组结构化问答
                </button>
                <p className="text-[10px] text-navy-400 leading-tight">
                    添加后，Google 极大概率以巨大的多行折叠框将其展现在搜索结果第一排 (Rich Snippets / FAQPage Schema)
                </p>
            </div>
        </div>
    );
}
