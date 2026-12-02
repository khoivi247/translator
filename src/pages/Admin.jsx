import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import {
  Shield, Users, Package, Settings, ArrowLeft,
  Film, Sun, Moon, BarChart3, AlertTriangle
} from 'lucide-react'

const TABS = [
  { id: 'users', label: 'user_management', icon: Users },
  { id: 'packages', label: 'package_management', icon: Package },
  { id: 'settings', label: 'system_settings', icon: Settings },
]

const MOCK_USERS = [
  { id: 1, name: 'Nguyen Van A', email: 'nguyenvana@email.com', credits: 1500, role: 'user', status: 'active', joined: '2026-01-15' },
  { id: 2, name: 'Tran Thi B', email: 'tranthib@email.com', credits: 3200, role: 'user', status: 'active', joined: '2026-02-20' },
  { id: 3, name: 'Le Van C', email: 'levanc@email.com', credits: 500, role: 'user', status: 'suspended', joined: '2026-03-10' },
  { id: 4, name: 'Admin User', email: 'admin@khoividev.com', credits: 99999, role: 'admin', status: 'active', joined: '2025-12-01' },
]

const MOCK_PACKAGES = [
  { id: 1, name: 'Starter', credits: 250, price: 19000, active: true },
  { id: 2, name: 'Basic', credits: 1000, price: 59000, active: true },
  { id: 3, name: 'Pro', credits: 4000, price: 119000, active: true },
  { id: 4, name: 'Enterprise', credits: 10000, price: 199000, active: true },
]

