import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import {
  Sun,
  Moon,
  Menu,
  Bell,
  Zap,
  ChevronDown,
  LogOut,
  Settings,
  Coins,
  User,
  X,
} from 'lucide-react';

const navLinks = (t) => [
  { label: t('nav.home'), to: '/' },
  { label: t('nav.translate'), to: '/translate' },
  { label: t('nav.dub'), to: '/affiliate-dubbing' },
  { label: t('nav.extract'), to: '/extract-subs' },
  { label: t('nav.pricing'), to: '/pricing' },
  { label: t('nav.blog'), to: '/blog' },
];

export default function Header({ onMenuToggle }) {
  const { t, lang, setLang } = useLanguage();
  const { isDark, setTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const profileRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleLang = () => {
    setLang?.(lang === 'vi' ? 'en' : 'vi');
  };

  const toggleTheme = () => {
    setTheme?.(isDark ? 'light' : 'dark');
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout?.();
    navigate('/');
  };

  const styles = {
    header: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: 64,
      background: isDark ? 'rgba(13,13,20,0.85)' : 'rgba(255,255,255,0.85)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: `1px solid ${isDark ? 'rgba(30,30,46,0.5)' : 'rgba(229,231,235,0.5)'}`,
      zIndex: 30,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
    },
    left: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
    },
    menuBtn: {
      display: 'none',
      background: 'none',
      border: 'none',
      color: isDark ? '#e2e8f0' : '#1e293b',
      cursor: 'pointer',
      padding: 6,
      borderRadius: 8,
    },
    desktopNav: {
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      marginLeft: 24,
    },
    navLink: {
      padding: '6px 12px',
      borderRadius: '8px',
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '14px',
      fontWeight: 500,
      textDecoration: 'none',
      transition: 'all 0.15s',
      whiteSpace: 'nowrap',
    },
    right: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    },
    iconBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      border: 'none',
      background: isDark ? '#1a1a2e' : '#f1f5f9',
      color: isDark ? '#a5b4fc' : '#6366f1',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.2s',
      position: 'relative',
    },
    langBtn: {
      padding: '6px 10px',
      borderRadius: 8,
      border: `1px solid ${isDark ? '#2d2d3d' : '#e5e7eb'}`,
      background: 'transparent',
      color: isDark ? '#e2e8f0' : '#1e293b',
      fontSize: '12px',
      fontWeight: 700,
      cursor: 'pointer',
      transition: 'all 0.15s',
      letterSpacing: '0.3px',
    },
    creditsCapsule: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      padding: '6px 14px',
      borderRadius: '20px',
      background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)',
      color: '#6366f1',
      fontSize: '13px',
      fontWeight: 700,
      cursor: 'default',
    },
    avatarBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      border: 'none',
      background: isDark ? '#1a1a2e' : '#f1f5f9',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatar: {
      width: '100%',
      height: '100%',
      borderRadius: 10,
      objectFit: 'cover',
    },
    avatarPlaceholder: {
      color: isDark ? '#a5b4fc' : '#6366f1',
      fontSize: '14px',
      fontWeight: 700,
    },
    dropdown: {
      position: 'absolute',
      top: 'calc(100% + 8px)',
      right: 0,
      width: 240,
      borderRadius: '12px',
      background: isDark ? '#1a1a2e' : '#ffffff',
      border: `1px solid ${isDark ? '#2d2d3d' : '#e5e7eb'}`,
      boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
      zIndex: 60,
      overflow: 'hidden',
    },
    profileHeader: {
      padding: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      borderBottom: `1px solid ${isDark ? '#252535' : '#f1f5f9'}`,
    },
    profileAvatar: {
      width: 40,
      height: 40,
      borderRadius: 10,
      objectFit: 'cover',
      background: isDark ? '#252535' : '#eef2ff',
    },
    profileInfo: {
      flex: 1,
      minWidth: 0,
    },
    profileName: {
      color: isDark ? '#f1f5f9' : '#0f172a',
      fontSize: '14px',
      fontWeight: 700,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    profileEmail: {
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '12px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    profileCredits: {
      padding: '10px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      borderBottom: `1px solid ${isDark ? '#252535' : '#f1f5f9'}`,
    },
    dropdownItem: {
      padding: '10px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      color: isDark ? '#e2e8f0' : '#1e293b',
      fontSize: '14px',
      cursor: 'pointer',
      transition: 'background 0.15s',
      border: 'none',
      background: 'none',
      width: '100%',
      textAlign: 'left',
      textDecoration: 'none',
    },
    dropdownDanger: {
      color: '#ef4444',
    },
    loginBtn: {
      padding: '8px 20px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      color: '#fff',
      fontSize: '14px',
      fontWeight: 600,
      border: 'none',
      cursor: 'pointer',
      transition: 'opacity 0.2s',
      textDecoration: 'none',
    },
  };

  return (
    <header style={styles.header}>
      <div style={styles.left}>
        <button style={styles.menuBtn} onClick={onMenuToggle} className="menu-btn">
          <Menu size={22} />
        </button>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <Logo size="small" />
        </Link>
        <nav style={styles.desktopNav} className="desktop-nav">
          {navLinks(t).map((link) => (
            <Link key={link.to} to={link.to} style={styles.navLink}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div style={styles.right}>
        <button style={styles.iconBtn} onClick={toggleTheme} title={isDark ? t('common.light') : t('common.dark')}>
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button style={styles.langBtn} onClick={toggleLang}>
          {lang === 'vi' ? 'EN' : 'VI'}
        </button>

        {isAuthenticated && user ? (
          <>
            <div style={styles.creditsCapsule}>
              <Zap size={14} />
              {user.credits ?? 0}
            </div>

            <div ref={notifRef} style={{ position: 'relative' }}>
              <button style={styles.iconBtn} onClick={() => setNotifOpen(!notifOpen)}>
                <Bell size={16} />
              </button>
              {notifOpen && (
                <div style={styles.dropdown}>
                  <div style={{ padding: 16, textAlign: 'center', color: isDark ? '#94a3b8' : '#64748b', fontSize: '13px' }}>
                    {t('common.noData')}
                  </div>
                </div>
              )}
            </div>

            <div ref={profileRef} style={{ position: 'relative' }}>
              <button style={styles.avatarBtn} onClick={() => setProfileOpen(!profileOpen)}>
                {user.avatar ? (
                  <img src={user.avatar} alt="" style={styles.avatar} />
                ) : (
                  <span style={styles.avatarPlaceholder}>
                    {user.name?.charAt(0)?.toUpperCase() || <User size={16} />}
                  </span>
                )}
              </button>
              {profileOpen && (
                <div style={styles.dropdown}>
                  <div style={styles.profileHeader}>
                    <div style={styles.profileAvatar}>
                      {user.avatar ? (
                        <img src={user.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: 10, objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1', fontSize: 16, fontWeight: 700 }}>
                          {user.name?.charAt(0)?.toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div style={styles.profileInfo}>
                      <div style={styles.profileName}>{user.name || t('common.welcome')}</div>
                      <div style={styles.profileEmail}>{user.email || ''}</div>
                    </div>
                  </div>
                  <div style={styles.profileCredits}>
                    <Coins size={16} color="#f59e0b" />
                    <span style={{ color: isDark ? '#e2e8f0' : '#1e293b', fontSize: '14px', fontWeight: 600 }}>
                      {user.credits ?? 0} {t('common.credits')}
                    </span>
                  </div>
                  <button style={styles.dropdownItem} onClick={() => { setProfileOpen(false); navigate('/settings'); }}>
                    <Settings size={16} />
                    {t('common.settings')}
                  </button>
                  <button style={{ ...styles.dropdownItem, ...styles.dropdownDanger }} onClick={handleLogout}>
                    <LogOut size={16} />
                    {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link to="/login" style={styles.loginBtn}>
            {t('nav.login')}
          </Link>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .menu-btn { display: flex !important; }
          .desktop-nav { display: none !important; }
        }
      `}</style>
    </header>
  );
}
