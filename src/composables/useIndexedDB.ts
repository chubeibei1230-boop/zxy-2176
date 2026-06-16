import type { GameRecord } from '@/types'

const DB_NAME = 'LibrarySortDB'
const DB_VERSION = 1
const STORE_NAME = 'game_records'
const MAX_RECORDS = 10

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        })
        store.createIndex('mode', 'mode', { unique: false })
        store.createIndex('date', 'date', { unique: false })
        store.createIndex('score', 'score', { unique: false })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function trimToMaxRecords(db: IDBDatabase, max: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const countReq = store.count()
    countReq.onsuccess = () => {
      const total = countReq.result
      if (total <= max) {
        resolve()
        return
      }
      const toDelete = total - max
      const getAllReq = store.getAll()
      getAllReq.onsuccess = () => {
        const allRecords = (getAllReq.result as GameRecord[]).sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )
        const oldRecords = allRecords.slice(max)
        let deleted = 0
        for (const rec of oldRecords) {
          const delReq = store.delete(rec.id!)
          delReq.onsuccess = () => {
            deleted++
            if (deleted >= toDelete) resolve()
          }
          delReq.onerror = () => reject(delReq.error)
        }
        if (oldRecords.length === 0) resolve()
      }
      getAllReq.onerror = () => reject(getAllReq.error)
    }
    countReq.onerror = () => reject(countReq.error)
  })
}

export async function saveGameRecord(record: Omit<GameRecord, 'id'>): Promise<number> {
  const db = await openDB()
  const id = await new Promise<number>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const request = store.add(record)
    request.onsuccess = () => resolve(request.result as number)
    request.onerror = () => reject(request.error)
  })
  await trimToMaxRecords(db, MAX_RECORDS)
  return id
}

export async function getRecentRecords(limit: number = 10): Promise<GameRecord[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.getAll()
    request.onsuccess = () => {
      const records = (request.result as GameRecord[])
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, limit)
      resolve(records)
    }
    request.onerror = () => reject(request.error)
  })
}

export async function clearAllRecords(): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const request = store.clear()
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export function useIndexedDB() {
  return {
    saveGameRecord,
    getRecentRecords,
    clearAllRecords,
  }
}
