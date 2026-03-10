import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
    title: '管理后台 - NAS Portal',
};

export default function AdminPage() {
    redirect('/admin/dashboard');
}