export default function Admin() {
  const { lang, t } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { user, isAuthenticated, initialized } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('users')

  if (!initialized) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />

  if (user?.role !== 'admin') {
    return (
      <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: '500px' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Shield size={40} color="#f59e0b" />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, color: isDark ? '#e5e7eb' : '#111827', marginBottom: '12px' }}>
            {t('admin_panel')}
          </h1>
          <div style={{ padding: '16px 20px', borderRadius: '12px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: '24px' }}>
            <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#f59e0b', fontSize: '15px', fontWeight: 500 }}>
              <AlertTriangle size={18} />
              {t('admin_contact_support')}
            </p>
          </div>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 28px', background: '#6366f1', color: '#fff', borderRadius: '12px', textDecoration: 'none', fontWeight: 600 }}>
            <ArrowLeft size={16} /> {t('back_home')}
          </Link>
        </div>
      </div>
    )
  }

  const TabIcon = TABS.find(t => t.id === activeTab)?.icon || Settings

  const selectStyle = {
    padding: '8px 12px',
    borderRadius: '8px',
    border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
    background: isDark ? '#0f0f1a' : '#f9fafb',
    color: isDark ? '#e5e7eb' : '#111827',
    fontSize: '13px',
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
      <AppNav />

      <div style={{ display: 'flex', maxWidth: '1200px', margin: '0 auto', padding: '32px 24px', gap: '24px' }}>
        {/* Sidebar */}
        <div style={{ width: '220px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', color: isDark ? '#e5e7eb' : '#111827' }}>
            <BarChart3 size={20} />
            <span style={{ fontSize: '18px', fontWeight: 700 }}>{t('admin_dashboard')}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {TABS.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: 'none',
                    background: activeTab === tab.id ? '#6366f1' : 'transparent',
                    color: activeTab === tab.id ? '#ffffff' : (isDark ? '#9ca3af' : '#6b7280'),
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: activeTab === tab.id ? 600 : 400,
                    textAlign: 'left',
                    width: '100%',
                    transition: 'all 0.2s',
                  }}
                >
                  <Icon size={18} />
                  {t(tab.label)}
                </button>
              )
            })}
          </div>
        </div>

        {/* Main content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <TabIcon size={22} color="#6366f1" />
            <h2 style={{ fontSize: '22px', fontWeight: 700, color: isDark ? '#e5e7eb' : '#111827' }}>
              {t(TABS.find(t => t.id === activeTab)?.label || '')}
            </h2>
          </div>

          {activeTab === 'users' && (
            <div style={{ borderRadius: '14px', overflow: 'hidden', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`, background: isDark ? '#1a1a2e' : '#ffffff' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ background: isDark ? '#0f0f1a' : '#f9fafb', borderBottom: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>ID</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('name')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>Email</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('credits')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('role')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('status')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('joined')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_USERS.map((u) => (
                      <tr key={u.id} style={{ borderBottom: `1px solid ${isDark ? '#1e1e32' : '#f3f4f6'}` }}>
                        <td style={{ padding: '12px 16px', color: isDark ? '#e5e7eb' : '#111827' }}>{u.id}</td>
                        <td style={{ padding: '12px 16px', color: isDark ? '#e5e7eb' : '#111827' }}>{u.name}</td>
                        <td style={{ padding: '12px 16px', color: isDark ? '#9ca3af' : '#6b7280' }}>{u.email}</td>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: isDark ? '#e5e7eb' : '#111827' }}>{u.credits.toLocaleString()}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '2px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, background: u.role === 'admin' ? 'rgba(99,102,241,0.1)' : 'rgba(16,185,129,0.1)', color: u.role === 'admin' ? '#6366f1' : '#10b981' }}>{u.role}</span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '2px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, background: u.status === 'active' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: u.status === 'active' ? '#10b981' : '#ef4444' }}>{u.status}</span>
                        </td>
                        <td style={{ padding: '12px 16px', color: isDark ? '#9ca3af' : '#6b7280' }}>{u.joined}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'packages' && (
            <div style={{ borderRadius: '14px', overflow: 'hidden', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`, background: isDark ? '#1a1a2e' : '#ffffff' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ background: isDark ? '#0f0f1a' : '#f9fafb', borderBottom: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>ID</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('name')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('credits')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('price')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'left', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('status')}</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_PACKAGES.map((p) => (
                      <tr key={p.id} style={{ borderBottom: `1px solid ${isDark ? '#1e1e32' : '#f3f4f6'}` }}>
                        <td style={{ padding: '12px 16px', color: isDark ? '#e5e7eb' : '#111827' }}>{p.id}</td>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: isDark ? '#e5e7eb' : '#111827' }}>{p.name}</td>
                        <td style={{ padding: '12px 16px', color: isDark ? '#e5e7eb' : '#111827' }}>{p.credits.toLocaleString()}</td>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: '#6366f1' }}>{p.price.toLocaleString()}₫</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '2px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, background: p.active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', color: p.active ? '#10b981' : '#ef4444' }}>
                            {p.active ? t('active') : t('inactive')}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button style={{ padding: '6px 14px', borderRadius: '8px', background: '#6366f1', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500 }}>
                            {t('edit')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div style={{ padding: '24px', borderRadius: '14px', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`, background: isDark ? '#1a1a2e' : '#ffffff' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: isDark ? '#d1d5db' : '#374151', marginBottom: '6px' }}>{t('default_credits')}</label>
                  <input type="number" defaultValue={10} style={{ width: '100%', maxWidth: '300px', padding: '10px 14px', borderRadius: '10px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: isDark ? '#0f0f1a' : '#f9fafb', color: isDark ? '#e5e7eb' : '#111827', fontSize: '14px', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: isDark ? '#d1d5db' : '#374151', marginBottom: '6px' }}>{t('gemini_api_key')}</label>
                  <input type="password" defaultValue={import.meta.env.VITE_GEMINI_API_KEY || ''} style={{ width: '100%', maxWidth: '500px', padding: '10px 14px', borderRadius: '10px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: isDark ? '#0f0f1a' : '#f9fafb', color: isDark ? '#e5e7eb' : '#111827', fontSize: '14px', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: isDark ? '#d1d5db' : '#374151', marginBottom: '6px' }}>{t('maintenance_mode')}</label>
                  <select style={{ padding: '10px 14px', borderRadius: '10px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: isDark ? '#0f0f1a' : '#f9fafb', color: isDark ? '#e5e7eb' : '#111827', fontSize: '14px', maxWidth: '200px' }}>
                    <option value="off">{t('off')}</option>
                    <option value="on">{t('on')}</option>
                  </select>
                </div>
                <button style={{ padding: '12px 28px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', alignSelf: 'flex-start' }}>
                  {t('save_settings')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
