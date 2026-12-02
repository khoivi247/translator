import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Check, Zap, Crown } from 'lucide-react';

export default function PricingCard({ pkg, lang = 'vi' }) {
  const { isDark } = useTheme();
  const { t } = useLanguage();

  if (!pkg) return null;

  const isPopular = pkg.popular;
  const isFast = pkg.type === 'fast';
  const currency = lang === 'vi' ? '₫' : '$';
  const formatPrice = (price) => {
    if (lang === 'vi') {
      return new Intl.NumberFormat('vi-VN').format(price);
    }
    return price.toFixed(2);
  };

  const styles = {
    card: {
      position: 'relative',
      borderRadius: '16px',
      padding: '32px 24px',
      background: isPopular
        ? (isDark ? 'linear-gradient(135deg, #1a1a2e 0%, #1e1e3a 100%)' : '#ffffff')
        : (isDark ? '#12121a' : '#ffffff'),
      border: isPopular
        ? '2px solid #6366f1'
        : `1px solid ${isDark ? '#2d2d3d' : '#e5e7eb'}`,
      boxShadow: isPopular
        ? '0 8px 32px rgba(99,102,241,0.2)'
        : (isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)'),
      transition: 'all 0.3s',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    },
    popularBadge: {
      position: 'absolute',
      top: 16,
      right: 16,
      padding: '4px 12px',
      borderRadius: '20px',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      color: '#fff',
      fontSize: '11px',
      fontWeight: 700,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    typeBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 4,
      padding: '4px 10px',
      borderRadius: '8px',
      fontSize: '12px',
      fontWeight: 600,
      marginBottom: 12,
      background: isFast
        ? (isDark ? 'rgba(234,179,8,0.15)' : 'rgba(234,179,8,0.1)')
        : (isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)'),
      color: isFast ? '#eab308' : '#6366f1',
      width: 'fit-content',
    },
    name: {
      color: isDark ? '#f1f5f9' : '#0f172a',
      fontSize: '20px',
      fontWeight: 700,
      marginBottom: 8,
    },
    priceRow: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 4,
      marginBottom: 4,
    },
    currency: {
      color: isDark ? '#e2e8f0' : '#1e293b',
      fontSize: '18px',
      fontWeight: 600,
    },
    price: {
      color: isDark ? '#f1f5f9' : '#0f172a',
      fontSize: '36px',
      fontWeight: 800,
      lineHeight: 1,
    },
    credits: {
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '14px',
      marginBottom: 8,
    },
    bonus: {
      color: '#22c55e',
      fontSize: '13px',
      fontWeight: 600,
      marginBottom: 20,
    },
    features: {
      listStyle: 'none',
      padding: 0,
      margin: '0 0 24px',
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
    },
    featureItem: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      color: isDark ? '#cbd5e1' : '#334155',
      fontSize: '14px',
    },
    featureIcon: {
      width: 18,
      height: 18,
      borderRadius: '50%',
      background: isDark ? 'rgba(34,197,94,0.15)' : 'rgba(34,197,94,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    cta: {
      width: '100%',
      padding: '12px',
      borderRadius: '10px',
      border: 'none',
      background: isPopular
        ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
        : (isDark ? '#1e1e2e' : '#f1f5f9'),
      color: isPopular ? '#fff' : (isDark ? '#e2e8f0' : '#1e293b'),
      fontSize: '15px',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.2s',
    },
  };

  return (
    <div
      style={styles.card}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = isPopular
          ? '0 12px 40px rgba(99,102,241,0.3)'
          : (isDark ? '0 8px 32px rgba(0,0,0,0.3)' : '0 8px 32px rgba(0,0,0,0.08)');
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = isPopular
          ? '0 8px 32px rgba(99,102,241,0.2)'
          : (isDark ? 'none' : '0 1px 3px rgba(0,0,0,0.04)');
      }}
    >
      {isPopular && <span style={styles.popularBadge}>{t('pricing.popular')}</span>}

      <div style={styles.typeBadge}>
        {isFast ? <Zap size={14} /> : <Crown size={14} />}
        {isFast ? t('pricing.fast') : t('pricing.regular')}
      </div>

      <h3 style={styles.name}>{pkg.name}</h3>

      <div style={styles.priceRow}>
        <span style={styles.currency}>{currency}</span>
        <span style={styles.price}>{formatPrice(pkg.price)}</span>
      </div>

      <div style={styles.credits}>
        {pkg.credits?.toLocaleString()} {t('pricing.credits')}
      </div>

      {pkg.bonus > 0 && (
        <div style={styles.bonus}>
          +{pkg.bonus}% {t('pricing.bonusCredits')}
        </div>
      )}

      <ul style={styles.features}>
        {pkg.features?.map((feat, i) => (
          <li key={i} style={styles.featureItem}>
            <span style={styles.featureIcon}>
              <Check size={12} color="#22c55e" />
            </span>
            {feat}
          </li>
        ))}
      </ul>

      <button style={styles.cta}>
        {t('pricing.getStarted')}
      </button>
    </div>
  );
}
