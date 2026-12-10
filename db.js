// IndexedDB 資料層
// 資料結構（每筆都有 id 與 updatedAt，之後做跨裝置同步時可直接用來比對）：
//   exercises: { id, name, createdAt, updatedAt }
//   workouts:  { id, startedAt, endedAt|null, note, updatedAt,
//                entries: [{ id, exerciseId, sets: [{ id, weight, unit, reps, completedAt, restSec|null }] }] }
//   settings:  { key, value }
const DB = (() => {
  const NAME = 'fitness-tracker';
  const VERSION = 1;
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('exercises')) db.createObjectStore('exercises', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('workouts')) {
          const s = db.createObjectStore('workouts', { keyPath: 'id' });
          s.createIndex('startedAt', 'startedAt');
        }
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  }

  function tx(store, mode, fn) {
    return open().then((db) => new Promise((resolve, reject) => {
      const t = db.transaction(store, mode);
      const s = t.objectStore(store);
      let result;
      Promise.resolve(fn(s)).then((r) => { result = r; });
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    }));
  }

  const req2p = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

  return {
    getAll: (store) => tx(store, 'readonly', (s) => req2p(s.getAll())),
    get: (store, key) => tx(store, 'readonly', (s) => req2p(s.get(key))),
    put: (store, obj) => tx(store, 'readwrite', (s) => req2p(s.put(obj))),
    del: (store, key) => tx(store, 'readwrite', (s) => req2p(s.delete(key))),
    clear: (store) => tx(store, 'readwrite', (s) => req2p(s.clear())),
    async getSetting(key, fallback) {
      const r = await this.get('settings', key);
      return r ? r.value : fallback;
    },
    setSetting(key, value) { return this.put('settings', { key, value }); },
  };
})();
