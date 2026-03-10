import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, Search, Calendar, ArrowRight } from 'lucide-react';
import { getAllNews, categoryTree } from '@/lib/data';

export const metadata = {
  title: '新闻中心与行业动态 - SEOPro出海营销',
  description: '获取最新的谷歌SEO优化技巧、独立站建设指南、B2B海外营销策略以及SEOPro公司动态。帮助企业成功出海，获取精准流量。',
};

export default function NewsIndexPage() {
  const newsList = getAllNews();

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
            <Link href="/" className="text-gray-600 hover:text-blue-600 font-medium">首页</Link>
            <Link href="/news" className="text-blue-600 font-medium border-b-2 border-blue-600 pb-1">新闻中心</Link>
            <Link href="/solutions" className="text-gray-600 hover:text-blue-600 font-medium">解决方案</Link>
            <Link href="/products" className="text-gray-600 hover:text-blue-600 font-medium">产品中心</Link>
            <Link href="/cases" className="text-gray-600 hover:text-blue-600 font-medium">客户案例</Link>
          </nav>
        </div>
      </header>

      {/* Unified Super Sticky Header (Breadcrumbs + Search ONLY) */}
      <div className="sticky top-16 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm py-3">
        <div className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Left: Breadcrumbs ONLY */}
            <div className="flex items-center text-sm text-gray-500">
              <Link href="/" className="hover:text-blue-600">首页</Link>
              <ChevronRight className="w-4 h-4 mx-1" />
              <span className="text-gray-900 font-medium">新闻中心</span>
            </div>
            {/* Right: Search */}
            <div className="relative w-full md:w-64 flex-shrink-0">
              <input 
                type="text" 
                placeholder="搜索文章..." 
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* SEO-Optimized H1 Title Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">新闻中心与行业洞察</h1>
          <p className="text-gray-600 text-lg">掌握前沿的谷歌SEO趋势、出海营销策略与独立站运营干货。</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 relative items-start">
          
          {/* Left Content - News List */}
          <div className="flex-1 min-w-0">
            {/* News Grid - Now 3 Columns on large screens */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {newsList.map((news) => (
                <article key={news.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col">
                  <Link href={`/news/${news.slug}`} className="block relative aspect-[16/9] w-full overflow-hidden">
                    <Image 
                      src={news.coverImage} 
                      alt={news.title} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                      {news.categoryName}
                    </div>
                  </Link>
                  <div className="p-6 flex flex-col flex-1 h-full">
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 font-medium tracking-wide uppercase">
                      <Calendar className="w-3.5 h-3.5" />
                      <time dateTime={news.publishDate}>{news.publishDate}</time>
                    </div>
                    <Link href={`/news/${news.slug}`} className="block group-hover:text-blue-600 transition-colors mb-3 min-h-[3.5rem]">
                      <h2 className="text-lg font-bold text-gray-900 line-clamp-2 leading-snug">
                        {news.title}
                      </h2>
                    </Link>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-5 leading-relaxed min-h-[2.5rem]">
                      {news.description}
                    </p>
                    <div className="mt-auto">
                      <Link href={`/news/${news.slug}`} className="inline-flex items-center text-blue-600 font-semibold text-sm hover:text-blue-800">
                        阅读全文 <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            <div className="mt-14 flex justify-center">
              <nav className="flex items-center gap-2">
                <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-600 text-white font-medium shadow-sm">1</button>
                <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium">2</button>
                <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium">3</button>
                <span className="text-gray-500 px-2">...</span>
                <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </nav>
            </div>
          </div>

          {/* Right Sidebar - Wider on large screens, now Sticky */}
          <aside className="w-full lg:w-80 xl:w-96 flex flex-col gap-5 flex-shrink-0 lg:sticky lg:top-[8.5rem] h-fit self-start max-h-[calc(100vh-8.5rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Hover-to-Expand Categories Widget (Inline) */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="text-lg font-bold text-gray-900 border-l-4 border-blue-600 pl-3 mb-4">文章分类</h3>
              <ul className="space-y-1">
                {categoryTree.map((cat) => (
                  <li key={cat.slug} className="border-b border-gray-50 last:border-0 pb-1 last:pb-0 group">
                    {cat.children ? (
                      <>
                        <div className="flex items-center justify-between cursor-pointer list-none text-gray-700 hover:text-blue-600 font-medium py-2.5 px-2 rounded-lg hover:bg-gray-50 transition-colors">
                          <span className="flex items-center gap-2">
                            {cat.name}
                          </span>
                          <ChevronRight className="w-4 h-4 text-gray-400 transition-transform duration-200 group-hover:rotate-90" />
                        </div>
                        {/* Inline Dropdown Menu - Hidden by default, expands on group hover */}
                        <div className="overflow-hidden max-h-0 group-hover:max-h-96 transition-all duration-300 ease-in-out">
                          <ul className="pl-4 mt-1 mb-2 space-y-1 border-l-2 border-gray-100 ml-3">
                            {cat.children.map(child => (
                              <li key={child.slug}>
                                <Link 
                                  href={`/news/category/${child.slug}`} 
                                  className="block text-gray-500 hover:text-blue-600 text-sm py-2 px-2 rounded-md hover:bg-blue-50 transition-colors"
                                >
                                  {child.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    ) : (
                      <Link 
                        href={`/news/category/${cat.slug}`} 
                        className="flex items-center justify-between text-gray-700 hover:text-blue-600 font-medium py-2.5 px-2 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        {cat.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Posts Widget */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="text-lg font-bold text-gray-900 border-l-4 border-emerald-500 pl-3 mb-4">热门文章</h3>
              <div className="space-y-2">
                {newsList.slice(0, 5).map((item, i) => (
                  <Link 
                    href={`/news/${item.slug}`} 
                    key={i} 
                    className="group flex gap-3 items-start p-2 -mx-2 rounded-xl hover:bg-gray-50 transition-all duration-300 hover:translate-x-1"
                  >
                    <div className="relative w-24 aspect-[16/9] flex-shrink-0 rounded-lg overflow-hidden shadow-sm">
                      <Image 
                        src={item.coverImage} 
                        alt={item.title} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex flex-col justify-start flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 line-clamp-2 leading-snug mb-1 transition-colors">{item.title}</h4>
                      <span className="text-xs text-gray-400 font-medium">{item.publishDate}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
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
