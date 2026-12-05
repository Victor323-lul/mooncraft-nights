// MoonCraft Nights 3D: Motor estilo Minecraft Infinito + Animales/Mascotas + FNAF + Poderes MJ + Tienda BloxMart + Misiones + Perfiles
(function () {
  const MISSIONS = [
    {
      id: 'm_miner', title: '⛏️ Primeros Pasos de Minero', desc: 'Mina 25 bloques en el mundo infinito.',
      type: 'mine', goal: 25, moonBux: 60, items: [['stone_pickaxe', 1], ['torch', 4]],
      rewardText: 'M$ 60 + Pico de Piedra + 4 Antorchas'
    },
    {
      id: 'm_tamer', title: '🐾 Amigo de los Animales', desc: 'Doma 2 mascotas (Lobo, Gato, Caballo, Loro, Zorro, Llama o Ajolote).',
      type: 'tame', goal: 2, moonBux: 100, items: [['apple', 3], ['bone', 3]],
      rewardText: 'M$ 100 + 3 Manzanas + 3 Huesos'
    },
    {
      id: 'm_mj', title: '🕺 Rey de la Pista', desc: 'Usa Moonwalk o Hee-Hee! 10 veces.',
      type: 'mj_power', goal: 10, moonBux: 130, unlockShop: 'skin_billie_neon',
      rewardText: 'M$ 130 + 🏆 Exclusivo: Traje Billie Jean Neón'
    },
    {
      id: 'm_night', title: '🌙 Sobreviviente en Freddy\'s', desc: 'Sobrevive 2 noches o duerme en tu cama.',
      type: 'night', goal: 2, moonBux: 160, items: [['pizza_slice', 2], ['bed', 1]],
      rewardText: 'M$ 160 + 2 Pizzas Fazbear + 1 Cama'
    },
    {
      id: 'm_farmer', title: '🥛 Gran Granjero', desc: 'Ordeña una vaca/cabra o esquila una oveja 5 veces.',
      type: 'farm', goal: 5, moonBux: 120, items: [['diamond', 2]],
      rewardText: 'M$ 120 + 2 Diamantes'
    },
    {
      id: 'm_builder', title: '🧱 Constructor Maestro', desc: 'Coloca 35 bloques en el mundo 3D.',
      type: 'place', goal: 35, moonBux: 180, items: [['jukebox_turret', 1], ['disco_floor_item', 6]],
      rewardText: 'M$ 180 + 1 Torreta Jukebox + 6 Pistas Billie Jean'
    },
    {
      id: 'm_hunter', title: '⚡ Cazador de Animatrónicos', desc: 'Derrota a 10 animatrónicos de FNAF.',
      type: 'kill_fnaf', goal: 10, moonBux: 240, items: [['cosmic_mic', 1]],
      rewardText: 'M$ 240 + 🏆 Exclusivo: Micrófono Diamante Cósmico'
    },
    {
      id: 'm_legend', title: '👑 Leyenda de MoonCraft', desc: 'Derrota a 2 Jefes (Golden Freddy o Mecha-Dragón).',
      type: 'kill_boss', goal: 2, moonBux: 450, unlockShop: 'acc_supreme_crown',
      rewardText: 'M$ 450 + 🏆 Exclusivo: Corona Suprema (x2 MoonBux)'
    }
  ];

  class MoonCraft3D {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.renderer = new Renderer3D(this.canvas);
      this.world = new World3D(202604);

      this.running = false;
      this.paused = false;
      this.time = 0;
      this.lastTs = 0;
      this.autoSaveTimer = 0;
      this.profile = null;

      // Ciclo Día / Noche largo estilo Minecraft (420s = 7 min de día, 210s = 3.5 min de noche)
      this.dayCount = 1;
      this.isNight = false;
      this.cycleTimer = 0;
      this.dayDuration = 420;
      this.nightDuration = 210;
      this.bedSpawn = null;
      this.spawnTimer = 0;
      this.animalSpawnTimer = 0;

      // Economía y Tienda Roblox (v2.0: progresión más difícil y retadora)
      this.moonBux = 25;
      this.ownedShopIds = new Set(['skin_steve_mj']);
      this.activePet = null; // Mascota tienda: bubbles | cupcake | minifreddy
      this.currentShopTab = 'skins';
      this.missionProg = {};
      this.claimedMissions = new Set();

      // Inventario (mapa de id -> cantidad para crafteo fácil + 8 ranuras de hotbar)
      this.bag = {};
      this.hotbar = new Array(8).fill(null);
      this.selectedSlot = 0;

      // Jugador en 3D (x, y = pies, z)
      this.player = {
        x: 0.5, y: 27.1, z: 2.5,
        vx: 0, vy: 0, vz: 0,
        yaw: 0, pitch: 0,
        hp: 100, maxHp: 100,
        hunger: 100, maxHunger: 100,
        rhythm: 100, maxRhythm: 100,
        onGround: false,
        inWater: false,
        riding: null,
        vehicle: null, // 'mooncar' | 'boat' | null
        armor: null,   // 'leather' | 'iron' | 'gold' | 'diamond' | null
        morphTimer: 0,
        morphKind: 'freddy',
        equippedSkin: 'skin_steve_mj',
        equippedHat: null,
        equippedGlove: null,
        activeEmote: 'spin',
        attackCd: 0,
        moonwalkCd: 0,
        moonwalkActive: 0,
        heeheeCd: 0,
        danceTimer: 0,
        invulnTimer: 0
      };

      // Entidades 3D
      this.animals = [];
      this.enemies = [];
      this.projectiles = [];
      this.particles = [];
      this.shopPetPos = { x: 0, y: 28, z: 2, timer: 0 };

      // Minado progresivo y bloque apuntado
      this.targetHit = null;
      this.targetEntity = null;
      this.mineKey = '';
      this.mineProgress = 0;
      this.mineRatio = 0;

      // Calidad gráfica / distancia de visión (3=Bajo, 4=Medio, 5=Alto)
      this.viewRadius = parseInt(localStorage.getItem('mooncraft_view_r') || '4', 10);
      this.shopPreview = null;

      // Modo Creativo / Vuelo, Clima Dinámico, Portal Nether y Multijugador Online
      this.creativeMode = false;
      this.flying = false;
      this.lastSpaceTap = 0;
      this.weather = 'clear'; // 'clear' | 'rain' | 'storm'
      this.weatherTimer = 65;
      this.lightningFlash = 0;
      this.portalCooldown = 0;
      this.remotePlayers = [];
      this.mpTimer = 0;
      this.mpSeq = 0;
      this.mpOutEdits = [];
      this.mpChat = [];
      this.mpOnline = 1;

      // Niveles/XP, Encantamientos, Vehículos y Evento Concierto MJ
      this.xp = 0;
      this.level = 1;
      this.enchants = new Set();
      this.concertTimer = 0;
      this.concertSpawnCd = 0;

      // Pociones activas y Checkpoints del Parkour Obby
      this.buffs = { speed: 0, jump: 0, strength: 0, regen: 0 };
      this.obbyCheckpoint = null;
      this.obbyWon = false;

      // Ruleta de la Suerte, Compañero MJ Guardaespaldas y Modo Selfie 3D
      this.lastFreeSpinDay = 0;
      this.spinningLucky = false;
      this.mjAlly = null;
      this.selfieMode = false;

      // v10.0: Auto Neón Turbo, Jetpack/Alas, Fuegos Artificiales y Minijuego de Ritmo
      this.jetpackOn = false;
      this.turboTimer = 0;
      this.fireworks = [];
      this.rhythmGame = { active: false, score: 0, combo: 0, maxCombo: 0, timeLeft: 25, spawnCd: 0, notes: [], feedback: '', fbTimer: 0 };

      // v12.0: Emotes 3D, Logros/Trofeos y Minimapa Radar en vivo
      this.achievements = new Set();
      this.minimapVisible = true;
      // Modo Solitario vs Multijugador Online
      this.multiplayerEnabled = localStorage.getItem('mooncraft_mp_mode') !== 'solo';

      // Cámara en Tercera Persona por defecto (tecla V o botón 📷 cambia a Primera Persona)
      this.thirdPerson = true;

      // Controles PC + Táctil (Minecraft PE style)
      this.keys = {};
      this.pointerLocked = false;
      this.breakHeld = false;
      this.joy = { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 };
      this.actJoy = { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0, fireCd: 0 };
      this.lookTouch = { active: false, id: null, lx: 0, ly: 0 };

      this.bindInputs();
      this.updatePlayModeUI();
      this.editingControls = false;
      this.ctrlLayout = this.loadControlsLayout();
      this.applyControlsLayout();
      this.bindControlsEditorDrag();
      this.dmgTexts = [];
      this.fishing = null;
      this.crops = [];
      this.nightmareMode = false;
      this.opts = this.loadOpts();
      this.applyOpts();
      const onResize = () => {
        if (this.renderer) this.renderer.resize();
        this.applyControlsLayout();
      };
      window.addEventListener('resize', onResize);
      window.addEventListener('orientationchange', () => setTimeout(onResize, 120));
    }

    stat(key, amount = 1) {
      if (!this.profile) return;
      const st = this.profile.stats || (this.profile.stats = emptyStats());
      st[key] = (st[key] || 0) + amount;
    }

    addMissionProgress(type, amount = 1) {
      const prev = this.missionProg[type] || 0;
      const next = prev + amount;
      this.missionProg[type] = next;
      for (const m of MISSIONS) {
        if (m.type === type && !this.claimedMissions.has(m.id) && prev < m.goal && next >= m.goal) {
          sound.sfxBuy();
          this.toast(`🏆 ¡Misión lista: ${m.title}! Abre 📜 (M) para reclamar`);
        }
      }
      this.updateMissionBadge();
    }

    updateMissionBadge() {
      const dot = document.getElementById('missionDot');
      if (!dot) return;
      let ready = 0;
      for (const m of MISSIONS) {
        if (!this.claimedMissions.has(m.id) && (this.missionProg[m.type] || 0) >= m.goal) ready++;
      }
      if (ready > 0) { dot.textContent = String(ready); dot.classList.remove('hidden'); }
      else dot.classList.add('hidden');
    }

    getStats() {
      let speedMult = 1, dmgMult = 1, mineMult = 1, bonusHp = 0, coinMult = 1, cooldownMult = 1, regen = 0, critChance = 0.05;
      const eq = [this.player.equippedSkin, this.player.equippedHat, this.player.equippedGlove].filter(Boolean);
      for (const id of eq) {
        const it = ROBLOX_SHOP.find(s => s.id === id);
        if (it && it.stats) {
          if (it.stats.speedMult) speedMult *= it.stats.speedMult;
          if (it.stats.dmgMult) dmgMult *= it.stats.dmgMult;
          if (it.stats.mineMult) mineMult *= it.stats.mineMult;
          if (it.stats.bonusHp) bonusHp += it.stats.bonusHp;
          if (it.stats.coinMult) coinMult *= it.stats.coinMult;
          if (it.stats.cooldownMult) cooldownMult *= it.stats.cooldownMult;
          if (it.stats.regen) regen += it.stats.regen;
          if (it.stats.critChance) critChance += it.stats.critChance;
        }
      }
      if (this.activePet === 'bubbles') { coinMult *= 1.25; mineMult *= 1.15; }
      if (this.enchants.has('fire')) dmgMult *= 1.4;
      if (this.enchants.has('fortune')) coinMult *= 1.5;
      if (this.enchants.has('efficiency')) mineMult *= 2.0;
      if (this.buffs.speed > 0) speedMult *= 1.45;
      if (this.buffs.strength > 0) dmgMult *= 2.0;
      if (this.buffs.regen > 0) regen += 8.0;
      if (this.player.morphTimer > 0) { dmgMult *= 1.5; speedMult *= 1.3; }
      const armorDef = { leather: 0.20, iron: 0.35, gold: 0.40, diamond: 0.55 }[this.player.armor] || 0;
      return { speedMult, dmgMult, mineMult, bonusHp, coinMult, cooldownMult, regen, critChance, armorDef };
    }

    recalcStats(healFull = false) {
      const st = this.getStats();
      this.player.maxHp = 100 + st.bonusHp;
      if (healFull || this.player.hp > this.player.maxHp) this.player.hp = this.player.maxHp;
      if (healFull) this.player.hunger = this.player.maxHunger;
    }

    // ---- INVENTARIO & HOTBAR ----
    addItem(id, qty = 1) {
      if (!IT[id] || qty <= 0) return;
      this.bag[id] = (this.bag[id] || 0) + qty;
      // Colocar en el hotbar automáticamente si hay espacio libre
      if (!this.hotbar.includes(id)) {
        const empty = this.hotbar.indexOf(null);
        if (empty !== -1) this.hotbar[empty] = id;
      }
      this.updateHotbarUI();
    }

    removeItem(id, qty = 1) {
      const cur = this.bag[id] || 0;
      if (cur < qty) return false;
      this.bag[id] = cur - qty;
      if (this.bag[id] <= 0) {
        delete this.bag[id];
        for (let i = 0; i < 8; i++) if (this.hotbar[i] === id) this.hotbar[i] = null;
      }
      this.updateHotbarUI();
      return true;
    }

    giveHotbarItem(id, qty = 1) {
      this.addItem(id, qty);
      if (!this.hotbar.includes(id)) {
        this.hotbar[this.selectedSlot] = id;
        this.updateHotbarUI();
      }
    }

    getSelectedItemId() {
      const id = this.hotbar[this.selectedSlot];
      return (id && (this.bag[id] || 0) > 0) ? id : null;
    }

    addXP(amt) {
      this.xp += amt;
      let need = this.level * 100;
      while (this.xp >= need) {
        this.xp -= need;
        this.level++;
        need = this.level * 100;
        sound.sfxBuy();
        this.toast(`⭐ ¡SUBISTE A NIVEL ${this.level}! Usa la Mesa de Encantamientos ✨`);
      }
    }

    addMoonBux(amount) {
      const st = this.getStats();
      const val = Math.max(1, Math.round(amount * st.coinMult));
      this.moonBux += val;
      this.stat('moonBuxEarned', val);
      sound.sfxCoin();
      this.toast(`+M$${val} MoonBux`);
      this.updateHUD();
    }

    // ---- INICIO / GUARDADO / PERFILES ----
    resetWorldState(seed) {
      this.world.setSeed(seed || ((Date.now() & 0xfffff) + 100));
      this.world.edits.clear();
      this.dayCount = 1;
      this.isNight = false;
      sound.isNight = false;
      this.cycleTimer = 0;
      this.bedSpawn = null;
      this.moonBux = 25;
      const starter = (this.profile && this.profile.starterSkin) || 'skin_steve_mj';
      this.ownedShopIds = new Set(['skin_steve_mj', starter]);
      this.activePet = null;
      this.missionProg = {};
      this.claimedMissions = new Set();
      this.updateMissionBadge();

      this.bag = {};
      this.hotbar = new Array(8).fill(null);
      this.addItem('wood_pickaxe', 1);
      this.addItem('mic_basic', 1);
      this.addItem('planks', 16);
      this.addItem('torch', 8);
      this.addItem('bone', 4);      // Para domar lobos enseguida!
      this.addItem('apple', 4);     // Para domar caballos/llamas o comer!
      this.addItem('raw_fish', 4);  // Para domar gatos/ajolotes!
      this.addItem('seeds', 4);     // Para domar loros!
      this.addItem('bucket', 1);
      this.addItem('shears', 1);
      this.addItem('fishing_rod', 1);
      this.addItem('pizza_slice', 2);
      this.selectedSlot = 0;

      this.player.x = 0.5;
      this.player.y = 27.2;
      this.player.z = 2.5;
      this.player.vx = this.player.vy = this.player.vz = 0;
      this.player.yaw = 0; // Mirando al Norte (-Z), directo a Plaza BloxMart y Freddy's Pizza!
      this.player.pitch = -0.05;
      this.player.riding = null;
      this.player.vehicle = null;
      this.xp = 0;
      this.level = 1;
      this.enchants = new Set();
      this.concertTimer = 0;
      this.player.equippedSkin = starter;
      this.player.equippedHat = null;
      this.player.equippedGlove = null;
      this.recalcStats(true);

      this.animals = [];
      this.enemies = [];
      this.projectiles = [];
      this.particles = [];

      // Generar chunks iniciales alrededor del spawn
      for (let cx = -3; cx <= 3; cx++) {
        for (let cz = -3; cz <= 3; cz++) {
          this.world.getChunk(cx, cz, true);
        }
      }
      // Poblar animales variados alrededor de la pradera inicial
      this.spawnInitialAnimals();
    }

    spawnInitialAnimals() {
      const starters = ['cow', 'pig', 'sheep', 'chicken', 'wolf', 'cat', 'horse', 'rabbit', 'bee', 'parrot', 'fox', 'panda', 'llama', 'frog', 'turtle', 'axolotl', 'goat'];
      for (let i = 0; i < starters.length; i++) {
        const ang = (i / starters.length) * Math.PI * 2;
        const dist = 10 + (i % 4) * 5;
        const ax = Math.cos(ang) * dist;
        const az = Math.sin(ang) * dist + 6;
        const kind = starters[i];
        const ay = ANIMAL_DEFS[kind].flyer ? this.world.getTopY(ax, az) + 1.5 : this.world.getTopY(ax, az);
        this.spawnAnimal(kind, ax, ay, az);
      }
      // Aldeanos comerciantes en la Aldea del Este (x: 16..20, z: -1)
      this.spawnAnimal('villager', 16.5, this.world.getTopY(16.5, -1), -1);
      this.spawnAnimal('villager', 20.5, this.world.getTopY(20.5, -1), -1);
    }

    async startNewGame() {
      sound.init();
      sound.startMusic();
      this.resetWorldState();
      this.achievements = new Set((this.profile && this.profile.achievements) || []);
      this.achievements = new Set((this.profile && this.profile.achievements) || []);
      this.hideMenu();
      this.updateHotbarUI();
      this.updateHUD();
      const name = this.profile ? this.profile.username : 'Moonwalker';
      if (window.ytMusic) {
        await ytMusic.initLibrary(this.profile && this.profile.id);
        if (ytMusic.savedSongs.length > 0) ytMusic.playSaved(0);
        else ytMusic.playOffline(0);
      }
      this.toast(`¡Bienvenido al Mundo 3D Infinito, ${name}! Mira al norte: Tienda BloxMart y Freddy Fazbear's Pizza.`);
      this.saveGame(true);
      this.startLoop();
    }

    async continueGame() {
      sound.init();
      sound.startMusic();
      const data = this.profile ? await profileDB.loadGame(this.profile.id) : null;
      if (!data || data.v !== 3 || !this.applySaveData(data)) {
        this.startNewGame();
        return;
      }
      this.achievements = new Set((this.profile && this.profile.achievements) || []);
      this.hideMenu();
      this.updateHotbarUI();
      this.updateHUD();
      if (window.ytMusic) {
        await ytMusic.initLibrary(this.profile && this.profile.id);
        if (ytMusic.savedSongs.length > 0) ytMusic.playSaved(0);
        else ytMusic.playOffline(this.isNight ? 1 : 0);
      }
      this.toast(`Mundo 3D de ${this.profile.username} cargado.`);
      this.startLoop();
    }

    buildSaveData() {
      return {
        v: 3,
        seed: this.world.seed,
        dayCount: this.dayCount,
        isNight: this.isNight,
        cycleTimer: this.cycleTimer,
        bedSpawn: this.bedSpawn,
        moonBux: this.moonBux,
        ownedShopIds: Array.from(this.ownedShopIds),
        activePet: this.activePet,
        missionProg: this.missionProg,
        claimedMissions: Array.from(this.claimedMissions),
        xp: this.xp,
        level: this.level,
        enchants: Array.from(this.enchants),
        bag: this.bag,
        hotbar: this.hotbar,
        player: {
          x: this.player.x, y: this.player.y, z: this.player.z,
          yaw: this.player.yaw, pitch: this.player.pitch,
          hp: this.player.hp,
          equippedSkin: this.player.equippedSkin,
          equippedHat: this.player.equippedHat,
          equippedGlove: this.player.equippedGlove,
          activeEmote: this.player.activeEmote
        },
        tamedAnimals: this.animals.filter(a => a.tamed).map(a => ({
          kind: a.kind, x: a.x, y: a.y, z: a.z, hp: a.hp
        })),
        edits: this.world.exportEdits()
      };
    }

    applySaveData(d) {
      try {
        this.world.setSeed(d.seed || 202604);
        this.world.importEdits(d.edits || []);
        this.dayCount = d.dayCount || 1;
        this.isNight = !!d.isNight;
        sound.isNight = this.isNight;
        this.cycleTimer = d.cycleTimer || 0;
        this.bedSpawn = d.bedSpawn || null;
        this.moonBux = d.moonBux ?? 100;
        this.ownedShopIds = new Set(d.ownedShopIds || ['skin_steve_mj']);
        this.activePet = d.activePet || null;
        this.missionProg = d.missionProg || {};
        this.claimedMissions = new Set(d.claimedMissions || []);
        this.xp = d.xp || 0;
        this.level = d.level || 1;
        this.enchants = new Set(d.enchants || []);
        this.updateMissionBadge();
        this.bag = d.bag || {};
        this.hotbar = d.hotbar || new Array(8).fill(null);
        Object.assign(this.player, d.player || {});
        this.player.vx = this.player.vy = this.player.vz = 0;
        this.player.riding = null;
        this.player.vehicle = null;
        this.recalcStats(false);

        const pcx = Math.floor(this.player.x / CHUNK_W), pcz = Math.floor(this.player.z / CHUNK_W);
        for (let cx = pcx - 2; cx <= pcx + 2; cx++) {
          for (let cz = pcz - 2; cz <= pcz + 2; cz++) this.world.getChunk(cx, cz, true);
        }

        this.animals = [];
        this.enemies = [];
        this.projectiles = [];
        if (Array.isArray(d.tamedAnimals)) {
          for (const ta of d.tamedAnimals) {
            const m = this.spawnAnimal(ta.kind, ta.x, ta.y, ta.z);
            if (m) { m.tamed = true; m.hp = ta.hp || m.maxHp; }
          }
        }
        return true;
      } catch (e) {
        console.warn('Error cargando mundo 3D:', e);
        return false;
      }
    }

    saveGame(silent = false) {
      if (!this.profile) return Promise.resolve();
      const id = this.profile.id;
      const data = this.buildSaveData();
      return profileDB.saveGame(id, data)
        .then(() => profileDB.updateProfile(this.profile))
        .then(() => {
          if (!silent) this.toast(`💾 Mundo 3D de ${this.profile.username} guardado`);
          return profileDB.syncProfile(id);
        })
        .then(() => this.updateSyncBadge())
        .catch((e) => {
          if (!silent) this.toast('⚠️ ' + e.message);
        });
    }

    updateSyncBadge() {
      const el = document.getElementById('syncBadge');
      if (!el) return;
      const st = profileDB.serverStatus;
      if (st === 'ok') { el.textContent = '☁️'; el.className = 'sync-badge ok'; }
      else if (st === 'error') { el.textContent = '📴'; el.className = 'sync-badge err'; }
      else { el.textContent = '💽'; el.className = 'sync-badge'; }
    }

    hideMenu() {
      document.getElementById('titleScreen').classList.add('hidden');
      document.getElementById('hudLayer').classList.remove('hidden');
    }

    async exitToMenu() {
      if (document.pointerLockElement) document.exitPointerLock();
      if (window.ytMusic) { ytMusic.stopLocalOnly(); ytMusic.stopYouTubeOnly(); }
      await this.saveGame(true);
      this.running = false;
      this.paused = false;
      document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
      document.getElementById('hudLayer').classList.add('hidden');
      document.getElementById('titleScreen').classList.remove('hidden');
      if (window.profileUI) profileUI.showMenu();
    }

    startLoop() {
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
      this.running = true;
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((ts) => this.loop(ts));
    }

    // ---- CONTROLES PC (Pointer Lock + WASD) + TÁCTIL APK ----
    bindInputs() {
      window.addEventListener('keydown', (e) => {
        this.keys[e.code] = true;
        if (!this.running) return;
        // Teclas del minijuego de Ritmo cuando está activo
        if (this.rhythmGame && this.rhythmGame.active) {
          if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); this.hitRhythmLane(0); return; }
          if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); this.hitRhythmLane(1); return; }
          if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); this.hitRhythmLane(2); return; }
          if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); this.hitRhythmLane(3); return; }
          if (e.code === 'Escape') { this.closeRhythmGame(); return; }
        }
        if (e.code >= 'Digit1' && e.code <= 'Digit8') this.selectSlot(parseInt(e.code[5], 10) - 1);
        else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.triggerMoonwalk();
        else if (e.code === 'KeyQ') this.triggerHeeHee();
        else if (e.code === 'KeyE') this.triggerDance();
        else if (e.code === 'KeyB') this.toggleModal('shopModal');
        else if (e.code === 'KeyC') this.toggleModal('craftModal');
        else if (e.code === 'KeyI') this.toggleModal('bagModal');
        else if (e.code === 'KeyM') this.toggleModal('missionsModal');
        else if (e.code === 'KeyN') this.toggleModal('fnafCamModal');
        else if (e.code === 'KeyR') this.triggerMorph();
        else if (e.code === 'KeyG') this.toggleCreative();
        else if (e.code === 'KeyT' && !this.paused) { e.preventDefault(); this.toggleModal('chatModal'); const inp = document.getElementById('inpChatMsg'); if (inp) setTimeout(() => inp.focus(), 50); }
        else if (e.code === 'Space' && this.creativeMode && !e.repeat) {
          const now = performance.now();
          if (now - this.lastSpaceTap < 320) {
            this.flying = !this.flying;
            this.player.vy = 0;
            this.toast(this.flying ? '🕊️ Vuelo ACTIVADO (Espacio sube, Shift baja)' : 'Vuelo desactivado');
          }
          this.lastSpaceTap = now;
        }
        else if (e.code === 'KeyV' || e.code === 'F5') { e.preventDefault(); this.toggleCamera(); }
        else if (e.code === 'KeyF') this.toggleDismount();
        else if (e.code === 'Escape') this.closeModals();
      });
      window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

      document.addEventListener('pointerlockchange', () => {
        this.pointerLocked = document.pointerLockElement === this.canvas;
      });

      this.canvas.addEventListener('mousedown', (e) => {
        if (!this.running || this.paused) return;
        sound.init();
        if (!this.pointerLocked && this.canvas.requestPointerLock) {
          this.canvas.requestPointerLock();
        }
        if (e.button === 0) { this.breakHeld = true; this.primaryAction(); }
        else if (e.button === 2) { this.secondaryAction(); }
      });
      window.addEventListener('mouseup', (e) => { if (e.button === 0) this.breakHeld = false; });
      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      window.addEventListener('mousemove', (e) => {
        if (!this.running || this.paused || !this.pointerLocked) return;
        const s = (this.opts && this.opts.camSens ? this.opts.camSens / 100 : 1);
        this.player.yaw -= e.movementX * 0.0026 * s;
        this.player.pitch = Math.max(-1.42, Math.min(1.42, this.player.pitch - e.movementY * 0.0026 * s));
      });

      window.addEventListener('wheel', (e) => {
        if (!this.running || this.paused) return;
        this.selectSlot((this.selectedSlot + (e.deltaY > 0 ? 1 : 7)) % 8);
      }, { passive: true });

      // Girar cámara arrastrando en la pantalla (para Android APK!)
      this.canvas.addEventListener('touchstart', (e) => {
        if (!this.running || this.paused) return;
        sound.init();
        for (const t of e.changedTouches) {
          if (!this.lookTouch.active) {
            this.lookTouch = { active: true, id: t.identifier, lx: t.clientX, ly: t.clientY };
          }
        }
      }, { passive: true });

      this.canvas.addEventListener('touchmove', (e) => {
        if (!this.running || this.paused || !this.lookTouch.active) return;
        for (const t of e.changedTouches) {
          if (t.identifier === this.lookTouch.id) {
            const dx = t.clientX - this.lookTouch.lx;
            const dy = t.clientY - this.lookTouch.ly;
            this.lookTouch.lx = t.clientX;
            this.lookTouch.ly = t.clientY;
            const s = (this.opts && this.opts.camSens ? this.opts.camSens / 100 : 1);
            this.player.yaw -= dx * 0.0055 * s;
            this.player.pitch = Math.max(-1.42, Math.min(1.42, this.player.pitch - dy * 0.0055 * s));
          }
        }
      }, { passive: true });

      const endLook = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === this.lookTouch.id) this.lookTouch.active = false;
        }
      };
      this.canvas.addEventListener('touchend', endLook);
      this.canvas.addEventListener('touchcancel', endLook);

      // Joystick izquierdo
      const jz = document.getElementById('joystickZone');
      const jk = document.getElementById('joystickKnob');
      const updJoy = (cx, cy) => {
        const maxR = 46;
        let dx = cx - this.joy.sx, dy = cy - this.joy.sy;
        const d = Math.hypot(dx, dy);
        if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
        this.joy.dx = dx / maxR; this.joy.dy = dy / maxR;
        jk.style.transform = `translate(${dx}px, ${dy}px)`;
      };
      jz.addEventListener('touchstart', (e) => {
        e.preventDefault(); sound.init();
        const t = e.changedTouches[0];
        const r = jz.getBoundingClientRect();
        this.joy = { active: true, id: t.identifier, sx: r.left + r.width / 2, sy: r.top + r.height / 2, dx: 0, dy: 0 };
        updJoy(t.clientX, t.clientY);
      }, { passive: false });
      jz.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) if (t.identifier === this.joy.id) updJoy(t.clientX, t.clientY);
      }, { passive: false });
      const endJoy = (e) => {
        for (const t of e.changedTouches) if (t.identifier === this.joy.id) {
          this.joy.active = false; this.joy.dx = 0; this.joy.dy = 0;
          jk.style.transform = 'translate(0,0)';
        }
      };
      jz.addEventListener('touchend', endJoy);
      jz.addEventListener('touchcancel', endJoy);

      // Botones táctiles derechos
      const bindBtn = (id, downFn, upFn) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); sound.init(); downFn(); }, { passive: false });
        el.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); sound.init(); downFn(); });
        if (upFn) {
          el.addEventListener('touchend', upFn);
          el.addEventListener('touchcancel', upFn);
          el.addEventListener('mouseup', upFn);
        }
      };
      // Joystick derecho de Picar / Atacar + Apuntar 3D
      const actEl = document.getElementById('btnActionMain');
      const actKnob = document.getElementById('actionKnob');
      const actMaxR = 28;
      const moveActJoy = (cx, cy) => {
        const dx = cx - this.actJoy.sx, dy = cy - this.actJoy.sy;
        const d = Math.hypot(dx, dy);
        const cl = Math.min(actMaxR, d);
        const ang = Math.atan2(dy, dx);
        const kx = d > 1 ? Math.cos(ang) * cl : 0;
        const ky = d > 1 ? Math.sin(ang) * cl : 0;
        this.actJoy.dx = kx / actMaxR;
        this.actJoy.dy = ky / actMaxR;
        if (actKnob) actKnob.style.transform = `translate(${kx}px, ${ky}px)`;
      };
      const endActJoy = () => {
        this.actJoy.active = false;
        this.actJoy.id = null;
        this.actJoy.dx = this.actJoy.dy = 0;
        this.breakHeld = false;
        if (actKnob) actKnob.style.transform = 'translate(0, 0)';
      };
      if (actEl) {
        actEl.addEventListener('touchstart', (e) => {
          e.preventDefault(); e.stopPropagation(); sound.init();
          const t = e.changedTouches[0];
          const rect = actEl.getBoundingClientRect();
          this.actJoy.active = true;
          this.actJoy.id = t.identifier;
          this.actJoy.sx = rect.left + rect.width / 2;
          this.actJoy.sy = rect.top + rect.height / 2;
          this.actJoy.fireCd = 0.24;
          this.breakHeld = true;
          this.primaryAction();
          moveActJoy(t.clientX, t.clientY);
        }, { passive: false });
        actEl.addEventListener('touchmove', (e) => {
          e.preventDefault();
          for (const t of e.changedTouches) {
            if (t.identifier === this.actJoy.id) moveActJoy(t.clientX, t.clientY);
          }
        }, { passive: false });
        actEl.addEventListener('touchend', (e) => {
          for (const t of e.changedTouches) if (t.identifier === this.actJoy.id) endActJoy();
        });
        actEl.addEventListener('touchcancel', endActJoy);
        actEl.addEventListener('mousedown', (e) => {
          e.preventDefault(); e.stopPropagation(); sound.init();
          const rect = actEl.getBoundingClientRect();
          this.actJoy.active = true;
          this.actJoy.id = 'mouse';
          this.actJoy.sx = rect.left + rect.width / 2;
          this.actJoy.sy = rect.top + rect.height / 2;
          this.actJoy.fireCd = 0.24;
          this.breakHeld = true;
          this.primaryAction();
          moveActJoy(e.clientX, e.clientY);
        });
        window.addEventListener('mousemove', (e) => {
          if (this.actJoy.active && this.actJoy.id === 'mouse') moveActJoy(e.clientX, e.clientY);
        });
        window.addEventListener('mouseup', () => {
          if (this.actJoy.active && this.actJoy.id === 'mouse') endActJoy();
        });
      }
      bindBtn('btnPlaceUse', () => this.secondaryAction());
      bindBtn('btnJump', () => { this.keys['Space'] = true; }, () => { this.keys['Space'] = false; });
      bindBtn('btnMoonwalk', () => this.triggerMoonwalk());
      bindBtn('btnHeeHee', () => this.triggerHeeHee());
      bindBtn('btnDance', () => this.triggerDance());
    }

    selectSlot(i) {
      this.selectedSlot = Math.max(0, Math.min(7, i));
      this.updateHotbarUI();
    }

    toggleDismount() {
      if (this.player.riding) {
        this.player.riding = null;
        this.toast('Bajaste de tu montura');
      } else if (this.player.vehicle) {
        this.player.vehicle = null;
        this.toast('Bajaste del vehículo');
      }
    }

    startConcert() {
      if (this.concertTimer > 0) return this.toast('🎤 ¡Ya hay un concierto en marcha!');
      this.concertTimer = 45;
      this.concertSpawnCd = 1.5;
      this.player.danceTimer = 45;
      sound.setDancing(true);
      sound.sfxHeeHee();
      this.toast('🎤 ¡EVENTO CONCIERTO MJ! Sobrevive 45s de oleadas para ganar M$ 300 + 500 XP + 3 Diamantes');
    }

    goToObby() {
      if (this.world.dimension !== 'overworld') this.enterPortal();
      this.player.x = 0.5; this.player.y = 28.2; this.player.z = 7.5;
      this.player.yaw = Math.PI; this.player.pitch = -0.05;
      this.obbyCheckpoint = { x: 0.5, y: 28.2, z: 7.5 };
      this.obbyWon = false;
      this.toast('🏁 ¡Parkour Obby estilo Roblox! Salta hasta la Meta Dorada para ganar M$ 400 + 400 XP');
    }

    triggerMorph() {
      if (this.paused) return;
      if (this.player.morphTimer > 0) return this.exitAnimatronicMode();
      this.activateAnimatronicMode(this.player.morphKind === 'freddy' ? 'foxy' : 'freddy');
    }

    activateAnimatronicMode(kind) {
      this.closeModals();
      this.player.morphKind = kind || 'freddy';
      this.player.morphTimer = 45;
      this.thirdPerson = true;
      const nv = document.getElementById('nightVisionOverlay');
      const mb = document.getElementById('morphBar');
      if (nv) nv.classList.remove('hidden');
      if (mb) mb.classList.remove('hidden');
      sound.sfxAnimatronicLaugh();
      const pCol = kind === 'golden' ? [1, 0.85, 0.15] : [1, 0.22, 0.22];
      this.spawnParticles(this.player.x, this.player.y + 1.2, this.player.z, pCol, 28);
      for (const e of this.enemies) {
        if (Math.hypot(e.x - this.player.x, e.z - this.player.z) < 12) {
          e.stunTimer = Math.max(e.stunTimer, 3.0);
          this.damageEnemy(e, kind === 'golden' ? 60 : 35);
        }
      }
      const names = { freddy: '🐻 FREDDY FAZBEAR', foxy: '🦊 FOXY EL PIRATA', golden: '⭐ GOLDEN FREDDY' };
      this.unlockAchievement('ach_morph');
      this.toast(`¡MODO ${names[this.player.morphKind] || 'ANIMATRÓNICO'} (45s)! Visión Nocturna + ¡Jumpscare!`);
    }

    animatronicJumpscare() {
      if (this.player.morphTimer <= 0) return;
      sound.sfxAnimatronicLaugh();
      sound.sfxThunder();
      const fl = document.getElementById('jumpscareFlash');
      if (fl) {
        fl.textContent = this.player.morphKind === 'foxy' ? '🦊 ¡¡RAWWR!!' : '🐻 ¡¡JUMPSCARE!!';
        fl.classList.remove('hidden');
        setTimeout(() => fl.classList.add('hidden'), 550);
      }
      this.spawnParticles(this.player.x, this.player.y + 1.3, this.player.z, [1, 0.15, 0.15], 32);
      let hits = 0;
      for (const e of this.enemies) {
        if (Math.hypot(e.x - this.player.x, e.z - this.player.z) < 15) {
          e.stunTimer = Math.max(e.stunTimer, 4.5);
          this.damageEnemy(e, this.player.morphKind === 'golden' ? 80 : 55);
          hits++;
        }
      }
      this.toast(hits ? `😱 ¡JUMPSCARE! Congelaste y dañaste a ${hits} animatrónico(s)` : '😱 ¡JUMPSCARE lanzado! Ningún enemigo cerca');
    }

    exitAnimatronicMode() {
      this.player.morphTimer = 0;
      const nv = document.getElementById('nightVisionOverlay');
      const mb = document.getElementById('morphBar');
      if (nv) nv.classList.add('hidden');
      if (mb) mb.classList.add('hidden');
      this.toast('👤 Volviste a tu forma normal');
    }

    // ---- v10.0: AUTO NEÓN 3D CONDUCIBLE ----
    toggleNeonCar() {
      const bar = document.getElementById('carBar');
      if (this.player.vehicle === 'mooncar') {
        this.player.vehicle = null;
        this.turboTimer = 0;
        if (bar) bar.classList.add('hidden');
        return this.toast('🚗 Te bajaste del Auto Neón 3D');
      }
      if (!this.creativeMode && !this.ownedShopIds.has('unlock_mooncar')) {
        if (this.moonBux < 250) return this.toast('🔒 Auto Neón 3D cuesta M$ 250 para desbloquearlo (o usa Modo Creativo)');
        this.moonBux -= 250;
        this.ownedShopIds.add('unlock_mooncar');
        this.updateHUD();
        this.saveGame(true);
        this.toast('🎉 ¡Desbloqueaste el Auto Neón 3D para siempre! (-M$ 250)');
      }
      this.player.riding = null;
      this.player.vehicle = 'mooncar';
      this.thirdPerson = true;
      if (bar) bar.classList.remove('hidden');
      sound.sfxCoin();
      this.spawnParticles(this.player.x, this.player.y + 0.5, this.player.z, [0.1, 0.9, 1.0], 22);
      this.unlockAchievement('ach_car');
      this.toast('🚗 ¡AUTO NEÓN 3D ACTIVADO! Usa WASD/Joystick + 🔥 TURBO y 🎺 ¡Hee-Hee!');
    }

    carTurbo() {
      if (this.player.vehicle !== 'mooncar') return;
      this.turboTimer = 3.5;
      sound.sfxMoonwalk();
      this.spawnParticles(this.player.x, this.player.y + 0.4, this.player.z, [0.15, 0.95, 1.0], 24);
      this.toast('🔥 ¡TURBO NEÓN ACTIVADO (3.5s)!');
    }

    carHorn() {
      if (this.player.vehicle !== 'mooncar') return;
      sound.sfxHeeHee();
      this.spawnParticles(this.player.x, this.player.y + 1.0, this.player.z, [1.0, 0.85, 0.2], 24);
      for (const e of this.enemies) {
        if (Math.hypot(e.x - this.player.x, e.z - this.player.z) < 12) {
          e.stunTimer = Math.max(e.stunTimer, 2.5);
          this.damageEnemy(e, 25);
        }
      }
      this.toast('🎺 ¡BEEP-BEEP! ¡HEE-HEE! (Onda sónica del Auto Neón)');
    }

    // ---- v10.0: JETPACK / ALAS ÉLITROS Y FUEGOS ARTIFICIALES ----
    toggleJetpack() {
      if (!this.jetpackOn && !this.creativeMode && !this.ownedShopIds.has('unlock_jetpack')) {
        if (this.moonBux < 300) return this.toast('🔒 Jetpack / Alas Élitros cuesta M$ 300 para desbloquearlo (o usa Modo Creativo)');
        this.moonBux -= 300;
        this.ownedShopIds.add('unlock_jetpack');
        this.updateHUD();
        this.saveGame(true);
        this.toast('🎉 ¡Desbloqueaste el Jetpack / Alas Élitros para siempre! (-M$ 300)');
      }
      this.jetpackOn = !this.jetpackOn;
      if (this.jetpackOn) {
        this.thirdPerson = true;
        this.player.vy = 8.5;
        this.player.onGround = false;
        sound.sfxMoonwalk();
        this.spawnParticles(this.player.x, this.player.y + 0.5, this.player.z, [1.0, 0.55, 0.1], 24);
        this.unlockAchievement('ach_jet');
        this.toast('🚀 ¡JETPACK / ALAS ACTIVADO! Mantén Saltar (Espacio) para volar y planea suave');
      } else {
        this.toast('🚀 Jetpack desactivado');
      }
    }

    launchFirework() {
      const sy = Math.sin(this.player.yaw), cy = Math.cos(this.player.yaw);
      const colors = [[1, 0.2, 0.6], [0.15, 0.95, 1], [1, 0.88, 0.2], [0.4, 1, 0.35], [0.85, 0.35, 1]];
      for (let i = -1; i <= 1; i++) {
        const fx = this.player.x - sy * 4.5 + cy * (i * 2.2);
        const fz = this.player.z - cy * 4.5 - sy * (i * 2.2);
        this.fireworks.push({
          x: fx, y: this.player.y + 0.5, z: fz,
          vy: 15 + Math.random() * 4,
          life: 0.95 + Math.random() * 0.35,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      sound.sfxMoonwalk();
      this.addXP(15);
      this.toast('🎆 ¡3 Cohetes de Fuegos Artificiales lanzados al cielo! (+15 XP)');
    }

    // ---- v10.0: CONSTRUCTOR INSTANTÁNEO 1-CLIC ----
    buildInstantHouse(style) {
      const costs = { cabin: 120, pizzeria: 220, mansion: 380 };
      const cost = costs[style] || 120;
      if (!this.creativeMode) {
        if (this.moonBux < cost) return this.toast(`🔒 Necesitas M$ ${cost} para construir esta estructura (o usa Modo Creativo)`);
        this.moonBux -= cost;
        this.updateHUD();
      }
      this.closeModals();
      const sy = Math.sin(this.player.yaw), cy = Math.cos(this.player.yaw);
      const cx = Math.floor(this.player.x - sy * 7);
      const cz = Math.floor(this.player.z - cy * 7);
      const by = Math.floor(this.player.y) - 1;

      const rad = style === 'mansion' ? 4 : 3;
      const h = style === 'mansion' ? 5 : 4;
      const wall = style === 'mansion' ? B.WOOL : (style === 'pizzeria' ? B.FAZ_WALL : B.PLANKS);
      const corner = style === 'mansion' ? B.GOLD_ORE : (style === 'pizzeria' ? B.STONE_BRICK : B.LOG);
      const floor = style === 'mansion' ? B.DISCO : (style === 'pizzeria' ? B.FAZ_FLOOR : B.PLANKS);
      const roof = style === 'mansion' ? B.GLOW : (style === 'pizzeria' ? B.FAZ_ROOF : B.BRICK);

      for (let dx = -rad; dx <= rad; dx++) {
        for (let dz = -rad; dz <= rad; dz++) {
          this.world.setBlock(cx + dx, by, cz + dz, floor);
          for (let dy = 1; dy <= h; dy++) {
            const onEdgeX = Math.abs(dx) === rad;
            const onEdgeZ = Math.abs(dz) === rad;
            const isCorner = onEdgeX && onEdgeZ;
            if (dy === h) {
              this.world.setBlock(cx + dx, by + dy, cz + dz, isCorner ? B.GLOW : roof);
            } else if (onEdgeX || onEdgeZ) {
              const isDoor = (dz === rad && dx === 0 && (dy === 1 || dy === 2));
              const isWin = (dy === 2 && (Math.abs(dx) === 1 || Math.abs(dz) === 1) && !isCorner);
              if (isDoor) this.world.setBlock(cx + dx, by + dy, cz + dz, dy === 1 && style === 'pizzeria' ? B.FAZ_DOOR : B.AIR);
              else if (isWin) this.world.setBlock(cx + dx, by + dy, cz + dz, B.GLASS);
              else this.world.setBlock(cx + dx, by + dy, cz + dz, isCorner ? corner : wall);
            } else {
              this.world.setBlock(cx + dx, by + dy, cz + dz, B.AIR);
            }
          }
        }
      }
      // Muebles interiores reales!
      this.world.setBlock(cx - rad + 1, by + 1, cz - rad + 1, B.BED);
      this.world.setBlock(cx + rad - 1, by + 1, cz - rad + 1, B.CRAFT);
      this.world.setBlock(cx, by + 1, cz - rad + 1, B.CHEST);
      this.world.setBlock(cx - rad + 1, by + 2, cz, B.TORCH);
      this.world.setBlock(cx + rad - 1, by + 2, cz, B.TORCH);
      if (style === 'pizzeria') this.world.setBlock(cx, by + h + 1, cz, B.JUKEBOX);

      sound.sfxBuy();
      this.addXP(30);
      this.spawnParticles(cx + 0.5, by + 2.5, cz + 0.5, [1.0, 0.85, 0.2], 32);
      const labels = { cabin: '🏡 Cabaña Moderna', mansion: '🏰 Mansión Neón con Pista MJ', pizzeria: '🍕 Mini-Pizzería Fazbear' };
      this.unlockAchievement('ach_house');
      this.toast(`✨ ¡${labels[style] || 'Casa'} construida al instante frente a ti!`);
    }

    // ---- v10.0: MINIJUEGO DE BAILE / RITMO MJ ----
    openRhythmGame() {
      this.toggleModal('rhythmModal');
      this.rhythmGame.active = false;
      this.rhythmGame.notes = [];
      this.renderRhythmCanvas();
    }

    closeRhythmGame() {
      this.rhythmGame.active = false;
      this.closeModals();
    }

    startRhythmRound() {
      this.rhythmGame = {
        active: true, score: 0, combo: 0, maxCombo: 0, timeLeft: 25,
        spawnCd: 0.25, notes: [], feedback: '¡A BAILAR! 🕺', fbTimer: 1.0
      };
      const btn = document.getElementById('btnStartRhythm');
      if (btn) btn.disabled = true;
      sound.sfxMoonwalk();
    }

    hitRhythmLane(lane) {
      const rg = this.rhythmGame;
      if (!rg || !rg.active) return;
      const targetY = 252;
      let best = null, bestDist = 999;
      for (const n of rg.notes) {
        if (n.lane === lane && !n.hit) {
          const d = Math.abs(n.y - targetY);
          if (d < bestDist) { bestDist = d; best = n; }
        }
      }
      if (best && bestDist < 42) {
        best.hit = true;
        rg.combo++;
        rg.maxCombo = Math.max(rg.maxCombo, rg.combo);
        const mult = 1 + Math.min(4, Math.floor(rg.combo / 5));
        const pts = (bestDist < 18 ? 100 : 60) * mult;
        rg.score += pts;
        rg.feedback = bestDist < 18 ? `✨ ¡PERFECTO! +${pts}` : `👍 ¡BIEN! +${pts}`;
        rg.fbTimer = 0.55;
        sound.sfxCoin();
      } else {
        rg.combo = 0;
        rg.feedback = '💨 Fallaste';
        rg.fbTimer = 0.45;
      }
    }

    updateRhythmGame(dt) {
      const rg = this.rhythmGame;
      rg.timeLeft -= dt;
      rg.spawnCd -= dt;
      if (rg.fbTimer > 0) rg.fbTimer -= dt;
      if (rg.spawnCd <= 0 && rg.timeLeft > 1.2) {
        rg.spawnCd = 0.42 + Math.random() * 0.22;
        rg.notes.push({ lane: Math.floor(Math.random() * 4), y: -16, hit: false });
      }
      for (const n of rg.notes) {
        n.y += 220 * dt;
        if (n.y > 292 && !n.hit) { n.hit = true; rg.combo = 0; }
      }
      rg.notes = rg.notes.filter(n => !n.hit && n.y < 310);

      const sEl = document.getElementById('rhyScore');
      const cEl = document.getElementById('rhyCombo');
      const tEl = document.getElementById('rhyTime');
      if (sEl) sEl.textContent = `Puntos: ${rg.score}`;
      if (cEl) cEl.textContent = `Combo: x${rg.combo}`;
      if (tEl) tEl.textContent = `⏱️ ${Math.max(0, Math.ceil(rg.timeLeft))}s`;

      this.renderRhythmCanvas();

      if (rg.timeLeft <= 0) {
        rg.active = false;
        const btn = document.getElementById('btnStartRhythm');
        if (btn) btn.disabled = false;
        const reward = Math.max(20, Math.floor(rg.score / 25));
        this.addMoonBux(reward);
        this.addXP(Math.floor(reward / 2));
        this.progressMission('mj_power', 1);
        this.unlockAchievement('ach_rhythm');
        sound.sfxBuy();
        this.toast(`🎹 ¡Ronda terminada! ${rg.score} pts (Combo máx x${rg.maxCombo}) → +M$ ${reward}`);
      }
    }

    // ---- v12.0: EMOTES 3D, LOGROS DORADOS Y MINIMAPA RADAR ----
    setEmote(id) {
      this.closeModals();
      this.player.emote = id || null;
      if (id) {
        this.thirdPerson = true;
        sound.sfxCoin();
        this.unlockAchievement('ach_emote');
        const names = { smooth: '🕴️ Smooth Criminal 45°', thriller: '🧟 Baile Thriller', sit: '🪑 Sentado', wave: '👋 Saludo / Victoria' };
        this.toast(`🕺 Emote activado: ${names[id] || id} (muévete para volver a caminar)`);
      } else {
        this.toast('🚶 De pie (Normal)');
      }
    }

    getAchievementList() {
      return [
        { id: 'ach_car', icon: '🚗', title: 'Piloto Neón', desc: 'Conduce el Auto Neón 3D por primera vez.', bux: 60 },
        { id: 'ach_jet', icon: '🚀', title: 'Piloto de Jetpack', desc: 'Activa el Jetpack y Alas Élitros 3D.', bux: 60 },
        { id: 'ach_house', icon: '🏠', title: 'Arquitecto Express', desc: 'Construye una casa al instante con 1 clic.', bux: 80 },
        { id: 'ach_emote', icon: '🕺', title: 'Estrella del Pop', desc: 'Realiza un Emote 3D (Smooth Criminal, Thriller, etc.).', bux: 50 },
        { id: 'ach_selfie', icon: '📸', title: 'Influencer 3D', desc: 'Activa el Modo Selfie 3D.', bux: 50 },
        { id: 'ach_rhythm', icon: '🎹', title: 'Rey del Ritmo', desc: 'Completa una ronda del minijuego Modo Ritmo.', bux: 100 },
        { id: 'ach_ally', icon: '🕶️', title: 'Dúo Dinámico', desc: 'Invoca a Michael Jackson Guardaespaldas.', bux: 70 },
        { id: 'ach_morph', icon: '🐻', title: 'Pesadilla Fazbear', desc: 'Transfórmate en un Animatrónico FNAF.', bux: 80 }
      ];
    }

    unlockAchievement(id) {
      if (this.achievements.has(id)) return;
      const def = this.getAchievementList().find(a => a.id === id);
      if (!def) return;
      this.achievements.add(id);
      if (this.profile) {
        this.profile.achievements = Array.from(this.achievements);
      }
      this.addMoonBux(def.bux);
      sound.sfxBuy();
      const b = document.getElementById('achBanner');
      if (b) {
        b.textContent = `🏆 ¡LOGRO DESBLOQUEADO! ${def.icon} ${def.title} (+M$ ${def.bux})`;
        b.classList.remove('hidden');
        clearTimeout(this.achTimer);
        this.achTimer = setTimeout(() => b.classList.add('hidden'), 4000);
      }
    }

    renderAchievementsUI() {
      const list = this.getAchievementList();
      const sub = document.getElementById('achProgressSub');
      if (sub) sub.textContent = `Desbloqueados: ${this.achievements.size} / ${list.length} trofeos dorados`;
      const grid = document.getElementById('achGrid');
      if (!grid) return;
      grid.innerHTML = '';
      for (const a of list) {
        const done = this.achievements.has(a.id);
        const card = document.createElement('div');
        card.className = 'mission-card' + (done ? ' claimed' : '');
        card.innerHTML = `
          <div class="mission-title">${a.icon} ${a.title}</div>
          <div class="mission-desc">${a.desc}</div>
          <div class="mission-reward">Premio: M$ ${a.bux}</div>
          <button class="mission-btn ${done ? 'done' : 'pending'}" disabled>${done ? '🏆 ¡Desbloqueado!' : '🔒 Bloqueado'}</button>
        `;
        grid.appendChild(card);
      }
    }

    toggleMinimap() {
      this.minimapVisible = !this.minimapVisible;
      const w = document.getElementById('minimapWrap');
      if (w) w.classList.toggle('hidden', !this.minimapVisible);
    }

    renderMinimap() {
      if (!this.minimapVisible || this.selfieMode) return;
      const c = document.getElementById('minimapCanvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const W = c.width, H = c.height, cx = W / 2, cy = H / 2, scale = 1.65;
      ctx.clearRect(0, 0, W, H);
      // Fondo radar circular
      ctx.fillStyle = 'rgba(9, 13, 22, 0.92)';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();

      const px = this.player.x, pz = this.player.z;
      const pt = (wx, wz) => [cx + (wx - px) * scale, cy + (wz - pz) * scale];

      // Plaza Billie Jean (morado neón)
      const [bx, bz] = pt(0, 0);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.55)';
      ctx.fillRect(bx - 7, bz - 7, 14, 14);
      // Pizzería Fazbear (naranja)
      const [fx, fz] = pt(0, -20);
      ctx.fillStyle = 'rgba(249, 115, 22, 0.65)';
      ctx.fillRect(fx - 10, fz - 9, 20, 18);

      // Animales (puntos verdes)
      ctx.fillStyle = '#4ade80';
      for (const a of this.animals) {
        const [ax, az] = pt(a.x, a.z);
        if (Math.hypot(ax - cx, az - cy) < 52) ctx.fillRect(ax - 1.5, az - 1.5, 3, 3);
      }
      // MJ Guardaespaldas (punto cian)
      if (this.mjAlly) {
        const [mx, mz] = pt(this.mjAlly.x, this.mjAlly.z);
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath(); ctx.arc(mx, mz, 3.5, 0, Math.PI * 2); ctx.fill();
      }
      // Animatrónicos FNAF (puntos rojos / jefes amarillos)
      for (const e of this.enemies) {
        const [ex, ez] = pt(e.x, e.z);
        if (Math.hypot(ex - cx, ez - cy) < 53) {
          ctx.fillStyle = e.isBoss ? '#facc15' : '#ef4444';
          ctx.beginPath(); ctx.arc(ex, ez, e.isBoss ? 4.2 : 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Flecha del jugador en el centro apuntando a su dirección
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-this.player.yaw);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(4.5, 5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-4.5, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    renderRhythmCanvas() {
      const c = document.getElementById('rhythmCanvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const W = c.width, H = c.height, lw = W / 4;
      const colors = ['#ec4899', '#06b6d4', '#22c55e', '#f59e0b'];
      const arrows = ['⬅️', '⬇️', '⬆️', '➡️'];
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        if (i % 2 === 0) ctx.fillRect(i * lw, 0, lw, H);
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = 3;
        ctx.strokeRect(i * lw + 12, 232, lw - 24, 40);
      }
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const n of this.rhythmGame.notes) {
        const cx = n.lane * lw + lw / 2;
        ctx.fillStyle = colors[n.lane];
        ctx.beginPath();
        ctx.roundRect(cx - 28, n.y - 18, 56, 36, 10);
        ctx.fill();
        ctx.fillText(arrows[n.lane], cx, n.y + 2);
      }
      if (this.rhythmGame.fbTimer > 0 && this.rhythmGame.feedback) {
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(this.rhythmGame.feedback, W / 2, 110);
      }
    }

    spawnMechaDragon() {
      if (this.enemies.some(e => e.kind === 'mecha_dragon')) return this.toast('🐉 ¡Mecha-Freddy Dragón ya está en el cielo!');
      const d = FNAF_DEFS.mecha_dragon;
      this.enemies.push({
        kind: 'mecha_dragon', x: this.player.x, y: this.player.y + 10, z: this.player.z - 12,
        vy: 0, yaw: 0, hp: d.hp, maxHp: d.hp, speed: d.speed, dmg: d.dmg, bounty: d.bounty,
        isBoss: true, flyer: true, stunTimer: 0, hurtTimer: 0, atkCd: 1.5, seed: Math.random() * 10, dead: false
      });
      sound.sfxThunder();
      this.toast('🐉 ¡MECHA-FREDDY DRAGÓN HA APARECIDO EN EL CIELO! ¡Esquiva sus bolas de fuego!');
    }

    getDisplayName() {
      if (!this.profile) return 'Jugador';
      const c = this.profile.clan ? `[${this.profile.clan}] ` : '';
      return c + this.profile.username;
    }

    setClan(raw) {
      const tag = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (this.profile) {
        this.profile.clan = tag;
        this.saveGame(true);
      }
      this.closeModals();
      this.toast(tag ? `🏷️ Clan [${tag}] activado (${this.getDisplayName()})` : '🏷️ Etiqueta de clan quitada');
    }

    toggleMJAlly() {
      if (this.mjAlly) {
        this.mjAlly = null;
        return this.toast('🕺 Michael Jackson Guardaespaldas se retiró del escenario');
      }
      if (!this.creativeMode && !this.ownedShopIds.has('unlock_mj_ally')) {
        if (this.moonBux < 220) return this.toast('🔒 MJ Guardaespaldas cuesta M$ 220 para contratarlo (o usa Modo Creativo)');
        this.moonBux -= 220;
        this.ownedShopIds.add('unlock_mj_ally');
        this.updateHUD();
        this.saveGame(true);
      }
      this.mjAlly = {
        x: this.player.x + 2.0, y: this.player.y, z: this.player.z,
        yaw: this.player.yaw, atkCd: 0, moving: false,
        equippedSkin: 'skin_smooth', equippedHat: 'acc_white_fedora', equippedGlove: 'acc_glitter_glove'
      };
      sound.sfxHeeHee();
      this.spawnParticles(this.mjAlly.x, this.mjAlly.y + 1.2, this.mjAlly.z, [0.95, 0.45, 0.95], 20);
      this.unlockAchievement('ach_ally');
      this.toast('🕺 ¡MICHAEL JACKSON GUARDAESPALDAS INVOCADO! Baila contigo y ataca animatrónicos');
    }

    toggleSelfieMode() {
      this.selfieMode = !this.selfieMode;
      const hud = document.getElementById('hudLayer');
      const bar = document.getElementById('selfieBar');
      if (this.selfieMode) {
        if (document.pointerLockElement) document.exitPointerLock();
        this.thirdPerson = true;
        this.unlockAchievement('ach_selfie');
        if (hud) hud.classList.add('hidden');
        if (bar) bar.classList.remove('hidden');
      } else {
        if (hud) hud.classList.remove('hidden');
        if (bar) bar.classList.add('hidden');
      }
    }

    takeSelfiePhoto() {
      this.render();
      try {
        const url = this.canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = `MoonCraft_Selfie_${Date.now()}.png`;
        a.click();
        sound.sfxCoin();
      } catch (e) {
        console.warn('No se pudo guardar selfie:', e);
      }
    }

    spinLuckyBox() {
      if (this.spinningLucky) return;
      const isFree = this.lastFreeSpinDay < this.dayCount;
      if (!isFree && this.moonBux < 100) return this.toast('❌ Necesitas M$ 100 para girar (o espera al próximo día para giro gratis)');
      if (isFree) this.lastFreeSpinDay = this.dayCount;
      else this.moonBux -= 100;

      const prizes = [
        { label: '💰 ¡JACKPOT M$ 250!', run: () => this.addMoonBux(250) },
        { label: '💎 ¡5 DIAMANTES PUROS!', run: () => this.addItem('diamond', 5) },
        { label: '🏎️ ¡MOONCAR NEÓN 3D!', run: () => this.giveHotbarItem('mooncar', 1) },
        { label: '👑 ¡ARMADURA DE ORO!', run: () => this.giveHotbarItem('armor_gold', 1) },
        { label: '🧪 ¡PACK 3 POCIONES MÁGICAS!', run: () => { this.addItem('pot_speed', 1); this.addItem('pot_jump', 1); this.addItem('pot_strength', 1); } },
        { label: '💥 ¡3 TNT MUSICALES!', run: () => this.giveHotbarItem('tnt', 3) },
        { label: '🎙️ ¡MICRÓFONO SÓNICO PLATA!', run: () => this.giveHotbarItem('silver_mic', 1) }
      ];

      this.spinningLucky = true;
      const disp = document.getElementById('luckyDisplay');
      let ticks = 0;
      const iv = setInterval(() => {
        const tmp = prizes[Math.floor(Math.random() * prizes.length)];
        if (disp) disp.textContent = tmp.label;
        sound.sfxMine();
        ticks++;
        if (ticks >= 12) {
          clearInterval(iv);
          const win = prizes[Math.floor(Math.random() * prizes.length)];
          if (disp) disp.textContent = '🎉 ' + win.label;
          win.run();
          sound.sfxBuy();
          this.spinningLucky = false;
          this.saveGame(true);
          this.updateHUD();
          const sub = document.getElementById('luckySub');
          if (sub) sub.textContent = `Saldo: M$ ${this.moonBux} · Próximo giro gratis: Día ${this.dayCount + 1}`;
        }
      }, 90);
    }

    toggleCamera() {
      this.thirdPerson = !this.thirdPerson;
      this.toast(this.thirdPerson ? '📷 Cámara en Tercera Persona' : '📷 Cámara en Primera Persona');
    }

    cycleQuality() {
      this.viewRadius = this.viewRadius === 3 ? 4 : (this.viewRadius === 4 ? 5 : 3);
      localStorage.setItem('mooncraft_view_r', String(this.viewRadius));
      const labels = { 3: 'Baja (3 chunks · +FPS)', 4: 'Media (4 chunks)', 5: 'Alta (5 chunks · +Distancia)' };
      this.toast('⚡ Calidad Gráfica: ' + labels[this.viewRadius]);
    }

    toggleCreative() {
      this.creativeMode = !this.creativeMode;
      this.flying = this.creativeMode;
      this.player.vy = 0;
      const btn = document.getElementById('btnCreative');
      if (btn) btn.classList.toggle('creative-on', this.creativeMode);
      if (this.creativeMode) {
        this.addItem('tnt', 10);
        this.addItem('fence', 16);
        this.addItem('portal', 2);
        this.addItem('diamond_pickaxe', 1);
        this.toast('🕊️ MODO CREATIVO: Bloques infinitos, invencible, vuelo activo (Espacio sube / Shift baja) + TNT Musical!');
      } else {
        this.toast('⚔️ Modo Supervivencia activado');
      }
    }

    cycleWeather() {
      const order = ['clear', 'rain', 'storm'];
      this.weather = order[(order.indexOf(this.weather) + 1) % order.length];
      this.weatherTimer = 90;
      const names = { clear: '☀️ Clima Despejado', rain: '🌧️ Lluvia 3D', storm: '⛈️ Tormenta Eléctrica' };
      this.toast(names[this.weather]);
      if (this.weather === 'storm') { this.lightningFlash = 1.0; sound.sfxThunder(); }
    }

    enterPortal() {
      if (this.portalCooldown > 0) return;
      this.portalCooldown = 3.0;
      const toNether = this.world.dimension === 'overworld';
      this.world.setDimension(toNether ? 'nether' : 'overworld');
      this.player.x = toNether ? 0.5 : -7.5;
      this.player.y = 27.2;
      this.player.z = toNether ? -1.5 : -1.5;
      this.player.vx = this.player.vy = this.player.vz = 0;
      this.enemies = [];
      this.animals = [];
      for (let cx = -2; cx <= 2; cx++) for (let cz = -2; cz <= 2; cz++) this.world.getChunk(cx, cz, true);
      sound.sfxMoonwalk();
      if (toNether) {
        // Jefe Final del Nether Fazbear: Nightmare Fredbear!
        const d = FNAF_DEFS.nightmare_fredbear;
        this.enemies.push({
          kind: 'nightmare_fredbear', x: 0.5, y: 27.2, z: -14, vy: 0, yaw: Math.PI,
          hp: d.hp, maxHp: d.hp, speed: d.speed, dmg: d.dmg, bounty: d.bounty, isBoss: true,
          stunTimer: 0, hurtTimer: 0, atkCd: 0, seed: 7, dead: false
        });
        this.toast('🔥 ¡Entraste al NETHER FAZBEAR! ¡Nightmare Fredbear te espera!');
      } else {
        this.spawnInitialAnimals();
        this.toast('🌍 Regresaste al Mundo Normal (Plaza Billie Jean)');
      }
    }

    detonateTNT(tx, ty, tz) {
      this.world.setBlock(tx, ty, tz, B.AIR);
      this.mpOutEdits.push([tx, ty, tz, B.AIR]);
      sound.sfxExplosion();
      sound.sfxHeeHee();
      this.spawnParticles(tx + 0.5, ty + 0.5, tz + 0.5, [1.0, 0.35, 0.2], 26);
      this.spawnParticles(tx + 0.5, ty + 0.8, tz + 0.5, [0.95, 0.4, 0.95], 20);
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -1; dy <= 2; dy++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (dx * dx + dy * dy + dz * dz > 5) continue;
            const bx = tx + dx, by = ty + dy, bz = tz + dz;
            const id = this.world.getBlock(bx, by, bz);
            if (id !== B.AIR && BL[id] && !BL[id].unbreakable) {
              this.world.setBlock(bx, by, bz, B.AIR);
              this.mpOutEdits.push([bx, by, bz, B.AIR]);
            }
          }
        }
      }
      for (const e of this.enemies) {
        if (Math.hypot(e.x - tx, e.z - tz) < 7.5) this.damageEnemy(e, 140);
      }
      this.toast('💥 ¡BOOM! ¡TNT Musical detonada!');
    }

    // ---- EDITOR VISUAL DE CONTROLES TÁCTILES ----
    getEditableControls() {
      return [
        ['joy', document.getElementById('joystickZone')],
        ['mj', document.querySelector('.mj-powers-bar')],
        ['act', document.getElementById('btnActionMain')],
        ['jmp', document.getElementById('btnJump')],
        ['use', document.getElementById('btnPlaceUse')]
      ].filter(([, el]) => !!el);
    }

    loadControlsLayout() {
      try {
        const raw = localStorage.getItem('mooncraft_ctrl_layout');
        if (raw) {
          const obj = JSON.parse(raw);
          if (obj && typeof obj === 'object') return obj;
        }
      } catch (e) {}
      return { scale: 100, pos: {} };
    }

    applyControlsLayout() {
      const sc = Math.max(75, Math.min(135, Number(this.ctrlLayout.scale) || 100)) / 100;
      const pos = this.ctrlLayout.pos || {};
      for (const [key, el] of this.getEditableControls()) {
        const p = pos[key] || { x: 0, y: 0 };
        el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) scale(${sc})`;
      }
      const inp = document.getElementById('inpCtrlScale');
      if (inp) inp.value = String(Math.round(sc * 100));
    }

    startControlsEditor() {
      this.closeModals();
      this.editingControls = true;
      this.paused = true;
      if (document.pointerLockElement) document.exitPointerLock();
      document.body.classList.add('editing-controls');
      const bar = document.getElementById('ctrlEditBar');
      if (bar) bar.classList.remove('hidden');
      this.applyControlsLayout();
    }

    setControlsScale(val) {
      this.ctrlLayout.scale = Math.max(75, Math.min(135, parseInt(val, 10) || 100));
      this.applyControlsLayout();
    }

    resetControlsLayout() {
      this.ctrlLayout = { scale: 100, pos: {} };
      localStorage.removeItem('mooncraft_ctrl_layout');
      this.applyControlsLayout();
      sound.sfxCoin();
      this.toast('🔄 Controles restaurados a su posición original');
    }

    saveControlsLayout() {
      this.editingControls = false;
      this.paused = false;
      document.body.classList.remove('editing-controls');
      const bar = document.getElementById('ctrlEditBar');
      if (bar) bar.classList.add('hidden');
      localStorage.setItem('mooncraft_ctrl_layout', JSON.stringify(this.ctrlLayout));
      sound.sfxBuy();
      this.toast('💾 ¡Posición y tamaño de controles guardados!');
    }

    bindControlsEditorDrag() {
      let drag = null;
      const startDrag = (key, clientX, clientY, e) => {
        if (!this.editingControls) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!this.ctrlLayout.pos) this.ctrlLayout.pos = {};
        const cur = this.ctrlLayout.pos[key] || { x: 0, y: 0 };
        drag = { key, sx: clientX, sy: clientY, bx: cur.x, by: cur.y };
      };
      for (const [key, el] of this.getEditableControls()) {
        el.addEventListener('touchstart', (e) => {
          if (!this.editingControls) return;
          const t = e.changedTouches[0];
          startDrag(key, t.clientX, t.clientY, e);
        }, { capture: true, passive: false });
        el.addEventListener('mousedown', (e) => startDrag(key, e.clientX, e.clientY, e), { capture: true });
      }
      const onMove = (cx, cy, e) => {
        if (!drag || !this.editingControls) return;
        e.preventDefault();
        this.ctrlLayout.pos[drag.key] = { x: drag.bx + (cx - drag.sx), y: drag.by + (cy - drag.sy) };
        this.applyControlsLayout();
      };
      window.addEventListener('touchmove', (e) => {
        if (drag && this.editingControls) onMove(e.touches[0].clientX, e.touches[0].clientY, e);
      }, { capture: true, passive: false });
      window.addEventListener('mousemove', (e) => {
        if (drag && this.editingControls) onMove(e.clientX, e.clientY, e);
      }, { capture: true });
      const endDrag = () => { drag = null; };
      window.addEventListener('touchend', endDrag, { capture: true });
      window.addEventListener('mouseup', endDrag, { capture: true });
    }

    setQmTab(tab) {
      document.querySelectorAll('.qm-tab').forEach(b => b.classList.toggle('active', b.dataset.qmtab === tab));
      document.querySelectorAll('[data-qmpane]').forEach(p => p.classList.toggle('hidden', p.dataset.qmpane !== tab));
    }

    setPlayMode(mode) {
      this.multiplayerEnabled = (mode === 'multi');
      localStorage.setItem('mooncraft_mp_mode', this.multiplayerEnabled ? 'multi' : 'solo');
      if (!this.multiplayerEnabled) {
        this.remotePlayers = [];
        this.mpOutEdits = [];
        const ob = document.getElementById('onlineBadge');
        if (ob) ob.classList.add('hidden');
      }
      this.updatePlayModeUI();
      if (this.running) {
        this.toast(this.multiplayerEnabled ? '🌐 Modo MULTIJUGADOR ONLINE activado' : '👤 Modo SOLITARIO activado (mundo privado)');
      }
    }

    updatePlayModeUI() {
      const bSolo = document.getElementById('btnModeSolo');
      const bMulti = document.getElementById('btnModeMulti');
      if (bSolo) bSolo.classList.toggle('active', !this.multiplayerEnabled);
      if (bMulti) bMulti.classList.toggle('active', this.multiplayerEnabled);
      const qm = document.getElementById('btnToggleMp');
      if (qm) {
        qm.innerHTML = this.multiplayerEnabled
          ? '<span>🌐</span><b>Multijugador</b><small>Activo (clic: Solitario)</small>'
          : '<span>👤</span><b>Solitario</b><small>Privado (clic: Online)</small>';
      }
    }

    async sendChat() {
      const inp = document.getElementById('inpChatMsg');
      if (!inp) return;
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      if (!this.multiplayerEnabled) return this.toast('👤 Estás en modo Solitario. Cambia a 🌐 Multijugador para chatear online');
      if (!profileDB.getServerUrl()) return this.toast('⚠️ Configura un servidor en ⚙️ para usar el chat online');
      try {
        const res = await profileDB.api('/api/mp/chat', {
          username: this.getDisplayName(),
          text
        }, 3000);
        if (res.chat) { this.mpChat = res.chat; this.renderChatUI(); }
      } catch (e) { this.toast('📴 Servidor no disponible'); }
    }

    renderChatUI() {
      const box = document.getElementById('mpChatLog');
      if (!box) return;
      if (!this.mpChat.length) { box.textContent = 'Sin mensajes todavía. ¡Di hola!'; return; }
      box.innerHTML = this.mpChat.map(m => `<div><b style="color:#a3e635">${m.u}:</b> ${String(m.t).replace(/</g, '&lt;')}</div>`).join('');
      box.scrollTop = box.scrollHeight;
    }

    pollMultiplayer() {
      if (!this.multiplayerEnabled || !profileDB.getServerUrl() || !this.profile) return;
      const editsToSend = this.mpOutEdits.splice(0, 20);
      profileDB.api('/api/mp/state', {
        id: this.profile.id,
        username: this.getDisplayName(),
        x: this.player.x, y: this.player.y, z: this.player.z,
        yaw: this.player.yaw,
        skin: this.player.equippedSkin,
        hat: this.player.equippedHat,
        glove: this.player.equippedGlove,
        held: this.getSelectedItemId(),
        vehicle: this.player.vehicle || null,
        emote: this.player.emote || null,
        dancing: this.player.danceTimer > 0,
        moving: !!this.player.moving,
        dim: this.world.dimension,
        since: this.mpSeq,
        edits: editsToSend
      }, 2500).then((res) => {
        if (res.players) this.remotePlayers = res.players;
        if (res.seq) this.mpSeq = res.seq;
        if (res.online) {
          this.mpOnline = res.online;
          const ob = document.getElementById('onlineBadge');
          if (ob) { ob.textContent = `👥 ${res.online}`; ob.classList.remove('hidden'); }
        }
        if (Array.isArray(res.edits)) {
          for (const [bx, by, bz, bid] of res.edits) {
            if (this.world.getBlock(bx, by, bz) !== bid) this.world.setBlock(bx, by, bz, bid, false);
          }
        }
        if (Array.isArray(res.chat) && res.chat.length !== this.mpChat.length) {
          this.mpChat = res.chat;
          this.renderChatUI();
        }
      }).catch(() => {});
    }

    // Vector de mirada desde los ojos de la cámara
    getLookDir() {
      const cp = Math.cos(this.player.pitch);
      return [
        -Math.sin(this.player.yaw) * cp,
        Math.sin(this.player.pitch),
        -Math.cos(this.player.yaw) * cp
      ];
    }

    getEyePos() {
      return [this.player.x, this.player.y + (this.player.riding ? 2.15 : 1.62), this.player.z];
    }

    // ---- PODERES DE MICHAEL JACKSON EN 3D ----
    triggerMoonwalk() {
      if (this.paused || this.player.moonwalkCd > 0) return;
      if (this.player.rhythm < 18) return this.toast('¡Baila (E) para recargar Ritmo!');
      this.player.rhythm -= 18;
      const st = this.getStats();
      this.player.moonwalkCd = 2.0 * st.cooldownMult;
      this.player.moonwalkActive = 0.4;
      this.player.invulnTimer = 0.55;
      sound.sfxMoonwalk();
      this.addMissionProgress('mj_power', 1);
      this.toast('✨ ¡MOONWALK DASH!');
      this.spawnParticles(this.player.x, this.player.y + 0.5, this.player.z, [0.95, 0.45, 0.9], 14);
    }

    triggerHeeHee() {
      if (this.paused || this.player.heeheeCd > 0) return;
      if (this.player.rhythm < 30) return this.toast('¡Necesitas más energía de Ritmo!');
      this.player.rhythm -= 30;
      const st = this.getStats();
      this.player.heeheeCd = 4.2 * st.cooldownMult;
      sound.sfxHeeHee();
      this.addMissionProgress('mj_power', 1);
      const dmg = Math.round((46 + this.dayCount * 5) * st.dmgMult);
      this.spawnParticles(this.player.x, this.player.y + 1.1, this.player.z, [1.0, 0.92, 0.25], 26);

      let hits = 0;
      for (const e of this.enemies) {
        const dx = e.x - this.player.x, dz = e.z - this.player.z;
        const d = Math.hypot(dx, dz);
        if (d < 9.0) {
          e.stunTimer = Math.max(e.stunTimer, 2.0);
          e.x += (dx / (d || 1)) * 2.5;
          e.z += (dz / (d || 1)) * 2.5;
          this.damageEnemy(e, dmg);
          hits++;
        }
      }
      this.toast(hits ? `🎶 ¡HEE-HEE!! Impactó a ${hits} animatrónico(s)` : '🎶 ¡HEE-HEE!!');
    }

    triggerDance() {
      if (this.paused) return;
      const onDisco = this.world.getBlock(this.player.x, this.player.y - 0.35, this.player.z) === B.DISCO;
      if (this.player.danceTimer > 0 && onDisco) {
        // Permite detener el baile en la pista si vuelves a pulsar E / 🕺
        this.player.danceTimer = 0;
        sound.setDancing(false);
        return this.toast('🎵 Terminaste el show en la pista');
      }
      this.player.danceTimer = onDisco ? 12.0 : 2.2;
      this.danceRewardTimer = 0;
      this.player.rhythm = Math.min(this.player.maxRhythm, this.player.rhythm + 45);
      sound.setDancing(true);
      sound.sfxDance();
      this.spawnParticles(this.player.x, this.player.y + 1.0, this.player.z, [0.95, 0.45, 0.95], 18);

      if (this.ownedShopIds.has('emote_thriller')) {
        for (const e of this.enemies) {
          if (Math.hypot(e.x - this.player.x, e.z - this.player.z) < 8.5) e.stunTimer = Math.max(e.stunTimer, 2.8);
        }
        this.toast(onDisco ? '🕺 ¡SHOW THRILLER EN LA PISTA! (+MoonBux mientras bailas)' : '🧟 ¡Coreografía Thriller! Animatrónicos hipnotizados');
      } else if (this.ownedShopIds.has('emote_lean')) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 18);
        this.toast(onDisco ? '🕺 ¡SHOW BILLIE JEAN EN LA PISTA! (+MoonBux mientras bailas)' : '🎩 ¡Inclinación 45°! +18 HP y +45 Ritmo');
      } else {
        this.toast(onDisco ? '🕺 ¡BAILANDO EN LA PISTA BILLIE JEAN! (+M$ 5 cada 3s)' : '🕺 ¡Paso de Baile! +45 Ritmo');
      }
    }

    // ---- ACCIÓN PRIMARIA (ATACAR / DISPARAR / ROMPER BLOQUES) ----
    primaryAction() {
      if (this.paused || this.player.attackCd > 0) return;
      const selId = this.getSelectedItemId();
      const it = selId ? IT[selId] : null;
      const st = this.getStats();

      // Arma a distancia (Micrófono, Guitarra Bonnie, Sombrero Búmeran)
      if (it && it.type === 'ranged') {
        this.player.attackCd = it.cooldown * st.cooldownMult;
        sound.sfxAttack();
        const [ex, ey, ez] = this.getEyePos();
        const [dx, dy, dz] = this.getLookDir();
        const cnt = it.spread || 1;
        for (let i = 0; i < cnt; i++) {
          const off = cnt > 1 ? (i - 1) * 0.14 : 0;
          const cy = Math.cos(off), sy = Math.sin(off);
          const ndx = dx * cy - dz * sy, ndz = dx * sy + dz * cy;
          const crit = Math.random() < st.critChance ? 1.6 : 1;
          this.projectiles.push({
            x: ex + ndx * 0.6, y: ey - 0.1 + dy * 0.6, z: ez + ndz * 0.6,
            vx: ndx * it.speed, vy: dy * it.speed, vz: ndz * it.speed,
            dmg: Math.round(it.dmg * st.dmgMult * crit),
            color: it.color,
            pierce: it.pierce || 1,
            boomerang: !!it.boomerang,
            life: it.boomerang ? 1.6 : 1.1,
            hitSet: new Set()
          });
        }
        return;
      }

      // Linterna Fazbear Ultra (ciega y aturde animatrónicos enfrente)
      if (it && it.type === 'flashlight') {
        this.player.attackCd = it.cooldown;
        sound.sfxAttack();
        const [ex, ey, ez] = this.getEyePos();
        const [dx, dy, dz] = this.getLookDir();
        this.spawnParticles(ex + dx * 3, ey + dy * 3, ez + dz * 3, [1, 0.96, 0.5], 12);
        for (const e of this.enemies) {
          const vx = e.x - ex, vy = (e.y + 1.2) - ey, vz = e.z - ez;
          const d = Math.hypot(vx, vy, vz);
          if (d < 11 && (vx * dx + vy * dy + vz * dz) / (d || 1) > 0.72) {
            e.stunTimer = Math.max(e.stunTimer, it.stun);
            this.damageEnemy(e, Math.round(it.dmg * st.dmgMult));
          }
        }
        return;
      }

      // Atacar entidad apuntada (Animatrónico o Animal)
      if (this.targetEntity) {
        this.player.attackCd = 0.28;
        const baseDmg = (it && it.dmg) ? it.dmg : 6;
        const dmg = Math.round(baseDmg * st.dmgMult);
        if (this.targetEntity.isEnemy) {
          this.damageEnemy(this.targetEntity.ref, dmg);
        } else {
          this.damageAnimal(this.targetEntity.ref, dmg);
        }
      }
    }

    // ---- ACCIÓN SECUNDARIA (DOMAR / MONTAR / ORDEÑAR / ESQUILAR / ABRIR / COMER / COLOCAR BLOQUE) ----
    secondaryAction() {
      if (this.paused) return;
      const selId = this.getSelectedItemId();
      const it = selId ? IT[selId] : null;

      // 1. Interactuar con animal apuntado (Domar, Montar, Ordeñar, Esquilar, Miel)
      if (this.targetEntity && !this.targetEntity.isEnemy) {
        if (this.interactAnimal(this.targetEntity.ref, selId)) return;
      }

      // 2. Interactuar con bloque apuntado (Puerta Fazbear, Mesa Crafteo, Tienda BloxMart, Cofre)
      if (this.targetHit) {
        const { x, y, z, id } = this.targetHit;
        if (id === B.FAZ_DOOR) {
          this.world.setBlock(x, y, z, B.FAZ_DOOR_OPEN);
          sound.sfxPlace();
          return this.toast('🚪 Puerta Fazbear abierta');
        }
        if (id === B.FAZ_DOOR_OPEN) {
          this.world.setBlock(x, y, z, B.FAZ_DOOR);
          sound.sfxPlace();
          return this.toast('🚪 Puerta Fazbear cerrada');
        }
        if (id === B.SHOP) {
          this.openShopModal();
          return;
        }
        if (id === B.CRAFT) {
          this.toggleModal('craftModal');
          return;
        }
        if (id === B.ENCHANT) {
          this.toggleModal('enchantModal');
          return;
        }
        if (id === B.TNT) {
          this.detonateTNT(x, y, z);
          return;
        }
        if (id === B.PORTAL) {
          this.enterPortal();
          return;
        }
        if (id === B.BED) {
          this.bedSpawn = { x: x + 0.5, y: y + 1.1, z: z + 0.5 };
          if (this.isNight || this.cycleTimer > this.dayDuration * 0.85) {
            this.isNight = false;
            sound.isNight = false;
            this.cycleTimer = 0;
            this.dayCount++;
            this.stat('nightsSurvived');
            this.addMissionProgress('night', 1);
            if (this.profile && this.dayCount > (this.profile.stats.bestDay || 1)) this.profile.stats.bestDay = this.dayCount;
            this.enemies = [];
            this.player.hp = this.player.maxHp;
            this.player.hunger = this.player.maxHunger;
            this.player.rhythm = this.player.maxRhythm;
            sound.sfxBuy();
            this.saveGame(true);
            return this.toast(`🛏️ ¡Dormiste hasta el amanecer! Día ${this.dayCount} · Vida restaurada al 100%`);
          } else {
            sound.sfxPlace();
            this.saveGame(true);
            return this.toast('🛏️ Punto de reaparición guardado en esta cama. Solo puedes dormir de noche.');
          }
        }
        if (id === B.CHEST) {
          this.world.setBlock(x, y, z, B.AIR);
          sound.sfxBuy();
          this.addMoonBux(55 + Math.floor(Math.random() * 35));
          this.addItem('iron', 3);
          this.addItem('gold', 2);
          this.addItem('diamond', 1);
          this.addItem('pizza_slice', 2);
          this.addItem('bone', 2);
          return this.toast('🎁 ¡Cofre Fazbear abierto! +Hierro, Oro, Diamante, Pizza y Huesos');
        }
      }

      // 3. Comer comida (restaura Hambre y Vida!)
      if (it && it.type === 'food') {
        if (this.player.hp >= this.player.maxHp && this.player.hunger >= this.player.maxHunger) return this.toast('Vida y hambre al máximo');
        const heal = it.heal || Math.round(it.food * 3.5);
        const foodGain = Math.round((it.food || 4) * 8);
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
        this.player.hunger = Math.min(this.player.maxHunger, this.player.hunger + foodGain);
        this.removeItem(selId, 1);
        sound.sfxBuy();
        return this.toast(`Comiste ${it.name} (+${foodGain} 🍗, +${heal} ❤️)`);
      }

      // 3b. Subirse a un vehículo (MoonCar Neón o Bote de Madera)
      if (it && it.type === 'vehicle') {
        this.player.riding = null;
        this.player.vehicle = (this.player.vehicle === it.vehicle) ? null : it.vehicle;
        sound.sfxBuy();
        return this.toast(this.player.vehicle ? `🏎️ ¡Subiste a ${it.name}! (Pulsa F para bajar)` : 'Bajaste del vehículo');
      }

      // 3c. Beber Poción Mágica
      if (it && it.type === 'potion') {
        this.buffs[it.buff] = it.dur;
        if (!this.creativeMode) this.removeItem(selId, 1);
        sound.sfxBuy();
        this.spawnParticles(this.player.x, this.player.y + 1.2, this.player.z, [0.3, 0.9, 1.0], 16);
        return this.toast(`🧪 ¡Bebiste ${it.name}!`);
      }

      // 3d. Equipar Armadura estilo Minecraft
      if (it && it.type === 'armor') {
        this.player.armor = it.tier;
        if (!this.creativeMode) this.removeItem(selId, 1);
        sound.sfxBuy();
        return this.toast(`🛡️ ¡Equipaste ${it.name}!`);
      }

      // 4. Pescar con Caña de Pescar mirando al agua
      if (selId === 'fishing_rod') {
        const [ex, ey, ez] = this.getEyePos();
        const [dx, dy, dz] = this.getLookDir();
        for (let t = 1; t <= 6; t += 0.5) {
          if (this.world.isWater(ex + dx * t, ey + dy * t, ez + dz * t)) {
            sound.sfxCoin();
            this.addItem('raw_fish', 1);
            return this.toast('🎣 ¡Pescaste un Pescado Crudo! (Úsalo para domar Gatos y Ajolotes)');
          }
        }
      }

      // 5. Colocar bloque estilo Minecraft
      if (it && it.type === 'block' && this.targetHit) {
        const px = this.targetHit.x + this.targetHit.nx;
        const py = this.targetHit.y + this.targetHit.ny;
        const pz = this.targetHit.z + this.targetHit.nz;
        // Evitar encerrarse a sí mismo
        const inPlayer = Math.abs(px + 0.5 - this.player.x) < 0.8 && Math.abs(pz + 0.5 - this.player.z) < 0.8 &&
                         py >= Math.floor(this.player.y) && py <= Math.floor(this.player.y + 1.7);
        if (BL[it.block].solid && inPlayer) return;
        if (this.world.getBlock(px, py, pz) === B.AIR || this.world.getBlock(px, py, pz) === B.WATER) {
          this.world.setBlock(px, py, pz, it.block);
          this.mpOutEdits.push([px, py, pz, it.block]);
          if (!this.creativeMode) this.removeItem(selId, 1);
          sound.sfxPlace();
          this.addMissionProgress('place', 1);
        }
      }
    }

    interactAnimal(m, selId) {
      const d = ANIMAL_DEFS[m.kind];
      if (!d) return false;

      // Aldeano Comerciante: abrir menú de intercambios!
      if (d.trader) {
        this.toggleModal('tradeModal');
        return true;
      }

      // Ordeñar Vaca / Cabra con Cubeta
      if (d.milkable && selId === 'bucket') {
        this.addItem('milk', 1);
        sound.sfxCoin();
        this.addMissionProgress('farm', 1);
        this.toast(`🥛 ¡Ordeñaste a la ${d.name}! +1 Leche`);
        return true;
      }
      // Esquilar Oveja con Tijeras
      if (d.shearable && !m.sheared && selId === 'shears') {
        m.sheared = true;
        this.addItem('wool', 2);
        sound.sfxBreak();
        this.addMissionProgress('farm', 1);
        this.toast('✂️ ¡Esquilaste la Oveja! +2 Lana Blanca');
        return true;
      }
      // Miel de Abeja
      if (d.givesHoney && m.honeyCd <= 0) {
        m.honeyCd = 20;
        this.addItem('honey', 1);
        sound.sfxCoin();
        this.toast('🍯 ¡Recogiste Miel de la Abeja!');
        return true;
      }
      // Domar mascota con su comida favorita
      if (d.tameFood && !m.tamed && d.tameFood.includes(selId)) {
        this.removeItem(selId, 1);
        m.tamed = true;
        sound.sfxBuy();
        this.addMissionProgress('tame', 1);
        this.spawnParticles(m.x, m.y + 1.0, m.z, [1, 0.25, 0.45], 16);
        this.toast(`❤️ ¡Domaste a ${d.name}! Ahora es tu mascota y te seguirá.`);
        return true;
      }
      // Montar Caballo domado
      if (d.rideable && m.tamed) {
        if (this.player.riding === m) {
          this.player.riding = null;
          this.toast('Bajaste del Caballo');
        } else {
          this.player.riding = m;
          this.toast('🐴 ¡Montando Caballo! (Pulsa F para bajar)');
        }
        return true;
      }
      // Cría de animales bebés 3D (dar comida a 2 adultos de la misma especie!)
      const breedFoods = ['seeds', 'apple', 'raw_beef', 'raw_chicken', 'raw_fish', 'bone'];
      if (!m.isBaby && breedFoods.includes(selId) && (!d.tameFood || m.tamed)) {
        if (!this.creativeMode) this.removeItem(selId, 1);
        m.loveTimer = 25;
        sound.sfxCoin();
        this.spawnParticles(m.x, m.y + 0.9, m.z, [1.0, 0.25, 0.55], 12);
        const mate = this.animals.find(o => o !== m && !o.isBaby && o.kind === m.kind && o.loveTimer > 0 && Math.hypot(o.x - m.x, o.z - m.z) < 10);
        if (mate) {
          m.loveTimer = 0; mate.loveTimer = 0;
          const baby = this.spawnAnimal(m.kind, (m.x + mate.x) / 2, m.y, (m.z + mate.z) / 2);
          if (baby) { baby.isBaby = true; baby.tamed = m.tamed || mate.tamed; }
          sound.sfxBuy();
          this.toast(`🍼 ¡Nació un bebé ${d.name}!`);
        } else {
          this.toast(`❤️ ${d.name} está enamorado! Alimenta a otro ${d.name} cerca para tener una cría`);
        }
        return true;
      }
      // Consejo amistoso si interactúas con un animal domable sin su comida
      if (d.tameFood && !m.tamed) {
        const names = d.tameFood.map(id => IT[id].name).join(' o ');
        this.toast(`💡 Dale ${names} para domar a ${d.name}`);
        return true;
      }
      return false;
    }

    damageAnimal(m, dmg) {
      if (m.dead) return;
      m.hp -= dmg;
      m.hurtTimer = 0.25;
      sound.sfxHitEnemy();
      this.spawnParticles(m.x, m.y + 0.6, m.z, [1, 0.3, 0.3], 6);
      if (m.hp <= 0) {
        m.dead = true;
        if (this.player.riding === m) this.player.riding = null;
        const d = ANIMAL_DEFS[m.kind];
        if (d && d.drops) {
          for (const [id, qty] of d.drops) this.addItem(id, qty);
          this.toast(`${d.name}: +${d.drops.map(([id, q]) => `${q} ${IT[id].name}`).join(', ')}`);
        }
      }
    }

    damageEnemy(e, dmg) {
      if (e.dead) return;
      e.hp -= dmg;
      e.hurtTimer = 0.22;
      if (this.dmgTexts) {
        this.dmgTexts.push({
          x: e.x + (Math.random() - 0.5) * 0.4, y: e.y + 2.0, z: e.z,
          text: dmg >= 45 ? `🔥 -${Math.round(dmg)}!` : `-${Math.round(dmg)}`,
          crit: dmg >= 45, life: 0.95
        });
      }
      sound.sfxHitEnemy();
      if (this.enchants.has('fire')) this.spawnParticles(e.x, e.y + 1.2, e.z, [1, 0.35, 0.08], 10);
      else this.spawnParticles(e.x, e.y + 1.2, e.z, [1, 0.85, 0.2], 8);
      if (this.enchants.has('knockback')) {
        const dx = e.x - this.player.x, dz = e.z - this.player.z, dist = Math.hypot(dx, dz) || 1;
        e.x += (dx / dist) * 1.8; e.z += (dz / dist) * 1.8;
      }
      if (e.hp <= 0) {
        e.dead = true;
        this.stat('animatronicsDefeated');
        this.addMissionProgress('kill_fnaf', 1);
        this.addXP(e.isBoss ? 160 : 40);
        if (e.isBoss) {
          this.stat('bossesDefeated');
          this.addMissionProgress('kill_boss', 1);
          this.addItem('diamond', e.kind === 'mecha_dragon' ? 5 : 2);
          if (e.kind === 'mecha_dragon') {
            this.addXP(800);
            this.addItem('armor_diamond', 1);
            this.toast('🐉🏆 ¡DERROTASTE A MECHA-FREDDY DRAGÓN! +M$ 600 + 800 XP + Armadura de Diamante');
          }
        }
        const nmMult = this.nightmareMode ? 3 : 1;
        this.addMoonBux(e.bounty * nmMult);
        this.addItem('bone', 1); // Los animatrónicos sueltan huesos de endoesqueleto para domar lobos!
        if (Math.random() < 0.35) this.addItem('pizza_slice', 1);
      }
    }

    spawnAnimal(kind, x, y, z) {
      const d = ANIMAL_DEFS[kind];
      if (!d) return null;
      const m = {
        kind, x, y, z, vy: 0,
        yaw: Math.random() * Math.PI * 2,
        hp: d.hp, maxHp: d.hp,
        tamed: false, sheared: false,
        moving: false, flying: !!d.flyer,
        wanderTimer: Math.random() * 3,
        hurtTimer: 0, atkCd: 0, eggTimer: 25 + Math.random() * 25,
        honeyCd: 0, seed: Math.random() * 10, dead: false
      };
      this.animals.push(m);
      return m;
    }

    spawnAnimatronic(forceBoss = false) {
      const kinds = ['freddy', 'bonnie', 'chica', 'foxy'];
      let kind = kinds[Math.floor(Math.random() * kinds.length)];
      if (forceBoss || (this.dayCount >= 2 && Math.random() < 0.22)) {
        if (this.dayCount >= 4 && Math.random() < 0.45) kind = 'puppet';
        else if (this.dayCount >= 3 && Math.random() < 0.5) kind = 'springtrap';
        else kind = 'golden_freddy';
      }
      const d = FNAF_DEFS[kind];

      // Aparecer en la pizzería o alrededor del jugador a 15-24 bloques
      let sx, sz;
      if (Math.random() < 0.4 && Math.hypot(this.player.x, this.player.z + 20) < 40) {
        sx = (Math.random() - 0.5) * 10;
        sz = -22 + (Math.random() - 0.5) * 6;
      } else {
        const a = Math.random() * Math.PI * 2;
        const dist = 15 + Math.random() * 9;
        sx = this.player.x + Math.cos(a) * dist;
        sz = this.player.z + Math.sin(a) * dist;
      }
      const sy = this.world.getTopY(sx, sz);
      if (sy <= SEA_LEVEL) return;

      const scale = 1 + (this.dayCount - 1) * 0.25;
      this.enemies.push({
        kind, x: sx, y: sy, z: sz, vy: 0,
        yaw: 0,
        hp: Math.round(d.hp * scale), maxHp: Math.round(d.hp * scale),
        speed: d.speed, dmg: Math.round(d.dmg + this.dayCount * 2),
        bounty: d.bounty, isBoss: !!d.isBoss,
        stunTimer: 0, hurtTimer: 0, atkCd: 0,
        seed: Math.random() * 10, dead: false
      });
    }

    spawnParticles(x, y, z, color, count = 8) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x, y, z,
          vx: (Math.random() - 0.5) * 5,
          vy: 1 + Math.random() * 4,
          vz: (Math.random() - 0.5) * 5,
          color, size: 0.1 + Math.random() * 0.1,
          life: 0.35 + Math.random() * 0.3
        });
      }
    }

    // ---- BUCLE PRINCIPAL ----
    loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      if (!this.paused) this.update(dt);
      if (this.rhythmGame && this.rhythmGame.active) this.updateRhythmGame(dt);
      this.render();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
      this.time += dt;
      this.stat('timePlayed', dt);
      this.autoSaveTimer += dt;
      if (this.autoSaveTimer > 45) { this.autoSaveTimer = 0; this.saveGame(true); }

      const st = this.getStats();
      this.player.rhythm = Math.min(this.player.maxRhythm, this.player.rhythm + dt * 5.5);
      if (st.regen > 0) this.player.hp = Math.min(this.player.maxHp, this.player.hp + st.regen * dt);
      if (this.player.attackCd > 0) this.player.attackCd -= dt;
      if (this.player.moonwalkCd > 0) this.player.moonwalkCd -= dt;
      if (this.player.moonwalkActive > 0) this.player.moonwalkActive -= dt;
      if (this.player.heeheeCd > 0) this.player.heeheeCd -= dt;
      if (this.player.danceTimer > 0) {
        this.player.danceTimer -= dt;
        const onDisco = this.world.getBlock(this.player.x, this.player.y - 0.35, this.player.z) === B.DISCO;
        if (onDisco) {
          this.player.rhythm = Math.min(this.player.maxRhythm, this.player.rhythm + dt * 20);
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + dt * 3);
          if (Math.random() < 0.35) {
            const cols = [[0.95, 0.35, 0.9], [0.25, 0.9, 1.0], [1.0, 0.88, 0.25]];
            this.spawnParticles(this.player.x + (Math.random() - 0.5) * 1.2, this.player.y + 0.15, this.player.z + (Math.random() - 0.5) * 1.2, cols[Math.floor(Math.random() * 3)], 1);
          }
          this.danceRewardTimer = (this.danceRewardTimer || 0) + dt;
          if (this.danceRewardTimer >= 3.0) {
            this.danceRewardTimer = 0;
            this.addMoonBux(5);
          }
        }
        if (this.player.danceTimer <= 0) sound.setDancing(false);
      }
      if (this.player.invulnTimer > 0) this.player.invulnTimer -= dt;
      if (this.player.morphTimer > 0) this.player.morphTimer = Math.max(0, this.player.morphTimer - dt);
      for (const k of Object.keys(this.buffs)) {
        if (this.buffs[k] > 0) this.buffs[k] = Math.max(0, this.buffs[k] - dt);
      }

      // Checkpoints y Meta del Parkour Obby estilo Roblox
      if (this.world.dimension === 'overworld' && this.player.z > 6 && this.player.z < 40) {
        const under = this.world.getBlock(this.player.x, this.player.y - 0.35, this.player.z);
        if (under === B.GLOW && this.player.y >= 30 && (!this.obbyCheckpoint || Math.abs(this.obbyCheckpoint.z - this.player.z) > 4)) {
          this.obbyCheckpoint = { x: Math.floor(this.player.x) + 0.5, y: Math.floor(this.player.y) + 0.2, z: Math.floor(this.player.z) + 0.5 };
          sound.sfxCoin();
          this.toast('🏁 ¡Checkpoint Obby guardado!');
        } else if (under === B.GOLD_ORE && this.player.z >= 34 && this.player.y >= 40 && !this.obbyWon) {
          this.obbyWon = true;
          this.obbyCheckpoint = null;
          this.addMoonBux(400);
          this.addXP(400);
          this.addItem('diamond', 3);
          sound.sfxBuy();
          this.toast('🏆 ¡COMPLETASTE EL PARKOUR OBBY! +M$ 400 + 400 XP + 3 Diamantes');
        } else if (this.obbyCheckpoint && this.player.y < 27.5 && this.player.z > 10) {
          this.player.x = this.obbyCheckpoint.x; this.player.y = this.obbyCheckpoint.y; this.player.z = this.obbyCheckpoint.z;
          this.player.vy = 0;
          this.toast('↩️ Regresaste a tu Checkpoint del Obby');
        }
      }
      if (this.portalCooldown > 0) this.portalCooldown -= dt;
      if (this.lightningFlash > 0) this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.5);

      // Entrar automáticamente si caminas dentro de un Portal Nether Fazbear
      if (this.world.getBlock(this.player.x, this.player.y + 0.8, this.player.z) === B.PORTAL) {
        this.enterPortal();
      }
      // Daño de lava si caes en lava en Supervivencia
      if (!this.creativeMode && this.world.getBlock(this.player.x, this.player.y + 0.3, this.player.z) === B.LAVA && this.player.invulnTimer <= 0) {
        this.player.invulnTimer = 0.7;
        this.player.hp -= 12;
        sound.sfxHurt();
        if (this.player.hp <= 0) { this.handlePlayerDefeat(); return; }
      }

      // Clima dinámico automático (Lluvia 3D y Tormentas Eléctricas en Overworld)
      if (this.world.dimension === 'overworld') {
        this.weatherTimer -= dt;
        if (this.weatherTimer <= 0) {
          this.weatherTimer = 70 + Math.random() * 60;
          const r = Math.random();
          this.weather = r < 0.60 ? 'clear' : (r < 0.85 ? 'rain' : 'storm');
        }
        if (this.weather === 'storm' && Math.random() < dt * 0.14) {
          this.lightningFlash = 1.0;
          sound.sfxThunder();
        }
      }

      // Evento Concierto en la Pista Billie Jean
      if (this.concertTimer > 0) {
        this.concertTimer -= dt;
        this.concertSpawnCd -= dt;
        if (Math.random() < 0.5) {
          const cols = [[0.95, 0.25, 0.9], [0.2, 0.9, 1], [1, 0.9, 0.2]];
          this.spawnParticles(this.player.x + (Math.random() - 0.5) * 6, this.player.y + 2.5, this.player.z + (Math.random() - 0.5) * 6, cols[Math.floor(Math.random() * 3)], 1);
        }
        if (this.concertSpawnCd <= 0 && this.enemies.length < 10) {
          this.concertSpawnCd = 3.2;
          this.spawnAnimatronic();
        }
        if (this.concertTimer <= 0) {
          this.concertTimer = 0;
          this.enemies = [];
          this.addMoonBux(300);
          this.addXP(500);
          this.addItem('diamond', 3);
          sound.sfxBuy();
          this.toast('🏆 ¡CONCIERTO COMPLETADO! +M$ 300 + 500 XP + 3 Diamantes');
        }
      }

      // Sincronización Multijugador Online (~6 veces por segundo)
      this.mpTimer += dt;
      if (this.mpTimer >= 0.18) {
        this.mpTimer = 0;
        this.pollMultiplayer();
      }

      // Hambre estilo Minecraft (regenera vida si > 75%, baja suavemente al moverse)
      this.player.hunger = Math.max(0, this.player.hunger - dt * (this.player.moving ? 0.55 : 0.12));
      if (this.player.hunger > 75 && this.player.hp < this.player.maxHp) {
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + dt * 1.4);
      } else if (this.player.hunger <= 0 && this.player.hp > 10) {
        this.player.hp = Math.max(10, this.player.hp - dt * 1.5);
      }

      // Cargar chunks infinitos alrededor del jugador según calidad gráfica
      this.world.updateChunksAround(this.player.x, this.player.z, this.viewRadius, 2);

      // Movimiento y física 3D estilo Minecraft
      if (this.actJoy && this.actJoy.active) {
        const s = (this.opts && this.opts.camSens ? this.opts.camSens / 100 : 1);
        if (Math.abs(this.actJoy.dx) > 0.08) this.player.yaw -= this.actJoy.dx * 2.5 * s * dt;
        if (Math.abs(this.actJoy.dy) > 0.08) this.player.pitch = Math.max(-1.42, Math.min(1.42, this.player.pitch - this.actJoy.dy * 1.75 * s * dt));
        this.actJoy.fireCd -= dt;
        if (this.actJoy.fireCd <= 0) {
          this.actJoy.fireCd = 0.26;
          this.primaryAction();
        }
      }
      if (this.dmgTexts && this.dmgTexts.length) {
        for (const d of this.dmgTexts) { d.y += 1.4 * dt; d.life -= dt; }
        this.dmgTexts = this.dmgTexts.filter(d => d.life > 0);
      }
      // Pesca en tiempo real
      if (this.fishing) {
        const f = this.fishing;
        if (!f.biting) {
          f.timer -= dt;
          if (f.timer <= 0) {
            f.biting = true;
            f.biteWindow = 3.2;
            sound.sfxCoin();
            this.spawnParticles(f.x, f.y, f.z, [0.5, 0.95, 1.0], 16);
            const btn = document.getElementById('btnReelFish');
            if (btn) { btn.textContent = '🎣 ¡PICA! ¡JALAR AHORA!'; btn.style.background = 'linear-gradient(135deg,#22c55e,#15803d)'; }
          }
        } else {
          f.biteWindow -= dt;
          if (Math.random() < 0.4) this.spawnParticles(f.x, f.y, f.z, [0.7, 0.95, 1.0], 1);
          if (f.biteWindow <= 0) {
            f.biting = false;
            f.timer = 2.0 + Math.random() * 2.0;
            const btn = document.getElementById('btnReelFish');
            if (btn) { btn.textContent = '🎣 Se escapó... esperando...'; btn.style.background = 'linear-gradient(135deg,#0ea5e9,#2563eb)'; }
          }
        }
      }
      // Crecimiento de cultivos en tiempo real (2x más rápido con lluvia!)
      if (this.crops && this.crops.length) {
        const growRate = (this.weather === 'rain' || this.weather === 'storm') ? 2.0 : 1.0;
        for (const c of this.crops) {
          if (c.stage < 3) {
            c.timer += dt * growRate;
            if (c.timer >= 14) {
              c.timer = 0;
              c.stage++;
              if (c.stage === 3) this.spawnParticles(c.x + 0.5, c.y + 0.6, c.z + 0.5, [1.0, 0.9, 0.25], 10);
            }
          }
        }
      }
      // En Modo Pesadilla mantener la noche eterna
      if (this.nightmareMode && !this.isNight) this.isNight = true;
      this.updatePlayerPhysics(dt, st);

      // Raycast a bloques y entidades
      this.updateAimTarget();

      // Minado continuo si mantienes pulsado romper
      this.updateMining(dt, st);

      // Ciclo Día / Noche FNAF
      this.updateDayNight(dt);

      // Actualizar los 17 animales, mascotas, animatrónicos, torretas Jukebox y proyectiles
      this.updateAnimals(dt);
      this.updateEnemies(dt);
      this.updateTurretsAndShopPet(dt);
      this.updateProjectilesAndParticles(dt);

      this.updateHUD();
    }

    updatePlayerPhysics(dt, st) {
      let fwd = 0, str = 0;
      if (this.joy.active) {
        fwd = -this.joy.dy;
        str = this.joy.dx;
      } else {
        if (this.keys['KeyW'] || this.keys['ArrowUp']) fwd += 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) fwd -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) str += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) str -= 1;
      }
      const len = Math.hypot(fwd, str);
      if (len > 1) { fwd /= len; str /= len; }
      this.player.moving = len > 0.08;
      if (this.player.moving && this.player.emote) this.player.emote = null;

      const onDisco = this.world.getBlock(this.player.x, this.player.y - 0.35, this.player.z) === B.DISCO;
      let baseSpd = this.player.riding ? 8.2 : 5.2;
      if (this.player.vehicle === 'mooncar') {
        baseSpd = this.turboTimer > 0 ? 22.0 : 14.0;
        if (len > 0.1 && Math.random() < (this.turboTimer > 0 ? 0.9 : 0.45)) {
          const sy0 = Math.sin(this.player.yaw), cy0 = Math.cos(this.player.yaw);
          this.spawnParticles(this.player.x + sy0 * 1.1, this.player.y + 0.28, this.player.z + cy0 * 1.1, this.turboTimer > 0 ? [0.1, 0.95, 1.0] : [0.95, 0.25, 0.85], 1);
        }
      }
      else if (this.player.vehicle === 'boat') baseSpd = this.player.inWater ? 11.5 : 4.2;
      if (this.jetpackOn && !this.player.onGround) baseSpd = Math.max(baseSpd, 10.5);
      let spd = baseSpd * st.speedMult * (onDisco ? 1.25 : 1.0);
      if (this.player.moonwalkActive > 0) {
        spd *= 2.1;
        if (len < 0.1) fwd = 1;
        if (Math.random() < 0.6) this.spawnParticles(this.player.x, this.player.y + 0.1, this.player.z, [0.95, 0.45, 0.9], 1);
      }

      const sy = Math.sin(this.player.yaw), cy = Math.cos(this.player.yaw);
      const mx = (-sy * fwd + cy * str) * spd;
      const mz = (-cy * fwd - sy * str) * spd;

      this.player.inWater = this.world.isWater(this.player.x, this.player.y + 0.4, this.player.z);
      if (this.flying && this.creativeMode) {
        this.player.vy = this.keys['Space'] ? 7.5 : (this.keys['ShiftLeft'] || this.keys['ShiftRight'] ? -7.5 : 0);
      } else if (this.jetpackOn) {
        if (this.keys['Space']) {
          this.player.vy = Math.min(8.5, this.player.vy + 26 * dt);
          this.player.onGround = false;
          if (Math.random() < 0.85) this.spawnParticles(this.player.x + sy * 0.35, this.player.y + 0.4, this.player.z + cy * 0.35, [1.0, 0.55, 0.1], 1);
        } else {
          // Planeo suave estilo Alas Élitros!
          this.player.vy = Math.max(-2.4, this.player.vy - 9 * dt);
        }
      } else if (this.player.vehicle === 'boat' && this.player.inWater) {
        this.player.vy = 1.6; // El bote flota suavemente sobre el agua!
      } else if (this.player.inWater) {
        this.player.vy = this.keys['Space'] ? 3.5 : Math.max(-2.2, this.player.vy - 6 * dt);
      } else {
        if (this.keys['Space'] && this.player.onGround) {
          const jumpMult = this.buffs.jump > 0 ? 1.48 : 1.0;
          this.player.vy = (this.player.riding ? 9.6 : 8.2) * jumpMult;
          this.player.onGround = false;
        }
        this.player.vy = Math.max(-24, this.player.vy - 24 * dt);
      }

      const r = 0.3, h = 1.75;
      const collides = (x, y, z) => {
        for (const ox of [-r, r]) {
          for (const oz of [-r, r]) {
            for (const oy of [0.001, 0.9, h]) {
              if (this.world.isSolid(x + ox, y + oy, z + oz)) return true;
            }
          }
        }
        return false;
      };

      const nx = this.player.x + mx * dt;
      if (!collides(nx, this.player.y + 0.04, this.player.z)) this.player.x = nx;
      else if (this.player.onGround && !collides(nx, this.player.y + 1.05, this.player.z)) {
        // Auto-salto suave al subir 1 bloque (comodísimo en celular!)
        this.player.y += 1.02; this.player.x = nx;
      }

      const nz = this.player.z + mz * dt;
      if (!collides(this.player.x, this.player.y + 0.04, nz)) this.player.z = nz;
      else if (this.player.onGround && !collides(this.player.x, this.player.y + 1.05, nz)) {
        this.player.y += 1.02; this.player.z = nz;
      }

      const ny = this.player.y + this.player.vy * dt;
      if (!collides(this.player.x, ny, this.player.z)) {
        this.player.y = ny;
        this.player.onGround = false;
      } else {
        if (this.player.vy <= 0) {
          this.player.y = Math.floor(ny) + 1.0005;
          this.player.onGround = true;
        }
        this.player.vy = 0;
      }

      // Sincronizar caballo montado
      if (this.player.riding) {
        this.player.riding.x = this.player.x;
        this.player.riding.y = this.player.y;
        this.player.riding.z = this.player.z;
        this.player.riding.yaw = this.player.yaw;
        this.player.riding.moving = len > 0.1;
      }
    }

    updateAimTarget() {
      const [ex, ey, ez] = this.getEyePos();
      const [dx, dy, dz] = this.getLookDir();
      this.targetHit = this.world.raycast(ex, ey, ez, dx, dy, dz, 5.5);

      // Buscar entidad (animatrónico o animal) más cercana en la mira
      let best = null, bestD = 5.0;
      const checkList = (arr, isEnemy) => {
        for (const m of arr) {
          if (m === this.player.riding) continue;
          const cy = m.y + (isEnemy ? 1.1 : 0.6);
          const vx = m.x - ex, vy = cy - ey, vz = m.z - ez;
          const proj = vx * dx + vy * dy + vz * dz;
          if (proj < 0.4 || proj > bestD) continue;
          const px = vx - dx * proj, py = vy - dy * proj, pz = vz - dz * proj;
          const rad = isEnemy ? 0.95 : 0.75;
          if (px * px + py * py + pz * pz < rad * rad) {
            bestD = proj;
            best = { isEnemy, ref: m };
          }
        }
      };
      checkList(this.enemies, true);
      checkList(this.animals, false);
      this.targetEntity = best;

      // Texto de ayuda bajo la mira
      const hint = document.getElementById('targetHint');
      if (hint) {
        if (best) {
          if (best.isEnemy) {
            const d = FNAF_DEFS[best.ref.kind];
            hint.textContent = `🐻 ${d.name} (${Math.ceil(best.ref.hp)}/${best.ref.maxHp} HP)`;
          } else {
            const m = best.ref, d = ANIMAL_DEFS[m.kind];
            let extra = m.tamed ? '❤️ Domado' : (d.tameFood ? `Domar con ${IT[d.tameFood[0]].name}` : '');
            if (m.tamed && d.rideable) extra = '❤️ Domado (Usar para montar)';
            else if (d.milkable) extra = 'Usar Cubeta para Leche';
            else if (d.shearable && !m.sheared) extra = 'Usar Tijeras para Lana';
            hint.textContent = `${d.name} ${extra ? '· ' + extra : ''}`;
          }
        } else if (this.targetHit) {
          const bd = BL[this.targetHit.id];
          if (this.targetHit.id === B.BED) hint.textContent = '🛏️ Cama · Clic derecho / Usar para dormir';
          else if (this.targetHit.id === B.DISCO) hint.textContent = '🕺 Pista Billie Jean · Pulsa E / 🕺 para bailar';
          else hint.textContent = bd ? bd.name : '';
        } else {
          hint.textContent = '';
        }
      }
    }

    updateMining(dt, st) {
      if (!this.breakHeld || !this.targetHit || this.targetEntity) {
        this.mineProgress = 0; this.mineRatio = 0; this.mineKey = ''; return;
      }
      const selId = this.getSelectedItemId();
      const it = selId ? IT[selId] : null;
      if (it && (it.type === 'ranged' || it.type === 'flashlight')) { this.mineRatio = 0; return; }

      const { x, y, z, id } = this.targetHit;
      const bd = BL[id];
      if (!bd || bd.unbreakable) { this.mineRatio = 0; return; }
      const key = `${x},${y},${z}`;
      if (key !== this.mineKey) { this.mineKey = key; this.mineProgress = 0; }

      let power = (this.creativeMode ? 99 : 1.6) * st.mineMult;
      if (it && it.type === 'tool' && it.kind === bd.tool) power *= it.speed;
      const needed = Math.max(0.12, bd.hard * 0.45);
      this.mineProgress += dt * power;
      this.mineRatio = Math.min(1, this.mineProgress / needed);

      if (this.mineProgress >= needed) {
        this.mineProgress = 0;
        this.mineRatio = 0;
        this.world.setBlock(x, y, z, B.AIR);
        this.mpOutEdits.push([x, y, z, B.AIR]);
        sound.sfxBreak();
        this.stat('blocksMined');
        this.addMissionProgress('mine', 1);
        this.spawnParticles(x + 0.5, y + 0.5, z + 0.5, TEX_AVG[bd.faceTex[0]] || [0.7, 0.7, 0.7], 10);

        if (bd.drop === 'leaves_special') {
          if (Math.random() < 0.25) this.addItem('apple', 1);
          else if (Math.random() < 0.4) this.addItem('stick', 1);
        } else if (bd.drop === 'grass_special') {
          if (Math.random() < 0.45) this.addItem('seeds', 1);
        } else if (bd.drop) {
          const dropQty = (this.enchants.has('fortune') && (id === B.COAL_ORE || id === B.IRON_ORE || id === B.GOLD_ORE || id === B.DIAMOND_ORE)) ? 2 : 1;
          this.addItem(bd.drop, dropQty);
        }
        // Recompensa en MoonBux y XP al minar minerales raros!
        this.addXP(3);
        if (id === B.COAL_ORE) { this.addMoonBux(4); this.addXP(12); }
        else if (id === B.IRON_ORE) { this.addMoonBux(9); this.addXP(20); }
        else if (id === B.GOLD_ORE) { this.addMoonBux(18); this.addXP(30); }
        else if (id === B.DIAMOND_ORE) { this.addMoonBux(35); this.addXP(65); }
      }
    }

    updateDayNight(dt) {
      this.cycleTimer += dt;
      if (!this.isNight && this.cycleTimer >= this.dayDuration) {
        this.isNight = true;
        sound.isNight = true;
        this.cycleTimer = 0;
        this.spawnTimer = 1.0;
        sound.sfxAnimatronicLaugh();
        if (window.ytMusic && ytMusic.mode === 'offline') ytMusic.playOffline(1);
        else if (window.ytMusic && ytMusic.mode === 'youtube' && ytMusic.currentIndex === 0) ytMusic.playTrack(1);
        this.toast(`🌙 ¡NOCHE ${this.dayCount} (12:00 AM)! ¡Freddy, Bonnie, Chica y Foxy acechan!`);
        this.spawnAnimatronic();
        this.spawnAnimatronic();
        if (this.dayCount >= 2) this.spawnAnimatronic(true);
      } else if (this.isNight && this.cycleTimer >= this.nightDuration) {
        this.isNight = false;
        sound.isNight = false;
        this.cycleTimer = 0;
        const bonus = 50 + this.dayCount * 20;
        this.dayCount++;
        this.stat('nightsSurvived');
        this.addMissionProgress('night', 1);
        if (this.profile && this.dayCount > (this.profile.stats.bestDay || 1)) this.profile.stats.bestDay = this.dayCount;
        this.enemies = [];
        this.addMoonBux(bonus);
        this.saveGame(true);
        if (window.ytMusic && ytMusic.mode === 'offline') ytMusic.playOffline(0);
        else if (window.ytMusic && ytMusic.mode === 'youtube' && ytMusic.currentIndex === 1) ytMusic.playTrack(0);
        this.toast(`☀️ ¡6:00 AM! Sobreviviste la noche (+M$${bonus} MoonBux)`);
      }

      // Oleadas de noche o dentro de Freddy Fazbear's Pizza
      const inPizza = this.player.x >= -9 && this.player.x <= 9 && this.player.z >= -28 && this.player.z <= -11;
      if (this.isNight || inPizza) {
        this.spawnTimer -= dt;
        const maxE = this.isNight ? Math.min(12, 4 + this.dayCount * 2) : 2;
        if (this.spawnTimer <= 0 && this.enemies.length < maxE) {
          this.spawnTimer = this.isNight ? Math.max(3.5, 6.5 - this.dayCount * 0.4) : 10;
          this.spawnAnimatronic();
        }
      }
    }

    updateAnimals(dt) {
      // Spawnear nuevos animales en el mundo infinito según el bioma
      this.animalSpawnTimer -= dt;
      if (this.animalSpawnTimer <= 0 && this.animals.length < 28) {
        this.animalSpawnTimer = 3.0;
        const a = Math.random() * Math.PI * 2;
        const dist = 16 + Math.random() * 18;
        const ax = this.player.x + Math.cos(a) * dist;
        const az = this.player.z + Math.sin(a) * dist;
        const biome = this.world.biomeAt(ax, az);
        const topY = this.world.getTopY(ax, az);
        const isWater = this.world.isWater(ax, SEA_LEVEL, az);
        const pool = Object.entries(ANIMAL_DEFS).filter(([, d]) => {
          if (isWater) return d.swimmer || d.nearWater;
          return !d.swimmer && d.biomes.includes(biome);
        });
        if (pool.length) {
          const [kind, d] = pool[Math.floor(Math.random() * pool.length)];
          const ay = d.swimmer ? SEA_LEVEL - 0.5 : (d.flyer ? topY + 1.5 : topY);
          this.spawnAnimal(kind, ax, ay, az);
        }
      }

      const playerParty = this.player.danceTimer > 0 && this.world.getBlock(this.player.x, this.player.y - 0.35, this.player.z) === B.DISCO;
      for (const m of this.animals) {
        if (m === this.player.riding) continue;
        const d = ANIMAL_DEFS[m.kind];
        m.partyDancing = playerParty && Math.hypot(m.x - this.player.x, m.z - this.player.z) < 12;
        if (m.hurtTimer > 0) m.hurtTimer -= dt;
        if (m.atkCd > 0) m.atkCd -= dt;
        if (m.honeyCd > 0) m.honeyCd -= dt;

        // Gallina pone huevos!
        if (d.laysEgg) {
          m.eggTimer -= dt;
          if (m.eggTimer <= 0) {
            m.eggTimer = 35;
            if (Math.hypot(m.x - this.player.x, m.z - this.player.z) < 12) {
              this.addItem('egg', 1);
            }
          }
        }

        // Habilidades de mascotas domadas
        let targetX = null, targetZ = null, spd = d.speed;
        if (m.tamed) {
          if (d.healsOwner && m.atkCd <= 0 && this.player.hp < this.player.maxHp) {
            m.atkCd = 5.0;
            this.player.hp = Math.min(this.player.maxHp, this.player.hp + 6);
          }
          if ((d.attacksEnemies || d.spits) && this.enemies.length > 0) {
            let near = null, bd = 12;
            for (const e of this.enemies) {
              const dd = Math.hypot(e.x - m.x, e.z - m.z);
              if (dd < bd) { bd = dd; near = e; }
            }
            if (near) {
              targetX = near.x; targetZ = near.z; spd *= 1.35;
              if (bd < (d.spits ? 7 : 1.7) && m.atkCd <= 0) {
                m.atkCd = 1.0;
                this.damageEnemy(near, d.spits ? 12 : 18);
              }
            }
          }
          if (targetX === null) {
            const dp = Math.hypot(this.player.x - m.x, this.player.z - m.z);
            if (dp > 18) { // Teletransporte de mascota leal como en Minecraft!
              m.x = this.player.x + (Math.random() - 0.5) * 3;
              m.z = this.player.z + (Math.random() - 0.5) * 3;
              m.y = this.player.y;
            } else if (dp > 3.2) {
              targetX = this.player.x; targetZ = this.player.z; spd *= 1.3;
            }
          }
        }

        if (targetX !== null) {
          const dx = targetX - m.x, dz = targetZ - m.z;
          const dist = Math.hypot(dx, dz) || 1;
          m.yaw = Math.atan2(-dx, -dz);
          m.moving = true;
          this.moveMob(m, (dx / dist) * spd * dt, (dz / dist) * spd * dt, d);
        } else {
          m.wanderTimer -= dt;
          if (m.wanderTimer <= 0) {
            m.wanderTimer = 2 + Math.random() * 4;
            m.moving = Math.random() < 0.65;
            m.yaw = Math.random() * Math.PI * 2;
          }
          if (m.moving) {
            this.moveMob(m, -Math.sin(m.yaw) * spd * 0.55 * dt, -Math.cos(m.yaw) * spd * 0.55 * dt, d);
          } else if (!d.flyer && !d.swimmer) {
            this.applyMobGravity(m, dt);
          }
        }

        // Despawnear animales salvajes muy lejanos (nunca los domados!)
        if (!m.tamed && Math.hypot(m.x - this.player.x, m.z - this.player.z) > 52) m.dead = true;
      }
      this.animals = this.animals.filter(m => !m.dead);
    }

    moveMob(m, dx, dz, d) {
      const nx = m.x + dx, nz = m.z + dz;
      if (d && d.flyer) {
        m.x = nx; m.z = nz;
        const ground = this.world.getTopY(m.x, m.z);
        const wantY = Math.max(ground + 1.4, this.player.y + 1.4);
        m.y += (wantY - m.y) * 0.04;
        return;
      }
      if (!this.world.isSolid(nx, m.y + 0.3, m.z)) m.x = nx;
      else if (!this.world.isSolid(nx, m.y + 1.3, m.z)) { m.x = nx; m.y += 1.02; }
      else m.yaw += 1.8;

      if (!this.world.isSolid(m.x, m.y + 0.3, nz)) m.z = nz;
      else if (!this.world.isSolid(m.x, m.y + 1.3, nz)) { m.z = nz; m.y += 1.02; }
      else m.yaw += 1.8;

      if (d && d.hopper && Math.random() < 0.04 && this.world.isSolid(m.x, m.y - 0.1, m.z)) m.vy = 5.5;
      this.applyMobGravity(m, 0.016);
    }

    applyMobGravity(m, dt) {
      if (this.world.isWater(m.x, m.y + 0.3, m.z)) {
        m.vy = 1.2;
      } else {
        m.vy = Math.max(-18, (m.vy || 0) - 22 * dt);
      }
      const ny = m.y + m.vy * dt;
      if (!this.world.isSolid(m.x, ny, m.z)) {
        m.y = ny;
      } else {
        if (m.vy < 0) m.y = Math.floor(ny) + 1.001;
        m.vy = 0;
      }
    }

    updateEnemies(dt) {
      const hasCat = this.animals.some(a => a.tamed && a.kind === 'cat' && Math.hypot(a.x - this.player.x, a.z - this.player.z) < 10);
      for (const e of this.enemies) {
        if (e.hurtTimer > 0) e.hurtTimer -= dt;
        if (e.atkCd > 0) e.atkCd -= dt;
        if (e.stunTimer > 0) { e.stunTimer -= dt; continue; }

        const dx = this.player.x - e.x, dz = this.player.z - e.z;
        const dist = Math.hypot(dx, dz) || 1;
        e.yaw = Math.atan2(-dx, -dz);

        // Comportamiento volador del Jefe Mecha-Freddy Dragón (orbita en el cielo y lanza bolas de fuego moradas!)
        if (e.flyer) {
          const orbitAng = this.time * 0.7 + e.seed;
          const tx = this.player.x + Math.cos(orbitAng) * 11;
          const tz = this.player.z + Math.sin(orbitAng) * 11;
          const ty = this.player.y + 8.5 + Math.sin(this.time * 2) * 1.5;
          e.x += (tx - e.x) * Math.min(1, dt * 1.8);
          e.y += (ty - e.y) * Math.min(1, dt * 2.0);
          e.z += (tz - e.z) * Math.min(1, dt * 1.8);
          if (e.atkCd <= 0 && dist < 24) {
            e.atkCd = 2.4;
            const dy = (this.player.y + 1.0) - (e.y + 1.2);
            const d3 = Math.hypot(dx, dy, dz) || 1;
            this.projectiles.push({
              x: e.x, y: e.y + 1.2, z: e.z,
              vx: (dx / d3) * 16, vy: (dy / d3) * 16, vz: (dz / d3) * 16,
              dmg: e.dmg, color: [0.88, 0.20, 1.0], enemyProj: true, life: 2.5, hitSet: new Set()
            });
            sound.sfxAttack();
          }
          continue;
        }

        let spd = e.speed;
        if (e.kind === 'foxy' && hasCat) spd *= 0.45; // Tu gato ahuyenta/frena a Foxy!

        this.moveMob(e, (dx / dist) * spd * dt, (dz / dist) * spd * dt, null);

        // Trampas FNAF: Mina Musical Explosiva y Barrera Láser!
        const ex = Math.floor(e.x), ey = Math.floor(e.y + 0.3), ez = Math.floor(e.z);
        const underId = this.world.getBlock(ex, ey, ez);
        if (underId === B.MINE_TRAP) {
          this.world.setBlock(ex, ey, ez, B.AIR);
          sound.sfxExplosion();
          this.spawnParticles(e.x, e.y + 0.8, e.z, [1, 0.25, 0.85], 20);
          for (const other of this.enemies) {
            if (Math.hypot(other.x - e.x, other.z - e.z) < 5.5) {
              other.stunTimer = Math.max(other.stunTimer, 2.0);
              this.damageEnemy(other, 120);
            }
          }
        } else if (underId === B.LASER_DOOR && e.atkCd <= 0) {
          e.atkCd = 0.8;
          e.stunTimer = 1.0;
          e.x -= (dx / dist) * 1.4; e.z -= (dz / dist) * 1.4;
          this.damageEnemy(e, 24);
          this.spawnParticles(e.x, e.y + 1.0, e.z, [1, 0.2, 0.35], 8);
        }

        // Embestir animatrónicos conduciendo el MoonCar Neón!
        if (this.player.vehicle === 'mooncar' && this.player.moving && dist < 2.2 && e.atkCd <= 0) {
          e.atkCd = 0.6;
          e.x -= (dx / dist) * 2.5; e.z -= (dz / dist) * 2.5;
          this.damageEnemy(e, 45);
        }

        // Los animatrónicos golpean y rompen bloques/puertas construidos si les bloquean el paso!
        if (e.atkCd <= 0 && dist > 1.5) {
          const fx = Math.floor(e.x + (dx / dist) * 0.85);
          const fy = Math.floor(e.y + 0.6);
          const fz = Math.floor(e.z + (dz / dist) * 0.85);
          const bid = this.world.getBlock(fx, fy, fz);
          if (bid === B.PLANKS || bid === B.COBBLE || bid === B.DIRT || bid === B.FAZ_DOOR || bid === B.GLASS) {
            e.atkCd = 1.6;
            sound.sfxMine();
            this.spawnParticles(fx + 0.5, fy + 0.5, fz + 0.5, [0.9, 0.25, 0.25], 6);
            if (Math.random() < (bid === B.FAZ_DOOR ? 0.22 : 0.45)) {
              this.world.setBlock(fx, fy, fz, B.AIR);
              sound.sfxBreak();
            }
          }
        }

        if (dist < 1.5 && Math.abs(e.y - this.player.y) < 1.8 && e.atkCd <= 0 && this.player.invulnTimer <= 0 && !this.creativeMode) {
          e.atkCd = 1.1;
          this.player.invulnTimer = 0.7;
          const dmgTaken = Math.max(2, Math.round(e.dmg * (1 - this.getStats().armorDef)));
          this.player.hp -= dmgTaken;
          sound.sfxHurt();
          this.triggerJumpscareFlash(e.kind);
          if (this.player.hp <= 0) {
            this.handlePlayerDefeat();
            return;
          }
        }
      }
      this.enemies = this.enemies.filter(e => !e.dead);
    }

    updateTurretsAndShopPet(dt) {
      // Mascota de la tienda (Bubbles, Carl Cupcake, Mini-Freddy)
      if (this.activePet) {
        const tx = this.player.x + Math.cos(this.player.yaw) * 1.4;
        const tz = this.player.z - Math.sin(this.player.yaw) * 1.4;
        this.shopPetPos.x += (tx - this.shopPetPos.x) * Math.min(1, dt * 6);
        this.shopPetPos.y += (this.player.y + 0.9 - this.shopPetPos.y) * Math.min(1, dt * 6);
        this.shopPetPos.z += (tz - this.shopPetPos.z) * Math.min(1, dt * 6);
        this.shopPetPos.timer += dt;
        if (this.activePet === 'cupcake' && this.shopPetPos.timer >= 4) {
          this.shopPetPos.timer = 0;
          if (this.player.hp < this.player.maxHp) this.player.hp = Math.min(this.player.maxHp, this.player.hp + 7);
        } else if (this.activePet === 'minifreddy' && this.shopPetPos.timer >= 1.2 && this.enemies.length) {
          const e = this.enemies[0];
          if (Math.hypot(e.x - this.shopPetPos.x, e.z - this.shopPetPos.z) < 14) {
            this.shopPetPos.timer = 0;
            const dx = e.x - this.shopPetPos.x, dy = (e.y + 1.2) - this.shopPetPos.y, dz = e.z - this.shopPetPos.z;
            const d = Math.hypot(dx, dy, dz) || 1;
            this.projectiles.push({ x: this.shopPetPos.x, y: this.shopPetPos.y, z: this.shopPetPos.z, vx: dx / d * 24, vy: dy / d * 24, vz: dz / d * 24, dmg: 22, color: [1, 0.85, 0.2], pierce: 1, life: 1, hitSet: new Set() });
          }
        }
      }

      // Compañero NPC 3D: Michael Jackson Guardaespaldas
      if (this.turboTimer > 0) this.turboTimer = Math.max(0, this.turboTimer - dt);
      if (this.player.morphTimer <= 0) {
        const nv = document.getElementById('nightVisionOverlay');
        const mb = document.getElementById('morphBar');
        if (nv && !nv.classList.contains('hidden')) nv.classList.add('hidden');
        if (mb && !mb.classList.contains('hidden')) mb.classList.add('hidden');
      }
      if (this.player.vehicle !== 'mooncar') {
        const cb = document.getElementById('carBar');
        if (cb && !cb.classList.contains('hidden')) cb.classList.add('hidden');
      }
      // Cohetes de Fuegos Artificiales en vuelo y explosión multicolor
      for (const fw of this.fireworks) {
        fw.y += fw.vy * dt;
        fw.life -= dt;
        if (Math.random() < 0.7) this.spawnParticles(fw.x, fw.y, fw.z, [1, 0.9, 0.5], 1);
        if (fw.life <= 0) {
          sound.sfxCoin();
          for (let k = 0; k < 32; k++) {
            const a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * Math.PI;
            const sp = 3.5 + Math.random() * 5.5;
            this.particles.push({
              x: fw.x, y: fw.y, z: fw.z,
              vx: Math.cos(a) * Math.cos(b) * sp,
              vy: Math.sin(b) * sp + 1.5,
              vz: Math.sin(a) * Math.cos(b) * sp,
              color: fw.color, size: 0.2 + Math.random() * 0.14, life: 0.9 + Math.random() * 0.5
            });
          }
        }
      }
      if (this.fireworks.length) this.fireworks = this.fireworks.filter(f => f.life > 0);

      if (this.mjAlly) {
        const a = this.mjAlly;
        if (a.atkCd > 0) a.atkCd -= dt;
        const tx = this.player.x - Math.cos(this.player.yaw) * 2.2;
        const tz = this.player.z + Math.sin(this.player.yaw) * 2.2;
        const dx = tx - a.x, dz = tz - a.z, dist = Math.hypot(dx, dz);
        a.moving = dist > 0.6;
        if (dist > 16) { a.x = tx; a.y = this.player.y; a.z = tz; }
        else if (dist > 0.6) {
          a.yaw = Math.atan2(-dx, -dz);
          this.moveMob(a, (dx / dist) * 5.6 * dt, (dz / dist) * 5.6 * dt, null);
        } else {
          a.yaw = this.player.yaw;
        }
        a.danceTimer = this.player.danceTimer;
        if (a.atkCd <= 0 && this.enemies.length) {
          const e = this.enemies.find(en => Math.hypot(en.x - a.x, en.z - a.z) < 16);
          if (e) {
            a.atkCd = 0.85;
            const ex = e.x - a.x, ey = (e.y + 1.2) - (a.y + 1.4), ez = e.z - a.z;
            const d3 = Math.hypot(ex, ey, ez) || 1;
            a.yaw = Math.atan2(-ex, -ez);
            this.projectiles.push({
              x: a.x, y: a.y + 1.4, z: a.z,
              vx: (ex / d3) * 28, vy: (ey / d3) * 28, vz: (ez / d3) * 28,
              dmg: 32, color: [1.0, 0.88, 0.25], pierce: 2, life: 1.2, hitSet: new Set()
            });
          }
        }
      }

      // Torretas Jukebox MJ
      for (const [key, cd] of this.world.jukeboxes) {
        const nc = cd - dt;
        if (nc > 0 || !this.enemies.length) { this.world.jukeboxes.set(key, Math.max(0, nc)); continue; }
        const [jx, jy, jz] = key.split(',').map(Number);
        const e = this.enemies.find(en => Math.hypot(en.x - jx, en.z - jz) < 14);
        if (e) {
          this.world.jukeboxes.set(key, 0.9);
          const dx = e.x - (jx + 0.5), dy = (e.y + 1.2) - (jy + 0.9), dz = e.z - (jz + 0.5);
          const d = Math.hypot(dx, dy, dz) || 1;
          this.projectiles.push({ x: jx + 0.5, y: jy + 0.9, z: jz + 0.5, vx: dx / d * 24, vy: dy / d * 24, vz: dz / d * 24, dmg: 24, color: [0.95, 0.35, 0.8], pierce: 1, life: 1, hitSet: new Set() });
        }
      }
    }

    updateProjectilesAndParticles(dt) {
      for (const p of this.projectiles) {
        p.life -= dt;
        if (p.boomerang && p.life < 0.8) {
          const dx = this.player.x - p.x, dy = (this.player.y + 1.2) - p.y, dz = this.player.z - p.z;
          const d = Math.hypot(dx, dy, dz) || 1;
          p.vx = dx / d * 26; p.vy = dy / d * 26; p.vz = dz / d * 26;
          if (d < 1.2) p.life = 0;
        }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        if (!p.boomerang && this.world.isSolid(p.x, p.y, p.z)) { p.life = 0; continue; }
        if (p.enemyProj) {
          if (!this.creativeMode && this.player.invulnTimer <= 0 && Math.hypot(this.player.x - p.x, this.player.z - p.z) < 1.1 && Math.abs((this.player.y + 1.0) - p.y) < 1.2) {
            p.life = 0;
            this.player.invulnTimer = 0.7;
            const dmgTaken = Math.max(2, Math.round(p.dmg * (1 - this.getStats().armorDef)));
            this.player.hp -= dmgTaken;
            sound.sfxHurt();
            this.spawnParticles(p.x, p.y, p.z, [0.9, 0.2, 1.0], 10);
            if (this.player.hp <= 0) { this.handlePlayerDefeat(); return; }
          }
          continue;
        }
        for (const e of this.enemies) {
          if (p.hitSet.has(e)) continue;
          if (Math.hypot(e.x - p.x, e.z - p.z) < 1.1 && Math.abs((e.y + 1.1) - p.y) < 1.3) {
            p.hitSet.add(e);
            this.damageEnemy(e, p.dmg);
            p.pierce--;
            if (p.pierce <= 0 && !p.boomerang) { p.life = 0; break; }
          }
        }
      }
      this.projectiles = this.projectiles.filter(p => p.life > 0);

      for (const pt of this.particles) {
        pt.life -= dt;
        pt.vy -= 12 * dt;
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.z += pt.vz * dt;
      }
      this.particles = this.particles.filter(pt => pt.life > 0);
    }

    triggerJumpscareFlash(kind) {
      const el = document.getElementById('jumpscareFlash');
      if (!el) return;
      sound.sfxJumpscareAlert();
      el.textContent = `🐻 ¡${FNAF_DEFS[kind].name.toUpperCase()} TE ATACA!`;
      el.classList.remove('hidden');
      clearTimeout(this.jsTimer);
      this.jsTimer = setTimeout(() => el.classList.add('hidden'), 320);
    }

    handlePlayerDefeat() {
      this.stat('deaths');
      sound.sfxJumpscareAlert();
      const lost = Math.min(this.moonBux, 15);
      this.moonBux -= lost;
      if (this.bedSpawn) {
        this.player.x = this.bedSpawn.x; this.player.y = this.bedSpawn.y; this.player.z = this.bedSpawn.z;
      } else {
        this.player.x = 0.5; this.player.y = 27.2; this.player.z = 2.5;
      }
      this.player.riding = null;
      this.player.vehicle = null;
      this.concertTimer = 0;
      this.recalcStats(true);
      this.player.invulnTimer = 2.5;
      this.enemies = [];
      this.toast(`💀 ¡Jumpscare! Reapareciste en ${this.bedSpawn ? 'tu cama' : 'Plaza Billie Jean'} (-M$${lost})`);
    }

    // Colisión 3D estricta de cámara con margen de seguridad (0.28m) para que NUNCA atraviese muros, techos ni pisos
    resolveCameraPos(ox, oy, oz, tx, ty, tz) {
      const dx = tx - ox, dy = ty - oy, dz = tz - oz;
      const dist = Math.hypot(dx, dy, dz);
      if (dist < 0.01) return [ox, oy, oz, 0];
      const pad = 0.28;
      const blocked = (x, y, z) => {
        for (const px of [-pad, pad]) {
          for (const py of [-pad, pad]) {
            for (const pz of [-pad, pad]) {
              if (this.world.isSolid(x + px, y + py, z + pz)) return true;
            }
          }
        }
        return false;
      };
      const steps = Math.max(4, Math.ceil(dist / 0.08));
      let lx = ox, ly = oy, lz = oz, lastD = 0;
      for (let i = 1; i <= steps; i++) {
        const f = i / steps;
        const nx = ox + dx * f, ny = oy + dy * f, nz = oz + dz * f;
        if (blocked(nx, ny, nz)) break;
        lx = nx; ly = ny; lz = nz; lastD = dist * f;
      }
      return [lx, ly, lz, lastD];
    }

    // ---- RENDERIZADO 3D ----
    render() {
      const [ex, ey, ez] = this.getEyePos();
      let cx = ex, cy = ey, cz = ez, camDist = 0;
      let camYaw = this.player.yaw, camPitch = this.player.pitch;
      if (this.selfieMode) {
        // Cámara frontal mirando de frente a tu avatar sin atravesar bloques
        const sy = Math.sin(this.player.yaw), cyw = Math.cos(this.player.yaw);
        [cx, cy, cz, camDist] = this.resolveCameraPos(ex, ey, ez, this.player.x - sy * 3.4, this.player.y + 1.65, this.player.z - cyw * 3.4);
        camYaw = this.player.yaw + Math.PI;
        camPitch = -0.08;
      } else if (this.thirdPerson) {
        const [dx, dy, dz] = this.getLookDir();
        const maxBack = (this.player.vehicle === 'mooncar' || this.player.riding) ? 5.2 : 4.2;
        const extraUp = this.player.riding ? 0.95 : (this.player.vehicle === 'mooncar' ? 0.65 : 0.45);
        const [rx, ry, rz, targetDist] = this.resolveCameraPos(ex, ey, ez, ex - dx * maxBack, ey + extraUp - dy * maxBack, ez - dz * maxBack);
        if (this.smoothCamDist === undefined) this.smoothCamDist = targetDist;
        // Acercar al instante si hay muro, pero alejar suavemente para evitar tirones/parpadeo de cámara
        if (targetDist < this.smoothCamDist) this.smoothCamDist = targetDist;
        else this.smoothCamDist += (targetDist - this.smoothCamDist) * 0.18;
        const ratio = targetDist > 0.01 ? (this.smoothCamDist / targetDist) : 0;
        cx = ex + (rx - ex) * ratio;
        cy = ey + (ry - ey) * ratio;
        cz = ez + (rz - ez) * ratio;
        camDist = this.smoothCamDist;
      } else {
        // Primera persona: pequeño empuje si el jugador está pegado a un muro
        [cx, cy, cz] = this.resolveCameraPos(this.player.x, ey, this.player.z, ex, ey, ez);
      }
      const underwater = this.world.isWater(cx, cy, cz);

      // Color del cielo estilo Minecraft según hora del día
      let sun = 1.0, sky = [0.48, 0.72, 1.0], sunAngle = Math.PI * 0.35;
      if (!this.isNight) {
        const f = this.cycleTimer / this.dayDuration;
        sunAngle = 0.25 + f * (Math.PI - 0.5);
        if (f > 0.85) {
          const t = (f - 0.85) / 0.15;
          sun = 1.0 - t * 0.65;
          sky = [0.48 + t * 0.42, 0.72 - t * 0.32, 1.0 - t * 0.72]; // Atardecer naranja
        }
      } else {
        const f = this.cycleTimer / this.nightDuration;
        sunAngle = Math.PI + 0.25 + f * (Math.PI - 0.5);
        sun = 0.26;
        sky = [0.04, 0.05, 0.14]; // Noche estrellada FNAF
      }

      const cam = { x: cx, y: cy, z: cz, yaw: camYaw, pitch: camPitch };
      const env = {
        sky, sun, sunAngle, underwater, time: this.time,
        nether: this.world.dimension === 'nether',
        rain: this.weather === 'rain' || this.weather === 'storm',
        lightning: this.lightningFlash
      };

      this.renderer.render(this.world, cam, env, (r, sLight) => {
        if (this.targetHit) {
          r.addBlockOutline(this.targetHit.x, this.targetHit.y, this.targetHit.z);
          if (this.mineRatio > 0.05) {
            r.addBox(this.targetHit.x + 0.5, this.targetHit.y + 0.5, this.targetHit.z + 0.5, 1.02, 1.02, 1.02, [0.05, 0.05, 0.05], 0, this.mineRatio * 0.62, true, 1);
          }
        }
        const showPlayerBody = this.thirdPerson && camDist > 0.65;
        if (showPlayerBody && window.drawPlayer3D) drawPlayer3D(r, this.player, this.time, sLight, this.getSelectedItemId());
        if (showPlayerBody && this.jetpackOn && this.player.vehicle !== 'mooncar') {
          // Jetpack y Alas Élitros 3D en la espalda del jugador (ajustadas si va a caballo o a pie)
          const syJ = Math.sin(this.player.yaw), cyJ = Math.cos(this.player.yaw);
          const seatOff = this.player.riding ? 0.88 : (this.player.vehicle === 'boat' ? -0.16 : 0);
          const bx = this.player.x + syJ * 0.34, by = this.player.y + 1.08 + seatOff, bz = this.player.z + cyJ * 0.34;
          r.addBox(bx, by, bz, 0.42, 0.58, 0.24, [0.22, 0.25, 0.32], this.player.yaw, 1, true, sLight);
          r.addBox(bx - cyJ * 0.55, by + 0.05, bz + syJ * 0.55, 0.72, 0.42, 0.07, [0.15, 0.85, 1.0], this.player.yaw + 0.25, 0.9, true, 1);
          r.addBox(bx + cyJ * 0.55, by + 0.05, bz - syJ * 0.55, 0.72, 0.42, 0.07, [0.15, 0.85, 1.0], this.player.yaw - 0.25, 0.9, true, 1);
        }
        if (this.mjAlly && window.drawPlayer3D) drawPlayer3D(r, this.mjAlly, this.time, sLight, 'silver_mic');
        if (this.player.vehicle && window.drawVehicle3D) {
          drawVehicle3D(r, this.player.vehicle, this.player.x, this.player.y, this.player.z, this.player.yaw, sLight);
        }
        for (const fw of this.fireworks) {
          r.addBox(fw.x, fw.y, fw.z, 0.18, 0.55, 0.18, fw.color, 0, 1, true, 1);
        }
        // Anzuelo 3D flotando en el agua durante la pesca
        if (this.fishing) {
          const f = this.fishing;
          const bob = f.biting ? Math.sin(this.time * 28) * 0.14 - 0.08 : Math.sin(this.time * 4) * 0.04;
          r.addBox(f.x, f.y + bob, f.z, 0.18, 0.18, 0.18, [0.95, 0.18, 0.18], 0, 1, true, 1);
          r.addBox(f.x, f.y + bob + 0.12, f.z, 0.12, 0.10, 0.12, [0.98, 0.98, 0.98], 0, 1, true, 1);
        }
        // Cultivos 3D creciendo en tiempo real (brote verde -> trigo dorado brillante)
        for (const c of (this.crops || [])) {
          const h = 0.22 + c.stage * 0.22;
          const col = c.stage === 3 ? [0.98, 0.84, 0.22] : (c.stage === 2 ? [0.55, 0.82, 0.22] : [0.22, 0.78, 0.28]);
          r.addBox(c.x + 0.35, c.y + h * 0.5, c.z + 0.35, 0.18, h, 0.18, col, 0, 1, c.stage === 3, sLight);
          r.addBox(c.x + 0.65, c.y + h * 0.5, c.z + 0.65, 0.18, h, 0.18, col, 0, 1, c.stage === 3, sLight);
          r.addBox(c.x + 0.50, c.y + h * 0.5, c.z + 0.50, 0.22, h * 1.05, 0.22, col, 0.4, 1, c.stage === 3, sLight);
        }
        // Otros jugadores online en tiempo real en 3D (con vehículos y emotes)!
        if (window.drawPlayer3D) {
          for (const rp of this.remotePlayers) {
            drawPlayer3D(r, {
              x: rp.x, y: rp.y, z: rp.z, yaw: rp.yaw,
              equippedSkin: rp.skin, equippedHat: rp.hat, equippedGlove: rp.glove,
              vehicle: rp.vehicle || null, emote: rp.emote || null,
              danceTimer: rp.dancing ? 1 : 0, moving: rp.moving, attackCd: 0
            }, this.time, sLight, rp.held);
            if (rp.vehicle && window.drawVehicle3D) {
              drawVehicle3D(r, rp.vehicle, rp.x, rp.y, rp.z, rp.yaw, sLight);
            }
          }
        }
        // Gotas de lluvia 3D cayendo durante lluvia/tormenta
        if (env.rain && !env.nether) {
          for (let i = 0; i < 85; i++) {
            const rx = this.player.x + Math.sin(i * 12.7) * 14;
            const rz = this.player.z + Math.cos(i * 9.3) * 14;
            const ry = this.player.y + 11 - ((this.time * 16 + i * 1.7) % 13);
            r.addBox(rx, ry, rz, 0.04, 0.55, 0.04, [0.65, 0.82, 1.0], 0, 0.55, true, 1);
          }
        }
        for (const m of this.animals) drawAnimal3D(r, m, this.time, sLight);
        for (const e of this.enemies) drawAnimatronic3D(r, e, this.time, sLight);
        if (this.activePet) drawShopPet3D(r, this.activePet, this.shopPetPos.x, this.shopPetPos.y, this.shopPetPos.z, this.time, sLight);
        for (const p of this.projectiles) {
          r.addBox(p.x, p.y, p.z, p.boomerang ? 0.55 : 0.22, p.boomerang ? 0.14 : 0.22, p.boomerang ? 0.55 : 0.22, p.color, this.time * 12, 1, true, 1);
        }
        for (const pt of this.particles) {
          r.addBox(pt.x, pt.y, pt.z, pt.size, pt.size, pt.size, pt.color, 0, 1, true, 1);
        }
      });
      this.renderMinimap();
      this.renderOverlay2D();
    }

    // ---- PESCA REALISTA, GRANJA/CULTIVOS Y MODO PESADILLA FNAF ----
    castFishingRod() {
      if (this.fishing) return this.reelFishingRod();
      const [dx, , dz] = this.getLookDir();
      let wx = null, wy = null, wz = null;
      for (let d = 1.5; d <= 9.5; d += 0.6) {
        const tx = this.player.x + dx * d, tz = this.player.z + dz * d;
        for (let y = Math.floor(this.player.y + 1); y >= Math.floor(this.player.y - 5); y--) {
          if (this.world.isWater(tx, y, tz)) { wx = tx; wy = y + 0.92; wz = tz; break; }
        }
        if (wx !== null) break;
      }
      if (wx === null) {
        return this.toast('🎣 Acércate a un río o lago y mira hacia el agua para lanzar la caña');
      }
      this.fishing = { x: wx, y: wy, z: wz, timer: 2.0 + Math.random() * 2.5, biting: false, biteWindow: 0 };
      const bar = document.getElementById('fishBar');
      const btn = document.getElementById('btnReelFish');
      if (bar) bar.classList.remove('hidden');
      if (btn) { btn.textContent = '🎣 Esperando picada...'; btn.style.background = 'linear-gradient(135deg,#0ea5e9,#2563eb)'; }
      sound.sfxPlace();
      this.spawnParticles(wx, wy, wz, [0.4, 0.85, 1.0], 14);
      this.toast('🎣 ¡Caña lanzada! Espera a que pique y toca ¡JALAR!');
    }

    reelFishingRod() {
      if (!this.fishing) return;
      const f = this.fishing;
      this.cancelFishing();
      if (!f.biting) return this.toast('💨 Jalaste muy pronto... ¡espera a que el anzuelo salpique!');
      const r = Math.random();
      let msg = '';
      if (r < 0.42) {
        this.addItem('fish', 2); this.addXP(20);
        msg = '🐟 ¡Atrapaste 2 Pescados Frescos! (+20 XP)';
      } else if (r < 0.70) {
        const bux = 35 + Math.floor(Math.random() * 45);
        this.addMoonBux(bux); this.addXP(25);
        msg = `💰 ¡Cofre Hundido pescado! +M$ ${bux}`;
      } else if (r < 0.88) {
        this.addItem('gold', 2); this.addXP(30);
        msg = '🪙 ¡Pescaste 2 Pepitas de Oro del lago!';
      } else {
        this.addItem('diamond', 1); this.addXP(45);
        msg = '💎 ¡TESORO RARO! ¡Pescaste un Diamante Puro!';
      }
      sound.sfxBuy();
      this.spawnParticles(f.x, f.y + 0.3, f.z, [1.0, 0.9, 0.25], 20);
      this.toast(msg);
    }

    cancelFishing() {
      this.fishing = null;
      const bar = document.getElementById('fishBar');
      if (bar) bar.classList.add('hidden');
    }

    farmAction() {
      // 1. Cosechar cultivos maduros (etapa 3) cercanos
      let harvested = 0;
      for (const c of this.crops) {
        if (c.stage >= 3 && Math.hypot(c.x - this.player.x, c.z - this.player.z) < 5.5) {
          c.stage = 0;
          c.timer = 0;
          harvested++;
          this.spawnParticles(c.x + 0.5, c.y + 0.6, c.z + 0.5, [1.0, 0.88, 0.2], 12);
        }
      }
      if (harvested > 0) {
        this.addItem('apple', harvested * 2);
        this.addMoonBux(harvested * 18);
        this.addXP(harvested * 15);
        this.addMissionProgress('farm', harvested);
        sound.sfxBuy();
        return this.toast(`🌾 ¡Cosechaste ${harvested} cultivo(s) maduros! +${harvested * 2} Manzanas +M$ ${harvested * 18}`);
      }
      // 2. Plantar nuevo cultivo frente al jugador sobre pasto o tierra
      const [dx, , dz] = this.getLookDir();
      const bx = Math.floor(this.player.x + dx * 2.2);
      const bz = Math.floor(this.player.z + dz * 2.2);
      const by = Math.floor(this.player.y) - 1;
      const ground = this.world.getBlock(bx, by, bz);
      if (ground !== B.GRASS && ground !== B.DIRT && ground !== B.SNOW_GRASS) {
        return this.toast('🌾 Párate frente a pasto o tierra para plantar tu cultivo');
      }
      if (this.crops.some(c => c.x === bx && c.y === by + 1 && c.z === bz)) {
        return this.toast('🌱 Ya hay un cultivo creciendo aquí — espera a que se ponga dorado');
      }
      this.crops.push({ x: bx, y: by + 1, z: bz, stage: 0, timer: 0 });
      sound.sfxPlace();
      this.spawnParticles(bx + 0.5, by + 1.2, bz + 0.5, [0.3, 0.9, 0.3], 10);
      this.toast('🌱 ¡Semilla plantada! Crecerá en tiempo real hasta volverse trigo dorado');
    }

    toggleNightmareMode() {
      this.nightmareMode = !this.nightmareMode;
      const btn = document.getElementById('btnNightmare');
      if (this.nightmareMode) {
        this.isNight = true;
        this.cycleTimer = 0;
        sound.sfxThunder();
        sound.sfxAnimatronicLaugh();
        if (btn) btn.innerHTML = '<span>💀</span><b>Pesadilla: ON</b><small>x3 MoonBux (clic: Off)</small>';
        this.toast('💀 ¡MODO PESADILLA FNAF ACTIVADO! Noche intensa + Animatrónicos rápidos + x3 MoonBux');
      } else {
        this.isNight = false;
        this.cycleTimer = 0;
        if (btn) btn.innerHTML = '<span>💀</span><b>Modo Pesadilla</b><small>FNAF x3 MoonBux</small>';
        this.toast('☀️ Modo Pesadilla desactivado — Volviste al ciclo normal');
      }
    }

    // ---- AJUSTES (VOLUMEN, SENSIBILIDAD, CONTROLES PC), OVERLAY 3D Y MAPA GRANDE ----
    loadOpts() {
      try {
        const raw = localStorage.getItem('mooncraft_opts');
        if (raw) return Object.assign({ musicVol: 85, sfxVol: 90, camSens: 100, touchMode: 'show' }, JSON.parse(raw));
      } catch (e) {}
      return { musicVol: 85, sfxVol: 90, camSens: 100, touchMode: 'show' };
    }

    setOpt(key, val) {
      if (key === 'touchMode') this.opts.touchMode = val;
      else this.opts[key] = parseInt(val, 10) || 0;
      localStorage.setItem('mooncraft_opts', JSON.stringify(this.opts));
      this.applyOpts();
    }

    applyOpts() {
      const o = this.opts || { musicVol: 85, sfxVol: 90, camSens: 100, touchMode: 'show' };
      if (window.sound && sound.setMusicVol) {
        sound.setMusicVol(o.musicVol / 100);
        sound.setSfxVol(o.sfxVol / 100);
      }
      const isTouchDev = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
      const hideTouch = o.touchMode === 'hide' || (o.touchMode === 'auto' && !isTouchDev);
      document.body.classList.toggle('hide-touch', hideTouch);

      const lm = document.getElementById('lblVolMusic'); if (lm) lm.textContent = `${o.musicVol}%`;
      const ls = document.getElementById('lblVolSfx'); if (ls) ls.textContent = `${o.sfxVol}%`;
      const lc = document.getElementById('lblCamSens'); if (lc) lc.textContent = `${(o.camSens / 100).toFixed(1)}x`;
      const im = document.getElementById('inpVolMusic'); if (im) im.value = String(o.musicVol);
      const isx = document.getElementById('inpVolSfx'); if (isx) isx.value = String(o.sfxVol);
      const ic = document.getElementById('inpCamSens'); if (ic) ic.value = String(o.camSens);
      const ba = document.getElementById('btnTouchAuto'); if (ba) ba.classList.toggle('active', o.touchMode === 'auto');
      const bs = document.getElementById('btnTouchShow'); if (bs) bs.classList.toggle('active', o.touchMode === 'show');
      const bh = document.getElementById('btnTouchHide'); if (bh) bh.classList.toggle('active', o.touchMode === 'hide');
    }

    project3D(wx, wy, wz) {
      const m = this.renderer && this.renderer.lastVP;
      if (!m) return null;
      const cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
      const cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
      const cw = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
      if (cw <= 0.15) return null;
      return [
        (cx / cw * 0.5 + 0.5) * window.innerWidth,
        (-cy / cw * 0.5 + 0.5) * window.innerHeight
      ];
    }

    renderOverlay2D() {
      // 1. Mira dinámica según a qué apuntas (enemigo = rojo, bloque = verde)
      const ch = document.getElementById('crosshair');
      if (ch) {
        const isEnemy = !!(this.targetEntity && this.targetEntity.kind === 'enemy');
        ch.classList.toggle('crosshair-enemy', isEnemy);
        ch.classList.toggle('crosshair-block', !isEnemy && !!this.targetHit);
      }

      // 2. Nombres flotantes 3D (Multijugador + MJ Aliado) + Números de Daño flotantes
      const c = document.getElementById('overlay2d');
      if (!c) return;
      const w = window.innerWidth, h = window.innerHeight;
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      if (!this.running || this.selfieMode) return;

      const drawTag = (wx, wy, wz, label, bg, fg) => {
        const pt = this.project3D(wx, wy, wz);
        if (!pt || pt[0] < -80 || pt[0] > w + 80 || pt[1] < -30 || pt[1] > h + 30) return;
        ctx.font = 'bold 12px system-ui, sans-serif';
        const tw = ctx.measureText(label).width + 14;
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(pt[0] - tw / 2, pt[1] - 11, tw, 20, 8);
        ctx.fill();
        ctx.fillStyle = fg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, pt[0], pt[1] - 1);
      };

      for (const rp of this.remotePlayers) {
        drawTag(rp.x, rp.y + 2.35, rp.z, rp.username || 'Jugador', 'rgba(15, 23, 42, 0.82)', '#38bdf8');
      }
      if (this.mjAlly) {
        drawTag(this.mjAlly.x, this.mjAlly.y + 2.35, this.mjAlly.z, '🕺 MJ Guardaespaldas', 'rgba(88, 28, 135, 0.82)', '#f5d0fe');
      }
      for (const d of (this.dmgTexts || [])) {
        const pt = this.project3D(d.x, d.y, d.z);
        if (!pt) continue;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, d.life * 1.4));
        ctx.font = d.crit ? '900 18px system-ui, sans-serif' : '800 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(d.text, pt[0], pt[1]);
        ctx.fillStyle = d.crit ? '#facc15' : '#ff6b6b';
        ctx.fillText(d.text, pt[0], pt[1]);
        ctx.restore();
      }
    }

    renderBigMap() {
      const c = document.getElementById('bigMapCanvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const W = c.width, H = c.height, cx = W / 2, cy = H / 2, scale = 3.2;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      for (let x = 0; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const pt = (wx, wz) => [cx + (wx - this.player.x) * scale, cy + (wz - this.player.z) * scale];
      const mark = (wx, wz, col, lbl) => {
        const [mx, my] = pt(wx, wz);
        ctx.fillStyle = col;
        ctx.fillRect(mx - 8, my - 8, 16, 16);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, mx, my - 12);
      };
      mark(0, 0, '#a855f7', '🕺 Plaza MJ');
      mark(0, -20, '#f97316', '🍕 Pizzería');
      if (this.bedSpawn) mark(this.bedSpawn.x, this.bedSpawn.z, '#22c55e', '🛏️ Mi Cama');

      ctx.fillStyle = '#ef4444';
      for (const e of this.enemies) {
        const [ex, ez] = pt(e.x, e.z);
        ctx.beginPath(); ctx.arc(ex, ez, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#38bdf8';
      for (const rp of this.remotePlayers) {
        const [rx, rz] = pt(rp.x, rp.z);
        ctx.beginPath(); ctx.arc(rx, rz, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TÚ', cx, cy + 16);
    }

    teleportTo(dest) {
      if (this.world.dimension !== 'overworld') this.enterPortal();
      if (dest === 'plaza') {
        this.player.x = 0.5; this.player.y = 27.2; this.player.z = 2.5;
        this.toast('✨ Teletransportado a la Plaza Billie Jean');
      } else if (dest === 'pizzeria') {
        this.player.x = 0.5; this.player.y = 27.2; this.player.z = -13.5;
        this.toast('🍕 Teletransportado a Freddy Fazbear\'s Pizza');
      } else if (dest === 'bed') {
        if (!this.bedSpawn) return this.toast('🛏️ Primero coloca y duerme en una Cama para guardar tu casa');
        this.player.x = this.bedSpawn.x; this.player.y = this.bedSpawn.y + 0.5; this.player.z = this.bedSpawn.z;
        this.toast('🛏️ Teletransportado a tu Cama / Casa');
      }
      this.player.vy = 0;
      sound.sfxMoonwalk();
      this.closeModals();
    }

    // ---- HUD, HOTBAR, MOCHILA, TIENDA ROBLOX Y CRAFTEO ----
    toast(msg) {
      const b = document.getElementById('toastBanner');
      if (!b) return;
      b.textContent = msg;
      b.classList.remove('hidden');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => b.classList.add('hidden'), 3500);
    }

    updateHUD() {
      document.getElementById('hpFill').style.width = `${Math.max(0, (this.player.hp / this.player.maxHp) * 100)}%`;
      document.getElementById('hpText').textContent = `${Math.ceil(this.player.hp)}/${this.player.maxHp}`;
      const hf = document.getElementById('hungerFill');
      if (hf) hf.style.width = `${Math.max(0, (this.player.hunger / this.player.maxHunger) * 100)}%`;
      const ht = document.getElementById('hungerText');
      if (ht) ht.textContent = String(Math.ceil(this.player.hunger));
      document.getElementById('rhythmFill').style.width = `${Math.max(0, (this.player.rhythm / this.player.maxRhythm) * 100)}%`;
      document.getElementById('moonBuxVal').textContent = `M$ ${this.moonBux}`;
      const xl = document.getElementById('xpLevel'), xf = document.getElementById('xpFill');
      if (xl && xf) {
        xl.textContent = `Nv. ${this.level}`;
        xf.style.width = `${Math.min(100, Math.round((this.xp / (this.level * 100)) * 100))}%`;
      }

      // Indicadores de Armadura, Pociones activas y Transformación
      const br = document.getElementById('buffsRow');
      if (br) {
        const pills = [];
        if (this.player.armor) pills.push(`<span class="buff-pill armor">🛡️ ${this.player.armor.toUpperCase()}</span>`);
        if (this.player.morphTimer > 0) pills.push(`<span class="buff-pill morph">🐻 ${Math.ceil(this.player.morphTimer)}s</span>`);
        if (this.buffs.speed > 0) pills.push(`<span class="buff-pill">⚡ ${Math.ceil(this.buffs.speed)}s</span>`);
        if (this.buffs.jump > 0) pills.push(`<span class="buff-pill">🦘 ${Math.ceil(this.buffs.jump)}s</span>`);
        if (this.buffs.strength > 0) pills.push(`<span class="buff-pill">💪 ${Math.ceil(this.buffs.strength)}s</span>`);
        if (this.buffs.regen > 0) pills.push(`<span class="buff-pill">💖 ${Math.ceil(this.buffs.regen)}s</span>`);
        br.innerHTML = pills.join('');
      }

      // Barra de progreso de minado bajo la mira
      const mbw = document.getElementById('mineBarWrap');
      const mbf = document.getElementById('mineBarFill');
      if (mbw && mbf) {
        if (this.mineRatio > 0.02) { mbw.classList.remove('hidden'); mbf.style.width = `${Math.round(this.mineRatio * 100)}%`; }
        else mbw.classList.add('hidden');
      }

      // Brújula hacia tu Cama/Casa y Freddy Fazbear's Pizza
      const comp = document.getElementById('compassBadge');
      if (comp) {
        const dirTo = (tx, tz) => {
          const dx = tx - this.player.x, dz = tz - this.player.z;
          const dist = Math.round(Math.hypot(dx, dz));
          const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
          const ang = Math.atan2(dx, -dz);
          const idx = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
          return `${dirs[idx]} ${dist}m`;
        };
        const home = this.bedSpawn ? `🛏️ Cama: ${dirTo(this.bedSpawn.x, this.bedSpawn.z)}` : `🕺 Plaza: ${dirTo(0, 0)}`;
        comp.textContent = `🧭 ${home} · 🍕 Pizzería: ${dirTo(0, -20)}`;
      }

      const coords = document.getElementById('coordsBadge');
      if (coords) {
        const b = this.world.biomeAt(this.player.x, this.player.z);
        const bNames = { plains: 'Pradera', birch: 'Bosque Abedul', spruce: 'Taiga', desert: 'Desierto', snow: 'Montaña Nevada' };
        coords.textContent = `XYZ ${Math.floor(this.player.x)}, ${Math.floor(this.player.y)}, ${Math.floor(this.player.z)} · ${bNames[b] || b}`;
      }

      const clockEl = document.getElementById('clockBadge');
      if (!this.isNight) {
        const rem = Math.max(0, Math.ceil(this.dayDuration - this.cycleTimer));
        const mm = Math.floor(rem / 60), ss = String(rem % 60).padStart(2, '0');
        clockEl.textContent = `☀️ DÍA ${this.dayCount} (${mm}:${ss})`;
        clockEl.classList.remove('night-mode');
      } else {
        const h = Math.min(5, Math.floor((this.cycleTimer / this.nightDuration) * 6));
        clockEl.textContent = this.nightmareMode ? `💀 PESADILLA x3 M$` : `🌙 NOCHE ${this.dayCount} • ${h === 0 ? '12' : h}:00 AM`;
        clockEl.classList.add('night-mode');
      }

      const btnMw = document.getElementById('btnMoonwalk');
      const btnHh = document.getElementById('btnHeeHee');
      if (btnMw) btnMw.style.opacity = this.player.moonwalkCd > 0 ? '0.5' : '1';
      if (btnHh) btnHh.style.opacity = this.player.heeheeCd > 0 ? '0.5' : '1';

      // Balanceo realista de la herramienta/mano en primera persona (se oculta en tercera persona)
      const held = document.getElementById('heldItem');
      if (held) {
        held.style.display = this.thirdPerson ? 'none' : 'flex';
        const moving = this.player.moving;
        const bobX = moving ? Math.cos(this.time * 7) * 7 : Math.cos(this.time * 1.5) * 2;
        const bobY = moving ? Math.abs(Math.sin(this.time * 7)) * 10 : Math.sin(this.time * 1.5) * 3;
        const swing = (this.breakHeld || this.player.attackCd > 0.12) ? -28 : 0;
        held.style.transform = `translate(${bobX}px, ${bobY}px) rotate(${swing}deg)`;
      }
    }

    updateHotbarUI() {
      const bar = document.getElementById('hotbar');
      bar.innerHTML = '';
      for (let i = 0; i < 8; i++) {
        const id = this.hotbar[i];
        const qty = id ? (this.bag[id] || 0) : 0;
        const div = document.createElement('div');
        div.className = 'hotbar-slot' + (i === this.selectedSlot ? ' active' : '');
        if (id && qty > 0 && IT[id]) {
          div.innerHTML = iconHTML(id, 30) + (qty > 1 ? `<span class="slot-count">${qty}</span>` : '');
          div.title = IT[id].name;
        }
        div.addEventListener('click', () => this.selectSlot(i));
        div.addEventListener('touchstart', (e) => { e.preventDefault(); this.selectSlot(i); }, { passive: false });
        bar.appendChild(div);
      }
      const selId = this.getSelectedItemId();
      document.getElementById('selectedItemName').textContent = selId && IT[selId] ? IT[selId].name : 'Mano vacía';
      const held = document.getElementById('heldItem');
      if (held) held.innerHTML = selId && IT[selId] ? iconHTML(selId, 92) : '';
    }

    toggleModal(modalId) {
      const el = document.getElementById(modalId);
      const isHidden = el.classList.contains('hidden');
      document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
      if (isHidden) {
        if (document.pointerLockElement) document.exitPointerLock();
        this.paused = true;
        el.classList.remove('hidden');
        if (modalId === 'shopModal') this.renderShopUI();
        if (modalId === 'craftModal') this.renderCraftUI();
        if (modalId === 'bagModal') this.renderBagUI();
        if (modalId === 'missionsModal') this.renderMissionsUI();
        if (modalId === 'musicModal' && window.ytMusic) ytMusic.renderUI();
        if (modalId === 'fnafCamModal') this.renderFnafCamUI();
        if (modalId === 'chatModal') this.renderChatUI();
        if (modalId === 'enchantModal') this.renderEnchantUI();
        if (modalId === 'tradeModal') this.renderTradeUI();
        if (modalId === 'achievementsModal') this.renderAchievementsUI();
        if (modalId === 'worldMapModal') this.renderBigMap();
        if (modalId === 'optionsModal') this.applyOpts();
      } else {
        this.paused = false;
      }
    }

    closeModals() {
      document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
      this.paused = false;
    }

    openShopModal(tab = this.currentShopTab) {
      this.currentShopTab = tab;
      if (document.pointerLockElement) document.exitPointerLock();
      document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
      document.getElementById('shopModal').classList.remove('hidden');
      this.paused = true;
      this.renderShopUI();
    }

    renderBagUI() {
      const grid = document.getElementById('bagGrid');
      grid.innerHTML = '';
      const entries = Object.entries(this.bag).filter(([, q]) => q > 0);
      if (!entries.length) { grid.innerHTML = '<div style="padding:12px">Mochila vacía</div>'; return; }
      for (const [id, qty] of entries) {
        const it = IT[id];
        if (!it) continue;
        const card = document.createElement('button');
        card.className = 'bag-item';
        card.innerHTML = `${iconHTML(id, 32)}<div class="bag-name">${it.name}</div><div class="bag-qty">x${qty}</div>`;
        card.addEventListener('click', () => {
          const existing = this.hotbar.indexOf(id);
          if (existing !== -1) this.hotbar[existing] = this.hotbar[this.selectedSlot];
          this.hotbar[this.selectedSlot] = id;
          this.updateHotbarUI();
          this.toast(`Equipado ${it.name} en ranura ${this.selectedSlot + 1}`);
        });
        grid.appendChild(card);
      }
    }

    renderShopPreview(override = null) {
      const c = document.getElementById('shopPreviewCanvas');
      if (!c || !window.sprites) return;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, c.width, c.height);
      const fake = {
        equippedSkin: (override && override.category === 'skins') ? override.id : this.player.equippedSkin,
        equippedHat: (override && override.slot === 'hat') ? override.id : this.player.equippedHat,
        equippedGlove: (override && override.slot === 'glove') ? override.id : this.player.equippedGlove,
        danceTimer: 0, moving: false, aimAngle: Math.PI / 2
      };
      sprites.drawPlayer(ctx, fake, c.width / 2, c.height / 2 + 12, this.time);
    }

    renderFnafCamUI() {
      const c = document.getElementById('fnafCamCanvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const W = c.width, H = c.height;
      ctx.fillStyle = '#030c06';
      ctx.fillRect(0, 0, W, H);
      // Líneas CRT de cámara FNAF
      ctx.fillStyle = 'rgba(34, 197, 94, 0.08)';
      for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);

      // Mapa radar centrado en (0, -14) cubriendo Pizzería (-9..9, -28..-11) y Plaza Billie Jean (-5..5, -5..5)
      const toX = (wx) => W / 2 + wx * 6.5;
      const toY = (wz) => H / 2 + (wz + 12) * 5.2;

      // Dibujar Pizzería Fazbear
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.strokeRect(toX(-9), toY(-28), 18 * 6.5, 17 * 5.2);
      ctx.strokeStyle = '#a855f7';
      ctx.strokeRect(toX(-5), toY(-5), 10 * 6.5, 10 * 5.2);

      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('CAM 1A: SHOW STAGE', toX(-8.5), toY(-26));
      ctx.fillText('CAM 1C: PIRATE COVE', toX(-8.5), toY(-19));
      ctx.fillText('OFICINA', toX(4.2), toY(-13));
      ctx.fillText('CAM 2: PLAZA BILLIE JEAN', toX(-4.8), toY(7.5));

      // Jugador (punto blanco)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(toX(this.player.x) - 3, toY(this.player.z) - 3, 6, 6);
      ctx.fillText('TÚ', toX(this.player.x) + 6, toY(this.player.z) + 3);

      // Animatrónicos en vivo (puntos rojos parpadeantes)
      const listEl = document.getElementById('fnafCamList');
      if (!this.enemies.length) {
        if (listEl) listEl.textContent = '✅ Sin animatrónicos activos en el radar (todo despejado).';
      } else {
        const lines = [];
        for (const e of this.enemies) {
          const ex = Math.max(8, Math.min(W - 8, toX(e.x)));
          const ey = Math.max(8, Math.min(H - 8, toY(e.z)));
          ctx.fillStyle = e.isBoss ? '#facc15' : '#ef4444';
          ctx.fillRect(ex - 4, ey - 4, 8, 8);
          const name = FNAF_DEFS[e.kind] ? FNAF_DEFS[e.kind].name : e.kind;
          ctx.fillText(name, ex + 6, ey + 3);
          const dist = Math.round(Math.hypot(e.x - this.player.x, e.z - this.player.z));
          lines.push(`⚠️ ${name} a ${dist}m (${Math.ceil(e.hp)} HP)`);
        }
        if (listEl) listEl.innerHTML = lines.join('<br>');
      }
      const st = document.getElementById('fnafCamStatus');
      if (st) st.textContent = this.isNight ? `🔴 REC · NOCHE ${this.dayCount} · ${this.enemies.length} animatrónico(s)` : `🟢 STANDBY · DÍA ${this.dayCount}`;
    }

    toggleOfficeDoors() {
      const doors = [[6, 27, -15], [4, 27, -13], [0, 27, -11]];
      const isClosed = this.world.getBlock(6, 27, -15) === B.FAZ_DOOR;
      const next = isClosed ? B.FAZ_DOOR_OPEN : B.FAZ_DOOR;
      for (const [x, y, z] of doors) this.world.setBlock(x, y, z, next);
      sound.sfxPlace();
      this.toast(isClosed ? '🚪 Puertas de la Oficina Fazbear ABIERTAS' : '🔒 Puertas de la Oficina Fazbear CERRADAS');
      this.renderFnafCamUI();
    }

    renderShopUI() {
      this.renderShopPreview();
      document.getElementById('shopMoonBux').textContent = `M$ ${this.moonBux}`;
      document.querySelectorAll('.shop-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === this.currentShopTab));
      const grid = document.getElementById('shopGrid');
      grid.innerHTML = '';
      for (const item of ROBLOX_SHOP.filter(it => it.category === this.currentShopTab)) {
        const owned = this.ownedShopIds.has(item.id) && !item.repeatable;
        const isEq = this.player.equippedSkin === item.id || this.player.equippedHat === item.id ||
          this.player.equippedGlove === item.id || (item.petType && this.activePet === item.petType);
        const card = document.createElement('div');
        card.className = `shop-card rarity-${item.rarity.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`;
        let lbl = item.exclusive ? '🔒 Exclusivo de Misión' : `Comprar M$ ${item.price}`, cls = item.exclusive ? 'btn-equipped' : 'btn-buy';
        if (owned) {
          lbl = (item.category === 'skins' || item.category === 'accessories' || item.petType) ? (isEq ? '✓ Equipado' : 'Equipar') : '✓ Adquirido';
          cls = isEq || lbl === '✓ Adquirido' ? 'btn-equipped' : 'btn-equip';
        }
        card.innerHTML = `<div class="shop-rarity">${item.rarity}</div><div class="shop-title">${item.name}</div><div class="shop-desc">${item.desc}</div><div class="shop-bonus">⭐ ${item.bonusText}</div><button class="shop-action-btn ${cls}">${lbl}</button>`;
        card.addEventListener('mouseenter', () => this.renderShopPreview(item));
        card.addEventListener('touchstart', () => this.renderShopPreview(item), { passive: true });
        card.querySelector('button').addEventListener('click', () => this.handleShopClick(item));
        grid.appendChild(card);
      }
    }

    handleShopClick(item) {
      const owned = this.ownedShopIds.has(item.id) && !item.repeatable;
      if (!owned) {
        if (item.exclusive) return this.toast('🏆 Desbloquéalo completando su misión en 📜 Misiones');
        if (this.moonBux < item.price) return this.toast('❌ Necesitas más MoonBux');
        this.moonBux -= item.price;
        if (!item.repeatable) this.ownedShopIds.add(item.id);
        this.stat('itemsBought');
        sound.sfxBuy();
        if (item.giveItem) this.giveHotbarItem(item.giveItem, 1);
        if (item.givePack) {
          this.giveHotbarItem(item.givePack.item, item.givePack.qty);
          if (item.givePack.extraItem) this.giveHotbarItem(item.givePack.extraItem, item.givePack.extraQty);
        }
      }
      if (item.category === 'skins') this.player.equippedSkin = item.id;
      else if (item.category === 'accessories') {
        if (item.slot === 'hat') this.player.equippedHat = this.player.equippedHat === item.id ? null : item.id;
        else if (item.slot === 'glove') this.player.equippedGlove = this.player.equippedGlove === item.id ? null : item.id;
      } else if (item.petType) this.activePet = this.activePet === item.petType ? null : item.petType;

      this.recalcStats(false);
      this.saveGame(true);
      this.updateHUD();
      this.renderShopUI();
    }

    renderCraftUI() {
      const grid = document.getElementById('craftGrid');
      grid.innerHTML = '';
      for (const r of RECIPES3D) {
        const outItem = IT[r.out];
        if (!outItem) continue;
        let ok = true;
        const costs = Object.entries(r.cost).map(([m, amt]) => {
          const have = this.bag[m] || 0;
          if (have < amt) ok = false;
          return `<span class="cost-pill ${have >= amt ? 'ok' : 'missing'}">${IT[m].name}: ${have}/${amt}</span>`;
        }).join(' ');
        const card = document.createElement('div');
        card.className = 'craft-card';
        card.innerHTML = `<div class="craft-head"><span class="craft-icon">${iconHTML(r.out, 32)}</span><div><div class="craft-title">${outItem.name} x${r.qty}</div></div></div><div class="craft-costs">${costs}</div><button class="craft-btn" ${ok ? '' : 'disabled'}>Fabricar</button>`;
        card.querySelector('button').addEventListener('click', () => {
          for (const [m, amt] of Object.entries(r.cost)) if ((this.bag[m] || 0) < amt) return;
          for (const [m, amt] of Object.entries(r.cost)) this.removeItem(m, amt);
          sound.sfxBuy();
          this.addItem(r.out, r.qty);
          this.renderCraftUI();
        });
        grid.appendChild(card);
      }
    }

    renderMissionsUI() {
      const grid = document.getElementById('missionsGrid');
      grid.innerHTML = '';
      for (const m of MISSIONS) {
        const cur = Math.min(m.goal, this.missionProg[m.type] || 0);
        const claimed = this.claimedMissions.has(m.id);
        const ready = !claimed && cur >= m.goal;
        const pct = Math.round((cur / m.goal) * 100);
        const card = document.createElement('div');
        card.className = 'mission-card' + (claimed ? ' claimed' : (ready ? ' ready' : ''));
        const btnCls = claimed ? 'done' : (ready ? 'claim' : 'pending');
        const btnTxt = claimed ? '✓ Reclamada' : (ready ? '🎁 Reclamar Premio' : `En progreso (${cur}/${m.goal})`);
        card.innerHTML = `
          <div class="mission-title">${m.title}</div>
          <div class="mission-desc">${m.desc}</div>
          <div class="mission-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>
          <div class="mission-prog">${cur} / ${m.goal}</div>
          <div class="mission-reward">🎁 ${m.rewardText}</div>
          <button class="mission-btn ${btnCls}" ${ready ? '' : 'disabled'}>${btnTxt}</button>
        `;
        if (ready) {
          card.querySelector('button').addEventListener('click', () => this.claimMission(m));
        }
        grid.appendChild(card);
      }
    }

    claimMission(m) {
      if (this.claimedMissions.has(m.id) || (this.missionProg[m.type] || 0) < m.goal) return;
      this.claimedMissions.add(m.id);
      sound.sfxBuy();
      if (m.moonBux) this.addMoonBux(m.moonBux);
      if (m.items) {
        for (const [id, qty] of m.items) this.giveHotbarItem(id, qty);
      }
      if (m.unlockShop) {
        this.ownedShopIds.add(m.unlockShop);
        const def = ROBLOX_SHOP.find(s => s.id === m.unlockShop);
        if (def) {
          if (def.category === 'skins') this.player.equippedSkin = def.id;
          else if (def.slot === 'hat') this.player.equippedHat = def.id;
          this.recalcStats(false);
        }
      }
      this.updateMissionBadge();
      this.saveGame(true);
      this.renderMissionsUI();
      this.toast(`🎉 ¡Premio reclamado! ${m.rewardText}`);
    }

    renderEnchantUI() {
      const el = document.getElementById('enchantLvl');
      if (el) el.textContent = String(this.level);
      const grid = document.getElementById('enchantGrid');
      if (!grid) return;
      grid.innerHTML = '';
      const list = [
        { id: 'fire', name: '🔥 Aspecto Ígneo', desc: '+40% Daño en todas tus armas y ataques con chispas de fuego.', cost: 2 },
        { id: 'fortune', name: '💎 Fortuna II', desc: 'Doble mineral al picar menas y +50% MoonBux siempre.', cost: 3 },
        { id: 'knockback', name: '💨 Empuje II', desc: 'Lanza lejos a Freddy, Bonnie, Foxy y Springtrap al golpearlos.', cost: 2 },
        { id: 'efficiency', name: '⚡ Eficiencia III', desc: 'Pica y tala bloques al doble de velocidad.', cost: 2 }
      ];
      for (const en of list) {
        const has = this.enchants.has(en.id);
        const ok = !has && this.level >= en.cost;
        const card = document.createElement('div');
        card.className = 'mission-card' + (has ? ' claimed' : (ok ? ' ready' : ''));
        card.innerHTML = `
          <div class="mission-title">${en.name}</div>
          <div class="mission-desc">${en.desc}</div>
          <div class="mission-reward">Costo: ${en.cost} Niveles de XP</div>
          <button class="mission-btn ${has ? 'done' : (ok ? 'claim' : 'pending')}" ${ok ? '' : 'disabled'}>${has ? '✓ Encantado' : '✨ Encantar'}</button>`;
        if (ok) {
          card.querySelector('button').addEventListener('click', () => {
            this.level -= en.cost;
            this.enchants.add(en.id);
            this.recalcStats(false);
            sound.sfxBuy();
            this.saveGame(true);
            this.renderEnchantUI();
            this.toast(`✨ ¡Encantamiento ${en.name} activado!`);
          });
        }
        grid.appendChild(card);
      }
    }

    renderTradeUI() {
      const grid = document.getElementById('tradeGrid');
      if (!grid) return;
      grid.innerHTML = '';
      const trades = [
        { give: ['coal', 4], getBux: 40, title: '4 Carbón → M$ 40 MoonBux' },
        { give: ['iron', 3], getItem: ['music_mine', 3], title: '3 Hierro → 3 Minas Musicales' },
        { give: ['gold', 2], getItem: ['laser_door', 2], title: '2 Oro → 2 Barreras Láser' },
        { give: ['wool', 4], getItem: ['pizza_slice', 2], title: '4 Lana → 2 Pizzas Fazbear' },
        { give: ['gold', 4], getItem: ['diamond', 2], getBux: 50, title: '4 Oro → 2 Diamantes + M$ 50' }
      ];
      for (const tr of trades) {
        const have = this.bag[tr.give[0]] || 0;
        const ok = have >= tr.give[1];
        const card = document.createElement('div');
        card.className = 'mission-card' + (ok ? ' ready' : '');
        card.innerHTML = `
          <div class="mission-title">🧑‍🌾 ${tr.title}</div>
          <div class="mission-prog">Tienes: ${have} / ${tr.give[1]} ${IT[tr.give[0]].name}</div>
          <button class="mission-btn ${ok ? 'claim' : 'pending'}" ${ok ? '' : 'disabled'}>Intercambiar</button>`;
        if (ok) {
          card.querySelector('button').addEventListener('click', () => {
            if (!this.removeItem(tr.give[0], tr.give[1])) return;
            if (tr.getItem) this.addItem(tr.getItem[0], tr.getItem[1]);
            if (tr.getBux) this.addMoonBux(tr.getBux);
            this.addXP(25);
            sound.sfxBuy();
            this.renderTradeUI();
          });
        }
        grid.appendChild(card);
      }
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.game = new MoonCraft3D();
    if (window.ProfileUI) window.profileUI = new ProfileUI(window.game);
  });
})();
