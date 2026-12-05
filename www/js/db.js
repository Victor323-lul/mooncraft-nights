// Base de datos de perfiles: IndexedDB local (offline) + sincronización con servidor SQLite opcional
(function () {
  // ---- SHA-256 en JS puro (funciona en file://, USB y Android WebView sin depender de crypto.subtle) ----
  function sha256(ascii) {
    const rr = (v, a) => (v >>> a) | (v << (32 - a));
    const maxWord = Math.pow(2, 32);
    let result = '';
    const words = [];
    const bytes = unescape(encodeURIComponent(ascii));
    const bitLen = bytes.length * 8;
    const hash = [], k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let c = 2; primeCounter < 64; c++) {
      if (!isComposite[c]) {
        for (let i = 0; i < 313; i += c) isComposite[i] = c;
        hash[primeCounter] = (Math.pow(c, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(c, 1 / 3) * maxWord) | 0;
      }
    }
    let str = bytes + '\x80';
    while (str.length % 64 - 56) str += '\x00';
    for (let i = 0; i < str.length; i++) {
      words[i >> 2] |= str.charCodeAt(i) << ((3 - i) % 4) * 8;
    }
    words[words.length] = (bitLen / maxWord) | 0;
    words[words.length] = bitLen;
    let h = hash.slice(0, 8);
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16);
      const old = h;
      h = h.slice(0, 8);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = h[0], e = h[4];
        const t1 = h[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & h[5]) ^ (~e & h[6])) + k[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] +
            (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
        h = [(t1 + t2) | 0].concat(h);
        h[4] = (h[4] + t1) | 0;
        h.length = 8;
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + old[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (h[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  const DB_NAME = 'mooncraft_db';
  const DB_VERSION = 2;

  function emptyStats() {
    return {
      nightsSurvived: 0,
      bestDay: 1,
      animatronicsDefeated: 0,
      bossesDefeated: 0,
      deaths: 0,
      blocksMined: 0,
      moonBuxEarned: 0,
      itemsBought: 0,
      timePlayed: 0
    };
  }

  function scoreOf(stats) {
    if (!stats) return 0;
    return stats.nightsSurvived * 100 + stats.animatronicsDefeated * 10 +
      stats.bossesDefeated * 60 + Math.floor(stats.moonBuxEarned / 10) + Math.floor(stats.blocksMined / 5);
  }

  class ProfileDB {
    constructor() {
      this.db = null;
      this.memory = null; // respaldo en memoria si IndexedDB no está disponible
      this.serverStatus = 'off'; // off | ok | error
      this.lastSyncMsg = '';
    }

    normalize(name) {
      return String(name || '').trim().toLowerCase();
    }

    pinHash(username, pin) {
      return sha256('mooncraft:' + this.normalize(username) + ':' + String(pin));
    }

    open() {
      if (this.db || this.memory) return Promise.resolve();
      return new Promise((resolve) => {
        if (!window.indexedDB) {
          this.memory = { profiles: new Map(), saves: new Map(), music: new Map() };
          return resolve();
        }
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('saves')) db.createObjectStore('saves', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('music')) db.createObjectStore('music', { keyPath: 'id' });
        };
        req.onsuccess = () => { this.db = req.result; resolve(); };
        req.onerror = () => {
          console.warn('IndexedDB no disponible, usando memoria');
          this.memory = { profiles: new Map(), saves: new Map(), music: new Map() };
          resolve();
        };
      });
    }

    _tx(store, mode, fn) {
      if (this.memory) {
        return Promise.resolve(fn(null, this.memory[store]));
      }
      return new Promise((resolve, reject) => {
        const tx = this.db.transaction(store, mode);
        const os = tx.objectStore(store);
        let out;
        const r = fn(os, null);
        if (r && 'onsuccess' in r) {
          r.onsuccess = () => { out = r.result; };
        }
        tx.oncomplete = () => resolve(out);
        tx.onerror = () => reject(tx.error);
      });
    }

    async get(store, id) {
      await this.open();
      return this._tx(store, 'readonly', (os, mem) => mem ? mem.get(id) : os.get(id));
    }

    async put(store, obj) {
      await this.open();
      return this._tx(store, 'readwrite', (os, mem) => mem ? mem.set(obj.id, obj) : os.put(obj));
    }

    async del(store, id) {
      await this.open();
      return this._tx(store, 'readwrite', (os, mem) => mem ? mem.delete(id) : os.delete(id));
    }

    async all(store) {
      await this.open();
      return this._tx(store, 'readonly', (os, mem) => mem ? Array.from(mem.values()) : os.getAll());
    }

    // ---------- PERFILES ----------
    async listProfiles() {
      const list = (await this.all('profiles')) || [];
      return list.sort((a, b) => (b.lastLogin || 0) - (a.lastLogin || 0));
    }

    async createProfile(username, pin, starterSkin) {
      const name = String(username || '').trim();
      if (!/^[A-Za-z0-9_áéíóúÁÉÍÓÚñÑ]{3,16}$/.test(name)) {
        throw new Error('El nombre debe tener 3-16 letras, números o _');
      }
      if (!/^\d{4,8}$/.test(String(pin))) {
        throw new Error('El PIN debe tener de 4 a 8 números');
      }
      const id = this.normalize(name);
      if (await this.get('profiles', id)) throw new Error('Ese nombre ya existe en este dispositivo');

      // Revisar si ya existe en el servidor (nombre ocupado)
      if (this.getServerUrl()) {
        try {
          const r = await this.api('/api/exists?u=' + encodeURIComponent(id), null, 2500);
          if (r && r.exists) throw new Error('Ese nombre ya está registrado en el servidor. Usa "Entrar con cuenta del servidor".');
        } catch (e) {
          if (e.message.indexOf('servidor') >= 0 && e.message.indexOf('registrado') >= 0) throw e;
        }
      }

      const now = Date.now();
      const profile = {
        id,
        username: name,
        pinHash: this.pinHash(id, pin),
        starterSkin: starterSkin || 'skin_steve_mj',
        createdAt: now,
        updatedAt: now,
        lastLogin: now,
        stats: emptyStats()
      };
      await this.put('profiles', profile);
      this.syncProfile(id).catch(() => {});
      return profile;
    }

    async login(username, pin) {
      const id = this.normalize(username);
      const p = await this.get('profiles', id);
      if (!p) throw new Error('Perfil no encontrado');
      if (p.pinHash !== this.pinHash(id, pin)) throw new Error('PIN incorrecto');
      p.lastLogin = Date.now();
      await this.put('profiles', p);
      localStorage.setItem('mooncraft_session', id);
      return p;
    }

    logout() {
      localStorage.removeItem('mooncraft_session');
    }

    async deleteProfile(id, pin) {
      const p = await this.get('profiles', id);
      if (!p) return;
      if (p.pinHash !== this.pinHash(id, pin)) throw new Error('PIN incorrecto');
      await this.del('profiles', id);
      await this.del('saves', id);
      // Borrar también las canciones guardadas de este perfil
      const songs = await this.listMusic(id);
      for (const s of songs) await this.del('music', s.id);
    }

    async updateProfile(profile) {
      profile.updatedAt = Date.now();
      await this.put('profiles', profile);
    }

    // ---------- PARTIDAS GUARDADAS ----------
    async saveGame(id, data) {
      await this.put('saves', { id, data, updatedAt: Date.now() });
    }

    async loadGame(id) {
      const s = await this.get('saves', id);
      return s ? s.data : null;
    }

    async hasSave(id) {
      return !!(await this.get('saves', id));
    }

    // ---------- BIBLIOTECA DE MÚSICA GUARDADA POR PERFIL (APK / NAVEGADOR SIN INTERNET) ----------
    async listMusic(profileId) {
      if (!profileId) return [];
      const list = (await this.all('music')) || [];
      return list
        .filter(a => a.profileId === profileId)
        .sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    }

    async addMusic(profileId, name, blob) {
      const item = {
        id: 'trk_' + profileId + '_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
        profileId,
        name: String(name || 'Canción').replace(/\.[^.]+$/, ''),
        blob,
        addedAt: Date.now()
      };
      await this.put('music', item);
      return item;
    }

    async deleteMusic(id) {
      await this.del('music', id);
    }

    // ---------- SERVIDOR (SQLite / Render Online) ----------
    getServerUrl() {
      const saved = localStorage.getItem('mooncraft_server');
      if (saved !== null) return saved;
      // Si el juego se abrió desde el propio servidor, usarlo automáticamente
      if (location.protocol === 'http:' || location.protocol === 'https:') return location.origin;
      // En el APK / USB: conectar por defecto al servidor oficial en Render!
      return 'https://mooncraft-nights.onrender.com';
    }

    setServerUrl(url) {
      let u = String(url || '').trim().replace(/\/+$/, '');
      if (u && !/^https?:\/\//.test(u)) u = 'http://' + u;
      if (u && !/:\d+$/.test(u) && !/^https:/.test(u)) u += ':8765';
      localStorage.setItem('mooncraft_server', u);
      return u;
    }

    async api(path, body, timeoutMs = 5000) {
      const base = this.getServerUrl();
      if (!base) throw new Error('Sin servidor configurado');
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = setTimeout(() => ctrl && ctrl.abort(), timeoutMs);
      try {
        const res = await fetch(base + path, {
          method: body ? 'POST' : 'GET',
          headers: body ? { 'Content-Type': 'text/plain' } : undefined, // text/plain evita preflight CORS
          body: body ? JSON.stringify(body) : undefined,
          signal: ctrl ? ctrl.signal : undefined
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || ('Error ' + res.status));
        return json;
      } finally {
        clearTimeout(timer);
      }
    }

    async ping() {
      try {
        await this.api('/api/ping', null, 6000);
        this.serverStatus = 'ok';
      } catch (e) {
        this.serverStatus = this.getServerUrl() ? 'error' : 'off';
      }
      return this.serverStatus;
    }

    // Sincroniza perfil + partida: gana la versión más reciente
    async syncProfile(id) {
      if (!this.getServerUrl()) { this.serverStatus = 'off'; return 'off'; }
      const profile = await this.get('profiles', id);
      if (!profile) return 'none';
      const save = await this.get('saves', id);
      try {
        const res = await this.api('/api/sync', {
          id,
          username: profile.username,
          pinHash: profile.pinHash,
          profile: {
            starterSkin: profile.starterSkin,
            createdAt: profile.createdAt,
            updatedAt: profile.updatedAt,
            stats: profile.stats
          },
          save: save ? save.data : null,
          saveUpdatedAt: save ? save.updatedAt : 0
        });
        if (res.profile && res.profile.updatedAt > profile.updatedAt) {
          Object.assign(profile, res.profile);
          await this.put('profiles', profile);
        }
        if (res.save && res.saveUpdatedAt > (save ? save.updatedAt : 0)) {
          await this.put('saves', { id, data: res.save, updatedAt: res.saveUpdatedAt });
        }
        this.serverStatus = 'ok';
        this.lastSyncMsg = 'Sincronizado ' + new Date().toLocaleTimeString();
        return res.pulled ? 'pulled' : 'ok';
      } catch (e) {
        this.serverStatus = 'error';
        this.lastSyncMsg = e.message;
        if (/PIN/.test(e.message)) throw e;
        return 'error';
      }
    }

    // Descarga una cuenta existente del servidor a este dispositivo
    async loginFromServer(username, pin) {
      const id = this.normalize(username);
      const pinHash = this.pinHash(id, pin);
      const res = await this.api('/api/login', { id, pinHash });
      const now = Date.now();
      const profile = Object.assign({
        id,
        username: res.username,
        pinHash,
        starterSkin: 'skin_steve_mj',
        createdAt: now,
        stats: emptyStats()
      }, res.profile || {}, { id, username: res.username, pinHash, lastLogin: now });
      await this.put('profiles', profile);
      if (res.save) await this.put('saves', { id, data: res.save, updatedAt: res.saveUpdatedAt || now });
      localStorage.setItem('mooncraft_session', id);
      this.serverStatus = 'ok';
      return profile;
    }

    async leaderboardLocal() {
      const list = await this.listProfiles();
      return list.map(p => ({ username: (p.clan ? `[${p.clan}] ` : '') + p.username, stats: p.stats, score: scoreOf(p.stats) }))
        .sort((a, b) => b.score - a.score);
    }

    async leaderboardServer() {
      const res = await this.api('/api/leaderboard', null, 4000);
      return (res.players || []).map(p => ({ username: p.username, stats: p.stats, score: scoreOf(p.stats) }))
        .sort((a, b) => b.score - a.score);
    }
  }

  window.sha256 = sha256;
  window.emptyStats = emptyStats;
  window.scoreOf = scoreOf;
  window.profileDB = new ProfileDB();
})();
