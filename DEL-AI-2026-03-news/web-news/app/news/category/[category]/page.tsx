import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Search, Calendar, ArrowRight } from 'lucide-react';
import { getNewsByCategorySlug, getCategoryBySlug, categoryTree, getAllNews } from '@/lib/data';

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const resolvedParams = await params;
  const categoryInfo = getCategoryBySlug(resolvedParams.category);
  if (!categoryInfo) return { title: 'Not Found' };
  return {
    title: `${categoryInfo.name} - 新闻中心 - SEOPro出海营销`,
    description: `阅读关于${categoryInfo.name}的最新文章。`,
  };
}

// Generate static params for all known categories and subcategories
export async function generateStaticParams() {
  const slugs: string[] = [];
  categoryTree.forEach(node => {
    slugs.push(node.slug);
    if (node.children) {
      node.children.forEach(child => slugs.push(child.slug));
    }
  });
  return slugs.map((slug) => ({
    category: slug,
  }));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const resolvedParams = await params;
  const categorySlug = resolvedParams.category;
  
  const categoryInfo = getCategoryBySlug(categorySlug);
  
  // Validate category exists
  if (!categoryInfo) {
    notFound();
  }

  const filteredNews = getNewsByCategorySlug(categorySlug);
  const popularPosts = getAllNews().slice(0, 4);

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

      {/* Hero Section */}
      <div className="bg-blue-900 text-white py-12">
        <div className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">分类：{categoryInfo.name}</h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto">
            共找到 {filteredNews.length} 篇相关文章
          </p>
        </div>
      </div>

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center text-sm text-gray-500">
          <Link href="/" className="hover:text-blue-600">首页</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <Link href="/news" className="hover:text-blue-600">新闻中心</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-gray-900 font-medium">{categoryInfo.name}</span>
        </div>
      </div>

      <main className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Left Content - News List */}
          <div className="flex-1">
            {/* Filter and Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex flex-wrap gap-2">
                <Link href="/news" className="px-5 py-2 text-sm rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
                  全部文章
                </Link>
                {categoryTree.map((cat) => (
                  <Link 
                    key={cat.slug}
                    href={`/news/category/${cat.slug}`}
                    className={`px-5 py-2 text-sm rounded-full transition-colors ${
                      cat.slug === categorySlug
                        ? 'bg-blue-600 text-white font-medium' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* News Grid - 3 Columns */}
            {filteredNews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredNews.map((news) => (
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
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 font-medium tracking-wide uppercase">
                        <Calendar className="w-3.5 h-3.5" />
                        <time dateTime={news.publishDate}>{news.publishDate}</time>
                      </div>
                      <Link href={`/news/${news.slug}`} className="block group-hover:text-blue-600 transition-colors">
                        <h2 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2 leading-snug">
                          {news.title}
                        </h2>
                      </Link>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-5 flex-1 leading-relaxed">
                        {news.description}
                      </p>
                      <Link href={`/news/${news.slug}`} className="inline-flex items-center text-blue-600 font-semibold text-sm hover:text-blue-800 mt-auto">
                        阅读全文 <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-gray-500 text-lg">该分类下暂无文章。</p>
                <Link href="/news" className="mt-4 inline-block text-blue-600 hover:underline">返回全部新闻</Link>
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="w-full lg:w-80 xl:w-96 flex flex-col gap-8 flex-shrink-0 lg:sticky lg:top-24 h-fit self-start max-h-[calc(100vh-6rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Hover-to-Expand Categories Widget */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 border-l-4 border-blue-600 pl-3 mb-6">文章分类</h3>
              <ul className="space-y-1">
                {categoryTree.map((cat) => {
                  // Determine if this category or its children are currently active
                  const isActiveParent = cat.slug === categorySlug;
                  const isActiveChild = cat.children?.some(c => c.slug === categorySlug);
                  const isOpen = isActiveParent || isActiveChild;

                  return (
                    <li key={cat.slug} className="border-b border-gray-50 last:border-0 pb-1 last:pb-0 group">
                      {cat.children ? (
                        <>
                          <div className={`flex items-center justify-between cursor-pointer list-none font-medium py-2.5 px-2 rounded-lg transition-colors ${isActiveParent && !isActiveChild ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'}`}>
                            <span className="flex items-center gap-2">
                              {cat.name}
                            </span>
                            <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-90 text-blue-600' : 'text-gray-400 group-hover:rotate-90'}`} />
                          </div>
                          {/* Inline Dropdown Menu */}
                          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96' : 'max-h-0 group-hover:max-h-96'}`}>
                            <ul className="pl-4 mt-1 mb-2 space-y-1 border-l-2 border-gray-100 ml-3">
                              {cat.children.map(child => {
                                const isChildActive = child.slug === categorySlug;
                                return (
                                  <li key={child.slug}>
                                    <Link 
                                      href={`/news/category/${child.slug}`} 
                                      className={`block text-sm py-2 px-2 rounded-md transition-colors ${isChildActive ? 'text-blue-600 bg-blue-50 font-medium' : 'text-gray-500 hover:text-blue-600 hover:bg-blue-50'}`}
                                    >
                                      {child.name}
                                    </Link>
                                  </li>
                                )
                              })}
                            </ul>
                          </div>
                        </>
                      ) : (
                        <Link 
                          href={`/news/category/${cat.slug}`} 
                          className={`flex items-center justify-between font-medium py-2.5 px-2 rounded-lg transition-colors ${isActiveParent ? 'text-blue-600 bg-blue-50' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'}`}
                        >
                          {cat.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Popular Posts Widget */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 border-l-4 border-emerald-500 pl-3 mb-6">热门文章</h3>
              <div className="space-y-3">
                {popularPosts.map((item, i) => (
                  <Link 
                    href={`/news/${item.slug}`} 
                    key={i} 
                    className="group flex gap-4 items-start p-2 -mx-2 rounded-xl hover:bg-gray-50 transition-all duration-300 hover:translate-x-1"
                  >
                    <div className="relative h-20 w-24 flex-shrink-0 rounded-lg overflow-hidden shadow-sm">
                      <Image 
                        src={item.coverImage} 
                        alt={item.title} 
                        fill 
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex flex-col justify-center h-20">
                      <h4 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 line-clamp-2 leading-snug mb-1.5 transition-colors">{item.title}</h4>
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
