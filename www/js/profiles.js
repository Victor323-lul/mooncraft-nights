// Pantallas de Perfiles: crear, entrar con PIN, cuenta del servidor, menú, clasificación y configuración
const STARTER_SKINS = ['skin_steve_mj', 'skin_thriller', 'skin_freddy', 'skin_smooth'];

class ProfileUI {
  constructor(game) {
    this.game = game;
    this.selectedId = null;
    this.pin = '';
    this.starter = STARTER_SKINS[0];
    this.lbMode = 'local';
    this.init();
  }

  $(id) { return document.getElementById(id); }

  esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async init() {
    await profileDB.open();
    this.bind();
    this.renderStarterPicker();
    profileDB.ping().then(() => this.renderServerPill());
    // Sesión recordada: ir directo al menú del perfil
    const sid = localStorage.getItem('mooncraft_session');
    const p = sid ? await profileDB.get('profiles', sid) : null;
    if (p) {
      this.game.profile = p;
      this.showMenu();
    } else {
      this.showProfiles();
    }
  }

  show(view) {
    document.querySelectorAll('.pview').forEach(v => v.classList.add('hidden'));
    this.$(view).classList.remove('hidden');
    this.$('profileError').textContent = '';
  }

  error(msg) {
    this.$('profileError').textContent = msg ? '⚠️ ' + msg : '';
  }

  bind() {
    const on = (id, fn) => this.$(id).addEventListener('click', (e) => { e.preventDefault(); sound.init(); fn(); });
    on('btnGoCreate', () => { this.show('viewCreate'); this.$('inpName').focus(); });
    on('btnGoServerLogin', () => this.show('viewServerLogin'));
    on('btnGoSettings', () => this.showSettings());
    on('btnCreateBack', () => this.showProfiles());
    on('btnServerBack', () => this.showProfiles());
    on('btnSettingsBack', () => this.game.profile ? this.showMenu() : this.showProfiles());
    on('btnPinBack', () => this.showProfiles());
    on('btnCreate', () => this.doCreate());
    on('btnServerLogin', () => this.doServerLogin());
    on('btnSaveServer', () => this.doSaveServer());
    on('btnTestServer', () => this.doTestServer());
    on('btnMenuNew', () => this.doNewGame());
    on('btnMenuContinue', () => this.game.continueGame());
    on('btnMenuLeaderboard', () => this.showLeaderboard());
    on('btnMenuSync', () => this.doSync());
    on('btnMenuSettings', () => this.showSettings());
    on('btnMenuLogout', () => { profileDB.logout(); this.game.profile = null; this.showProfiles(); });
    on('btnMenuDelete', () => this.doDelete());
    on('btnLbLocal', () => { this.lbMode = 'local'; this.renderLeaderboard(); });
    on('btnLbServer', () => { this.lbMode = 'server'; this.renderLeaderboard(); });
    on('btnLbClose', () => this.$('leaderboardModal').classList.add('hidden'));

    // Teclado numérico del PIN
    document.querySelectorAll('.pin-key').forEach(k => {
      k.addEventListener('click', () => {
        const v = k.dataset.k;
        if (v === 'del') this.pin = this.pin.slice(0, -1);
        else if (v === 'ok') return this.doLogin();
        else if (this.pin.length < 8) this.pin += v;
        this.renderPinDots();
      });
    });
    window.addEventListener('keydown', (e) => {
      if (this.$('viewPin').classList.contains('hidden') || this.$('titleScreen').classList.contains('hidden')) return;
      if (/^\d$/.test(e.key) && this.pin.length < 8) { this.pin += e.key; this.renderPinDots(); }
      else if (e.key === 'Backspace') { this.pin = this.pin.slice(0, -1); this.renderPinDots(); }
      else if (e.key === 'Enter') this.doLogin();
    });
  }

  // ---------- LISTA DE PERFILES ----------
  async showProfiles() {
    this.show('viewProfiles');
    const list = await profileDB.listProfiles();
    const box = this.$('profileList');
    if (!list.length) {
      box.innerHTML = '<div class="empty-profiles">Aún no hay perfiles en este dispositivo.<br>¡Crea el primero!</div>';
      return;
    }
    box.innerHTML = '';
    for (const p of list) {
      const card = document.createElement('button');
      card.className = 'profile-card';
      card.innerHTML = `
        <canvas width="56" height="64"></canvas>
        <div class="pc-name">${this.esc(p.username)}</div>
        <div class="pc-meta">🌙 ${p.stats.nightsSurvived || 0} noches · 🏆 ${scoreOf(p.stats)}</div>`;
      this.drawAvatar(card.querySelector('canvas'), p.starterSkin);
      card.addEventListener('click', () => this.showPin(p));
      box.appendChild(card);
    }
  }

