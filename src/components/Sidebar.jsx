import { useLocation, Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import {
  Home,
  Languages,
  Mic,
  FileText,
  CreditCard,
  Newspaper,
  Clock,
  Receipt,
  Shield,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

const navItems = (t) => [
  { icon: Home, label: t('nav.home'), path: '/' },
  { icon: Languages, label: t('nav.translate'), path: '/translate' },
  { icon: Mic, label: t('nav.dub'), path: '/affiliate-dubbing' },
  { icon: FileText, label: t('nav.extract'), path: '/extract-subs' },
  { icon: CreditCard, label: t('nav.pricing'), path: '/pricing' },
  { icon: Newspaper, label: t('nav.blog'), path: '/blog' },
  { icon: Clock, label: t('nav.history'), path: '/history' },
  { icon: Receipt, label: t('nav.transactions'), path: '/transactions' },
];

export default function Sidebar({ expanded, onToggle, open, onClose }) {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const items = navItems(t);
  if (user?.role === 'admin') {
    items.push({ icon: Shield, label: t('nav.admin'), path: '/admin' });
  }

  const desktopWidth = expanded ? 240 : 76;

  const styles = {
    overlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.5)',
      zIndex: 40,
    },
    sidebar: {
      height: '100vh',
      background: isDark ? '#0d0d14' : '#fafbfc',
      borderRight: `1px solid ${isDark ? '#1e1e2e' : '#e5e7eb'}`,
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.25s ease',
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      zIndex: 50,
    },
    desktopSidebar: {
      width: `${desktopWidth}px`,
      left: 0,
    },
    mobileSidebar: {
      width: '260px',
      left: 0,
    },
    header: {
      padding: expanded ? '16px 16px' : '16px 12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: expanded ? 'space-between' : 'center',
      borderBottom: `1px solid ${isDark ? '#1e1e2e' : '#e5e7eb'}`,
      minHeight: 56,
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      color: isDark ? '#94a3b8' : '#64748b',
      cursor: 'pointer',
      padding: 4,
      borderRadius: 6,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    nav: {
      flex: 1,
      padding: expanded ? '12px 8px' : '12px 8px',
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      overflowY: 'auto',
      overflowX: 'hidden',
    },
    link: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: expanded ? '10px 12px' : '10px 0',
      justifyContent: expanded ? 'flex-start' : 'center',
      borderRadius: '10px',
      textDecoration: 'none',
      fontSize: '14px',
      fontWeight: 500,
      color: isDark ? '#94a3b8' : '#64748b',
      transition: 'all 0.15s',
      whiteSpace: 'nowrap',
      position: 'relative',
    },
    activeLink: {
      background: isDark ? 'rgba(99,102,241,0.12)' : 'rgba(99,102,241,0.08)',
      color: '#6366f1',
      fontWeight: 600,
    },
    activeIndicator: {
      position: 'absolute',
      left: 0,
      top: '50%',
      transform: 'translateY(-50%)',
      width: 3,
      height: 20,
      borderRadius: '0 4px 4px 0',
      background: '#6366f1',
    },
    linkLabel: {
      opacity: expanded ? 1 : 0,
      transition: 'opacity 0.15s',
      overflow: 'hidden',
    },
    bottom: {
      padding: expanded ? '12px 8px' : '12px 8px',
      borderTop: `1px solid ${isDark ? '#1e1e2e' : '#e5e7eb'}`,
      display: 'flex',
      justifyContent: 'center',
    },
    toggleBtn: {
      width: expanded ? '100%' : 40,
      height: 40,
      borderRadius: '10px',
      border: 'none',
      background: isDark ? '#1a1a2e' : '#eef2ff',
      color: isDark ? '#a5b4fc' : '#6366f1',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.2s',
    },
  };

  const renderNav = (closeSidebar) => (
    <div style={styles.nav}>
      {items.map((item) => {
        const active = isActive(item.path);
        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={closeSidebar}
            style={{
              ...styles.link,
              ...(active ? styles.activeLink : {}),
            }}
            title={!expanded ? item.label : undefined}
          >
            {active && expanded && <div style={styles.activeIndicator} />}
            <item.icon size={20} strokeWidth={active ? 2.5 : 1.8} />
            {expanded && <span style={styles.linkLabel}>{item.label}</span>}
          </Link>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <>
      <div style={styles.header}>
        {expanded && <Logo size="small" />}
        {!expanded && <Logo size="small" showText={false} />}
        <button style={styles.closeBtn} onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      {renderNav(onClose)}
      <div style={styles.bottom}>
        <button style={styles.toggleBtn} onClick={onToggle}>
          {expanded ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>
    </>
  );

  return (
    <>
      <div
        style={{
          ...styles.sidebar,
          ...styles.desktopSidebar,
          display: 'block',
        }}
      >
        {sidebarContent}
      </div>
      {open && (
        <>
          <div style={styles.overlay} onClick={onClose} />
          <div
            style={{
              ...styles.sidebar,
              ...styles.mobileSidebar,
            }}
          >
            {sidebarContent}
          </div>
        </>
      )}
    </>
  );
}
