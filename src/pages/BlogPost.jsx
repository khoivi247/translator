import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import AppNav from '../components/AppNav'
import {
  Film, Calendar, User, ArrowLeft, Clock,
  Share2, Sun, Moon, Heart, MessageCircle
} from 'lucide-react'

const POSTS = {
  'ai-subtitle-translation-guide': {
    id: 1,
    title: 'Hướng dẫn dịch phụ đề AI toàn diện 2026',
    titleEn: 'Complete AI Subtitle Translation Guide 2026',
    content: `
## Giới thiệu

Dịch phụ đề là một công việc tốn nhiều thời gian nhưng rất quan trọng để tiếp cận khán giả toàn cầu. Với sự phát triển của AI, quá trình này đã trở nên nhanh chóng và chính xác hơn bao giờ hết.

## Tại sao nên dùng AI để dịch phụ đề?

1. **Tốc độ**: AI có thể dịch hàng nghìn dòng phụ đề trong vài phút
2. **Chi phí thấp**: Tiết kiệm đến 90% chi phí so với dịch thuật thủ công
3. **Độ chính xác cao**: Các mô hình AI hiện đại đạt độ chính xác trên 95%
4. **Hỗ trợ đa ngôn ngữ**: Dịch được 50+ ngôn ngữ khác nhau

## Các bước dịch phụ đề với KhoiVidev

### Bước 1: Chuẩn bị file phụ đề
Tải lên file SRT hoặc VTT của bạn. Hệ thống hỗ trợ tất cả các định dạng phụ đề phổ biến.

### Bước 2: Chọn ngôn ngữ
Chọn ngôn ngữ nguồn và ngôn ngữ đích. Bạn có thể dịch giữa hầu hết các cặp ngôn ngữ phổ biến.

### Bước 3: Dịch tự động
Nhấn nút dịch và để AI làm việc. Quá trình thường mất 1-2 phút cho một bộ phim dài.

### Bước 4: Kiểm tra và chỉnh sửa
Xem lại kết quả, chỉnh sửa nếu cần. Giao diện cho phép chỉnh sửa từng dòng.

### Bước 5: Tải xuống
Tải file SRT đã dịch về máy.

## Mẹo dịch phụ đề hiệu quả

- Luôn kiểm tra lại các thuật ngữ chuyên ngành
- Giữ nguyên định dạng thời gian gốc
- Sử dụng ngữ cảnh để dịch chính xác hơn

## Kết luận

AI đã thay đổi cách chúng ta dịch phụ đề. Với KhoiVidev, bạn có thể dịch phụ đề nhanh chóng, chính xác và tiết kiệm.
    `,
    contentEn: `
## Introduction

Subtitle translation is a time-consuming but crucial task for reaching global audiences. With the advancement of AI, this process has become faster and more accurate than ever.

## Why Use AI for Subtitle Translation?

1. **Speed**: AI can translate thousands of subtitle lines in minutes
2. **Low Cost**: Save up to 90% compared to manual translation
3. **High Accuracy**: Modern AI models achieve over 95% accuracy
4. **Multi-language Support**: Translate 50+ different languages

## Steps to Translate Subtitles with KhoiVidev

### Step 1: Prepare your subtitle file
Upload your SRT or VTT file. The system supports all popular subtitle formats.

### Step 2: Select languages
Choose source and target languages. You can translate between most popular language pairs.

### Step 3: Auto-translate
Press translate and let AI do the work. The process usually takes 1-2 minutes for a full-length movie.

### Step 4: Review and edit
Review the results, edit if needed. The interface allows line-by-line editing.

### Step 5: Download
Download the translated SRT file.

## Tips for Effective Subtitle Translation

- Always review specialized terminology
- Keep original timing format
- Use context for more accurate translation

## Conclusion

AI has changed how we translate subtitles. With KhoiVidev, you can translate subtitles quickly, accurately, and cost-effectively.
    `,
    cover: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=1200&h=600&fit=crop',
    date: '2026-06-20',
    author: 'KhoiVidev Team',
    authorAvatar: 'https://ui-avatars.com/api/?name=KhoiVidev&background=6366f1&color=fff',
    readTime: '5 min',
    category: 'AI',
    relatedIds: [3, 5, 6],
  },
}

