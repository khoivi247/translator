import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import Logo from './Logo';
import { Link } from 'react-router-dom';
import { Github, Twitter, Youtube, Mail, Heart } from 'lucide-react';

const socialLinks = [
  { icon: Github, href: 'https://github.com/khoividev' },
  { icon: Twitter, href: 'https://twitter.com/khoividev' },
  { icon: Youtube, href: 'https://youtube.com/@khoividev' },
  { icon: Mail, href: 'mailto:hello@khoividev.com' },
];

const linkSections = (t) => [
  {
    title: t('footer.product'),
    links: [
      { label: t('nav.translate'), to: '/translate' },
      { label: t('nav.dub'), to: '/affiliate-dubbing' },
      { label: t('nav.extract'), to: '/extract-subs' },
      { label: t('nav.pricing'), to: '/pricing' },
    ],
  },
  {
    title: t('footer.company'),
    links: [
      { label: t('nav.blog'), to: '/blog' },
    ],
  },
  {
    title: t('footer.legal'),
    links: [
      { label: t('footer.privacy'), to: '#' },
      { label: t('footer.terms'), to: '#' },
    ],
  },
];

export default function Footer() {
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const styles = {
    footer: {
      background: isDark ? '#0d0d14' : '#f8f9fc',
      borderTop: `1px solid ${isDark ? '#1e1e2e' : '#e5e7eb'}`,
      padding: '60px 0 0',
    },
    inner: {
      maxWidth: 1200,
      margin: '0 auto',
      padding: '0 24px',
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
      gap: '40px',
      marginBottom: '40px',
    },
    brandSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    },
    brandDesc: {
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '14px',
      lineHeight: 1.7,
      maxWidth: 280,
    },
    socialRow: {
      display: 'flex',
      gap: '12px',
    },
    socialLink: {
      width: 36,
      height: 36,
      borderRadius: '10px',
      background: isDark ? '#1a1a2e' : '#eef2ff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: isDark ? '#a5b4fc' : '#6366f1',
      transition: 'all 0.2s',
      cursor: 'pointer',
      textDecoration: 'none',
    },
    sectionTitle: {
      color: isDark ? '#f1f5f9' : '#1e293b',
      fontSize: '14px',
      fontWeight: 700,
      marginBottom: '16px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    linkList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    },
    link: {
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '14px',
      textDecoration: 'none',
      transition: 'color 0.2s',
      cursor: 'pointer',
    },
    bottom: {
      borderTop: `1px solid ${isDark ? '#1e1e2e' : '#e5e7eb'}`,
      padding: '20px 0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '12px',
    },
    copyright: {
      color: isDark ? '#64748b' : '#94a3b8',
      fontSize: '13px',
      display: 'flex',
      alignItems: 'center',
      gap: 4,
    },
    heart: { color: '#ef4444', fill: '#ef4444', verticalAlign: 'middle' },
  };

  return (
    <footer style={styles.footer}>
      <div style={styles.inner}>
        <div style={styles.grid}>
          <div style={styles.brandSection}>
            <Logo size="default" />
            <p style={styles.brandDesc}>{t('footer.tagline')}</p>
            <div style={styles.socialRow}>
              {socialLinks.map((s, i) => (
                <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" style={styles.socialLink}>
                  <s.icon size={16} />
                </a>
              ))}
            </div>
          </div>
          {linkSections(t).map((section, i) => (
            <div key={i}>
              <h4 style={styles.sectionTitle}>{section.title}</h4>
              <ul style={styles.linkList}>
                {section.links.map((link, j) => (
                  <li key={j}>
                    <Link to={link.to} style={styles.link}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={styles.bottom}>
          <span style={styles.copyright}>
            &copy; 2026 KhoiVidev. {t('footer.allRights')}
          </span>
          <span style={{ ...styles.copyright, fontSize: '12px' }}>
            {t('footer.madeWith')} <Heart size={12} style={styles.heart} />
          </span>
        </div>
      </div>
    </footer>
  );
}
