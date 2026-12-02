import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AppNav from '../components/AppNav'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { parseSRT, formatSRT, parseCueRange, cueAtTime, isValidFile } from '../utils/srt'
import { chargeCredits, usageCost } from '../utils/usage'
import { VOICE_OPTIONS, generateVoiceovers, readyCountFor, ttsKey, getApiKey } from '../utils/tts'
import {
  loadStudioDraft, loadStudioVideo, saveStudioDraft, saveStudioVideo, clearStudioSession,
  clearStudioVideo,
} from '../utils/studioStore'
import {
  AlertCircle, Check, ChevronLeft, Download, FileText, Film, Loader,
  Mic, Pause, Play, RotateCcw, Sparkles, Square, Subtitles, Trash2, Upload,
  Volume2, Wand2,
} from 'lucide-react'

const MAX_VIDEO_BYTES = 500 * 1024 * 1024
const MAX_DURATION = 300

function hexToRgba(hex, alpha) {
  const value = String(hex || '').replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) return `rgba(0,0,0,${alpha})`
  return `rgba(${(num >> 16) & 255},${(num >> 8) & 255},${num & 255},${alpha})`
}

function formatClock(seconds) {
  const value = Math.max(0, Math.floor(Number(seconds) || 0))
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

function seekVideo(video, time) {
  return new Promise((resolve) => {
    if (!video) return resolve()
    if (Math.abs(video.currentTime - time) < 0.02) return resolve()
    const onSeeked = () => {
      video.removeEventListener('seeked', onSeeked)
      resolve()
    }
    video.addEventListener('seeked', onSeeked)
    video.currentTime = time
  })
}

function drawSubtitle(ctx, text, style, width, height) {
  const content = String(text || '').trim()
  if (!content) return
  const scale = height / 720
  const fontPx = Math.max(14, Math.round(style.size * scale))
  ctx.save()
  ctx.font = `700 ${fontPx}px Outfit, Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const maxWidth = width * 0.9
  const lines = []
  let line = ''
  for (const word of content.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)

  const lineHeight = fontPx * 1.32
  const padX = fontPx * 0.6
  const padY = fontPx * 0.34
  const blockHeight = lineHeight * lines.length
  const maxLineWidth = Math.max(...lines.map((l) => ctx.measureText(l).width))
  const boxW = Math.min(width * 0.94, maxLineWidth + padX * 2)
  const boxH = blockHeight + padY * 2
  const marginX = boxW / 2 + fontPx * 0.3
  const marginY = boxH / 2 + fontPx * 0.2
  const centerX = Math.min(width - marginX, Math.max(marginX, width * ((style.x ?? 50) / 100)))
  const centerY = Math.min(height - marginY, Math.max(marginY, height * ((style.y ?? 84) / 100)))
  const x = centerX - boxW / 2
  const y = centerY - boxH / 2
  const radius = Math.max(8, fontPx * 0.34)

  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + boxW, y, x + boxW, y + boxH, radius)
  ctx.arcTo(x + boxW, y + boxH, x, y + boxH, radius)
  ctx.arcTo(x, y + boxH, x, y, radius)
  ctx.arcTo(x, y, x + boxW, y, radius)
  ctx.closePath()
  ctx.fillStyle = hexToRgba(style.bgColor, 0.72)
  ctx.fill()

  ctx.lineWidth = Math.max(1, fontPx * 0.09)
  ctx.strokeStyle = 'rgba(0,0,0,0.85)'
  ctx.fillStyle = style.color
  lines.forEach((value, index) => {
    const ly = y + padY + lineHeight * index + lineHeight / 2
    ctx.strokeText(value, centerX, ly)
    ctx.fillText(value, centerX, ly)
  })
  ctx.restore()
}

export default function AffiliateDubbing() {
  const { lang, t } = useLanguage()
  const { isDark } = useTheme()
  const { token, isAuthenticated, refreshUser } = useAuth()
  const dubCost = usageCost('dubbing')

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const videoInputRef = useRef(null)
  const srtInputRef = useRef(null)
  const audioRef = useRef(null)
  const ttsCacheRef = useRef(new Map())
  const buffersRef = useRef(new Map())
  const hydratedRef = useRef(false)
  const draftRef = useRef({})

  const [videoFile, setVideoFile] = useState(null)
  const [videoUrl, setVideoUrl] = useState('')
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [srtText, setSrtText] = useState('')
  const [srtName, setSrtName] = useState('')
  const [voice, setVoice] = useState('Kore')
  const [voiceVolume, setVoiceVolume] = useState(100)
  const [originalVolume, setOriginalVolume] = useState(35)
  const [subtitleSize, setSubtitleSize] = useState(26)
  const [textColor, setTextColor] = useState('#ffffff')
  const [bgColor, setBgColor] = useState('#000000')
  const [position, setPosition] = useState('bottom')
  const [subtitleX, setSubtitleX] = useState(50)
  const [subtitleY, setSubtitleY] = useState(84)
  const [generating, setGenerating] = useState(false)
  const [genProgress, setGenProgress] = useState(0)
  const [voiceStats, setVoiceStats] = useState({ voice: '', ready: 0, total: 0, failed: 0 })
  const [failedTexts, setFailedTexts] = useState([])
  const [exporting, setExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [draggingVideo, setDraggingVideo] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [restoredDraft, setRestoredDraft] = useState(false)

  const cues = useMemo(() => parseSRT(srtText).filter((entry) => entry.text.trim()), [srtText])
  const uniqueTexts = useMemo(
    () => [...new Set(cues.map((entry) => entry.text.trim()))],
    [cues]
  )
  const activeCue = useMemo(() => cueAtTime(cues, currentTime), [cues, currentTime])
  const readyCount = voiceStats.voice === voice
    ? voiceStats.ready
    : readyCountFor(uniqueTexts, voice, ttsCacheRef.current)

  const background = isDark
    ? 'linear-gradient(135deg, #0a0a12 0%, #141428 50%, #0a0a12 100%)'
    : 'linear-gradient(135deg, #f8f7ff 0%, #f0f4ff 100%)'
  const textPrimary = isDark ? '#e5e7eb' : '#0f172a'
  const textMuted = isDark ? '#9ca3af' : '#64748b'
  const cardBg = isDark ? 'rgba(26,26,46,0.85)' : 'rgba(255,255,255,0.9)'
  const borderColor = isDark ? 'rgba(45,45,74,0.8)' : '#e2e8f0'
  const inputBg = isDark ? '#0f0f1a' : '#f9fafb'
  const card = {
    background: cardBg,
    border: `1px solid ${borderColor}`,
    borderRadius: '18px',
    padding: '20px',
    boxShadow: isDark ? 'none' : '0 18px 45px rgba(15,23,42,0.06)',
  }
  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    marginBottom: '8px',
    color: isDark ? '#d1d5db' : '#374151',
  }
  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px 14px',
    borderRadius: '10px',
    border: `1px solid ${isDark ? '#2d2d4a' : '#d1d5db'}`,
    background: inputBg,
    color: textPrimary,
    fontSize: '14px',
    outline: 'none',
  }
  const rangeStyle = {
    width: '100%',
    height: '6px',
    borderRadius: '3px',
    accentColor: '#6366f1',
    cursor: 'pointer',
  }
  const ghostButton = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    padding: '9px 14px',
    borderRadius: '10px',
    border: `1px solid ${borderColor}`,
    background: 'transparent',
    color: textPrimary,
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 600,
  }

  draftRef.current = {
    srtText,
    srtName,
    voice,
    voiceVolume,
    originalVolume,
    subtitleSize,
    textColor,
    bgColor,
    position,
    subtitleX,
    subtitleY,
  }

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const [storedVideo, draft] = await Promise.all([loadStudioVideo(), loadStudioDraft()])
        if (!alive) return

        if (draft) {
          const clamp = (value, fallback, min, max) => {
            const number = Number(value)
            return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback
          }
          if (typeof draft.srtText === 'string') setSrtText(draft.srtText)
          if (typeof draft.srtName === 'string') setSrtName(draft.srtName)
          if (typeof draft.voice === 'string') setVoice(draft.voice)
          setVoiceVolume(clamp(draft.voiceVolume, 100, 0, 100))
          setOriginalVolume(clamp(draft.originalVolume, 35, 0, 100))
          setSubtitleSize(clamp(draft.subtitleSize, 26, 14, 56))
          if (typeof draft.textColor === 'string') setTextColor(draft.textColor)
          if (typeof draft.bgColor === 'string') setBgColor(draft.bgColor)
          if (typeof draft.position === 'string') setPosition(draft.position)
          setSubtitleX(clamp(draft.subtitleX, 50, 4, 96))
          setSubtitleY(clamp(draft.subtitleY, 84, 6, 94))
        }

        if (storedVideo?.blob) {
          const restoredFile = new File(
            [storedVideo.blob],
            storedVideo.name || 'video.mp4',
            { type: storedVideo.type || storedVideo.blob.type || 'video/mp4' }
          )
          setVideoFile(restoredFile)
          setVideoUrl(URL.createObjectURL(restoredFile))
          setRestoredDraft(true)
        }
      } catch {
        // Draft restoration is best-effort.
      } finally {
        if (alive) {
          hydratedRef.current = true
          setHydrated(true)
        }
      }
    })()

    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (!hydrated) return undefined
    const timer = setTimeout(() => saveStudioDraft(draftRef.current), 350)
    return () => clearTimeout(timer)
  }, [
    hydrated, srtText, srtName, voice, voiceVolume, originalVolume, subtitleSize,
    textColor, bgColor, position, subtitleX, subtitleY,
  ])

  useEffect(() => () => {
    if (hydratedRef.current) saveStudioDraft(draftRef.current)
  }, [])

  const stopSources = useCallback(() => {
    const graph = audioRef.current
    if (!graph) return
    graph.sources.forEach((source) => {
      try { source.stop() } catch { /* already stopped */ }
    })
    graph.sources = []
  }, [])

  const ensureGraph = useCallback(async () => {
    if (!audioRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) throw new Error(t('dub.audio_unsupported'))
      const ctx = new AudioCtx()
      const originalGain = ctx.createGain()
      const voiceGain = ctx.createGain()
      const dest = ctx.createMediaStreamDestination()
      originalGain.connect(ctx.destination)
      originalGain.connect(dest)
      voiceGain.connect(ctx.destination)
      voiceGain.connect(dest)
      audioRef.current = { ctx, originalGain, voiceGain, dest, source: null, sources: [] }
    }

    const graph = audioRef.current
    if (!graph.source && videoRef.current) {
      graph.source = graph.ctx.createMediaElementSource(videoRef.current)
      graph.source.connect(graph.originalGain)
      videoRef.current.volume = 1
      videoRef.current.muted = false
    }
    if (graph.ctx.state === 'suspended') await graph.ctx.resume()
    graph.originalGain.gain.value = originalVolume / 100
    graph.voiceGain.gain.value = voiceVolume / 100
    return graph
  }, [originalVolume, t, voiceVolume])

  useEffect(() => {
    const graph = audioRef.current
    if (graph) graph.originalGain.gain.value = originalVolume / 100
  }, [originalVolume])

  useEffect(() => {
    const graph = audioRef.current
    if (graph) graph.voiceGain.gain.value = voiceVolume / 100
  }, [voiceVolume])

  useEffect(() => {
    return () => {
      stopSources()
      if (audioRef.current) {
        audioRef.current.ctx.close().catch(() => {})
        audioRef.current = null
      }
    }
  }, [stopSources])

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl)
    }
  }, [videoUrl])

  const refreshBuffers = useCallback((nextVoice) => {
    const cache = ttsCacheRef.current
    const map = new Map()
    uniqueTexts.forEach((text) => {
      const value = cache.get(ttsKey(nextVoice, text))
      if (value) map.set(text, value)
    })
    buffersRef.current = map
    setFailedTexts([])
    setVoiceStats({
      voice: nextVoice,
      ready: map.size,
      total: uniqueTexts.length,
      failed: 0,
    })
  }, [uniqueTexts])

  const applySrt = useCallback((text, name = '') => {
    setSrtText(text)
    setSrtName(name)
    setError('')
    setNotice('')
    const entries = parseSRT(text)
    const texts = [...new Set(entries.map((entry) => entry.text.trim()).filter(Boolean))]
    const map = new Map()
    texts.forEach((item) => {
      const value = ttsCacheRef.current.get(ttsKey(voice, item))
      if (value) map.set(item, value)
    })
    buffersRef.current = map
    setFailedTexts([])
    setVoiceStats({
      voice,
      ready: map.size,
      total: texts.length,
      failed: 0,
    })
  }, [voice])

  const handleVideoFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('video/')) {
      setError(t('dub.invalid_video'))
      return
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setError(t('file_too_large'))
      return
    }
    setError('')
    setNotice('')
    setVideoFile(file)
    setVideoUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return URL.createObjectURL(file)
    })
    setDuration(0)
    setCurrentTime(0)
    setPlaying(false)
    setExportProgress(0)
    setRestoredDraft(false)
    saveStudioVideo(file, file.name, file.type).catch(() => {})
  }

  const handleVideoSelect = (event) => {
    handleVideoFile(event.target.files?.[0])
    event.target.value = ''
  }

  const handleVideoDrop = (event) => {
    event.preventDefault()
    setDraggingVideo(false)
    handleVideoFile(event.dataTransfer.files?.[0])
  }

  const handleSrtFile = (file) => {
    if (!file) return
    if (!isValidFile(file.name)) {
      setError(t('invalid_file'))
      return
    }
    const reader = new FileReader()
    reader.onload = (event) => applySrt(String(event.target?.result || ''), file.name)
    reader.onerror = () => setError(t('error'))
    reader.readAsText(file)
  }

  const handleSrtSelect = (event) => {
    handleSrtFile(event.target.files?.[0])
    event.target.value = ''
  }

  const handleClearDraft = async () => {
    videoRef.current?.pause()
    stopSources()
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    setVideoFile(null)
    setVideoUrl('')
    setDuration(0)
    setCurrentTime(0)
    setPlaying(false)
    setSrtText('')
    setSrtName('')
    setVoice('Kore')
    setVoiceVolume(100)
    setOriginalVolume(35)
    setSubtitleSize(26)
    setTextColor('#ffffff')
    setBgColor('#000000')
    setPosition('bottom')
    setSubtitleX(50)
    setSubtitleY(84)
    setFailedTexts([])
    setGenProgress(0)
    setExportProgress(0)
    setVoiceStats({ voice: '', ready: 0, total: 0, failed: 0 })
    setRestoredDraft(false)
    setError('')
    setNotice(t('dub.draft_cleared'))
    ttsCacheRef.current.clear()
    buffersRef.current.clear()
    await clearStudioSession()
  }

  const applyDuration = useCallback((value) => {
    if (!Number.isFinite(value) || value <= 0) return
    if (value > MAX_DURATION) {
      setError(t('max_5min'))
      setVideoFile(null)
      setVideoUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return ''
      })
      setDuration(0)
      setVideoFile(null)
      clearStudioVideo()
      return
    }
    setDuration(value)
    const video = videoRef.current
    if (video && video.currentTime > value) video.currentTime = 0
  }, [t])

  const handleLoadedMetadata = () => {
    const video = videoRef.current
    if (!video) return
    if (!Number.isFinite(video.duration)) {
      try { video.currentTime = 1e7 } catch { /* duration will resolve later */ }
      return
    }
    applyDuration(video.duration)
  }

  const handleDurationChange = () => {
    const video = videoRef.current
    if (video && Number.isFinite(video.duration)) applyDuration(video.duration)
  }

  const handleVoiceChange = (nextVoice) => {
    setVoice(nextVoice)
    stopSources()
    refreshBuffers(nextVoice)
  }

  const scheduleVoices = useCallback((graph, fromTime) => {
    stopSources()
    const now = graph.ctx.currentTime
    cues.forEach((entry) => {
      const range = parseCueRange(entry.time)
      if (!range || range.end <= fromTime) return
      const value = buffersRef.current.get(entry.text.trim())
      if (!value) return
      const source = graph.ctx.createBufferSource()
      source.buffer = value.buffer
      const cueDuration = Math.max(0.2, range.end - range.start)
      if (value.buffer.duration > cueDuration) {
        source.playbackRate.value = Math.min(2.5, value.buffer.duration / cueDuration)
      }
      source.connect(graph.voiceGain)
      const offset = Math.max(0, range.start - fromTime)
      source.start(now + offset)
      graph.sources.push(source)
    })
  }, [cues, stopSources])

  const runGeneration = useCallback(async (targetTexts = uniqueTexts) => {
    if (!cues.length) throw new Error(t('dub.need_srt'))
    if (!videoUrl) throw new Error(t('dub.need_video'))
    const apiKey = getApiKey()
    if (!apiKey) throw new Error(t('api_key_missing'))
    const graph = await ensureGraph()
    const result = await generateVoiceovers(targetTexts, {
      voice,
      audioCtx: graph.ctx,
      cache: ttsCacheRef.current,
      apiKey,
      concurrency: 1,
      pauseMs: 700,
      onProgress: (done, total) => setGenProgress(total ? Math.round((done / total) * 100) : 0),
    })
    result.results.forEach((value, text) => buffersRef.current.set(text, value))
    setFailedTexts(result.errors.map((entry) => ({ text: entry.text, message: entry.message })))
    setVoiceStats({
      voice,
      ready: buffersRef.current.size,
      total: uniqueTexts.length,
      failed: result.errors.length,
    })
    return result
  }, [cues.length, ensureGraph, t, uniqueTexts, videoUrl, voice])

  const handleGenerate = async () => {
    if (!videoUrl) {
      setError(t('dub.need_video'))
      return
    }
    if (!cues.length) {
      setError(t('dub.need_srt'))
      return
    }
    if (!isAuthenticated) {
      setError(t('login_required'))
      return
    }
    try {
      await chargeCredits({ token, feature: 'dubbing', refreshUser })
    } catch (err) {
      setError(err?.code === 'INSUFFICIENT_CREDITS' ? t('insufficient_credits') : (err?.code === 'AUTH_REQUIRED' ? t('login_required') : err.message))
      return
    }
    setGenerating(true)
    setGenProgress(0)
    setError('')
    setNotice('')
    try {
      const result = await runGeneration()
      if (result.errors.length) {
        setError(`${t('dub.voice_partial')}: ${result.results.size}/${result.total}`)
      } else {
        setNotice(`${t('dub.voice_ready')}: ${result.results.size}/${result.total}`)
      }
    } catch (err) {
      setError(err?.message || t('error'))
    } finally {
      setGenerating(false)
    }
  }

  const handleRetryFailed = async () => {
    if (!failedTexts.length || generating) return
    setGenerating(true)
    setGenProgress(0)
    setError('')
    setNotice('')
    try {
      const result = await runGeneration(failedTexts.map((item) => item.text))
      if (result.errors.length) {
        setError(`${t('dub.voice_partial')}: ${buffersRef.current.size}/${uniqueTexts.length}`)
      } else {
        setNotice(t('dub.voice_retry_done'))
      }
    } catch (err) {
      setError(err?.message || t('error'))
    } finally {
      setGenerating(false)
    }
  }

  const handlePlay = async () => {
    if (!videoUrl) {
      setError(t('dub.need_video'))
      return
    }
    try {
      const graph = await ensureGraph()
      if (!buffersRef.current.size) setNotice(t('dub.need_voice'))
      await videoRef.current?.play()
      scheduleVoices(graph, videoRef.current?.currentTime || 0)
      setPlaying(true)
    } catch (err) {
      setError(err?.message || t('error'))
    }
  }

  const handlePause = () => {
    videoRef.current?.pause()
    stopSources()
    setPlaying(false)
  }

  const handleStop = () => {
    const video = videoRef.current
    if (!video) return
    video.pause()
    video.currentTime = 0
    setCurrentTime(0)
    setPlaying(false)
    stopSources()
  }

  const handleSeek = (event) => {
    const video = videoRef.current
    if (!video) return
    const next = Number(event.target.value)
    video.currentTime = next
    setCurrentTime(next)
    stopSources()
    if (!video.paused && audioRef.current) scheduleVoices(audioRef.current, next)
  }

  const handleDownloadSrt = () => {
    if (!cues.length) {
      setError(t('dub.need_srt'))
      return
    }
    const base = (srtName || 'translated').replace(/\.\w+$/, '')
    downloadBlob(new Blob([formatSRT(cues)], { type: 'text/plain;charset=utf-8' }), `${base}.srt`)
  }

  const handleExport = async () => {
    if (!videoUrl) {
      setError(t('dub.need_video'))
      return
    }
    if (!cues.length) {
      setError(t('dub.need_srt'))
      return
    }
    if (exporting) return
    if (typeof MediaRecorder === 'undefined') {
      setError(t('dub.export_unsupported'))
      return
    }

    setError('')
    setNotice('')
    setExporting(true)
    setExportProgress(0)

    try {
      let graph = await ensureGraph()
      if (voiceStats.voice !== voice || buffersRef.current.size < uniqueTexts.length) {
        setGenerating(true)
        setGenProgress(0)
        try {
          const result = await runGeneration()
          if (!result.results.size) throw new Error(t('dub.need_voice'))
        } finally {
          setGenerating(false)
        }
        graph = await ensureGraph()
      }

      const video = videoRef.current
      if (!video || !video.videoWidth) throw new Error(t('dub.need_video'))

      const canvas = canvasRef.current || document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const canvasStream = canvas.captureStream(30)
      const mixed = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...graph.dest.stream.getAudioTracks(),
      ])
      const mimeType = [
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ].find((type) => MediaRecorder.isTypeSupported?.(type)) || ''

      const recorder = new MediaRecorder(mixed, mimeType
        ? { mimeType, videoBitsPerSecond: 6000000 }
        : { videoBitsPerSecond: 6000000 })
      const chunks = []
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data)
      }
      const stopped = new Promise((resolve) => { recorder.onstop = resolve })

      setPlaying(false)
      stopSources()
      video.pause()
      await seekVideo(video, 0)
      recorder.start(500)
      await video.play()
      scheduleVoices(graph, 0)

      let raf = 0
      let lastTick = 0
      const render = () => {
        const time = video.currentTime
        const cue = cueAtTime(cues, time)
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        if (cue) {
          drawSubtitle(ctx, cue.text, {
            size: subtitleSize,
            color: textColor,
            bgColor,
            position,
            x: subtitleX,
            y: subtitleY,
          }, canvas.width, canvas.height)
        }
        const now = performance.now()
        if (now - lastTick > 250) {
          lastTick = now
          setCurrentTime(time)
          setExportProgress(video.duration ? Math.min(100, (time / video.duration) * 100) : 0)
        }
        if (!video.ended) raf = requestAnimationFrame(render)
      }
      raf = requestAnimationFrame(render)

      await new Promise((resolve) => {
        video.addEventListener('ended', resolve, { once: true })
      })
      cancelAnimationFrame(raf)
      stopSources()
      recorder.stop()
      await stopped

      const blob = new Blob(chunks, { type: mimeType || 'video/webm' })
      const extension = mimeType.includes('mp4') ? 'mp4' : 'webm'
      const base = (videoFile?.name || 'video').replace(/\.\w+$/, '')
      downloadBlob(blob, `${base}_dubbed.${extension}`)
      setExportProgress(100)
      setNotice(t('dub.export_done'))
    } catch (err) {
      setError(err?.message || t('error'))
    } finally {
      setExporting(false)
    }
  }

  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return
    setCurrentTime(video.currentTime)
    setPlaying(!video.paused && !video.ended)
  }

  const handleVideoPause = () => {
    setPlaying(false)
    stopSources()
  }

  const handleSeeked = () => {
    const video = videoRef.current
    if (!video) return
    stopSources()
    if (!video.paused && audioRef.current) scheduleVoices(audioRef.current, video.currentTime)
  }

  const progressLabel = `${formatClock(currentTime)} / ${formatClock(duration || videoRef.current?.duration || 0)}`
  const voiceReady = uniqueTexts.length > 0 && readyCount === uniqueTexts.length

  return (
    <div style={{ minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background }}>
      <AppNav />

      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '32px 20px 80px' }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#6366f1', textDecoration: 'none', fontSize: '14px', marginBottom: '22px', fontWeight: 500 }}>
          <ChevronLeft size={16} /> {t('back_home')}
        </Link>

        <div style={{ marginBottom: '26px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(99,102,241,0.12)', borderRadius: '20px', padding: '6px 14px', color: '#6366f1', fontSize: '13px', fontWeight: 500, marginBottom: '12px' }}>
            <Sparkles size={14} /> {t('ai_powered')}
          </div>
          <h1 style={{ fontSize: 'clamp(27px, 4vw, 36px)', fontWeight: 800, letterSpacing: '-0.5px', margin: '0 0 8px', color: textPrimary }}>
            <Mic size={28} style={{ display: 'inline', marginRight: '10px', verticalAlign: 'middle', color: '#6366f1' }} />
            {t('dub.title')}
          </h1>
          <p style={{ color: textMuted, fontSize: '16px', margin: 0 }}>{t('dub.subtitle')}</p>
          {restoredDraft && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', marginTop: '10px', padding: '5px 11px', borderRadius: '999px', background: 'rgba(16,185,129,0.12)', color: '#10b981', fontSize: '12px', fontWeight: 600 }}>
              <Check size={13} /> {t('dub.restored')}
            </span>
          )}
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 16px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444', fontSize: '14px', marginBottom: '18px' }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}
        {notice && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 16px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#10b981', fontSize: '14px', marginBottom: '18px' }}>
            <Check size={18} /> {notice}
          </div>
        )}

        <div className="studio-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(300px, 1fr)', gap: '20px', alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: textPrimary }}>
                  <Film size={18} color="#6366f1" /> {t('dub.uploadVideo')}
                </div>
                {duration > 0 && (
                  <span style={{ fontSize: '12px', color: textMuted, fontFamily: 'ui-monospace, monospace' }}>{formatClock(duration)}</span>
                )}
              </div>

              <input ref={videoInputRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={handleVideoSelect} />

              {!videoUrl ? (
                <div
                  onDragOver={(event) => { event.preventDefault(); setDraggingVideo(true) }}
                  onDragLeave={() => setDraggingVideo(false)}
                  onDrop={handleVideoDrop}
                  onClick={() => videoInputRef.current?.click()}
                  style={{
                    border: `2px dashed ${draggingVideo ? '#6366f1' : (isDark ? '#2d2d4a' : '#c7d2fe')}`,
                    borderRadius: '16px',
                    padding: '38px 20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: draggingVideo ? 'rgba(99,102,241,0.08)' : 'transparent',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div style={{ width: '54px', height: '54px', borderRadius: '16px', background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <Upload size={25} color="#6366f1" />
                  </div>
                  <p style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: textPrimary }}>{t('drop_dubbing_video')}</p>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', color: textMuted }}>{t('max_5min_video')}</p>
                </div>
              ) : (
                <>
                  <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', background: '#000' }}>
                    <video
                      ref={videoRef}
                      src={videoUrl}
                      playsInline
                      onLoadedMetadata={handleLoadedMetadata}
                      onDurationChange={handleDurationChange}
                      onTimeUpdate={handleTimeUpdate}
                      onPlay={() => setPlaying(true)}
                      onPause={handleVideoPause}
                      onSeeked={handleSeeked}
                      onEnded={() => { setPlaying(false); stopSources() }}
                      style={{ display: 'block', width: '100%', maxHeight: '420px', background: '#000' }}
                    />
                    {activeCue && (
                      <div style={{
                        position: 'absolute',
                        left: `${subtitleX}%`,
                        top: `${subtitleY}%`,
                        transform: 'translate(-50%, -50%)',
                        display: 'flex',
                        justifyContent: 'center',
                        maxWidth: '92%',
                        pointerEvents: 'none',
                      }}>
                        <span style={{
                          display: 'inline-block',
                          maxWidth: '100%',
                          padding: '5px 12px',
                          borderRadius: '8px',
                          background: hexToRgba(bgColor, 0.72),
                          color: textColor,
                          fontSize: `${subtitleSize}px`,
                          fontWeight: 700,
                          lineHeight: 1.3,
                          textAlign: 'center',
                          textShadow: '0 2px 6px rgba(0,0,0,0.9)',
                          whiteSpace: 'pre-wrap',
                        }}>
                          {activeCue.text}
                        </span>
                      </div>
                    )}
                    {exporting && (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,6,23,0.55)', color: '#fff', fontSize: '14px', fontWeight: 600 }}>
                        {t('dub.exporting_video')} {Math.round(exportProgress)}%
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
                    <button
                      type="button"
                      onClick={playing ? handlePause : handlePlay}
                      disabled={exporting}
                      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', cursor: exporting ? 'not-allowed' : 'pointer', boxShadow: '0 6px 18px rgba(99,102,241,0.35)' }}
                      title={playing ? t('dub.pause') : t('dub.play')}
                    >
                      {playing ? <Pause size={18} /> : <Play size={18} />}
                    </button>
                    <button
                      type="button"
                      onClick={handleStop}
                      disabled={exporting}
                      style={{ ...ghostButton, width: '40px', height: '40px', padding: 0, cursor: exporting ? 'not-allowed' : 'pointer' }}
                      title={t('dub.stop')}
                    >
                      <Square size={15} />
                    </button>
                    <span style={{ fontSize: '12px', color: textMuted, fontFamily: 'ui-monospace, monospace', minWidth: '86px' }}>{progressLabel}</span>
                    <input
                      type="range"
                      min="0"
                      max={duration || 0}
                      step="0.05"
                      value={Math.min(currentTime, duration || 0)}
                      onChange={handleSeek}
                      disabled={exporting || !duration}
                      style={{ flex: 1, ...rangeStyle }}
                    />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#10b981' }}>{readyCount}/{uniqueTexts.length}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: textMuted }}>{t('dub.preview_hint')}</span>
                    <button type="button" onClick={() => videoInputRef.current?.click()} style={{ ...ghostButton, padding: '6px 10px' }}>
                      <Upload size={13} /> {t('dub.change_video')}
                    </button>
                  </div>
                </>
              )}
              {videoFile && (
                <p style={{ margin: '10px 0 0', fontSize: '12px', color: textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <FileText size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  {videoFile.name} · {(videoFile.size / 1024 / 1024).toFixed(1)} MB
                </p>
              )}
            </div>

            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: textPrimary }}>
                  <Subtitles size={18} color="#6366f1" /> {t('dub.srt')}
                </div>
                <span style={{ fontSize: '12px', color: textMuted }}>{cues.length} {t('dub.cues')}</span>
              </div>

              <input ref={srtInputRef} type="file" accept=".srt,.vtt,.txt" style={{ display: 'none' }} onChange={handleSrtSelect} />
              <textarea
                value={srtText}
                onChange={(event) => applySrt(event.target.value, srtName)}
                placeholder={t('dub.srt_placeholder')}
                rows={7}
                style={{
                  ...inputStyle,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: '13px',
                  lineHeight: 1.55,
                  resize: 'vertical',
                  minHeight: '140px',
                }}
              />
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                <button type="button" onClick={() => srtInputRef.current?.click()} style={ghostButton}>
                  <Upload size={14} /> {t('dub.load_srt')}
                </button>
                <button type="button" onClick={handleDownloadSrt} style={ghostButton}>
                  <Download size={14} /> {t('download_srt')}
                </button>
                <button type="button" onClick={handleClearDraft} style={{ ...ghostButton, color: '#ef4444' }}>
                  <Trash2 size={14} /> {t('dub.clear_draft')}
                </button>
                <Link to="/translate" style={{ ...ghostButton, textDecoration: 'none' }}>
                  <Wand2 size={14} /> {t('dub.open_translate')}
                </Link>
              </div>
              {srtName && (
                <p style={{ margin: '10px 0 0', fontSize: '12px', color: textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <FileText size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  {srtName}
                </p>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: textPrimary, marginBottom: '14px' }}>
                <Mic size={18} color="#6366f1" /> {t('dub.voice')}
              </div>

              <label style={labelStyle}>{t('voice.selectVoice')}</label>
              <select value={voice} onChange={(event) => handleVoiceChange(event.target.value)} style={{ ...inputStyle, marginBottom: '14px' }}>
                {VOICE_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.id} · {lang === 'vi' ? option.labelVi : option.labelEn}
                  </option>
                ))}
              </select>

              <label style={labelStyle}>
                <Volume2 size={13} style={{ verticalAlign: 'middle', marginRight: '5px' }} />
                {t('dub.voice_volume')}: {voiceVolume}%
              </label>
              <input type="range" min="0" max="100" value={voiceVolume} onChange={(event) => setVoiceVolume(Number(event.target.value))} style={{ ...rangeStyle, marginBottom: '14px' }} />

              <label style={labelStyle}>{t('dub.original_volume')}: {originalVolume}%</label>
              <input type="range" min="0" max="100" value={originalVolume} onChange={(event) => setOriginalVolume(Number(event.target.value))} style={{ ...rangeStyle, marginBottom: '16px' }} />

              <button
                type="button"
                onClick={handleGenerate}
                disabled={generating || exporting || !cues.length}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: '11px',
                  border: 'none',
                  background: generating || exporting || !cues.length ? (isDark ? '#2d2d4a' : '#e5e7eb') : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: generating || exporting || !cues.length ? (isDark ? '#6b7280' : '#9ca3af') : '#fff',
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: generating || exporting || !cues.length ? 'not-allowed' : 'pointer',
                }}
              >
                {generating ? <><Loader size={16} className="spin" /> {t('dub.generating_voice')}</> : <><Mic size={16} /> {t('dub.generate_voice')} · {dubCost} credit</>}
              </button>

              {(generating || genProgress > 0) && (
                <div style={{ marginTop: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: textMuted, marginBottom: '5px' }}>
                    <span>{t('dub.generating_voice')}</span>
                    <span>{genProgress}%</span>
                  </div>
                  <div style={{ width: '100%', height: '7px', borderRadius: '4px', background: isDark ? '#2d2d4a' : '#e5e7eb', overflow: 'hidden' }}>
                    <div style={{ width: `${genProgress}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)', transition: 'width 0.3s ease' }} />
                  </div>
                </div>
              )}

              {failedTexts.length > 0 && (
                <div style={{ marginTop: '12px', padding: '11px 12px', borderRadius: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.22)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ef4444', fontSize: '12px', fontWeight: 700 }}>
                    <AlertCircle size={14} /> {t('dub.failed_count')}: {failedTexts.length}
                  </div>
                  <p style={{ margin: '5px 0 8px', fontSize: '11.5px', color: textMuted, lineHeight: 1.45 }}>
                    {t('dub.failed_hint')}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', maxHeight: '76px', overflow: 'auto', marginBottom: '9px' }}>
                    {failedTexts.slice(0, 5).map((item, index) => (
                      <span key={`${item.text}-${index}`} style={{ fontSize: '11px', color: isDark ? '#fca5a5' : '#b91c1c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        • {item.text}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleRetryFailed}
                    disabled={generating}
                    style={{ ...ghostButton, width: '100%', padding: '8px 10px', color: '#ef4444', borderColor: 'rgba(239,68,68,0.3)' }}
                  >
                    <RotateCcw size={13} /> {t('dub.retry_failed')}
                  </button>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '12px', color: voiceReady ? '#10b981' : textMuted }}>
                {voiceReady ? <Check size={14} /> : <Mic size={14} />}
                {voiceReady ? t('dub.voice_ready') : t('dub.voice_hint')}
              </div>
            </div>

            <div style={card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: textPrimary, marginBottom: '14px' }}>
                <Subtitles size={18} color="#6366f1" /> {t('dub.subtitle_style')}
              </div>

              <label style={labelStyle}>{t('dub.font_size')}: {subtitleSize}</label>
              <input type="range" min="14" max="56" value={subtitleSize} onChange={(event) => setSubtitleSize(Number(event.target.value))} style={{ ...rangeStyle, marginBottom: '14px' }} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <label style={labelStyle}>{t('dub.text_color')}</label>
                  <input type="color" value={textColor} onChange={(event) => setTextColor(event.target.value)} style={{ width: '100%', height: '38px', borderRadius: '8px', border: `1px solid ${borderColor}`, background: inputBg, cursor: 'pointer', padding: '3px' }} />
                </div>
                <div>
                  <label style={labelStyle}>{t('dub.bg_color')}</label>
                  <input type="color" value={bgColor} onChange={(event) => setBgColor(event.target.value)} style={{ width: '100%', height: '38px', borderRadius: '8px', border: `1px solid ${borderColor}`, background: inputBg, cursor: 'pointer', padding: '3px' }} />
                </div>
              </div>

              <label style={labelStyle}>{t('dub.position')}</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                {[
                  { id: 'top', label: t('dub.position_top'), x: 50, y: 14 },
                  { id: 'middle', label: t('dub.position_middle'), x: 50, y: 50 },
                  { id: 'bottom', label: t('dub.position_bottom'), x: 50, y: 84 },
                ].map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setPosition(preset.id)
                      setSubtitleX(preset.x)
                      setSubtitleY(preset.y)
                    }}
                    style={{
                      flex: 1,
                      padding: '9px 8px',
                      borderRadius: '9px',
                      border: `1px solid ${position === preset.id ? '#6366f1' : borderColor}`,
                      background: position === preset.id ? 'rgba(99,102,241,0.12)' : 'transparent',
                      color: position === preset.id ? '#6366f1' : textPrimary,
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <label style={labelStyle}>
                {t('dub.position_x')}: {Math.round(subtitleX)}%
              </label>
              <input
                type="range"
                min="4"
                max="96"
                step="1"
                value={subtitleX}
                onChange={(event) => { setSubtitleX(Number(event.target.value)); setPosition('custom') }}
                style={{ ...rangeStyle, marginBottom: '12px' }}
              />
              <label style={labelStyle}>
                {t('dub.position_y')}: {Math.round(subtitleY)}%
              </label>
              <input
                type="range"
                min="6"
                max="94"
                step="1"
                value={subtitleY}
                onChange={(event) => { setSubtitleY(Number(event.target.value)); setPosition('custom') }}
                style={rangeStyle}
              />
            </div>

            <div style={card}>
              <button
                type="button"
                onClick={handleExport}
                disabled={exporting || generating || !videoUrl || !cues.length}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  width: '100%',
                  padding: '14px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  background: exporting || generating || !videoUrl || !cues.length ? (isDark ? '#2d2d4a' : '#e5e7eb') : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: exporting || generating || !videoUrl || !cues.length ? (isDark ? '#6b7280' : '#9ca3af') : '#fff',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: exporting || generating || !videoUrl || !cues.length ? 'not-allowed' : 'pointer',
                  boxShadow: exporting || generating || !videoUrl || !cues.length ? 'none' : '0 8px 24px rgba(99,102,241,0.35)',
                }}
              >
                {exporting ? <><Loader size={18} className="spin" /> {t('dub.exporting_video')} {Math.round(exportProgress)}%</> : <><Download size={18} /> {t('dub.export_video')}</>}
              </button>
              {exporting && (
                <div style={{ width: '100%', height: '7px', borderRadius: '4px', background: isDark ? '#2d2d4a' : '#e5e7eb', overflow: 'hidden', marginTop: '10px' }}>
                  <div style={{ width: `${exportProgress}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #a855f7)', transition: 'width 0.2s linear' }} />
                </div>
              )}
              <p style={{ margin: '10px 0 0', fontSize: '12px', color: textMuted, lineHeight: 1.5 }}>{t('dub.render_hint')}</p>
            </div>
          </div>
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <style>{`
        @media (max-width: 900px) {
          .studio-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
