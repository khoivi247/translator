const API_ROOT = 'https://generativelanguage.googleapis.com/v1beta'
const MAX_CHUNK_CHARS = 420
const RETRY_DELAYS = [2000, 5000, 10000]

export const TTS_MODELS = [
  'gemini-2.5-flash-preview-tts',
  'gemini-2.5-flash-tts',
  'gemini-3.5-flash-tts',
]

export const VOICE_OPTIONS = [
  { id: 'Kore', labelVi: 'Nữ - tự nhiên', labelEn: 'Female - natural' },
  { id: 'Aoede', labelVi: 'Nữ - nhẹ nhàng', labelEn: 'Female - soft' },
  { id: 'Leda', labelVi: 'Nữ - trẻ trung', labelEn: 'Female - youthful' },
  { id: 'Puck', labelVi: 'Nam - tự nhiên', labelEn: 'Male - natural' },
  { id: 'Charon', labelVi: 'Nam - trầm', labelEn: 'Male - deep' },
  { id: 'Fenrir', labelVi: 'Nam - mạnh', labelEn: 'Male - strong' },
  { id: 'Orus', labelVi: 'Nam - rõ ràng', labelEn: 'Male - clear' },
  { id: 'Zephyr', labelVi: 'Nữ - trong', labelEn: 'Female - bright' },
]

export function ttsKey(voice, text) {
  return `${voice}::${text.trim()}`
}

export function getApiKey() {
  const envKey = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_GEMINI_API_KEY : ''
  return (envKey || '').trim()
}

export function sanitizeSpeechText(text) {
  return String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[♪♫♬]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Aborted'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener?.('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      reject(new Error('Aborted'))
    }
    signal?.addEventListener?.('abort', onAbort, { once: true })
  })
}

function base64ToBytes(base64) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function pcm16ToAudioBuffer(bytes, sampleRate, audioCtx) {
  const frames = Math.floor(bytes.length / 2)
  const buffer = audioCtx.createBuffer(1, frames, sampleRate)
  const channel = buffer.getChannelData(0)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  for (let i = 0; i < frames; i += 1) {
    channel[i] = view.getInt16(i * 2, true) / 32768
  }
  return buffer
}

async function inlineAudioToBuffer(inlineData, audioCtx) {
  const bytes = base64ToBytes(inlineData.data)
  const mime = inlineData.mimeType || ''
  if (/L16/i.test(mime)) {
    const rateMatch = mime.match(/rate=(\d+)/i)
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000
    return pcm16ToAudioBuffer(bytes, sampleRate, audioCtx)
  }
  const copy = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  return audioCtx.decodeAudioData(copy)
}

function joinAudioBuffers(buffers, audioCtx) {
  if (!buffers.length) return null
  if (buffers.length === 1) return buffers[0]

  const channels = Math.max(...buffers.map((buffer) => buffer.numberOfChannels))
  const sampleRate = buffers[0].sampleRate
  const totalLength = buffers.reduce((sum, buffer) => sum + buffer.length, 0)
  const output = audioCtx.createBuffer(channels, totalLength, sampleRate)

  for (let channelIndex = 0; channelIndex < channels; channelIndex += 1) {
    const target = output.getChannelData(channelIndex)
    let offset = 0
    buffers.forEach((buffer) => {
      const source = buffer.getChannelData(Math.min(channelIndex, buffer.numberOfChannels - 1))
      target.set(source, offset)
      offset += source.length
    })
  }

  return output
}

function splitSpeechText(text) {
  const clean = sanitizeSpeechText(text)
  if (!clean) return []
  if (clean.length <= MAX_CHUNK_CHARS) return [clean]

  const sentences = clean.match(/[^.!?…]+[.!?…]*\s*/g) || [clean]
  const chunks = []
  let current = ''

  const pushCurrent = () => {
    if (current.trim()) chunks.push(current.trim())
    current = ''
  }

  sentences.forEach((sentence) => {
    const value = sentence.trim()
    if (!value) return
    if (value.length > MAX_CHUNK_CHARS) {
      pushCurrent()
      const words = value.split(/\s+/)
      let part = ''
      words.forEach((word) => {
        if (`${part} ${word}`.trim().length > MAX_CHUNK_CHARS && part) {
          chunks.push(part.trim())
          part = word
        } else {
          part = `${part} ${word}`.trim()
        }
      })
      if (part) chunks.push(part.trim())
      return
    }
    if (`${current} ${value}`.trim().length > MAX_CHUNK_CHARS) pushCurrent()
    current = `${current} ${value}`.trim()
  })
  pushCurrent()

  return chunks.length ? chunks : [clean]
}

function silentBuffer(audioCtx, seconds = 0.45) {
  const frames = Math.max(1, Math.round(audioCtx.sampleRate * seconds))
  return audioCtx.createBuffer(1, frames, audioCtx.sampleRate)
}

function shouldRetry(error) {
  if (!error) return false
  if (error.message === 'Aborted') return false
  if (!error.status) return true
  return error.status === 408 || error.status === 429 || error.status >= 500
}

/**
 * Synthesize a single chunk of speech with Gemini TTS.
 * Tries every available model before throwing the last error.
 */