  drawAvatar(canvas, skinId) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sprites.drawPlayer(ctx, {
      equippedSkin: skinId, equippedHat: null, equippedGlove: null,
      danceTimer: 0, moving: false, aimAngle: Math.PI / 2
    }, canvas.width / 2, canvas.height / 2 + 10, 0);
  }

  // ---------- CREAR PERFIL ----------
  renderStarterPicker() {
    const box = this.$('starterPicker');
    box.innerHTML = '';
    for (const id of STARTER_SKINS) {
      const def = ROBLOX_SHOP.find(s => s.id === id);
      const b = document.createElement('button');
      b.className = 'starter-opt' + (id === this.starter ? ' active' : '');
      b.innerHTML = `<canvas width="56" height="64"></canvas><span>${this.esc(def.name)}</span>`;
      this.drawAvatar(b.querySelector('canvas'), id);
      b.addEventListener('click', (e) => { e.preventDefault(); this.starter = id; this.renderStarterPicker(); });
      box.appendChild(b);
    }
  }

  async doCreate() {
    const name = this.$('inpName').value;
    const pin = this.$('inpPin').value;
    const pin2 = this.$('inpPin2').value;
    if (pin !== pin2) return this.error('Los PIN no coinciden');
    try {
      const p = await profileDB.createProfile(name, pin, this.starter);
      await profileDB.login(p.id, pin);
      this.game.profile = p;
      this.$('inpName').value = this.$('inpPin').value = this.$('inpPin2').value = '';
      sound.sfxBuy();
      this.showMenu();
    } catch (e) {
      this.error(e.message);
    }
  }

  // ---------- ENTRAR CON PIN ----------
  showPin(p) {
    this.selectedId = p.id;
    this.pin = '';
    this.$('pinTitle').textContent = p.username;
    this.drawAvatar(this.$('pinAvatar'), p.starterSkin);
    this.renderPinDots();
    this.show('viewPin');
  }

  renderPinDots() {
    this.$('pinDots').textContent = this.pin.length ? '●'.repeat(this.pin.length) : 'Escribe tu PIN';
  }

  async doLogin() {
    try {
      const p = await profileDB.login(this.selectedId, this.pin);
      this.game.profile = p;
      sound.sfxCoin();
      this.showMenu();
      // Traer cambios del servidor (si jugaste en otro dispositivo)
      profileDB.syncProfile(p.id).then(async () => {
        this.game.profile = await profileDB.get('profiles', p.id);
        this.renderMenu();
      }).catch((e) => this.error(e.message));
    } catch (e) {
      this.pin = '';
      this.renderPinDots();
      sound.sfxHurt();
      this.error(e.message);
    }
  }

  // ---------- CUENTA DEL SERVIDOR ----------
  async doServerLogin() {
    if (!profileDB.getServerUrl()) return this.error('Primero configura la dirección del servidor (⚙️)');
    try {
      const p = await profileDB.loginFromServer(this.$('inpSrvName').value, this.$('inpSrvPin').value);
      this.game.profile = p;
      this.$('inpSrvPin').value = '';
      sound.sfxBuy();
      this.showMenu();
    } catch (e) {
      this.error(e.name === 'AbortError' ? 'El servidor no responde' : e.message);
    }
  }

  // ---------- MENÚ DEL PERFIL ----------
  async showMenu() {
    this.show('viewMenu');
    await this.renderMenu();
  }

  async renderMenu() {
    const p = this.game.profile;
    if (!p) return this.showProfiles();
    const st = p.stats || emptyStats();
    this.$('menuName').textContent = (p.clan ? `[${p.clan}] ` : '') + p.username;
    this.drawAvatar(this.$('menuAvatar'), p.starterSkin);
    const mins = Math.floor((st.timePlayed || 0) / 60);
    this.$('menuStats').innerHTML = `
      <div><b>${st.nightsSurvived || 0}</b><span>Noches</span></div>
      <div><b>${st.animatronicsDefeated || 0}</b><span>Animatrónicos</span></div>
      <div><b>${st.bossesDefeated || 0}</b><span>Golden Freddy</span></div>
      <div><b>${st.blocksMined || 0}</b><span>Bloques</span></div>
      <div><b>${st.deaths || 0}</b><span>Sustos</span></div>
      <div><b>${mins}m</b><span>Jugado</span></div>
      <div class="score"><b>${scoreOf(st)}</b><span>Puntos</span></div>`;
    const has = await profileDB.hasSave(p.id);
    this.$('btnMenuContinue').style.display = has ? '' : 'none';
    this.renderServerPill();
  }

  doNewGame() {
    profileDB.hasSave(this.game.profile.id).then((has) => {
      if (has && !confirm('¿Empezar un mundo nuevo? Se reemplazará la partida guardada de este perfil (tus estadísticas se conservan).')) return;
      this.game.startNewGame();
    });
  }

  async doSync() {
    const p = this.game.profile;
    if (!profileDB.getServerUrl()) return this.error('No hay servidor configurado (⚙️ Servidor)');
    try {
      const r = await profileDB.syncProfile(p.id);
      this.game.profile = await profileDB.get('profiles', p.id);
      await this.renderMenu();
      this.error(r === 'error' ? 'No se pudo conectar: ' + profileDB.lastSyncMsg : '');
      if (r !== 'error') this.$('profileError').textContent = '✅ ' + profileDB.lastSyncMsg;
    } catch (e) {
      this.error(e.message);
    }
  }

  async doDelete() {
    const p = this.game.profile;
    const pin = prompt(`Para BORRAR el perfil "${p.username}" de este dispositivo escribe su PIN:`);
    if (pin === null) return;
    try {
      await profileDB.deleteProfile(p.id, pin);
      profileDB.logout();
      this.game.profile = null;
      this.showProfiles();
    } catch (e) {
      this.error(e.message);
    }
  }

  // ---------- SERVIDOR ----------
  renderServerPill() {
    const url = profileDB.getServerUrl();
    const st = profileDB.serverStatus;
    const txt = !url ? '💽 Solo local' : (st === 'ok' ? '☁️ Servidor conectado' : '📴 Servidor sin conexión');
    document.querySelectorAll('.server-pill').forEach(el => {
      el.textContent = txt;
      el.className = 'server-pill ' + (st === 'ok' ? 'ok' : (url ? 'err' : ''));
    });
    this.game.updateSyncBadge();
  }

  showSettings() {
    this.show('viewSettings');
    this.$('inpServer').value = profileDB.getServerUrl();
    this.$('serverTestMsg').textContent = '';
  }

  doSaveServer() {
    const u = profileDB.setServerUrl(this.$('inpServer').value);
    this.$('inpServer').value = u;
    this.doTestServer();
  }

  async doTestServer() {
    const msg = this.$('serverTestMsg');
    if (!profileDB.getServerUrl()) {
      msg.textContent = '💽 Modo solo local: los perfiles se guardan únicamente en este dispositivo.';
      profileDB.serverStatus = 'off';
      return this.renderServerPill();
    }
    msg.textContent = 'Probando conexión...';
    const st = await profileDB.ping();
    msg.textContent = st === 'ok' ? '✅ ¡Conectado al servidor de MoonCraft!' : '❌ No responde. ¿Está encendido server.py y en la misma red Wi-Fi?';
    this.renderServerPill();
  }

  // ---------- CLASIFICACIÓN ----------
  showLeaderboard() {
    this.$('leaderboardModal').classList.remove('hidden');
    this.renderLeaderboard();
  }

  async renderLeaderboard() {
    this.$('btnLbLocal').classList.toggle('active', this.lbMode === 'local');
    this.$('btnLbServer').classList.toggle('active', this.lbMode === 'server');
    const body = this.$('lbBody');
    body.innerHTML = '<tr><td colspan="6">Cargando...</td></tr>';
    let rows;
    try {
      rows = this.lbMode === 'local' ? await profileDB.leaderboardLocal() : await profileDB.leaderboardServer();
    } catch (e) {
      body.innerHTML = '<tr><td colspan="6">📴 No se pudo conectar al servidor</td></tr>';
      return;
    }
    if (!rows.length) {
      body.innerHTML = '<tr><td colspan="6">Sin jugadores todavía</td></tr>';
      return;
    }
    const me = this.game.profile ? this.game.profile.username : '';
    const medals = ['🥇', '🥈', '🥉'];
    body.innerHTML = rows.slice(0, 50).map((r, i) => `
      <tr class="${r.username === me ? 'me' : ''}">
        <td>${medals[i] || i + 1}</td>
        <td>${this.esc(r.username)}</td>
        <td>${r.stats.nightsSurvived || 0}</td>
        <td>${r.stats.animatronicsDefeated || 0}</td>
        <td>${r.stats.bossesDefeated || 0}</td>
        <td><b>${r.score}</b></td>
      </tr>`).join('');
  }
}

window.ProfileUI = ProfileUI;
