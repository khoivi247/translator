import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import {
  ArrowRight, Check, ChevronRight, CreditCard, Film, Globe, Headphones,
  Languages, Mic, Play, Shield, Sparkles, Subtitles, Terminal, Wand2, Zap,
} from 'lucide-react'
import { formatVnd } from '../utils/payment'

const FEATURES = [
  { icon: Languages, key: 'ai_translate', desc: 'ai_translate_desc' },
  { icon: Headphones, key: 'affiliate_dubbing', desc: 'affiliate_dubbing_desc' },
  { icon: Subtitles, key: 'extract_subs', desc: 'extract_subs_desc' },
  { icon: Zap, key: 'fast_processing', desc: 'fast_processing_desc' },
  { icon: Shield, key: 'secure', desc: 'secure_desc' },
  { icon: Wand2, key: 'smart_ai', desc: 'smart_ai_desc' },
]

const STEPS = ['step1', 'step2', 'step3']

const LANGUAGES = ['Tiếng Việt', 'English', '日本語', '한국어', '中文', 'ไทย', 'Español', 'Français']

const PACKAGES = [
  { id: 'starter', credits: 250, price: 19000 },
  { id: 'basic', credits: 1000, price: 59000, popular: true },
  { id: 'pro', credits: 4000, price: 119000 },
  { id: 'enterprise', credits: 10000, price: 199000 },
]

