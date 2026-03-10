import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";
import MainLayoutWrapper from "@/components/public/MainLayoutWrapper";

export const metadata: Metadata = {
  title: {
    default: "NAS 存储解决方案 | 行业专属备份与灾难恢复",
    template: "%s | NAS Solutions Portal",
  },
  description:
    "面向医疗、制造、教育、金融行业的NAS存储与备份解决方案。专业的数据保护、灾难恢复和协同办公方案。",
  keywords: ["NAS存储", "数据备份", "灾难恢复", "企业存储", "PACS存储", "信创"],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://192.168.3.6:3000"),
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "NAS Solutions Portal",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col">
        <Navbar />
        <MainLayoutWrapper>
          {children}
        </MainLayoutWrapper>
        <Footer />
      </body>
    </html>
  );
}