export async function synthesizeSpeech(text, voice, audioCtx, options = {}) {
  const clean = sanitizeSpeechText(text)
  if (!clean) throw new Error('Empty text')
  if (!audioCtx) throw new Error('AudioContext is required')

  const apiKey = options.apiKey || getApiKey()
  if (!apiKey) throw new Error('Missing VITE_GEMINI_API_KEY')

  const models = options.models || TTS_MODELS
  let lastError = null

  for (const model of models) {
    if (options.signal?.aborted) throw new Error('Aborted')
    try {
      const res = await fetch(`${API_ROOT}/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: options.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: clean }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
            },
          },
        }),
      })

      if (!res.ok) {
        const body = await res.text().catch(() => '')
        const error = new Error(`${model}: ${res.status} ${body.slice(0, 220)}`)
        error.status = res.status
        const retryAfter = Number(res.headers.get('retry-after'))
        if (Number.isFinite(retryAfter) && retryAfter > 0) error.retryAfter = retryAfter
        throw error
      }

      const data = await res.json()
      const parts = data?.candidates?.[0]?.content?.parts || []
      const inlineData = parts.find((part) => part.inlineData)?.inlineData
      if (!inlineData?.data) throw new Error(`${model}: no audio returned`)

      const buffer = await inlineAudioToBuffer(inlineData, audioCtx)
      return { buffer, model, mimeType: inlineData.mimeType || '' }
    } catch (err) {
      lastError = err
      if (options.signal?.aborted) break
    }
  }

  throw lastError || new Error('TTS failed')
}

async function synthesizeWithRetry(text, voice, audioCtx, options = {}) {
  const clean = sanitizeSpeechText(text)
  if (!clean) {
    return { buffer: silentBuffer(audioCtx), model: 'silent', mimeType: 'audio/silence', silent: true }
  }

  const chunks = splitSpeechText(clean)
  const buffers = []
  let model = ''

  for (const chunk of chunks) {
    let attempt = 0
    let lastError = null
    while (attempt <= RETRY_DELAYS.length) {
      if (options.signal?.aborted) throw new Error('Aborted')
      try {
        const value = await synthesizeSpeech(chunk, voice, audioCtx, options)
        buffers.push(value.buffer)
        model = value.model
        lastError = null
        break
      } catch (err) {
        lastError = err
        if (!shouldRetry(err) || attempt >= RETRY_DELAYS.length) break
        const delay = (err.retryAfter ? err.retryAfter * 1000 : RETRY_DELAYS[attempt])
        attempt += 1
        options.onRetry?.(text, attempt, delay, err)
        await sleep(delay, options.signal)
      }
    }
    if (lastError) throw lastError
  }

  return {
    buffer: joinAudioBuffers(buffers, audioCtx),
    model,
    mimeType: 'audio/wav',
  }
}

/**
 * Generate speech for a list of unique texts with limited concurrency.
 * Failed lines are isolated, retried, and returned for a manual retry pass.
 * Returns { results: Map<text, { buffer, model }>, errors: [{ text, error }] }.
 */
export async function generateVoiceovers(texts, options) {
  const unique = [...new Set((texts || []).map((t) => String(t || '').trim()).filter(Boolean))]
  const voice = options.voice
  const audioCtx = options.audioCtx
  const cache = options.cache || new Map()
  const concurrency = Math.max(1, options.concurrency || 2)
  const pauseMs = Math.max(0, options.pauseMs ?? 350)
  const apiKey = options.apiKey || getApiKey()

  const results = new Map()
  const errors = []
  let done = 0

  const pending = unique.filter((text) => {
    const key = ttsKey(voice, text)
    if (cache.has(key)) {
      results.set(text, cache.get(key))
      done += 1
      return false
    }
    return true
  })
  options.onProgress?.(done, unique.length)

  let cursor = 0
  async function worker() {
    while (cursor < pending.length) {
      if (options.signal?.aborted) return
      const text = pending[cursor]
      cursor += 1
      try {
        const value = await synthesizeWithRetry(text, voice, audioCtx, {
          apiKey,
          signal: options.signal,
          onRetry: options.onRetry,
        })
        cache.set(ttsKey(voice, text), value)
        results.set(text, value)
      } catch (err) {
        errors.push({ text, error: err, message: err?.message || 'TTS failed' })
      } finally {
        done += 1
        options.onProgress?.(done, unique.length)
        if (pauseMs && cursor < pending.length && !options.signal?.aborted) {
          await sleep(pauseMs, options.signal).catch(() => {})
        }
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, pending.length) }, () => worker())
  await Promise.all(workers)

  let retryList = errors.splice(0, errors.length)
  for (let pass = 0; pass < 2 && retryList.length && !options.signal?.aborted; pass += 1) {
    const remaining = []
    for (const entry of retryList) {
      if (options.signal?.aborted) break
      try {
        const value = await synthesizeWithRetry(entry.text, voice, audioCtx, {
          apiKey,
          signal: options.signal,
          onRetry: options.onRetry,
        })
        cache.set(ttsKey(voice, entry.text), value)
        results.set(entry.text, value)
      } catch (err) {
        remaining.push({ text: entry.text, error: err, message: err?.message || 'TTS failed' })
      }
      if (!options.signal?.aborted) await sleep(1200, options.signal).catch(() => {})
    }
    retryList = remaining
    if (retryList.length) await sleep(2000, options.signal).catch(() => {})
  }
  errors.push(...retryList)

  return { results, errors, total: unique.length }
}

export function readyCountFor(texts, voice, cache) {
  if (!cache) return 0
  return [...new Set((texts || []).map((t) => String(t || '').trim()).filter(Boolean))]
    .filter((text) => cache.has(ttsKey(voice, text))).length
}

export default {
  TTS_MODELS,
  VOICE_OPTIONS,
  getApiKey,
  sanitizeSpeechText,
  synthesizeSpeech,
  generateVoiceovers,
  ttsKey,
  readyCountFor,
}
