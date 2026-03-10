export interface CategoryNode {
  name: string;
  slug: string;
  children?: CategoryNode[];
}

export const categoryTree: CategoryNode[] = [
  {
    name: 'SEO优化',
    slug: 'seo',
    children: [
      { name: '技术SEO', slug: 'technical-seo' },
      { name: '内容SEO', slug: 'content-seo' },
      { name: '外链建设', slug: 'link-building' },
    ]
  },
  {
    name: '独立站建设',
    slug: 'website',
    children: [
      { name: 'B2B建站', slug: 'b2b-website' },
      { name: 'B2C建站', slug: 'b2c-website' },
    ]
  },
  {
    name: '海外营销',
    slug: 'marketing',
    children: [
      { name: '社交媒体', slug: 'social-media' },
      { name: '邮件营销', slug: 'email-marketing' },
    ]
  },
  {
    name: '行业动态',
    slug: 'industry',
  }
];

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  description: string;
  content: string;
  categoryName: string;
  categorySlug: string;
  tags: string[];
  author: string;
  publishDate: string;
  coverImage: string;
  seoTitle?: string;
  seoDescription?: string;
}

export const newsData: NewsArticle[] = [
  {
    id: '1',
    slug: '2026-b2b-seo-strategy',
    title: '2026年企业出海如何利用独立站进行谷歌SEO优化与精准引流？',
    description: '随着全球化进程的加速，越来越多的中国企业选择“出海”寻找新的增长点。本文将为您深度解析2026年最新的出海SEO趋势与实战技巧。',
    content: '<p>内容详见正文...</p>',
    categoryName: '技术SEO',
    categorySlug: 'technical-seo',
    tags: ['独立站推广', 'Google SEO', 'B2B营销'],
    author: 'SEO专家团队',
    publishDate: '2026-03-03',
    coverImage: 'https://picsum.photos/seed/seo1/800/500',
  },
  {
    id: '2',
    slug: 'b2b-website-conversion-rate-optimization',
    title: 'B2B外贸网站如何提升转化率？5个关键页面设计技巧',
    description: '有了流量却没有询盘？这可能是你的网站设计出了问题。了解如何通过优化首页、产品页和关于我们页面来提升B2B网站的转化率。',
    content: '<p>内容详见正文...</p>',
    categoryName: 'B2B建站',
    categorySlug: 'b2b-website',
    tags: ['转化率优化', 'B2B建站', '用户体验'],
    author: 'UX设计团队',
    publishDate: '2026-02-28',
    coverImage: 'https://picsum.photos/seed/b2b/800/500',
  },
  {
    id: '3',
    slug: 'google-sge-impact-on-seo',
    title: 'Google SGE（生成式AI搜索）对传统SEO的影响及应对策略',
    description: 'Google全面引入AI生成摘要（SGE），传统的排名策略是否失效？企业应该如何调整内容策略以适应新的搜索形态？',
    content: '<p>内容详见正文...</p>',
    categoryName: '行业动态',
    categorySlug: 'industry',
    tags: ['Google SGE', 'AI搜索', 'SEO趋势'],
    author: '技术SEO专家',
    publishDate: '2026-02-15',
    coverImage: 'https://picsum.photos/seed/ai/800/500',
  },
  {
    id: '4',
    slug: 'high-quality-backlinks-content-marketing',
    title: '如何利用内容营销获取高质量的外链（Backlinks）？',
    description: '外链依然是Google排名的核心因素之一。本文分享了3种被验证有效的内容营销策略，帮助你自然获取高权重外链。',
    content: '<p>内容详见正文...</p>',
    categoryName: '外链建设',
    categorySlug: 'link-building',
    tags: ['外链建设', '内容营销', 'PR公关'],
    author: '内容营销总监',
    publishDate: '2026-02-10',
    coverImage: 'https://picsum.photos/seed/link/800/500',
  },
  {
    id: '5',
    slug: 'multilingual-seo-localization-guide',
    title: '多语种网站SEO本地化指南：不仅仅是翻译',
    description: '想要打开小语种市场，仅仅翻译网页内容是不够的。你需要了解Hreflang标签的正确使用方法以及本地化关键词研究。',
    content: '<p>内容详见正文...</p>',
    categoryName: '技术SEO',
    categorySlug: 'technical-seo',
    tags: ['多语种SEO', 'Hreflang', '本地化'],
    author: '国际化SEO专家',
    publishDate: '2026-02-05',
    coverImage: 'https://picsum.photos/seed/global/800/500',
  },
  {
    id: '6',
    slug: 'seopro-wins-2025-award',
    title: 'SEOPro荣获“2025年度最佳出海营销服务商”称号',
    description: '在刚刚结束的全球跨境电商大会上，SEOPro凭借卓越的服务质量和客户口碑，斩获年度大奖。',
    content: '<p>内容详见正文...</p>',
    categoryName: '行业动态',
    categorySlug: 'industry',
    tags: ['公司新闻', '获奖荣誉'],
    author: 'PR团队',
    publishDate: '2026-01-20',
    coverImage: 'https://picsum.photos/seed/award/800/500',
  },
  {
    id: '7',
    slug: 'b2c-shopify-vs-custom-build',
    title: '2026年B2C独立站建站指南：Shopify vs 自建站',
    description: '做跨境电商B2C，到底是用Shopify建站好，还是用WooCommerce或完全自建站好？深度对比优劣势。',
    content: '<p>内容详见正文...</p>',
    categoryName: 'B2C建站',
    categorySlug: 'b2c-website',
    tags: ['Shopify', 'B2C建站', '跨境电商'],
    author: '电商技术专家',
    publishDate: '2026-01-15',
    coverImage: 'https://picsum.photos/seed/ecommerce/800/500',
  },
  {
    id: '8',
    slug: 'social-media-seo-synergy',
    title: '社交媒体营销如何反哺独立站SEO？',
    description: '社交媒体的链接虽然是Nofollow，但社媒带来的品牌曝光、流量点击和用户互动，对Google SEO有着不可忽视的间接促进作用。',
    content: '<p>内容详见正文...</p>',
    categoryName: '社交媒体',
    categorySlug: 'social-media',
    tags: ['社媒营销', 'SEO协同', '品牌引流'],
    author: '社媒运营专家',
    publishDate: '2026-01-10',
    coverImage: 'https://picsum.photos/seed/social/800/500',
  },
  {
    id: '9',
    slug: 'b2b-email-marketing-automation',
    title: '邮件营销(EDM)自动化：提升B2B客户复购率的秘密武器',
    description: '获取一个新客户的成本是挽留老客户的5倍。教你如何搭建自动化的邮件营销工作流，持续培育B2B潜在客户。',
    content: '<p>内容详见正文...</p>',
    categoryName: '邮件营销',
    categorySlug: 'email-marketing',
    tags: ['EDM', '营销自动化', '客户培育'],
    author: '营销自动化专家',
    publishDate: '2026-01-05',
    coverImage: 'https://picsum.photos/seed/email/800/500',
  },
  {
    id: '10',
    slug: 'core-web-vitals-optimization',
    title: '核心网页指标(Core Web Vitals)优化实战：让你的网站秒开',
    description: 'LCP, FID, CLS... 这些晦涩的技术指标直接影响你的Google排名。本文提供了一套完整的前端性能优化实战指南。',
    content: '<p>内容详见正文...</p>',
    categoryName: '技术SEO',
    categorySlug: 'technical-seo',
    tags: ['前端优化', 'Core Web Vitals', '页面速度'],
    author: '前端架构师',
    publishDate: '2025-12-28',
    coverImage: 'https://picsum.photos/seed/speed/800/500',
  },
  {
    id: '11',
    slug: 'google-eeat-principles-explained',
    title: '什么是高质量内容？Google EEAT 原则深度解析',
    description: '经验(Experience)、专业(Expertise)、权威(Authoritativeness)、信任(Trustworthiness)。掌握EEAT，就掌握了Google内容排名的密码。',
    content: '<p>内容详见正文...</p>',
    categoryName: '内容SEO',
    categorySlug: 'content-seo',
    tags: ['EEAT', '高质量内容', 'Google算法'],
    author: 'SEO内容主编',
    publishDate: '2025-12-20',
    coverImage: 'https://picsum.photos/seed/eeat/800/500',
  },
  {
    id: '12',
    slug: '2026-h1-global-market-report',
    title: '2026上半年出海行业数据报告：哪些市场正在爆发？',
    description: '基于海量搜索数据与行业洞察，我们为您揭示2026年最具潜力的海外新兴市场与热门品类。',
    content: '<p>内容详见正文...</p>',
    categoryName: '行业动态',
    categorySlug: 'industry',
    tags: ['数据报告', '市场趋势', '出海洞察'],
    author: '数据分析团队',
    publishDate: '2025-12-15',
    coverImage: 'https://picsum.photos/seed/data/800/500',
  }
];

export function getNewsBySlug(slug: string): NewsArticle | undefined {
  return newsData.find(article => article.slug === slug);
}

export function getAllNews(): NewsArticle[] {
  return newsData;
}

export function getCategoryBySlug(slug: string): { name: string, slug: string } | undefined {
  for (const node of categoryTree) {
    if (node.slug === slug) return { name: node.name, slug: node.slug };
    if (node.children) {
      const child = node.children.find(c => c.slug === slug);
      if (child) return { name: child.name, slug: child.slug };
    }
  }
  return undefined;
}

export function getNewsByCategorySlug(slug: string): NewsArticle[] {
  // If it's a parent category, we should ideally return all news in its subcategories too.
  const parentNode = categoryTree.find(n => n.slug === slug);
  if (parentNode) {
    // It's a parent category. Get all slugs of its children + itself
    const validSlugs = [parentNode.slug];
    if (parentNode.children) {
      parentNode.children.forEach(c => validSlugs.push(c.slug));
    }
    return newsData.filter(news => validSlugs.includes(news.categorySlug));
  }
  
  // It's a subcategory or doesn't exist
  return newsData.filter(news => news.categorySlug === slug);
}
