import { useState, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import AppNav from '../components/AppNav'
import { parseSRT, formatSRT } from '../utils/srt'
import { chargeCredits, usageCost } from '../utils/usage'
import { GoogleGenerativeAI } from '@google/generative-ai'
import {
  Upload, FileText, Download, Copy, Check,
  ArrowLeft, Film, Sun, Moon, LogIn,
  ScanLine, Mic, Type, Loader, Save, Edit3
} from 'lucide-react'

const LANGUAGES = [
  { code: 'vi', name: 'Tiếng Việt', en: 'Vietnamese' },
  { code: 'en', name: 'Tiếng Anh', en: 'English' },
  { code: 'ja', name: 'Tiếng Nhật', en: 'Japanese' },
  { code: 'ko', name: 'Tiếng Hàn', en: 'Korean' },
  { code: 'zh', name: 'Tiếng Trung', en: 'Chinese' },
  { code: 'th', name: 'Tiếng Thái', en: 'Thai' },
]

const METHODS = [
  { id: 'ocr', icon: ScanLine, key: 'ocr_method', desc: 'ocr_desc' },
  { id: 'stt', icon: Mic, key: 'stt_method', desc: 'stt_desc' },
  { id: 'manual', icon: Type, key: 'manual_method', desc: 'manual_desc' },
]

const AI_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash']

export default function ExtractSubs() {
  const { lang, t } = useLanguage()
  const { isDark, toggleTheme } = useTheme()
  const { token, isAuthenticated, refreshUser } = useAuth()
  const fileInputRef = useRef(null)
  const extractCost = usageCost('extract')

  const [video, setVideo] = useState(null)
  const [videoPreview, setVideoPreview] = useState(null)
  const [method, setMethod] = useState('ocr')
  const [language, setLanguage] = useState('en')
  const [extracting, setExtracting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const [copied, setCopied] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('video/')) return
    setVideo(file)
    setResults(null)
    setProgress(0)
    setVideoPreview(URL.createObjectURL(file))
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    handleFile(e.dataTransfer.files[0])
  }, [handleFile])

  const handleBrowse = () => fileInputRef.current?.click()
  const handleFileSelect = (e) => { if (e.target.files[0]) handleFile(e.target.files[0]) }

  const handleExtract = async () => {
    if (!video) return
    if (!isAuthenticated) {
      setResults([{ id: 1, time: '00:00:00,000 --> 00:00:05,000', text: t('login_required') }])
      return
    }
    try {
      await chargeCredits({ token, feature: 'extract', refreshUser })
    } catch (err) {
      setResults([{ id: 1, time: '00:00:00,000 --> 00:00:05,000', text: err?.code === 'INSUFFICIENT_CREDITS' ? t('insufficient_credits') : (err?.code === 'AUTH_REQUIRED' ? t('login_required') : err.message) }])
      return
    }
    setExtracting(true)
    setProgress(10)
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      if (!apiKey) throw new Error(t('api_key_missing'))
      const genAI = new GoogleGenerativeAI(apiKey)
      setProgress(30)

      const langName = LANGUAGES.find(l => l.code === language)?.[lang === 'vi' ? 'name' : 'en'] || language
      const methodName = lang === 'vi'
        ? ({ ocr: 'OCR (nhận dạng văn bản từ video)', stt: 'STT (nhận dạng giọng nói)', manual: 'nhập thủ công' })[method]
        : ({ ocr: 'OCR (text recognition from video)', stt: 'STT (speech-to-text)', manual: 'manual input' })[method]

      const prompt = lang === 'vi'
        ? `Trích xuất phụ đề từ video này bằng phương pháp ${methodName}. Ngôn ngữ: ${langName}. Trả về định dạng SRT với số thứ tự, thời gian và nội dung. Chỉ trả về phần SRT, không thêm giải thích.`
        : `Extract subtitles from this video using ${methodName}. Language: ${langName}. Return SRT format with index numbers, timestamps, and text content. Return only the SRT content, no explanations.`

      const videoData = await fileToBase64(video)
      setProgress(50)
      let text = null
      let lastError = null
      for (const modelName of AI_MODELS) {
        try {
          const model = genAI.getGenerativeModel({ model: modelName })
          const result = await model.generateContent([
            prompt,
            { inlineData: { mimeType: video.type, data: videoData } }
          ])
          text = result.response.text()
          break
        } catch (err) {
          lastError = err
        }
      }
      if (text == null) throw lastError || new Error(t('error'))
      setProgress(80)
      setResults(parseSRT(text))
      setProgress(100)
    } catch (err) {
      setResults([{ id: 1, time: '00:00:00,000 --> 00:00:05,000', text: `${t('error')}: ${err.message}` }])
    } finally {
      setExtracting(false)
    }
  }

  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })

  const handleCopy = async () => {
    if (!results) return
    await navigator.clipboard.writeText(formatSRT(results))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!results) return
    const blob = new Blob([formatSRT(results)], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = video ? video.name.replace(/\.\w+$/, '_subtitles.srt') : 'extracted_subtitles.srt'
    a.click()
    URL.revokeObjectURL(url)
  }

  const startEdit = (entry) => {
    setEditingId(entry.id)
    setEditText(entry.text)
  }

  const saveEdit = (id) => {
    setResults(prev => prev.map(e => e.id === id ? { ...e, text: editText } : e))
    setEditingId(null)
    setEditText('')
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: isDark ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)' : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)' }}>
      <AppNav />

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 24px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6366f1', textDecoration: 'none', fontSize: '14px', marginBottom: '24px' }}>
          <ArrowLeft size={16} /> {t('back_home')}
        </Link>

        <h1 style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px', color: isDark ? '#e5e7eb' : '#111827' }}>
          <ScanLine size={24} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle', color: '#6366f1' }} />
          {t('extract_subs')}
        </h1>
        <p style={{ color: isDark ? '#9ca3af' : '#6b7280', marginBottom: '32px', fontSize: '16px' }}>{t('extract_subs_desc')}</p>

        {/* Upload */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={handleBrowse}
          style={{
            border: `2px dashed ${isDark ? '#2d2d4a' : '#d1d5db'}`,
            borderRadius: '16px', padding: '40px', textAlign: 'center', cursor: 'pointer',
            background: isDark ? '#1a1a2e' : '#ffffff', marginBottom: '24px',
          }}
        >
          <input ref={fileInputRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={handleFileSelect} />
          {videoPreview ? (
            <div>
              <video src={videoPreview} style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '12px' }} controls />
              <p style={{ color: isDark ? '#9ca3af' : '#6b7280', marginTop: '12px', fontSize: '14px' }}>{video?.name}</p>
            </div>
          ) : (
            <div>
              <Upload size={40} color="#6366f1" style={{ marginBottom: '12px' }} />
              <p style={{ fontSize: '16px', fontWeight: 600, color: isDark ? '#e5e7eb' : '#111827' }}>{t('drop_video')}</p>
              <p style={{ fontSize: '14px', color: isDark ? '#9ca3af' : '#6b7280', marginTop: '4px' }}>{t('or_browse')}</p>
            </div>
          )}
        </div>

        {/* Method Selection */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
          {METHODS.map((m) => {
            const Icon = m.icon
            return (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                style={{
                  padding: '20px 16px',
                  borderRadius: '14px',
                  background: method === m.id ? '#6366f1' : (isDark ? '#1a1a2e' : '#ffffff'),
                  border: method === m.id ? 'none' : `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`,
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'all 0.2s',
                }}
              >
                <Icon size={28} color={method === m.id ? '#ffffff' : '#6366f1'} style={{ marginBottom: '8px' }} />
                <div style={{ fontSize: '14px', fontWeight: 600, color: method === m.id ? '#ffffff' : (isDark ? '#e5e7eb' : '#111827') }}>
                  {t(m.key)}
                </div>
                <div style={{ fontSize: '12px', color: method === m.id ? 'rgba(255,255,255,0.7)' : (isDark ? '#6b7280' : '#9ca3af'), marginTop: '4px' }}>
                  {t(m.desc)}
                </div>
              </button>
            )
          })}
        </div>

        {/* Language & Extract */}
        <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '24px' }}>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '6px', color: isDark ? '#d1d5db' : '#374151' }}>{t('video_language')}</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}
              style={{ width: '100%', padding: '12px 16px', borderRadius: '10px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: isDark ? '#1a1a2e' : '#fff', color: isDark ? '#e5e7eb' : '#111827', fontSize: '15px' }}>
              {LANGUAGES.map(l => (<option key={l.code} value={l.code}>{lang === 'vi' ? l.name : l.en}</option>))}
            </select>
          </div>
          <button
            onClick={handleExtract}
            disabled={extracting || !video}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 32px',
              background: (extracting || !video) ? (isDark ? '#2d2d4a' : '#d1d5db') : '#6366f1',
              color: (extracting || !video) ? (isDark ? '#6b7280' : '#9ca3af') : '#fff',
              border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: 600,
              cursor: (extracting || !video) ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {extracting ? <><Loader size={18} className="spin" /> {t('extracting')}...</> : <><ScanLine size={18} /> {t('extract_now')} · {extractCost} credit</>}
          </button>
        </div>

        {/* Progress */}
        {extracting && (
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: isDark ? '#9ca3af' : '#6b7280', marginBottom: '6px' }}>
              <span>{t('extracting')}...</span>
              <span>{progress}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', borderRadius: '4px', background: isDark ? '#2d2d4a' : '#e5e7eb', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: '#6366f1', borderRadius: '4px', transition: 'width 0.3s' }} />
            </div>
          </div>
        )}

        {/* Results */}
        {results && (
          <div style={{ background: isDark ? '#1a1a2e' : '#ffffff', borderRadius: '16px', border: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}`, overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: `1px solid ${isDark ? '#2d2d4a' : '#e5e7eb'}` }}>
              <span style={{ fontWeight: 600, color: isDark ? '#e5e7eb' : '#111827' }}>{t('extracted_subs')} ({results.length} {t('lines')})</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, borderRadius: '8px', background: 'transparent', color: isDark ? '#e5e7eb' : '#374151', cursor: 'pointer', fontSize: '13px' }}>
                  {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />} {copied ? t('copied') : t('copy')}
                </button>
                <button onClick={handleDownload} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                  <Download size={14} /> {t('download_srt')}
                </button>
              </div>
            </div>
            <div style={{ maxHeight: '500px', overflow: 'auto' }}>
              {results.map((entry, i) => (
                <div key={entry.id} style={{ padding: '12px 20px', borderBottom: i < results.length - 1 ? `1px solid ${isDark ? '#1e1e32' : '#f3f4f6'}` : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{ color: '#6366f1', fontWeight: 600, fontSize: '12px', minWidth: '30px' }}>{entry.id}</span>
                    <div style={{ flex: 1 }}>
                      {entry.time && (
                        <span style={{ color: isDark ? '#6b7280' : '#9ca3af', fontSize: '12px', display: 'block', marginBottom: '4px' }}>{entry.time}</span>
                      )}
                      {editingId === entry.id ? (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                          <textarea value={editText} onChange={(e) => setEditText(e.target.value)}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: isDark ? '#0f0f1a' : '#f9fafb', color: isDark ? '#e5e7eb' : '#111827', fontSize: '14px', fontFamily: "'Inter', sans-serif", resize: 'vertical', minHeight: '40px' }} />
                          <button onClick={() => saveEdit(entry.id)} style={{ padding: '8px', background: '#6366f1', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer' }}>
                            <Save size={16} />
                          </button>
                        </div>
                      ) : (
                        <p style={{ color: isDark ? '#e5e7eb' : '#111827', fontSize: '14px', lineHeight: 1.5, cursor: 'pointer' }} onClick={() => startEdit(entry)}>
                          {entry.text}
                        </p>
                      )}
                    </div>
                    {editingId !== entry.id && (
                      <button onClick={() => startEdit(entry)} style={{ background: 'none', border: 'none', color: isDark ? '#6b7280' : '#9ca3af', cursor: 'pointer', padding: '4px' }}>
                        <Edit3 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
