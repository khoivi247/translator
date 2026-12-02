import { useState, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { GoogleGenerativeAI } from '@google/generative-ai'
import AppNav from '../components/AppNav'
import { parseSRT, formatSRT, chunkEntries, isValidFile } from '../utils/srt'
import { chargeCredits, usageCost } from '../utils/usage'
import {
  Upload, Languages, Download, Copy, Check,
  ArrowRight, Loader, FileText, Globe, ChevronLeft,
  Edit3, Save, AlertCircle, Sparkles,
} from 'lucide-react'

const LANGUAGES = [
  { code: 'vi', name: 'Tiếng Việt', en: 'Vietnamese' },
  { code: 'en', name: 'Tiếng Anh', en: 'English' },
  { code: 'ja', name: 'Tiếng Nhật', en: 'Japanese' },
  { code: 'ko', name: 'Tiếng Hàn', en: 'Korean' },
  { code: 'zh', name: 'Tiếng Trung', en: 'Chinese' },
  { code: 'th', name: 'Tiếng Thái', en: 'Thai' },
  { code: 'es', name: 'Tiếng Tây Ban Nha', en: 'Spanish' },
  { code: 'fr', name: 'Tiếng Pháp', en: 'French' },
  { code: 'de', name: 'Tiếng Đức', en: 'German' },
  { code: 'pt', name: 'Tiếng Bồ Đào Nha', en: 'Portuguese' },
]

const MAX_FILE_BYTES = 5 * 1024 * 1024
const CHUNK_CHARS = 5000
const AI_MODELS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.8-flash']

export default function Translate() {
  const { lang, t } = useLanguage()
  const { isDark } = useTheme()
  const { token, isAuthenticated, refreshUser } = useAuth()
  const fileInputRef = useRef(null)
  const translateCost = usageCost('translate')

  const [file, setFile] = useState(null)
  const [sourceText, setSourceText] = useState('')
  const [sourceLang, setSourceLang] = useState('en')
  const [targetLang, setTargetLang] = useState('vi')
  const [translating, setTranslating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')

  const sourceEntries = useMemo(() => parseSRT(sourceText), [sourceText])
  const background = isDark
    ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)'
    : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)'
  const textPrimary = isDark ? '#e5e7eb' : '#0f172a'
  const textMuted = isDark ? '#9ca3af' : '#64748b'
  const cardBg = isDark ? 'rgba(26,26,46,0.85)' : 'rgba(255,255,255,0.9)'
  const borderColor = isDark ? 'rgba(45,45,74,0.8)' : '#e2e8f0'

  const resetResults = () => {
    setResults(null)
    setProgress(0)
    setError('')
  }

  const loadText = (text) => {
    setSourceText(text)
    resetResults()
  }

  const handleFile = (f) => {
    if (!f) return
    if (!isValidFile(f.name)) {
      setError(t('invalid_file'))
      return
    }
    if (f.size > MAX_FILE_BYTES) {
      setError(`${t('error')}: ${(MAX_FILE_BYTES / 1024 / 1024).toFixed(0)}MB`)
      return
    }
    setFile(f)
    resetResults()
    const reader = new FileReader()
    reader.onload = (e) => loadText(String(e.target?.result || ''))
    reader.onerror = () => setError(t('error'))
    reader.readAsText(f)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    handleFile(e.dataTransfer.files?.[0])
  }

  const handleTranslate = async () => {
    setError('')
    if (!sourceText.trim()) return
    if (sourceLang === targetLang) {
      setError(t('same_language'))
      return
    }

    const entries = parseSRT(sourceText)
    if (!entries.length) {
      setError(t('no_subtitles'))
      return
    }

    if (!isAuthenticated) {
      setError(t('login_required'))
      return
    }

    try {
      await chargeCredits({ token, feature: 'translate', refreshUser })
    } catch (err) {
      setError(err?.code === 'INSUFFICIENT_CREDITS' ? t('insufficient_credits') : (err?.code === 'AUTH_REQUIRED' ? t('login_required') : err.message))
      return
    }

    setTranslating(true)
    setResults(null)
    setProgress(5)

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY
      if (!apiKey) throw new Error(t('api_key_missing'))

      const genAI = new GoogleGenerativeAI(apiKey)

      const srcName = LANGUAGES.find((l) => l.code === sourceLang)?.[lang === 'vi' ? 'name' : 'en'] || sourceLang
      const tgtName = LANGUAGES.find((l) => l.code === targetLang)?.[lang === 'vi' ? 'name' : 'en'] || targetLang

      const chunks = chunkEntries(entries, CHUNK_CHARS)
      const translated = []
      let modelIndex = 0

      for (let i = 0; i < chunks.length; i += 1) {
        const chunk = chunks[i]
        const srtChunk = formatSRT(chunk)
        const prompt = lang === 'vi'
          ? `Bạn là công cụ dịch phụ đề. Dịch phụ đề SRT sau từ ${srcName} sang ${tgtName}. Giữ nguyên số thứ tự và timestamp, chỉ dịch phần text. Trả về DUY NHẤT nội dung SRT hợp lệ, không giải thích, không dùng markdown.\n\n${srtChunk}`
          : `You are a subtitle translator. Translate the following SRT subtitles from ${srcName} to ${tgtName}. Keep indexes and timestamps unchanged and translate only the text. Return ONLY valid SRT content, no explanations, no markdown.\n\n${srtChunk}`

        let output = null
        let lastError = null
        for (let mi = modelIndex; mi < AI_MODELS.length; mi += 1) {
          try {
            const model = genAI.getGenerativeModel({
              model: AI_MODELS[mi],
              generationConfig: { temperature: 0.2, maxOutputTokens: 8192 },
            })
            const response = await model.generateContent(prompt)
            output = response.response.text()
            modelIndex = mi
            break
          } catch (err) {
            lastError = err
          }
        }
        if (output == null) throw lastError || new Error(t('error'))

        const parsed = parseSRT(output)
        chunk.forEach((original, index) => {
          const item = parsed[index]
          translated.push({
            id: original.id,
            time: original.time,
            text: item && item.text ? item.text : original.text,
          })
        })

        setProgress(Math.round(((i + 1) / chunks.length) * 90) + 5)
      }

      setResults(translated)
      setProgress(100)
    } catch (err) {
      setError(err?.message || t('error'))
    } finally {
      setTranslating(false)
    }
  }

  const handleCopy = async () => {
    if (!results) return
    try {
      await navigator.clipboard.writeText(formatSRT(results))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError(t('error'))
    }
  }

  const handleDownload = () => {
    if (!results) return
    const blob = new Blob([formatSRT(results)], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file ? file.name.replace(/\.\w+$/, '_translated.srt') : 'translated.srt'
    a.click()
    URL.revokeObjectURL(url)
  }

  const startEdit = (entry) => {
    setEditingId(entry.id)
    setEditText(entry.text)
  }

  const saveEdit = (id) => {
    setResults((prev) => prev.map((e) => (e.id === id ? { ...e, text: editText } : e)))
    setEditingId(null)
    setEditText('')
  }

  const selectStyle = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '12px',
    border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
    background: isDark ? '#0f0f1a' : '#ffffff',
    color: textPrimary,
    fontSize: '15px',
    outline: 'none',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    marginBottom: '8px',
    color: isDark ? '#d1d5db' : '#374151',
  }

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background }}>
      <AppNav />

      <div style={{ maxWidth: '920px', margin: '0 auto', padding: '40px 24px 72px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#6366f1', textDecoration: 'none', fontSize: '14px', marginBottom: '24px', fontWeight: 500 }}>
          <ChevronLeft size={16} /> {t('back_home')}
        </Link>

        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(99,102,241,0.12)', borderRadius: '20px', padding: '6px 14px', color: '#6366f1', fontSize: '13px', fontWeight: 500, marginBottom: '14px' }}>
            <Sparkles size={14} /> {t('ai_powered')}
          </div>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 38px)', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: '8px', color: textPrimary }}>
            <Languages size={30} style={{ display: 'inline', marginRight: '10px', verticalAlign: 'middle', color: '#6366f1' }} />
            {t('translate_subtitle')}
          </h1>
          <p style={{ color: textMuted, fontSize: '16px' }}>{t('translate_sub_desc')}</p>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', fontSize: '14px', marginBottom: '20px' }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${isDark ? '#2d2d4a' : '#c7d2fe'}`,
            borderRadius: '20px',
            padding: '40px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: isDark ? 'rgba(26,26,46,0.55)' : 'rgba(255,255,255,0.65)',
            transition: 'all 0.25s ease',
            marginBottom: '20px',
          }}
        >
          <input ref={fileInputRef} type="file" accept=".srt,.txt,.vtt" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files?.[0])} />
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
            <Upload size={26} color="#6366f1" />
          </div>
          {file ? (
            <div>
              <p style={{ fontSize: '16px', fontWeight: 600, color: textPrimary }}>{file.name}</p>
              <p style={{ fontSize: '13px', color: textMuted, marginTop: '4px' }}>{(file.size / 1024).toFixed(1)} KB · {sourceEntries.length} {t('lines')}</p>
            </div>
          ) : (
            <>
              <p style={{ fontSize: '16px', fontWeight: 600, color: textPrimary }}>{t('drop_srt')}</p>
              <p style={{ fontSize: '14px', color: textMuted, marginTop: '4px' }}>{t('or_browse_srt')}</p>
            </>
          )}
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>{t('paste_srt')}</label>
          <textarea
            value={sourceText}
            onChange={(e) => loadText(e.target.value)}
            placeholder={t('paste_placeholder')}
            rows={6}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '14px 16px',
              borderRadius: '14px',
              border: `1px solid ${borderColor}`,
              background: cardBg,
              color: textPrimary,
              fontSize: '14px',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              lineHeight: 1.5,
              resize: 'vertical',
              outline: 'none',
            }}
          />
          <div style={{ textAlign: 'right', fontSize: '12px', color: textMuted, marginTop: '6px' }}>
            {sourceText.length.toLocaleString()} {t('characters')}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '24px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={labelStyle}>{t('source_lang')}</label>
            <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)} style={selectStyle}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{lang === 'vi' ? l.name : l.en}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', paddingBottom: '14px' }}>
            <ArrowRight size={20} color="#6366f1" />
          </div>
          <div style={{ flex: 1, minWidth: '180px' }}>
            <label style={labelStyle}>{t('target_lang')}</label>
            <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)} style={selectStyle}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{lang === 'vi' ? l.name : l.en}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleTranslate}
          disabled={translating || !sourceText.trim()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '15px 34px',
            background: translating || !sourceText.trim()
              ? (isDark ? '#2d2d4a' : '#d1d5db')
              : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: translating || !sourceText.trim() ? (isDark ? '#6b7280' : '#9ca3af') : '#fff',
            border: 'none',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 600,
            cursor: translating || !sourceText.trim() ? 'not-allowed' : 'pointer',
            boxShadow: translating || !sourceText.trim() ? 'none' : '0 6px 22px rgba(99,102,241,0.35)',
            transition: 'all 0.2s ease',
            marginBottom: '24px',
          }}
        >
          {translating ? <><Loader size={18} className="spin" /> {t('translating')}</> : <><Globe size={18} /> {t('translate_now')} · {translateCost} credit</>}
        </button>

        {translating && (
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: textMuted, marginBottom: '6px' }}>
              <span>{t('translating')}</span>
              <span>{progress}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', borderRadius: '4px', background: isDark ? '#2d2d4a' : '#e5e7eb', overflow: 'hidden' }}>
              <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)', borderRadius: '4px', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        )}

        {results && (
          <div style={{ background: cardBg, borderRadius: '18px', border: `1px solid ${borderColor}`, overflow: 'hidden', boxShadow: isDark ? 'none' : '0 18px 45px rgba(15,23,42,0.06)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: `1px solid ${borderColor}`, flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ fontWeight: 600, color: textPrimary }}>
                {t('translation_results')} · {results.length} {t('lines')}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleCopy} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', border: `1px solid ${borderColor}`, borderRadius: '8px', background: 'transparent', color: textPrimary, cursor: 'pointer', fontSize: '13px' }}>
                  {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />} {copied ? t('copied') : t('copy')}
                </button>
                <button onClick={handleDownload} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#6366f1', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                  <Download size={14} /> {t('download_srt')}
                </button>
              </div>
            </div>
            <div style={{ maxHeight: '500px', overflow: 'auto' }}>
              {results.map((entry, i) => (
                <div key={`${entry.id}-${i}`} style={{ padding: '12px 20px', borderBottom: i < results.length - 1 ? `1px solid ${isDark ? '#1e1e32' : '#f1f5f9'}` : 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{ color: '#6366f1', fontWeight: 600, fontSize: '12px', minWidth: '30px' }}>{entry.id}</span>
                    <div style={{ flex: 1 }}>
                      {entry.time && (
                        <span style={{ color: isDark ? '#6b7280' : '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px', fontFamily: 'ui-monospace, monospace' }}>{entry.time}</span>
                      )}
                      {editingId === entry.id ? (
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                          <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            style={{ flex: 1, padding: '8px 12px', borderRadius: '8px', border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`, background: isDark ? '#0f0f1a' : '#f9fafb', color: textPrimary, fontSize: '14px', fontFamily: "'Inter', sans-serif", resize: 'vertical', minHeight: '40px' }}
                          />
                          <button onClick={() => saveEdit(entry.id)} style={{ padding: '8px', background: '#6366f1', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer' }}>
                            <Save size={16} />
                          </button>
                        </div>
                      ) : (
                        <p style={{ color: textPrimary, fontSize: '14px', lineHeight: 1.6, cursor: 'pointer', whiteSpace: 'pre-wrap' }} onClick={() => startEdit(entry)}>
                          {entry.text}
                        </p>
                      )}
                    </div>
                    {editingId !== entry.id && (
                      <button onClick={() => startEdit(entry)} style={{ background: 'none', border: 'none', color: isDark ? '#6b7280' : '#94a3b8', cursor: 'pointer', padding: '4px' }} title={t('common.edit')}>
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
