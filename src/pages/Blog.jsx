import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import AppNav from '../components/AppNav'
import {
  Film, Calendar, User, ArrowRight, ChevronLeft,
  ChevronRight, Sun, Moon, Search, Clock
} from 'lucide-react'

const POSTS = [
  {
    id: 1,
    slug: 'ai-subtitle-translation-guide',
    title: 'Hướng dẫn dịch phụ đề AI toàn diện 2026',
    titleEn: 'Complete AI Subtitle Translation Guide 2026',
    excerpt: 'Khám phá cách dịch phụ đề video bằng AI nhanh chóng và chính xác với các công cụ hiện đại.',
    excerptEn: 'Discover how to translate video subtitles using AI quickly and accurately with modern tools.',
    cover: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=400&fit=crop',
    date: '2026-06-20',
    author: 'KhoiVidev Team',
    authorAvatar: 'https://ui-avatars.com/api/?name=KhoiVidev&background=6366f1&color=fff',
    readTime: '5 min',
    category: 'AI',
  },
  {
    id: 2,
    slug: 'affiliate-dubbing-tips',
    title: 'Mẹo lồng tiếng affiliate hiệu quả',
    titleEn: 'Effective Affiliate Dubbing Tips',
    excerpt: 'Tăng tỷ lệ chuyển đổi với video lồng tiếng chuyên nghiệp cho chiến dịch affiliate marketing.',
    excerptEn: 'Increase conversion rates with professional dubbed videos for affiliate marketing campaigns.',
    cover: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=600&h=400&fit=crop',
    date: '2026-06-18',
    author: 'Minh Anh',
    authorAvatar: 'https://ui-avatars.com/api/?name=Minh+Anh&background=a855f7&color=fff',
    readTime: '4 min',
    category: 'Marketing',
  },
  {
    id: 3,
    slug: 'extract-subtitles-from-video',
    title: 'Cách trích xuất phụ đề từ video tự động',
    titleEn: 'How to Auto-Extract Subtitles from Video',
    excerpt: 'Học cách trích xuất phụ đề từ video bằng OCR và STT một cách dễ dàng.',
    excerptEn: 'Learn how to extract subtitles from video using OCR and STT easily.',
    cover: 'https://images.unsplash.com/photo-1574717024653-61f0e5c2ad0f?w=600&h=400&fit=crop',
    date: '2026-06-15',
    author: 'Hoang Long',
    authorAvatar: 'https://ui-avatars.com/api/?name=Hoang+Long&background=ec4899&color=fff',
    readTime: '6 min',
    category: 'Tutorial',
  },
  {
    id: 4,
    slug: 'top-ai-tools-2026',
    title: 'Top 10 công cụ AI cho content creator 2026',
    titleEn: 'Top 10 AI Tools for Content Creators 2026',
    excerpt: 'Tổng hợp những công cụ AI đỉnh nhất giúp content creator tiết kiệm thời gian và nâng cao chất lượng.',
    excerptEn: 'A compilation of the best AI tools to help content creators save time and improve quality.',
    cover: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop',
    date: '2026-06-12',
    author: 'KhoiVidev Team',
    authorAvatar: 'https://ui-avatars.com/api/?name=KhoiVidev&background=6366f1&color=fff',
    readTime: '8 min',
    category: 'Review',
  },
  {
    id: 5,
    slug: 'video-seo-strategies',
    title: 'Chiến lược SEO Video cho người mới bắt đầu',
    titleEn: 'Video SEO Strategies for Beginners',
    excerpt: 'Tối ưu video của bạn để đạt thứ hạng cao trên Google và YouTube với các chiến lược SEO đơn giản.',
    excerptEn: 'Optimize your videos to rank high on Google and YouTube with simple SEO strategies.',
    cover: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=600&h=400&fit=crop',
    date: '2026-06-10',
    author: 'Lan Chi',
    authorAvatar: 'https://ui-avatars.com/api/?name=Lan+Chi&background=06b6d4&color=fff',
    readTime: '7 min',
    category: 'SEO',
  },
  {
    id: 6,
    slug: 'multilingual-content-creation',
    title: 'Sáng tạo nội dung đa ngôn ngữ với AI',
    titleEn: 'Multilingual Content Creation with AI',
    excerpt: 'Mở rộng khán giả toàn cầu bằng cách tạo nội dung bằng nhiều ngôn ngữ sử dụng AI.',
    excerptEn: 'Expand your global audience by creating content in multiple languages using AI.',
    cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop',
    date: '2026-06-08',
    author: 'KhoiVidev Team',
    authorAvatar: 'https://ui-avatars.com/api/?name=KhoiVidev&background=6366f1&color=fff',
    readTime: '5 min',
    category: 'AI',
  },
]

const CATEGORIES = ['All', 'AI', 'Tutorial', 'Marketing', 'SEO', 'Review']

const POSTS_PER_PAGE = 4

