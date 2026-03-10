'use client';

import { useState, useEffect, useCallback } from 'react';

interface OutlineItem {
    id: string;
    title: string;
    level: number;
}

interface Props {
    outline: OutlineItem[];
}

const truncateTitle = (str: string) => {
    return str.length > 12 ? str.slice(0, 12) + '...' : str;
};

export default function ScrollSpy({ outline }: Props) {
    const [activeId, setActiveId] = useState<string>(outline[0]?.id || '');

    const handleScroll = useCallback(() => {
        const headings = outline.map(item => document.getElementById(item.id)).filter(Boolean);
        const scrollPosition = window.scrollY + 210; // offset for sticky nav + sticky header

        for (let i = headings.length - 1; i >= 0; i--) {
            const heading = headings[i];
            if (heading && heading.offsetTop <= scrollPosition) {
                setActiveId(outline[i].id);
                return;
            }
        }
        if (outline.length > 0) setActiveId(outline[0].id);
    }, [outline]);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll(); // initial check
        return () => window.removeEventListener('scroll', handleScroll);
    }, [handleScroll]);

    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            // Force disable HTML global smooth scrolling temporarily
            document.documentElement.style.scrollBehavior = 'auto';

            const offset = 182;
            const top = el.offsetTop - offset;
            window.scrollTo({ top });

            // Restore global CSS scroll behavior
            setTimeout(() => {
                document.documentElement.style.scrollBehavior = '';
            }, 50);
        }
    };

    return (
        <nav className="bg-slate-50/50 border border-slate-200 rounded-[1.5rem] p-4 shadow-sm">
            <div className="flex items-center mb-4 px-2">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mr-2.5" />
                <h3 className="text-[13px] font-black text-slate-800 tracking-wide">
                    本页导航
                </h3>
            </div>
            <ul className="space-y-1">
                {outline.map((item) => (
                    <li key={item.id}>
                        <button
                            onClick={() => scrollTo(item.id)}
                            onMouseEnter={() => scrollTo(item.id)}
                            title={item.title}
                            className={`block w-full text-left text-[13px] py-2.5 px-3.5 rounded-xl transition-all duration-300 truncate whitespace-nowrap overflow-hidden ${activeId === item.id
                                ? 'bg-white text-blue-600 font-bold shadow-sm border border-slate-200/80 -translate-y-px'
                                : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 border border-transparent'
                                }`}
                        >
                            {truncateTitle(item.title)}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
