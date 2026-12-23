// Cache only public release metadata. A per-origin key protects against edits
// to localStorage alone. Code running with page privileges can still use it.
import { CACHE_PREFIX as prefix } from './release-shared'
const encoder = new TextEncoder()
let keyPromise: Promise<CryptoKey> | undefined

async function openKey(): Promise<CryptoKey> {
  const candidate = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('unplatform.live', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('keys')
    open.onerror = open.onblocked = () => reject(new Error('Key storage unavailable'))
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('keys', 'readwrite')
      const store = tx.objectStore('keys')
      const read = store.get('v1')
      read.onsuccess = () => {
        if (!read.result) store.put(candidate, 'v1')
      }
      tx.oncomplete = () => resolve(read.result ?? candidate)
      tx.onabort = () => reject(tx.error)
      db.close()
    }
  })
}

function key() {
  return keyPromise ??= openKey()
}

function encode(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

export async function saveLive(part: string, value: unknown): Promise<void> {
  try {
    const name = prefix + part
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const data = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(name) },
      await key(), encoder.encode(JSON.stringify(value)),
    )
    localStorage.setItem(name, encode(iv) + encode(new Uint8Array(data)))
  } catch {
    // Private mode, unavailable crypto or a full quota must not block live data.
  }
}

export async function readLive(part: string): Promise<unknown> {
  try {
    const name = prefix + part
    const raw = localStorage.getItem(name)
    if (!raw || raw.length > 2_000_000) return null
    const bytes = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))
    const data = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: encoder.encode(name) },
      await key(), bytes.slice(12),
    )
    return JSON.parse(new TextDecoder().decode(data))
  } catch {
    return null
  }
}
