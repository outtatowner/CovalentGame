export interface DBStoredSong {
  id: string;
  title: string;
  fileName: string;
  data: Blob;
  addedAt: number;
}

const DB_NAME = 'CovalentMusicDB';
const DB_VERSION = 1;
const STORE_NAME = 'user_songs';

export function initMusicDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this environment.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

export async function saveUserSong(song: DBStoredSong): Promise<void> {
  const db = await initMusicDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(song);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

export async function getUserSongs(): Promise<DBStoredSong[]> {
  try {
    const db = await initMusicDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  } catch (e) {
    return [];
  }
}

export async function deleteUserSong(id: string): Promise<void> {
  const db = await initMusicDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}
