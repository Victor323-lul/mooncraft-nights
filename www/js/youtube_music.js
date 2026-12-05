// Radio MJ Unificada: Biblioteca Permanente de MP3 (IndexedDB en APK + carpeta music/) + 4 Pistas 80s Offline + YouTube
(function () {
  const MJ_TRACKS = [
    { ytId: 'Zi_XLOBDo_Y', title: 'Billie Jean', tag: '🕺 Pista de baile' },
    { ytId: 'sOnqjkJTMaA', title: 'Thriller', tag: '🌙 Noche FNAF' },
    { ytId: 'h_D3VFfhvs4', title: 'Smooth Criminal', tag: '🎩 Acción' },
    { ytId: 'oLDeArUsRv8', title: 'Beat It', tag: '🎸 Combate' }
  ];

  class RadioMJ {
    constructor() {
      this.tracks = MJ_TRACKS.slice();
      this.savedSongs = []; // { id, name, url, source: 'db' | 'folder' }
      this.mode = 'offline'; // offline | saved | youtube
      this.currentIndex = 0;
      this.savedIndex = -1;
      this.playing = true;
      this.currentId = null;
      this.localAudio = null;
      this.activeProfileId = null;
    }

    getProfileId() {
      return this.activeProfileId || (window.game && game.profile ? game.profile.id : null);
    }

    async initLibrary(profileId) {
      const pid = profileId || this.getProfileId();
      this.activeProfileId = pid;
      // Liberar URLs anteriores y detener audio del perfil anterior
      this.stopLocalOnly();
      for (const s of this.savedSongs) {
        if (s.source === 'db' && s.url) { try { URL.revokeObjectURL(s.url); } catch (e) {} }
      }
      this.savedSongs = [];
      this.savedIndex = -1;

      // 1. Cargar canciones guardadas SOLO de este perfil (IndexedDB)
      if (window.profileDB && pid) {
        try {
          const rows = await profileDB.listMusic(pid);
          for (const r of rows) {
            if (r.blob) {
              this.savedSongs.push({
                id: r.id,
                name: r.name,
                url: URL.createObjectURL(r.blob),
                source: 'db'
              });
            }
          }
        } catch (e) { console.warn('Error cargando música local:', e); }
      }
      // 2. Cargar canciones de la carpeta music/ (cuando se abre desde server.py)
      if (location.protocol === 'http:' || location.protocol === 'https:') {
        try {
          const res = await fetch('/api/music');
          if (res.ok) {
            const json = await res.json();
            for (const f of (json.files || [])) {
              this.savedSongs.push({
                id: 'folder_' + f,
                name: f.replace(/\.[^.]+$/, ''),
                url: '/music/' + encodeURIComponent(f),
                source: 'folder'
              });
            }
          }
        } catch (e) {}
      }
      this.renderUI();
    }

    extractVideoId(input) {
      const s = String(input || '').trim();
      if (!s) return null;
      if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
      const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
      return m ? m[1] : null;
    }

    // 1. Modo 80s Sintetizado Sin Internet
    playOffline(idx = 0) {
      this.stopYouTubeOnly();
      this.stopLocalOnly();
      this.mode = 'offline';
      this.playing = true;
      this.currentIndex = ((idx % this.tracks.length) + this.tracks.length) % this.tracks.length;
      if (window.sound) {
        sound.synthMusicEnabled = true;
        sound.setTrack(this.currentIndex);
      }
      this.updateDock(`🎹 ${this.tracks[this.currentIndex].title} (Sin internet)`, false);
      this.renderUI();
    }

    // 2. Agregar uno o varios MP3/OGG/WAV y guardarlos SOLO en el perfil activo
    async addLocalFiles(fileList) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      const pid = this.getProfileId();
      if (!pid) {
        if (window.game) game.toast('⚠️ Inicia sesión en un perfil para guardar canciones');
        return;
      }
      let firstIdx = -1;
      for (const file of files) {
        let entry;
        if (window.profileDB) {
          const saved = await profileDB.addMusic(pid, file.name, file);
          entry = { id: saved.id, name: saved.name, url: URL.createObjectURL(file), source: 'db' };
        } else {
          entry = { id: 'tmp_' + Date.now(), name: file.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(file), source: 'tmp' };
        }
        this.savedSongs.push(entry);
        if (firstIdx === -1) firstIdx = this.savedSongs.length - 1;
      }
      if (firstIdx !== -1) this.playSaved(firstIdx);
      const uname = (window.game && game.profile) ? game.profile.username : pid;
      if (window.game) game.toast(`💾 ${files.length} canción(es) guardada(s) en el perfil de ${uname}`);
    }

    playSaved(idx) {
      if (!this.savedSongs.length) return;
      idx = ((idx % this.savedSongs.length) + this.savedSongs.length) % this.savedSongs.length;
      const s = this.savedSongs[idx];
      this.stopYouTubeOnly();
      this.stopLocalOnly();
      if (window.sound) sound.synthMusicEnabled = false;

      this.localAudio = new Audio(s.url);
      this.localAudio.volume = 0.7;
      this.localAudio.onended = () => {
        if (this.mode === 'saved' && this.savedSongs.length > 0) {
          this.playSaved((this.savedIndex + 1) % this.savedSongs.length);
        }
      };
      this.localAudio.play().catch(() => {});
      this.mode = 'saved';
      this.savedIndex = idx;
      this.playing = true;
      this.updateDock(`🎧 ${s.name}`, false);
      this.renderUI();
    }

    async removeSaved(id) {
      const idx = this.savedSongs.findIndex(s => s.id === id);
      if (idx === -1) return;
      const item = this.savedSongs[idx];
      if (item.source === 'db' && window.profileDB) {
        await profileDB.deleteMusic(id);
      }
      this.savedSongs.splice(idx, 1);
      if (this.mode === 'saved') {
        if (this.savedSongs.length) this.playSaved(0);
        else this.playOffline(0);
      } else {
        this.renderUI();
      }
    }

    // 3. Modo YouTube (opcional si hay internet)
    playTrack(idx) {
      if (idx < 0 || idx >= this.tracks.length) idx = 0;
      this.currentIndex = idx;
      const tr = this.tracks[idx];
      this.playVideoId(tr.ytId, tr.title);
    }

    playCustom(urlOrId) {
      const id = this.extractVideoId(urlOrId);
      if (!id) {
        if (window.game) game.toast('❌ Enlace o ID de YouTube no válido');
        return;
      }
      this.currentIndex = -1;
      this.playVideoId(id, 'YouTube');
    }

    playVideoId(videoId, label) {
      this.stopLocalOnly();
      this.mode = 'youtube';
      this.currentId = videoId;
      this.playing = true;
      if (window.sound) sound.synthMusicEnabled = false;

      const host = document.getElementById('ytDockFrame');
      if (host) {
        let src;
        if (location.protocol === 'file:') {
          // En el APK Android (file://), YouTube bloquea embeds sin Referer HTTPS:
          // usamos el puente HTTPS de nuestro servidor Render para reproducir sin Error 153!
          const srv = (window.profileDB && profileDB.getServerUrl()) || 'https://mooncraft-nights.onrender.com';
          src = `${srv.replace(/\/+$/, '')}/yt?v=${encodeURIComponent(videoId)}`;
        } else {
          const originParam = '&origin=' + encodeURIComponent(location.origin);
          src = `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&rel=0&playsinline=1&modestbranding=1${originParam}`;
        }
        host.innerHTML = `<iframe src="${src}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen frameborder="0"></iframe>`;
      }
      this.updateDock('▶ ' + label + ' (YouTube)', true);
      this.renderUI();
    }

    nextTrack() {
      if (this.mode === 'saved' && this.savedSongs.length) {
        this.playSaved(this.savedIndex + 1);
      } else if (this.mode === 'youtube') {
        this.playTrack((this.currentIndex + 1) % this.tracks.length);
      } else {
        this.playOffline(this.currentIndex + 1);
      }
    }

    stopYouTubeOnly() {
      const host = document.getElementById('ytDockFrame');
      if (host) host.innerHTML = '';
      this.currentId = null;
    }

    stopLocalOnly() {
      if (this.localAudio) {
        this.localAudio.onended = null;
        this.localAudio.pause();
        this.localAudio = null;
      }
    }

    stop() {
      this.stopYouTubeOnly();
      this.stopLocalOnly();
      this.playOffline(this.currentIndex >= 0 ? this.currentIndex : 0);
    }

    updateDock(label, showVideo) {
      const dock = document.getElementById('ytMiniDock');
      const frame = document.getElementById('ytDockFrame');
      const nowEl = document.getElementById('ytNowPlaying');
      if (nowEl) nowEl.textContent = label;
      if (dock) dock.classList.remove('hidden');
      if (frame) frame.style.display = showVideo ? 'block' : 'none';
    }

    renderUI() {
      // A. Mis canciones guardadas (APK / carpeta music/)
      const savedBox = document.getElementById('ytSavedList');
      if (savedBox) {
        if (!this.savedSongs.length) {
          savedBox.innerHTML = '<div style="font-size:12px;color:#64748b;padding:4px 0">Aún no has agregado canciones. Usa <b>📁 Agregar canciones (.mp3)</b> o copia archivos en la carpeta <b>music/</b> y quedarán guardadas para siempre sin internet.</div>';
        } else {
          savedBox.innerHTML = '';
          this.savedSongs.forEach((s, i) => {
            const active = this.mode === 'saved' && this.savedIndex === i;
            const row = document.createElement('div');
            row.className = 'yt-track-btn' + (active ? ' active' : '');
            row.innerHTML = `
              <div><b>${active ? '▶ ' : '🎧 '}${s.name}</b><small>${s.source === 'folder' ? 'Carpeta music/' : 'Guardada en dispositivo'}</small></div>
              <div style="display:flex;gap:4px">
                <button class="shop-action-btn ${active ? 'btn-equip' : 'btn-buy'}" style="padding:6px 8px;font-size:11px">${active ? 'Sonando' : '▶ Poner'}</button>
                ${s.source === 'db' ? '<button class="shop-action-btn btn-equipped" style="padding:6px 8px;font-size:11px">🗑️</button>' : ''}
              </div>`;
            const btns = row.querySelectorAll('button');
            btns[0].addEventListener('click', () => this.playSaved(i));
            if (btns[1]) btns[1].addEventListener('click', () => this.removeSaved(s.id));
            savedBox.appendChild(row);
          });
        }
      }

      // B. Pistas integradas 80s + YouTube
      const list = document.getElementById('ytTrackList');
      if (!list) return;
      list.innerHTML = '';
      this.tracks.forEach((tr, i) => {
        const offActive = this.mode === 'offline' && this.currentIndex === i;
        const ytActive = this.mode === 'youtube' && this.currentId === tr.ytId;
        const row = document.createElement('div');
        row.className = 'yt-track-btn' + (offActive || ytActive ? ' active' : '');
        row.innerHTML = `
          <div><b>${tr.title}</b><small>${tr.tag}</small></div>
          <div style="display:flex;gap:4px">
            <button class="shop-action-btn ${offActive ? 'btn-equip' : 'btn-buy'}" style="padding:6px 8px;font-size:11px">🎹 Offline</button>
            <button class="shop-action-btn ${ytActive ? 'btn-equip' : 'btn-equipped'}" style="padding:6px 8px;font-size:11px">▶ YT</button>
          </div>`;
        const btns = row.querySelectorAll('button');
        btns[0].addEventListener('click', () => this.playOffline(i));
        btns[1].addEventListener('click', () => this.playTrack(i));
        list.appendChild(row);
      });

      const st = document.getElementById('ytStatusText');
      if (st) {
        if (this.mode === 'saved') st.textContent = '🎧 Reproduciendo tus canciones guardadas (100% sin internet)';
        else if (this.mode === 'offline') st.textContent = '✅ Modo SIN INTERNET activo · Tus canciones agregadas se guardan para siempre';
        else st.textContent = '▶ Reproduciendo desde YouTube (requiere internet)';
      }
    }
  }

  window.ytMusic = new RadioMJ();
})();
