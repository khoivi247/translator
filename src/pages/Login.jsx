import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import {
  ArrowLeft, Check, Chrome, Eye, EyeOff, Film, Loader, Lock, Mail,
  Moon, ShieldCheck, Sparkles, Sun, Terminal, User, Zap,
} from 'lucide-react'

const FEATURES = [
  { icon: Zap, vi: 'Dịch và lồng tiếng tự động bằng AI', en: 'AI translation and dubbing on autopilot' },
  { icon: ShieldCheck, vi: 'Bảo mật phiên đăng nhập bằng JWT', en: 'JWT-secured authentication' },
  { icon: Terminal, vi: 'Quản lý credit, lịch sử và thanh toán', en: 'Credits, history and payments in one place' },
]

export default function Login() {
  const { lang, t, setLang } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { login, register, loginWithGoogle, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  const googleConfigured = Boolean(googleClientId)

  const gold = '#f5c451'
  const goldDeep = '#d99a1f'
  const textPrimary = isDark ? '#f4f1e8' : '#17130a'
  const textMuted = isDark ? '#9b9a91' : '#6d6659'
  const border = isDark ? 'rgba(245,196,81,0.18)' : 'rgba(120,80,15,0.18)'
  const inputBg = isDark ? '#0a0b10' : '#fffdf7'
  const pageBg = isDark
    ? 'radial-gradient(circle at 15% 10%, rgba(245,196,81,0.13), transparent 34%), radial-gradient(circle at 85% 80%, rgba(34,211,238,0.05), transparent 28%), #07080b'
    : 'radial-gradient(circle at 15% 10%, rgba(245,196,81,0.24), transparent 34%), radial-gradient(circle at 85% 80%, rgba(14,116,144,0.06), transparent 28%), #f7f3e8'

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true })
  }, [isAuthenticated, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!email || !password) { setError(t('fill_fields')); return }
    if (isRegister && !name.trim()) { setError(t('fill_name')); return }
    if (isRegister && password !== confirmPassword) { setError(t('passwords_mismatch')); return }
    if (password.length < 8) { setError(t('password_min')); return }

    setLoading(true)
    try {
      if (isRegister) {
        await register(name.trim(), email, password)
        setSuccess(t('register_success'))
        setIsRegister(false)
      } else {
        await login(email, password)
        navigate('/', { replace: true })
      }
    } catch (err) {
      setError(err?.code === 'AUTH_UNAVAILABLE' ? t('auth_backend_unavailable') : (err.message || t('login_error')))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleCredential = useCallback(async (response) => {
    setError('')
    setSuccess('')
    if (!response?.credential) {
      setError(t('google_login_failed'))
      return
    }
    setLoading(true)
    try {
      await loginWithGoogle(response.credential)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err?.code === 'AUTH_UNAVAILABLE' ? t('auth_backend_unavailable') : (err.message || t('login_error')))
    } finally {
      setLoading(false)
    }
  }, [loginWithGoogle, navigate, t])

  const handleGoogleLogin = () => {
    setError('')
    setSuccess('')
    if (!googleConfigured) {
      setError(t('google_not_configured'))
      return
    }
    window.google?.accounts?.id?.prompt?.()
  }

  useEffect(() => {
    if (!googleConfigured || isAuthenticated) return undefined
    let cancelled = false

    const renderButton = () => {
      if (cancelled || !window.google?.accounts?.id) return
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleGoogleCredential,
        auto_select: false,
      })
      const container = document.getElementById('google-signin-container')
      if (!container) return
      container.innerHTML = ''
      window.google.accounts.id.renderButton(container, {
        theme: isDark ? 'filled_black' : 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: 340,
      })
    }

    if (window.google?.accounts?.id) {
      renderButton()
    } else {
      const existing = document.querySelector('script[data-google-gsi]')
      if (existing) {
        existing.addEventListener('load', renderButton)
      } else {
        const script = document.createElement('script')
        script.src = 'https://accounts.google.com/gsi/client'
        script.async = true
        script.defer = true
        script.dataset.googleGsi = 'true'
        script.onload = renderButton
        script.onerror = () => setError(t('google_load_error'))
        document.body.appendChild(script)
      }
    }

    return () => { cancelled = true }
  }, [googleConfigured, googleClientId, isAuthenticated, isDark, handleGoogleCredential, t])

  const inputBase = {
    width: '100%',
    padding: '13px 14px 13px 42px',
    borderRadius: '11px',
    border: `1px solid ${border}`,
    background: inputBg,
    color: textPrimary,
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 700,
    color: textMuted,
    marginBottom: '6px',
    letterSpacing: '0.02em',
  }

  const iconStyle = {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: textMuted,
    pointerEvents: 'none',
  }

  const switchMode = () => {
    setIsRegister((value) => !value)
    setError('')
    setSuccess('')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: "'Outfit', sans-serif", background: pageBg, color: textPrimary }}>
      <aside className="auth-side" style={{ flex: '1 1 48%', padding: '38px 44px', borderRight: `1px solid ${border}`, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: isDark ? 'linear-gradient(rgba(245,196,81,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(245,196,81,0.055) 1px, transparent 1px)' : 'linear-gradient(rgba(120,80,15,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(120,80,15,0.055) 1px, transparent 1px)', backgroundSize: '48px 48px', maskImage: 'linear-gradient(to bottom, black, transparent 78%)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 78%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: gold, textDecoration: 'none', fontSize: '22px', fontWeight: 900, letterSpacing: '-0.04em' }}>
            <Film size={24} /> KhoiVidev <Sparkles size={14} />
          </Link>

          <div style={{ marginTop: 'clamp(48px, 10vh, 110px)', maxWidth: '500px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '5px 11px', borderRadius: '999px', border: `1px solid ${border}`, color: gold, fontSize: '10px', fontWeight: 800, letterSpacing: '0.13em', textTransform: 'uppercase', marginBottom: '18px' }}>
              <Zap size={12} /> AI Video Pipeline
            </div>
            <h2 style={{ margin: 0, fontSize: 'clamp(34px, 4.6vw, 58px)', lineHeight: 1.02, letterSpacing: '-0.055em', fontWeight: 900 }}>
              {lang === 'vi' ? 'Biến video thành nội dung toàn cầu.' : 'Turn video into global content.'}
            </h2>
            <p style={{ margin: '18px 0 28px', color: textMuted, fontSize: '16px', lineHeight: 1.65, maxWidth: '440px' }}>
              {lang === 'vi'
                ? 'Phụ đề, dịch thuật, lồng tiếng và thanh toán credit trong một không gian làm việc duy nhất.'
                : 'Subtitles, translation, dubbing and credit payments in one focused workspace.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {FEATURES.map((feature) => (
                <div key={feature.en} style={{ display: 'flex', alignItems: 'center', gap: '11px', padding: '11px 13px', borderRadius: '12px', border: `1px solid ${border}`, background: isDark ? 'rgba(14,16,22,0.62)' : 'rgba(255,255,255,0.62)', backdropFilter: 'blur(8px)' }}>
                  <div style={{ width: '30px', height: '30px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(245,196,81,0.12)', flexShrink: 0 }}>
                    <feature.icon size={15} color={gold} />
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>{lang === 'vi' ? feature.vi : feature.en}</span>
                  <Check size={14} color="#10b981" style={{ marginLeft: 'auto' }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ position: 'relative', marginTop: '36px', padding: '13px 15px', borderRadius: '12px', border: `1px solid ${border}`, background: isDark ? 'rgba(7,8,11,0.7)' : 'rgba(255,253,247,0.7)', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '11px', color: textMuted, maxWidth: '440px' }}>
          <span style={{ color: gold }}>$</span> khoividev auth --secure
          <div style={{ color: '#10b981', marginTop: '3px' }}>✓ session.ready()</div>
        </div>
      </aside>

      <main style={{ flex: '1 1 52%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ width: '100%', maxWidth: '440px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '22px' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: textMuted, textDecoration: 'none', fontSize: '13px', fontWeight: 600 }}>
              <ArrowLeft size={15} /> {t('back_home')}
            </Link>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button type="button" onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')} style={{ padding: '6px 10px', borderRadius: '8px', border: `1px solid ${border}`, background: 'transparent', color: textMuted, fontSize: '11px', fontWeight: 800, cursor: 'pointer' }}>
                {lang === 'vi' ? 'VI' : 'EN'}
              </button>
              <button type="button" onClick={toggleTheme} style={{ width: '30px', height: '30px', borderRadius: '8px', border: `1px solid ${border}`, background: 'transparent', color: textMuted, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {isDark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </div>

          <div style={{ padding: '30px', borderRadius: '22px', background: isDark ? 'rgba(14,16,22,0.9)' : 'rgba(255,255,255,0.9)', border: `1px solid ${border}`, boxShadow: isDark ? '0 28px 80px rgba(0,0,0,0.36)' : '0 28px 80px rgba(86,58,13,0.1)', backdropFilter: 'blur(20px)' }}>
            <div style={{ marginBottom: '22px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: gold, fontSize: '10px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
                <ShieldCheck size={12} /> {isRegister ? t('register') : t('login')}
              </div>
              <h1 style={{ margin: 0, fontSize: '27px', fontWeight: 900, letterSpacing: '-0.04em' }}>
                {isRegister ? t('create_account') : t('welcome_back')}
              </h1>
              <p style={{ margin: '7px 0 0', color: textMuted, fontSize: '13px', lineHeight: 1.5 }}>
                {isRegister ? t('create_account_desc') : t('login_desc')}
              </p>
            </div>

            {error && (
              <div style={{ padding: '11px 12px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: '12.5px', marginBottom: '14px', border: '1px solid rgba(239,68,68,0.22)', lineHeight: 1.45 }}>
                {error}
              </div>
            )}
            {success && (
              <div style={{ padding: '11px 12px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '12.5px', marginBottom: '14px', border: '1px solid rgba(16,185,129,0.22)' }}>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {isRegister && (
                <div style={{ marginBottom: '13px' }}>
                  <label style={labelStyle}>{t('name')}</label>
                  <div style={{ position: 'relative' }}>
                    <User size={16} style={iconStyle} />
                    <input type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder={t('name_placeholder')} style={inputBase} autoComplete="name" autoFocus={isRegister} />
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '13px' }}>
                <label style={labelStyle}>{isRegister ? t('email') : t('email_or_username')}</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={iconStyle} />
                  <input
                    type={isRegister ? 'email' : 'text'}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={isRegister ? 'you@example.com' : t('email_or_username_placeholder')}
                    style={inputBase}
                    autoComplete={isRegister ? 'email' : 'username'}
                    autoFocus={!isRegister}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '13px' }}>
                <label style={labelStyle}>{t('password')}</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={iconStyle} />
                  <input type={showPass ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" style={{ ...inputBase, paddingRight: '44px' }} autoComplete={isRegister ? 'new-password' : 'current-password'} />
                  <button type="button" onClick={() => setShowPass((value) => !value)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'transparent', color: textMuted, cursor: 'pointer', display: 'flex' }}>
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {isRegister && (
                <div style={{ marginBottom: '13px' }}>
                  <label style={labelStyle}>{t('confirm_password')}</label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={iconStyle} />
                    <input type={showPass ? 'text' : 'password'} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="••••••••" style={inputBase} autoComplete="new-password" />
                  </div>
                </div>
              )}

              {!isRegister && (
                <div style={{ textAlign: 'right', margin: '-2px 0 15px' }}>
                  <Link to="/forgot-password" style={{ color: gold, textDecoration: 'none', fontSize: '12px', fontWeight: 600 }}>
                    {t('forgot_password')}
                  </Link>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '13px',
                  borderRadius: '11px',
                  border: 'none',
                  background: `linear-gradient(135deg, ${gold}, ${goldDeep})`,
                  color: '#17130a',
                  fontSize: '14px',
                  fontWeight: 800,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  opacity: loading ? 0.7 : 1,
                  boxShadow: '0 10px 26px rgba(217,154,31,0.22)',
                }}
              >
                {loading ? <Loader size={16} className="spin" /> : <Sparkles size={16} />}
                {loading ? t('processing') : (isRegister ? t('register') : t('login'))}
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '18px 0' }}>
              <div style={{ flex: 1, height: '1px', background: border }} />
              <span style={{ fontSize: '11px', color: textMuted, textTransform: 'lowercase' }}>{t('or_continue')}</span>
              <div style={{ flex: 1, height: '1px', background: border }} />
            </div>

            {googleConfigured ? (
              <div style={{ display: 'flex', justifyContent: 'center', minHeight: '40px' }}>
                <div id="google-signin-container" />
              </div>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                style={{ width: '100%', padding: '12px', borderRadius: '11px', border: `1px solid ${border}`, background: inputBg, color: textPrimary, fontSize: '13px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Chrome size={17} /> {t('google_signin')}
              </button>
            )}

            <p style={{ textAlign: 'center', margin: '20px 0 0', fontSize: '12.5px', color: textMuted }}>
              {isRegister ? t('have_account') : t('no_account')}{' '}
              <button type="button" onClick={switchMode} style={{ border: 'none', background: 'transparent', color: gold, fontWeight: 800, cursor: 'pointer', fontSize: '12.5px' }}>
                {isRegister ? t('login') : t('register')}
              </button>
            </p>
          </div>
        </div>
      </main>

      <style>{`
        @media (max-width: 900px) {
          .auth-side { display: none !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 0.9s linear infinite; }
      `}</style>
    </div>
  )
}
