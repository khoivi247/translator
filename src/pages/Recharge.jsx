import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import {
  ArrowLeft, Banknote, Check, CheckCircle, Clock3, Copy, CreditCard,
  Download, Loader, QrCode, RefreshCw, ShieldCheck, Sparkles, Wallet, Zap,
} from 'lucide-react'
import {
  BANK_INFO, amountFromCredits, buildVietQrUrl, createTopupOrder, formatVnd,
  generateTopupCode, latestPendingTopupOrder, readTopupOrders, updateTopupOrder,
} from '../utils/payment'

const PACKAGES = [
  { id: 'starter', credits: 250, price: 19000, priceUSD: 1 },
  { id: 'basic', credits: 1000, price: 59000, priceUSD: 2, popular: true },
  { id: 'pro', credits: 4000, price: 119000, priceUSD: 5 },
  { id: 'enterprise', credits: 10000, price: 199000, priceUSD: 8 },
]

function copyToClipboard(value) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(String(value))
  const input = document.createElement('textarea')
  input.value = String(value)
  document.body.appendChild(input)
  input.select()
  document.execCommand('copy')
  input.remove()
  return Promise.resolve()
}

export default function Recharge() {
  const { t } = useLanguage()
  const { isDark } = useTheme()
  const { user, token, isAuthenticated, initialized, refreshUser } = useAuth()

  const [step, setStep] = useState(() => (latestPendingTopupOrder() ? 'pending' : 'select'))
  const [order, setOrder] = useState(() => latestPendingTopupOrder())
  const [customCredits, setCustomCredits] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState('')
  const [orders, setOrders] = useState(() => readTopupOrders())

  const gold = '#f5c451'
  const goldDeep = '#d99a1f'
  const pageBg = isDark
    ? 'radial-gradient(circle at 18% 0%, rgba(245,196,81,0.12), transparent 34%), radial-gradient(circle at 90% 20%, rgba(34,211,238,0.06), transparent 28%), #07080b'
    : 'radial-gradient(circle at 18% 0%, rgba(245,196,81,0.24), transparent 34%), radial-gradient(circle at 90% 20%, rgba(14,116,144,0.07), transparent 28%), #f7f3e8'
  const cardBg = isDark ? 'rgba(14,16,22,0.92)' : 'rgba(255,255,255,0.92)'
  const border = isDark ? 'rgba(245,196,81,0.18)' : 'rgba(120,80,15,0.18)'
  const textPrimary = isDark ? '#f4f1e8' : '#17130a'
  const textMuted = isDark ? '#9b9a91' : '#6d6659'
  const inputBg = isDark ? '#0a0b10' : '#fffdf7'

  const qrImage = useMemo(() => {
    if (!order) return ''
    return buildVietQrUrl({ amount: order.amount, description: order.code, download: false })
  }, [order])

  const qrDownload = useMemo(() => {
    if (!order) return ''
    return buildVietQrUrl({ amount: order.amount, description: order.code, download: true })
  }, [order])

  const card = {
    background: cardBg,
    border: `1px solid ${border}`,
    borderRadius: '20px',
    boxShadow: isDark ? '0 24px 70px rgba(0,0,0,0.32)' : '0 20px 60px rgba(86,58,13,0.08)',
  }

  const button = (primary = true) => ({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '13px 20px',
    borderRadius: '12px',
    border: primary ? 'none' : `1px solid ${border}`,
    background: primary ? `linear-gradient(135deg, ${gold}, ${goldDeep})` : 'transparent',
    color: primary ? '#17130a' : textPrimary,
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
    textDecoration: 'none',
  })

  const handleCopy = async (label, value) => {
    try {
      await copyToClipboard(value)
      setCopied(label)
      setTimeout(() => setCopied(''), 1800)
    } catch {
      setError(t('error'))
    }
  }

  const beginOrder = (credits, amount, label) => {
    const code = generateTopupCode()
    const next = {
      code,
      credits,
      amount,
      label,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    createTopupOrder(next)
    setOrders(readTopupOrders())
    setOrder(next)
    setStep('payment')
    setError('')
    setNotice('')
  }

  const handleSelectPackage = (pkg) => {
    beginOrder(pkg.credits, pkg.price, t(pkg.id))
  }

  const handleCustomTopup = () => {
    const credits = Math.floor(Number(customCredits))
    if (!Number.isFinite(credits) || credits < 1) {
      setError(t('fill_fields'))
      return
    }
    beginOrder(credits, amountFromCredits(credits), t('custom_topup'))
  }

  const checkPayment = useCallback(async (code = order?.code) => {
    if (!code) return
    setChecking(true)
    try {
      if (token && !token.startsWith('local_')) {
        const res = await fetch('/api/transactions?limit=100', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const list = await res.json()
          const match = Array.isArray(list) ? list.find((item) => item.reference === code) : null
          if (match) {
            const nextStatus = match.status === 'success' ? 'success' : match.status
            const updated = updateTopupOrder(code, { status: nextStatus, txId: match.id })
            setOrders(readTopupOrders())
            if (updated) setOrder(updated)
            if (match.status === 'success') {
              await refreshUser()
              setNotice(t('payment_verified'))
              setStep('success')
            } else {
              setNotice(t('waiting_admin'))
            }
            return
          }
        }
      }
      setNotice(t('payment_not_confirmed'))
    } catch {
      setNotice(t('payment_not_confirmed'))
    } finally {
      setChecking(false)
    }
  }, [order?.code, refreshUser, t, token])

  useEffect(() => {
    if (step !== 'pending' || !order?.code) return undefined
    checkPayment(order.code)
    const timer = setInterval(() => checkPayment(order.code), 8000)
    return () => clearInterval(timer)
  }, [step, order?.code, checkPayment])

  const handleConfirmTransfer = async () => {
    if (!order) return
    setSubmitting(true)
    setError('')
    setNotice('')

    try {
      if (token && !token.startsWith('local_')) {
        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: order.amount,
            type: 'credit',
            method: 'Bank Transfer',
            reference: order.code,
          }),
        })
        const data = await res.json().catch(() => null)
        if (!res.ok && res.status !== 409) {
          throw new Error(data?.message || t('error'))
        }
        if (data?.id) {
          updateTopupOrder(order.code, { txId: data.id, status: data.status || 'pending' })
          setOrders(readTopupOrders())
        }
      }
      setStep('pending')
      setNotice(t('waiting_admin'))
    } catch (err) {
      setError(err?.message || t('error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleNewOrder = () => {
    setStep('select')
    setOrder(null)
    setCustomCredits('')
    setError('')
    setNotice('')
  }

  const transferInfo = order
    ? [
        `${t('bank_name')}: ${BANK_INFO.bankName}`,
        `${t('account_number')}: ${BANK_INFO.account}`,
        `${t('account_holder')}: ${BANK_INFO.owner}`,
        `${t('amount')}: ${formatVnd(order.amount)}`,
        `${t('transfer_content')}: ${order.code}`,
      ].join('\n')
    : ''

  if (!initialized) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: pageBg, color: textPrimary }}>
      <AppNav />

      <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '36px 20px 80px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: textMuted, textDecoration: 'none', fontSize: '13px', marginBottom: '22px', fontWeight: 600 }}>
          <ArrowLeft size={15} /> {t('back_home')}
        </Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '20px', flexWrap: 'wrap', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '5px 11px', borderRadius: '999px', border: `1px solid ${border}`, color: gold, fontSize: '11px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '12px' }}>
              <Sparkles size={13} /> Credit Station
            </div>
            <h1 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, letterSpacing: '-0.04em' }}>
              {t('recharge')}
            </h1>
            <p style={{ margin: '8px 0 0', color: textMuted, fontSize: '15px' }}>{t('recharge_desc')}</p>
          </div>

          <div style={{ ...card, display: 'flex', alignItems: 'center', gap: '12px', padding: '13px 16px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'rgba(245,196,81,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Wallet size={18} color={gold} />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: textMuted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{t('current_balance')}</div>
              <div style={{ fontSize: '21px', fontWeight: 800, color: gold }}>{user?.credits ?? 0} <span style={{ fontSize: '12px', color: textMuted }}>{t('credits')}</span></div>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', fontSize: '13px', marginBottom: '16px' }}>
            {error}
          </div>
        )}
        {notice && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 14px', borderRadius: '12px', background: 'rgba(245,196,81,0.09)', border: `1px solid ${border}`, color: gold, fontSize: '13px', marginBottom: '16px' }}>
            {notice}
          </div>
        )}

        {step === 'select' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '24px' }}>
              {PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => handleSelectPackage(pkg)}
                  style={{
                    ...card,
                    padding: '22px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    borderColor: pkg.popular ? 'rgba(245,196,81,0.55)' : border,
                    background: pkg.popular
                      ? (isDark ? 'linear-gradient(145deg, rgba(245,196,81,0.14), rgba(14,16,22,0.96))' : 'linear-gradient(145deg, rgba(245,196,81,0.22), rgba(255,255,255,0.96))')
                      : cardBg,
                  }}
                >
                  {pkg.popular && (
                    <span style={{ position: 'absolute', top: '12px', right: '12px', padding: '3px 9px', borderRadius: '999px', background: gold, color: '#17130a', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {t('popular')}
                    </span>
                  )}
                  <div style={{ width: '38px', height: '38px', borderRadius: '11px', background: 'rgba(245,196,81,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '18px' }}>
                    <Zap size={18} color={gold} />
                  </div>
                  <div style={{ fontSize: '13px', color: textMuted, fontWeight: 600 }}>{t(pkg.id)}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '7px', margin: '4px 0 12px' }}>
                    <span style={{ fontSize: '27px', fontWeight: 900, letterSpacing: '-0.04em' }}>{pkg.credits}</span>
                    <span style={{ fontSize: '12px', color: textMuted }}>{t('credits')}</span>
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: gold }}>{formatVnd(pkg.price)}</div>
                  <div style={{ fontSize: '11px', color: textMuted, marginTop: '3px' }}>~${pkg.priceUSD}</div>
                </button>
              ))}
            </div>

            <div style={{ ...card, padding: '22px', display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '16px', alignItems: 'end' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, marginBottom: '5px' }}>
                  <CreditCard size={17} color={gold} /> {t('custom_topup')}
                </div>
                <p style={{ margin: '0 0 12px', color: textMuted, fontSize: '13px' }}>{t('custom_topup_hint')}</p>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: textMuted, marginBottom: '6px' }}>{t('credits_to_topup')}</label>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    min="1"
                    value={customCredits}
                    onChange={(event) => setCustomCredits(event.target.value)}
                    placeholder="75"
                    style={{ flex: '1 1 160px', padding: '12px 14px', borderRadius: '10px', border: `1px solid ${border}`, background: inputBg, color: textPrimary, outline: 'none', fontSize: '15px' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', padding: '0 14px', borderRadius: '10px', border: `1px dashed ${border}`, color: gold, fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {formatVnd(amountFromCredits(customCredits))}
                  </div>
                </div>
              </div>
              <button type="button" onClick={handleCustomTopup} style={button()}>
                <QrCode size={16} /> {t('pay_now')}
              </button>
            </div>

            <div style={{ ...card, marginTop: '20px', padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '14px' }}>
                  <Clock3 size={16} color={gold} /> {t('recent_topups')}
                </div>
                <Link to="/transactions" style={{ color: textMuted, fontSize: '12px', textDecoration: 'none' }}>{t('transaction_history')} →</Link>
              </div>
              {orders.length === 0 ? (
                <p style={{ margin: 0, color: textMuted, fontSize: '13px' }}>{t('no_topups')}</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {orders.slice(0, 4).map((item) => (
                    <div key={item.code} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '10px 0', borderTop: `1px solid ${border}` }}>
                      <div>
                        <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: '12px', color: textPrimary, fontWeight: 700 }}>{item.code}</div>
                        <div style={{ fontSize: '11px', color: textMuted }}>{formatVnd(item.amount)} · {item.credits} {t('credits')}</div>
                      </div>
                      <span style={{ padding: '3px 9px', borderRadius: '999px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', background: item.status === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(245,196,81,0.12)', color: item.status === 'success' ? '#10b981' : gold }}>
                        {t(item.status || 'pending')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {(step === 'payment' || step === 'pending') && order && (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,0.9fr) minmax(0,1.1fr)', gap: '18px', alignItems: 'start' }} className="recharge-grid">
            <div style={{ ...card, padding: '22px', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', color: gold, fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '8px' }}>
                <QrCode size={14} /> {t('scan_to_pay')}
              </div>
              <div style={{ padding: '12px', borderRadius: '16px', background: '#fff', display: 'inline-block', margin: '8px 0 12px', border: `1px solid ${border}` }}>
                <img src={qrImage} alt={t('scan_to_pay')} style={{ display: 'block', width: 'min(280px, 70vw)', height: 'auto', borderRadius: '10px' }} />
              </div>
              <p style={{ margin: '0 0 12px', color: textMuted, fontSize: '12.5px', lineHeight: 1.55 }}>{t('payment_scan_hint')}</p>
              <a href={qrDownload} target="_blank" rel="noreferrer" style={{ ...button(false), padding: '9px 14px', fontSize: '12px' }}>
                <Download size={14} /> {t('qr_download')}
              </a>
            </div>

            <div style={{ ...card, padding: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: textMuted, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 800 }}>{t('order_code')}</div>
                  <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: '19px', fontWeight: 800, color: gold, letterSpacing: '0.03em' }}>{order.code}</div>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '5px 10px', borderRadius: '999px', background: step === 'pending' ? 'rgba(245,196,81,0.12)' : 'rgba(34,211,238,0.1)', color: step === 'pending' ? gold : '#22d3ee', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase' }}>
                  <Clock3 size={11} /> {step === 'pending' ? t('pending') : t('pay_now')}
                </span>
              </div>

              <div style={{ padding: '16px', borderRadius: '13px', background: isDark ? '#0a0b10' : '#fffdf7', border: `1px solid ${border}`, marginBottom: '14px' }}>
                {[
                  [t('bank_name'), BANK_INFO.bankName],
                  [t('account_number'), BANK_INFO.account],
                  [t('account_holder'), BANK_INFO.owner],
                  [t('amount'), formatVnd(order.amount)],
                  [t('credits'), `${order.credits} ${t('credits')}`],
                  [t('transfer_content'), order.code],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '7px 0', borderBottom: label === t('transfer_content') ? 'none' : `1px solid ${border}` }}>
                    <span style={{ color: textMuted, fontSize: '12px' }}>{label}</span>
                    <span style={{ color: label === t('transfer_content') ? gold : textPrimary, fontSize: '13px', fontWeight: 700, textAlign: 'right', wordBreak: 'break-all' }}>{value}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => handleCopy('all', transferInfo)} style={{ ...button(false), padding: '10px 13px', fontSize: '12px' }}>
                  {copied === 'all' ? <Check size={14} /> : <Copy size={14} />} {copied === 'all' ? t('copy_transfer_done') : t('copy_transfer_info')}
                </button>
              </div>

              {step === 'payment' ? (
                <button type="button" onClick={handleConfirmTransfer} disabled={submitting} style={{ ...button(), width: '100%', marginTop: '16px', opacity: submitting ? 0.65 : 1 }}>
                  {submitting ? <Loader size={16} className="spin" /> : <Banknote size={16} />} {t('transfer_done')}
                </button>
              ) : (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '7px', color: gold, fontSize: '13px', fontWeight: 700 }}>
                    <Clock3 size={15} /> {t('payment_pending_title')}
                  </div>
                  <p style={{ margin: '5px 0 12px', color: textMuted, fontSize: '12.5px', lineHeight: 1.5 }}>
                    {t('payment_pending_desc')}
                  </p>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button type="button" onClick={() => checkPayment(order.code)} disabled={checking} style={{ ...button(), flex: '1 1 150px' }}>
                      {checking ? <Loader size={15} className="spin" /> : <RefreshCw size={15} />} {t('check_payment')}
                    </button>
                    <button type="button" onClick={handleNewOrder} style={{ ...button(false), flex: '1 1 130px' }}>
                      {t('create_new_order')}
                    </button>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '7px', alignItems: 'flex-start', marginTop: '14px', color: textMuted, fontSize: '11.5px', lineHeight: 1.5 }}>
                <ShieldCheck size={14} color={gold} style={{ flexShrink: 0, marginTop: '1px' }} />
                {t('recharge_note')}
              </div>
            </div>
          </div>
        )}

        {step === 'success' && order && (
          <div style={{ ...card, padding: '48px 24px', textAlign: 'center', maxWidth: '620px', margin: '0 auto' }}>
            <div style={{ width: '76px', height: '76px', borderRadius: '50%', background: 'rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <CheckCircle size={40} color="#10b981" />
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: '26px', fontWeight: 900, letterSpacing: '-0.03em' }}>{t('payment_success')}</h2>
            <p style={{ margin: '0 0 8px', color: textMuted }}>{t('payment_verified')}</p>
            <p style={{ margin: '0 0 24px', color: textMuted, fontSize: '13px' }}>
              {order.code} · +{order.credits} {t('credits')}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/profile" style={button()}>{t('profile')}</Link>
              <button type="button" onClick={handleNewOrder} style={button(false)}>{t('buy_more')}</button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 820px) {
          .recharge-grid { grid-template-columns: 1fr !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 0.9s linear infinite; }
      `}</style>
    </div>
  )
}
