// Mundo Voxel 3D Infinito con Oclusión Ambiental (AO), Sombras bajo techos/árboles y Luz Cálida de Antorchas
(function () {
  const CW = 16;
  const CH = 64;
  const SEA = 24;

  // Caras: 0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z
  // Cada vértice lleva sus 2 ejes tangentes (uDir, vDir) para calcular Oclusión Ambiental (AO) real de Minecraft
  const FACES = [
    { d: [1, 0, 0], v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
    { d: [-1, 0, 0], v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
    { d: [0, 1, 0], v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
    { d: [0, -1, 0], v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { d: [0, 0, 1], v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { d: [0, 0, -1], v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] }
  ];
  const UV = [[0, 1], [1, 1], [1, 0], [0, 0]];

  class World3D {
    constructor(seed = 202604) {
      this.seed = seed | 0;
      this.dimension = 'overworld'; // 'overworld' | 'nether'
      this.setSeed(this.seed);
      this.chunks = new Map();
      this.edits = new Map();
      this.netherEdits = new Map();
      this.jukeboxes = new Map();
      this.spawnY = 28;
    }

    setDimension(dim) {
      if (this.dimension === dim) return;
      this.dimension = dim;
      for (const c of this.chunks.values()) if (c.mesh && c.mesh.dispose) c.mesh.dispose();
      this.chunks.clear();
      this.jukeboxes.clear();
    }

    activeEdits() {
      return this.dimension === 'nether' ? this.netherEdits : this.edits;
    }

    setSeed(seed) {
      this.seed = seed | 0;
      this.nHeight = new Noise(this.seed + 11);
      this.nDetail = new Noise(this.seed + 29);
      this.nTemp = new Noise(this.seed + 53);
      this.nMoist = new Noise(this.seed + 97);
      this.nCave = new Noise(this.seed + 149);
      this.chunks && this.chunks.clear();
      this.jukeboxes && this.jukeboxes.clear();
    }

    ck(cx, cz) { return cx + ',' + cz; }

    biomeAt(wx, wz) {
      if (Math.hypot(wx, wz) < 34) return 'plains';
      const t = this.nTemp.noise2(wx * 0.0055, wz * 0.0055);
      const m = this.nMoist.noise2(wx * 0.0055, wz * 0.0055);
      if (t > 0.35 && m < 0.1) return 'desert';
      if (t < -0.32) return 'snow';
      if (m > 0.25) return t > 0.0 ? 'birch' : 'spruce';
      return 'plains';
    }

    surfaceHeight(wx, wz) {
      if (wx >= -14 && wx <= 14 && wz >= -32 && wz <= 10) return 26;
      const b = this.biomeAt(wx, wz);
      const base = this.nHeight.fbm2(wx * 0.0085, wz * 0.0085, 4);
      const det = this.nDetail.noise2(wx * 0.035, wz * 0.035) * 2.5;
      let h = 26 + base * 11 + det;
      if (b === 'snow') h += 6 + Math.max(0, base) * 10;
      else if (b === 'desert') h = 25.5 + base * 5 + det * 0.4;
      const dist = Math.hypot(wx, wz + 10);
      if (dist < 32) {
        const k = Math.max(0, (dist - 18) / 14);
        h = 26 * (1 - k) + h * k;
      }
      return Math.max(8, Math.min(CH - 10, Math.round(h)));
    }

    generateChunk(cx, cz) {
      const data = new Uint8Array(CW * CH * CW);
      const idx = (x, y, z) => (y * CW + z) * CW + x;
      const x0 = cx * CW, z0 = cz * CW;
      const heights = new Uint8Array(CW * CW);
      const biomes = new Array(CW * CW);

      if (this.dimension === 'nether') {
        return this.generateNetherChunk(cx, cz);
      }
      for (let lx = 0; lx < CW; lx++) {
        for (let lz = 0; lz < CW; lz++) {
          const wx = x0 + lx, wz = z0 + lz;
          const b = this.biomeAt(wx, wz);
          const h = this.surfaceHeight(wx, wz);
          heights[lz * CW + lx] = h;
          biomes[lz * CW + lx] = b;

          data[idx(lx, 0, lz)] = B.BEDROCK;
          for (let y = 1; y <= h; y++) {
            let id = B.STONE;
            if (y === h) {
              if (h <= SEA + 1) id = B.SAND;
              else if (b === 'desert') id = B.SAND;
              else if (b === 'snow') id = y > 36 ? B.SNOW : B.SNOW_GRASS;
              else id = B.GRASS;
            } else if (y >= h - 3) {
              id = (b === 'desert' || h <= SEA + 1) ? (y < h - 2 ? B.SANDSTONE : B.SAND) : B.DIRT;
            } else {
              const r = hash3(wx, y, wz, this.seed + 701);
              if (y <= 14 && r < 0.014) id = B.DIAMOND_ORE;
              else if (y <= 22 && r < 0.025) id = B.GOLD_ORE;
              else if (y <= 34 && r < 0.055) id = B.IRON_ORE;
              else if (r < 0.08) id = B.COAL_ORE;
              else if (r > 0.965) id = B.GRAVEL;
            }
            if (y > 2 && y < h - 3 && !(wx >= -15 && wx <= 15 && wz >= -34 && wz <= 12)) {
              const cv = this.nCave.noise3(wx * 0.065, y * 0.085, wz * 0.065);
              if (cv > 0.56) id = B.AIR;
            }
            data[idx(lx, y, lz)] = id;
          }
          for (let y = h + 1; y <= SEA; y++) data[idx(lx, y, lz)] = B.WATER;
        }
      }

      for (let lx = 2; lx < CW - 2; lx++) {
        for (let lz = 2; lz < CW - 2; lz++) {
          const wx = x0 + lx, wz = z0 + lz;
          if (wx >= -14 && wx <= 14 && wz >= -32 && wz <= 10) continue;
          const h = heights[lz * CW + lx];
          if (h <= SEA + 1 || h >= CH - 9) continue;
          const b = biomes[lz * CW + lx];
          const top = data[idx(lx, h, lz)];
          const r = hash3(wx, h, wz, this.seed + 303);

          if (b === 'desert' && top === B.SAND) {
            if (r < 0.012) {
              const ch = 2 + (Math.floor(r * 1000) % 2);
              for (let k = 1; k <= ch; k++) data[idx(lx, h + k, lz)] = B.CACTUS;
            }
            continue;
          }

          if (top === B.GRASS || top === B.SNOW_GRASS) {
            const treeProb = (b === 'birch' || b === 'spruce') ? 0.036 : (b === 'snow' ? 0.016 : 0.014);
            if (r < treeProb) {
              const logId = b === 'birch' ? B.BIRCH_LOG : (b === 'spruce' || b === 'snow' ? B.SPRUCE_LOG : B.LOG);
              const leafId = b === 'birch' ? B.BIRCH_LEAVES : (b === 'spruce' || b === 'snow' ? B.SPRUCE_LEAVES : B.LEAVES);
              const th = 4 + (Math.floor(r * 997) % 3);
              for (let k = 1; k <= th; k++) data[idx(lx, h + k, lz)] = logId;
              for (let dy = th - 1; dy <= th + 1; dy++) {
                const rad = dy === th + 1 ? 1 : 2;
                for (let dx = -rad; dx <= rad; dx++) {
                  for (let dz = -rad; dz <= rad; dz++) {
                    if (Math.abs(dx) === rad && Math.abs(dz) === rad && dy > th - 1) continue;
                    const nx = lx + dx, nz = lz + dz, ny = h + dy;
                    if (nx >= 0 && nx < CW && nz >= 0 && nz < CW && ny < CH) {
                      if (data[idx(nx, ny, nz)] === B.AIR) data[idx(nx, ny, nz)] = leafId;
                    }
                  }
                }
              }
            } else if (r > 0.87 && top === B.GRASS) {
              data[idx(lx, h + 1, lz)] = r > 0.975 ? B.POPPY : (r > 0.95 ? B.DANDELION : B.TALLGRASS);
            }
          }
        }
      }

      this.stampLandmarks(data, x0, z0);

      const chunk = { cx, cz, data, mesh: null, dirty: true };
      for (const [k, val] of this.activeEdits()) {
        const [ex, ey, ez] = k.split(',').map(Number);
        if (Math.floor(ex / CW) === cx && Math.floor(ez / CW) === cz && ey >= 0 && ey < CH) {
          const lx = ((ex % CW) + CW) % CW;
          const lz = ((ez % CW) + CW) % CW;
          data[idx(lx, ey, lz)] = val;
          if (val === B.JUKEBOX) this.jukeboxes.set(k, 0);
        }
      }

      this.chunks.set(this.ck(cx, cz), chunk);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nb = this.chunks.get(this.ck(cx + dx, cz + dz));
        if (nb) nb.dirty = true;
      }
      return chunk;
    }

    stampLandmarks(data, x0, z0) {
      const setW = (wx, wy, wz, id) => {
        const lx = wx - x0, lz = wz - z0;
        if (lx < 0 || lx >= CW || lz < 0 || lz >= CW || wy < 0 || wy >= CH) return;
        data[(wy * CW + lz) * CW + lx] = id;
      };
      const fy = 26;

      if (x0 <= 6 && x0 + CW >= -6 && z0 <= 6 && z0 + CW >= -6) {
        for (let wx = -5; wx <= 5; wx++) {
          for (let wz = -5; wz <= 5; wz++) {
            const isDisco = Math.abs(wx) <= 3 && Math.abs(wz) <= 3;
            setW(wx, fy, wz, isDisco ? B.DISCO : B.STONE_BRICK);
            for (let y = fy + 1; y <= fy + 5; y++) setW(wx, y, wz, B.AIR);
          }
        }
        setW(-4, fy + 1, -4, B.TORCH); setW(4, fy + 1, -4, B.TORCH);
        setW(-4, fy + 1, 4, B.TORCH); setW(4, fy + 1, 4, B.TORCH);
        setW(0, fy + 1, -4, B.SHOP);
        setW(2, fy + 1, -4, B.CRAFT);
        setW(4, fy + 1, -2, B.ENCHANT);
        setW(-2, fy + 1, -4, B.CHEST);
      }

      // Primera Aldea Minecraft al Este de la Plaza (x: 18..24, z: -4..2) con casa, ventanas, antorchas y cofre!
      if (x0 <= 25 && x0 + CW >= 17 && z0 <= 3 && z0 + CW >= -5) {
        const vx1 = 18, vx2 = 24, vz1 = -4, vz2 = 2;
        const vy = this.surfaceHeight(21, -1);
        for (let wx = vx1; wx <= vx2; wx++) {
          for (let wz = vz1; wz <= vz2; wz++) {
            const border = wx === vx1 || wx === vx2 || wz === vz1 || wz === vz2;
            const corner = (wx === vx1 || wx === vx2) && (wz === vz1 || wz === vz2);
            setW(wx, vy, wz, B.COBBLE);
            for (let y = vy + 1; y <= vy + 4; y++) {
              if (y === vy + 4) setW(wx, y, wz, B.PLANKS);
              else if (border) {
                if (wx === vx1 && wz === -1 && y <= vy + 2) setW(wx, y, wz, B.AIR); // Puerta mirando a la Plaza
                else if (!corner && y === vy + 2 && (wx === 21 || wz === -1)) setW(wx, y, wz, B.GLASS);
                else setW(wx, y, wz, corner ? B.LOG : B.PLANKS);
              } else {
                setW(wx, y, wz, B.AIR);
              }
            }
          }
        }
        setW(23, vy + 1, 1, B.CHEST);
        setW(17, vy + 2, -2, B.TORCH);
        setW(17, vy + 2, 0, B.TORCH);
      }

      // Circuito Parkour "Obby estilo Roblox" flotando al Sur de la Plaza (x: -4..4, z: 7..38, y: 27..41)
      if (x0 <= 5 && x0 + CW >= -5 && z0 <= 40 && z0 + CW >= 6) {
        const plats = [
          [0, 27, 7, 1, B.DISCO], [0, 28, 9, 1, B.WOOL_PURPLE], [1, 29, 12, 1, B.DISCO],
          [-1, 30, 15, 1, B.GLOW], // Checkpoint 1!
          [1, 32, 18, 1, B.WOOL_PURPLE], [0, 33, 21, 1, B.DISCO], [-2, 34, 24, 1, B.GOLD_ORE],
          [0, 36, 27, 1, B.GLOW],  // Checkpoint 2!
          [2, 37, 30, 1, B.DISCO], [0, 39, 33, 1, B.DIAMOND_ORE],
          [0, 40, 36, 2, B.GOLD_ORE] // Meta Dorada Obby!
        ];
        for (const [px, py, pz, rad, blk] of plats) {
          for (let dx = -rad; dx <= rad; dx++) for (let dz = -rad; dz <= rad; dz++) {
            setW(px + dx, py, pz + dz, blk);
          }
        }
        setW(0, 41, 37, B.CHEST);
        setW(-2, 41, 36, B.TORCH);
        setW(2, 41, 36, B.TORCH);
      }

      // Portal secreto al Nether Fazbear a la izquierda de la Plaza Billie Jean
      if (x0 <= -5 && x0 + CW >= -10 && z0 <= -3 && z0 + CW >= -6) {
        for (let wx = -9; wx <= -6; wx++) { setW(wx, fy, -4, B.OBSIDIAN); setW(wx, fy + 4, -4, B.OBSIDIAN); }
        for (let y = fy + 1; y <= fy + 3; y++) {
          setW(-9, y, -4, B.OBSIDIAN); setW(-6, y, -4, B.OBSIDIAN);
          setW(-8, y, -4, B.PORTAL); setW(-7, y, -4, B.PORTAL);
        }
      }

      if (x0 <= 2 && x0 + CW >= -2 && z0 <= -5 && z0 + CW >= -11) {
        for (let wx = -1; wx <= 1; wx++) {
          for (let wz = -10; wz <= -6; wz++) {
            setW(wx, fy, wz, B.STONE_BRICK);
            for (let y = fy + 1; y <= fy + 4; y++) setW(wx, y, wz, B.AIR);
          }
        }
      }

      if (x0 <= 10 && x0 + CW >= -10 && z0 <= -10 && z0 + CW >= -29) {
        for (let wx = -9; wx <= 9; wx++) {
          for (let wz = -28; wz <= -11; wz++) {
            const border = wx === -9 || wx === 9 || wz === -28 || wz === -11;
            const isStage = wx >= -4 && wx <= 4 && wz <= -24 && wz >= -27;
            setW(wx, fy, wz, isStage ? B.STAGE : B.FAZ_FLOOR);
            for (let y = fy + 1; y <= fy + 5; y++) {
              if (y === fy + 5) {
                setW(wx, y, wz, ((wx === -4 || wx === 4) && (wz === -16 || wz === -22)) ? B.GLOW : B.FAZ_ROOF);
              } else if (border) {
                if (wz === -11 && Math.abs(wx) <= 1 && y <= fy + 2) {
                  setW(wx, y, wz, wx === 0 ? B.FAZ_DOOR_OPEN : B.AIR);
                } else if (wz === -11 && Math.abs(wx) >= 4 && Math.abs(wx) <= 6 && (y === fy + 2 || y === fy + 3)) {
                  setW(wx, y, wz, B.GLASS);
                } else {
                  setW(wx, y, wz, B.FAZ_WALL);
                }
              } else {
                setW(wx, y, wz, B.AIR);
              }
            }
          }
        }
        for (let wx = -4; wx <= 4; wx++) {
          for (let wz = -27; wz <= -25; wz++) setW(wx, fy + 1, wz, B.STAGE);
        }
        setW(-5, fy + 2, -26, B.TORCH); setW(5, fy + 2, -26, B.TORCH);

        for (let wz = -22; wz <= -18; wz++) {
          for (let y = fy + 1; y <= fy + 4; y++) {
            if (!(wz === -20 && y <= fy + 2)) setW(-6, y, wz, B.WOOL_PURPLE);
          }
        }
        setW(-8, fy + 1, -20, B.CHEST);

        for (let wx = 4; wx <= 8; wx++) {
          for (let y = fy + 1; y <= fy + 4; y++) {
            if (!(wx === 6 && y <= fy + 2)) setW(wx, y, -15, B.FAZ_WALL);
          }
        }
        for (let wz = -15; wz <= -12; wz++) {
          for (let y = fy + 1; y <= fy + 4; y++) {
            if (!(wz === -13 && y <= fy + 2)) setW(4, y, wz, B.FAZ_WALL);
          }
        }
        setW(6, fy + 1, -15, B.FAZ_DOOR_OPEN);
        setW(4, fy + 1, -13, B.FAZ_DOOR_OPEN);
        setW(7, fy + 1, -12, B.CHEST);
        setW(7, fy + 2, -14, B.TORCH);
      }
    }

    generateNetherChunk(cx, cz) {
      const data = new Uint8Array(CW * CH * CW);
      const idx = (x, y, z) => (y * CW + z) * CW + x;
      const x0 = cx * CW, z0 = cz * CW;
      for (let lx = 0; lx < CW; lx++) {
        for (let lz = 0; lz < CW; lz++) {
          const wx = x0 + lx, wz = z0 + lz;
          const nearSpawn = Math.hypot(wx, wz) < 8;
          const h = nearSpawn ? 26 : Math.max(12, Math.min(48, Math.round(25 + this.nHeight.fbm2(wx * 0.014, wz * 0.014, 3) * 14)));
          data[idx(lx, 0, lz)] = B.BEDROCK;
          for (let y = 1; y <= h; y++) {
            const r = hash3(wx, y, wz, this.seed + 911);
            let id = B.NETHERRACK;
            if (r < 0.03) id = B.DIAMOND_ORE;
            else if (r < 0.07) id = B.GOLD_ORE;
            else if (r > 0.96) id = B.GLOW;
            data[idx(lx, y, lz)] = id;
          }
          for (let y = h + 1; y <= 21; y++) data[idx(lx, y, lz)] = B.LAVA;
        }
      }
      // Portal de regreso al mundo normal en (0, 27..30, -4)
      const setW = (wx, wy, wz, id) => {
        const lx = wx - x0, lz = wz - z0;
        if (lx >= 0 && lx < CW && lz >= 0 && lz < CW && wy >= 0 && wy < CH) data[idx(lx, wy, lz)] = id;
      };
      if (x0 <= 3 && x0 + CW >= -3 && z0 <= -3 && z0 + CW >= -6) {
        for (let wx = -2; wx <= 1; wx++) { setW(wx, 26, -4, B.OBSIDIAN); setW(wx, 30, -4, B.OBSIDIAN); }
        for (let y = 27; y <= 29; y++) {
          setW(-2, y, -4, B.OBSIDIAN); setW(1, y, -4, B.OBSIDIAN);
          setW(-1, y, -4, B.PORTAL); setW(0, y, -4, B.PORTAL);
        }
      }
      const chunk = { cx, cz, data, mesh: null, dirty: true };
      for (const [k, val] of this.activeEdits()) {
        const [ex, ey, ez] = k.split(',').map(Number);
        if (Math.floor(ex / CW) === cx && Math.floor(ez / CW) === cz && ey >= 0 && ey < CH) {
          data[idx(((ex % CW) + CW) % CW, ey, ((ez % CW) + CW) % CW)] = val;
        }
      }
      this.chunks.set(this.ck(cx, cz), chunk);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nb = this.chunks.get(this.ck(cx + dx, cz + dz));
        if (nb) nb.dirty = true;
      }
      return chunk;
    }

    getChunk(cx, cz, create = false) {
      let c = this.chunks.get(this.ck(cx, cz));
      if (!c && create) c = this.generateChunk(cx, cz);
      return c;
    }

    getBlock(wx, wy, wz) {
      if (wy < 0) return B.BEDROCK;
      if (wy >= CH) return B.AIR;
      const x = Math.floor(wx), y = Math.floor(wy), z = Math.floor(wz);
      const cx = Math.floor(x / CW), cz = Math.floor(z / CW);
      const c = this.chunks.get(this.ck(cx, cz));
      if (!c) return B.AIR;
      const lx = x - cx * CW, lz = z - cz * CW;
      return c.data[(y * CW + lz) * CW + lx];
    }

    setBlock(wx, wy, wz, id, recordEdit = true) {
      const x = Math.floor(wx), y = Math.floor(wy), z = Math.floor(wz);
      if (y < 1 || y >= CH) return false;
      const cx = Math.floor(x / CW), cz = Math.floor(z / CW);
      const c = this.getChunk(cx, cz, true);
      const lx = x - cx * CW, lz = z - cz * CW;
      const i = (y * CW + lz) * CW + lx;
      c.data[i] = id;
      c.dirty = true;

      const key = `${x},${y},${z}`;
      if (recordEdit) this.activeEdits().set(key, id);
      if (id === B.JUKEBOX) this.jukeboxes.set(key, 0);
      else this.jukeboxes.delete(key);

      if (lx === 0) { const n = this.chunks.get(this.ck(cx - 1, cz)); if (n) n.dirty = true; }
      if (lx === CW - 1) { const n = this.chunks.get(this.ck(cx + 1, cz)); if (n) n.dirty = true; }
      if (lz === 0) { const n = this.chunks.get(this.ck(cx, cz - 1)); if (n) n.dirty = true; }
      if (lz === CW - 1) { const n = this.chunks.get(this.ck(cx, cz + 1)); if (n) n.dirty = true; }
      return true;
    }

    isSolid(wx, wy, wz) {
      const id = this.getBlock(wx, wy, wz);
      const d = BL[id];
      return d ? d.solid : false;
    }

    isOpaque(wx, wy, wz) {
      const id = this.getBlock(wx, wy, wz);
      const d = BL[id];
      return d ? d.opaque : false;
    }

    isWater(wx, wy, wz) {
      return this.getBlock(wx, wy, wz) === B.WATER;
    }

    getTopY(wx, wz) {
      const x = Math.floor(wx), z = Math.floor(wz);
      const cx = Math.floor(x / CW), cz = Math.floor(z / CW);
      this.getChunk(cx, cz, true);
      for (let y = CH - 1; y >= 1; y--) {
        const id = this.getBlock(x, y, z);
        if (id !== B.AIR && BL[id] && BL[id].solid) return y + 1;
      }
      return SEA + 1;
    }

    updateChunksAround(px, pz, radius = 4, maxNewPerFrame = 2) {
      const pcx = Math.floor(px / CW), pcz = Math.floor(pz / CW);
      let built = 0;
      for (let r = 0; r <= radius; r++) {
        for (let dx = -r; dx <= r; dx++) {
          for (let dz = -r; dz <= r; dz++) {
            if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
            const key = this.ck(pcx + dx, pcz + dz);
            if (!this.chunks.has(key)) {
              this.generateChunk(pcx + dx, pcz + dz);
              built++;
              if (built >= maxNewPerFrame) return;
            }
          }
        }
      }
      const unloadR = radius + 3;
      for (const [key, c] of this.chunks) {
        if (Math.abs(c.cx - pcx) > unloadR || Math.abs(c.cz - pcz) > unloadR) {
          if (c.mesh && c.mesh.dispose) c.mesh.dispose();
          this.chunks.delete(key);
        }
      }
    }

    // Calcula si un bloque recibe luz directa del cielo (para sombras suaves bajo árboles, cuevas y techos!)
    skyVisibility(wx, wy, wz) {
      let shadow = 0;
      for (let y = wy + 1; y < CH; y++) {
        const id = this.getBlock(wx, y, wz);
        if (id === B.AIR || id === B.WATER) continue;
        const d = BL[id];
        if (!d) continue;
        if (d.opaque) return 0.28; // Bajo techo o cueva: sombra profunda
        if (d.cutout && !d.cross) shadow += 0.22; // Bajo copa de árbol: sombra moteada suave
        if (shadow >= 0.55) return 0.45;
      }
      return 1.0 - shadow;
    }

    // Calcula luz cálida de antorchas, piedra luminosa, pista Billie Jean y bloques tienda cercanos
    blockLightAt(wx, wy, wz) {
      let best = 0;
      for (let dx = -3; dx <= 3; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dz = -3; dz <= 3; dz++) {
            const dist = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
            if (dist > 4) continue;
            const id = this.getBlock(wx + dx, wy + dy, wz + dz);
            const d = BL[id];
            if (d && d.light) {
              const val = Math.max(0, 1.0 - dist * 0.22);
              if (val > best) best = val;
            }
          }
        }
      }
      return best;
    }

    // Oclusión Ambiental (AO) real por vértice de Minecraft (oscurece suavemente esquinas interiores!)
    vertexAO(bx, by, bz, f, vx, vy, vz) {
      const ox = vx === 1 ? 1 : -1;
      const oy = vy === 1 ? 1 : -1;
      const oz = vz === 1 ? 1 : -1;
      let s1 = 0, s2 = 0, cr = 0;
      if (f === 2 || f === 3) {
        const ny = f === 2 ? by + 1 : by - 1;
        s1 = this.isOpaque(bx + ox, ny, bz) ? 1 : 0;
        s2 = this.isOpaque(bx, ny, bz + oz) ? 1 : 0;
        cr = this.isOpaque(bx + ox, ny, bz + oz) ? 1 : 0;
      } else if (f === 0 || f === 1) {
        const nx = f === 0 ? bx + 1 : bx - 1;
        s1 = this.isOpaque(nx, by + oy, bz) ? 1 : 0;
        s2 = this.isOpaque(nx, by, bz + oz) ? 1 : 0;
        cr = this.isOpaque(nx, by + oy, bz + oz) ? 1 : 0;
      } else {
        const nz = f === 4 ? bz + 1 : bz - 1;
        s1 = this.isOpaque(bx + ox, by, nz) ? 1 : 0;
        s2 = this.isOpaque(bx, by + oy, nz) ? 1 : 0;
        cr = this.isOpaque(bx + ox, by + oy, nz) ? 1 : 0;
      }
      const occ = (s1 && s2) ? 3 : (s1 + s2 + cr);
      return 1.0 - occ * 0.20; // 1.0, 0.8, 0.6, 0.4
    }

    // Construye malla con formato de 10 floats por vértice: [x,y,z, u,v, nx,ny,nz, aoSky, torchWave]
    // Empaquetamos: ao (0..1), skyVis (0..1), torchLight (0..1), wave (0 o 1) -> 12 floats:
    // [x, y, z,  u, v,  nx, ny, nz,  ao, skyVis, torchLight, wave]
    buildMeshData(chunk) {
      const opaque = [];
      const cutout = [];
      const water = [];
      const x0 = chunk.cx * CW, z0 = chunk.cz * CW;
      const data = chunk.data;

      // Recolectar emisores de luz en un radio expandido para acelerar el cálculo de luz cálida
      const lights = [];
      for (let wx = x0 - 4; wx < x0 + CW + 4; wx++) {
        for (let wz = z0 - 4; wz < z0 + CW + 4; wz++) {
          for (let y = 1; y < CH; y++) {
            const id = this.getBlock(wx, y, wz);
            if (id !== B.AIR && BL[id] && BL[id].light) {
              lights.push([wx, y, wz, id === B.DISCO ? 0.85 : 1.0]);
            }
          }
        }
      }
      const fastTorch = (wx, wy, wz) => {
        let best = 0;
        for (let i = 0; i < lights.length; i++) {
          const l = lights[i];
          const d = Math.abs(l[0] - wx) + Math.abs(l[1] - wy) + Math.abs(l[2] - wz);
          if (d <= 5) {
            const v = Math.max(0, l[3] * (1.0 - d * 0.18));
            if (v > best) best = v;
          }
        }
        return best;
      };

      const pushQuad = (arr, x, y, z, verts, norm, texId, aos, skyVis, tLight, wave) => {
        const tx = (texId % 16) / 16;
        const ty = Math.floor(texId / 16) / 16;
        const eps = 0.0012;
        const s = 1 / 16 - eps * 2;
        const u0 = tx + eps, v0 = ty + eps;
        // Voltear diagonal del quad según AO para evitar artefactos triangulares (truco oficial de Minecraft!)
        const idxOrder = (aos[0] + aos[2] > aos[1] + aos[3]) ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0];
        for (const k of idxOrder) {
          const vv = verts[k];
          const uv = UV[k];
          arr.push(
            x + vv[0], y + vv[1], z + vv[2],
            u0 + uv[0] * s, v0 + uv[1] * s,
            norm[0], norm[1], norm[2],
            aos[k], skyVis, tLight, wave
          );
        }
      };

      for (let y = 0; y < CH; y++) {
        for (let lz = 0; lz < CW; lz++) {
          for (let lx = 0; lx < CW; lx++) {
            const id = data[(y * CW + lz) * CW + lx];
            if (id === B.AIR) continue;
            const def = BL[id];
            if (!def || !def.faceTex) continue;
            const wx = x0 + lx, wz = z0 + lz;
            const isLeaf = id === B.LEAVES || id === B.BIRCH_LEAVES || id === B.SPRUCE_LEAVES;

            if (def.cross) {
              const t = def.faceTex[0];
              const skyV = def.light ? 1.0 : this.skyVisibility(wx, y, wz);
              const tL = def.light ? 1.25 : fastTorch(wx, y, wz);
              const wave = def.light ? 0.0 : 1.0; // Hierba y flores se mecen con el viento!
              const p1 = [[0.15, 0, 0.15], [0.85, 0, 0.85], [0.85, 1, 0.85], [0.15, 1, 0.15]];
              const p2 = [[0.85, 0, 0.15], [0.15, 0, 0.85], [0.15, 1, 0.85], [0.85, 1, 0.15]];
              const ones = [0.88, 0.88, 1.0, 1.0];
              pushQuad(cutout, wx, y, wz, p1, [0, 1, 0], t, ones, skyV, tL, wave);
              pushQuad(cutout, wx, y, wz, [p1[1], p1[0], p1[3], p1[2]], [0, 1, 0], t, ones, skyV, tL, wave);
              pushQuad(cutout, wx, y, wz, p2, [0, 1, 0], t, ones, skyV, tL, wave);
              pushQuad(cutout, wx, y, wz, [p2[1], p2[0], p2[3], p2[2]], [0, 1, 0], t, ones, skyV, tL, wave);
              continue;
            }

            const targetArr = def.liquid ? water : (def.cutout ? cutout : opaque);
            for (let f = 0; f < 6; f++) {
              const fc = FACES[f];
              const nx = wx + fc.d[0], ny = y + fc.d[1], nz = wz + fc.d[2];
              const nbId = this.getBlock(nx, ny, nz);
              const nb = BL[nbId];
              if (def.liquid) {
                if (nbId === B.WATER || (nb && nb.opaque)) continue;
              } else if (def.cullSelf) {
                if (nbId === id || (nb && nb.opaque)) continue;
              } else {
                if (nb && nb.opaque) continue;
              }

              let verts = fc.v;
              if (def.liquid && f === 2) {
                verts = [[0, 0.88, 1], [1, 0.88, 1], [1, 0.88, 0], [0, 0.88, 0]];
              }
              const aos = def.light || def.liquid
                ? [1, 1, 1, 1]
                : verts.map(v => this.vertexAO(wx, y, wz, f, v[0], v[1], v[2]));
              const skyV = def.light ? 1.0 : this.skyVisibility(nx, ny, nz);
              const tL = def.light ? 1.25 : fastTorch(nx, ny, nz);
              const wave = isLeaf ? 0.55 : 0.0;
              pushQuad(targetArr, wx, y, wz, verts, fc.d, def.faceTex[f], aos, skyV, tL, wave);
            }
          }
        }
      }
      return {
        opaque: new Float32Array(opaque),
        cutout: new Float32Array(cutout),
        water: new Float32Array(water)
      };
    }

    raycast(ox, oy, oz, dx, dy, dz, maxDist = 5.5) {
      let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
      const stepX = dx > 0 ? 1 : -1;
      const stepY = dy > 0 ? 1 : -1;
      const stepZ = dz > 0 ? 1 : -1;
      const tDeltaX = dx !== 0 ? Math.abs(1 / dx) : 1e9;
      const tDeltaY = dy !== 0 ? Math.abs(1 / dy) : 1e9;
      const tDeltaZ = dz !== 0 ? Math.abs(1 / dz) : 1e9;
      let tMaxX = dx !== 0 ? ((dx > 0 ? x + 1 - ox : ox - x) * tDeltaX) : 1e9;
      let tMaxY = dy !== 0 ? ((dy > 0 ? y + 1 - oy : oy - y) * tDeltaY) : 1e9;
      let tMaxZ = dz !== 0 ? ((dz > 0 ? z + 1 - oz : oz - z) * tDeltaZ) : 1e9;

      let nx = 0, ny = 0, nz = 0;
      let dist = 0;
      while (dist <= maxDist) {
        const id = this.getBlock(x, y, z);
        if (id !== B.AIR && id !== B.WATER) {
          return { x, y, z, nx, ny, nz, id, dist };
        }
        if (tMaxX < tMaxY && tMaxX < tMaxZ) {
          dist = tMaxX; tMaxX += tDeltaX; x += stepX; nx = -stepX; ny = 0; nz = 0;
        } else if (tMaxY < tMaxZ) {
          dist = tMaxY; tMaxY += tDeltaY; y += stepY; nx = 0; ny = -stepY; nz = 0;
        } else {
          dist = tMaxZ; tMaxZ += tDeltaZ; z += stepZ; nx = 0; ny = 0; nz = -stepZ;
        }
      }
      return null;
    }

    exportEdits() {
      const out = [];
      for (const [k, v] of this.edits) out.push([k, v]);
      return out;
    }

    importEdits(arr) {
      this.edits.clear();
      this.jukeboxes.clear();
      if (Array.isArray(arr)) {
        for (const [k, v] of arr) this.edits.set(k, v);
      }
      this.chunks.clear();
    }
  }

  window.CHUNK_W = CW;
  window.CHUNK_H = CH;
  window.SEA_LEVEL = SEA;
  window.World3D = World3D;
})();