export default function Home() {
  const { lang, t } = useLanguage()
  const { isDark } = useTheme()
  const { isAuthenticated } = useAuth()

  const gold = '#f5c451'
  const goldDeep = '#d99a1f'
  const textPrimary = isDark ? '#f4f1e8' : '#17130a'
  const textMuted = isDark ? '#9b9a91' : '#6d6659'
  const border = isDark ? 'rgba(245,196,81,0.18)' : 'rgba(120,80,15,0.18)'
  const cardBg = isDark ? 'rgba(14,16,22,0.88)' : 'rgba(255,255,255,0.86)'
  const pageBg = isDark
    ? 'radial-gradient(circle at 15% 0%, rgba(245,196,81,0.13), transparent 34%), radial-gradient(circle at 90% 22%, rgba(34,211,238,0.06), transparent 28%), #07080b'
    : 'radial-gradient(circle at 15% 0%, rgba(245,196,81,0.24), transparent 34%), radial-gradient(circle at 90% 22%, rgba(14,116,144,0.07), transparent 28%), #f7f3e8'

  const card = {
    background: cardBg,
    border: `1px solid ${border}`,
    borderRadius: '20px',
    boxShadow: isDark ? '0 22px 70px rgba(0,0,0,0.28)' : '0 20px 60px rgba(86,58,13,0.08)',
  }

  const primaryBtn = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '13px 20px',
    borderRadius: '11px',
    background: `linear-gradient(135deg, ${gold}, ${goldDeep})`,
    color: '#17130a',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 800,
    boxShadow: '0 10px 28px rgba(217,154,31,0.24)',
  }

  const secondaryBtn = {
    ...primaryBtn,
    background: 'transparent',
    border: `1px solid ${border}`,
    color: textPrimary,
    boxShadow: 'none',
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: pageBg, color: textPrimary, overflowX: 'hidden' }}>
      <AppNav />

      <section style={{ position: 'relative', padding: 'clamp(50px, 8vw, 92px) 20px 56px', maxWidth: '1180px', margin: '0 auto' }}>
        <div style={{ position: 'absolute', top: '8%', right: '-8%', width: '420px', height: '420px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,196,81,0.14), transparent 68%)', pointerEvents: 'none' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.08fr) minmax(0,0.92fr)', gap: '34px', alignItems: 'center' }} className="home-hero-grid">
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '5px 12px', borderRadius: '999px', border: `1px solid ${border}`, background: 'rgba(245,196,81,0.07)', color: gold, fontSize: '10px', fontWeight: 800, letterSpacing: '0.13em', textTransform: 'uppercase', marginBottom: '20px' }}>
              <Sparkles size={13} /> {t('ai_powered')}
            </div>

            <h1 style={{ margin: 0, fontSize: 'clamp(40px, 6vw, 70px)', lineHeight: 1.02, letterSpacing: '-0.06em', fontWeight: 900 }}>
              <span style={{ background: `linear-gradient(135deg, ${gold}, #fff1b8 45%, ${goldDeep})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {t('hero_title')}
              </span>
            </h1>

            <p style={{ margin: '20px 0 26px', color: textMuted, fontSize: '17px', lineHeight: 1.65, maxWidth: '560px' }}>
              {t('hero_sub')}
            </p>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '28px' }}>
              <Link to="/translate" style={primaryBtn}>
                <Languages size={17} /> {lang === 'vi' ? 'Dịch video ngay' : 'Translate video'} <ArrowRight size={16} />
              </Link>
              <Link to="/affiliate-dubbing" style={secondaryBtn}>
                <Headphones size={17} /> {t('nav.dub')}
              </Link>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {[
                { value: '50+', label: lang === 'vi' ? 'Ngôn ngữ' : 'Languages', icon: Globe },
                { value: '< 2m', label: lang === 'vi' ? 'Xử lý mỗi video' : 'Per video', icon: Zap },
                { value: 'SRT', label: lang === 'vi' ? 'Xuất phụ đề' : 'Subtitle export', icon: Subtitles },
              ].map((item) => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '9px', padding: '9px 12px', borderRadius: '11px', border: `1px solid ${border}`, background: cardBg }}>
                  <item.icon size={15} color={gold} />
                  <span style={{ fontSize: '14px', fontWeight: 800 }}>{item.value}</span>
                  <span style={{ fontSize: '11px', color: textMuted }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <div style={{ ...card, padding: '18px', transform: 'rotate(1.5deg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingBottom: '12px', borderBottom: `1px solid ${border}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '12px', color: textMuted, fontWeight: 700 }}>
                  <Terminal size={14} color={gold} /> video.pipeline
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  {['#ef4444', '#f59e0b', '#10b981'].map((color) => <span key={color} style={{ width: '7px', height: '7px', borderRadius: '50%', background: color, opacity: 0.8 }} />)}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', padding: '14px 0' }}>
                {[
                  { icon: Play, label: 'input.mp4', meta: '1280×720 · 04:32', done: true },
                  { icon: Languages, label: 'translate · en → vi', meta: 'Gemini pipeline', done: true },
                  { icon: Mic, label: 'voiceover · vi-VN', meta: '2 speakers detected', done: true },
                  { icon: Subtitles, label: 'export · subtitles.srt', meta: 'ready to download', done: false },
                ].map((row) => (
                  <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 11px', borderRadius: '10px', background: isDark ? '#0a0b10' : '#fffdf7', border: `1px solid ${border}` }}>
                    <div style={{ width: '29px', height: '29px', borderRadius: '8px', background: row.done ? 'rgba(16,185,129,0.12)' : 'rgba(245,196,81,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <row.icon size={14} color={row.done ? '#10b981' : gold} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: '11.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.label}</div>
                      <div style={{ fontSize: '10px', color: textMuted }}>{row.meta}</div>
                    </div>
                    {row.done ? <Check size={14} color="#10b981" /> : <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: gold, boxShadow: '0 0 12px rgba(245,196,81,0.6)' }} />}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 12px', borderRadius: '10px', background: 'rgba(245,196,81,0.09)', border: `1px solid ${border}`, color: gold, fontSize: '11.5px', fontWeight: 700 }}>
                <Zap size={14} /> {lang === 'vi' ? 'Sẵn sàng trong vài phút' : 'Ready in minutes'}
                <span style={{ marginLeft: 'auto', fontFamily: 'ui-monospace, monospace', fontSize: '10px', color: textMuted }}>98.4%</span>
              </div>
            </div>

            <div style={{ position: 'absolute', zIndex: 2, right: '-8px', bottom: '-18px', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '12px', background: cardBg, border: `1px solid ${border}`, boxShadow: '0 14px 34px rgba(0,0,0,0.18)' }}>
              <div style={{ width: '29px', height: '29px', borderRadius: '8px', background: 'rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CreditCard size={14} color="#10b981" />
              </div>
              <div>
                <div style={{ fontSize: '10px', color: textMuted }}>{t('credit_balance')}</div>
                <div style={{ fontSize: '14px', fontWeight: 900, color: gold }}>2,480</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '56px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '10px', color: textMuted, textTransform: 'uppercase', letterSpacing: '0.13em', fontWeight: 800 }}>{lang === 'vi' ? 'Hỗ trợ' : 'Supports'}</span>
          {LANGUAGES.map((name) => (
            <span key={name} style={{ padding: '5px 10px', borderRadius: '999px', border: `1px solid ${border}`, background: isDark ? 'rgba(245,196,81,0.04)' : 'rgba(255,255,255,0.55)', fontSize: '11.5px', color: textMuted, fontWeight: 600 }}>{name}</span>
          ))}
        </div>
      </section>

      <section style={{ padding: '64px 20px', borderTop: `1px solid ${border}`, borderBottom: `1px solid ${border}`, background: isDark ? 'rgba(10,11,16,0.45)' : 'rgba(255,253,247,0.45)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '34px' }}>
            <div style={{ color: gold, fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.13em', marginBottom: '9px' }}>Features</div>
            <h2 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 900, letterSpacing: '-0.045em' }}>{t('why_khoividev')}</h2>
            <p style={{ margin: '9px auto 0', color: textMuted, maxWidth: '640px', fontSize: '15px' }}>{t('why_khoividev_sub')}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            {FEATURES.map((feature) => (
              <div key={feature.key} className="home-card" style={{ ...card, padding: '22px', transition: 'transform 0.2s ease, border-color 0.2s ease' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '11px', background: 'rgba(245,196,81,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}>
                  <feature.icon size={18} color={gold} />
                </div>
                <h3 style={{ margin: '0 0 5px', fontSize: '16px', fontWeight: 800, letterSpacing: '-0.02em' }}>{t(feature.key)}</h3>
                <p style={{ margin: 0, color: textMuted, fontSize: '12.5px', lineHeight: 1.55 }}>{t(feature.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '64px 20px', maxWidth: '1050px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '34px' }}>
          <div style={{ color: gold, fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.13em', marginBottom: '9px' }}>Workflow</div>
          <h2 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 900, letterSpacing: '-0.045em' }}>{t('how_it_works')}</h2>
          <p style={{ margin: '9px auto 0', color: textMuted, maxWidth: '620px', fontSize: '15px' }}>{t('how_it_works_sub')}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '12px' }}>
          {STEPS.map((step, index) => (
            <div key={step} style={{ ...card, padding: '22px', position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: `linear-gradient(135deg, ${gold}, ${goldDeep})`, color: '#17130a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '14px' }}>{index + 1}</div>
                {index < STEPS.length - 1 && <ChevronRight size={18} color={textMuted} />}
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 800 }}>{t(step)}</h3>
              <p style={{ margin: 0, color: textMuted, fontSize: '12.5px', lineHeight: 1.55 }}>{t(`${step}_desc`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '64px 20px', borderTop: `1px solid ${border}`, background: isDark ? 'rgba(10,11,16,0.45)' : 'rgba(255,253,247,0.45)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '18px', flexWrap: 'wrap', marginBottom: '28px' }}>
            <div>
              <div style={{ color: gold, fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.13em', marginBottom: '9px' }}>Pricing</div>
              <h2 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 900, letterSpacing: '-0.045em' }}>{t('nav.pricing')}</h2>
              <p style={{ margin: '9px 0 0', color: textMuted, fontSize: '14.5px' }}>{t('pricing_sub')}</p>
            </div>
            <Link to="/pricing" style={secondaryBtn}>{t('view_all_pricing')} <ArrowRight size={15} /></Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(215px, 1fr))', gap: '12px' }}>
            {PACKAGES.map((pkg) => (
              <div key={pkg.id} style={{ ...card, padding: '22px', position: 'relative', borderColor: pkg.popular ? 'rgba(245,196,81,0.55)' : border, background: pkg.popular ? (isDark ? 'linear-gradient(145deg, rgba(245,196,81,0.14), rgba(14,16,22,0.96))' : 'linear-gradient(145deg, rgba(245,196,81,0.22), rgba(255,255,255,0.96))') : cardBg }}>
                {pkg.popular && <span style={{ position: 'absolute', top: '12px', right: '12px', background: gold, color: '#17130a', padding: '3px 8px', borderRadius: '999px', fontSize: '9px', fontWeight: 900, textTransform: 'uppercase' }}>{t('popular')}</span>}
                <div style={{ color: textMuted, fontSize: '12px', fontWeight: 700 }}>{t(pkg.id)}</div>
                <div style={{ margin: '8px 0 2px', fontSize: '30px', fontWeight: 900, letterSpacing: '-0.04em' }}>{formatVnd(pkg.price)}</div>
                <div style={{ color: gold, fontSize: '13px', fontWeight: 800 }}>{pkg.credits} {t('credits')}</div>
                <Link to={isAuthenticated ? '/recharge' : '/login'} style={{ ...primaryBtn, width: '100%', marginTop: '18px', padding: '10px 12px', fontSize: '12px' }}>
                  {t('get_started')} <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: '58px 20px 70px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', ...card, padding: 'clamp(24px, 5vw, 44px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '22px', flexWrap: 'wrap', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: isDark ? 'radial-gradient(circle at 85% 20%, rgba(245,196,81,0.15), transparent 38%)' : 'radial-gradient(circle at 85% 20%, rgba(245,196,81,0.26), transparent 38%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: gold, fontSize: '10px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
              <Sparkles size={12} /> KhoiVidev Studio
            </div>
            <h2 style={{ margin: 0, fontSize: 'clamp(25px, 4vw, 38px)', fontWeight: 900, letterSpacing: '-0.045em', maxWidth: '560px' }}>
              {lang === 'vi' ? 'Sẵn sàng đưa video của bạn ra toàn cầu?' : 'Ready to take your video global?'}
            </h2>
          </div>
          <Link to={isAuthenticated ? '/affiliate-dubbing' : '/login'} style={{ ...primaryBtn, position: 'relative' }}>
            {lang === 'vi' ? 'Bắt đầu miễn phí' : 'Start free'} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer style={{ borderTop: `1px solid ${border}`, padding: '34px 20px 20px', background: isDark ? 'rgba(5,6,9,0.68)' : 'rgba(255,253,247,0.72)' }}>
        <div style={{ maxWidth: '1120px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) repeat(3, minmax(120px, 0.6fr))', gap: '26px' }} className="home-footer">
          <div>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', color: gold, textDecoration: 'none', fontSize: '19px', fontWeight: 900, marginBottom: '10px' }}>
              <Film size={20} /> KhoiVidev
            </Link>
            <p style={{ margin: 0, color: textMuted, fontSize: '12.5px', lineHeight: 1.6, maxWidth: '330px' }}>{t('footer_desc')}</p>
          </div>
          <div>
            <h4 style={{ margin: '0 0 10px', color: textPrimary, fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('product')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              <Link to="/translate" style={{ color: textMuted, textDecoration: 'none', fontSize: '12.5px' }}>{t('nav.translate')}</Link>
              <Link to="/extract-subs" style={{ color: textMuted, textDecoration: 'none', fontSize: '12.5px' }}>{t('extract_subs')}</Link>
              <Link to="/pricing" style={{ color: textMuted, textDecoration: 'none', fontSize: '12.5px' }}>{t('nav.pricing')}</Link>
            </div>
          </div>
          <div>
            <h4 style={{ margin: '0 0 10px', color: textPrimary, fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('company')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              <Link to="/blog" style={{ color: textMuted, textDecoration: 'none', fontSize: '12.5px' }}>Blog</Link>
              <a href="#" style={{ color: textMuted, textDecoration: 'none', fontSize: '12.5px' }}>{t('contact')}</a>
            </div>
          </div>
          <div>
            <h4 style={{ margin: '0 0 10px', color: textPrimary, fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t('legal')}</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
              <a href="#" style={{ color: textMuted, textDecoration: 'none', fontSize: '12.5px' }}>{t('privacy')}</a>
              <a href="#" style={{ color: textMuted, textDecoration: 'none', fontSize: '12.5px' }}>{t('terms')}</a>
            </div>
          </div>
        </div>
        <div style={{ maxWidth: '1120px', margin: '24px auto 0', paddingTop: '16px', borderTop: `1px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', color: textMuted, fontSize: '11.5px' }}>
          <span>&copy; 2026 KhoiVidev. {t('all_rights')}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Shield size={12} color={gold} /> Secure AI pipeline</span>
        </div>
      </footer>

      <style>{`
        .home-card:hover { transform: translateY(-3px); border-color: rgba(245,196,81,0.42) !important; }
        @media (max-width: 860px) {
          .home-hero-grid { grid-template-columns: 1fr !important; }
          .home-footer { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 520px) {
          .home-footer { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
