// Texturas 16x16 procedurales estilo Minecraft + definiciones de bloques y objetos
(function () {
  const R = mulberry32(20261204);
  const atlas = document.createElement('canvas');
  atlas.width = atlas.height = 256;
  const actx = atlas.getContext('2d');
  const TEX = {};
  const TEX_AVG = [];
  let texCount = 0;

  function hx(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function pal(list) {
    const cs = list.map(hx);
    return () => cs[Math.floor(R() * cs.length)];
  }

  function defTile(name, painter) {
    const i = texCount++;
    TEX[name] = i;
    const img = actx.createImageData(16, 16);
    const d = img.data;
    const P = (x, y, c, a = 255) => {
      x = ((x % 16) + 16) % 16; y = ((y % 16) + 16) % 16;
      const o = (y * 16 + x) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = a;
    };
    const G = (x, y) => { x = ((x % 16) + 16) % 16; y = ((y % 16) + 16) % 16; const o = (y * 16 + x) * 4; return [d[o], d[o + 1], d[o + 2], d[o + 3]]; };
    painter(P, G);
    actx.putImageData(img, (i % 16) * 16, Math.floor(i / 16) * 16);
    let r = 0, g = 0, b = 0, n = 0;
    for (let k = 0; k < 256; k++) {
      if (d[k * 4 + 3] > 100) { r += d[k * 4]; g += d[k * 4 + 1]; b += d[k * 4 + 2]; n++; }
    }
    TEX_AVG[i] = n ? [r / n / 255, g / n / 255, b / n / 255] : [1, 1, 1];
  }

  const fill = (P, pick) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, pick()); };
  const DIRT = ['#866043', '#79553a', '#96704f', '#6c4c33', '#8f6748', '#5e4129'];
  const STONE = ['#7d7d7d', '#858585', '#757575', '#8e8e8e', '#6e6e6e', '#7a7a7a'];

  function logTop(P, ring, bark) {
    const rp = pal(ring), bp = pal(bark);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dd = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      if (dd > 6.6) P(x, y, bp());
      else {
        const c = (Math.floor(dd) % 2) ? hx(ring[0]) : hx(ring[1]);
        P(x, y, R() < 0.2 ? rp() : c);
      }
    }
  }
  function logSide(P, cols) {
    const cs = cols.map(hx);
    const colIdx = [];
    for (let x = 0; x < 16; x++) colIdx[x] = Math.floor(R() * cs.length);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      P(x, y, R() < 0.18 ? cs[Math.floor(R() * cs.length)] : cs[colIdx[x]]);
    }
  }
  function leaves(P, cols, holes = 0.2) {
    const p = pal(cols);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (R() < holes) P(x, y, [0, 0, 0], 0); else P(x, y, p());
    }
  }
  function ore(P, oreCols) {
    fill(P, pal(STONE));
    const oc = oreCols.map(hx);
    const n = 5 + Math.floor(R() * 2);
    for (let k = 0; k < n; k++) {
      const cx = 1 + Math.floor(R() * 13), cy = 1 + Math.floor(R() * 13);
      const pts = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]].slice(0, 2 + Math.floor(R() * 4));
      for (const [dx, dy] of pts) P(cx + dx, cy + dy, oc[Math.floor(R() * oc.length)]);
    }
  }

  // ---------- TEXTURAS ----------
  defTile('grass_top', (P) => fill(P, pal(['#5d9b38', '#6aab3f', '#548d32', '#73b545', '#4e8530', '#629f3a'])));
  defTile('dirt', (P) => fill(P, pal(DIRT)));
  defTile('grass_side', (P) => {
    fill(P, pal(DIRT));
    const g = pal(['#5d9b38', '#6aab3f', '#548d32', '#73b545']);
    for (let x = 0; x < 16; x++) {
      const dep = 3 + (R() < 0.5 ? 1 : 0) + (R() < 0.25 ? 1 : 0);
      for (let y = 0; y < dep; y++) P(x, y, g());
    }
  });
  defTile('stone', (P) => {
    fill(P, pal(STONE));
    for (let k = 0; k < 5; k++) {
      const x = Math.floor(R() * 16), y = Math.floor(R() * 16);
      P(x, y, hx('#5f5f5f')); P(x + 1, y, hx('#666666'));
    }
  });
  defTile('cobble', (P) => {
    fill(P, pal(['#565656', '#5e5e5e', '#4f4f4f']));
    const sp = pal(['#8a8a8a', '#9a9a9a', '#7c7c7c', '#a3a3a3']);
    for (let k = 0; k < 11; k++) {
      const cx = Math.floor(R() * 16), cy = Math.floor(R() * 16), r = 1.6 + R() * 1.5;
      const c = sp();
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
        if (x * x + y * y <= r * r) P(cx + x, cy + y, (x < 0 && y < 0 && R() < 0.5) ? hx('#b4b4b4') : (x > 0 && y > 0 && R() < 0.5 ? hx('#6a6a6a') : c));
      }
    }
  });
  defTile('log_side', (P) => logSide(P, ['#6b5132', '#5c452b', '#76593a', '#4f3a24']));
  defTile('log_top', (P) => logTop(P, ['#b8945f', '#9e7b48'], ['#5c452b', '#6b5132']));
  defTile('leaves', (P) => leaves(P, ['#3f7a26', '#4a8a2e', '#356b20', '#58993a', '#2f6119']));
  defTile('planks', (P) => {
    const p = pal(['#b8945f', '#ad8a57', '#c29e68', '#a6834f']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const board = Math.floor(y / 4);
      const split = (board * 7 + 3) % 16;
      if (y % 4 === 3 || x === split) P(x, y, hx('#7a5c35'));
      else P(x, y, p());
    }
  });
  defTile('sand', (P) => fill(P, pal(['#dbd3a0', '#e2dab0', '#d3c993', '#cfc28f', '#e8e0b8'])));
  defTile('water', (P) => {
    fill(P, pal(['#2b5fd9', '#3366e0', '#2754c8', '#3b70e6']));
    for (let k = 0; k < 6; k++) {
      const x = Math.floor(R() * 16), y = Math.floor(R() * 16);
      for (let i = 0; i < 4; i++) P(x + i, y, hx('#5a8cf0'));
    }
  });
  defTile('glass', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const edge = x === 0 || y === 0 || x === 15 || y === 15;
      if (edge) P(x, y, hx('#d7f0f5'));
      else P(x, y, [0, 0, 0], 0);
    }
    for (let i = 0; i < 4; i++) { P(3 + i, 7 - i, hx('#ffffff')); P(9 + i, 12 - i, hx('#ffffff')); }
  });
  defTile('coal_ore', (P) => ore(P, ['#2b2b2b', '#1d1d1d', '#3a3a3a']));
  defTile('iron_ore', (P) => ore(P, ['#d8af93', '#c49a7c', '#e8c4a8']));
  defTile('gold_ore', (P) => ore(P, ['#fcee4b', '#e6c31e', '#fff79e']));
  defTile('diamond_ore', (P) => ore(P, ['#5decf5', '#3fc7d1', '#b5fbff']));
  defTile('bedrock', (P) => fill(P, pal(['#2a2a2a', '#3d3d3d', '#555555', '#1b1b1b', '#6a6a6a'])));
  defTile('snow', (P) => fill(P, pal(['#f4fbfb', '#ffffff', '#e8f2f4', '#eef7f8'])));
  defTile('snow_side', (P) => {
    fill(P, pal(DIRT));
    const s = pal(['#f4fbfb', '#ffffff', '#e8f2f4']);
    for (let x = 0; x < 16; x++) {
      const dep = 3 + (R() < 0.5 ? 1 : 0);
      for (let y = 0; y < dep; y++) P(x, y, s());
    }
  });
  defTile('gravel', (P) => fill(P, pal(['#8a7f7a', '#6e6460', '#9c918b', '#5a514d', '#a59a95'])));
  defTile('birch_side', (P) => {
    fill(P, pal(['#d9d6cc', '#e6e3da', '#cfccc2', '#dedbd2']));
    for (let k = 0; k < 6; k++) {
      const x = Math.floor(R() * 16), y = Math.floor(R() * 16), l = 2 + Math.floor(R() * 3);
      for (let i = 0; i < l; i++) P(x + i, y, hx('#2a2a2a'));
    }
  });
  defTile('birch_top', (P) => logTop(P, ['#d4c08f', '#c2ad7b'], ['#d9d6cc', '#cfccc2']));
  defTile('birch_leaves', (P) => leaves(P, ['#6b9a3f', '#7aaa48', '#5f8a36', '#86b552']));
  defTile('spruce_side', (P) => logSide(P, ['#3b2a18', '#46321d', '#332415', '#4d3820']));
  defTile('spruce_top', (P) => logTop(P, ['#7a5a35', '#6a4d2c'], ['#3b2a18', '#46321d']));
  defTile('spruce_leaves', (P) => leaves(P, ['#2f4f2f', '#385a36', '#284428', '#3e623c'], 0.12));
  defTile('glow', (P) => {
    fill(P, pal(['#c99b3d', '#b8892f', '#d6a84a']));
    const b = pal(['#ffe08a', '#fff3c0', '#ffd25a']);
    for (let k = 0; k < 14; k++) {
      const x = Math.floor(R() * 15), y = Math.floor(R() * 15);
      P(x, y, b()); P(x + 1, y, b()); P(x, y + 1, b());
    }
  });
  defTile('brick', (P) => {
    const b = pal(['#9b4a3a', '#8e4232', '#a8553f', '#94473a']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const row = Math.floor(y / 4), off = row % 2 ? 4 : 0;
      if (y % 4 === 3 || (x + off) % 8 === 7) P(x, y, hx('#b0aaa2')); else P(x, y, b());
    }
  });
  defTile('stone_brick', (P) => {
    const s = pal(['#7a7a7a', '#828282', '#727272', '#888888']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const row = Math.floor(y / 8), off = row % 2 ? 8 : 0;
      if (y % 8 === 7 || (x + off) % 16 === 15) P(x, y, hx('#4e4e4e'));
      else if (y % 8 === 0 || (x + off) % 16 === 0) P(x, y, hx('#999999'));
      else P(x, y, s());
    }
  });
  defTile('wool', (P) => fill(P, pal(['#e9ecec', '#dfe3e3', '#f3f5f5', '#d9dddd'])));
  defTile('wool_purple', (P) => fill(P, pal(['#7e3ab5', '#7333a6', '#8a45c2', '#6b2f9c'])));
  defTile('faz_floor', (P) => {
    const w = pal(['#e8e8e8', '#dcdcdc', '#f2f2f2']), k = pal(['#1b1b1f', '#26262b', '#151518']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, ((x >> 3) + (y >> 3)) % 2 ? w() : k());
  });
  defTile('faz_wall', (P) => {
    const d = pal(['#3a2e3f', '#33283a', '#403345']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y < 9) P(x, y, d());
      else if (y < 12) P(x, y, hx(R() < 0.2 ? '#9e1b24' : '#b3202a'));
      else if (y < 14) P(x, y, ((x >> 1) + (y >> 1)) % 2 ? hx('#f2f2f2') : hx('#111111'));
      else P(x, y, hx('#2a2a2e'));
    }
  });
  defTile('faz_roof', (P) => fill(P, pal(['#2b2b33', '#25252c', '#31313a'])));
  defTile('disco', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const e = x === 0 || y === 0 || x === 15 || y === 15;
      const dd = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      P(x, y, hx(e ? '#2e1b6b' : dd < 2.5 ? '#ffffff' : dd < 4.5 ? '#f0abfc' : '#d946ef'));
    }
  });
  defTile('door', (P) => {
    const s = pal(['#8d99a6', '#96a2ae', '#86929f']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 0 || x === 15 || y === 0) P(x, y, hx('#4b5563'));
      else if (y >= 12) P(x, y, ((x + y) >> 1) % 2 ? hx('#facc15') : hx('#111111'));
      else if (y === 6) P(x, y, hx('#6b7785'));
      else P(x, y, s());
    }
    P(12, 3, hx('#ef4444')); P(13, 3, hx('#ef4444'));
  });
  defTile('door_open', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x <= 1 || x >= 14 || y === 0) P(x, y, hx('#4b5563')); else P(x, y, [0, 0, 0], 0);
    }
    P(14, 3, hx('#22c55e'));
  });
  defTile('craft_top', (P) => {
    const p = pal(['#b8945f', '#ad8a57', '#c29e68']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 0 || y === 0 || x === 15 || y === 15) P(x, y, hx('#6b4a2a'));
      else if (x === 5 || x === 10 || y === 5 || y === 10) P(x, y, hx('#7a5c35'));
      else P(x, y, p());
    }
  });
  defTile('craft_side', (P) => {
    const p = pal(['#a6834f', '#9b7a49', '#b08c58']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, y < 3 ? hx('#6b4a2a') : p());
    for (let i = 4; i < 12; i++) P(4, i, hx('#5c4024'));
    for (let i = 3; i < 7; i++) P(i, 4, hx('#9a9a9a'));
    for (let i = 5; i < 13; i++) P(11, i, hx('#5c4024'));
    for (let i = 9; i < 14; i++) P(i, 5, hx('#c0c0c0'));
  });
  defTile('cactus_side', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 1 || x === 14) P(x, y, hx('#0d4d14'));
      else P(x, y, hx(R() < 0.3 ? '#4f8228' : '#5a8f2e'));
    }
    for (let k = 0; k < 6; k++) P(1 + Math.floor(R() * 14), Math.floor(R() * 16), hx('#d6e8a8'));
  });
  defTile('cactus_top', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dd = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      P(x, y, hx(dd > 6.5 ? '#0d4d14' : dd > 4 ? '#5a8f2e' : '#6ea83a'));
    }
  });
  defTile('sandstone', (P) => {
    const p = pal(['#d8cd94', '#cfc386', '#e0d6a0']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, (y === 3 || y === 12) ? hx('#bfb276') : p());
  });
  defTile('sandstone_top', (P) => fill(P, pal(['#e0d6a0', '#d8cd94', '#e6dcac'])));
  defTile('shop', (P) => {
    const g = pal(['#11a36b', '#0f9762', '#14b077']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 0 || y === 0 || x === 15 || y === 15) P(x, y, hx('#0b6e48')); else P(x, y, g());
    }
    const S = ['..####..', '.#.##.#.', '.#.##...', '..####..', '...##.#.', '.#.##.#.', '..####..'];
    S.forEach((row, yy) => { for (let xx = 0; xx < 8; xx++) if (row[xx] === '#') P(4 + xx, 4 + yy, hx('#fde047')); });
  });
  defTile('tallgrass', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, [0, 0, 0], 0);
    const g = pal(['#5d9b38', '#6aab3f', '#4e8530', '#79b443']);
    for (let b = 0; b < 7; b++) {
      const x0 = 1 + Math.floor(R() * 14), h = 6 + Math.floor(R() * 8);
      let x = x0;
      for (let y = 15; y > 15 - h; y--) { P(x, y, g()); if (R() < 0.25) x += R() < 0.5 ? -1 : 1; }
    }
  });
  function flower(P, petal, center) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, [0, 0, 0], 0);
    for (let y = 8; y < 16; y++) P(7, y, hx('#3f8a2a'));
    P(6, 11, hx('#4f9a36')); P(8, 12, hx('#4f9a36'));
    for (let y = 4; y < 8; y++) for (let x = 5; x < 10; x++) if (!((x === 5 || x === 9) && (y === 4 || y === 7))) P(x, y, hx(petal));
    P(7, 5, hx(center)); P(7, 6, hx(center));
  }
  defTile('dandelion', (P) => flower(P, '#f5d90a', '#e3a40a'));
  defTile('poppy', (P) => flower(P, '#d4202a', '#1b1b1b'));
  defTile('torch', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, [0, 0, 0], 0);
    for (let y = 6; y < 16; y++) { P(7, y, hx('#6b4a2a')); P(8, y, hx('#7d5833')); }
    P(7, 5, hx('#ff9a1f')); P(8, 5, hx('#ffb43a')); P(7, 4, hx('#ffd25a')); P(8, 4, hx('#fff3c0')); P(7, 3, hx('#fff3c0'));
  });
  defTile('jukebox_side', (P) => {
    const p = pal(['#5a3a22', '#64412a', '#52341e']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 0 || y === 0 || x === 15 || y === 15) P(x, y, hx('#3d2614'));
      else if (y === 7 || y === 8) P(x, y, hx('#ec4899'));
      else P(x, y, p());
    }
  });
  defTile('jukebox_top', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dd = Math.hypot(x - 7.5, y - 7.5);
      P(x, y, hx(x === 0 || y === 0 || x === 15 || y === 15 ? '#3d2614' : dd < 1.5 ? '#ec4899' : dd < 5.5 ? '#151515' : '#5a3a22'));
    }
  });
  defTile('chest_side', (P) => {
    const p = pal(['#9c6b30', '#a87536', '#8f622b']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x === 0 || x === 15 || y === 0 || y === 15 || y === 5) P(x, y, hx('#4a2f12')); else P(x, y, p());
    }
    for (let y = 4; y < 8; y++) for (let x = 7; x < 9; x++) P(x, y, hx('#d9d9d9'));
  });
  defTile('chest_top', (P) => {
    const p = pal(['#9c6b30', '#a87536', '#8f622b']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, (x === 0 || x === 15 || y === 0 || y === 15) ? hx('#4a2f12') : p());
  });
  defTile('stage', (P) => {
    const p = pal(['#5c1f12', '#6e2817', '#521a0f']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, y % 4 === 3 ? hx('#3a120a') : p());
  });
  defTile('bed_top', (P) => {
    const red = pal(['#c92a2a', '#b82424', '#d63333', '#ad1f1f']);
    const wht = pal(['#f1f5f9', '#e2e8f0', '#ffffff']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y < 5) P(x, y, (x === 0 || x === 15 || y === 0) ? hx('#cbd5e1') : wht()); // Almohada blanca
      else P(x, y, red()); // Cobija roja clásica de Minecraft
    }
  });
  defTile('bed_side', (P) => {
    const red = pal(['#c92a2a', '#b82424', '#d63333']);
    const wd = pal(['#8b5a2b', '#7a4d22', '#9c6838']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y < 7) P(x, y, red());
      else if (y < 11) P(x, y, wd());
      else P(x, y, (x < 3 || x > 12) ? wd() : [0, 0, 0], (x < 3 || x > 12) ? 255 : 0);
    }
  });
  defTile('fence', (P) => {
    const wd = pal(['#b8945f', '#a6834f', '#947240']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const post = (x >= 2 && x <= 4) || (x >= 11 && x <= 13);
      const rail = (y >= 3 && y <= 5) || (y >= 10 && y <= 12);
      if (post || rail) P(x, y, wd());
      else P(x, y, [0, 0, 0], 0);
    }
  });
  defTile('tnt_side', (P) => {
    const red = pal(['#dc2626', '#b91c1c', '#ef4444']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (y >= 5 && y <= 10) P(x, y, hx('#f8fafc'));
      else P(x, y, red());
    }
    // Letras TNT en negro
    for (let x = 2; x <= 4; x++) P(x, 6, hx('#111')); for (let y = 6; y <= 9; y++) P(3, y, hx('#111'));
    for (let y = 6; y <= 9; y++) { P(6, y, hx('#111')); P(9, y, hx('#111')); } P(7, 7, hx('#111')); P(8, 8, hx('#111'));
    for (let x = 11; x <= 13; x++) P(x, 6, hx('#111')); for (let y = 6; y <= 9; y++) P(12, y, hx('#111'));
  });
  defTile('obsidian', (P) => fill(P, pal(['#14101f', '#1e1633', '#2d1f4d', '#0f0c18', '#3c2a63'])));
  defTile('portal', (P) => {
    const p = pal(['#7e22ce', '#9333ea', '#a855f7', '#c084fc', '#581c87']);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const swirl = Math.sin(x * 0.7 + y * 0.5) > 0;
      P(x, y, swirl ? hx('#d8b4fe') : p());
    }
  });
  defTile('netherrack', (P) => fill(P, pal(['#6e2525', '#5c1d1d', '#7d2f2f', '#4d1818', '#8a3838'])));
  defTile('lava', (P) => fill(P, pal(['#ea580c', '#f97316', '#facc15', '#dc2626', '#fb923c'])));
  defTile('enchant_top', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const b = x <= 1 || y <= 1 || x >= 14 || y >= 14;
      P(x, y, b ? hx('#1e1633') : ((x >= 5 && x <= 10 && y >= 5 && y <= 10) ? hx('#38bdf8') : hx('#991b1b')));
    }
  });
  defTile('enchant_side', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      P(x, y, y < 5 ? hx('#b91c1c') : ((x === 3 || x === 12) && y === 7 ? hx('#38bdf8') : hx('#1a1429')));
    }
  });
  defTile('mine_trap', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const dd = Math.hypot(x - 7.5, y - 7.5);
      P(x, y, dd < 3.5 ? hx('#ef4444') : (dd < 6.5 ? hx('#facc15') : hx('#334155')));
    }
  });
  defTile('laser_door', (P) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x <= 1 || x >= 14) P(x, y, hx('#334155'));
      else if (y === 3 || y === 8 || y === 13) P(x, y, hx('#f43f5e'));
      else P(x, y, [0, 0, 0], 0);
    }
  });
  for (let s = 0; s < 4; s++) {
    defTile('crack' + s, (P) => {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P(x, y, [0, 0, 0], 0);
      const lines = 2 + s * 3;
      for (let l = 0; l < lines; l++) {
        let x = 4 + Math.floor(R() * 8), y = 4 + Math.floor(R() * 8);
        const len = 3 + s * 2;
        for (let i = 0; i < len; i++) {
          P(x, y, hx('#1a1a1a'));
          x += Math.floor(R() * 3) - 1; y += Math.floor(R() * 3) - 1;
        }
      }
    });
  }

  // ---------- BLOQUES ----------
  const B = {
    AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, COBBLE: 4, LOG: 5, LEAVES: 6, PLANKS: 7, SAND: 8, WATER: 9, GLASS: 10,
    COAL_ORE: 11, IRON_ORE: 12, GOLD_ORE: 13, DIAMOND_ORE: 14, BEDROCK: 15, SNOW_GRASS: 16, GRAVEL: 17,
    BIRCH_LOG: 18, BIRCH_LEAVES: 19, SPRUCE_LOG: 20, SPRUCE_LEAVES: 21, GLOW: 22, BRICK: 23, STONE_BRICK: 24,
    WOOL: 25, WOOL_PURPLE: 26, FAZ_FLOOR: 27, FAZ_WALL: 28, FAZ_ROOF: 29, DISCO: 30, FAZ_DOOR: 31, FAZ_DOOR_OPEN: 32,
    CRAFT: 33, CACTUS: 34, SANDSTONE: 35, SHOP: 36, TALLGRASS: 37, DANDELION: 38, POPPY: 39, TORCH: 40,
    JUKEBOX: 41, CHEST: 42, STAGE: 43, SNOW: 44, BED: 45,
    FENCE: 46, TNT: 47, OBSIDIAN: 48, PORTAL: 49, NETHERRACK: 50, LAVA: 51,
    ENCHANT: 52, MINE_TRAP: 53, LASER_DOOR: 54
  };
  const BL = [];
  function defBlock(id, o) {
    const d = Object.assign({ id, solid: true, opaque: true, cutout: false, liquid: false, cross: false, light: 0, hard: 1, tool: null, tier: 0, unbreakable: false }, o);
    let t = d.tex;
    if (typeof t === 'string') t = { t, b: t, s: t };
    if (t) d.faceTex = [TEX[t.s], TEX[t.s], TEX[t.t], TEX[t.b], TEX[t.s], TEX[t.s]];
    BL[id] = d;
  }
  defBlock(B.AIR, { name: 'Aire', solid: false, opaque: false });
  defBlock(B.GRASS, { name: 'Bloque de Pasto', tex: { t: 'grass_top', b: 'dirt', s: 'grass_side' }, hard: 0.9, tool: 'shovel', drop: 'dirt' });
  defBlock(B.DIRT, { name: 'Tierra', tex: 'dirt', hard: 0.75, tool: 'shovel', drop: 'dirt' });
  defBlock(B.STONE, { name: 'Piedra', tex: 'stone', hard: 7.5, tool: 'pick', tier: 1, drop: 'cobble' });
  defBlock(B.COBBLE, { name: 'Roca', tex: 'cobble', hard: 10, tool: 'pick', tier: 1, drop: 'cobble' });
  defBlock(B.LOG, { name: 'Tronco de Roble', tex: { t: 'log_top', b: 'log_top', s: 'log_side' }, hard: 3, tool: 'axe', drop: 'log' });
  defBlock(B.LEAVES, { name: 'Hojas', tex: 'leaves', opaque: false, cutout: true, cullSelf: true, hard: 0.3, drop: 'leaves_special' });
  defBlock(B.PLANKS, { name: 'Tablones', tex: 'planks', hard: 3, tool: 'axe', drop: 'planks' });
  defBlock(B.SAND, { name: 'Arena', tex: 'sand', hard: 0.75, tool: 'shovel', drop: 'sand' });
  defBlock(B.WATER, { name: 'Agua', tex: 'water', solid: false, opaque: false, liquid: true, unbreakable: true });
  defBlock(B.GLASS, { name: 'Cristal', tex: 'glass', opaque: false, cutout: true, cullSelf: true, hard: 0.45, drop: 'glass' });
  defBlock(B.COAL_ORE, { name: 'Mena de Carbón', tex: 'coal_ore', hard: 15, tool: 'pick', tier: 1, drop: 'coal' });
  defBlock(B.IRON_ORE, { name: 'Mena de Hierro', tex: 'iron_ore', hard: 15, tool: 'pick', tier: 2, drop: 'iron' });
  defBlock(B.GOLD_ORE, { name: 'Mena de Oro', tex: 'gold_ore', hard: 15, tool: 'pick', tier: 3, drop: 'gold' });
  defBlock(B.DIAMOND_ORE, { name: 'Mena de Diamante', tex: 'diamond_ore', hard: 15, tool: 'pick', tier: 3, drop: 'diamond' });
  defBlock(B.BEDROCK, { name: 'Lecho de Roca', tex: 'bedrock', unbreakable: true });
  defBlock(B.SNOW_GRASS, { name: 'Pasto Nevado', tex: { t: 'snow', b: 'dirt', s: 'snow_side' }, hard: 0.9, tool: 'shovel', drop: 'dirt' });
  defBlock(B.GRAVEL, { name: 'Grava', tex: 'gravel', hard: 0.9, tool: 'shovel', drop: 'gravel' });
  defBlock(B.BIRCH_LOG, { name: 'Tronco de Abedul', tex: { t: 'birch_top', b: 'birch_top', s: 'birch_side' }, hard: 3, tool: 'axe', drop: 'birch_log' });
  defBlock(B.BIRCH_LEAVES, { name: 'Hojas de Abedul', tex: 'birch_leaves', opaque: false, cutout: true, cullSelf: true, hard: 0.3, drop: 'leaves_special' });
  defBlock(B.SPRUCE_LOG, { name: 'Tronco de Abeto', tex: { t: 'spruce_top', b: 'spruce_top', s: 'spruce_side' }, hard: 3, tool: 'axe', drop: 'spruce_log' });
  defBlock(B.SPRUCE_LEAVES, { name: 'Hojas de Abeto', tex: 'spruce_leaves', opaque: false, cutout: true, cullSelf: true, hard: 0.3, drop: 'leaves_special' });
  defBlock(B.GLOW, { name: 'Piedra Luminosa', tex: 'glow', light: 1, hard: 0.6, drop: 'glow' });
  defBlock(B.BRICK, { name: 'Ladrillos', tex: 'brick', hard: 8, tool: 'pick', tier: 1, drop: 'brick' });
  defBlock(B.STONE_BRICK, { name: 'Ladrillos de Piedra', tex: 'stone_brick', hard: 8, tool: 'pick', tier: 1, drop: 'stone_brick' });
  defBlock(B.WOOL, { name: 'Lana Blanca', tex: 'wool', hard: 1.2, drop: 'wool' });
  defBlock(B.WOOL_PURPLE, { name: 'Lana Morada', tex: 'wool_purple', hard: 1.2, drop: 'wool_purple' });
  defBlock(B.FAZ_FLOOR, { name: 'Piso Fazbear', tex: 'faz_floor', hard: 4, tool: 'pick', tier: 1, drop: 'faz_floor' });
  defBlock(B.FAZ_WALL, { name: 'Muro Fazbear', tex: 'faz_wall', unbreakable: true });
  defBlock(B.FAZ_ROOF, { name: 'Techo Fazbear', tex: 'faz_roof', unbreakable: true });
  defBlock(B.DISCO, { name: 'Pista Billie Jean', tex: 'disco', light: 1, hard: 1, drop: 'disco_floor_item' });
  defBlock(B.FAZ_DOOR, { name: 'Puerta Fazbear', tex: 'door', hard: 6, tool: 'pick', drop: 'fazbear_door', door: true });
  defBlock(B.FAZ_DOOR_OPEN, { name: 'Puerta Fazbear (abierta)', tex: 'door_open', solid: false, opaque: false, cutout: true, hard: 6, tool: 'pick', drop: 'fazbear_door', door: true });
  defBlock(B.CRAFT, { name: 'Mesa de Crafteo', tex: { t: 'craft_top', b: 'planks', s: 'craft_side' }, hard: 3, tool: 'axe', drop: 'craft' });
  defBlock(B.CACTUS, { name: 'Cactus', tex: { t: 'cactus_top', b: 'cactus_top', s: 'cactus_side' }, hard: 0.6, drop: 'cactus' });
  defBlock(B.SANDSTONE, { name: 'Arenisca', tex: { t: 'sandstone_top', b: 'sandstone_top', s: 'sandstone' }, hard: 4, tool: 'pick', tier: 1, drop: 'sandstone' });
  defBlock(B.SHOP, { name: 'Tienda BloxMart', tex: 'shop', light: 1, unbreakable: true });
  defBlock(B.TALLGRASS, { name: 'Hierba Alta', tex: 'tallgrass', solid: false, opaque: false, cross: true, hard: 0, drop: 'grass_special' });
  defBlock(B.DANDELION, { name: 'Diente de León', tex: 'dandelion', solid: false, opaque: false, cross: true, hard: 0, drop: 'dandelion' });
  defBlock(B.POPPY, { name: 'Amapola', tex: 'poppy', solid: false, opaque: false, cross: true, hard: 0, drop: 'poppy' });
  defBlock(B.TORCH, { name: 'Antorcha', tex: 'torch', solid: false, opaque: false, cross: true, light: 1, hard: 0, drop: 'torch' });
  defBlock(B.JUKEBOX, { name: 'Torreta Jukebox MJ', tex: { t: 'jukebox_top', b: 'jukebox_side', s: 'jukebox_side' }, light: 1, hard: 3, tool: 'axe', drop: 'jukebox_turret' });
  defBlock(B.CHEST, { name: 'Cofre Fazbear', tex: { t: 'chest_top', b: 'chest_top', s: 'chest_side' }, hard: 2.5, tool: 'axe', drop: null });
  defBlock(B.STAGE, { name: 'Escenario', tex: 'stage', hard: 3, tool: 'axe', drop: 'stage' });
  defBlock(B.SNOW, { name: 'Bloque de Nieve', tex: 'snow', hard: 0.6, tool: 'shovel', drop: 'snow' });
  defBlock(B.BED, { name: 'Cama', tex: { t: 'bed_top', b: 'planks', s: 'bed_side' }, hard: 0.8, drop: 'bed' });
  defBlock(B.FENCE, { name: 'Valla de Madera', tex: 'fence', opaque: false, cutout: true, hard: 1.5, tool: 'axe', drop: 'fence' });
  defBlock(B.TNT, { name: 'TNT Musical', tex: { t: 'planks', b: 'planks', s: 'tnt_side' }, hard: 0.4, drop: 'tnt' });
  defBlock(B.OBSIDIAN, { name: 'Obsidiana', tex: 'obsidian', hard: 18, tool: 'pick', tier: 3, drop: 'obsidian' });
  defBlock(B.PORTAL, { name: 'Portal Nether Fazbear', tex: 'portal', solid: false, opaque: false, cutout: true, light: 1, hard: 4, drop: 'portal' });
  defBlock(B.NETHERRACK, { name: 'Piedra Nether Fazbear', tex: 'netherrack', hard: 2.2, tool: 'pick', tier: 1, drop: 'netherrack' });
  defBlock(B.LAVA, { name: 'Lava', tex: 'lava', solid: false, opaque: false, liquid: true, light: 1, unbreakable: true });
  defBlock(B.ENCHANT, { name: 'Mesa de Encantamientos', tex: { t: 'enchant_top', b: 'obsidian', s: 'enchant_side' }, light: 1, hard: 6, tool: 'pick', drop: 'enchant_table' });
  defBlock(B.MINE_TRAP, { name: 'Mina Musical Explosiva', tex: 'mine_trap', solid: false, light: 1, hard: 0.4, drop: 'music_mine' });
  defBlock(B.LASER_DOOR, { name: 'Barrera Láser Fazbear', tex: 'laser_door', solid: false, opaque: false, cutout: true, light: 1, hard: 3, tool: 'pick', drop: 'laser_door' });

  // ---------- OBJETOS ----------
  const IT = {};
  function item(id, o) { IT[id] = Object.assign({ id }, o); }
  const blockItems = {
    dirt: B.DIRT, cobble: B.COBBLE, stone: B.STONE, log: B.LOG, birch_log: B.BIRCH_LOG, spruce_log: B.SPRUCE_LOG,
    planks: B.PLANKS, sand: B.SAND, glass: B.GLASS, gravel: B.GRAVEL, sandstone: B.SANDSTONE, brick: B.BRICK,
    stone_brick: B.STONE_BRICK, wool: B.WOOL, wool_purple: B.WOOL_PURPLE, glow: B.GLOW, torch: B.TORCH,
    craft: B.CRAFT, cactus: B.CACTUS, snow: B.SNOW, faz_floor: B.FAZ_FLOOR, fazbear_door: B.FAZ_DOOR,
    disco_floor_item: B.DISCO, jukebox_turret: B.JUKEBOX, stage: B.STAGE, leaves: B.LEAVES,
    dandelion: B.DANDELION, poppy: B.POPPY, bed: B.BED,
    fence: B.FENCE, tnt: B.TNT, obsidian: B.OBSIDIAN, portal: B.PORTAL, netherrack: B.NETHERRACK,
    enchant_table: B.ENCHANT, music_mine: B.MINE_TRAP, laser_door: B.LASER_DOOR
  };
  for (const [id, b] of Object.entries(blockItems)) item(id, { name: BL[b].name, type: 'block', block: b });

  // Herramientas (tier: 1 madera, 2 piedra, 3 hierro, 4 diamante)
  item('wood_pickaxe', { name: 'Pico de Madera', type: 'tool', kind: 'pick', tier: 1, speed: 2, dmg: 8, shape: 'pick', head: '#b8945f' });
  item('stone_pickaxe', { name: 'Pico de Piedra', type: 'tool', kind: 'pick', tier: 2, speed: 4, dmg: 10, shape: 'pick', head: '#8a8a8a' });
  item('iron_pickaxe', { name: 'Pico de Hierro', type: 'tool', kind: 'pick', tier: 3, speed: 6, dmg: 12, shape: 'pick', head: '#e6e6e6' });
  item('diamond_pickaxe', { name: 'Pico de Diamante', type: 'tool', kind: 'pick', tier: 4, speed: 8, dmg: 14, shape: 'pick', head: '#5decf5' });
  item('stone_axe', { name: 'Hacha de Piedra', type: 'tool', kind: 'axe', tier: 2, speed: 4, dmg: 14, shape: 'axe', head: '#8a8a8a' });
  item('iron_axe', { name: 'Hacha de Hierro', type: 'tool', kind: 'axe', tier: 3, speed: 6, dmg: 18, shape: 'axe', head: '#e6e6e6' });
  item('diamond_axe', { name: 'Hacha de Diamante', type: 'tool', kind: 'axe', tier: 4, speed: 8, dmg: 22, shape: 'axe', head: '#5decf5' });
  item('stone_shovel', { name: 'Pala de Piedra', type: 'tool', kind: 'shovel', tier: 2, speed: 4, dmg: 8, shape: 'shovel', head: '#8a8a8a' });
  item('wood_sword', { name: 'Espada de Madera', type: 'tool', kind: 'sword', tier: 1, speed: 1.5, dmg: 16, shape: 'sword', head: '#b8945f' });
  item('stone_sword', { name: 'Espada de Piedra', type: 'tool', kind: 'sword', tier: 2, speed: 1.5, dmg: 21, shape: 'sword', head: '#8a8a8a' });
  item('iron_sword', { name: 'Espada de Hierro', type: 'tool', kind: 'sword', tier: 3, speed: 1.5, dmg: 28, shape: 'sword', head: '#e6e6e6' });
  item('diamond_sword', { name: 'Espada Diamante Beat', type: 'tool', kind: 'sword', tier: 4, speed: 1.5, dmg: 40, shape: 'sword', head: '#5decf5' });

  // Armas musicales (de la tienda)
  item('mic_basic', { name: 'Micrófono Pop', type: 'ranged', dmg: 14, cooldown: 0.35, speed: 28, color: [1, 0.85, 0.2], icon: '🎤' });
  item('silver_mic', { name: 'Micrófono Sónico Plata', type: 'ranged', dmg: 24, cooldown: 0.25, speed: 34, color: [0.4, 0.75, 1], pierce: 2, icon: '🎙️' });
  item('bonnie_guitar', { name: 'Guitarra de Bonnie', type: 'ranged', dmg: 30, cooldown: 0.34, speed: 30, color: [0.75, 0.5, 1], spread: 3, icon: '🎸' });
  item('fedora_boomerang', { name: 'Sombrero Búmeran MJ', type: 'ranged', dmg: 40, cooldown: 0.45, speed: 26, color: [1, 1, 1], boomerang: true, pierce: 6, icon: '🎩' });
  item('cosmic_mic', { name: 'Micrófono Diamante Cósmico (Exclusivo)', type: 'ranged', dmg: 58, cooldown: 0.22, speed: 38, color: [0.22, 0.95, 1.0], pierce: 4, spread: 3, icon: '⚡' });
  item('fazbear_flashlight', { name: 'Linterna Fazbear Ultra', type: 'flashlight', dmg: 14, stun: 1.6, cooldown: 0.4, icon: '🔦' });

  // Materiales
  item('stick', { name: 'Palo', type: 'mat', shape: 'stick' });
  item('coal', { name: 'Carbón', type: 'mat', icon: '⚫' });
  item('iron', { name: 'Lingote de Hierro', type: 'mat', icon: '🔩' });
  item('gold', { name: 'Lingote de Oro', type: 'mat', icon: '🪙' });
  item('diamond', { name: 'Diamante', type: 'mat', icon: '💎' });
  item('leather', { name: 'Cuero', type: 'mat', icon: '🟫' });
  item('feather', { name: 'Pluma', type: 'mat', icon: '🪶' });
  item('bone', { name: 'Hueso (endoesqueleto)', type: 'mat', icon: '🦴' });
  item('seeds', { name: 'Semillas', type: 'mat', icon: '🌱' });
  item('egg', { name: 'Huevo', type: 'mat', icon: '🥚' });
  item('rabbit_hide', { name: 'Piel de Conejo', type: 'mat', icon: '🐇' });
  item('honey', { name: 'Miel', type: 'food', food: 6, icon: '🍯' });

  // Comida (food = puntos de hambre, cura food*2.5 HP)
  item('raw_beef', { name: 'Carne Cruda', type: 'food', food: 3, icon: '🥩' });
  item('steak', { name: 'Filete', type: 'food', food: 8, icon: '🍖' });
  item('raw_pork', { name: 'Chuleta Cruda', type: 'food', food: 3, icon: '🥓' });
  item('cooked_pork', { name: 'Chuleta Cocinada', type: 'food', food: 8, icon: '🍖' });
  item('raw_chicken', { name: 'Pollo Crudo', type: 'food', food: 2, icon: '🍗' });
  item('cooked_chicken', { name: 'Pollo Asado', type: 'food', food: 6, icon: '🍗' });
  item('raw_mutton', { name: 'Cordero Crudo', type: 'food', food: 2, icon: '🥩' });
  item('cooked_mutton', { name: 'Cordero Asado', type: 'food', food: 6, icon: '🍖' });
  item('raw_rabbit', { name: 'Conejo Crudo', type: 'food', food: 3, icon: '🥩' });
  item('cooked_rabbit', { name: 'Conejo Asado', type: 'food', food: 5, icon: '🍖' });
  item('raw_fish', { name: 'Pescado Crudo', type: 'food', food: 2, icon: '🐟' });
  item('cooked_fish', { name: 'Pescado Asado', type: 'food', food: 5, icon: '🐠' });
  item('apple', { name: 'Manzana', type: 'food', food: 4, icon: '🍎' });
  item('milk', { name: 'Leche', type: 'food', food: 2, heal: 25, icon: '🥛' });
  item('pizza_slice', { name: 'Pizza Fazbear', type: 'food', food: 7, heal: 35, icon: '🍕' });

  // Especiales
  item('bucket', { name: 'Cubeta', type: 'special', icon: '🪣' });
  item('shears', { name: 'Tijeras', type: 'special', icon: '✂️' });
  item('fishing_rod', { name: 'Caña de Pescar', type: 'special', icon: '🎣' });
  item('boat', { name: 'Bote de Madera', type: 'vehicle', vehicle: 'boat', icon: '⛵' });
  item('mooncar', { name: 'MoonCar Neón 3D', type: 'vehicle', vehicle: 'mooncar', icon: '🏎️' });

  // Pociones Mágicas
  item('pot_speed', { name: 'Poción de Velocidad (45s)', type: 'potion', buff: 'speed', dur: 45, icon: '⚡' });
  item('pot_jump', { name: 'Poción Súper Salto (45s)', type: 'potion', buff: 'jump', dur: 45, icon: '🦘' });
  item('pot_strength', { name: 'Poción Fuerza x2 (45s)', type: 'potion', buff: 'strength', dur: 45, icon: '💪' });
  item('pot_regen', { name: 'Poción Regeneración (30s)', type: 'potion', buff: 'regen', dur: 30, icon: '💖' });

  // Armaduras estilo Minecraft
  item('armor_leather', { name: 'Armadura de Cuero (-20% daño)', type: 'armor', tier: 'leather', def: 0.20, icon: '🦺' });
  item('armor_iron', { name: 'Armadura de Hierro (-35% daño)', type: 'armor', tier: 'iron', def: 0.35, icon: '🛡️' });
  item('armor_gold', { name: 'Armadura de Oro (-40% daño)', type: 'armor', tier: 'gold', def: 0.40, icon: '👑' });
  item('armor_diamond', { name: 'Armadura de Diamante (-55% daño)', type: 'armor', tier: 'diamond', def: 0.55, icon: '💎' });

  // ---------- RECETAS ----------
  const RECIPES3D = [
    { out: 'planks', qty: 4, cost: { log: 2 } },
    { out: 'planks', qty: 4, cost: { birch_log: 2 } },
    { out: 'planks', qty: 4, cost: { spruce_log: 2 } },
    { out: 'stick', qty: 4, cost: { planks: 3 } },
    { out: 'craft', qty: 1, cost: { planks: 7 } },
    { out: 'bed', qty: 1, cost: { wool: 5, planks: 5 }, table: true },
    { out: 'fence', qty: 6, cost: { planks: 7, stick: 3 } },
    { out: 'tnt', qty: 2, cost: { sand: 7, coal: 3 }, table: true },
    { out: 'music_mine', qty: 3, cost: { iron: 3, coal: 3 }, table: true },
    { out: 'laser_door', qty: 2, cost: { iron: 5, glow: 2 }, table: true },
    { out: 'enchant_table', qty: 1, cost: { cobble: 7, diamond: 3 }, table: true },
    { out: 'boat', qty: 1, cost: { planks: 8 }, table: true },
    { out: 'mooncar', qty: 1, cost: { iron: 10, gold: 3, diamond: 3 }, table: true },
    { out: 'armor_leather', qty: 1, cost: { leather: 7 }, table: true },
    { out: 'armor_iron', qty: 1, cost: { iron: 8 }, table: true },
    { out: 'armor_gold', qty: 1, cost: { gold: 8 }, table: true },
    { out: 'armor_diamond', qty: 1, cost: { diamond: 8 }, table: true },
    { out: 'pot_speed', qty: 2, cost: { glass: 2, honey: 2, seeds: 3 } },
    { out: 'pot_jump', qty: 2, cost: { glass: 2, feather: 3, apple: 2 } },
    { out: 'pot_strength', qty: 2, cost: { glass: 2, gold: 2, raw_beef: 2 } },
    { out: 'pot_regen', qty: 2, cost: { glass: 2, milk: 2, apple: 3 } },
    { out: 'portal', qty: 1, cost: { cobble: 7, diamond: 2, gold: 2 }, table: true },
    { out: 'torch', qty: 4, cost: { coal: 2, stick: 2 } },
    { out: 'wood_pickaxe', qty: 1, cost: { planks: 5, stick: 3 }, table: true },
    { out: 'wood_sword', qty: 1, cost: { planks: 3, stick: 2 }, table: true },
    { out: 'stone_pickaxe', qty: 1, cost: { cobble: 5, stick: 3 }, table: true },
    { out: 'stone_axe', qty: 1, cost: { cobble: 5, stick: 3 }, table: true },
    { out: 'stone_shovel', qty: 1, cost: { cobble: 2, stick: 3 }, table: true },
    { out: 'stone_sword', qty: 1, cost: { cobble: 3, stick: 2 }, table: true },
    { out: 'iron_pickaxe', qty: 1, cost: { iron: 5, stick: 3 }, table: true },
    { out: 'iron_axe', qty: 1, cost: { iron: 5, stick: 3 }, table: true },
    { out: 'iron_sword', qty: 1, cost: { iron: 3, stick: 2 }, table: true },
    { out: 'diamond_pickaxe', qty: 1, cost: { diamond: 5, stick: 3 }, table: true },
    { out: 'diamond_axe', qty: 1, cost: { diamond: 5, stick: 3 }, table: true },
    { out: 'bucket', qty: 1, cost: { iron: 5 }, table: true },
    { out: 'shears', qty: 1, cost: { iron: 3 }, table: true },
    { out: 'fishing_rod', qty: 1, cost: { stick: 5, wool: 2 }, table: true },
    { out: 'glass', qty: 4, cost: { sand: 7, coal: 2 } },
    { out: 'sandstone', qty: 1, cost: { sand: 7 } },
    { out: 'stone_brick', qty: 4, cost: { cobble: 7 } },
    { out: 'brick', qty: 4, cost: { dirt: 7, coal: 2 } },
    { out: 'glow', qty: 2, cost: { gold: 2, coal: 2 } },
    { out: 'fazbear_door', qty: 1, cost: { iron: 3, cobble: 3 }, table: true },
    { out: 'disco_floor_item', qty: 4, cost: { glass: 3, glow: 2 }, table: true },
    { out: 'jukebox_turret', qty: 1, cost: { planks: 7, iron: 3, gold: 3 }, table: true },
    { out: 'steak', qty: 1, cost: { raw_beef: 2, coal: 2 } },
    { out: 'cooked_pork', qty: 1, cost: { raw_pork: 2, coal: 2 } },
    { out: 'cooked_chicken', qty: 1, cost: { raw_chicken: 2, coal: 2 } },
    { out: 'cooked_mutton', qty: 1, cost: { raw_mutton: 2, coal: 2 } },
    { out: 'cooked_rabbit', qty: 1, cost: { raw_rabbit: 2, coal: 2 } },
    { out: 'cooked_fish', qty: 1, cost: { raw_fish: 2, coal: 2 } },
    { out: 'pizza_slice', qty: 3, cost: { milk: 2, egg: 2, steak: 2 }, table: true }
  ];

  // ---------- ÍCONOS (cubos isométricos y herramientas pixel-art) ----------
  const SHAPES = {
    pick: [
      '................', '...HHHHHHH......', '..HHHHHHHHH.....', '.HH.....SHHH....', '........S..HH...', '.......S....HH..',
      '......S......H..', '.....S..........', '....S...........', '...S............', '..S.............', '.S..............',
      '................', '................', '................', '................'],
    axe: [
      '................', '.......HHH......', '......HHHHH.....', '......HHHHS.....', '.......HHS......', '........S.......',
      '.......S........', '......S.........', '.....S..........', '....S...........', '...S............', '..S.............',
      '.S..............', '................', '................', '................'],
    shovel: [
      '................', '...........HHH..', '..........HHHHH.', '..........HHHHH.', '...........HHH..', '..........S.....',
      '.........S......', '........S.......', '.......S........', '......S.........', '.....S..........', '....S...........',
      '...S............', '..S.............', '................', '................'],
    sword: [
      '...............H', '..............HH', '.............HH.', '............HH..', '...........HH...', '..........HH....',
      '.........HH.....', '...KK...HH......', '....KK.HH.......', '.....KHH........', '......SK........', '.....S..KK......',
      '....S....K......', '...S............', '..S.............', '................'],
    stick: [
      '................', '................', '...........S....', '..........S.....', '.........S......', '........S.......',
      '.......S........', '......S.........', '.....S..........', '....S...........', '...S............', '................',
      '................', '................', '................', '................']
  };
  const iconCache = {};
  function itemIcon(id) {
    if (iconCache[id] !== undefined) return iconCache[id];
    const it = IT[id];
    if (!it) return (iconCache[id] = null);
    if (it.icon) return (iconCache[id] = null); // usa emoji
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    if (it.type === 'block') {
      const bd = BL[it.block];
      const tileXY = (t) => [(t % 16) * 16, Math.floor(t / 16) * 16];
      if (bd.cross) {
        const [sx, sy] = tileXY(bd.faceTex[0]);
        x.drawImage(atlas, sx, sy, 16, 16, 0, 0, 32, 32);
      } else {
        const [tx, ty] = tileXY(bd.faceTex[2]);
        const [lx, ly] = tileXY(bd.faceTex[4]);
        const [rx, ry] = tileXY(bd.faceTex[0]);
        x.setTransform(1, 0.5, -1, 0.5, 16, 0); x.drawImage(atlas, tx, ty, 16, 16, 0, 0, 16, 16);
        x.setTransform(1, 0.5, 0, 1, 0, 8); x.drawImage(atlas, lx, ly, 16, 16, 0, 0, 16, 16);
        x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 0, 16, 16);
        x.setTransform(1, -0.5, 0, 1, 16, 16); x.drawImage(atlas, rx, ry, 16, 16, 0, 0, 16, 16);
        x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(0, 0, 16, 16);
        x.setTransform(1, 0, 0, 1, 0, 0);
      }
    } else if (it.shape) {
      const rows = SHAPES[it.shape];
      for (let yy = 0; yy < 16; yy++) for (let xx = 0; xx < 16; xx++) {
        const ch = rows[yy][xx];
        if (ch === '.') continue;
        x.fillStyle = ch === 'S' ? '#6b4a2a' : ch === 'K' ? '#5a4a3a' : (it.head || '#888');
        x.fillRect(xx * 2, yy * 2, 2, 2);
      }
    }
    return (iconCache[id] = c.toDataURL());
  }
  function iconHTML(id, size = 30) {
    const it = IT[id];
    if (!it) return '';
    const url = itemIcon(id);
    if (url) return `<img src="${url}" width="${size}" height="${size}" style="image-rendering:pixelated" draggable="false">`;
    return `<span style="font-size:${Math.round(size * 0.8)}px;line-height:1">${it.icon || '❔'}</span>`;
  }

  window.B = B;
  window.BL = BL;
  window.TEX = TEX;
  window.TEX_AVG = TEX_AVG;
  window.ATLAS = atlas;
  window.IT = IT;
  window.RECIPES3D = RECIPES3D;
  window.itemIcon = itemIcon;
  window.iconHTML = iconHTML;
})();
