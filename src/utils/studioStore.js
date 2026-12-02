const DB_NAME = 'khoividev-studio'
const DB_VERSION = 1
const VIDEO_STORE = 'video'
const DRAFT_STORE = 'draft'
const DRAFT_KEY = 'current'

let dbPromise = null

function openDatabase() {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('IndexedDB unavailable'))
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(VIDEO_STORE)) db.createObjectStore(VIDEO_STORE)
      if (!db.objectStoreNames.contains(DRAFT_STORE)) db.createObjectStore(DRAFT_STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error || new Error('Cannot open studio database'))
  })

  return dbPromise
}

async function readValue(storeName, key) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly')
    const request = tx.objectStore(storeName).get(key)
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
}

async function writeValue(storeName, key, value) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite')
    tx.objectStore(storeName).put(value, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

async function deleteValue(storeName, key) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite')
    tx.objectStore(storeName).delete(key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function saveStudioVideo(blob, name, type) {
  if (!blob) return
  await writeValue(VIDEO_STORE, 'current', {
    blob,
    name: name || 'video',
    type: type || blob.type || 'video/mp4',
    savedAt: Date.now(),
  })
}

export async function loadStudioVideo() {
  try {
    return await readValue(VIDEO_STORE, 'current')
  } catch {
    return null
  }
}

export async function clearStudioVideo() {
  try {
    await deleteValue(VIDEO_STORE, 'current')
  } catch {
    // IndexedDB unavailable
  }
}

export async function saveStudioDraft(draft) {
  try {
    await writeValue(DRAFT_STORE, DRAFT_KEY, { ...draft, savedAt: Date.now() })
  } catch {
    // Quota exceeded or IndexedDB unavailable; the studio keeps working in memory.
  }
}

export async function loadStudioDraft() {
  try {
    return await readValue(DRAFT_STORE, DRAFT_KEY)
  } catch {
    return null
  }
}

export async function clearStudioDraft() {
  try {
    await deleteValue(DRAFT_STORE, DRAFT_KEY)
  } catch {
    // IndexedDB unavailable
  }
}

export async function clearStudioSession() {
  await Promise.all([clearStudioVideo(), clearStudioDraft()])
}
