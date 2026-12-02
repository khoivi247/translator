import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import {
  CheckCircle, Zap, Film, ArrowRight, Star,
  Crown, CreditCard, Users, Sun, Moon, LogIn
} from 'lucide-react'

const PLANS = [
  {
    id: 'starter',
    credits: 250,
    priceVND: '19,000',
    priceUSD: '1',
    popular: false,
    features: ['up_to_50mb', 'srt_translate', 'video_translate', 'priority_support'],
    validity: '30_days',
    icon: Zap,
  },
  {
    id: 'basic',
    credits: 1000,
    priceVND: '59,000',
    priceUSD: '2',
    popular: true,
    features: ['up_to_200mb', 'srt_translate', 'video_translate', 'affiliate_dubbing', 'priority_support'],
    validity: '90_days',
    icon: Crown,
  },
  {
    id: 'pro',
    credits: 4000,
    priceVND: '119,000',
    priceUSD: '5',
    popular: false,
    features: ['up_to_1gb', 'srt_translate', 'video_translate', 'affiliate_dubbing', 'extract_subs', 'api_access', 'priority_support'],
    validity: '180_days',
    icon: Crown,
  },
  {
    id: 'enterprise',
    credits: 10000,
    priceVND: '199,000',
    priceUSD: '8',
    popular: false,
    features: ['unlimited_size', 'all_features', 'api_access', 'dedicated_support', 'custom_model'],
    validity: '365_days',
    icon: Users,
  },
]

export default function Pricing() {
  const { lang, t } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { isAuthenticated } = useAuth()

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
      <AppNav />

      {/* Header */}
      <div style={{ textAlign: 'center', padding: '60px 24px 40px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(99,102,241,0.1)', borderRadius: '20px', padding: '6px 16px', color: '#6366f1', fontSize: '14px', fontWeight: 500, marginBottom: '16px' }}>
          <CreditCard size={16} /> {t('nav.pricing')}
        </div>
        <h1 style={{ fontSize: '40px', fontWeight: 800, marginBottom: '12px', color: isDark ? '#e5e7eb' : '#111827' }}>
          {t('pricing_title')}
        </h1>
        <p style={{ fontSize: '18px', color: isDark ? '#9ca3af' : '#6b7280', maxWidth: '500px', margin: '0 auto' }}>
          {t('pricing_sub')}
        </p>
      </div>

      {/* Plans Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '24px',
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 24px 60px',
      }}>
        {PLANS.map((plan) => {
          const Icon = plan.icon
          return (
            <div
              key={plan.id}
              style={{
                position: 'relative',
                padding: '32px 24px',
                borderRadius: '20px',
                background: plan.popular ? '#6366f1' : (isDark ? '#1a1a2e' : '#ffffff'),
                border: plan.popular ? 'none' : `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`,
                transform: plan.popular ? 'scale(1.03)' : 'scale(1)',
                transition: 'transform 0.2s',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {plan.popular && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: '#f59e0b',
                  color: '#fff',
                  padding: '4px 20px',
                  borderRadius: '20px',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  <Star size={14} /> {t('popular')}
                </div>
              )}

              <Icon size={32} color={plan.popular ? '#ffffff' : '#6366f1'} style={{ marginBottom: '16px' }} />
              <h3 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '8px', color: plan.popular ? '#ffffff' : (isDark ? '#e5e7eb' : '#111827') }}>
                {t(plan.id)}
              </h3>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '40px', fontWeight: 800, color: plan.popular ? '#ffffff' : '#6366f1' }}>
                  {plan.priceVND === '0' ? t('free') : `${plan.priceVND}₫`}
                </div>
                {plan.priceVND !== '0' && (
                  <div style={{ fontSize: '14px', color: plan.popular ? 'rgba(255,255,255,0.7)' : (isDark ? '#9ca3af' : '#6b7280'), marginTop: '2px' }}>
                    ~${plan.priceUSD}/month
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px', color: plan.popular ? '#ffffff' : (isDark ? '#e5e7eb' : '#111827') }}>
                  {plan.credits} {t('credits')}
                </div>
                <div style={{ fontSize: '13px', color: plan.popular ? 'rgba(255,255,255,0.6)' : (isDark ? '#6b7280' : '#9ca3af') }}>
                  {t(plan.validity)}
                </div>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                {plan.features.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: plan.popular ? 'rgba(255,255,255,0.85)' : (isDark ? '#d1d5db' : '#374151') }}>
                    <CheckCircle size={16} color={plan.popular ? '#ffffff' : '#10b981'} />
                    {t(f)}
                  </div>
                ))}
              </div>

              <Link
                to={isAuthenticated ? '/recharge' : '/login'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '14px',
                  borderRadius: '12px',
                  background: plan.popular ? '#ffffff' : '#6366f1',
                  color: plan.popular ? '#6366f1' : '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '16px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'opacity 0.2s',
                }}
              >
                {plan.priceVND === '0' ? t('start_free') : t('buy_now')} <ArrowRight size={16} />
              </Link>
            </div>
          )
        })}
      </div>

      {/* Footer info */}
      <div style={{ textAlign: 'center', padding: '0 24px 60px', color: isDark ? '#6b7280' : '#9ca3af', fontSize: '14px' }}>
        <p>{t('pricing_footer')}</p>
      </div>
    </div>
  )
}
