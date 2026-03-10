'use client';

import { usePathname } from 'next/navigation';

export default function MainLayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith('/admin');

    return (
        <main className={`flex-1 ${isAdmin ? '' : 'pt-[var(--nav-height)]'}`}>
            {children}
        </main>
    );
}
