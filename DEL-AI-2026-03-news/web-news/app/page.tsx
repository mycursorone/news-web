import Image from 'next/image';
import Link from 'next/link';
import { Calendar, ChevronRight, Tag, User } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              S
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">SEO<span className="text-blue-600">Pro</span></span>
          </div>
          <nav className="hidden md:flex space-x-8">
            <Link href="/" className="text-blue-600 font-medium border-b-2 border-blue-600 pb-1">首页</Link>
            <Link href="/news" className="text-gray-600 hover:text-blue-600 font-medium">新闻中心</Link>
            <Link href="/solutions" className="text-gray-600 hover:text-blue-600 font-medium">解决方案</Link>
            <Link href="/products" className="text-gray-600 hover:text-blue-600 font-medium">产品中心</Link>
            <Link href="/cases" className="text-gray-600 hover:text-blue-600 font-medium">客户案例</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-20">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">全球化出海，从这里开始</h1>
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            我们提供顶级的独立站建设与谷歌SEO优化服务，帮助中国企业在海外市场获取精准流量，实现业绩倍增。
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/solutions" className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors">
              查看解决方案
            </Link>
            <Link href="/news" className="px-8 py-3 bg-white text-blue-600 border border-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-colors">
              阅读行业干货
            </Link>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 text-center text-sm">
        <div className="max-w-[1600px] w-[96%] mx-auto px-4">
          <p>© 2026 SEOPro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
