// IndexedDB 資料層
// 資料結構（每筆都有 id 與 updatedAt，之後做跨裝置同步時可直接用來比對）：
//   exercises: { id, name, createdAt, updatedAt }
//   workouts:  { id, startedAt, endedAt|null, note, updatedAt,
//                entries: [{ id, exerciseId, sets: [{ id, weight, unit, reps, completedAt, restSec|null }] }] }
//   locations: { id, name, createdAt, updatedAt }   （v2 新增；workouts 多一個 locationId|null）
//   settings:  { key, value }
const DB = (() => {
  const NAME = 'fitness-tracker';
  const VERSION = 2; // v2：新增 locations
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') return reject(new Error('no indexedDB'));
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('exercises')) db.createObjectStore('exercises', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('workouts')) {
          const s = db.createObjectStore('workouts', { keyPath: 'id' });
          s.createIndex('startedAt', 'startedAt');
        }
        if (!db.objectStoreNames.contains('locations')) db.createObjectStore('locations', { keyPath: 'id' });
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

  // 瀏覽器不給用 IndexedDB 時（例如某些內嵌預覽），改存在記憶體，關掉頁面就會消失
  const mem = { exercises: new Map(), workouts: new Map(), locations: new Map(), settings: new Map() };
  const memKey = { exercises: 'id', workouts: 'id', locations: 'id', settings: 'key' };
  let memoryMode = false;
  async function run(store, mode, idbFn, memFn) {
    if (!memoryMode) {
      try { return await tx(store, mode, idbFn); } catch (e) { console.warn('IndexedDB 無法使用，改用記憶體', e); memoryMode = true; }
    }
    return memFn(mem[store]);
  }
  const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

  return {
    get memoryMode() { return memoryMode; },
    getAll: (store) => run(store, 'readonly', (s) => req2p(s.getAll()), (m) => [...m.values()].map(clone)),
    get: (store, key) => run(store, 'readonly', (s) => req2p(s.get(key)), (m) => clone(m.get(key))),
    put: (store, obj) => run(store, 'readwrite', (s) => req2p(s.put(obj)), (m) => { m.set(obj[memKey[store]], clone(obj)); }),
    del: (store, key) => run(store, 'readwrite', (s) => req2p(s.delete(key)), (m) => { m.delete(key); }),
    clear: (store) => run(store, 'readwrite', (s) => req2p(s.clear()), (m) => { m.clear(); }),
    async getSetting(key, fallback) {
      const r = await this.get('settings', key);
      return r ? r.value : fallback;
    },
    setSetting(key, value) { return this.put('settings', { key, value }); },
  };
})();
