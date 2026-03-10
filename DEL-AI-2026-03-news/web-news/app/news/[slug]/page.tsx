import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, ChevronRight, Tag, User } from 'lucide-react';
import { getNewsBySlug, getAllNews, categoryTree } from '@/lib/data';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const article = getNewsBySlug(resolvedParams.slug);
  if (!article) return { title: 'Not Found' };
  return {
    title: article.seoTitle || `${article.title} - SEOPro`,
    description: article.seoDescription || article.description,
  };
}

// Generate static params for all known articles
export async function generateStaticParams() {
  const news = getAllNews();
  return news.map((article) => ({
    slug: article.slug,
  }));
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const article = getNewsBySlug(resolvedParams.slug);

  if (!article) {
    notFound();
  }

  // Get some popular posts for the sidebar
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

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center text-sm text-gray-500">
          <Link href="/" className="hover:text-blue-600">首页</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <Link href="/news" className="hover:text-blue-600">新闻中心</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <Link href={`/news/category/${article.categorySlug}`} className="hover:text-blue-600">{article.categoryName}</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-gray-900 font-medium truncate max-w-xs sm:max-w-md">{article.title}</span>
        </div>
      </div>

      <main className="max-w-[1600px] w-[96%] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Main Content - News Article (Left) */}
          <article className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:p-12">
            {/* H1 Tag - Crucial for SEO */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-8">
              {article.title}
            </h1>
            
            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 mb-10 pb-8 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span className="font-medium">{article.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <time dateTime={article.publishDate} className="font-medium">{article.publishDate}</time>
              </div>
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                <Link href={`/news/category/${article.categorySlug}`} className="text-blue-600 hover:underline font-medium">
                  {article.categoryName}
                </Link>
              </div>
            </div>

            {/* Cover Image */}
            <div className="relative w-full aspect-[21/9] mb-12 rounded-xl overflow-hidden shadow-sm">
              <Image 
                src={article.coverImage} 
                alt={article.title} 
                fill 
                className="object-cover"
                referrerPolicy="no-referrer"
                priority
              />
            </div>

            {/* Rich Text Content Area */}
            {/* We use dangerouslySetInnerHTML here because the content is HTML from our CMS/Data source */}
            <div 
              className="prose prose-lg prose-blue max-w-none prose-headings:font-bold prose-h2:text-3xl prose-h3:text-2xl prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-blue-600 hover:prose-a:text-blue-800"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {/* Tags */}
            <div className="mt-16 pt-8 border-t border-gray-100 flex flex-wrap gap-3">
              {article.tags.map((tag, idx) => (
                <span key={idx} className="px-4 py-1.5 bg-gray-50 border border-gray-200 text-gray-600 text-sm font-medium rounded-full hover:bg-gray-100 hover:text-blue-600 cursor-pointer transition-colors">
                  # {tag}
                </span>
              ))}
            </div>
          </article>

          {/* Right Sidebar */}
          <aside className="w-full lg:w-80 xl:w-96 flex flex-col gap-8 flex-shrink-0 lg:sticky lg:top-24 h-fit self-start max-h-[calc(100vh-6rem)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Hover-to-Expand Categories Widget */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 border-l-4 border-blue-600 pl-3 mb-6">文章分类</h3>
              <ul className="space-y-1">
                {categoryTree.map((cat) => {
                  const isActiveParent = cat.slug === article.categorySlug;
                  const isActiveChild = cat.children?.some(c => c.slug === article.categorySlug);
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
                                const isChildActive = child.slug === article.categorySlug;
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
              <h3 className="text-lg font-bold text-gray-900 border-l-4 border-emerald-500 pl-3 mb-6">热门文章推荐</h3>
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

            {/* Contact / Lead Gen Widget */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-md p-7 text-white">
              <h3 className="text-xl font-bold mb-3">需要专业的SEO诊断？</h3>
              <p className="text-blue-100 text-sm mb-6 leading-relaxed">填写您的网站URL，我们的专家将为您提供免费的初步SEO分析报告。</p>
              <form className="space-y-3">
                <input 
                  type="url" 
                  placeholder="https://your-website.com" 
                  className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                />
                <button type="button" className="w-full py-2.5 bg-white text-blue-700 font-bold rounded-lg hover:bg-gray-50 shadow-sm transition-colors">
                  免费获取报告
                </button>
              </form>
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
