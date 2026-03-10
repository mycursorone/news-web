import Link from 'next/link';
import { publicApi } from '@/lib/api';

export default async function HomePage() {
  let channels: any[] = [];
  try {
    channels = await publicApi.getChannels();
  } catch {
    channels = [];
  }

  return (
    <>
      {/* ─── Hero Section ───────────────────────────────────────── */}
      <section className="relative gradient-hero overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cta-400 rounded-full blur-[120px]" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-cta-300 rounded-full blur-[150px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cta-500 rounded-full blur-[200px] opacity-20" />
        </div>

        <div className="relative section-container py-24 lg:py-36">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm text-cta-200 mb-6 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-cta-400 animate-pulse-soft" />
              行业领先的 NAS 存储解决方案
            </div>

            <h1 className="text-4xl lg:text-hero text-white mb-6 animate-fade-in-up">
              为您的行业打造
              <span className="text-gradient-gold block mt-2">专属数据保护方案</span>
            </h1>

            <p className="text-lg lg:text-xl text-navy-300 mb-10 leading-relaxed max-w-2xl animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
              覆盖医疗影像、超融合备份、制造业数据管理、教育科研等核心场景，
              提供从数据存储到灾难恢复的完整解决方案。
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <Link href="/solutions" className="btn-primary text-base px-8 py-3.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                浏览全部方案
              </Link>
              <Link href="/cases" className="btn bg-white/10 backdrop-blur-sm text-white border border-white/20 text-base px-8 py-3.5 hover:bg-white/20">
                查看成功案例
              </Link>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            {[
              { value: '50+', label: '行业方案' },
              { value: '200+', label: '成功案例' },
              { value: '99.99%', label: '数据可靠性' },
              { value: '7×24', label: '技术支持' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="text-center p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
              >
                <div className="text-2xl lg:text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-navy-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Channel Cards ──────────────────────────────────────── */}
      <section className="section-container py-20">
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1 rounded-full bg-cta-50 text-cta-600 text-xs font-semibold tracking-wider uppercase mb-4">
            行业方案
          </span>
          <h2 className="text-h2 text-navy-900 mb-4">按行业探索解决方案</h2>
          <p className="text-body text-navy-500 max-w-2xl mx-auto">
            针对不同行业的数据存储需求，我们提供定制化的 NAS 存储与备份解决方案
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {channels.map((channel, index) => (
            <Link
              key={channel.id}
              href={`/solutions/channel/${channel.slug}`}
              className="card-interactive p-6 border border-navy-100 group animate-fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-2xl gradient-cta flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>

              <h3 className="text-h4 text-navy-900 mb-2 group-hover:text-cta-600 transition-colors">
                {channel.name}
              </h3>
              <p className="text-small text-navy-500 mb-4 line-clamp-2">
                {channel.description}
              </p>

              <div className="flex items-center gap-2 text-xs text-cta-500 font-medium">
                <span>{channel._count?.solutions || 0} 个方案</span>
                <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── Features Section ───────────────────────────────────── */}
      <section className="gradient-subtle py-20">
        <div className="section-container">
          <div className="text-center mb-14">
            <span className="inline-block px-4 py-1 rounded-full bg-cta-50 text-cta-600 text-xs font-semibold tracking-wider uppercase mb-4">
              核心优势
            </span>
            <h2 className="text-h2 text-navy-900 mb-4">为什么选择我们</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: '企业级数据保护',
                desc: '支持 RAID、快照、增量备份、异地容灾等多层保护，确保数据无忧。',
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                ),
              },
              {
                title: '高性能存储引擎',
                desc: 'SSD 缓存加速、NVMe 全闪存阵列，满足高并发 IO 密集型业务负载。',
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                ),
              },
              {
                title: '弹性扩展架构',
                desc: '支持在线扩容，从 TB 到 PB 级无缝扩展，按需增长不中断业务。',
                icon: (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                ),
              },
            ].map((feature) => (
              <div key={feature.title} className="card p-8 border border-navy-100 text-center">
                <div className="w-14 h-14 rounded-2xl bg-cta-50 flex items-center justify-center mx-auto mb-5">
                  <svg className="w-7 h-7 text-cta-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    {feature.icon}
                  </svg>
                </div>
                <h3 className="text-h4 text-navy-900 mb-3">{feature.title}</h3>
                <p className="text-small text-navy-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ────────────────────────────────────────── */}
      <section className="section-container py-20">
        <div className="gradient-hero rounded-4xl p-12 lg:p-16 text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-cta-400 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-400 rounded-full blur-[80px]" />
          </div>

          <div className="relative z-10">
            <h2 className="text-h2 lg:text-h1 text-white mb-4">
              准备好了吗？
            </h2>
            <p className="text-lg text-navy-300 mb-8 max-w-xl mx-auto">
              探索适合您行业的存储方案，或联系我们的技术团队获取专属建议。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/solutions" className="btn bg-white text-navy-900 font-semibold px-8 py-3.5 rounded-xl hover:bg-navy-50 transition-colors">
                立即探索
              </Link>
              <Link href="/news" className="btn border border-white/30 text-white px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors">
                最新资讯
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
