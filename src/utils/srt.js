const TIME_TOKEN = /\d{1,2}:\d{2}:\d{2}[.,]\d{1,3}/g

export function normalizeText(input) {
  if (!input) return ''
  let text = String(input)
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')

  text = text.replace(/^\s*```[a-zA-Z0-9_-]*\s*\n?/, '')
  text = text.replace(/\n?```\s*$/, '')

  return text.trim()
}

export function normalizeTimeLine(line) {
  if (!line) return ''
  const tokens = String(line).match(TIME_TOKEN) || []
  if (tokens.length < 2) return ''
  const toComma = (t) => {
    const m = t.replace(',', '.').match(/^(\d{1,2}):(\d{2}):(\d{2})\.(\d{1,3})$/)
    if (!m) return t.replace('.', ',')
    return `${m[1].padStart(2, '0')}:${m[2]}:${m[3]},${m[4].padEnd(3, '0')}`
  }
  return `${toComma(tokens[0])} --> ${toComma(tokens[1])}`
}

export function isSRT(text) {
  return /-->/.test(normalizeText(text))
}

/** Convert an SRT timestamp (HH:MM:SS,mmm) to seconds, or null if invalid. */
export function timeToSeconds(value) {
  const m = String(value || '').trim().match(/^(\d{1,2}):(\d{2}):(\d{2})[.,](\d{1,3})$/)
  if (!m) return null
  const ms = Number(m[4].padEnd(3, '0'))
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + ms / 1000
}

/** Parse a cue timing line ("start --> end") into { start, end } seconds. */
export function parseCueRange(time) {
  if (!time) return null
  const [rawStart, rawEnd] = String(time).split('-->').map((s) => s.trim())
  const start = timeToSeconds(rawStart)
  const end = timeToSeconds(rawEnd)
  if (start == null || end == null || end <= start) return null
  return { start, end }
}

/** Find the subtitle entry active at the given time (seconds). */
export function cueAtTime(entries, time) {
  if (!Array.isArray(entries)) return null
  for (const entry of entries) {
    const range = parseCueRange(entry.time)
    if (range && time >= range.start && time < range.end) return entry
  }
  return null
}

export const SUPPORTED_EXTENSIONS = ['.srt', '.vtt', '.txt']

export function isValidFile(name) {
  if (!name || typeof name !== 'string') return false
  const lower = name.toLowerCase()
  return SUPPORTED_EXTENSIONS.some((ext) => lower.endsWith(ext))
}

/**
 * Parse SRT or WebVTT content into entries of { id, time, text }.
 * Tolerates malformed input: missing indexes, WEBVTT headers, cue settings,
 * markdown code fences and CRLF line endings.
 */
export function parseSRT(input) {
  const text = normalizeText(input)
  if (!text) return []

  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
  const entries = []

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter((l, i) => !(i === 0 && /^WEBVTT/i.test(l)))

    if (!lines.length) continue
    if (/^(NOTE|STYLE|REGION)\b/i.test(lines[0])) continue

    let cursor = 0
    let id = null

    if (/^\d+$/.test(lines[0])) {
      id = parseInt(lines[0], 10)
      cursor = 1
    }

    let timeIdx = -1
    for (let i = cursor; i < lines.length; i += 1) {
      if (lines[i].includes('-->')) {
        timeIdx = i
        break
      }
    }

    if (timeIdx === -1) {
      const fallbackText = lines.slice(cursor).join('\n').trim()
      if (fallbackText) {
        entries.push({ id: id ?? entries.length + 1, time: '', text: fallbackText })
      }
      continue
    }

    const time = normalizeTimeLine(lines[timeIdx])
    const body = lines.slice(timeIdx + 1).join('\n').trim()

    entries.push({
      id: id ?? entries.length + 1,
      time,
      text: body,
    })
  }

  return entries
}

export function formatSRT(entries) {
  if (!Array.isArray(entries)) return ''
  const normalized = entries
    .filter((e) => e && typeof e.text === 'string' && e.text.trim() !== '')
    .map((e, i) => ({
      id: i + 1,
      time: e.time || '00:00:00,000 --> 00:00:05,000',
      text: e.text.trim(),
    }))

  if (!normalized.length) return ''
  return `${normalized.map((e) => `${e.id}\n${e.time}\n${e.text}`).join('\n\n')}\n`
}

/**
 * Split subtitle entries into chunks whose serialized text stays under maxChars.
 * Keeps each chunk's original entries so timestamps/indexes can be restored.
 */
export function chunkEntries(entries, maxChars = 6000) {
  if (!Array.isArray(entries) || !entries.length) return []
  const safeMax = Math.max(200, maxChars)
  const chunks = []
  let current = []
  let size = 0

  for (const entry of entries) {
    const cost = formatSRT([entry]).length + 2
    if (current.length && size + cost > safeMax) {
      chunks.push(current)
      current = []
      size = 0
    }
    current.push(entry)
    size += cost
  }
  if (current.length) chunks.push(current)
  return chunks
}

export function hasTiming(entries) {
  return Array.isArray(entries) && entries.some((e) => !!e.time)
}

export function extractPlainText(entries) {
  if (!Array.isArray(entries)) return ''
  return entries
    .map((e) => (e && typeof e.text === 'string' ? e.text.trim() : ''))
    .filter(Boolean)
    .join('\n')
}

export default { normalizeText, normalizeTimeLine, isSRT, isValidFile, parseSRT, formatSRT, chunkEntries, hasTiming, extractPlainText, timeToSeconds, parseCueRange, cueAtTime }
