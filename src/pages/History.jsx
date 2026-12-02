import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import {
  Clock, Film, Download, Eye, Filter,
  ArrowLeft, Sun, Moon, LogIn,
  CheckCircle, XCircle, Loader, ChevronDown
} from 'lucide-react'

const MOCK_HISTORY = [
  { id: 1, date: '2026-06-25 14:30', type: 'translate', status: 'completed', name: 'video_intro.mp4', duration: '2:30', credits: 5 },
  { id: 2, date: '2026-06-24 10:15', type: 'dubbing', status: 'completed', name: 'product_review.mov', duration: '4:15', credits: 20 },
  { id: 3, date: '2026-06-23 16:45', type: 'extract', status: 'completed', name: 'tutorial.mp4', duration: '8:00', credits: 3 },
  { id: 4, date: '2026-06-22 09:00', type: 'translate', status: 'processing', name: 'interview.mp4', duration: '15:20', credits: 10 },
  { id: 5, date: '2026-06-21 11:30', type: 'dubbing', status: 'failed', name: 'commercial.mp4', duration: '0:45', credits: 0 },
  { id: 6, date: '2026-06-20 08:00', type: 'translate', status: 'completed', name: 'subtitles.srt', duration: '0:10', credits: 1 },
]

const STATUS_ICONS = {
  completed: CheckCircle,
  processing: Loader,
  failed: XCircle,
}

const STATUS_COLORS = {
  completed: '#10b981',
  processing: '#f59e0b',
  failed: '#ef4444',
}

export default function History() {
  const { lang, t } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { isAuthenticated, initialized } = useAuth()
  const navigate = useNavigate()

  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  if (!initialized) return null
  if (!isAuthenticated) return <Navigate to="/login" replace />

  const filtered = MOCK_HISTORY.filter(item => {
    if (filterType !== 'all' && item.type !== filterType) return false
    if (filterStatus !== 'all' && item.status !== filterStatus) return false
    return true
  })

  const selectStyle = {
    padding: '10px 16px',
    borderRadius: '10px',
    border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
    background: isDark ? '#1a1a2e' : '#ffffff',
    color: isDark ? '#e5e7eb' : '#111827',
    fontSize: '14px',
    cursor: 'pointer',
  }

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
              <Clock size={24} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', color: '#6366f1' }} />
              {t('nav.history')}
            </h1>
            <p style={{ color: isDark ? '#9ca3af' : '#6b7280', fontSize: '15px' }}>{t('history_desc')}</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Filter size={18} color={isDark ? '#9ca3af' : '#6b7280'} />
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={selectStyle}>
              <option value="all">{t('all_types')}</option>
              <option value="translate">{t('nav.translate')}</option>
              <option value="dubbing">{t('dubbing')}</option>
              <option value="extract">{t('extract_subs')}</option>
            </select>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={selectStyle}>
              <option value="all">{t('all_status')}</option>
              <option value="completed">{t('completed')}</option>
              <option value="processing">{t('processing')}</option>
              <option value="failed">{t('failed')}</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div style={{ borderRadius: '16px', overflow: 'hidden', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`, background: isDark ? '#1a1a2e' : '#ffffff' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ background: isDark ? '#0f0f1a' : '#f9fafb', borderBottom: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500, whiteSpace: 'nowrap' }}>{t('date')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('type')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('status')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('video_name')}</th>
                  <th style={{ textAlign: 'left', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500, whiteSpace: 'nowrap' }}>{t('duration')}</th>
                  <th style={{ textAlign: 'right', padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280', fontWeight: 500 }}>{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const StatusIcon = STATUS_ICONS[item.status]
                  const statusColor = STATUS_COLORS[item.status]
                  return (
                    <tr key={item.id} style={{ borderBottom: `1px solid ${isDark ? '#1e1e32' : '#f3f4f6'}` }}>
                      <td style={{ padding: '14px 16px', color: isDark ? '#e5e7eb' : '#111827', whiteSpace: 'nowrap' }}>{item.date}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ textTransform: 'capitalize', padding: '4px 12px', borderRadius: '8px', background: 'rgba(99,102,241,0.1)', color: '#6366f1', fontSize: '13px', fontWeight: 500 }}>
                          {t(item.type)}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <StatusIcon size={14} color={statusColor} className={item.status === 'processing' ? 'spin' : ''} />
                          <span style={{ color: statusColor, fontWeight: 500, fontSize: '13px', textTransform: 'capitalize' }}>{t(item.status)}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', color: isDark ? '#e5e7eb' : '#111827', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.name}
                      </td>
                      <td style={{ padding: '14px 16px', color: isDark ? '#9ca3af' : '#6b7280' }}>{item.duration}</td>
                      <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                          <button style={{ padding: '6px 12px', borderRadius: '8px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: 'transparent', color: isDark ? '#e5e7eb' : '#374151', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Eye size={14} /> {t('view')}
                          </button>
                          {item.status === 'completed' && (
                            <button style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', background: '#6366f1', color: '#fff', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Download size={14} /> {t('download')}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', color: isDark ? '#6b7280' : '#9ca3af' }}>
              {t('no_history')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