const ALL_POSTS = [
  { id: 1, slug: 'ai-subtitle-translation-guide', title: 'Hướng dẫn dịch phụ đề AI toàn diện 2026', titleEn: 'Complete AI Subtitle Translation Guide 2026', cover: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&h=400&fit=crop', date: '2026-06-20', category: 'AI' },
  { id: 3, slug: 'extract-subtitles-from-video', title: 'Cách trích xuất phụ đề từ video tự động', titleEn: 'How to Auto-Extract Subtitles from Video', cover: 'https://images.unsplash.com/photo-1574717024653-61f0e5c2ad0f?w=600&h=400&fit=crop', date: '2026-06-15', category: 'Tutorial' },
  { id: 5, slug: 'video-seo-strategies', title: 'Chiến lược SEO Video cho người mới bắt đầu', titleEn: 'Video SEO Strategies for Beginners', cover: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=600&h=400&fit=crop', date: '2026-06-10', category: 'SEO' },
  { id: 6, slug: 'multilingual-content-creation', title: 'Sáng tạo nội dung đa ngôn ngữ với AI', titleEn: 'Multilingual Content Creation with AI', cover: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop', date: '2026-06-08', category: 'AI' },
]

export default function BlogPost() {
  const { slug } = useParams()
  const { lang, t } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const found = POSTS[slug]
    if (found) {
      setPost(found)
    }
    setLoading(false)
  }, [slug])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
        <div style={{ color: isDark ? '#9ca3af' : '#6b7280' }}>{t('loading')}...</div>
      </div>
    )
  }

  if (!post) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '12px', color: isDark ? '#e5e7eb' : '#111827' }}>{t('post_not_found')}</h2>
        <Link to="/blog" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 600 }}>{t('back_to_blog')}</Link>
      </div>
    )
  }

  const relatedPosts = ALL_POSTS.filter(p => post.relatedIds?.includes(p.id))
  const content = lang === 'vi' ? post.content : post.contentEn
  const title = lang === 'vi' ? post.title : post.titleEn

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
      <AppNav />

      <article style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
        <Link to="/blog" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6366f1', textDecoration: 'none', fontSize: '14px', marginBottom: '24px' }}>
          <ArrowLeft size={16} /> {t('back_to_blog')}
        </Link>

        {/* Cover */}
        <img src={post.cover} alt={title} style={{ width: '100%', borderRadius: '20px', marginBottom: '32px', maxHeight: '400px', objectFit: 'cover' }} />

        {/* Meta */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <span style={{ padding: '4px 12px', borderRadius: '8px', background: 'rgba(99,102,241,0.1)', color: '#6366f1', fontSize: '13px', fontWeight: 500 }}>{post.category}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: isDark ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>
            <Calendar size={16} /> {post.date}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: isDark ? '#9ca3af' : '#6b7280', fontSize: '14px' }}>
            <Clock size={16} /> {post.readTime}
          </span>
        </div>

        {/* Title */}
        <h1 style={{ fontSize: '36px', fontWeight: 800, lineHeight: 1.2, marginBottom: '24px', color: isDark ? '#e5e7eb' : '#111827' }}>
          {title}
        </h1>

        {/* Author */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', paddingBottom: '24px', borderBottom: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={post.authorAvatar} alt={post.author} style={{ width: '44px', height: '44px', borderRadius: '50%' }} />
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: isDark ? '#e5e7eb' : '#111827' }}>{post.author}</div>
              <div style={{ fontSize: '13px', color: isDark ? '#6b7280' : '#9ca3af' }}>{t('author')}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button style={{ padding: '8px 12px', borderRadius: '8px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: 'transparent', color: isDark ? '#9ca3af' : '#6b7280', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
              <Share2 size={16} /> {t('share')}
            </button>
            <button style={{ padding: '8px 12px', borderRadius: '8px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: 'transparent', color: isDark ? '#9ca3af' : '#6b7280', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
              <Heart size={16} /> 12
            </button>
          </div>
        </div>

        {/* Content - rendered as simple markdown */}
        <div style={{ lineHeight: 1.8, fontSize: '16px', color: isDark ? '#d1d5db' : '#374151' }}>
          {content.split('\n').map((line, i) => {
            if (line.startsWith('## ')) {
              return <h2 key={i} style={{ fontSize: '24px', fontWeight: 700, marginTop: '36px', marginBottom: '16px', color: isDark ? '#e5e7eb' : '#111827' }}>{line.replace('## ', '')}</h2>
            } else if (line.startsWith('### ')) {
              return <h3 key={i} style={{ fontSize: '20px', fontWeight: 600, marginTop: '28px', marginBottom: '12px', color: isDark ? '#e5e7eb' : '#111827' }}>{line.replace('### ', '')}</h3>
            } else if (line.startsWith('**') && line.endsWith('**')) {
              return <p key={i} style={{ fontWeight: 600, marginBottom: '8px', color: isDark ? '#e5e7eb' : '#111827' }}>{line.replace(/\*\*/g, '')}</p>
            } else if (line.startsWith('- ')) {
              return <li key={i} style={{ marginLeft: '24px', marginBottom: '6px' }}>{line.replace('- ', '')}</li>
            } else if (line.match(/^\d+\. /)) {
              return <li key={i} style={{ marginLeft: '24px', marginBottom: '6px', listStyle: 'decimal' }}>{line.replace(/^\d+\. /, '')}</li>
            } else if (line.trim() === '') {
              return <div key={i} style={{ height: '8px' }} />
            } else {
              return <p key={i} style={{ marginBottom: '12px' }}>{line}</p>
            }
          })}
        </div>

        {/* Share & Interact */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '40px', paddingTop: '24px', borderTop: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
          <button style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', background: '#6366f1', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
            <Heart size={18} /> {t('like')}
          </button>
          <button style={{ padding: '12px 24px', borderRadius: '10px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: 'transparent', color: isDark ? '#e5e7eb' : '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageCircle size={18} /> {t('comment')}
          </button>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div style={{ marginTop: '48px' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '20px', color: isDark ? '#e5e7eb' : '#111827' }}>{t('related_posts')}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
              {relatedPosts.map(p => (
                <Link key={p.id} to={`/blog/${p.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{ borderRadius: '12px', overflow: 'hidden', background: isDark ? '#1a1a2e' : '#ffffff', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
                    <img src={p.cover} alt={lang === 'vi' ? p.title : p.titleEn} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                    <div style={{ padding: '12px' }}>
                      <div style={{ fontSize: '12px', color: '#6366f1', fontWeight: 500, marginBottom: '4px' }}>{p.category}</div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: isDark ? '#e5e7eb' : '#111827', lineHeight: 1.3 }}>
                        {lang === 'vi' ? p.title : p.titleEn}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  )
}
