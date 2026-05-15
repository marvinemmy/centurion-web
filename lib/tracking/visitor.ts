'use client'

// Multi-layer visitor identification
// Layer order: HTTP cookie → IndexedDB → localStorage → generate new
// The HTTP cookie is set server-side via /api/_id (Max-Age 13 months, SameSite=Lax)

const COOKIE_NAME   = '_vid'
const LS_KEY        = '_vid_ls'
const IDB_DB        = 'tracking_db'
const IDB_STORE     = 'visitor'
const IDB_KEY       = 'visitorId'

// ── UUID v4 ───────────────────────────────────────────────────────────────────

export function uuidv4(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

// ── Cookie read ───────────────────────────────────────────────────────────────

export function readCookieVid(): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`))
  return m ? m[1] : null
}

// ── localStorage ─────────────────────────────────────────────────────────────

function readLsVid(): string | null {
  try { return localStorage.getItem(LS_KEY) }
  catch { return null }
}

function writeLsVid(id: string): void {
  try { localStorage.setItem(LS_KEY, id) } catch { /* quota or private mode */ }
}

// ── IndexedDB ─────────────────────────────────────────────────────────────────

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_DB, 1)
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror   = () => reject(req.error)
  })
}

async function readIdbVid(): Promise<string | null> {
  try {
    const db  = await openIdb()
    return new Promise((resolve, reject) => {
      const tx  = db.transaction(IDB_STORE, 'readonly')
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY)
      req.onsuccess = () => resolve((req.result as string | undefined) ?? null)
      req.onerror   = () => reject(req.error)
    })
  } catch { return null }
}

async function writeIdbVid(id: string): Promise<void> {
  try {
    const db = await openIdb()
    await new Promise<void>((resolve, reject) => {
      const tx  = db.transaction(IDB_STORE, 'readwrite')
      const req = tx.objectStore(IDB_STORE).put(id, IDB_KEY)
      req.onsuccess = () => resolve()
      req.onerror   = () => reject(req.error)
    })
  } catch { /* silent */ }
}

// ── Public API ────────────────────────────────────────────────────────────────

let _cachedVid: string | null = null

/**
 * Returns a stable visitor ID, initialising all storage layers on first call.
 * Always synchronises to /api/_id so the server-side HTTP cookie is refreshed.
 */
export async function getVisitorId(): Promise<string> {
  if (_cachedVid) return _cachedVid

  // 1 — HTTP cookie (server-set, most durable)
  const fromCookie = readCookieVid()
  if (fromCookie) {
    _cachedVid = fromCookie
    writeLsVid(fromCookie)
    writeIdbVid(fromCookie)
    return fromCookie
  }

  // 2 — IndexedDB (survives localStorage purges)
  const fromIdb = await readIdbVid()
  if (fromIdb) {
    _cachedVid = fromIdb
    writeLsVid(fromIdb)
    await syncWithServer(fromIdb)
    return fromIdb
  }

  // 3 — localStorage
  const fromLs = readLsVid()
  if (fromLs) {
    _cachedVid = fromLs
    writeIdbVid(fromLs)
    await syncWithServer(fromLs)
    return fromLs
  }

  // 4 — Generate new, persist everywhere
  const fresh = uuidv4()
  _cachedVid = fresh
  writeLsVid(fresh)
  writeIdbVid(fresh)
  await syncWithServer(fresh)
  return fresh
}

/**
 * Call /api/_id to:
 *  - Set / refresh the HTTP-only-false server-side cookie
 *  - Upsert the visitor row in Postgres
 */
async function syncWithServer(visitorId: string): Promise<void> {
  try {
    await fetch('/api/_id', {
      method:      'POST',
      credentials: 'same-origin',
      headers:     { 'Content-Type': 'application/json' },
      body:         JSON.stringify({ visitorId }),
      // keepalive so it survives page unload
      keepalive: true,
    })
  } catch { /* network errors are non-fatal */ }
}

/**
 * Called after successful login/register to link visitor → user.
 */
export async function reconcileVisitorToUser(userId: string): Promise<void> {
  const visitorId = await getVisitorId()
  try {
    await fetch('/api/_id', {
      method:      'POST',
      credentials: 'same-origin',
      headers:     { 'Content-Type': 'application/json' },
      body:         JSON.stringify({ visitorId, userId }),
      keepalive: true,
    })
  } catch { /* non-fatal */ }
}
