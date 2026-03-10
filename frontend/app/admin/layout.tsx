import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
    title: "CMS 管理后台 - NAS Portal",
    robots: { index: false, follow: false },
};

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
