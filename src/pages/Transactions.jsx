import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import {
  ArrowLeft, Film, Sun, Moon, ArrowUpRight, ArrowDownLeft,
  Filter, CreditCard, Wallet, Smartphone, Banknote
} from 'lucide-react'

const MOCK_TRANSACTIONS = [
  { id: 1, date: '2026-06-25 14:30', amount: 500, type: 'credit', status: 'success', method: 'MoMo', ref: 'TXN001' },
  { id: 2, date: '2026-06-24 10:15', amount: 100, type: 'credit', status: 'success', method: 'Bank Transfer', ref: 'TXN002' },
  { id: 3, date: '2026-06-23 16:45', amount: 50, type: 'debit', status: 'success', method: 'Usage', ref: 'TXN003' },
  { id: 4, date: '2026-06-22 09:00', amount: 2000, type: 'credit', status: 'success', method: 'Credit Card', ref: 'TXN004' },
  { id: 5, date: '2026-06-21 11:30', amount: 10, type: 'debit', status: 'success', method: 'Usage', ref: 'TXN005' },
  { id: 6, date: '2026-06-20 08:00', amount: 500, type: 'credit', status: 'pending', method: 'Bank Transfer', ref: 'TXN006' },
  { id: 7, date: '2026-06-19 14:00', amount: 300, type: 'debit', status: 'success', method: 'Usage', ref: 'TXN007' },
  { id: 8, date: '2026-06-18 10:30', amount: 1000, type: 'credit', status: 'failed', method: 'Credit Card', ref: 'TXN008' },
]

const METHOD_ICONS = {
  'MoMo': Smartphone,
  'Bank Transfer': Banknote,
  'Credit Card': CreditCard,
  'Usage': Wallet,
  'Wallet Balance': Wallet,
}

export default function Transactions() {
  const { lang, t } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { isAuthenticated, initialized } = useAuth()
  const navigate = useNavigate()

  const [filterType, setFilterType] = useState('all')

  if (!initialized) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />

  const filtered = filterType === 'all'
    ? MOCK_TRANSACTIONS
    : MOCK_TRANSACTIONS.filter(tx => tx.type === filterType)

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
      <AppNav />

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '40px 24px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6366f1', textDecoration: 'none', fontSize: '14px', marginBottom: '24px' }}>
          <ArrowLeft size={16} /> {t('back_home')}
        </Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 700, color: isDark ? '#e5e7eb' : '#111827', marginBottom: '4px' }}>
              <CreditCard size={24} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', color: '#6366f1' }} />
              {t('nav.transactions')}
            </h1>
            <p style={{ color: isDark ? '#9ca3af' : '#6b7280', fontSize: '15px' }}>{t('transactions_desc')}</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <Filter size={18} color={isDark ? '#9ca3af' : '#6b7280'} />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{
                padding: '10px 16px',
                borderRadius: '10px',
                border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
                background: isDark ? '#1a1a2e' : '#ffffff',
                color: isDark ? '#e5e7eb' : '#111827',
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              <option value="all">{t('all_transactions')}</option>
              <option value="credit">{t('credit')}</option>
              <option value="debit">{t('debit')}</option>
            </select>
          </div>
        </div>

        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: t('total_credits_used'), value: '360', color: '#ef4444' },
            { label: t('total_recharged'), value: '4,100', color: '#10b981' },
            { label: t('current_balance'), value: '3,740', color: '#6366f1' },
          ].map((item, i) => (
            <div key={i} style={{ padding: '20px', borderRadius: '14px', background: isDark ? '#1a1a2e' : '#ffffff', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
              <div style={{ fontSize: '13px', color: isDark ? '#9ca3af' : '#6b7280', marginBottom: '6px' }}>{item.label}</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: item.color }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Transactions Table */}
        <div style={{ borderRadius: '16px', overflow: 'hidden', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`, background: isDark ? '#1a1a2e' : '#ffffff' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: isDark ? '#0f0f1a' : '#f9fafb', borderBottom: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('date')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('amount')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('type')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('status')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('payment_method')}</th>
                  <th style={{ textAlign: 'right', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('reference')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => {
                  const MethodIcon = METHOD_ICONS[tx.method] || Wallet
                  return (
                    <tr key={tx.id} style={{ borderBottom: `1px solid ${isDark ? '#1e1e32' : '#f3f4f6'}` }}>
                      <td style={{ padding: '14px 16px', color: isDark ? '#e5e7eb' : '#111827', whiteSpace: 'nowrap' }}>{tx.date}</td>
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: tx.type === 'credit' ? '#10b981' : '#ef4444', whiteSpace: 'nowrap' }}>
                        {tx.type === 'credit' ? '+' : '-'}{tx.amount}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {tx.type === 'credit' ? (
                            <ArrowDownLeft size={14} color="#10b981" />
                          ) : (
                            <ArrowUpRight size={14} color="#ef4444" />
                          )}
                          <span style={{ textTransform: 'capitalize', color: isDark ? '#e5e7eb' : '#111827' }}>{t(tx.type)}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{
                          padding: '2px 10px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 500,
                          background: tx.status === 'success' ? 'rgba(16,185,129,0.1)' : tx.status === 'pending' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                          color: tx.status === 'success' ? '#10b981' : tx.status === 'pending' ? '#f59e0b' : '#ef4444',
                        }}>
                          {t(tx.status)}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: isDark ? '#e5e7eb' : '#111827' }}>
                          <MethodIcon size={14} color="#6366f1" />
                          {tx.method}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'right', color: isDark ? '#9ca3af' : '#6b7280', fontSize: '13px', fontFamily: 'monospace' }}>
                        {tx.ref}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: isDark ? '#6b7280' : '#9ca3af' }}>
              {t('no_transactions')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
