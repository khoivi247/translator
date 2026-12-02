import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import {
  Film, Sparkles, Sun, Moon, Menu, X, LogOut,
  History, Receipt, LayoutDashboard, User, Wallet,
} from 'lucide-react'

const LINKS = [
  { key: 'nav.home', to: '/' },
  { key: 'nav.translate', to: '/translate' },
  { key: 'nav.dub', to: '/affiliate-dubbing' },
  { key: 'nav.extract', to: '/extract-subs' },
  { key: 'nav.pricing', to: '/pricing' },
  { key: 'nav.blog', to: '/blog' },
]

export default function AppNav() {
  const { t, lang, setLang } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onDoc = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [user])

  const handleLogout = () => {
    logout()
    setOpen(false)
    navigate('/')
  }

  const gold = '#f5c451'
  const goldDeep = '#d99a1f'
  const borderColor = isDark ? 'rgba(245,196,81,0.16)' : 'rgba(120,80,15,0.18)'
  const textMuted = isDark ? '#9b9a91' : '#6d6659'

  const linkStyle = {
    color: textMuted,
    textDecoration: 'none',
    fontSize: '13px',
    fontWeight: 600,
    padding: '8px 2px',
    transition: 'color 0.2s ease',
    whiteSpace: 'nowrap',
  }

  const iconBtn = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: `1px solid ${borderColor}`,
    background: isDark ? 'rgba(245,196,81,0.04)' : 'rgba(255,255,255,0.65)',
    color: isDark ? '#e8e2d2' : '#4d473c',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  }

  const navStyle = {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
    padding: '11px 28px',
    background: isDark ? 'rgba(7,8,11,0.86)' : 'rgba(250,247,238,0.86)',
    borderBottom: `1px solid ${borderColor}`,
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
  }

  const brandStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '21px',
    fontWeight: 900,
    background: `linear-gradient(135deg, ${gold}, #fff0b8 48%, ${goldDeep})`,
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    textDecoration: 'none',
    letterSpacing: '-0.4px',
    flexShrink: 0,
  }

  return (
    <nav style={navStyle}>
      <Link to="/" style={brandStyle}>
        <Film size={23} style={{ color: gold }} /> KhoiVidev
        <Sparkles size={13} style={{ color: goldDeep, opacity: 0.9 }} />
      </Link>

      <div className="app-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '22px' }}>
        {LINKS.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            style={linkStyle}
            onMouseEnter={(e) => { e.currentTarget.style.color = gold }}
            onMouseLeave={(e) => { e.currentTarget.style.color = textMuted }}
          >
            {t(l.key)}
          </Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
          style={{ ...iconBtn, width: 'auto', padding: '0 10px', fontSize: '12px', fontWeight: 700 }}
          title={t('common.language')}
        >
          {lang === 'vi' ? 'VI' : 'EN'}
        </button>
        <button type="button" onClick={toggleTheme} style={iconBtn} title={t('common.theme')}>
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {isAuthenticated ? (
          <>
            <Link
              to="/recharge"
              style={{
                ...iconBtn,
                width: 'auto',
                padding: '0 11px',
                gap: '6px',
                textDecoration: 'none',
                fontSize: '12px',
                fontWeight: 800,
                color: gold,
                borderColor: 'rgba(245,196,81,0.3)',
                background: 'rgba(245,196,81,0.08)',
              }}
              title={t('recharge')}
            >
              <Wallet size={15} /> {user?.credits ?? 0}
            </Link>
            <Link
              to="/history"
              style={{ ...iconBtn, textDecoration: 'none' }}
              className="app-nav-auth"
              title={t('nav.history')}
            >
              <History size={16} />
            </Link>
            <Link
              to="/profile"
              style={{
                ...iconBtn,
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${gold}, ${goldDeep})`,
                color: '#17130a',
                fontWeight: 900,
                fontSize: '13px',
                textDecoration: 'none',
                border: 'none',
              }}
              title={t('nav.profile')}
            >
              {(user?.name || user?.email || 'K').trim().charAt(0).toUpperCase()}
            </Link>
            <button type="button" onClick={handleLogout} style={{ ...iconBtn, color: '#ef4444' }} title={t('nav.logout')}>
              <LogOut size={16} />
            </button>
          </>
        ) : (
          <Link
            to="/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              borderRadius: '10px',
              background: `linear-gradient(135deg, ${gold}, ${goldDeep})`,
              color: '#17130a',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: 800,
              boxShadow: '0 4px 18px rgba(217,154,31,0.3)',
            }}
          >
            {t('nav.login')}
          </Link>
        )}

        <button type="button" onClick={() => setOpen((v) => !v)} style={{ ...iconBtn, display: 'none' }} className="app-nav-toggle">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div
          ref={menuRef}
          style={{
            position: 'absolute',
            top: '100%',
            right: '16px',
            marginTop: '8px',
            minWidth: '220px',
            padding: '10px',
            borderRadius: '16px',
            background: isDark ? '#0e1016' : '#fffdf7',
            border: `1px solid ${borderColor}`,
            boxShadow: '0 20px 50px rgba(0,0,0,0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} style={{ ...linkStyle, padding: '10px 12px', borderRadius: '8px' }}>
              {t(l.key)}
            </Link>
          ))}
          {isAuthenticated && (
            <>
              <Link to="/profile" onClick={() => setOpen(false)} style={{ ...linkStyle, padding: '10px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={15} /> {t('nav.profile')}
              </Link>
              <Link to="/recharge" onClick={() => setOpen(false)} style={{ ...linkStyle, padding: '10px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wallet size={15} /> {t('recharge')}
              </Link>
              <Link to="/transactions" onClick={() => setOpen(false)} style={{ ...linkStyle, padding: '10px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Receipt size={15} /> {t('nav.transactions')}
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" onClick={() => setOpen(false)} style={{ ...linkStyle, padding: '10px 12px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <LayoutDashboard size={15} /> {t('nav.admin')}
                </Link>
              )}
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .app-nav-links { display: none !important; }
          .app-nav-toggle { display: inline-flex !important; }
          .app-nav-auth { display: none !important; }
        }
        @media (max-width: 480px) {
          nav { padding-left: 16px !important; padding-right: 16px !important; }
        }
      `}</style>
    </nav>
  )
}