export default function Blog() {
  const { lang, t } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [page, setPage] = useState(1)

  const filtered = POSTS.filter(post => {
    const title = lang === 'vi' ? post.title : post.titleEn
    const excerpt = lang === 'vi' ? post.excerpt : post.excerptEn
    const matchSearch = title.toLowerCase().includes(search.toLowerCase()) || excerpt.toLowerCase().includes(search.toLowerCase())
    const matchCategory = category === 'All' || post.category === category
    return matchSearch && matchCategory
  })

  const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE)
  const paginated = filtered.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE)

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
      <AppNav />

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, marginBottom: '12px', color: isDark ? '#e5e7eb' : '#111827' }}>
            {t('nav.blog')}
          </h1>
          <p style={{ fontSize: '17px', color: isDark ? '#9ca3af' : '#6b7280', maxWidth: '500px', margin: '0 auto' }}>
            {t('blog_desc')}
          </p>
        </div>

        {/* Search & Filters */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '32px', justifyContent: 'center' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: isDark ? '#6b7280' : '#9ca3af' }} />
            <input
              type="text"
              placeholder={t('search_blog')}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              style={{
                width: '100%', padding: '12px 16px 12px 44px', borderRadius: '10px',
                border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
                background: isDark ? '#1a1a2e' : '#ffffff',
                color: isDark ? '#e5e7eb' : '#111827',
                fontSize: '14px', boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '32px' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => { setCategory(cat); setPage(1) }}
              style={{
                padding: '8px 20px', borderRadius: '20px',
                background: category === cat ? '#6366f1' : (isDark ? '#1a1a2e' : '#ffffff'),
                color: category === cat ? '#ffffff' : (isDark ? '#9ca3af' : '#6b7280'),
                cursor: 'pointer', fontSize: '14px', fontWeight: category === cat ? 600 : 400,
                border: category === cat ? 'none' : `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`,
                transition: 'all 0.2s',
              }}
            >
              {cat === 'All' ? t('all') : cat}
            </button>
          ))}
        </div>

        {/* Blog Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
          {paginated.map(post => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              style={{ textDecoration: 'none', display: 'block' }}
            >
              <article style={{
                borderRadius: '16px',
                overflow: 'hidden',
                background: isDark ? '#1a1a2e' : '#ffffff',
                border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`,
                transition: 'transform 0.2s, box-shadow 0.2s',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}>
                <div style={{ position: 'relative', overflow: 'hidden', height: '200px' }}>
                  <img
                    src={post.cover}
                    alt={lang === 'vi' ? post.title : post.titleEn}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                  />
                  <div style={{ position: 'absolute', top: '12px', left: '12px', padding: '4px 12px', borderRadius: '8px', background: '#6366f1', color: '#fff', fontSize: '12px', fontWeight: 500 }}>
                    {post.category}
                  </div>
                </div>
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px', fontSize: '13px', color: isDark ? '#6b7280' : '#9ca3af' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={14} /> {post.date}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} /> {post.readTime}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: isDark ? '#e5e7eb' : '#111827', lineHeight: 1.3 }}>
                    {lang === 'vi' ? post.title : post.titleEn}
                  </h3>
                  <p style={{ fontSize: '14px', lineHeight: 1.6, color: isDark ? '#9ca3af' : '#6b7280', flex: 1 }}>
                    {lang === 'vi' ? post.excerpt : post.excerptEn}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <img src={post.authorAvatar} alt={post.author} style={{ width: '28px', height: '28px', borderRadius: '50%' }} />
                      <span style={{ fontSize: '13px', color: isDark ? '#d1d5db' : '#374151' }}>{post.author}</span>
                    </div>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6366f1', fontSize: '13px', fontWeight: 500 }}>
                      {t('read_more')} <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{
                padding: '10px 16px', borderRadius: '10px',
                border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
                background: isDark ? '#1a1a2e' : '#ffffff',
                color: page === 1 ? (isDark ? '#2d2d4a' : '#d1d5db') : (isDark ? '#e5e7eb' : '#374151'),
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: '4px',
                fontSize: '14px',
              }}
            >
              <ChevronLeft size={16} /> {t('prev')}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                style={{
                  width: '40px', height: '40px', borderRadius: '10px',
                  background: page === p ? '#6366f1' : (isDark ? '#1a1a2e' : '#ffffff'),
                  color: page === p ? '#ffffff' : (isDark ? '#e5e7eb' : '#374151'),
                  fontWeight: page === p ? 700 : 400,
                  cursor: 'pointer', fontSize: '14px',
                  border: page === p ? 'none' : `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
                }}
              >
                {p}
              </button>
            ))}
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              style={{
                padding: '10px 16px', borderRadius: '10px',
                border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
                background: isDark ? '#1a1a2e' : '#ffffff',
                color: page === totalPages ? (isDark ? '#2d2d4a' : '#d1d5db') : (isDark ? '#e5e7eb' : '#374151'),
                cursor: page === totalPages ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', gap: '4px',
                fontSize: '14px',
              }}
            >
              {t('next')} <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
