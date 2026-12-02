import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { Mail, ArrowLeft, Loader, CheckCircle, Film, ArrowRight, Sparkles } from 'lucide-react'

export default function ForgotPassword() {
  const { lang, t } = useLanguage()
  const { isDark } = useTheme()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [cardAnim, setCardAnim] = useState(0)

  useEffect(() => {
    setCardAnim(1)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email) { setError(t('enter_email')); return }
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 1500))
      setSent(true)
    } catch (err) {
      setError(err.message || t('error_occurred'))
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '14px 16px 14px 48px',
    borderRadius: '12px',
    border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
    background: isDark ? '#0f0f1a' : '#f9fafb',
    color: isDark ? '#e5e7eb' : '#111827',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  }

  const cardStyle = {
    width: '100%',
    maxWidth: '420px',
    padding: '48px 40px',
    borderRadius: '24px',
    background: isDark ? 'rgba(26,26,46,0.9)' : 'rgba(255,255,255,0.9)',
    border: `1px solid ${isDark ? 'rgba(45,45,74,0.5)' : 'rgba(229,231,235,0.5)'}`,
    boxShadow: isDark 
      ? '0 25px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.05) inset' 
      : '0 25px 80px rgba(0,0,0,0.08), 0 0 0 1px rgba(255,255,255,0.5) inset',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    transform: `translateY(${cardAnim ? 0 : 20}px) scale(${cardAnim ? 1 : 0.98})`,
    opacity: cardAnim ? 1 : 0,
    transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease',
  }

  const wrapperStyle = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Outfit', sans-serif",
    background: isDark 
      ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' 
      : 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 50%, #faf5ff 100%)',
    padding: '40px 20px',
    position: 'relative',
    overflow: 'hidden',
  }

  return (
    <div style={wrapperStyle}>
      <div style={{
        position: 'absolute',
        top: '-200px',
        right: '-200px',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-150px',
        left: '-150px',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={cardStyle}>
        <Link to="/login" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '6px', 
          color: isDark ? '#6b7280' : '#9ca3af', 
          textDecoration: 'none', 
          fontSize: '13px',
          marginBottom: '32px',
          fontWeight: 500,
        }}>
          <ArrowLeft size={16} /> {t('back_to_login')}
        </Link>

        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <Link to="/" style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '10px', 
            fontSize: '30px', 
            fontWeight: '800', 
            background: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent', 
            textDecoration: 'none', 
            marginBottom: '20px' 
          }}>
            <Film size={30} />
            <span style={{ letterSpacing: '-0.5px' }}>KhoiVidev</span>
            <Sparkles size={18} style={{ opacity: 0.8 }} />
          </Link>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: '700', 
            color: isDark ? '#f1f5f9' : '#0f172a', 
            marginBottom: '8px',
            letterSpacing: '-0.5px',
          }}>
            {t('forgot_password')}
          </h1>
          <p style={{ 
            color: isDark ? '#94a3b8' : '#64748b', 
            fontSize: '15px',
            lineHeight: 1.5,
          }}>
            {t('forgot_password_desc')}
          </p>
        </div>

        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle size={48} color="#10b981" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '600', color: isDark ? '#f1f5f9' : '#0f172a', marginBottom: '8px' }}>{t('email_sent')}</h3>
            <p style={{ color: isDark ? '#94a3b8' : '#64748b', fontSize: '14px', marginBottom: '24px', lineHeight: 1.6 }}>
              {t('email_sent_desc')} <strong>{email}</strong>
            </p>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 28px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', borderRadius: '12px', textDecoration: 'none', fontWeight: '600', fontSize: '15px', boxShadow: '0 4px 20px rgba(99,102,241,0.4)' }}>
              {t('back_to_login')} <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ 
                padding: '12px 16px', 
                borderRadius: '10px', 
                background: 'rgba(239,68,68,0.1)', 
                color: '#ef4444', 
                fontSize: '13px', 
                marginBottom: '20px', 
                textAlign: 'center',
                border: '1px solid rgba(239,68,68,0.2)',
                animation: 'shake 0.3s ease',
              }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: '24px' }}>
              <label style={{ 
                display: 'block', 
                fontSize: '13px', 
                fontWeight: '600', 
                marginBottom: '8px', 
                color: isDark ? '#d1d5db' : '#374151',
                letterSpacing: '0.02em',
              }}>
                {t('email')}
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} style={{ 
                  position: 'absolute', 
                  left: '16px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: isDark ? '#6b7280' : '#9ca3af',
                  pointerEvents: 'none',
                }} />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={inputStyle}
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                borderRadius: '12px',
                border: 'none',
                fontSize: '16px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                background: loading 
                  ? (isDark ? '#2d2d4a' : '#d1d5db') 
                  : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: loading ? (isDark ? '#6b7280' : '#9ca3af') : '#ffffff',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(99,102,241,0.4)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '8px',
              }}
              onMouseEnter={(e) => { if (!loading) { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 8px 30px rgba(99,102,241,0.5)'; }}}
              onMouseLeave={(e) => { if (!loading) { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 4px 20px rgba(99,102,241,0.4)'; }}}
            >
              {loading ? (
                <>
                  <Loader size={18} style={{ display: 'inline', marginRight: '8px', animation: 'spin 1s linear infinite' }} />
                  {t('sending')}
                </>
              ) : (
                t('send_reset_link')
              )}
            </button>
          </form>
        )}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
      `}</style>
    </div>
  )
}