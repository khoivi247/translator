import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight } from 'lucide-react';

export default function BlogCard({ post }) {
  const { isDark } = useTheme();
  const { t } = useLanguage();

  if (!post) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const truncate = (text, max = 120) => {
    if (!text) return '';
    if (text.length <= max) return text;
    return text.slice(0, max).trimEnd() + '...';
  };

  const styles = {
    card: {
      borderRadius: '16px',
      overflow: 'hidden',
      background: isDark ? '#12121a' : '#ffffff',
      border: `1px solid ${isDark ? '#1e1e2e' : '#e5e7eb'}`,
      boxShadow: isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
      transition: 'all 0.3s',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
    },
    coverWrap: {
      position: 'relative',
      width: '100%',
      paddingTop: '56.25%',
      overflow: 'hidden',
      background: isDark ? '#1a1a2e' : '#f1f5f9',
    },
    cover: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      transition: 'transform 0.4s',
    },
    coverPlaceholder: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: isDark ? '#2d2d3d' : '#d1d5db',
      fontSize: '48px',
      fontWeight: 800,
      fontFamily: 'Outfit, sans-serif',
    },
    body: {
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
    },
    meta: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      marginBottom: 12,
      flexWrap: 'wrap',
    },
    metaItem: {
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      color: isDark ? '#64748b' : '#94a3b8',
      fontSize: '12px',
    },
    title: {
      color: isDark ? '#f1f5f9' : '#0f172a',
      fontSize: '17px',
      fontWeight: 700,
      lineHeight: 1.4,
      marginBottom: 8,
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
    },
    excerpt: {
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '13px',
      lineHeight: 1.6,
      flex: 1,
      marginBottom: 16,
    },
    readMore: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      color: '#6366f1',
      fontSize: '14px',
      fontWeight: 600,
      textDecoration: 'none',
      transition: 'gap 0.2s',
    },
  };

  return (
    <Link
      to={`/blog/${post.slug || post.id}`}
      style={{ textDecoration: 'none' }}
      onMouseEnter={(e) => {
        e.currentTarget.querySelector('.blog-cover').style.transform = 'scale(1.05)';
        e.currentTarget.querySelector('.blog-arrow').style.transform = 'translateX(4px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.querySelector('.blog-cover').style.transform = 'scale(1)';
        e.currentTarget.querySelector('.blog-arrow').style.transform = 'translateX(0)';
      }}
    >
      <div style={styles.card}>
        <div style={styles.coverWrap}>
          {post.cover ? (
            <img
              className="blog-cover"
              src={post.cover}
              alt={post.title}
              style={styles.cover}
            />
          ) : (
            <div style={styles.coverPlaceholder}>
              KV
            </div>
          )}
        </div>
        <div style={styles.body}>
          <div style={styles.meta}>
            {post.date && (
              <span style={styles.metaItem}>
                <Calendar size={12} />
                {formatDate(post.date)}
              </span>
            )}
            {post.author && (
              <span style={styles.metaItem}>
                <User size={12} />
                {post.author}
              </span>
            )}
          </div>
          <h3 style={styles.title}>{post.title}</h3>
          <p style={styles.excerpt}>{truncate(post.excerpt)}</p>
          <span style={styles.readMore}>
            {t('blog.readMore')}
            <ArrowRight size={14} className="blog-arrow" style={{ transition: 'transform 0.2s' }} />
          </span>
        </div>
      </div>
    </Link>
  );
}
