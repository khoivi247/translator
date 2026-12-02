import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import {
  AlertCircle, ArrowLeft, BadgeCheck, Calendar, CalendarCheck, CheckCircle,
  Clock3, CreditCard, Gift, KeyRound, Loader, Mail, Receipt, ShieldCheck,
  Sparkles, User, Wallet,
} from 'lucide-react'

export default function Profile() {
  const { lang, t } = useLanguage()
  const { isDark } = useTheme()
  const { user, token, isAuthenticated, initialized, refreshUser } = useAuth()

  const [name, setName] = useState(user?.name || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [stats, setStats] = useState({ total_used: 0, total_recharged: 0, balance: user?.credits || 0 })
  const [checkin, setCheckin] = useState({ can_checkin: true, next_checkin_at: null, reward: 50 })
  const [checkinLoading, setCheckinLoading] = useState(false)
  const [now, setNow] = useState(Date.now())

  const isLocalDemo = Boolean(token?.startsWith('local_'))
  const gold = '#f5c451'
  const goldDeep = '#d99a1f'
  const textPrimary = isDark ? '#f4f1e8' : '#17130a'
  const textMuted = isDark ? '#9b9a91' : '#6d6659'
  const border = isDark ? 'rgba(245,196,81,0.18)' : 'rgba(120,80,15,0.18)'
  const cardBg = isDark ? 'rgba(14,16,22,0.92)' : 'rgba(255,255,255,0.92)'
  const inputBg = isDark ? '#0a0b10' : '#fffdf7'
  const pageBg = isDark
    ? 'radial-gradient(circle at 15% 0%, rgba(245,196,81,0.12), transparent 32%), radial-gradient(circle at 90% 18%, rgba(34,211,238,0.06), transparent 28%), #07080b'
    : 'radial-gradient(circle at 15% 0%, rgba(245,196,81,0.24), transparent 32%), radial-gradient(circle at 90% 18%, rgba(14,116,144,0.07), transparent 28%), #f7f3e8'

  useEffect(() => {
    setName(user?.name || '')
  }, [user?.name])

  useEffect(() => {
    if (!token || token.startsWith('local_')) {
      setStats({ total_used: 0, total_recharged: 0, balance: user?.credits || 0 })
      return
    }
    fetch('/api/transactions/summary', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStats({ total_used: data.total_used || 0, total_recharged: data.total_recharged || 0, balance: data.balance || user?.credits || 0 })
      })
      .catch(() => {})
  }, [token, user?.credits])

  const loadCheckin = useCallback(async () => {
    if (!token || token.startsWith('local_')) return
    try {
      const res = await fetch('/api/auth/checkin', { headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) return
      const data = await res.json()
      if (data && typeof data.can_checkin === 'boolean') setCheckin(data)
    } catch {
      // Keep the last known state when offline.
    }
  }, [token])

  useEffect(() => {
    loadCheckin()
  }, [loadCheckin])

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const nextCheckinDate = checkin.next_checkin_at
    ? new Date(`${checkin.next_checkin_at.replace(' ', 'T')}Z`)
    : null
  const remainingMs = nextCheckinDate ? Math.max(0, nextCheckinDate.getTime() - now) : 0
  const canCheckin = checkin.can_checkin || (nextCheckinDate && remainingMs <= 0)
  const countdown = (() => {
    if (!nextCheckinDate || remainingMs <= 0) return ''
    const total = Math.floor(remainingMs / 1000)
    const hours = String(Math.floor(total / 3600)).padStart(2, '0')
    const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
    const seconds = String(total % 60).padStart(2, '0')
    return `${hours}:${minutes}:${seconds}`
  })()

  const handleCheckin = async () => {
    setError('')
    setMessage('')
    if (isLocalDemo) {
      setError(t('profile_demo_note'))
      return
    }
    setCheckinLoading(true)
    try {
      const res = await fetch('/api/auth/checkin', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.message || t('error'))
      setCheckin({
        can_checkin: false,
        next_checkin_at: data.next_checkin_at,
        reward: data.reward || 50,
        last_checkin_at: data.last_checkin_at,
      })
      await refreshUser()
      setMessage(t('checkin_success'))
    } catch (err) {
      setError(err?.message || t('error'))
      loadCheckin()
    } finally {
      setCheckinLoading(false)
    }
  }

  const card = {
    background: cardBg,
    border: `1px solid ${border}`,
    borderRadius: '20px',
    boxShadow: isDark ? '0 24px 70px rgba(0,0,0,0.32)' : '0 20px 60px rgba(86,58,13,0.08)',
  }

  const inputStyle = {
    width: '100%',
    padding: '12px 14px 12px 42px',
    borderRadius: '11px',
    border: `1px solid ${border}`,
    background: inputBg,
    color: textPrimary,
    outline: 'none',
    boxSizing: 'border-box',
    fontSize: '14px',
  }

  const button = (primary = true) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '12px 18px',
    borderRadius: '11px',
    border: primary ? 'none' : `1px solid ${border}`,
    background: primary ? `linear-gradient(135deg, ${gold}, ${goldDeep})` : 'transparent',
    color: primary ? '#17130a' : textPrimary,
    fontSize: '13px',
    fontWeight: 800,
    cursor: 'pointer',
    textDecoration: 'none',
  })

  const saveProfile = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!name.trim()) {
      setError(t('fill_fields'))
      return
    }
    if (isLocalDemo) {
      setError(t('profile_demo_note'))
      return
    }
    setSavingProfile(true)
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: name.trim() }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.message || t('error'))
      await refreshUser()
      setMessage(t('update_success'))
    } catch (err) {
      setError(err?.message || t('error'))
    } finally {
      setSavingProfile(false)
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (isLocalDemo) {
      setError(t('profile_demo_note'))
      return
    }
    if (!currentPassword || !newPassword) {
      setError(t('fill_fields'))
      return
    }
    if (newPassword.length < 8) {
      setError(t('password_new_min'))
      return
    }
    if (newPassword !== confirmPassword) {
      setError(t('passwords_mismatch'))
      return
    }
    setSavingPassword(true)
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.message || t('error'))
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage(t('password_changed'))
    } catch (err) {
      setError(err?.message || t('error'))
    } finally {
      setSavingPassword(false)
    }
  }

  const joined = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : '—'
  const initial = (user?.name || user?.email || 'K').trim().charAt(0).toUpperCase()
  const roleLabel = user?.role === 'admin' ? t('administrator') : t('member')

  if (!initialized) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: pageBg, color: textPrimary }}>
      <AppNav />

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '36px 20px 80px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: textMuted, textDecoration: 'none', fontSize: '13px', marginBottom: '22px', fontWeight: 600 }}>
          <ArrowLeft size={15} /> {t('back_home')}
        </Link>

        <div style={{ ...card, padding: '26px', display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap', marginBottom: '18px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, background: isDark ? 'radial-gradient(circle at 85% 15%, rgba(245,196,81,0.12), transparent 35%)' : 'radial-gradient(circle at 85% 15%, rgba(245,196,81,0.22), transparent 35%)', pointerEvents: 'none' }} />
          <div style={{ width: '74px', height: '74px', borderRadius: '20px', background: `linear-gradient(135deg, ${gold}, ${goldDeep})`, color: '#17130a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 900, flexShrink: 0, boxShadow: '0 14px 36px rgba(217,154,31,0.28)' }}>
            {initial}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: gold, fontSize: '10px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '5px' }}>
              <Sparkles size={12} /> {roleLabel}
            </div>
            <h1 style={{ margin: 0, fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: 900, letterSpacing: '-0.04em' }}>{user?.name || t('profile_title')}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', color: textMuted, fontSize: '13px', marginTop: '5px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Mail size={13} /> {user?.email}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><Calendar size={13} /> {joined}</span>
            </div>
          </div>
          <Link to="/recharge" style={button()}>
            <CreditCard size={15} /> {t('recharge')}
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '18px' }}>
          {[
            { label: t('credit_balance'), value: `${stats.balance}`, icon: Wallet, accent: gold },
            { label: t('total_recharged'), value: `${stats.total_recharged}`, icon: BadgeCheck, accent: '#22d3ee' },
            { label: t('total_credits_used'), value: `${stats.total_used}`, icon: Receipt, accent: '#a78bfa' },
          ].map((item) => (
            <div key={item.label} style={{ ...card, padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', color: textMuted, textTransform: 'uppercase', letterSpacing: '0.09em', fontWeight: 700 }}>{item.label}</span>
                <item.icon size={16} color={item.accent} />
              </div>
              <div style={{ fontSize: '28px', fontWeight: 900, color: item.accent, letterSpacing: '-0.04em' }}>{item.value}</div>
              <div style={{ fontSize: '11px', color: textMuted }}>{t('credits')}</div>
            </div>
          ))}
        </div>

        <div style={{ ...card, padding: '20px', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <div style={{ width: '46px', height: '46px', borderRadius: '13px', background: 'rgba(245,196,81,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Gift size={22} color={gold} />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontWeight: 800, fontSize: '15px' }}>
              <CalendarCheck size={16} color={gold} /> {t('checkin_title')}
            </div>
            <div style={{ color: textMuted, fontSize: '12.5px', marginTop: '2px' }}>{t('checkin_desc')}</div>
          </div>
          {canCheckin ? (
            <button
              type="button"
              onClick={handleCheckin}
              disabled={checkinLoading}
              style={{ ...button(), opacity: checkinLoading ? 0.65 : 1 }}
            >
              {checkinLoading ? <Loader size={15} className="spin" /> : <Gift size={15} />}
              {t('checkin_button')}
            </button>
          ) : (
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5px', color: textMuted, fontSize: '11px' }}>
                <Clock3 size={12} /> {t('checkin_wait')}
              </div>
              <div style={{ fontFamily: 'ui-monospace, monospace', color: gold, fontWeight: 800, fontSize: '16px' }}>{countdown}</div>
            </div>
          )}
        </div>

        {(error || message) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 14px', borderRadius: '12px', background: error ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', border: error ? '1px solid rgba(239,68,68,0.25)' : '1px solid rgba(16,185,129,0.25)', color: error ? '#ef4444' : '#10b981', fontSize: '13px', marginBottom: '16px' }}>
            {error ? <AlertCircle size={15} /> : <CheckCircle size={15} />} {error || message}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.05fr) minmax(0,0.95fr)', gap: '16px', alignItems: 'start' }} className="profile-grid">
          <form onSubmit={saveProfile} style={{ ...card, padding: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, marginBottom: '4px' }}>
              <User size={17} color={gold} /> {t('account_info')}
            </div>
            <p style={{ margin: '0 0 18px', color: textMuted, fontSize: '12.5px' }}>{t('profile_desc')}</p>

            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('display_name')}</label>
            <div style={{ position: 'relative', marginBottom: '14px' }}>
              <User size={16} color={textMuted} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input value={name} onChange={(event) => setName(event.target.value)} style={inputStyle} autoComplete="name" />
            </div>

            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('email')}</label>
            <div style={{ position: 'relative', marginBottom: '14px' }}>
              <Mail size={16} color={textMuted} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input value={user?.email || ''} readOnly style={{ ...inputStyle, opacity: 0.72, cursor: 'not-allowed' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('role')}</label>
                <div style={{ padding: '12px 14px', borderRadius: '11px', border: `1px solid ${border}`, background: inputBg, fontSize: '13px', fontWeight: 700 }}>{roleLabel}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('member_since')}</label>
                <div style={{ padding: '12px 14px', borderRadius: '11px', border: `1px solid ${border}`, background: inputBg, fontSize: '13px', fontWeight: 700 }}>{joined}</div>
              </div>
            </div>

            <button type="submit" disabled={savingProfile} style={{ ...button(), opacity: savingProfile ? 0.65 : 1 }}>
              {savingProfile ? <Loader size={15} className="spin" /> : <CheckCircle size={15} />} {t('save_changes')}
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <form onSubmit={savePassword} style={{ ...card, padding: '22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, marginBottom: '16px' }}>
                <ShieldCheck size={17} color={gold} /> {t('security')}
              </div>

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('current_password')}</label>
              <div style={{ position: 'relative', marginBottom: '12px' }}>
                <KeyRound size={16} color={textMuted} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} style={inputStyle} autoComplete="current-password" />
              </div>

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('new_password')}</label>
              <div style={{ position: 'relative', marginBottom: '12px' }}>
                <KeyRound size={16} color={textMuted} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} style={inputStyle} autoComplete="new-password" />
              </div>

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('confirm_new_password')}</label>
              <div style={{ position: 'relative', marginBottom: '16px' }}>
                <KeyRound size={16} color={textMuted} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} style={inputStyle} autoComplete="new-password" />
              </div>

              <button type="submit" disabled={savingPassword} style={{ ...button(false), width: '100%', opacity: savingPassword ? 0.65 : 1 }}>
                {savingPassword ? <Loader size={15} className="spin" /> : <KeyRound size={15} />} {t('save_password')}
              </button>
            </form>

            <div style={{ ...card, padding: '18px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <Link to="/transactions" style={{ ...button(false), fontSize: '12px', padding: '10px' }}><Receipt size={14} /> {t('transactions_title')}</Link>
              <Link to="/recharge" style={{ ...button(false), fontSize: '12px', padding: '10px' }}><Wallet size={14} /> {t('use_credits')}</Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 760px) {
          .profile-grid { grid-template-columns: 1fr !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 0.9s linear infinite; }
      `}</style>
    </div>
  )
}
