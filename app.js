(() => {
  'use strict';

  const SAVE_KEY = 'meadow_pony_save_v1';
  const UNDO_KEY = 'meadow_pony_undo_v1';
  const IDB_NAME = 'MeadowPonyDB';
  const IDB_STORE = 'saves';
  const CODE_PREFIX = 'PONY1:';

  // -------------------- BOND LEVELS & FLAIR DEFINITIONS --------------------
  const BOND_LEVELS = [
    { level: 1, xp: 0, title: 'Shy New Friend', nextHint: 'Wildflowers & Nuzzle' },
    { level: 2, xp: 50, title: 'Curious Companion', nextHint: 'Daisy Behind Ear' },
    { level: 3, xp: 130, title: 'Trusted Pal', nextHint: 'Golden Mane Ribbon & Butterflies' },
    { level: 4, xp: 240, title: 'Barn Bestie', nextHint: 'Quilted Pad, Lantern & Prance' },
    { level: 5, xp: 380, title: 'Meadow Sweetheart', nextHint: 'Wildflower Crown & Fireflies' },
    { level: 6, xp: 560, title: 'Kindred Spirit', nextHint: 'Coat Sparkles, Barn & Gentle Bow' },
    { level: 7, xp: 780, title: 'Golden Bond', nextHint: 'Tail Silk Bow & Shooting Stars' },
    { level: 8, xp: 1050, title: 'Heart Horse', nextHint: 'Heart Pad Crest & Halo' },
    { level: 9, xp: 1380, title: 'Soulmate Steed', nextHint: 'Starlight Crown & Aurora Sky' },
    { level: 10, xp: 1800, title: 'Forever Legend', nextHint: 'Maximum Forever Bond!' }
  ];

  const HORSE_FLAIR_ITEMS = [
    { id: 'daisy', level: 3, name: 'Daisy Behind Ear', desc: 'A sweet meadow daisy tucked behind her ear', emoji: '🌼', svgId: 'flair-daisy' },
    { id: 'maneRibbon', level: 4, name: 'Golden Mane Ribbon', desc: 'Soft coral & gold weave braided into her mane', emoji: '🎗️', svgId: 'flair-mane-ribbon' },
    { id: 'quiltedTrim', level: 5, name: 'Quilted Pad Trim', desc: 'Golden star accent & stitched saddle pad trim', emoji: '⭐', svgId: 'flair-quilted-trim' },
    { id: 'flowerCrown', level: 6, name: 'Wildflower Crown', desc: 'Delicate blossoms woven across her brow', emoji: '🌸', svgId: 'flair-flower-crown' },
    { id: 'sparkles', level: 7, name: 'Coat & Mane Sparkles', desc: 'Gentle golden shimmer twinkling in the twilight', emoji: '✨', svgId: 'flair-sparkles' },
    { id: 'tailBow', level: 8, name: 'Tail Silk Ribbon Bow', desc: 'A rose-pink satin bow tied neatly on her tail', emoji: '🎀', svgId: 'flair-tail-bow' },
    { id: 'heartCrest', level: 9, name: 'Heart Crest Saddle Pad', desc: 'An embroidered rose-heart emblem on her pad', emoji: '💖', svgId: 'flair-heart-crest' },
    { id: 'heartHalo', level: 9, name: 'Rose-Gold Heart Halo', desc: 'A warm glowing heart floating softly above', emoji: '💗', svgId: 'flair-heart-halo' },
    { id: 'starlightCrown', level: 10, name: 'Starlight Crown', desc: 'A shimmering golden tiara for a Forever Legend', emoji: '👑', svgId: 'flair-starlight-crown' }
  ];

  const PASTURE_UPGRADES = [
    { id: 'wildflowers', level: 2, name: 'Meadow Wildflowers', desc: 'Daisies & buttercups blooming in the grass', emoji: '🌼', svgId: 'pasture-wildflowers' },
    { id: 'butterflies', level: 4, name: 'Pasture Butterflies', desc: 'Pastel butterflies fluttering across the meadow', emoji: '🦋', svgId: 'pasture-butterflies' },
    { id: 'lantern', level: 5, name: 'Cozy Fence Lantern', desc: 'A warm glowing lantern on the pasture fence', emoji: '🏮', svgId: 'pasture-lantern' },
    { id: 'fireflies', level: 6, name: 'Twilight Fireflies', desc: 'Soft golden fireflies drifting at dusk', emoji: '✨', svgId: 'pasture-fireflies' },
    { id: 'barn', level: 7, name: 'Distant Red Barn', desc: 'A cozy wooden barn tucked on the far hill', emoji: '🏡', svgId: 'pasture-barn' },
    { id: 'shootingStars', level: 8, name: 'Shooting Stars', desc: 'Wishing stars gliding across the twilight sky', emoji: '🌠', svgId: 'shooting-star-layer' },
    { id: 'aurora', level: 10, name: 'Aurora Twilight Sky', desc: 'Dreamy pastel ribbons glowing above the hills', emoji: '🌌', svgId: 'aurora-layer' }
  ];

  const TRICK_UNLOCKS = {
    nuzzle: 2,
    prance: 5,
    bow: 7
  };

  // -------------------- APPEARANCE PRESETS --------------------
  const COAT_PRESETS = [
    { id: 'chestnut', label: 'Chestnut', color: '#BA6D32', shadow: '#8F4E1E', marking: null },
    { id: 'palomino', label: 'Palomino', color: '#D89E52', shadow: '#B07B34', marking: null },
    { id: 'bay', label: 'Bay', color: '#8E4325', shadow: '#642A14', marking: null },
    { id: 'buckskin', label: 'Buckskin', color: '#C8985D', shadow: '#9B703B', marking: null },
    { id: 'dappleGrey', label: 'Dapple', color: '#A5AAB4', shadow: '#7D828E', marking: 'dapple' },
    { id: 'midnight', label: 'Midnight', color: '#3E3947', shadow: '#292530', marking: null },
    { id: 'pinto', label: 'Pinto', color: '#BA6D32', shadow: '#8F4E1E', marking: 'pinto' },
    { id: 'roan', label: 'Roan', color: '#B7726E', shadow: '#8C504D', marking: null }
  ];

  const MANE_PRESETS = [
    { id: 'flaxen', label: 'Flaxen', color: '#F5E2AE', shade: '#DFC484' },
    { id: 'cream', label: 'Cream', color: '#FAF3E3', shade: '#DDD2BA' },
    { id: 'espresso', label: 'Espresso', color: '#4A3126', shade: '#332018' },
    { id: 'chestnut', label: 'Auburn', color: '#9D5024', shade: '#743714' },
    { id: 'silver', label: 'Silver', color: '#DDE1E9', shade: '#B0B6C4' },
    { id: 'midnight', label: 'Midnight', color: '#2E2934', shade: '#1B1720' }
  ];

  const PAD_PRESETS = [
    { id: 'cobalt', label: 'Cobalt', color: '#236EC4', trim: '#F5E2AE' },
    { id: 'sage', label: 'Sage', color: '#4C916C', trim: '#FAF3E3' },
    { id: 'berry', label: 'Rose', color: '#CA5B7A', trim: '#FFE6BE' },
    { id: 'sunflower', label: 'Gold', color: '#DF9F37', trim: '#FAF3E3' },
    { id: 'lavender', label: 'Lilac', color: '#8C74C6', trim: '#FAF3E3' },
    { id: 'plum', label: 'Plum', color: '#7D486F', trim: '#F5E2AE' }
  ];

  const SKY_THEMES = {
    twilight: {
      sky: '#54323F',
      skyTop: '#442634',
      skyBot: '#653C4B',
      farRidge: '#3D4F4B',
      backHillTop: '#347050',
      backHillBot: '#24533A',
      frontHillTop: '#2B6345',
      frontHillMid: '#214C35',
      frontHillBot: '#173927',
      fgGrass: '#173927',
      fgTuft: '#1C422D',
      celestial: '#EF9660',
      celestialGlow: '#EF9660',
      fence: '#8C99B3',
      rimColor: '#FFF2D6',
      rimOpacity: '0.18',
      starOpacity: 0.35,
      cloudOpacity: 0,
      themeMeta: '#54323F'
    },
    morning: {
      sky: '#855A6B',
      skyTop: '#71495A',
      skyBot: '#A8737A',
      farRidge: '#576867',
      backHillTop: '#478A64',
      backHillBot: '#32684A',
      frontHillTop: '#3A7956',
      frontHillMid: '#2D6044',
      frontHillBot: '#1F4731',
      fgGrass: '#1E4630',
      fgTuft: '#25543B',
      celestial: '#FBD28D',
      celestialGlow: '#FFE1A8',
      fence: '#A9B4C9',
      rimColor: '#FFF7DF',
      rimOpacity: '0.22',
      starOpacity: 0.12,
      cloudOpacity: 0.5,
      themeMeta: '#855A6B'
    },
    sunny: {
      sky: '#5C90B8',
      skyTop: '#4B7FA8',
      skyBot: '#84B4D4',
      farRidge: '#587F8C',
      backHillTop: '#4E9A6B',
      backHillBot: '#36744F',
      frontHillTop: '#3F885B',
      frontHillMid: '#2F6E47',
      frontHillBot: '#205134',
      fgGrass: '#205134',
      fgTuft: '#286240',
      celestial: '#FFE17D',
      celestialGlow: '#FFF0A8',
      fence: '#DCE2ED',
      rimColor: '#FFFFFF',
      rimOpacity: '0.22',
      starOpacity: 0,
      cloudOpacity: 0.9,
      themeMeta: '#5C90B8'
    },
    night: {
      sky: '#2B1F36',
      skyTop: '#1E1528',
      skyBot: '#3A2A48',
      farRidge: '#28363B',
      backHillTop: '#24523D',
      backHillBot: '#183A2A',
      frontHillTop: '#1D4432',
      frontHillMid: '#173728',
      frontHillBot: '#10271C',
      fgGrass: '#10271C',
      fgTuft: '#153224',
      celestial: '#FAF0CA',
      celestialGlow: '#FAF0CA',
      fence: '#74819E',
      rimColor: '#EEF5FF',
      rimOpacity: '0.16',
      starOpacity: 0.85,
      cloudOpacity: 0,
      themeMeta: '#2B1F36'
    }
  };

  // -------------------- SAFE STORAGE & INDEXEDDB --------------------
  let memoryFallbackSave = null;
  let memoryUndoSave = null;

  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return key === SAVE_KEY ? memoryFallbackSave : memoryUndoSave;
    }
  }

  function safeLocalSet(key, val) {
    if (key === SAVE_KEY) memoryFallbackSave = val;
    if (key === UNDO_KEY) memoryUndoSave = val;
    try {
      window.localStorage.setItem(key, val);
      return true;
    } catch (_) {
      return false;
    }
  }

  function safeLocalRemove(key) {
    if (key === UNDO_KEY) memoryUndoSave = null;
    try {
      window.localStorage.removeItem(key);
    } catch (_) {}
  }

  function hasPersistentStorage() {
    try {
      const probe = '__meadow_pony_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (_) {
      return false;
    }
  }

  function openIdb() {
    return new Promise((resolve, reject) => {
      try {
        if (!('indexedDB' in window)) return reject(new Error('No IDB'));
        const req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  async function idbSet(key, value) {
    try {
      const db = await openIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  async function idbGet(key) {
    try {
      const db = await openIdb();
      const result = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      return result;
    } catch (_) {
      return null;
    }
  }

  // -------------------- STATE CREATION & NORMALIZATION --------------------
  function getTodayKey(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function createDefaultState() {
    const now = Date.now();
    return {
      version: 1,
      createdAt: now,
      updatedAt: now,
      lastManualBackupAt: null,
      welcomeCompleted: false,
      skyMode: 'twilight',
      soundEnabled: true,
      horse: {
        name: 'Clover',
        coat: 'chestnut',
        mane: 'flaxen',
        blaze: 'blaze',
        socks: 'four',
        padColor: 'cobalt',
        isSleeping: false
      },
      socksMigrated: true,
      stats: {
        hunger: 82,
        cleanliness: 85,
        joy: 80,
        energy: 90
      },
      bond: {
        xp: 0,
        level: 1,
        daysTogether: 1,
        streak: 1,
        lastCareDate: getTodayKey(now)
      },
      flair: {
        daisy: false,
        maneRibbon: false,
        quiltedTrim: false,
        flowerCrown: false,
        sparkles: false,
        tailBow: false,
        heartCrest: false,
        heartHalo: false,
        starlightCrown: false
      },
      pasture: {
        wildflowers: false,
        butterflies: false,
        lantern: false,
        fireflies: false,
        barn: false,
        shootingStars: false,
        aurora: false
      },
      history: {
        treatsFed: 0,
        brushesCompleted: 0,
        hoovesCleaned: 0,
        gamesPlayed: 0,
        petsGiven: 0
      }
    };
  }

  function clampStat(val, min = 0, max = 100) {
    const num = Number(val);
    if (!Number.isFinite(num)) return min;
    return Math.max(min, Math.min(max, num));
  }

  function computeBondLevel(xp) {
    let lvl = 1;
    for (const row of BOND_LEVELS) {
      if (xp >= row.xp) lvl = row.level;
    }
    return lvl;
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;
    const s = {
      ...base,
      version: 1,
      createdAt: Number(raw.createdAt) || base.createdAt,
      updatedAt: Number(raw.updatedAt) || Date.now(),
      lastManualBackupAt: raw.lastManualBackupAt ? Number(raw.lastManualBackupAt) : null,
      welcomeCompleted: Boolean(raw.welcomeCompleted),
      skyMode: ['twilight', 'auto', 'morning', 'sunny', 'night'].includes(raw.skyMode) ? raw.skyMode : 'twilight',
      soundEnabled: raw.soundEnabled !== false,
      socksMigrated: Boolean(raw.socksMigrated),
      horse: {
        ...base.horse,
        ...(raw.horse && typeof raw.horse === 'object' ? raw.horse : {})
      },
      stats: {
        hunger: clampStat(raw.stats?.hunger ?? base.stats.hunger, 15, 100),
        cleanliness: clampStat(raw.stats?.cleanliness ?? base.stats.cleanliness, 20, 100),
        joy: clampStat(raw.stats?.joy ?? base.stats.joy, 25, 100),
        energy: clampStat(raw.stats?.energy ?? base.stats.energy, 20, 100)
      },
      bond: {
        ...base.bond,
        ...(raw.bond && typeof raw.bond === 'object' ? raw.bond : {})
      },
      flair: {
        ...base.flair,
        ...(raw.flair && typeof raw.flair === 'object' ? raw.flair : {})
      },
      pasture: {
        ...base.pasture,
        ...(raw.pasture && typeof raw.pasture === 'object' ? raw.pasture : {})
      },
      history: {
        ...base.history,
        ...(raw.history && typeof raw.history === 'object' ? raw.history : {})
      }
    };

    s.horse.name = String(s.horse.name || 'Clover').trim().slice(0, 20) || 'Clover';
    if (!COAT_PRESETS.some((c) => c.id === s.horse.coat)) s.horse.coat = 'chestnut';
    if (!MANE_PRESETS.some((m) => m.id === s.horse.mane)) s.horse.mane = 'flaxen';
    if (!['blaze', 'star', 'snip', 'none'].includes(s.horse.blaze)) s.horse.blaze = 'blaze';
    if (!['two', 'four', 'none'].includes(s.horse.socks)) s.horse.socks = 'four';
    if (!s.socksMigrated) {
      if (s.horse.socks === 'two') s.horse.socks = 'four';
      s.socksMigrated = true;
    }
    if (!PAD_PRESETS.some((p) => p.id === s.horse.padColor)) s.horse.padColor = 'cobalt';
    s.horse.isSleeping = Boolean(s.horse.isSleeping);

    s.bond.xp = Math.max(0, Math.floor(Number(s.bond.xp) || 0));
    s.bond.level = computeBondLevel(s.bond.xp);
    s.bond.daysTogether = Math.max(1, Math.floor(Number(s.bond.daysTogether) || 1));
    s.bond.streak = Math.max(1, Math.floor(Number(s.bond.streak) || 1));
    if (!s.bond.lastCareDate) s.bond.lastCareDate = getTodayKey();

    return s;
  }

  // -------------------- BACKUP CODEC (UNICODE SAFE + CHECKSUM) --------------------
  function computeChecksum16(str) {
    let hash = 0x811c;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = (hash * 0x0101) & 0xffff;
    }
    return hash.toString(16).padStart(4, '0').toUpperCase();
  }

  function bytesToBase64Url(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToBytes(b64u) {
    const b64 = b64u.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const bin = atob(b64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }

  function encodeRestoreCode(saveObj) {
    const json = JSON.stringify(saveObj);
    const bytes = new TextEncoder().encode(json);
    const payload = bytesToBase64Url(bytes);
    const sum = computeChecksum16(payload);
    return `${CODE_PREFIX}${payload}:${sum}`;
  }

  function decodeBackupInput(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) throw new Error('Please paste a restore code or choose a backup file.');

    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      if (!parsed || typeof parsed !== 'object' || !parsed.horse || !parsed.bond) {
        throw new Error('This JSON file does not look like a Meadow Pony backup.');
      }
      return normalizeState(parsed);
    }

    if (!trimmed.startsWith(CODE_PREFIX)) {
      throw new Error('Invalid backup format. Restore codes start with PONY1:.');
    }

    const body = trimmed.slice(CODE_PREFIX.length);
    const sepIdx = body.lastIndexOf(':');
    if (sepIdx <= 0) throw new Error('Restore code is incomplete.');
    const payload = body.slice(0, sepIdx);
    const checksum = body.slice(sepIdx + 1).trim().toUpperCase();
    if (computeChecksum16(payload) !== checksum) {
      throw new Error('Restore code checksum did not match — please check you copied the full code.');
    }

    const bytes = base64UrlToBytes(payload);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || !parsed.horse || !parsed.bond) {
      throw new Error('Backup data is missing horse details.');
    }
    return normalizeState(parsed);
  }

  // -------------------- HYBRID iOS-SAFE WARM AUDIO ENGINE --------------------
  const SOUND_NAMES = [
    'nicker',
    'whinny',
    'snort',
    'boop',
    'sigh',
    'crunch-carrot',
    'crunch-hay',
    'hoof-walk',
    'hoof-trot',
    'brush',
    'hoof-scrape',
    'hoof-pop',
    'ear-flick',
    'tail-swish',
    'wish-chime',
    'levelup-chime'
  ];

  const AudioEngine = {
    ctx: null,
    masterGain: null,
    compressor: null,
    rawBuffers: {},
    decodedBuffers: {},
    decodingPromises: {},
    htmlPool: {},
    preloadStarted: false,
    unlocked: false,

    getSoundSrc(name) {
      if (window.__EMBEDDED_SOUNDS__ && window.__EMBEDDED_SOUNDS__[name]) {
        return window.__EMBEDDED_SOUNDS__[name];
      }
      return `./sounds/${name}.wav`;
    },

    decodeBase64DataUri(dataUri) {
      const comma = dataUri.indexOf(',');
      const b64 = comma >= 0 ? dataUri.slice(comma + 1) : dataUri;
      const bin = atob(b64);
      const len = bin.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return bytes.buffer;
    },

    preload() {
      if (this.preloadStarted) return;
      this.preloadStarted = true;
      for (const name of SOUND_NAMES) {
        const src = this.getSoundSrc(name);
        // Prime HTML5 fallback element (2-slot pool created on demand)
        if (!this.htmlPool[name]) {
          try {
            const a = new Audio(src);
            a.preload = 'auto';
            a.playsInline = true;
            this.htmlPool[name] = { idx: 0, els: [a] };
          } catch (_) {}
        }

        if (src.startsWith('data:')) {
          try {
            this.rawBuffers[name] = this.decodeBase64DataUri(src);
          } catch (_) {}
        } else if (typeof fetch === 'function') {
          fetch(src)
            .then((res) => (res.ok ? res.arrayBuffer() : null))
            .then((buf) => {
              if (buf) {
                this.rawBuffers[name] = buf;
                if (this.ctx) this.decodeSound(name);
              }
            })
            .catch(() => {});
        }
      }
    },

    ensureContext() {
      if (!state.soundEnabled) return null;
      try {
        if (typeof navigator !== 'undefined' && navigator.audioSession) {
          try { navigator.audioSession.type = 'playback'; } catch (_) {}
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.ctx) {
          this.ctx = new AudioCtx();
          this.compressor = this.ctx.createDynamicsCompressor();
          this.compressor.threshold.value = -14;
          this.compressor.knee.value = 18;
          this.compressor.ratio.value = 4;
          this.compressor.attack.value = 0.004;
          this.compressor.release.value = 0.16;

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = 0.95;

          this.compressor.connect(this.masterGain);
          this.masterGain.connect(this.ctx.destination);
        }
        return this.ctx;
      } catch (_) {
        return null;
      }
    },

    decodeSound(name) {
      if (this.decodedBuffers[name]) return Promise.resolve(this.decodedBuffers[name]);
      if (this.decodingPromises[name]) return this.decodingPromises[name];
      const ctx = this.ctx;
      const raw = this.rawBuffers[name];
      if (!ctx || !raw) return Promise.resolve(null);

      // Copy slice because decodeAudioData detaches the passed ArrayBuffer
      const copy = raw.slice(0);
      const p = new Promise((resolve) => {
        try {
          const maybePromise = ctx.decodeAudioData(
            copy,
            (decoded) => {
              this.decodedBuffers[name] = decoded;
              resolve(decoded);
            },
            () => resolve(null)
          );
          if (maybePromise && typeof maybePromise.then === 'function') {
            maybePromise
              .then((decoded) => {
                if (decoded) this.decodedBuffers[name] = decoded;
                resolve(decoded || null);
              })
              .catch(() => resolve(null));
          }
        } catch (_) {
          resolve(null);
        }
      });
      this.decodingPromises[name] = p;
      return p;
    },

    decodeAll() {
      if (!this.ctx) return;
      for (const name of SOUND_NAMES) {
        if (this.rawBuffers[name] && !this.decodedBuffers[name]) {
          this.decodeSound(name);
        }
      }
    },

    getContext() {
      const ctx = this.ensureContext();
      if (!ctx) return null;
      if (ctx.state === 'suspended') {
        try { ctx.resume().catch(() => {}); } catch (_) {}
      }
      return ctx;
    },

    unlock() {
      this.preload();
      const ctx = this.ensureContext();
      if (!ctx) return;
      try {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        if (!this.unlocked) {
          this.unlocked = true;
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        }
        this.decodeAll();
      } catch (_) {}
    },

    playHtmlFallback(name, volume = 0.85, rate = 1.0) {
      try {
        const entry = this.htmlPool[name];
        const src = this.getSoundSrc(name);
        let el = null;
        if (entry && entry.els.length) {
          if (entry.els.length < 2 && entry.els[0] && !entry.els[0].paused) {
            const extra = new Audio(src);
            extra.playsInline = true;
            entry.els.push(extra);
          }
          entry.idx = (entry.idx + 1) % entry.els.length;
          el = entry.els[entry.idx];
        } else {
          el = new Audio(src);
          el.playsInline = true;
          this.htmlPool[name] = { idx: 0, els: [el] };
        }
        el.volume = Math.max(0.05, Math.min(1, volume));
        try { el.playbackRate = Math.max(0.75, Math.min(1.4, rate)); } catch (_) {}
        try { el.currentTime = 0; } catch (_) {}
        const p = el.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {}
    },

    playBuffer(buffer, volume = 0.85, rate = 1.0, delay = 0) {
      const ctx = this.ctx;
      if (!ctx || !buffer || !state.soundEnabled) return false;
      try {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = Math.max(0.72, Math.min(1.45, rate));
        const g = ctx.createGain();
        g.gain.value = Math.max(0.05, Math.min(1.3, volume));
        src.connect(g);
        g.connect(this.compressor || ctx.destination);
        src.start(ctx.currentTime + Math.max(0, delay));
        return true;
      } catch (_) {
        return false;
      }
    },

    play(name, { volume = 0.88, rate = 1.0, jitter = 0.05, delay = 0 } = {}) {
      if (!state.soundEnabled) return;
      this.unlock();
      const variedRate = rate * (1 + (Math.random() - 0.5) * jitter);
      const ctx = this.ctx;
      const decoded = this.decodedBuffers[name];

      if (ctx && ctx.state === 'running' && decoded) {
        this.playBuffer(decoded, volume, variedRate, delay);
        return;
      }

      if (ctx && ctx.state === 'suspended') {
        try {
          ctx.resume()
            .then(() => {
              if (this.decodedBuffers[name]) {
                this.playBuffer(this.decodedBuffers[name], volume, variedRate, delay);
              } else {
                this.decodeSound(name).then((buf) => {
                  if (buf) this.playBuffer(buf, volume, variedRate, delay);
                });
              }
            })
            .catch(() => this.playHtmlFallback(name, volume, variedRate));
        } catch (_) {
          this.playHtmlFallback(name, volume, variedRate);
        }
        if (!decoded) {
          this.playHtmlFallback(name, volume, variedRate);
        }
        return;
      }

      // First tap before decode finishes: immediately fire HTML5 <audio> fallback + async decode
      if (ctx && !decoded) {
        this.decodeSound(name);
      }
      if (delay > 0) {
        setTimeout(() => this.playHtmlFallback(name, volume, variedRate), delay * 1000);
      } else {
        this.playHtmlFallback(name, volume, variedRate);
      }
    },

    tone(freq, duration = 0.14, type = 'sine', gainVal = 0.09, delay = 0) {
      const ctx = this.getContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type === 'sawtooth' ? 'sine' : type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(this.compressor || ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {}
    },

    nicker() {
      this.play('nicker', { volume: 0.92, jitter: 0.07 });
    },
    whinny() {
      this.play('whinny', { volume: 0.9, jitter: 0.06 });
    },
    snort() {
      this.play('snort', { volume: 0.9, jitter: 0.08 });
    },
    boop() {
      this.play('boop', { volume: 0.92, jitter: 0.07 });
    },
    sigh() {
      this.play('sigh', { volume: 0.88, jitter: 0.05 });
    },
    pet() {
      this.play('nicker', { volume: 0.84, rate: 1.04, jitter: 0.08 });
    },
    crunch(treatId = 'carrot') {
      const clip = treatId === 'hay' ? 'crunch-hay' : 'crunch-carrot';
      this.play(clip, { volume: 0.92, jitter: 0.08 });
      if (treatId === 'peppermint') {
        this.play('wish-chime', { volume: 0.48, rate: 1.15, delay: 0.36 });
      }
    },
    brush() {
      this.play('brush', { volume: 0.72, jitter: 0.1 });
    },
    hoof() {
      this.play('hoof-pop', { volume: 0.84 });
    },
    hoofStep(isTrot = false) {
      if (!state.soundEnabled) return;
      if (isTrot) {
        this.play('hoof-trot', { volume: 0.68, jitter: 0.1 });
      } else {
        this.play('hoof-walk', { volume: 0.52, jitter: 0.12 });
      }
    },
    hoofScrape() {
      this.play('hoof-scrape', { volume: 0.78, jitter: 0.1 });
    },
    hoofPop(isStone = false) {
      this.play('hoof-pop', { volume: isStone ? 0.92 : 0.84, rate: isStone ? 1.12 : 0.95, jitter: 0.06 });
    },
    hoofBrush() {
      this.play('brush', { volume: 0.64, rate: 1.14, jitter: 0.09 });
    },
    earFlick() {
      this.play('ear-flick', { volume: 0.86, jitter: 0.08 });
    },
    tailSwish() {
      this.play('tail-swish', { volume: 0.88, jitter: 0.07 });
    },
    wishChime() {
      this.play('wish-chime', { volume: 0.84, jitter: 0.04 });
    },
    catchItem() {
      this.play('hoof-pop', { volume: 0.84, rate: 1.2, jitter: 0.06 });
    },
    levelUp() {
      this.play('levelup-chime', { volume: 0.92, jitter: 0.02 });
    }
  };

  // -------------------- RUNTIME STATE & DOM REFS --------------------
  let state = createDefaultState();
  let activeTray = null; // null | 'feed' | 'groom' | 'play'
  let groomTool = 'curry'; // 'curry' | 'hoof'
  let curryProgress = 0;
  let hoovesCleaned = [false, false, false, false];
  let lastPetXpAt = 0;
  let lastPeppermintAt = 0;
  let lastBrushSoundAt = 0;
  let lastTrickAt = 0;
  let lastCallSoundAt = 0;
  let isBrushingPointer = false;
  let dragTreat = null; // { id, emoji }
  let activeMinigame = null; // null | { type, timerId, spawnId, animId, endAt, score, horseX }
  let activeHoofGame = null;
  let pendingRestoreState = null;
  let toastTimeout = null;
  let bubbleTimeout = null;
  let headAnimTimeout = null;

  const $ = (id) => document.getElementById(id);

  const els = {
    app: $('app'),
    metaTheme: $('meta-theme-color'),
    hudName: $('hud-horse-name'),
    hudBondLv: $('hud-bond-lv'),
    hudBondPill: $('hud-bond-pill'),
    hudStreakPill: $('hud-streak-pill'),
    hudStreakCount: $('hud-streak-count'),
    btnSound: $('btn-sound'),
    iconSoundOn: $('icon-sound-on'),
    iconSoundOff: $('icon-sound-off'),
    btnCustomize: $('btn-customize'),
    btnBackup: $('btn-backup'),
    backupDot: $('backup-dot'),

    pastureStage: $('pasture-stage'),
    sceneSvg: $('scene-svg'),
    skyRect: $('sky-rect'),
    skyGradTop: $('sky-grad-top'),
    skyGradBot: $('sky-grad-bot'),
    skyStars: $('sky-stars'),
    cloudsLayer: $('clouds-layer'),
    wishStarFx: $('wish-star-fx'),
    celestialGroup: $('celestial-group'),
    celestialBody: $('celestial-body'),
    celestialGlow: $('celestial-glow'),
    celestialGlowOuter: $('celestial-glow-outer'),
    farRidgeLayer: $('far-ridge-layer'),
    farRidgePath: $('far-ridge-path'),
    backHillLayer: $('back-hill-layer'),
    backHillTop: $('back-hill-top'),
    backHillBot: $('back-hill-bot'),
    backHillPath: $('back-hill-path'),
    fenceLayer: $('fence-layer'),
    pastureLantern: $('pasture-lantern'),
    pastureButterflies: $('pasture-butterflies'),
    frontHillLayer: $('front-hill-layer'),
    frontHillTop: $('front-hill-top'),
    frontHillMid: $('front-hill-mid'),
    frontHillBot: $('front-hill-bot'),
    frontHillPath: $('front-hill-path'),
    fenceScrollGroup: $('fence-scroll-group'),
    foregroundDepthLayer: $('foreground-depth-layer'),
    fgGrassScroll: $('fg-grass-scroll'),
    pastureEffectsLayer: $('pasture-effects-layer'),

    horseStageGroup: $('horse-stage-group'),
    horseShadowGroup: $('horse-shadow-group'),
    horseShadow: $('horse-shadow'),
    horseShadowCore: $('horse-shadow-core'),
    horseFlipRig: $('horse-flip-rig'),
    horseTrotRig: $('horse-trot-rig'),
    horseBodyBob: $('horse-body-bob'),
    horseBodyGroup: $('horse-body-group'),
    horseTorsoGroup: $('horse-torso-group'),
    horseTailWalkWrap: $('horse-tail-walk-wrap'),
    horseTail: $('horse-tail'),
    horseHeadWalkWrap: $('horse-head-walk-wrap'),
    horseHeadGroup: $('horse-head-group'),
    cuddleAura: $('cuddle-aura'),
    farEar: $('far-ear'),
    nearEar: $('near-ear'),
    horseManeBack: $('horse-mane-back'),
    horseMuzzle: $('horse-muzzle'),
    legFarHind: $('leg-far-hind'),
    legFarFront: $('leg-far-front'),
    legNearHind: $('leg-near-hind'),
    legNearFront: $('leg-near-front'),
    horseScruff: $('horse-scruff-layer'),
    hoofTargetsLayer: $('hoof-targets-layer'),
    horseBlush: $('horse-blush'),
    eyeOpen: $('eye-open'),
    eyeHappy: $('eye-happy'),
    eyeSleep: $('eye-sleep'),
    mouthNormal: $('mouth-normal'),
    mouthChew: $('mouth-chew'),
    mouthSleep: $('mouth-sleep'),
    markingPinto: $('marking-pinto'),
    markingDapple: $('marking-dapple'),
    blazePath: $('face-marking-blaze'),
    starPath: $('face-marking-star'),
    snipPath: $('face-marking-snip'),
    nearHindSock: $('near-hind-sock'),
    nearFrontSock: $('near-front-sock'),
    farHindSock: $('far-hind-sock'),
    farFrontSock: $('far-front-sock'),
    padShape: $('pad-shape'),
    padTrim: $('pad-trim'),

    minigameLayer: $('minigame-layer'),
    particleLayer: $('particle-layer'),
    horseBubble: $('horse-bubble'),
    horseBubbleText: $('horse-bubble-text'),
    groomHud: $('groom-hud'),
    groomHudLabel: $('groom-hud-label'),
    groomMeterFill: $('groom-meter-fill'),
    groomHudPct: $('groom-hud-pct'),
    minigameHud: $('minigame-hud'),
    minigameTitle: $('minigame-title'),
    minigameScore: $('minigame-score'),
    minigameTimerFill: $('minigame-timer-fill'),
    btnQuitMinigame: $('btn-quit-minigame'),
    toastBanner: $('toast-banner'),
    dragGhost: $('drag-ghost'),

    bondTitleText: $('bond-title-text'),
    bondNextText: $('bond-next-text'),
    bondXpText: $('bond-xp-text'),
    bondBarFill: $('bond-bar-fill'),
    statHungerVal: $('stat-hunger-val'),
    statHungerBar: $('stat-hunger-bar'),
    statCleanVal: $('stat-clean-val'),
    statCleanBar: $('stat-clean-bar'),
    statJoyVal: $('stat-joy-val'),
    statJoyBar: $('stat-joy-bar'),
    statEnergyVal: $('stat-energy-val'),
    statEnergyBar: $('stat-energy-bar'),

    dockMain: $('dock-main'),
    actFeed: $('act-feed'),
    actBrush: $('act-brush'),
    actPlay: $('act-play'),
    actNap: $('act-nap'),
    actNapIco: $('act-nap-ico'),
    actNapLbl: $('act-nap-lbl'),
    trayFeed: $('tray-feed'),
    trayGroom: $('tray-groom'),
    trayPlay: $('tray-play'),
    peppermintHint: $('peppermint-hint'),
    toolCurry: $('tool-curry'),
    toolHoof: $('tool-hoof'),
    groomTrayHint: $('groom-tray-hint'),

    modalBackdrop: $('modal-backdrop'),
    modalWelcome: $('modal-welcome'),
    welcomeNameInput: $('welcome-name-input'),
    btnWelcomeStart: $('btn-welcome-start'),
    btnWelcomeCustomize: $('btn-welcome-customize'),
    btnWelcomeRestore: $('btn-welcome-restore'),

    sheetCustomize: $('sheet-customize'),
    horseFlairList: $('horse-flair-list'),
    pastureFlairList: $('pasture-flair-list'),
    customNameInput: $('custom-name-input'),
    btnSaveName: $('btn-save-name'),
    coatSwatchGrid: $('coat-swatch-grid'),
    maneSwatchGrid: $('mane-swatch-grid'),
    padSwatchGrid: $('pad-swatch-grid'),

    sheetBackup: $('sheet-backup'),
    vaultStorageBadge: $('vault-storage-badge'),
    vaultDaysText: $('vault-days-text'),
    vaultBackupInfo: $('vault-backup-info'),
    btnExportFile: $('btn-export-file'),
    btnCopyCode: $('btn-copy-code'),
    restoreCodeOutputWrap: $('restore-code-output-wrap'),
    restoreCodeOutput: $('restore-code-output'),
    inputRestoreFile: $('input-restore-file'),
    inputRestoreCode: $('input-restore-code'),
    btnPreviewRestore: $('btn-preview-restore'),
    restoreErrorMsg: $('restore-error-msg'),
    restorePreviewCard: $('restore-preview-card'),
    restorePreviewSummary: $('restore-preview-summary'),
    btnConfirmRestore: $('btn-confirm-restore'),
    btnCancelRestore: $('btn-cancel-restore'),
    undoRestoreCard: $('undo-restore-card'),
    btnUndoRestore: $('btn-undo-restore'),

    hoofCloseupOverlay: $('hoof-closeup-overlay'),
    hoofCloseupTitle: $('hoof-closeup-title'),
    hoofCloseupStatus: $('hoof-closeup-status'),
    btnHoofClose: $('btn-hoof-close'),
    hoofProgressFill: $('hoof-progress-fill'),
    hoofCloseupSvg: $('hoof-closeup-svg'),
    hoofCloseupSock: $('hoof-closeup-sock'),
    hoofDustLayer: $('hoof-dust-layer'),
    hoofDebrisLayer: $('hoof-debris-layer'),
    hoofFxLayer: $('hoof-fx-layer'),
    hoofToolCursor: $('hoof-tool-cursor'),
    toolGraphicHook: $('tool-graphic-hook'),
    toolGraphicBrush: $('tool-graphic-brush'),
    hoofTipPill: $('hoof-tip-pill'),
    btnHoofToolHook: $('btn-hoof-tool-hook'),
    btnHoofToolBrush: $('btn-hoof-tool-brush'),
    btnHoofNext: $('btn-hoof-next')
  };

  // -------------------- PERSISTENCE --------------------
  function persistState() {
    state.updatedAt = Date.now();
    const json = JSON.stringify(state);
    safeLocalSet(SAVE_KEY, json);
    idbSet('primary', state);
  }

  async function loadInitialState() {
    let loaded = null;
    const rawLocal = safeLocalGet(SAVE_KEY);
    if (rawLocal) {
      try {
        loaded = normalizeState(JSON.parse(rawLocal));
      } catch (_) {}
    }
    if (!loaded) {
      const idbData = await idbGet('primary');
      if (idbData) {
        loaded = normalizeState(idbData);
      }
    }
    if (loaded) {
      state = loaded;
      applyElapsedNeeds(true);
    } else {
      state = createDefaultState();
    }
  }

  // -------------------- REAL-TIME CARE LOOP --------------------
  function applyElapsedNeeds(onBoot = false) {
    const now = Date.now();
    const elapsedMs = Math.max(0, now - (state.updatedAt || now));
    const hours = elapsedMs / 3600000;
    if (hours < 0.002) return;

    state.stats.hunger = clampStat(state.stats.hunger - hours * 3.2, 15, 100);
    state.stats.cleanliness = clampStat(state.stats.cleanliness - hours * 2.4, 20, 100);
    state.stats.joy = clampStat(state.stats.joy - hours * 2.8, 25, 100);

    if (state.horse.isSleeping) {
      state.stats.energy = clampStat(state.stats.energy + hours * 18, 20, 100);
      if (state.stats.energy >= 99) {
        state.stats.energy = 100;
        state.horse.isSleeping = false;
      }
    } else {
      state.stats.energy = clampStat(state.stats.energy - hours * 2.0, 20, 100);
    }

    state.updatedAt = now;

    if (onBoot && state.welcomeCompleted && hours >= 6) {
      showToast(`Welcome back! ${state.horse.name} is so happy to see you!`);
    }
  }

  function recordDailyCare() {
    const today = getTodayKey();
    if (state.bond.lastCareDate === today) return;

    const lastDate = new Date(`${state.bond.lastCareDate}T12:00:00`);
    const currDate = new Date(`${today}T12:00:00`);
    const diffDays = Math.round((currDate - lastDate) / 86400000);

    state.bond.daysTogether += 1;
    state.bond.streak = diffDays === 1 ? state.bond.streak + 1 : 1;
    state.bond.lastCareDate = today;

    showToast(`Day ${state.bond.daysTogether} together! +25 Bond XP`);
    addBondXp(25, true);
  }

  function addBondXp(amount, skipDailyCheck = false) {
    if (!skipDailyCheck) recordDailyCare();
    const prevLevel = state.bond.level;
    state.bond.xp = Math.max(0, state.bond.xp + Math.round(amount));
    const newLevel = computeBondLevel(state.bond.xp);
    state.bond.level = newLevel;

    if (newLevel > prevLevel) {
      const unlockedNames = [];
      for (const item of HORSE_FLAIR_ITEMS) {
        if (item.level > prevLevel && item.level <= newLevel) {
          state.flair[item.id] = true;
          unlockedNames.push(item.name);
        }
      }
      for (const up of PASTURE_UPGRADES) {
        if (up.level > prevLevel && up.level <= newLevel) {
          state.pasture[up.id] = true;
          unlockedNames.push(up.name);
        }
      }
      for (const [trickId, reqLv] of Object.entries(TRICK_UNLOCKS)) {
        if (reqLv > prevLevel && reqLv <= newLevel) {
          const pretty = trickId === 'nuzzle' ? 'Nuzzle trick' : trickId === 'prance' ? 'Happy Prance trick' : 'Gentle Bow trick';
          unlockedNames.push(pretty);
        }
      }

      AudioEngine.levelUp();
      const burstPos = getHorseStagePct(240, 145);
      spawnBurst(burstPos.x, burstPos.y, ['💖', '✨', '🌟', '🌸'], 9);
      const levelInfo = BOND_LEVELS.find((b) => b.level === newLevel);
      const detail = unlockedNames.length ? ` Unlocked: ${unlockedNames.join(' & ')}!` : '';
      showToast(`Bond Lv ${newLevel}: ${levelInfo ? levelInfo.title : ''}!${detail}`, 4800);
    }

    persistState();
    renderAll();
  }

  function ensureAwake() {
    if (!state.horse.isSleeping) return false;
    state.horse.isSleeping = false;
    renderHorseState();
    showHorseBubble(`${state.horse.name} stretches awake!`);
    return true;
  }

  // -------------------- UI & SVG RENDERING --------------------
  function getEffectiveSkyKey() {
    if (state.skyMode === 'auto') {
      const hr = new Date().getHours();
      if (hr >= 6 && hr < 10) return 'morning';
      if (hr >= 10 && hr < 17) return 'sunny';
      if (hr >= 17 && hr < 21) return 'twilight';
      return 'night';
    }
    return SKY_THEMES[state.skyMode] ? state.skyMode : 'twilight';
  }

  function renderSky() {
    const key = getEffectiveSkyKey();
    const theme = SKY_THEMES[key];
    const sleepDim = state.horse.isSleeping;
    const skyTop = sleepDim && key !== 'night' ? '#2A1822' : theme.skyTop;
    const skyBot = sleepDim && key !== 'night' ? '#492B3B' : theme.skyBot;

    els.pastureStage.style.background = sleepDim && key !== 'night' ? '#3B2331' : theme.sky;
    els.skyGradTop.setAttribute('stop-color', skyTop);
    els.skyGradBot.setAttribute('stop-color', skyBot);
    els.farRidgePath.setAttribute('fill', theme.farRidge);
    els.backHillTop.setAttribute('stop-color', theme.backHillTop);
    els.backHillBot.setAttribute('stop-color', theme.backHillBot);
    els.frontHillTop.setAttribute('stop-color', theme.frontHillTop);
    els.frontHillMid.setAttribute('stop-color', theme.frontHillMid);
    els.frontHillBot.setAttribute('stop-color', theme.frontHillBot);
    els.foregroundDepthLayer.querySelectorAll('.fg-grass-fill').forEach((el) => el.setAttribute('fill', theme.fgGrass));
    els.foregroundDepthLayer.querySelectorAll('.fg-tuft-fill').forEach((el) => el.setAttribute('fill', theme.fgTuft));

    const celestialFill = sleepDim && key === 'sunny' ? '#FAF0CA' : theme.celestial;
    els.celestialBody.setAttribute('fill', celestialFill);
    els.celestialGlow.setAttribute('fill', theme.celestialGlow);
    if (els.celestialGlowOuter) els.celestialGlowOuter.setAttribute('fill', theme.celestialGlow);
    els.fenceScrollGroup.querySelectorAll('.fence-piece').forEach((r) => r.setAttribute('fill', theme.fence));
    els.sceneSvg.querySelectorAll('.rim-light').forEach((el) => {
      if (el.hasAttribute('stroke')) el.setAttribute('stroke', theme.rimColor);
      else el.setAttribute('fill', theme.rimColor);
      el.setAttribute('opacity', sleepDim ? '0.1' : theme.rimOpacity);
    });
    els.skyStars.setAttribute('opacity', sleepDim ? Math.max(0.65, theme.starOpacity) : theme.starOpacity);
    els.cloudsLayer.setAttribute('opacity', sleepDim ? 0.15 : theme.cloudOpacity);
    if (els.metaTheme) els.metaTheme.setAttribute('content', theme.themeMeta);
  }

  function renderAppearance() {
    const coat = COAT_PRESETS.find((c) => c.id === state.horse.coat) || COAT_PRESETS[0];
    const mane = MANE_PRESETS.find((m) => m.id === state.horse.mane) || MANE_PRESETS[0];
    const pad = PAD_PRESETS.find((p) => p.id === state.horse.padColor) || PAD_PRESETS[0];

    els.sceneSvg.querySelectorAll('.coat-fill').forEach((el) => el.setAttribute('fill', coat.color));
    els.sceneSvg.querySelectorAll('.coat-shadow-fill').forEach((el) => el.setAttribute('fill', coat.shadow));
    els.sceneSvg.querySelectorAll('.mane-fill').forEach((el) => el.setAttribute('fill', mane.color));
    els.sceneSvg.querySelectorAll('.mane-shade-stroke').forEach((el) => el.setAttribute('stroke', mane.shade));

    els.markingPinto.classList.toggle('hidden', coat.marking !== 'pinto');
    els.markingDapple.classList.toggle('hidden', coat.marking !== 'dapple');

    els.blazePath.classList.toggle('hidden', state.horse.blaze !== 'blaze');
    els.starPath.classList.toggle('hidden', state.horse.blaze !== 'star');
    els.snipPath.classList.toggle('hidden', state.horse.blaze !== 'snip');

    const socks = state.horse.socks;
    const showNearSocks = socks === 'two' || socks === 'four';
    const showFarSocks = socks === 'four';
    els.nearHindSock.classList.toggle('hidden', !showNearSocks);
    els.nearFrontSock.classList.toggle('hidden', !showNearSocks);
    els.farHindSock.classList.toggle('hidden', !showFarSocks);
    els.farFrontSock.classList.toggle('hidden', !showFarSocks);

    els.padShape.setAttribute('fill', pad.color);
    els.padTrim.setAttribute('stroke', pad.trim);
  }

  function renderFlair() {
    for (const item of HORSE_FLAIR_ITEMS) {
      const node = $(item.svgId);
      if (!node) continue;
      const active = state.bond.level >= item.level && Boolean(state.flair[item.id]);
      node.classList.toggle('hidden', !active);
    }
    for (const up of PASTURE_UPGRADES) {
      const node = $(up.svgId);
      if (!node) continue;
      const active = state.bond.level >= up.level && Boolean(state.pasture[up.id]);
      node.classList.toggle('hidden', !active);
    }
  }

  function renderHorseState() {
    const clean = state.stats.cleanliness;
    // Scruff visible smoothly when below 65 cleanliness
    const scruffAlpha = clean >= 65 ? 0 : Math.min(0.95, (65 - clean) / 45);
    els.horseScruff.setAttribute('opacity', scruffAlpha.toFixed(2));

    const sleeping = state.horse.isSleeping;
    els.horseHeadGroup.classList.toggle('react-sleep', sleeping);
    setExpression(sleeping ? 'sleep' : 'normal');

    els.actNapIco.textContent = sleeping ? '☀️' : '🌙';
    els.actNapLbl.textContent = sleeping ? 'Wake' : 'Nap';
    els.actNap.classList.toggle('active-mode', sleeping);
  }

  function setExpression(mode) {
    els.eyeOpen.classList.toggle('hidden', mode !== 'open' && mode !== 'normal');
    els.eyeHappy.classList.toggle('hidden', mode !== 'happy');
    els.eyeSleep.classList.toggle('hidden', mode !== 'sleep');

    els.mouthNormal.classList.toggle('hidden', mode === 'chew' || mode === 'sleep');
    els.mouthChew.classList.toggle('hidden', mode !== 'chew');
    els.mouthSleep.classList.toggle('hidden', mode !== 'sleep');
  }

  function triggerHeadReaction(className, exprMode = 'happy', durationMs = 750) {
    if (state.horse.isSleeping) return;
    if (headAnimTimeout) clearTimeout(headAnimTimeout);
    els.horseHeadGroup.classList.remove('react-pet', 'react-chew', 'react-bow');
    void els.horseHeadGroup.getBoundingClientRect();
    els.horseHeadGroup.classList.add(className);
    setExpression(exprMode);
    els.horseBlush.setAttribute('rx', '11');

    headAnimTimeout = setTimeout(() => {
      els.horseHeadGroup.classList.remove(className);
      els.horseBlush.setAttribute('rx', '9');
      if (!state.horse.isSleeping) setExpression('normal');
    }, durationMs);
  }

  function renderHudAndStats() {
    els.hudName.textContent = state.horse.name;
    els.hudBondLv.textContent = `Lv ${state.bond.level}`;
    if (state.bond.streak >= 2) {
      els.hudStreakPill.classList.remove('hidden');
      els.hudStreakCount.textContent = `${state.bond.streak}d`;
    } else {
      els.hudStreakPill.classList.add('hidden');
    }

    const soundOn = state.soundEnabled;
    els.iconSoundOn.classList.toggle('hidden', !soundOn);
    els.iconSoundOff.classList.toggle('hidden', soundOn);

    // Backup reminder dot if never backed up or older than 7 days
    const needsBackupReminder = !state.lastManualBackupAt || (Date.now() - state.lastManualBackupAt > 7 * 86400000);
    els.backupDot.classList.toggle('hidden', !needsBackupReminder);

    // Bond progress bar
    const currLvObj = BOND_LEVELS.find((b) => b.level === state.bond.level) || BOND_LEVELS[0];
    const nextLvObj = BOND_LEVELS.find((b) => b.level === state.bond.level + 1);
    els.bondTitleText.textContent = currLvObj.title;

    if (nextLvObj) {
      const span = nextLvObj.xp - currLvObj.xp;
      const into = state.bond.xp - currLvObj.xp;
      const pct = Math.max(0, Math.min(100, (into / span) * 100));
      els.bondXpText.textContent = `${state.bond.xp} / ${nextLvObj.xp} XP`;
      els.bondNextText.textContent = `Next Lv ${nextLvObj.level}: ${currLvObj.nextHint}`;
      els.bondBarFill.style.width = `${pct}%`;
    } else {
      els.bondXpText.textContent = `${state.bond.xp} XP · MAX`;
      els.bondNextText.textContent = 'Forever Bond Unlocked';
      els.bondBarFill.style.width = '100%';
    }

    // 4 Need Meters
    const h = Math.round(state.stats.hunger);
    const c = Math.round(state.stats.cleanliness);
    const j = Math.round(state.stats.joy);
    const e = Math.round(state.stats.energy);

    els.statHungerVal.textContent = `${h}%`;
    els.statHungerBar.style.width = `${h}%`;
    els.statCleanVal.textContent = `${c}%`;
    els.statCleanBar.style.width = `${c}%`;
    els.statJoyVal.textContent = `${j}%`;
    els.statJoyBar.style.width = `${j}%`;
    els.statEnergyVal.textContent = `${e}%`;
    els.statEnergyBar.style.width = `${e}%`;

    // Update trick locks
    for (const [id, reqLv] of Object.entries(TRICK_UNLOCKS)) {
      const btn = $(`trick-${id}`);
      const badge = $(`lock-${id}`);
      if (!btn || !badge) continue;
      const unlocked = state.bond.level >= reqLv;
      btn.classList.toggle('locked', !unlocked);
      badge.classList.toggle('hidden', unlocked);
    }

    updatePeppermintHint();
  }

  function updatePeppermintHint() {
    const remSec = Math.ceil((lastPeppermintAt + 60000 - Date.now()) / 1000);
    const btn = document.querySelector('.treat-btn[data-treat="peppermint"]');
    if (remSec > 0) {
      els.peppermintHint.textContent = `Ready ${remSec}s`;
      if (btn) btn.classList.add('cooldown');
    } else {
      els.peppermintHint.textContent = '+22 Joy';
      if (btn) btn.classList.remove('cooldown');
    }
  }

  function renderAll() {
    renderSky();
    renderAppearance();
    renderFlair();
    renderHorseState();
    renderHudAndStats();
  }

  // -------------------- PARTICLES, BUBBLES, TOASTS --------------------
  function spawnParticle(pctX, pctY, symbol) {
    const el = document.createElement('span');
    el.className = 'particle-item';
    el.textContent = symbol;
    el.style.left = `${pctX}%`;
    el.style.top = `${pctY}%`;
    els.particleLayer.appendChild(el);
    setTimeout(() => el.remove(), 1180);
  }

  function spawnBurst(centerPctX, centerPctY, symbols, count = 5) {
    for (let i = 0; i < count; i++) {
      const sym = symbols[i % symbols.length];
      const ox = (Math.random() - 0.5) * 20;
      const oy = (Math.random() - 0.5) * 14;
      setTimeout(() => spawnParticle(centerPctX + ox, centerPctY + oy, sym), i * 55);
    }
  }

  function showToast(msg, ms = 3200) {
    if (toastTimeout) clearTimeout(toastTimeout);
    els.toastBanner.textContent = msg;
    els.toastBanner.classList.remove('hidden');
    toastTimeout = setTimeout(() => {
      els.toastBanner.classList.add('hidden');
    }, ms);
  }

  function showHorseBubble(text, ms = 2400) {
    if (bubbleTimeout) clearTimeout(bubbleTimeout);
    els.horseBubbleText.textContent = text;
    els.horseBubble.classList.remove('hidden');
    bubbleTimeout = setTimeout(() => {
      els.horseBubble.classList.add('hidden');
    }, ms);
  }

  function maybeShowNeedBubble() {
    if (activeTray || activeMinigame || !els.horseBubble.classList.contains('hidden')) return;
    if (state.horse.isSleeping) return;
    if (state.stats.hunger < 40) {
      showHorseBubble(`${state.horse.name} would love an apple or hay!`);
    } else if (state.stats.cleanliness < 45) {
      showHorseBubble(`A cozy brush would feel wonderful!`);
    } else if (state.stats.energy < 35) {
      showHorseBubble(`${state.horse.name} looks a little sleepy...`);
    }
  }

  // -------------------- 2.5D MOTION, ARTICULATED GAIT & PARALLAX --------------------
  const motion = {
    x: 212,
    targetX: 212,
    z: 0.65,
    targetZ: 0.65,
    facing: 1,
    facingScale: 1,
    walkPhase: 0,
    legAmp: 0,
    grazeBlend: 0,
    lookUpBlend: 0,
    cuddleBlend: 0,
    mode: 'stand', // 'stand' | 'walk' | 'trot-to' | 'graze' | 'care' | 'minigame'
    modeUntil: 0,
    arriveSniff: false,
    lastDustAt: 0,
    lastStepAt: 0,
    fenceScroll: 0,
    tiltX: 0,
    tiltY: 0,
    parallaxX: 0,
    parallaxY: 0,
    // Interactive gesture timelines
    pawStart: 0,
    pawUntil: 0,
    pawBeat: 0,
    kickStart: 0,
    kickUntil: 0,
    rearStart: 0,
    rearUntil: 0,
    boopStart: 0,
    boopUntil: 0,
    shakeStart: 0,
    shakeUntil: 0,
    lookUpUntil: 0,
    isCuddling: false
  };

  function depthScale(z) {
    return 0.84 + clampStat(z, 0, 1) * 0.24;
  }

  function worldY(z) {
    return 274 + clampStat(z, 0, 1) * 32;
  }

  function clampWorldX(x, z) {
    const s = depthScale(z);
    const minX = 16 + 108 * s;
    const maxX = 390 + 16 - 110 * s;
    return Math.max(minX, Math.min(maxX, x));
  }

  function getHorseStagePct(localX = 254, localY = 148) {
    const stageRect = els.pastureStage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return { x: 54, y: 56 };
    const fitScale = Math.min(stageRect.width / 390, stageRect.height / 560);
    const offX = (stageRect.width - 390 * fitScale) / 2;
    const offY = stageRect.height - 560 * fitScale;

    const s = depthScale(motion.z);
    const wy = worldY(motion.z);
    const flippedX = 212 + (localX - 212) * motion.facing;
    const worldPosX = motion.x + (flippedX - 212) * s;
    const worldPosY = wy + (localY - 294) * s;
    const svgX = worldPosX - 16;
    const svgY = worldPosY + 180;

    const px = offX + svgX * fitScale;
    const py = offY + svgY * fitScale;
    return {
      x: Math.max(8, Math.min(92, (px / stageRect.width) * 100)),
      y: Math.max(10, Math.min(90, (py / stageRect.height) * 100))
    };
  }

  function clientToMeadowWorld(clientX, clientY) {
    const stageRect = els.pastureStage.getBoundingClientRect();
    const fitScale = Math.min(stageRect.width / 390, stageRect.height / 560);
    const offX = (stageRect.width - 390 * fitScale) / 2;
    const offY = stageRect.height - 560 * fitScale;
    const svgX = (clientX - stageRect.left - offX) / fitScale;
    const svgY = (clientY - stageRect.top - offY) / fitScale;
    return { x: svgX + 16, y: svgY - 180 };
  }

  function spawnGrassRipple(wx, wy, isDouble = false) {
    if (!els.pastureEffectsLayer) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('transform', `translate(${wx.toFixed(1)}, ${wy.toFixed(1)})`);
    const ring = document.createElementNS(svgNS, 'ellipse');
    ring.setAttribute('cx', '0');
    ring.setAttribute('cy', '0');
    ring.setAttribute('rx', isDouble ? '26' : '20');
    ring.setAttribute('ry', isDouble ? '8' : '6.5');
    ring.setAttribute('fill', 'none');
    ring.setAttribute('stroke', isDouble ? '#F8B8D0' : '#FCE5AE');
    ring.setAttribute('stroke-width', isDouble ? '2.6' : '2');
    ring.setAttribute('class', 'grass-ripple');
    g.appendChild(ring);
    els.pastureEffectsLayer.appendChild(g);
    setTimeout(() => g.remove(), 760);
  }

  function spawnMeadowPetals(wx, wy) {
    if (!els.pastureEffectsLayer) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const colors = ['#F7B8C6', '#FAF3E3', '#F6C85F', '#B7D9F7'];
    for (let i = 0; i < 5; i++) {
      const p = document.createElementNS(svgNS, 'ellipse');
      const ox = (Math.random() - 0.5) * 26;
      const oy = (Math.random() - 0.5) * 8;
      p.setAttribute('cx', (wx + ox).toFixed(1));
      p.setAttribute('cy', (wy - 3 + oy).toFixed(1));
      p.setAttribute('rx', '3.5');
      p.setAttribute('ry', '2.1');
      p.setAttribute('fill', colors[i % colors.length]);
      p.setAttribute('class', 'petal-pop');
      p.style.setProperty('--px', `${((Math.random() - 0.5) * 24).toFixed(1)}px`);
      els.pastureEffectsLayer.appendChild(p);
      setTimeout(() => p.remove(), 980);
    }
  }

  function spawnWishStar(clientX, clientY) {
    if (!els.wishStarFx) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const stageRect = els.pastureStage.getBoundingClientRect();
    let startX = 290;
    let startY = 58;
    if (clientX && stageRect.width > 0) {
      const fitScale = Math.min(stageRect.width / 390, stageRect.height / 560);
      const offX = (stageRect.width - 390 * fitScale) / 2;
      const offY = stageRect.height - 560 * fitScale;
      startX = clampStat((clientX - stageRect.left - offX) / fitScale + 34, 150, 375);
      startY = clampStat((clientY - stageRect.top - offY) / fitScale - 10, 26, 145);
    }

    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('transform', `translate(${startX.toFixed(1)}, ${startY.toFixed(1)})`);
    const mover = document.createElementNS(svgNS, 'g');
    mover.setAttribute('class', 'wish-star-streak');

    const tail = document.createElementNS(svgNS, 'line');
    tail.setAttribute('x1', '0');
    tail.setAttribute('y1', '0');
    tail.setAttribute('x2', '56');
    tail.setAttribute('y2', '-24');
    tail.setAttribute('stroke', '#FFF5D0');
    tail.setAttribute('stroke-width', '2.6');
    tail.setAttribute('stroke-linecap', 'round');

    const head = document.createElementNS(svgNS, 'circle');
    head.setAttribute('cx', '0');
    head.setAttribute('cy', '0');
    head.setAttribute('r', '3.6');
    head.setAttribute('fill', '#FFFFFF');

    mover.append(tail, head);
    g.appendChild(mover);
    els.wishStarFx.appendChild(g);
    setTimeout(() => g.remove(), 1100);
  }

  function spawnDustPuff(wx, wy, s) {
    if (!els.pastureEffectsLayer) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const c = document.createElementNS(svgNS, 'ellipse');
    const ox = (Math.random() - 0.5) * 34 * s;
    c.setAttribute('cx', (wx + ox).toFixed(1));
    c.setAttribute('cy', (wy - 1).toFixed(1));
    c.setAttribute('rx', (5.5 * s).toFixed(1));
    c.setAttribute('ry', (3.2 * s).toFixed(1));
    c.setAttribute('fill', '#E8DFC8');
    c.setAttribute('opacity', '0.45');
    c.setAttribute('class', 'dust-puff');
    els.pastureEffectsLayer.appendChild(c);
    setTimeout(() => c.remove(), 680);
  }

  function callHorseToFront(faceRight = true) {
    motion.mode = 'care';
    motion.arriveSniff = false;
    motion.targetZ = 0.67;
    motion.targetX = 212;
    if (faceRight) motion.facing = 1;
    motion.modeUntil = performance.now() + 5000;
  }

  function pickNextWanderGoal(now) {
    if (motion.mode === 'stand' && Math.random() < 0.3) {
      motion.mode = 'graze';
      motion.modeUntil = now + 3600 + Math.random() * 2000;
      return;
    }

    const nextZ = 0.12 + Math.random() * 0.82;
    const s = depthScale(nextZ);
    const minX = 16 + 108 * s;
    const maxX = 390 + 16 - 110 * s;
    let nextX = minX + Math.random() * (maxX - minX);
    if (Math.abs(nextX - motion.x) < 42 && Math.abs(nextZ - motion.z) < 0.25) {
      nextX = motion.x > 212 ? minX + 18 : maxX - 18;
    }
    motion.arriveSniff = false;
    motion.targetZ = nextZ;
    motion.targetX = clampWorldX(nextX, nextZ);
    motion.mode = 'walk';
    motion.modeUntil = now + 8000;
  }

  function isModalOpen() {
    return Boolean((els.modalBackdrop && !els.modalBackdrop.classList.contains('hidden')) || activeHoofGame !== null);
  }

  function applyHorseMotionTransforms(now) {
    const s = depthScale(motion.z);
    const wy = worldY(motion.z);

    els.horseStageGroup.setAttribute(
      'transform',
      `translate(${motion.x.toFixed(2)}, ${wy.toFixed(2)}) scale(${s.toFixed(4)}) translate(-212, -294)`
    );

    const safeScaleX = Math.abs(motion.facingScale) < 0.08
      ? (motion.facingScale >= 0 ? 0.08 : -0.08)
      : motion.facingScale;
    els.horseFlipRig.setAttribute(
      'transform',
      `translate(212, 0) scale(${safeScaleX.toFixed(3)}, 1) translate(-212, 0)`
    );

    const isTrot = motion.mode === 'minigame' || motion.mode === 'care' || motion.mode === 'trot-to';
    const amp = motion.legAmp;
    const p = motion.walkPhase;

    let angNH = 0; let liftNH = 0;
    let angNF = 0; let liftNF = 0;
    let angFH = 0; let liftFH = 0;
    let angFF = 0; let liftFF = 0;
    let bobY = 0;
    let tailExtra = 0;
    let shadowScale = 1;

    if (amp > 0.01) {
      const swingMax = isTrot ? 21 : 16.5;
      const liftMax = isTrot ? 5.2 : 3.0;
      const pNH = p;
      const pNF = p + Math.PI * 0.55;
      const pFH = p + Math.PI;
      const pFF = p + Math.PI * 1.55;

      angNH = Math.sin(pNH) * swingMax * amp;
      liftNH = -Math.max(0, Math.cos(pNH)) * liftMax * amp;
      angNF = Math.sin(pNF) * swingMax * amp;
      liftNF = -Math.max(0, Math.cos(pNF)) * liftMax * amp;
      angFH = Math.sin(pFH) * swingMax * amp;
      liftFH = -Math.max(0, Math.cos(pFH)) * liftMax * amp;
      angFF = Math.sin(pFF) * swingMax * amp;
      liftFF = -Math.max(0, Math.cos(pFF)) * liftMax * amp;

      bobY = -Math.abs(Math.sin(p)) * (isTrot ? 4.4 : 2.3) * amp;
      tailExtra = Math.sin(p) * 5.5 * amp;
      shadowScale = 1 - Math.abs(Math.sin(p)) * 0.04 * amp;
    }

    // Gesture overrides blended smoothly on top of gait/idle
    let bodyTransform = Math.abs(bobY) > 0.02 ? `translate(0, ${bobY.toFixed(2)})` : '';
    let rearEnv = 0;

    if (now < motion.rearUntil) {
      const u = clampStat((now - motion.rearStart) / Math.max(1, motion.rearUntil - motion.rearStart), 0, 1);
      rearEnv = Math.pow(Math.sin(u * Math.PI), 0.72);
      const rearDeg = -17 * rearEnv;
      const liftY = -4 * rearEnv;
      bodyTransform = `translate(0, ${(bobY + liftY).toFixed(2)}) rotate(${rearDeg.toFixed(2)}, 170, 292)`;
      const wave = Math.sin(u * Math.PI * 3.5) * 9 * rearEnv;
      angNF = -36 * rearEnv + wave;
      liftNF = -5 * rearEnv;
      angFF = -30 * rearEnv - wave;
      liftFF = -4 * rearEnv;
      angNH += 13 * rearEnv;
      angFH += 13 * rearEnv;
      tailExtra += 16 * rearEnv;
      shadowScale *= 1 - 0.12 * rearEnv;
    } else if (now < motion.kickUntil) {
      const u = clampStat((now - motion.kickStart) / Math.max(1, motion.kickUntil - motion.kickStart), 0, 1);
      const kEnv = Math.pow(Math.sin(u * Math.PI), 0.72);
      bodyTransform = `translate(0, ${(bobY - 6.5 * kEnv).toFixed(2)}) rotate(${(6.5 * kEnv).toFixed(2)}, 250, 270)`;
      angNH += 36 * kEnv;
      liftNH -= 3 * kEnv;
      angFH += 28 * kEnv;
      liftFH -= 2.5 * kEnv;
      angNF -= 6 * kEnv;
      angFF -= 5 * kEnv;
      tailExtra += 26 * kEnv;
    } else if (now < motion.pawUntil) {
      const u = clampStat((now - motion.pawStart) / Math.max(1, motion.pawUntil - motion.pawStart), 0, 1);
      const w = Math.abs(Math.sin(u * Math.PI * 2));
      angNF += -34 * w;
      liftNF += -9.5 * w;
      // Trigger dust puff + hoof clop on each downward tap of the paw
      const beat = u > 0.48 && motion.pawBeat < 1 ? 1 : (u > 0.92 && motion.pawBeat < 2 ? 2 : 0);
      if (beat > motion.pawBeat) {
        motion.pawBeat = beat;
        const frontX = motion.x + motion.facing * 42 * s;
        spawnDustPuff(frontX, wy, s);
        if (beat === 1) AudioEngine.hoofStep(false);
      }
    }

    const applyLeg = (el, ang, lift, cx, cy) => {
      if (Math.abs(ang) > 0.05 || Math.abs(lift) > 0.05) {
        el.setAttribute('transform', `translate(0, ${lift.toFixed(2)}) rotate(${ang.toFixed(2)}, ${cx}, ${cy})`);
      } else {
        el.removeAttribute('transform');
      }
    };

    applyLeg(els.legNearHind, angNH, liftNH, 163, 236);
    applyLeg(els.legNearFront, angNF, liftNF, 254, 236);
    applyLeg(els.legFarHind, angFH, liftFH, 189, 232);
    applyLeg(els.legFarFront, angFF, liftFF, 271, 232);

    if (bodyTransform) {
      els.horseBodyBob.setAttribute('transform', bodyTransform);
    } else {
      els.horseBodyBob.removeAttribute('transform');
    }

    if (Math.abs(tailExtra) > 0.05) {
      els.horseTailWalkWrap.setAttribute('transform', `rotate(${tailExtra.toFixed(2)}, 138, 197)`);
    } else {
      els.horseTailWalkWrap.removeAttribute('transform');
    }

    if (Math.abs(shadowScale - 1) > 0.002) {
      els.horseShadowGroup.setAttribute('transform', `translate(212, 295) scale(${shadowScale.toFixed(3)}, 1) translate(-212, -295)`);
    } else {
      els.horseShadowGroup.removeAttribute('transform');
    }

    els.horseBodyGroup.classList.toggle('is-walking', amp > 0.08);

    // Grazing + playful head gestures (strictly pure rotation around neck base 260, 190)
    const g = motion.grazeBlend;
    const walkNod = amp > 0.01 ? Math.sin(p * 2) * 1.9 * amp : 0;
    const nibble = g > 0.7 ? Math.sin(now / 180) * 2.2 * g : 0;
    const lookUpAngle = -20 * motion.lookUpBlend;
    const cuddleAngle = (-6 + Math.sin(now / 360) * 2.4) * motion.cuddleBlend;
    let boopAngle = 0;
    if (now < motion.boopUntil) {
      const u = clampStat((now - motion.boopStart) / Math.max(1, motion.boopUntil - motion.boopStart), 0, 1);
      boopAngle = Math.sin(u * Math.PI * 2.5) * -10 * (1 - u);
    }
    let shakeAngle = 0;
    if (now < motion.shakeUntil) {
      const u = clampStat((now - motion.shakeStart) / Math.max(1, motion.shakeUntil - motion.shakeStart), 0, 1);
      shakeAngle = Math.sin(u * Math.PI * 5.0) * 8.5 * (1 - u);
    }
    const rearHead = 8 * rearEnv;

    const headAngle = 54 * g + walkNod + nibble + lookUpAngle + cuddleAngle + boopAngle + shakeAngle + rearHead;
    if (Math.abs(headAngle) > 0.05) {
      els.horseHeadWalkWrap.setAttribute(
        'transform',
        `rotate(${headAngle.toFixed(2)}, 260, 190)`
      );
    } else {
      els.horseHeadWalkWrap.removeAttribute('transform');
    }

    // 2.5D Layered Parallax (combines horse exploration + pointer/gyro tilt)
    const horsePanX = clampStat((motion.x - 212) / 96, -1, 1);
    const horsePanY = clampStat((motion.z - 0.55) * 1.4, -1, 1);
    const px = motion.parallaxX;
    const py = motion.parallaxY;

    if (els.celestialGroup) {
      els.celestialGroup.setAttribute('transform', `translate(${(-px * 3).toFixed(2)}, ${(-py * 2).toFixed(2)})`);
    }
    if (els.farRidgeLayer) {
      els.farRidgeLayer.setAttribute('transform', `translate(${(-px * 5).toFixed(2)}, ${(-py * 2).toFixed(2)})`);
    }
    if (els.backHillLayer) {
      els.backHillLayer.setAttribute('transform', `translate(${(-px * 9).toFixed(2)}, ${(-py * 3.5).toFixed(2)})`);
    }
    if (els.fenceLayer) {
      els.fenceLayer.setAttribute('transform', `translate(${(-px * 13).toFixed(2)}, ${(-py * 4.5).toFixed(2)})`);
    }
    if (els.frontHillLayer) {
      els.frontHillLayer.setAttribute('transform', `translate(${(-px * 15).toFixed(2)}, ${(-py * 5).toFixed(2)})`);
    }
    if (els.foregroundDepthLayer) {
      els.foregroundDepthLayer.setAttribute('transform', `translate(${(-px * 22).toFixed(2)}, ${(-py * 7).toFixed(2)})`);
    }

    // Keep target parallax smoothly updated for next frame
    motion._goalPanX = horsePanX * 0.55 + motion.tiltX * 0.45;
    motion._goalPanY = horsePanY * 0.4 + motion.tiltY * 0.45;
  }

  function startMotionLoop() {
    let lastTs = performance.now();
    motion.modeUntil = lastTs + 3200;

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!document.hidden) {
        const canWander = state.welcomeCompleted && !state.horse.isSleeping && !activeTray && !activeMinigame && !isModalOpen() && !motion.isCuddling;

        if (state.horse.isSleeping) {
          motion.mode = 'stand';
          motion.targetX = motion.x;
          motion.targetZ = motion.z;
        } else if (canWander && (motion.mode === 'stand' || motion.mode === 'graze') && now >= motion.modeUntil) {
          pickNextWanderGoal(now);
        }

        const dx = motion.targetX - motion.x;
        const dz = motion.targetZ - motion.z;
        const dyWorld = dz * 32;
        const dist = Math.hypot(dx, dyWorld);

        const isMeadowTrot = activeMinigame && activeMinigame.type === 'trot';
        const isMoving = dist > 1.8 || isMeadowTrot;

        if (dist > 1.8 && !state.horse.isSleeping) {
          const speed = (motion.mode === 'care' || motion.mode === 'minigame' || motion.mode === 'trot-to') ? 112 : 48;
          const step = Math.min(dist, speed * dt);
          motion.x += (dx / dist) * step;
          motion.z += (dz / dist) * step;

          if (Math.abs(dx) > 3.5) {
            motion.facing = dx >= 0 ? 1 : -1;
          }
        } else if (motion.mode === 'walk' || motion.mode === 'trot-to') {
          motion.x = motion.targetX;
          motion.z = motion.targetZ;
          if (motion.arriveSniff) {
            motion.arriveSniff = false;
            motion.mode = 'graze';
            motion.modeUntil = now + 2400;
            spawnMeadowPetals(motion.x + motion.facing * 26, worldY(motion.z));
            AudioEngine.snort();
          } else if (canWander) {
            if (Math.random() < 0.38) {
              motion.mode = 'graze';
              motion.modeUntil = now + 3500 + Math.random() * 1800;
            } else {
              motion.mode = 'stand';
              motion.modeUntil = now + 3000 + Math.random() * 2400;
            }
          } else {
            motion.mode = 'stand';
          }
        } else if (motion.mode === 'care') {
          motion.x = motion.targetX;
          motion.z = motion.targetZ;
          motion.facing = 1;
        }

        if (isMeadowTrot) {
          motion.facing = 1;
          motion.fenceScroll = (motion.fenceScroll + dt * 88) % 92;
          els.fenceScrollGroup.setAttribute('transform', `translate(${(-motion.fenceScroll).toFixed(2)}, 0)`);
          els.fgGrassScroll.setAttribute('transform', `translate(${(-(motion.fenceScroll * 1.15) % 92).toFixed(2)}, 0)`);
        } else if (motion.fenceScroll !== 0) {
          motion.fenceScroll = 0;
          els.fenceScrollGroup.removeAttribute('transform');
          els.fgGrassScroll.removeAttribute('transform');
        }

        // Smooth facing turn
        motion.facingScale += (motion.facing - motion.facingScale) * Math.min(1, dt * 10);

        // Smooth gait amp & phase
        const ampTarget = isMoving ? 1 : 0;
        motion.legAmp += (ampTarget - motion.legAmp) * Math.min(1, dt * 8.5);
        if (motion.legAmp > 0.01) {
          const isTrot = motion.mode === 'minigame' || motion.mode === 'care' || motion.mode === 'trot-to';
          motion.walkPhase += dt * (isTrot ? 13.5 : 8.2);
          const dustInterval = isTrot ? 240 : 420;
          if (motion.legAmp > 0.45 && now - motion.lastDustAt > dustInterval) {
            motion.lastDustAt = now;
            spawnDustPuff(motion.x, worldY(motion.z), depthScale(motion.z));
          }
          const stepInterval = isTrot ? 330 : 530;
          if (motion.legAmp > 0.5 && now - motion.lastStepAt > stepInterval) {
            motion.lastStepAt = now;
            AudioEngine.hoofStep(isTrot);
          }
        }

        // Grazing, sky-gaze, and cuddle blends
        const grazeGoal = (motion.mode === 'graze' && !isMoving && !state.horse.isSleeping && !activeTray && !activeMinigame && now >= motion.lookUpUntil && !motion.isCuddling) ? 1 : 0;
        motion.grazeBlend += (grazeGoal - motion.grazeBlend) * Math.min(1, dt * 3.4);

        const lookGoal = (now < motion.lookUpUntil && !state.horse.isSleeping) ? 1 : 0;
        motion.lookUpBlend += (lookGoal - motion.lookUpBlend) * Math.min(1, dt * 6.0);

        const cuddleGoal = (motion.isCuddling && !state.horse.isSleeping) ? 1 : 0;
        motion.cuddleBlend += (cuddleGoal - motion.cuddleBlend) * Math.min(1, dt * 6.5);

        // Smooth camera parallax
        const gx = motion._goalPanX || 0;
        const gy = motion._goalPanY || 0;
        motion.parallaxX += (gx - motion.parallaxX) * Math.min(1, dt * 3.5);
        motion.parallaxY += (gy - motion.parallaxY) * Math.min(1, dt * 3.5);

        applyHorseMotionTransforms(now);
      }

      requestAnimationFrame(tick);
    }

    applyHorseMotionTransforms(lastTs);
    requestAnimationFrame(tick);
  }

  // -------------------- TRAYS & MODES --------------------
  function setActiveTray(trayName) {
    if (activeMinigame) stopMinigame(false);
    if (!trayName) closeHoofCloseup();
    activeTray = trayName;

    els.dockMain.classList.toggle('hidden', trayName !== null);
    els.trayFeed.classList.toggle('hidden', trayName !== 'feed');
    els.trayGroom.classList.toggle('hidden', trayName !== 'groom');
    els.trayPlay.classList.toggle('hidden', trayName !== 'play');

    const isGroom = trayName === 'groom';
    els.groomHud.classList.toggle('hidden', !isGroom);
    els.pastureStage.classList.toggle('touch-lock', isGroom);

    if (trayName) {
      callHorseToFront(true);
    } else if (!state.horse.isSleeping) {
      motion.mode = 'stand';
      motion.modeUntil = performance.now() + 2600;
    }

    if (isGroom) {
      setGroomTool(groomTool);
    } else {
      els.hoofTargetsLayer.classList.add('hidden');
    }
  }

  function setGroomTool(tool) {
    groomTool = tool;
    els.toolCurry.classList.toggle('active', tool === 'curry');
    els.toolHoof.classList.toggle('active', tool === 'hoof');
    els.hoofTargetsLayer.classList.toggle('hidden', tool !== 'hoof');

    if (tool === 'curry') {
      els.groomTrayHint.textContent = 'Slide finger across coat to brush!';
      updateGroomHud('Coat Sparkle', curryProgress);
    } else {
      els.groomTrayHint.textContent = 'Tap a glowing hoof for close-up cleaning!';
      const count = hoovesCleaned.filter(Boolean).length;
      updateGroomHud(`Hooves ${count}/4`, (count / 4) * 100);
      renderHoofTargets();
    }
  }

  function updateGroomHud(label, pct) {
    els.groomHudLabel.textContent = label;
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    els.groomMeterFill.style.width = `${clamped}%`;
    els.groomHudPct.textContent = `${clamped}%`;
  }

  function renderHoofTargets() {
    els.hoofTargetsLayer.querySelectorAll('.hoof-target').forEach((node) => {
      const idx = Number(node.getAttribute('data-hoof'));
      node.classList.toggle('hidden', Boolean(hoovesCleaned[idx]));
    });
  }

  // -------------------- CARE & FREE-FORM PLAYFUL GESTURES --------------------
  let blushTimer = null;
  let cuddleHeartTimer = null;
  let lastFunSoundAt = 0;
  let lastDragPetAt = 0;
  let lastDragNickerAt = 0;
  let lastGrassTapAt = 0;
  let lastGrassTapX = 0;
  let lastGrassTapY = 0;

  function restartAnimClass(el, cls, ms = 680) {
    if (!el) return;
    el.classList.remove(cls);
    void el.getBoundingClientRect();
    el.classList.add(cls);
    clearTimeout(el[`__animTimer_${cls}`]);
    el[`__animTimer_${cls}`] = setTimeout(() => {
      el.classList.remove(cls);
    }, ms);
  }

  function flashBlush(ms = 900) {
    if (!els.horseBlush) return;
    els.horseBlush.classList.add('blush-bright');
    if (blushTimer) clearTimeout(blushTimer);
    blushTimer = setTimeout(() => {
      if (!motion.isCuddling && els.horseBlush) {
        els.horseBlush.classList.remove('blush-bright');
      }
    }, ms);
  }

  function clientToStagePct(clientX, clientY, fallbackLocalX = 274, fallbackLocalY = 134) {
    const rect = els.pastureStage.getBoundingClientRect();
    if (clientX && clientY && rect.width > 0 && rect.height > 0) {
      return {
        x: Math.max(6, Math.min(94, ((clientX - rect.left) / rect.width) * 100)),
        y: Math.max(6, Math.min(94, ((clientY - rect.top) / rect.height) * 100))
      };
    }
    return getHorseStagePct(fallbackLocalX, fallbackLocalY);
  }

  function stopHorseToPresent(durationMs = 4200) {
    motion.mode = 'stand';
    motion.arriveSniff = false;
    motion.targetX = motion.x;
    motion.targetZ = motion.z;
    motion.modeUntil = performance.now() + durationMs;
  }

  function grantPlayfulBondReward(xpGain = 3, joyBoost = 2) {
    const now = Date.now();
    if (now - lastPetXpAt >= 2600) {
      lastPetXpAt = now;
      state.stats.joy = clampStat(state.stats.joy + joyBoost, 25, 100);
      state.history.petsGiven += 1;
      addBondXp(xpGain);
    } else {
      renderHudAndStats();
    }
  }

  function pickLine(lines) {
    return lines[Math.floor(Math.random() * lines.length)];
  }

  function handlePet(clientX, clientY) {
    if (activeMinigame) return;
    if (activeTray === 'groom') return;

    ensureAwake();
    stopHorseToPresent(4500);

    AudioEngine.pet();
    triggerHeadReaction('react-pet', 'happy', 750);
    flashBlush(850);

    const pos = clientToStagePct(clientX, clientY, 274, 134);
    spawnBurst(pos.x, pos.y, ['💖', '💕', '✨'], 3);
    grantPlayfulBondReward(5, 5);
  }

  function triggerNoseBoop(clientX, clientY) {
    ensureAwake();
    stopHorseToPresent(4200);
    const now = performance.now();
    motion.boopStart = now;
    motion.boopUntil = now + 580;

    AudioEngine.boop();
    triggerHeadReaction('react-pet', 'happy', 820);
    flashBlush(950);

    const pos = clientToStagePct(clientX, clientY, 310, 158);
    spawnBurst(pos.x, pos.y, ['💖', '✨', '🌸'], 4);
    showHorseBubble(pickLine([
      `*boop!* ${state.horse.name} crinkles her soft nose!`,
      `Boop! *soft happy snort*`,
      `Hehe, right on the snoot!`
    ]));
    grantPlayfulBondReward(3, 3);
  }

  function triggerEarTickle(clientX, clientY) {
    ensureAwake();
    stopHorseToPresent(4200);
    const now = performance.now();
    motion.boopStart = now;
    motion.boopUntil = now + 460;

    restartAnimClass(els.nearEar, 'ear-fast-wiggle', 600);
    restartAnimClass(els.farEar, 'ear-fast-wiggle', 600);
    AudioEngine.earFlick();
    triggerHeadReaction('react-pet', 'happy', 760);

    const pos = clientToStagePct(clientX, clientY, 265, 92);
    spawnBurst(pos.x, pos.y, ['🎵', '✨', '🌼'], 4);
    showHorseBubble(pickLine([
      `*wiggle wiggle!* That tickles her ears!`,
      `Both ears perk right up at you!`,
      `${state.horse.name} flicks her velvet ears!`
    ]));
    grantPlayfulBondReward(3, 3);
  }

  function triggerManeShake(clientX, clientY) {
    ensureAwake();
    stopHorseToPresent(4200);
    const now = performance.now();
    motion.shakeStart = now;
    motion.shakeUntil = now + 640;

    restartAnimClass(els.nearEar, 'ear-fast-wiggle', 560);
    AudioEngine.nicker();
    triggerHeadReaction('react-pet', 'happy', 820);
    flashBlush(900);

    const pos = clientToStagePct(clientX, clientY, 242, 145);
    spawnBurst(pos.x, pos.y, ['✨', '🌟', '💛'], 5);
    showHorseBubble(pickLine([
      `*happy shake!* ${state.horse.name} tosses her silky mane!`,
      `Ooh, mane scratches are her favorite!`,
      `*affectionate nicker*`
    ]));
    grantPlayfulBondReward(3, 3);
  }

  function triggerBellyWiggle(clientX, clientY) {
    ensureAwake();
    stopHorseToPresent(4200);

    restartAnimClass(els.horseTrotRig, 'anim-wiggle', 660);
    AudioEngine.pet();
    triggerHeadReaction('react-pet', 'happy', 800);
    flashBlush(900);

    const pos = clientToStagePct(clientX, clientY, 212, 215);
    spawnBurst(pos.x, pos.y, ['💖', '💕', '✨'], 4);
    showHorseBubble(pickLine([
      `*happy pony bounce!*`,
      `${state.horse.name} leans warmly into your hand!`,
      `So cozy! *gentle nicker*`
    ]));
    grantPlayfulBondReward(4, 4);
  }

  function triggerCheekyKick(clientX, clientY) {
    ensureAwake();
    stopHorseToPresent(4400);
    const now = performance.now();
    motion.rearUntil = 0;
    motion.pawUntil = 0;
    motion.kickStart = now;
    motion.kickUntil = now + 660;

    restartAnimClass(els.horseTail, 'tail-fast-swish', 640);
    AudioEngine.tailSwish();
    triggerHeadReaction('react-pet', 'happy', 780);

    const s = depthScale(motion.z);
    spawnDustPuff(motion.x - motion.facing * 52 * s, worldY(motion.z), s);
    const pos = clientToStagePct(clientX, clientY, 130, 225);
    spawnBurst(pos.x, pos.y, ['⭐', '💨', '✨'], 5);
    showHorseBubble(pickLine([
      `*swish & hop!* A cheeky little playful kick!`,
      `Careful! Ticklish tail alert! 😄`,
      `*playful tail swish!*`
    ]));
    grantPlayfulBondReward(3, 4);
  }

  function triggerHoofPaw(clientX, clientY) {
    ensureAwake();
    stopHorseToPresent(4400);
    const now = performance.now();
    motion.rearUntil = 0;
    motion.kickUntil = 0;
    motion.pawStart = now;
    motion.pawUntil = now + 960;
    motion.pawBeat = 0;

    const s = depthScale(motion.z);
    spawnDustPuff(motion.x + motion.facing * 42 * s, worldY(motion.z), s);
    AudioEngine.hoofStep(false);
    triggerHeadReaction('react-pet', 'happy', 900);

    const pos = clientToStagePct(clientX, clientY, 256, 280);
    spawnBurst(pos.x, pos.y, ['✨', '🌾', '💫'], 4);
    showHorseBubble(pickLine([
      `*clop clop!* Asking politely for extra attention!`,
      `Tip-tap goes her front hoof!`,
      `${state.horse.name} paws the meadow grass!`
    ]));
    grantPlayfulBondReward(3, 3);
  }

  function triggerJoyfulRear(clientX, clientY) {
    ensureAwake();
    stopHorseToPresent(4800);
    const now = performance.now();
    motion.kickUntil = 0;
    motion.pawUntil = 0;
    motion.rearStart = now;
    motion.rearUntil = now + 980;

    restartAnimClass(els.horseTail, 'tail-fast-swish', 900);
    restartAnimClass(els.nearEar, 'ear-fast-wiggle', 750);
    AudioEngine.whinny();
    setTimeout(() => AudioEngine.hoofStep(true), 760);

    triggerHeadReaction('react-pet', 'happy', 1050);
    flashBlush(1100);

    const s = depthScale(motion.z);
    setTimeout(() => spawnDustPuff(motion.x + motion.facing * 32 * s, worldY(motion.z), s), 740);
    const pos = clientToStagePct(clientX, clientY, 232, 160);
    spawnBurst(pos.x, pos.y, ['🌟', '💖', '🎵', '✨'], 7);
    showHorseBubble(pickLine([
      `Wheee!! ${state.horse.name} bursts into a joyful rear!`,
      `Look at that proud little prance! 🌟`,
      `*happy greeting whinny!*`
    ]));
    grantPlayfulBondReward(5, 6);
  }

  function startCuddle(clientX, clientY) {
    if (activeMinigame || activeTray === 'groom') return;
    ensureAwake();
    stopHorseToPresent(6000);
    motion.isCuddling = true;

    if (els.cuddleAura) els.cuddleAura.classList.add('active');
    if (els.horseBlush) els.horseBlush.classList.add('blush-bright');
    setExpression('happy');
    AudioEngine.sigh();
    setTimeout(() => {
      if (motion.isCuddling) AudioEngine.nicker();
    }, 420);

    const pos = clientToStagePct(clientX, clientY, 260, 140);
    spawnBurst(pos.x, pos.y, ['💗', '💖', '✨'], 5);
    showHorseBubble(pickLine([
      `*cozy cuddle* ${state.horse.name} melts right into your hug...`,
      `Warmest meadow hug ever 💖`,
      `*soft sleepy purr...*`
    ]), 2800);
    grantPlayfulBondReward(5, 5);

    if (cuddleHeartTimer) clearInterval(cuddleHeartTimer);
    cuddleHeartTimer = setInterval(() => {
      if (!motion.isCuddling) {
        clearInterval(cuddleHeartTimer);
        cuddleHeartTimer = null;
        return;
      }
      const p = getHorseStagePct(264, 134);
      spawnParticle(p.x + (Math.random() - 0.5) * 14, p.y - 4, Math.random() > 0.3 ? '💖' : '✨');
    }, 460);
  }

  function endCuddle() {
    if (!motion.isCuddling) return;
    motion.isCuddling = false;
    if (cuddleHeartTimer) {
      clearInterval(cuddleHeartTimer);
      cuddleHeartTimer = null;
    }
    if (els.cuddleAura) els.cuddleAura.classList.remove('active');
    if (els.horseBlush) els.horseBlush.classList.remove('blush-bright');
    if (!state.horse.isSleeping) setExpression('normal');
  }

  function handleFreePetDrag(clientX, clientY) {
    if (activeMinigame || activeTray === 'groom') return;
    ensureAwake();
    stopHorseToPresent(4200);
    flashBlush(750);
    triggerHeadReaction('react-pet', 'happy', 650);

    const now = Date.now();
    if (now - lastDragPetAt >= 135) {
      lastDragPetAt = now;
      const pos = clientToStagePct(clientX, clientY, 240, 180);
      spawnParticle(pos.x, pos.y, Math.random() > 0.4 ? '💖' : '✨');
    }
    if (now - lastDragNickerAt >= 1100) {
      lastDragNickerAt = now;
      AudioEngine.nicker();
      grantPlayfulBondReward(3, 3);
    }
  }

  function triggerSkyWish(clientX, clientY) {
    spawnWishStar(clientX, clientY);
    restartAnimClass(els.celestialGroup, 'anim-moon-pulse', 920);
    AudioEngine.wishChime();

    const pos = clientToStagePct(clientX, clientY, 20, 22);
    spawnBurst(pos.x, pos.y, ['🌠', '✨', '⭐'], 4);

    if (state.horse.isSleeping) {
      const head = getHorseStagePct(274, 118);
      spawnBurst(head.x, head.y, ['🌙', '✨'], 3);
      showHorseBubble(`Starlight dreams for ${state.horse.name}...`);
    } else {
      motion.lookUpUntil = performance.now() + 2100;
      restartAnimClass(els.nearEar, 'ear-fast-wiggle', 540);
      triggerHeadReaction('react-pet', 'happy', 950);
      showHorseBubble(pickLine([
        `${state.horse.name} watches the wishing star! ✨`,
        `Make a cozy wish on the twilight sky! 🌠`,
        `Sparkles above the pasture!`
      ]));
      grantPlayfulBondReward(2, 3);
    }
  }

  function triggerPastureSceneryTap(kind, clientX, clientY) {
    const pos = clientToStagePct(clientX, clientY, 50, 40);
    if (kind === 'butterfly') {
      AudioEngine.earFlick();
      spawnBurst(pos.x, pos.y, ['🦋', '✨', '🌸'], 5);
      if (!state.horse.isSleeping) {
        motion.lookUpUntil = performance.now() + 1200;
        restartAnimClass(els.nearEar, 'ear-fast-wiggle', 520);
        showHorseBubble(`${state.horse.name} watches the butterflies dance!`);
      }
    } else if (kind === 'lantern') {
      AudioEngine.wishChime();
      spawnBurst(pos.x, pos.y, ['✨', '🌟', '💛'], 5);
      if (!state.horse.isSleeping) {
        AudioEngine.nicker();
        showHorseBubble(`The warm fence lantern glows softly! 🏮`);
      }
    }
  }

  const TREATS = {
    hay: { name: 'Sweet Hay', emoji: '🌾', hunger: 28, joy: 4, xp: 6 },
    carrot: { name: 'Crisp Carrot', emoji: '🥕', hunger: 20, joy: 8, xp: 10 },
    apple: { name: 'Honeycrisp Apple', emoji: '🍎', hunger: 18, joy: 14, xp: 12 },
    peppermint: { name: 'Peppermint Treat', emoji: '🍬', hunger: 6, joy: 22, xp: 16 }
  };

  function feedTreat(treatId) {
    const treat = TREATS[treatId];
    if (!treat) return;

    if (treatId === 'peppermint') {
      const rem = Math.ceil((lastPeppermintAt + 60000 - Date.now()) / 1000);
      if (rem > 0) {
        showToast(`Peppermint ready in ${rem}s — try an apple or carrot!`, 2000);
        return;
      }
      lastPeppermintAt = Date.now();
    }

    ensureAwake();
    AudioEngine.crunch(treatId);
    triggerHeadReaction('react-chew', 'chew', 950);
    const muzzlePos = getHorseStagePct(306, 158);
    spawnBurst(muzzlePos.x, muzzlePos.y, [treat.emoji, '💖', '✨'], 5);

    state.stats.hunger = clampStat(state.stats.hunger + treat.hunger, 15, 100);
    state.stats.joy = clampStat(state.stats.joy + treat.joy, 25, 100);
    state.history.treatsFed += 1;

    showHorseBubble(`Munch munch! ${state.horse.name} loves ${treat.name.toLowerCase()}!`);
    addBondXp(treat.xp);
  }

  function advanceBrushStroke(clientX, clientY) {
    if (activeTray !== 'groom' || groomTool !== 'curry') return;
    ensureAwake();

    const rect = els.pastureStage.getBoundingClientRect();
    const pctX = ((clientX - rect.left) / rect.width) * 100;
    const pctY = ((clientY - rect.top) / rect.height) * 100;
    const horseCenter = getHorseStagePct(212, 200);
    if (Math.abs(pctX - horseCenter.x) > 38 || pctY < 28 || pctY > 94) return;

    const now = Date.now();
    if (now - lastBrushSoundAt > 140) {
      lastBrushSoundAt = now;
      AudioEngine.brush();
      spawnParticle(pctX, pctY, Math.random() > 0.45 ? '✨' : '🫧');
    }

    curryProgress += 3.6;
    state.stats.cleanliness = clampStat(state.stats.cleanliness + 0.85, 20, 100);
    renderHorseState();
    renderHudAndStats();
    updateGroomHud('Coat Sparkle', curryProgress);

    if (curryProgress >= 100) {
      curryProgress = 0;
      state.stats.cleanliness = clampStat(state.stats.cleanliness + 18, 20, 100);
      state.stats.joy = clampStat(state.stats.joy + 6, 25, 100);
      state.history.brushesCompleted += 1;
      AudioEngine.snort();
      AudioEngine.tone(659.25, 0.22, 'sine', 0.045, 0.16);
      triggerHeadReaction('react-pet', 'happy', 900);
      spawnBurst(horseCenter.x, horseCenter.y, ['✨', '🌟', '💖'], 8);
      showHorseBubble(`${state.horse.name}'s coat is gleaming!`);
      updateGroomHud('Coat Sparkle', 100);
      addBondXp(18);
      setTimeout(() => {
        if (activeTray === 'groom' && groomTool === 'curry') {
          updateGroomHud('Coat Sparkle', 0);
        }
      }, 900);
    }
  }

  function handleHoofPick(idx) {
    if (hoovesCleaned[idx]) return;
    openHoofCloseup(idx);
  }

  // -------------------- CLOSE-UP HOOF PICKING MINI-GAME --------------------
  const HOOF_NAMES = ['Back Left Hoof', 'Back Right Hoof', 'Front Left Hoof', 'Front Right Hoof'];

  function createHoofDebrisPieces() {
    const jitter = (n) => n + (Math.random() - 0.5) * 6;
    return [
      { id: 0, type: 'mud', x: jitter(122), y: jitter(150), r: 16, rot: -18, hp: 2, maxHp: 2, removed: false, lastHitAt: 0 },
      { id: 1, type: 'stone', x: jitter(136), y: jitter(194), r: 13, rot: 14, hp: 2, maxHp: 2, removed: false, lastHitAt: 0 },
      { id: 2, type: 'straw', x: jitter(108), y: jitter(206), r: 14, rot: 36, hp: 1, maxHp: 1, removed: false, lastHitAt: 0 },
      { id: 3, type: 'mud', x: jitter(196), y: jitter(152), r: 16, rot: 22, hp: 2, maxHp: 2, removed: false, lastHitAt: 0 },
      { id: 4, type: 'stone', x: jitter(184), y: jitter(195), r: 13, rot: -20, hp: 2, maxHp: 2, removed: false, lastHitAt: 0 },
      { id: 5, type: 'mud', x: jitter(158), y: jitter(238), r: 17, rot: 8, hp: 2, maxHp: 2, removed: false, lastHitAt: 0 },
      { id: 6, type: 'straw', x: jitter(208), y: jitter(210), r: 14, rot: -32, hp: 1, maxHp: 1, removed: false, lastHitAt: 0 }
    ];
  }

  function renderHoofDebrisSvg() {
    if (!activeHoofGame) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    els.hoofDebrisLayer.innerHTML = '';

    for (const p of activeHoofGame.pieces) {
      if (p.removed) continue;
      const g = document.createElementNS(svgNS, 'g');
      g.setAttribute('class', 'hoof-debris-piece');
      g.setAttribute('data-piece-id', String(p.id));
      const scale = p.hp < p.maxHp ? 0.84 : 1;
      g.setAttribute('transform', `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) rotate(${p.rot}) scale(${scale})`);

      const hit = document.createElementNS(svgNS, 'circle');
      hit.setAttribute('r', '22');
      hit.setAttribute('fill', 'transparent');
      g.appendChild(hit);

      if (p.type === 'mud') {
        const lump = document.createElementNS(svgNS, 'path');
        lump.setAttribute('d', 'M-13 -4 C-16 -12 -5 -16 4 -12 C13 -15 17 -4 13 6 C14 14 2 15 -7 12 C-15 10 -15 2 -13 -4 Z');
        lump.setAttribute('fill', '#593A23');
        const hi = document.createElementNS(svgNS, 'ellipse');
        hi.setAttribute('cx', '-3');
        hi.setAttribute('cy', '-4');
        hi.setAttribute('rx', '6');
        hi.setAttribute('ry', '4');
        hi.setAttribute('fill', '#775134');
        const speck = document.createElementNS(svgNS, 'circle');
        speck.setAttribute('cx', '6');
        speck.setAttribute('cy', '4');
        speck.setAttribute('r', '2.5');
        speck.setAttribute('fill', '#442A17');
        g.append(lump, hi, speck);
      } else if (p.type === 'stone') {
        const rock = document.createElementNS(svgNS, 'polygon');
        rock.setAttribute('points', '-11,-3 -4,-11 8,-9 13,1 6,10 -7,9 -12,3');
        rock.setAttribute('fill', '#878E99');
        const facet = document.createElementNS(svgNS, 'polygon');
        facet.setAttribute('points', '-9,-2 -3,-9 6,-7 2,2 -6,2');
        facet.setAttribute('fill', '#B2B9C4');
        const shade = document.createElementNS(svgNS, 'polygon');
        shade.setAttribute('points', '-6,7 5,8 10,1 2,3');
        shade.setAttribute('fill', '#616770');
        g.append(rock, facet, shade);
      } else {
        const stem = document.createElementNS(svgNS, 'path');
        stem.setAttribute('d', 'M-15 4 Q-2 -6 16 2 Q0 2 -15 6 Z');
        stem.setAttribute('fill', '#DFBA5C');
        const sprig = document.createElementNS(svgNS, 'path');
        sprig.setAttribute('d', 'M-2 -1 Q5 -9 11 -7 Q4 -3 0 0 Z');
        sprig.setAttribute('fill', '#F4DA8C');
        g.append(stem, sprig);
      }

      if (p.hp < p.maxHp) {
        const crack = document.createElementNS(svgNS, 'path');
        crack.setAttribute('d', 'M-7 -4 L0 1 L6 -3 M0 1 L-2 8');
        crack.setAttribute('fill', 'none');
        crack.setAttribute('stroke', '#332014');
        crack.setAttribute('stroke-width', '2');
        crack.setAttribute('stroke-linecap', 'round');
        g.appendChild(crack);
      }

      p.el = g;
      els.hoofDebrisLayer.appendChild(g);
    }
  }

  function spawnHoofFx(x, y, kind = 'crumb', color = '#6E4B2F') {
    const svgNS = 'http://www.w3.org/2000/svg';
    if (kind === 'sparkle') {
      const star = document.createElementNS(svgNS, 'path');
      star.setAttribute('d', 'M0 -8 L2.2 -2.2 L8 0 L2.2 2.2 L0 8 L-2.2 2.2 L-8 0 L-2.2 -2.2 Z');
      star.setAttribute('fill', '#FFE58F');
      star.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
      star.setAttribute('class', 'hoof-sparkle-fx');
      els.hoofFxLayer.appendChild(star);
      setTimeout(() => star.remove(), 680);
      return;
    }

    const count = kind === 'pop' ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const c = document.createElementNS(svgNS, 'circle');
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.8;
      const dist = kind === 'pop' ? 24 + Math.random() * 14 : 12 + Math.random() * 10;
      c.setAttribute('cx', x.toFixed(1));
      c.setAttribute('cy', y.toFixed(1));
      c.setAttribute('r', (kind === 'pop' ? 3.8 : 2.6).toFixed(1));
      c.setAttribute('fill', color);
      c.style.setProperty('--tx', `${(Math.cos(ang) * dist).toFixed(1)}px`);
      c.style.setProperty('--ty', `${(Math.sin(ang) * dist - 14).toFixed(1)}px`);
      c.setAttribute('class', 'debris-pop-fx');
      els.hoofFxLayer.appendChild(c);
      setTimeout(() => c.remove(), 450);
    }
  }

  function updateHoofCloseupUI() {
    if (!activeHoofGame) return;
    const pieces = activeHoofGame.pieces;
    const total = pieces.length;
    const remaining = pieces.filter((p) => !p.removed).length;
    const cleared = total - remaining;
    const piecePct = (cleared / total) * 72;
    const brushPct = ((100 - activeHoofGame.dust) / 100) * 28;
    const pct = activeHoofGame.completed ? 100 : Math.min(99, Math.round(piecePct + brushPct));

    els.hoofProgressFill.style.width = `${pct}%`;
    els.hoofDustLayer.setAttribute('opacity', ((activeHoofGame.dust / 100) * 0.52).toFixed(2));

    if (activeHoofGame.completed) {
      els.hoofCloseupStatus.textContent = 'Sparkling Clean! ✨';
    } else if (remaining > 0) {
      els.hoofCloseupStatus.textContent = `${remaining} ${remaining === 1 ? 'piece' : 'pieces'} left`;
    } else {
      const sweptPct = Math.round(100 - activeHoofGame.dust);
      els.hoofCloseupStatus.textContent = `Sweep dust away (${sweptPct}%)`;
    }
  }

  function setHoofCloseupTool(tool) {
    if (activeHoofGame) activeHoofGame.tool = tool;
    els.btnHoofToolHook.classList.toggle('active', tool === 'hook');
    els.btnHoofToolBrush.classList.toggle('active', tool === 'brush');
    els.toolGraphicHook.classList.toggle('hidden', tool !== 'hook');
    els.toolGraphicBrush.classList.toggle('hidden', tool !== 'brush');

    if (activeHoofGame && !activeHoofGame.completed) {
      const remaining = activeHoofGame.pieces.filter((p) => !p.removed).length;
      if (tool === 'hook') {
        els.hoofTipPill.textContent = remaining > 0
          ? 'Drag or tap mud, stones & straw to pry them out!'
          : 'All pieces out! Switch to Bristle Brush to finish!';
      } else {
        els.hoofTipPill.textContent = remaining > 0
          ? 'Use Hoof Pick first for packed mud & stones, or sweep loose dust!'
          : 'Swipe across the hoof sole to brush away the dust!';
      }
    }
  }

  function getHoofSvgPoint(e) {
    const rect = els.hoofCloseupSvg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 160, y: 185 };
    const scale = Math.min(rect.width / 320, rect.height / 330);
    const offX = (rect.width - 320 * scale) / 2;
    const offY = (rect.height - 330 * scale) / 2;
    const sx = (e.clientX - rect.left - offX) / scale;
    const syRaw = (e.clientY - rect.top - offY) / scale;
    const sy = e.pointerType === 'touch' ? syRaw - 12 : syRaw;
    return { x: sx, y: sy };
  }

  function updateHoofToolCursor(sx, sy, pressed = false) {
    els.hoofToolCursor.classList.remove('hidden');
    const tilt = pressed ? -14 : 0;
    els.hoofToolCursor.setAttribute(
      'transform',
      `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${tilt})`
    );
  }

  function pickDebrisPiece(piece, isDrag, now) {
    if (!activeHoofGame || !piece || piece.removed) return;
    const minWait = isDrag ? 220 : 60;
    if (now - piece.lastHitAt < minWait) return;
    piece.lastHitAt = now;

    piece.hp -= 1;
    if (piece.hp > 0) {
      AudioEngine.hoofScrape();
      spawnHoofFx(piece.x, piece.y, 'crumb', piece.type === 'stone' ? '#A4ACB8' : '#6F4A2D');
      renderHoofDebrisSvg();
      els.hoofTipPill.textContent = 'Loosened! Tap or scrape once more to pop it out!';
      return;
    }

    piece.removed = true;
    AudioEngine.hoofPop(piece.type === 'stone');
    const color = piece.type === 'stone' ? '#9DA4B0' : piece.type === 'straw' ? '#E7C568' : '#593A23';
    spawnHoofFx(piece.x, piece.y, 'pop', color);
    renderHoofDebrisSvg();

    const remaining = activeHoofGame.pieces.filter((p) => !p.removed).length;
    if (remaining === 0) {
      AudioEngine.tone(740, 0.16, 'sine', 0.055, 0.05);
      setHoofCloseupTool('brush');
      els.hoofTipPill.textContent = 'All pieces out! Swipe the Bristle Brush to sweep away dust!';
    } else {
      els.hoofTipPill.textContent = `Nice pick! ${remaining} more ${remaining === 1 ? 'piece' : 'pieces'} to remove.`;
    }
    updateHoofCloseupUI();
  }

  function applyHoofBrushAt(sx, sy, isDrag, now) {
    if (!activeHoofGame || activeHoofGame.completed) return;
    if (isDrag && now - activeHoofGame.lastBrushAt < 105) return;
    if (Math.hypot(sx - 160, sy - 185) > 106) return;

    activeHoofGame.lastBrushAt = now;
    const remaining = activeHoofGame.pieces.filter((p) => !p.removed).length;
    AudioEngine.hoofBrush();

    if (remaining > 0) {
      activeHoofGame.dust = Math.max(50, activeHoofGame.dust - 15);
      spawnHoofFx(sx, sy, 'crumb', '#9A7C62');
      els.hoofTipPill.textContent = 'Use the Hoof Pick hook first to pry out mud & stones!';
      updateHoofCloseupUI();
      return;
    }

    activeHoofGame.dust = Math.max(0, activeHoofGame.dust - 20);
    spawnHoofFx(sx, sy, activeHoofGame.dust <= 25 ? 'sparkle' : 'crumb', '#B89B80');
    updateHoofCloseupUI();

    if (activeHoofGame.dust <= 0) {
      completeHoofCloseup();
    }
  }

  function handleHoofPointerDown(e) {
    if (!activeHoofGame || activeHoofGame.completed) return;
    ensureAwake();
    activeHoofGame.isDown = true;
    const pt = getHoofSvgPoint(e);
    updateHoofToolCursor(pt.x, pt.y, true);

    const now = Date.now();
    if (activeHoofGame.tool === 'brush') {
      applyHoofBrushAt(pt.x, pt.y, false, now);
      return;
    }

    const directNode = e.target && e.target.closest ? e.target.closest('.hoof-debris-piece') : null;
    let targetPiece = null;
    if (directNode) {
      const pid = Number(directNode.getAttribute('data-piece-id'));
      targetPiece = activeHoofGame.pieces.find((p) => p.id === pid && !p.removed) || null;
    }
    if (!targetPiece) {
      targetPiece = activeHoofGame.pieces.find(
        (p) => !p.removed && Math.hypot(pt.x - p.x, pt.y - p.y) <= p.r + 16
      ) || null;
    }

    if (targetPiece) {
      pickDebrisPiece(targetPiece, false, now);
      return;
    }

    if (e.target && e.target.id === 'hoof-frog-hit' && now - activeHoofGame.frogTipAt > 1800) {
      activeHoofGame.frogTipAt = now;
      els.hoofTipPill.textContent = 'Gentle around the soft frog — pick along the side grooves!';
    }
  }

  function handleHoofPointerMove(e) {
    if (!activeHoofGame) return;
    const pt = getHoofSvgPoint(e);
    updateHoofToolCursor(pt.x, pt.y, activeHoofGame.isDown);
    if (!activeHoofGame.isDown || activeHoofGame.completed) return;

    const now = Date.now();
    if (activeHoofGame.tool === 'brush') {
      applyHoofBrushAt(pt.x, pt.y, true, now);
      return;
    }

    const hitPiece = activeHoofGame.pieces.find(
      (p) => !p.removed && Math.hypot(pt.x - p.x, pt.y - p.y) <= p.r + 14
    );
    if (hitPiece) {
      pickDebrisPiece(hitPiece, true, now);
    }
  }

  function completeHoofCloseup() {
    if (!activeHoofGame || activeHoofGame.completed) return;
    activeHoofGame.completed = true;
    activeHoofGame.dust = 0;

    const idx = activeHoofGame.hoofIdx;
    hoovesCleaned[idx] = true;
    renderHoofTargets();
    updateHoofCloseupUI();

    [[118, 152], [198, 156], [160, 234], [134, 210], [186, 210]].forEach(([sx, sy], i) => {
      setTimeout(() => spawnHoofFx(sx, sy, 'sparkle'), i * 70);
    });

    const count = hoovesCleaned.filter(Boolean).length;
    updateGroomHud(`Hooves ${count}/4`, (count / 4) * 100);
    state.stats.cleanliness = clampStat(state.stats.cleanliness + 6, 20, 100);
    state.history.hoovesCleaned += 1;

    if (count === 4) {
      state.stats.cleanliness = clampStat(state.stats.cleanliness + 14, 20, 100);
      state.stats.joy = clampStat(state.stats.joy + 8, 25, 100);
      AudioEngine.whinny();
      AudioEngine.tone(659.25, 0.22, 'sine', 0.055, 0.2);
      AudioEngine.tone(880, 0.28, 'sine', 0.055, 0.32);
      triggerHeadReaction('react-pet', 'happy', 900);
      const hoofPos = getHorseStagePct(212, 286);
      spawnBurst(hoofPos.x, hoofPos.y, ['✨', '💖', '🌟'], 7);
      showHorseBubble('All 4 hooves are sparkling clean! +14 Bond XP');
      els.hoofTipPill.textContent = 'All 4 hooves sparkling clean! Great care!';
      els.btnHoofNext.textContent = 'Back to Clover ✨';
      els.btnHoofNext.classList.remove('hidden');
      addBondXp(20);
    } else {
      AudioEngine.snort();
      AudioEngine.tone(659.25, 0.2, 'sine', 0.05, 0.14);
      els.hoofTipPill.textContent = `${HOOF_NAMES[idx]} is sparkling clean! (+6 Bond XP)`;
      els.btnHoofNext.textContent = 'Clean Next Hoof →';
      els.btnHoofNext.classList.remove('hidden');
      addBondXp(6);
    }
  }

  function openHoofCloseup(hoofIdx) {
    ensureAwake();
    const coat = COAT_PRESETS.find((c) => c.id === state.horse.coat) || COAT_PRESETS[0];
    els.hoofCloseupOverlay.querySelectorAll('.hoof-coat-fill').forEach((el) => {
      el.setAttribute('fill', coat.color);
    });
    const socks = state.horse.socks;
    const hasSock = socks === 'four' || (socks === 'two' && (hoofIdx === 0 || hoofIdx === 2));
    els.hoofCloseupSock.classList.toggle('hidden', !hasSock);

    activeHoofGame = {
      hoofIdx,
      tool: 'hook',
      dust: 100,
      completed: false,
      isDown: false,
      lastBrushAt: 0,
      frogTipAt: 0,
      pieces: createHoofDebrisPieces()
    };

    els.hoofCloseupTitle.textContent = HOOF_NAMES[hoofIdx] || 'Horse Hoof';
    els.hoofFxLayer.innerHTML = '';
    els.hoofToolCursor.classList.add('hidden');
    els.btnHoofNext.classList.add('hidden');

    renderHoofDebrisSvg();
    setHoofCloseupTool('hook');
    updateHoofCloseupUI();
    els.hoofCloseupOverlay.classList.remove('hidden');
  }

  function closeHoofCloseup() {
    if (!els.hoofCloseupOverlay || els.hoofCloseupOverlay.classList.contains('hidden')) return;
    els.hoofCloseupOverlay.classList.add('hidden');
    els.hoofToolCursor.classList.add('hidden');
    activeHoofGame = null;
    if (hoovesCleaned.every(Boolean)) {
      hoovesCleaned = [false, false, false, false];
      if (activeTray === 'groom' && groomTool === 'hoof') {
        updateGroomHud('Hooves 0/4', 0);
      }
    }
    renderHoofTargets();
  }

  function performTrick(trickId) {
    const reqLv = TRICK_UNLOCKS[trickId];
    if (state.bond.level < reqLv) {
      showToast(`Reach Bond Lv ${reqLv} to unlock this trick!`, 2400);
      return;
    }

    ensureAwake();
    const now = Date.now();
    const grantXp = now - lastTrickAt >= 7000;
    if (grantXp) lastTrickAt = now;
    const headPos = getHorseStagePct(268, 136);

    if (trickId === 'nuzzle') {
      AudioEngine.pet();
      triggerHeadReaction('react-pet', 'happy', 1000);
      spawnBurst(headPos.x, headPos.y, ['💕', '💖', '✨'], 6);
      showHorseBubble(`${state.horse.name} nuzzles your shoulder!`);
      if (grantXp) {
        state.stats.joy = clampStat(state.stats.joy + 7, 25, 100);
        addBondXp(8);
      }
    } else if (trickId === 'prance') {
      AudioEngine.whinny();
      setTimeout(() => AudioEngine.hoofStep(true), 240);
      setTimeout(() => AudioEngine.hoofStep(true), 520);
      els.horseTrotRig.classList.remove('anim-prance');
      void els.horseTrotRig.getBoundingClientRect();
      els.horseTrotRig.classList.add('anim-prance');
      triggerHeadReaction('react-pet', 'happy', 1100);
      spawnBurst(headPos.x - 6, headPos.y + 8, ['✨', '🌟', '🎵'], 7);
      showHorseBubble(`${state.horse.name} does a joyful prance!`);
      setTimeout(() => els.horseTrotRig.classList.remove('anim-prance'), 1150);
      if (grantXp) {
        state.stats.joy = clampStat(state.stats.joy + 9, 25, 100);
        state.stats.energy = clampStat(state.stats.energy - 3, 20, 100);
        addBondXp(10);
      }
    } else if (trickId === 'bow') {
      AudioEngine.snort();
      AudioEngine.tone(523.25, 0.22, 'sine', 0.055, 0.18);
      AudioEngine.tone(659.25, 0.24, 'sine', 0.055, 0.28);
      triggerHeadReaction('react-bow', 'happy', 1600);
      spawnBurst(headPos.x, headPos.y + 6, ['🎀', '✨', '🌸'], 7);
      showHorseBubble(`${state.horse.name} offers a graceful bow!`);
      if (grantXp) {
        state.stats.joy = clampStat(state.stats.joy + 11, 25, 100);
        addBondXp(12);
      }
    }
  }

  function toggleNap() {
    if (activeMinigame) stopMinigame(false);
    setActiveTray(null);
    state.horse.isSleeping = !state.horse.isSleeping;
    const headPos = getHorseStagePct(274, 118);
    if (state.horse.isSleeping) {
      motion.mode = 'stand';
      motion.targetX = motion.x;
      motion.targetZ = motion.z;
      AudioEngine.sigh();
      AudioEngine.tone(392, 0.25, 'sine', 0.045, 0.18);
      AudioEngine.tone(329.6, 0.35, 'sine', 0.045, 0.34);
      spawnBurst(headPos.x, headPos.y, ['💤', '🌙'], 3);
      showHorseBubble(`Sweet dreams, ${state.horse.name}...`);
    } else {
      motion.mode = 'stand';
      motion.modeUntil = performance.now() + 2600;
      AudioEngine.nicker();
      AudioEngine.tone(659.25, 0.18, 'sine', 0.035, 0.18);
      spawnBurst(headPos.x, headPos.y, ['☀️', '✨'], 3);
      showHorseBubble(`Good morning, ${state.horse.name}!`);
    }
    persistState();
    renderAll();
  }

  // -------------------- MINI-GAMES (APPLE CATCH & MEADOW TROT) --------------------
  function startMinigame(type) {
    ensureAwake();
    setActiveTray(null);
    if (activeMinigame) stopMinigame(false);

    const durationMs = type === 'catch' ? 20000 : 15000;
    const now = performance.now();
    activeMinigame = {
      type,
      startAt: now,
      endAt: now + durationMs,
      durationMs,
      score: 0,
      items: []
    };

    motion.mode = 'minigame';
    motion.targetZ = 0.67;
    if (type === 'trot') {
      motion.targetX = 212;
      motion.facing = 1;
    }

    els.minigameTitle.textContent = type === 'catch' ? 'Apple Catch' : 'Meadow Trot';
    els.minigameScore.textContent = '0';
    els.minigameTimerFill.style.width = '100%';
    els.minigameHud.classList.remove('hidden');
    els.minigameLayer.innerHTML = '';

    showToast(type === 'catch' ? 'Tap falling apples & stars!' : 'Tap blossoms as you trot!', 2200);

    const spawnInterval = type === 'catch' ? 850 : 780;
    spawnMinigameItem();
    activeMinigame.spawnId = setInterval(() => {
      if (activeMinigame) spawnMinigameItem();
    }, spawnInterval);

    let lastTime = now;
    function step(ts) {
      if (!activeMinigame) return;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;

      const remaining = Math.max(0, activeMinigame.endAt - ts);
      els.minigameTimerFill.style.width = `${(remaining / activeMinigame.durationMs) * 100}%`;

      const s = depthScale(motion.z);
      const wy = worldY(motion.z);
      const headX = motion.x + (264 - 212) * motion.facing * s - 16;
      const headY = wy + (152 - 294) * s + 180;
      const keep = [];

      for (const item of activeMinigame.items) {
        if (item.caught) continue;
        if (activeMinigame.type === 'catch') {
          item.y += item.vy * dt;
          item.x += Math.sin(ts / 300 + item.phase) * 14 * dt;
          if (item.y >= headY - 35 && item.y <= headY + 75 && Math.abs(item.x - headX) < 52) {
            collectMinigameItem(item);
            continue;
          }
          if (item.y > 530) {
            item.el.remove();
            continue;
          }
        } else {
          item.x -= item.vx * dt;
          item.y += Math.sin(ts / 260 + item.phase) * 16 * dt;
          if (item.x < -30) {
            item.el.remove();
            continue;
          }
        }
        item.el.setAttribute('transform', `translate(${item.x.toFixed(1)}, ${item.y.toFixed(1)})`);
        keep.push(item);
      }

      activeMinigame.items = keep;

      if (remaining <= 0) {
        stopMinigame(true);
        return;
      }
      activeMinigame.animId = requestAnimationFrame(step);
    }

    activeMinigame.animId = requestAnimationFrame(step);
  }

  function spawnMinigameItem() {
    if (!activeMinigame) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(svgNS, 'g');
    g.setAttribute('class', 'mg-item');

    const roll = Math.random();
    const kind = roll > 0.82 ? 'star' : roll > 0.4 ? 'apple' : 'blossom';

    const hit = document.createElementNS(svgNS, 'circle');
    hit.setAttribute('r', '24');
    hit.setAttribute('fill', 'transparent');
    g.appendChild(hit);

    if (kind === 'apple') {
      const body = document.createElementNS(svgNS, 'circle');
      body.setAttribute('r', '10.5');
      body.setAttribute('fill', '#E65B5B');
      const leaf = document.createElementNS(svgNS, 'ellipse');
      leaf.setAttribute('cx', '4');
      leaf.setAttribute('cy', '-11');
      leaf.setAttribute('rx', '4.5');
      leaf.setAttribute('ry', '2.5');
      leaf.setAttribute('transform', 'rotate(-25 4 -11)');
      leaf.setAttribute('fill', '#69B56D');
      const shine = document.createElementNS(svgNS, 'circle');
      shine.setAttribute('cx', '-3.5');
      shine.setAttribute('cy', '-3.5');
      shine.setAttribute('r', '2.4');
      shine.setAttribute('fill', '#FFB3B3');
      g.append(body, leaf, shine);
    } else if (kind === 'star') {
      const star = document.createElementNS(svgNS, 'path');
      star.setAttribute('d', 'M0 -12 L3.4 -4 L12 -3 L5.6 3 L7.4 11.5 L0 7.2 L-7.4 11.5 L-5.6 3 L-12 -3 L-3.4 -4 Z');
      star.setAttribute('fill', '#FFE07D');
      g.appendChild(star);
    } else {
      for (let a = 0; a < 5; a++) {
        const ang = (a * Math.PI * 2) / 5;
        const p = document.createElementNS(svgNS, 'circle');
        p.setAttribute('cx', (Math.cos(ang) * 5.5).toFixed(1));
        p.setAttribute('cy', (Math.sin(ang) * 5.5).toFixed(1));
        p.setAttribute('r', '4.4');
        p.setAttribute('fill', '#F8C4D4');
        g.appendChild(p);
      }
      const center = document.createElementNS(svgNS, 'circle');
      center.setAttribute('r', '3.5');
      center.setAttribute('fill', '#FFE285');
      g.appendChild(center);
    }

    const item = {
      id: Math.random(),
      kind,
      x: activeMinigame.type === 'catch' ? 42 + Math.random() * 306 : 408,
      y: activeMinigame.type === 'catch' ? 28 : 210 + Math.random() * 190,
      vy: 86 + Math.random() * 36,
      vx: 95 + Math.random() * 38,
      phase: Math.random() * 6.28,
      caught: false,
      el: g
    };

    g.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      collectMinigameItem(item);
    });

    g.setAttribute('transform', `translate(${item.x}, ${item.y})`);
    els.minigameLayer.appendChild(g);
    activeMinigame.items.push(item);
  }

  function collectMinigameItem(item) {
    if (!activeMinigame || item.caught) return;
    item.caught = true;
    const pts = item.kind === 'star' ? 2 : 1;
    activeMinigame.score += pts;
    els.minigameScore.textContent = String(activeMinigame.score);
    AudioEngine.catchItem();
    triggerHeadReaction('react-pet', 'happy', 420);

    const pctX = (item.x / 390) * 100;
    const pctY = (item.y / 560) * 100;
    spawnBurst(pctX, pctY, [item.kind === 'star' ? '🌟' : '💖', '✨'], 3);
    item.el.remove();
  }

  function stopMinigame(awardRewards = true) {
    if (!activeMinigame) return;
    const game = activeMinigame;
    activeMinigame = null;

    if (game.spawnId) clearInterval(game.spawnId);
    if (game.animId) cancelAnimationFrame(game.animId);

    els.minigameHud.classList.add('hidden');
    els.minigameLayer.innerHTML = '';
    motion.mode = 'stand';
    motion.modeUntil = performance.now() + 2600;
    motion.fenceScroll = 0;
    els.fenceScrollGroup.removeAttribute('transform');
    els.fgGrassScroll.removeAttribute('transform');

    if (awardRewards) {
      const joyGain = Math.min(28, 8 + game.score * 2);
      const xpGain = Math.min(26, 6 + game.score * 2);
      state.stats.joy = clampStat(state.stats.joy + joyGain, 25, 100);
      state.stats.energy = clampStat(state.stats.energy - 7, 20, 100);
      state.history.gamesPlayed += 1;
      AudioEngine.pet();
      const pos = getHorseStagePct(240, 150);
      spawnBurst(pos.x, pos.y, ['💖', '🌟', '🎉'], 6);
      showToast(`Yay! Caught ${game.score} — +${joyGain} Joy & +${xpGain} Bond XP!`, 3400);
      addBondXp(xpGain);
    }
  }

  // -------------------- SHEETS & CUSTOMIZATION RENDERING --------------------
  function openBackdrop() {
    els.modalBackdrop.classList.remove('hidden');
  }

  function closeAllModals() {
    els.modalBackdrop.classList.add('hidden');
    els.modalWelcome.classList.add('hidden');
    els.sheetCustomize.classList.add('hidden');
    els.sheetBackup.classList.add('hidden');
    closeHoofCloseup();
  }

  function openCustomizeSheet(defaultTab = 'flair') {
    closeAllModals();
    openBackdrop();
    els.sheetCustomize.classList.remove('hidden');
    switchCustomizeTab(defaultTab);
    renderCustomizeSheet();
  }

  function switchCustomizeTab(tabName) {
    els.sheetCustomize.querySelectorAll('.tab-btn').forEach((btn) => {
      const active = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    $('tab-panel-flair').classList.toggle('hidden', tabName !== 'flair');
    $('tab-panel-pasture').classList.toggle('hidden', tabName !== 'pasture');
    $('tab-panel-look').classList.toggle('hidden', tabName !== 'look');
  }

  function renderFlairToggleList(container, items, stateMap) {
    container.innerHTML = '';
    for (const item of items) {
      const unlocked = state.bond.level >= item.level;
      const isOn = Boolean(stateMap[item.id]);

      const row = document.createElement('div');
      row.className = `flair-row${unlocked ? '' : ' locked'}`;

      const info = document.createElement('div');
      info.className = 'flair-info';

      const emoji = document.createElement('span');
      emoji.className = 'flair-emoji';
      emoji.textContent = item.emoji;

      const textWrap = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'flair-name';
      title.textContent = item.name;
      const sub = document.createElement('div');
      sub.className = 'flair-sub';
      sub.textContent = item.desc;
      textWrap.append(title, sub);
      info.append(emoji, textWrap);
      row.appendChild(info);

      if (unlocked) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = `switch-btn${isOn ? ' on' : ''}`;
        sw.setAttribute('aria-label', `Toggle ${item.name}`);
        sw.addEventListener('click', () => {
          stateMap[item.id] = !stateMap[item.id];
          AudioEngine.tone(stateMap[item.id] ? 640 : 440, 0.1, 'sine', 0.05);
          persistState();
          renderAll();
          renderCustomizeSheet();
        });
        row.appendChild(sw);
      } else {
        const lock = document.createElement('span');
        lock.className = 'lock-badge';
        lock.textContent = `Lv ${item.level}`;
        row.appendChild(lock);
      }

      container.appendChild(row);
    }
  }

  function renderCustomizeSheet() {
    renderFlairToggleList(els.horseFlairList, HORSE_FLAIR_ITEMS, state.flair);
    renderFlairToggleList(els.pastureFlairList, PASTURE_UPGRADES, state.pasture);

    // Sky mode pills
    els.sheetCustomize.querySelectorAll('[data-sky-pick]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-sky-pick') === state.skyMode);
    });

    // Name input
    els.customNameInput.value = state.horse.name;

    // Coat Swatches
    els.coatSwatchGrid.innerHTML = '';
    for (const c of COAT_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `swatch-btn${state.horse.coat === c.id ? ' active' : ''}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${c.color}"></span><span>${c.label}</span>`;
      btn.addEventListener('click', () => {
        state.horse.coat = c.id;
        persistState();
        renderAll();
        renderCustomizeSheet();
      });
      els.coatSwatchGrid.appendChild(btn);
    }

    // Mane Swatches
    els.maneSwatchGrid.innerHTML = '';
    for (const m of MANE_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `swatch-btn${state.horse.mane === m.id ? ' active' : ''}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${m.color}"></span><span>${m.label}</span>`;
      btn.addEventListener('click', () => {
        state.horse.mane = m.id;
        persistState();
        renderAll();
        renderCustomizeSheet();
      });
      els.maneSwatchGrid.appendChild(btn);
    }

    // Pad Swatches
    els.padSwatchGrid.innerHTML = '';
    for (const p of PAD_PRESETS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `swatch-btn${state.horse.padColor === p.id ? ' active' : ''}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${p.color}"></span><span>${p.label}</span>`;
      btn.addEventListener('click', () => {
        state.horse.padColor = p.id;
        persistState();
        renderAll();
        renderCustomizeSheet();
      });
      els.padSwatchGrid.appendChild(btn);
    }

    els.sheetCustomize.querySelectorAll('[data-blaze]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-blaze') === state.horse.blaze);
    });
    els.sheetCustomize.querySelectorAll('[data-socks]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-socks') === state.horse.socks);
    });
  }

  // -------------------- BACKUP & RESTORE VAULT --------------------
  function openBackupSheet() {
    closeAllModals();
    openBackdrop();
    els.sheetBackup.classList.remove('hidden');
    renderBackupSheet();
  }

  function renderBackupSheet() {
    if (els.vaultStorageBadge) {
      const canStore = hasPersistentStorage();
      const isLocalFile = window.location && window.location.protocol === 'file:';
      if (!canStore) {
        els.vaultStorageBadge.textContent = '● Offline viewer — export Backup or Restore Code to save';
        els.vaultStorageBadge.classList.remove('vault-badge-ok');
        els.vaultStorageBadge.classList.add('vault-badge-warn');
      } else if (isLocalFile) {
        els.vaultStorageBadge.textContent = '● Saved locally (keep a Restore Code too)';
        els.vaultStorageBadge.classList.add('vault-badge-ok');
        els.vaultStorageBadge.classList.remove('vault-badge-warn');
      } else {
        els.vaultStorageBadge.textContent = '● Auto-saved on this device';
        els.vaultStorageBadge.classList.add('vault-badge-ok');
        els.vaultStorageBadge.classList.remove('vault-badge-warn');
      }
    }
    els.vaultDaysText.textContent = `Day ${state.bond.daysTogether} · Lv ${state.bond.level}`;
    if (state.lastManualBackupAt) {
      const d = new Date(state.lastManualBackupAt);
      els.vaultBackupInfo.textContent = `Last manual backup saved: ${d.toLocaleDateString()} at ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`;
    } else {
      els.vaultBackupInfo.textContent = 'No manual backup exported yet — save a file to iPhone Files or copy a Restore Code for total peace of mind!';
    }

    els.restoreErrorMsg.classList.add('hidden');
    const hasUndo = Boolean(safeLocalGet(UNDO_KEY));
    els.undoRestoreCard.classList.toggle('hidden', !hasUndo);
  }

  async function handleExportFile() {
    const json = JSON.stringify(state, null, 2);
    const slug = (state.horse.name || 'pony').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pony';
    const filename = `${slug}-pony-backup-${getTodayKey()}.json`;
    const blob = new Blob([json], { type: 'application/json' });

    let sharedViaNative = false;
    try {
      if (typeof File !== 'undefined' && navigator.canShare) {
        const file = new File([blob], filename, { type: 'application/json' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${state.horse.name} — Meadow Pony Backup`
          });
          sharedViaNative = true;
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    if (!sharedViaNative) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    state.lastManualBackupAt = Date.now();
    persistState();
    renderAll();
    renderBackupSheet();
    showToast('Backup file ready! Keep it safe in iPhone Files.', 3200);
  }

  async function handleCopyRestoreCode() {
    const code = encodeRestoreCode(state);
    els.restoreCodeOutput.value = code;
    els.restoreCodeOutputWrap.classList.remove('hidden');

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch (_) {}

    if (!copied) {
      try {
        els.restoreCodeOutput.focus();
        els.restoreCodeOutput.select();
        copied = document.execCommand('copy');
      } catch (_) {}
    }

    state.lastManualBackupAt = Date.now();
    persistState();
    renderAll();
    renderBackupSheet();
    showToast(copied ? 'Restore code copied! Paste into Apple Notes.' : 'Restore code generated below — select & copy!', 3400);
  }

  function previewBackupPayload(rawText) {
    els.restoreErrorMsg.classList.add('hidden');
    els.restorePreviewCard.classList.add('hidden');
    try {
      const parsed = decodeBackupInput(rawText);
      pendingRestoreState = parsed;
      const lvlObj = BOND_LEVELS.find((b) => b.level === parsed.bond.level) || BOND_LEVELS[0];
      const dt = new Date(parsed.updatedAt || Date.now()).toLocaleDateString();
      els.restorePreviewSummary.textContent = `${parsed.horse.name} · Bond Lv ${parsed.bond.level} (${lvlObj.title}) · ${parsed.bond.xp} XP · Day ${parsed.bond.daysTogether} · Saved ${dt}`;
      els.restorePreviewCard.classList.remove('hidden');
    } catch (err) {
      pendingRestoreState = null;
      els.restoreErrorMsg.textContent = err.message || 'Could not read that backup.';
      els.restoreErrorMsg.classList.remove('hidden');
    }
  }

  function confirmRestore() {
    if (!pendingRestoreState) return;
    // Save undo snapshot first!
    safeLocalSet(UNDO_KEY, JSON.stringify(state));

    state = normalizeState(pendingRestoreState);
    state.welcomeCompleted = true;
    pendingRestoreState = null;

    persistState();
    renderAll();
    els.restorePreviewCard.classList.add('hidden');
    els.inputRestoreCode.value = '';
    renderBackupSheet();
    AudioEngine.levelUp();
    const pt = getHorseStagePct(240, 145);
    spawnBurst(pt.x, pt.y, ['💖', '✨', '🌟'], 8);
    showToast(`Welcome back, ${state.horse.name}! Save restored safely.`, 3600);
  }

  function undoLastRestore() {
    const rawUndo = safeLocalGet(UNDO_KEY);
    if (!rawUndo) return;
    try {
      const restored = normalizeState(JSON.parse(rawUndo));
      safeLocalRemove(UNDO_KEY);
      state = restored;
      persistState();
      renderAll();
      renderBackupSheet();
      showToast(`Switched back to ${state.horse.name}.`, 3000);
    } catch (_) {}
  }

  // -------------------- EVENT WIRING --------------------
  function bindEvents() {
    const unlockOnceOrAlways = () => AudioEngine.unlock();
    window.addEventListener('touchstart', unlockOnceOrAlways, { passive: true, capture: true });
    window.addEventListener('touchend', unlockOnceOrAlways, { passive: true, capture: true });
    window.addEventListener('pointerdown', unlockOnceOrAlways, { passive: true, capture: true });
    window.addEventListener('click', unlockOnceOrAlways, { passive: true, capture: true });

    // Top HUD
    els.btnSound.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      persistState();
      renderHudAndStats();
      if (state.soundEnabled) AudioEngine.pet();
    });
    els.btnCustomize.addEventListener('click', () => openCustomizeSheet('flair'));
    els.hudBondPill.addEventListener('click', () => openCustomizeSheet('flair'));
    els.btnBackup.addEventListener('click', openBackupSheet);

    // Bottom Dock
    els.actFeed.addEventListener('click', () => setActiveTray('feed'));
    els.actBrush.addEventListener('click', () => setActiveTray('groom'));
    els.actPlay.addEventListener('click', () => setActiveTray('play'));
    els.actNap.addEventListener('click', toggleNap);

    document.querySelectorAll('[data-close-tray]').forEach((btn) => {
      btn.addEventListener('click', () => setActiveTray(null));
    });

    // Groom Tools
    els.toolCurry.addEventListener('click', () => setGroomTool('curry'));
    els.toolHoof.addEventListener('click', () => setGroomTool('hoof'));

    els.hoofTargetsLayer.querySelectorAll('.hoof-target').forEach((node) => {
      node.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const idx = Number(node.getAttribute('data-hoof'));
        handleHoofPick(idx, e.clientX, e.clientY);
      });
    });

    // Close-Up Hoof Picking Mini-Game
    els.btnHoofClose.addEventListener('click', closeHoofCloseup);
    els.btnHoofToolHook.addEventListener('click', () => setHoofCloseupTool('hook'));
    els.btnHoofToolBrush.addEventListener('click', () => setHoofCloseupTool('brush'));
    els.btnHoofNext.addEventListener('click', () => {
      const nextIdx = hoovesCleaned.findIndex((done) => !done);
      if (nextIdx >= 0) openHoofCloseup(nextIdx);
      else closeHoofCloseup();
    });

    els.hoofCloseupSvg.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { els.hoofCloseupSvg.setPointerCapture(e.pointerId); } catch (_) {}
      handleHoofPointerDown(e);
    });
    els.hoofCloseupSvg.addEventListener('pointermove', (e) => {
      if (!activeHoofGame) return;
      if (activeHoofGame.isDown) e.preventDefault();
      handleHoofPointerMove(e);
    });
    const endHoofPointer = () => {
      if (activeHoofGame) activeHoofGame.isDown = false;
    };
    els.hoofCloseupSvg.addEventListener('pointerup', endHoofPointer);
    els.hoofCloseupSvg.addEventListener('pointercancel', endHoofPointer);
    els.hoofCloseupSvg.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'touch') {
        els.hoofToolCursor.classList.add('hidden');
      }
    });

    // Play & Tricks
    $('play-apple-catch').addEventListener('click', () => startMinigame('catch'));
    $('play-meadow-trot').addEventListener('click', () => startMinigame('trot'));
    els.btnQuitMinigame.addEventListener('click', () => stopMinigame(false));

    document.querySelectorAll('[data-trick]').forEach((btn) => {
      btn.addEventListener('click', () => performTrick(btn.getAttribute('data-trick')));
    });

    // Horse Interactive Pointer State Machine (Body-part taps, Double-tap rear, Hold cuddle, Drag pet)
    let horsePtr = null;
    let lastHorseTapAt = 0;

    function cancelHorsePointer() {
      if (horsePtr && horsePtr.holdTimer) {
        clearTimeout(horsePtr.holdTimer);
      }
      horsePtr = null;
      endCuddle();
    }

    function dispatchHorsePartTap(target, clientX, clientY) {
      if (target) {
        if ((els.horseMuzzle && els.horseMuzzle.contains(target)) || (els.snipPath && els.snipPath.contains(target))) {
          triggerNoseBoop(clientX, clientY);
          return;
        }
        if ((els.nearEar && els.nearEar.contains(target)) || (els.farEar && els.farEar.contains(target))) {
          triggerEarTickle(clientX, clientY);
          return;
        }
        if (
          (els.legNearFront && els.legNearFront.contains(target)) ||
          (els.legFarFront && els.legFarFront.contains(target)) ||
          (els.legNearHind && els.legNearHind.contains(target)) ||
          (els.legFarHind && els.legFarHind.contains(target))
        ) {
          triggerHoofPaw(clientX, clientY);
          return;
        }
        if (els.horseTailWalkWrap && els.horseTailWalkWrap.contains(target)) {
          triggerCheekyKick(clientX, clientY);
          return;
        }
        if (els.horseHeadGroup && els.horseHeadGroup.contains(target)) {
          triggerManeShake(clientX, clientY);
          return;
        }
      }
      triggerBellyWiggle(clientX, clientY);
    }

    els.horseStageGroup.addEventListener('pointerdown', (e) => {
      if (activeTray === 'groom' || activeMinigame || isModalOpen()) return;
      e.stopPropagation();
      cancelHorsePointer();

      const startX = e.clientX;
      const startY = e.clientY;
      const downTarget = e.target;
      const ptr = {
        id: e.pointerId,
        startX,
        startY,
        downTarget,
        dragged: false,
        holdFired: false,
        holdTimer: null
      };
      ptr.holdTimer = setTimeout(() => {
        if (horsePtr === ptr && !ptr.dragged) {
          ptr.holdFired = true;
          startCuddle(startX, startY);
        }
      }, 420);
      horsePtr = ptr;
      try { els.horseStageGroup.setPointerCapture(e.pointerId); } catch (_) {}
    });

    els.horseStageGroup.addEventListener('pointermove', (e) => {
      if (!horsePtr || e.pointerId !== horsePtr.id) return;
      if (activeTray === 'groom' || activeMinigame) {
        cancelHorsePointer();
        return;
      }
      const dist = Math.hypot(e.clientX - horsePtr.startX, e.clientY - horsePtr.startY);
      if (!horsePtr.dragged && !horsePtr.holdFired && dist > 16) {
        horsePtr.dragged = true;
        if (horsePtr.holdTimer) {
          clearTimeout(horsePtr.holdTimer);
          horsePtr.holdTimer = null;
        }
      }
      if (horsePtr.dragged) {
        handleFreePetDrag(e.clientX, e.clientY);
      }
    });

    const handleHorsePointerUp = (e) => {
      if (!horsePtr || e.pointerId !== horsePtr.id) return;
      const ptr = horsePtr;
      if (ptr.holdTimer) clearTimeout(ptr.holdTimer);
      horsePtr = null;

      if (ptr.holdFired) {
        endCuddle();
        return;
      }
      if (ptr.dragged) {
        return;
      }

      const now = performance.now();
      if (now - lastHorseTapAt < 320) {
        lastHorseTapAt = 0;
        triggerJoyfulRear(e.clientX, e.clientY);
      } else {
        lastHorseTapAt = now;
        dispatchHorsePartTap(ptr.downTarget, e.clientX, e.clientY);
      }
    };

    els.horseStageGroup.addEventListener('pointerup', handleHorsePointerUp);
    els.horseStageGroup.addEventListener('pointercancel', () => cancelHorsePointer());

    els.horseStageGroup.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handlePet();
      }
    });

    // Pasture Pointer Interactions (Curry Brushing / Sky Wish / Butterflies / Lantern / Walk & Double-Tap Trot / Parallax)
    els.pastureStage.addEventListener('pointerdown', (e) => {
      if (activeMinigame) {
        const tap = clientToMeadowWorld(e.clientX, e.clientY);
        motion.targetX = clampWorldX(tap.x, motion.z);
        if (activeMinigame.type === 'trot') {
          AudioEngine.hoofStep(true);
        }
        return;
      }
      if (activeTray === 'groom' && groomTool === 'curry') {
        isBrushingPointer = true;
        advanceBrushStroke(e.clientX, e.clientY);
        return;
      }
      if (
        !activeTray &&
        !activeMinigame &&
        !isModalOpen() &&
        !(e.target && els.horseStageGroup.contains(e.target))
      ) {
        const target = e.target;
        if (target && els.celestialGroup && els.celestialGroup.contains(target)) {
          triggerSkyWish(e.clientX, e.clientY);
          return;
        }
        if (target && els.pastureButterflies && els.pastureButterflies.contains(target)) {
          triggerPastureSceneryTap('butterfly', e.clientX, e.clientY);
          return;
        }
        if (
          target &&
          ((els.pastureLantern && els.pastureLantern.contains(target)) ||
           (els.fenceLayer && els.fenceLayer.contains(target)))
        ) {
          triggerPastureSceneryTap('lantern', e.clientX, e.clientY);
          return;
        }

        const tap = clientToMeadowWorld(e.clientX, e.clientY);
        if (tap.y < 218) {
          triggerSkyWish(e.clientX, e.clientY);
          return;
        }

        if (!state.horse.isSleeping && tap.y >= 218) {
          const nowPerf = performance.now();
          const isDoubleGrassTap =
            nowPerf - lastGrassTapAt < 340 &&
            Math.hypot(tap.x - lastGrassTapX, tap.y - lastGrassTapY) < 78;
          lastGrassTapAt = nowPerf;
          lastGrassTapX = tap.x;
          lastGrassTapY = tap.y;

          motion.targetZ = clampStat((tap.y - 274) / 32, 0, 1);
          motion.targetX = clampWorldX(tap.x, motion.targetZ);
          motion.mode = isDoubleGrassTap ? 'trot-to' : 'walk';
          motion.arriveSniff = true;
          motion.modeUntil = nowPerf + 8000;
          spawnGrassRipple(motion.targetX, worldY(motion.targetZ), isDoubleGrassTap);

          const nowMs = Date.now();
          if (isDoubleGrassTap) {
            AudioEngine.hoofStep(true);
            showHorseBubble(`${state.horse.name} trots right over!`);
          } else if (nowMs - lastCallSoundAt >= 2800) {
            lastCallSoundAt = nowMs;
            AudioEngine.nicker();
          }
        }
      }
    });

    els.pastureStage.addEventListener('pointermove', (e) => {
      if (activeTray === 'groom' && groomTool === 'curry' && isBrushingPointer) {
        e.preventDefault();
        advanceBrushStroke(e.clientX, e.clientY);
        return;
      }
      const rect = els.pastureStage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        motion.tiltX = clampStat(nx, -1, 1);
        motion.tiltY = clampStat(ny, -1, 1);
      }
    });

    els.pastureStage.addEventListener('pointerleave', () => {
      motion.tiltX = 0;
      motion.tiltY = 0;
    });

    try {
      window.addEventListener('deviceorientation', (e) => {
        if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
          motion.tiltX = clampStat(e.gamma / 30, -1, 1);
          motion.tiltY = clampStat((e.beta - 35) / 30, -1, 1);
        }
      });
    } catch (_) {}

    window.addEventListener('pointerup', () => {
      isBrushingPointer = false;
      cancelHorsePointer();
    });
    window.addEventListener('pointercancel', () => {
      isBrushingPointer = false;
      cancelHorsePointer();
    });

    // Treat Buttons: Tap OR Drag-to-Feed!
    document.querySelectorAll('.treat-btn').forEach((btn) => {
      const treatId = btn.getAttribute('data-treat');
      const treat = TREATS[treatId];
      let startX = 0;
      let startY = 0;
      let moved = false;

      btn.addEventListener('pointerdown', (e) => {
        startX = e.clientX;
        startY = e.clientY;
        moved = false;
        dragTreat = { id: treatId, emoji: treat.emoji };
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      });

      btn.addEventListener('pointermove', (e) => {
        if (!dragTreat || dragTreat.id !== treatId) return;
        const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
        if (dist > 14) {
          moved = true;
          els.dragGhost.textContent = treat.emoji;
          els.dragGhost.style.left = `${e.clientX}px`;
          els.dragGhost.style.top = `${e.clientY}px`;
          els.dragGhost.classList.remove('hidden');
        }
      });

      const endTreatPointer = (e) => {
        if (!dragTreat || dragTreat.id !== treatId) return;
        els.dragGhost.classList.add('hidden');
        const activeId = dragTreat.id;
        dragTreat = null;

        if (!moved) {
          feedTreat(activeId);
        } else {
          const stageRect = els.pastureStage.getBoundingClientRect();
          if (e.clientY <= stageRect.bottom && e.clientY >= stageRect.top) {
            feedTreat(activeId);
          }
        }
      };

      btn.addEventListener('pointerup', endTreatPointer);
      btn.addEventListener('pointercancel', () => {
        dragTreat = null;
        els.dragGhost.classList.add('hidden');
      });
    });

    // Welcome Modal
    document.querySelectorAll('[data-name-pick]').forEach((chip) => {
      chip.addEventListener('click', () => {
        els.welcomeNameInput.value = chip.getAttribute('data-name-pick');
      });
    });

    els.btnWelcomeStart.addEventListener('click', () => {
      const val = els.welcomeNameInput.value.trim();
      if (val) state.horse.name = val.slice(0, 20);
      state.welcomeCompleted = true;
      persistState();
      closeAllModals();
      renderAll();
      AudioEngine.pet();
      const pt = getHorseStagePct(274, 118);
      spawnBurst(pt.x, pt.y, ['💖', '✨', '🌸'], 6);
      showToast(`Say hello to ${state.horse.name}! Tap her nose, ears, hooves, tail, moon, or double-tap her!`, 4200);
    });

    els.btnWelcomeCustomize.addEventListener('click', () => {
      const val = els.welcomeNameInput.value.trim();
      if (val) state.horse.name = val.slice(0, 20);
      state.welcomeCompleted = true;
      persistState();
      renderAll();
      openCustomizeSheet('look');
    });

    els.btnWelcomeRestore.addEventListener('click', () => {
      state.welcomeCompleted = true;
      persistState();
      openBackupSheet();
    });

    // Sheet Closing & Tabs
    els.modalBackdrop.addEventListener('click', () => {
      if (els.modalWelcome.classList.contains('hidden')) {
        closeAllModals();
      }
    });
    document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
      btn.addEventListener('click', closeAllModals);
    });

    els.sheetCustomize.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchCustomizeTab(btn.getAttribute('data-tab')));
    });

    els.sheetCustomize.querySelectorAll('[data-sky-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.skyMode = btn.getAttribute('data-sky-pick');
        persistState();
        renderAll();
        renderCustomizeSheet();
      });
    });

    els.btnSaveName.addEventListener('click', () => {
      const val = els.customNameInput.value.trim();
      if (!val) return;
      state.horse.name = val.slice(0, 20);
      persistState();
      renderAll();
      showToast(`Renamed to ${state.horse.name}!`, 2200);
    });

    els.sheetCustomize.querySelectorAll('[data-blaze]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.horse.blaze = btn.getAttribute('data-blaze');
        persistState();
        renderAll();
        renderCustomizeSheet();
      });
    });

    els.sheetCustomize.querySelectorAll('[data-socks]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.horse.socks = btn.getAttribute('data-socks');
        persistState();
        renderAll();
        renderCustomizeSheet();
      });
    });

    // Backup & Restore Actions
    els.btnExportFile.addEventListener('click', handleExportFile);
    els.btnCopyCode.addEventListener('click', handleCopyRestoreCode);
    els.btnPreviewRestore.addEventListener('click', () => previewBackupPayload(els.inputRestoreCode.value));
    els.btnConfirmRestore.addEventListener('click', confirmRestore);
    els.btnCancelRestore.addEventListener('click', () => {
      pendingRestoreState = null;
      els.restorePreviewCard.classList.add('hidden');
    });
    els.btnUndoRestore.addEventListener('click', undoLastRestore);

    els.inputRestoreFile.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        previewBackupPayload(String(reader.result || ''));
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Periodic foreground simulation & sleep zZz particles
    setInterval(() => {
      applyElapsedNeeds(false);
      if (state.horse.isSleeping) {
        state.stats.energy = clampStat(state.stats.energy + 1.5, 20, 100);
        const pt = getHorseStagePct(274, 118);
        spawnParticle(pt.x, pt.y, '💤');
      }
      persistState();
      renderAll();
    }, 15000);

    setInterval(() => {
      if (activeTray === 'feed') updatePeppermintHint();
      if (state.horse.isSleeping && !activeMinigame) {
        const pt = getHorseStagePct(274, 118);
        spawnParticle(pt.x, pt.y, '💤');
      }
    }, 3500);

    setInterval(maybeShowNeedBubble, 24000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.welcomeCompleted) {
        applyElapsedNeeds(false);
        persistState();
        renderAll();
      }
    });
  }

  // -------------------- SERVICE WORKER & INIT --------------------
  function registerServiceWorker() {
    try {
      if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.protocol === 'http:')) {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
          if (reg && typeof reg.update === 'function') reg.update().catch(() => {});
        }).catch(() => {});
      }
    } catch (_) {}
  }

  async function init() {
    await loadInitialState();
    AudioEngine.preload();
    bindEvents();
    renderAll();
    startMotionLoop();
    registerServiceWorker();

    if (!state.welcomeCompleted) {
      openBackdrop();
      els.modalWelcome.classList.remove('hidden');
    } else {
      setTimeout(maybeShowNeedBubble, 2800);
    }
  }

  init();
})();
