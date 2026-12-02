import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useLanguage } from '../context/LanguageContext'
import { Home, ArrowLeft, Frown } from 'lucide-react'

export default function NotFound() {
  const { isDark } = useTheme()
  const { t } = useLanguage()

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Outfit', sans-serif",
      background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)',
      padding: '40px 20px',
      textAlign: 'center',
    }}>
      <Frown size={80} color="#6366f1" style={{ marginBottom: '16px' }} />
      <h1 style={{
        fontSize: '96px',
        fontWeight: 900,
        background: 'linear-gradient(135deg, #6366f1, #a855f7)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        lineHeight: 1,
        marginBottom: '8px',
      }}>
        404
      </h1>
      <h2 style={{
        fontSize: '24px',
        fontWeight: 700,
        color: isDark ? '#e5e7eb' : '#111827',
        marginBottom: '12px',
      }}>
        {t('page_not_found')}
      </h2>
      <p style={{
        color: isDark ? '#9ca3af' : '#6b7280',
        fontSize: '16px',
        marginBottom: '32px',
        maxWidth: '400px',
      }}>
        {t('page_not_found_desc')}
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '14px 32px',
          background: '#6366f1',
          color: '#ffffff',
          borderRadius: '12px',
          textDecoration: 'none',
          fontSize: '16px',
          fontWeight: 600,
          transition: 'opacity 0.2s',
        }}
      >
        <Home size={18} /> {t('back_home')}
      </Link>
    </div>
  )
}
