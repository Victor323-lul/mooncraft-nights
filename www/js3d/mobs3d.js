// Todos los 17 Animales y Mascotas Domables de Minecraft en 3D + Animatrónicos FNAF en 3D
(function () {
  const ANIMAL_DEFS = {
    cow: {
      name: 'Vaca', hp: 20, speed: 1.6, size: 0.7, biomes: ['plains', 'birch'],
      drops: [['raw_beef', 2], ['leather', 1]], milkable: true,
      col: [0.36, 0.24, 0.16], accent: [0.92, 0.92, 0.90], snout: [0.75, 0.65, 0.65],
      body: [0.75, 0.72, 1.25], head: [0.55, 0.55, 0.52], legH: 0.62
    },
    pig: {
      name: 'Cerdo', hp: 20, speed: 1.8, size: 0.65, biomes: ['plains', 'birch'],
      drops: [['raw_pork', 2]],
      col: [0.95, 0.64, 0.68], accent: [0.85, 0.50, 0.56], snout: [0.98, 0.72, 0.76],
      body: [0.68, 0.58, 1.05], head: [0.52, 0.50, 0.52], legH: 0.42
    },
    sheep: {
      name: 'Oveja', hp: 16, speed: 1.7, size: 0.65, biomes: ['plains', 'snow'],
      drops: [['wool', 2], ['raw_mutton', 2]], shearable: true,
      col: [0.95, 0.95, 0.94], accent: [0.85, 0.72, 0.62], snout: [0.88, 0.74, 0.64],
      body: [0.72, 0.68, 1.10], head: [0.46, 0.46, 0.50], legH: 0.55
    },
    chicken: {
      name: 'Gallina', hp: 8, speed: 2.1, size: 0.4, biomes: ['plains', 'birch', 'spruce'],
      drops: [['raw_chicken', 1], ['feather', 2]], laysEgg: true,
      col: [0.96, 0.96, 0.96], accent: [0.95, 0.72, 0.15], snout: [0.92, 0.18, 0.18],
      body: [0.42, 0.38, 0.52], head: [0.28, 0.34, 0.28], legH: 0.28, bird: true
    },
    rabbit: {
      name: 'Conejo', hp: 6, speed: 2.8, size: 0.35, biomes: ['plains', 'desert', 'snow'],
      drops: [['raw_rabbit', 1], ['rabbit_hide', 1]], hopper: true,
      col: [0.72, 0.58, 0.44], accent: [0.95, 0.92, 0.88], snout: [0.95, 0.65, 0.70],
      body: [0.34, 0.28, 0.44], head: [0.28, 0.26, 0.30], legH: 0.18, ears: 0.26
    },
    horse: {
      name: 'Caballo', hp: 35, speed: 3.4, size: 0.85, biomes: ['plains'],
      drops: [['leather', 2]], tameFood: ['apple'], rideable: true,
      col: [0.58, 0.34, 0.16], accent: [0.22, 0.12, 0.06], snout: [0.45, 0.26, 0.14],
      body: [0.74, 0.78, 1.50], head: [0.44, 0.56, 0.68], legH: 0.92, tallNeck: true
    },
    llama: {
      name: 'Llama', hp: 30, speed: 2.2, size: 0.78, biomes: ['snow', 'desert', 'plains'],
      drops: [['leather', 2], ['wool', 1]], tameFood: ['apple', 'seeds'], spits: true,
      col: [0.88, 0.80, 0.65], accent: [0.68, 0.56, 0.42], snout: [0.75, 0.66, 0.52],
      body: [0.68, 0.72, 1.25], head: [0.42, 0.50, 0.48], legH: 0.82, tallNeck: true, ears: 0.22
    },
    goat: {
      name: 'Cabra', hp: 20, speed: 2.3, size: 0.6, biomes: ['snow'],
      drops: [['raw_mutton', 2]], milkable: true, hopper: true,
      col: [0.92, 0.91, 0.88], accent: [0.42, 0.36, 0.32], snout: [0.84, 0.80, 0.76],
      body: [0.56, 0.58, 0.96], head: [0.38, 0.42, 0.46], legH: 0.55, horns: true
    },
    fox: {
      name: 'Zorro', hp: 18, speed: 3.1, size: 0.5, biomes: ['spruce', 'snow', 'birch'],
      drops: [['raw_chicken', 1]], tameFood: ['raw_chicken', 'raw_beef'], attacksEnemies: true,
      col: [0.92, 0.46, 0.14], accent: [0.96, 0.96, 0.95], snout: [0.16, 0.14, 0.14],
      body: [0.44, 0.36, 0.78], head: [0.42, 0.34, 0.42], legH: 0.28, tail: 0.55, ears: 0.16
    },
    panda: {
      name: 'Panda', hp: 30, speed: 1.5, size: 0.8, biomes: ['birch', 'plains'],
      drops: [['wool', 2]],
      col: [0.96, 0.96, 0.96], accent: [0.12, 0.12, 0.14], snout: [0.15, 0.15, 0.15],
      body: [0.88, 0.74, 1.18], head: [0.64, 0.56, 0.56], legH: 0.44, panda: true
    },
    turtle: {
      name: 'Tortuga', hp: 30, speed: 1.0, size: 0.65, biomes: ['desert', 'plains'], nearWater: true,
      drops: [['raw_fish', 1]],
      col: [0.22, 0.60, 0.28], accent: [0.76, 0.72, 0.42], snout: [0.26, 0.68, 0.32],
      body: [0.76, 0.30, 0.90], head: [0.32, 0.24, 0.34], legH: 0.14
    },
    frog: {
      name: 'Rana', hp: 10, speed: 2.2, size: 0.35, biomes: ['plains', 'birch'], nearWater: true, hopper: true,
      drops: [['seeds', 1]],
      col: [0.78, 0.48, 0.18], accent: [0.92, 0.76, 0.44], snout: [0.82, 0.54, 0.22],
      body: [0.42, 0.24, 0.42], head: [0.38, 0.20, 0.32], legH: 0.12
    },
    axolotl: {
      name: 'Ajolote', hp: 18, speed: 2.4, size: 0.45, biomes: ['plains', 'desert', 'birch', 'spruce'],
      swimmer: true, tameFood: ['raw_fish'], healsOwner: true,
      drops: [['raw_fish', 1]],
      col: [0.98, 0.66, 0.80], accent: [0.92, 0.28, 0.56], snout: [0.99, 0.74, 0.86],
      body: [0.36, 0.22, 0.66], head: [0.38, 0.26, 0.32], legH: 0.12, tail: 0.42, gills: true
    },
    bee: {
      name: 'Abeja', hp: 10, speed: 2.6, size: 0.38, biomes: ['plains', 'birch'],
      flyer: true, givesHoney: true,
      drops: [['honey', 1]],
      col: [0.96, 0.78, 0.12], accent: [0.16, 0.14, 0.12], snout: [0.82, 0.92, 0.98],
      body: [0.42, 0.38, 0.56], head: [0.0, 0.0, 0.0], legH: 0.0, bee: true
    },
    parrot: {
      name: 'Loro', hp: 10, speed: 3.0, size: 0.35, biomes: ['birch', 'plains'],
      flyer: true, tameFood: ['seeds'], warnsOwner: true,
      drops: [['feather', 2]],
      col: [0.90, 0.18, 0.18], accent: [0.16, 0.54, 0.95], snout: [0.96, 0.84, 0.15],
      body: [0.28, 0.38, 0.32], head: [0.26, 0.28, 0.26], legH: 0.16, bird: true
    },
    cat: {
      name: 'Gato', hp: 18, speed: 2.9, size: 0.45, biomes: ['plains', 'birch'],
      tameFood: ['raw_fish'], scaresFoxy: true,
      drops: [['wool', 1]],
      col: [0.92, 0.64, 0.28], accent: [0.96, 0.92, 0.86], snout: [0.96, 0.72, 0.72],
      body: [0.36, 0.34, 0.68], head: [0.34, 0.30, 0.32], legH: 0.30, tail: 0.48, ears: 0.12
    },
    wolf: {
      name: 'Lobo', hp: 24, speed: 3.1, size: 0.55, biomes: ['spruce', 'plains', 'snow'],
      tameFood: ['bone'], attacksEnemies: true,
      drops: [['bone', 1]],
      col: [0.82, 0.82, 0.84], accent: [0.55, 0.55, 0.58], snout: [0.20, 0.20, 0.22],
      body: [0.48, 0.46, 0.84], head: [0.44, 0.42, 0.42], legH: 0.42, tail: 0.46, ears: 0.16
    },
    villager: {
      name: 'Aldeano Comerciante', hp: 40, speed: 1.4, size: 0.65, biomes: ['plains'],
      trader: true, drops: [['gold', 1]],
      col: [0.52, 0.34, 0.20], accent: [0.16, 0.64, 0.36], snout: [0.86, 0.68, 0.56],
      body: [0.58, 0.90, 0.40], head: [0.48, 0.54, 0.48], legH: 0.56, villager: true
    }
  };

  const FNAF_DEFS = {
    freddy: { name: 'Freddy Fazbear', hp: 85, speed: 2.9, dmg: 14, bounty: 24, scale: 1.05, body: [0.52, 0.30, 0.12], belly: [0.76, 0.54, 0.24], eye: [0.25, 0.82, 1.0] },
    bonnie: { name: 'Bonnie', hp: 75, speed: 3.2, dmg: 13, bounty: 20, scale: 1.05, body: [0.38, 0.18, 0.72], belly: [0.64, 0.52, 0.88], eye: [0.96, 0.24, 0.38] },
    chica: { name: 'Chica', hp: 75, speed: 3.0, dmg: 13, bounty: 20, scale: 1.02, body: [0.92, 0.76, 0.12], belly: [0.96, 0.96, 0.96], eye: [0.90, 0.28, 0.88] },
    foxy: { name: 'Foxy el Pirata', hp: 65, speed: 4.3, dmg: 16, bounty: 26, scale: 1.05, body: [0.74, 0.16, 0.16], belly: [0.86, 0.48, 0.18], eye: [1.0, 0.85, 0.18] },
    golden_freddy: { name: 'Golden Freddy', hp: 220, speed: 3.4, dmg: 22, bounty: 75, scale: 1.38, isBoss: true, body: [0.98, 0.82, 0.16], belly: [1.0, 0.92, 0.46], eye: [1.0, 1.0, 1.0] },
    springtrap: { name: 'Springtrap', hp: 280, speed: 3.7, dmg: 25, bounty: 95, scale: 1.25, isBoss: true, body: [0.40, 0.48, 0.14], belly: [0.56, 0.62, 0.24], eye: [0.88, 0.94, 0.98] },
    puppet: { name: 'The Puppet', hp: 240, speed: 4.4, dmg: 24, bounty: 120, scale: 1.35, isBoss: true, body: [0.06, 0.06, 0.08], belly: [0.92, 0.92, 0.95], eye: [0.95, 0.20, 0.95] },
    nightmare_fredbear: { name: 'Nightmare Fredbear', hp: 520, speed: 3.6, dmg: 32, bounty: 350, scale: 1.65, isBoss: true, body: [0.78, 0.60, 0.10], belly: [0.52, 0.14, 0.48], eye: [1.0, 0.12, 0.12] },
    mecha_dragon: { name: 'Mecha-Freddy Dragón', hp: 700, speed: 6.0, dmg: 28, bounty: 600, scale: 1.9, isBoss: true, flyer: true, body: [0.16, 0.14, 0.22], belly: [0.68, 0.18, 0.92], eye: [1.0, 0.16, 0.32] }
  };

  // Dibuja cualquier animal de Minecraft con cajas 3D animadas + sombra de contacto
  function drawAnimal3D(r, m, time, sun) {
    const d = ANIMAL_DEFS[m.kind];
    if (!d) return;
    if (!d.flyer && !d.swimmer && r.addShadow) r.addShadow(m.x, m.y, m.z, d.size * 0.72);
    const yaw = m.yaw + (m.partyDancing ? Math.sin(time * 8 + m.seed) * 0.5 : 0);
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const sc = m.isBaby ? 0.55 : 1.0;
    const partyHop = m.partyDancing ? Math.abs(Math.sin(time * 9 + m.seed)) * 0.35 : 0;
    const put = (lx, ly, lz, sx, sy, sz, col, em = false) => {
      const wx = m.x + (lx * cos + lz * sin) * sc;
      const wz = m.z + (-lx * sin + lz * cos) * sc;
      r.addBox(wx, m.y + ly * sc + partyHop, wz, sx * sc, sy * sc, sz * sc, col, yaw, 1, em, sun);
    };

    const flash = m.hurtTimer > 0;
    const col = flash ? [1, 0.25, 0.25] : (m.sheared ? d.accent : d.col);
    const acc = flash ? [1, 0.4, 0.4] : d.accent;
    const swing = m.moving ? Math.sin(time * 9 + m.seed) * 0.14 : 0;

    if (d.bee) {
      // Abeja cúbica icónica de Minecraft con rayas y alas batiendo
      const hover = Math.sin(time * 8 + m.seed) * 0.1;
      put(0, 0.45 + hover, 0, 0.44, 0.40, 0.56, col);
      put(0, 0.45 + hover, -0.05, 0.46, 0.42, 0.14, acc);
      put(0, 0.45 + hover, 0.14, 0.46, 0.42, 0.12, acc);
      put(-0.12, 0.48 + hover, -0.29, 0.08, 0.10, 0.04, [0.1, 0.7, 0.9], true);
      put(0.12, 0.48 + hover, -0.29, 0.08, 0.10, 0.04, [0.1, 0.7, 0.9], true);
      const wingY = 0.68 + hover + Math.sin(time * 36) * 0.08;
      put(-0.32, wingY, 0, 0.32, 0.04, 0.28, d.snout);
      put(0.32, wingY, 0, 0.32, 0.04, 0.28, d.snout);
      return;
    }

    if (d.villager) {
      // Aldeano estilo Minecraft con túnica, cinturón esmeralda y nariz grande!
      put(-0.14, 0.32, swing, 0.22, 0.64, 0.22, col);
      put(0.14, 0.32, -swing, 0.22, 0.64, 0.22, col);
      put(0, 0.96, 0, 0.58, 0.76, 0.36, col);
      put(0, 0.86, -0.19, 0.56, 0.14, 0.04, acc, true);
      put(0, 1.02, -0.22, 0.56, 0.22, 0.18, col); // Brazos cruzados
      put(0, 1.62, 0, 0.48, 0.54, 0.48, d.snout);
      put(0, 1.54, -0.30, 0.14, 0.24, 0.16, d.snout); // Nariz icónica
      put(-0.12, 1.68, -0.25, 0.08, 0.08, 0.03, [0.12, 0.56, 0.22]);
      put(0.12, 1.68, -0.25, 0.08, 0.08, 0.03, [0.12, 0.56, 0.22]);
      return;
    }

    const [bw, bh, bl] = d.body;
    const [hw, hh, hl] = d.head;
    const lh = d.legH;
    const by = lh + bh * 0.5;

    // Cuerpo
    put(0, by, 0, bw, bh, bl, col);
    if (d.panda) {
      put(0, by, -bl * 0.22, bw + 0.03, bh + 0.02, bl * 0.32, acc);
    }

    // Patas
    if (lh > 0.05) {
      const lw = Math.min(0.24, bw * 0.32);
      const ox = bw * 0.32, oz = bl * 0.34;
      const legCol = d.panda || d.bird ? acc : col;
      if (d.bird) {
        put(-ox * 0.6, lh * 0.5, swing, lw * 0.6, lh, lw * 0.6, legCol);
        put(ox * 0.6, lh * 0.5, -swing, lw * 0.6, lh, lw * 0.6, legCol);
        // Alas
        const flap = m.flying ? Math.sin(time * 24) * 0.22 : 0;
        put(-bw * 0.58, by + flap, 0, 0.10, bh * 0.7, bl * 0.7, acc);
        put(bw * 0.58, by + flap, 0, 0.10, bh * 0.7, bl * 0.7, acc);
      } else {
        put(-ox, lh * 0.5, -oz + swing, lw, lh, lw, legCol);
        put(ox, lh * 0.5, -oz - swing, lw, lh, lw, legCol);
        put(-ox, lh * 0.5, oz - swing, lw, lh, lw, legCol);
        put(ox, lh * 0.5, oz + swing, lw, lh, lw, legCol);
        // Pezuñas realistas para caballos
        if (m.kind === 'horse') {
          const hoof = [0.12, 0.09, 0.08];
          put(-ox, 0.08, -oz + swing, lw + 0.02, 0.16, lw + 0.03, hoof);
          put(ox, 0.08, -oz - swing, lw + 0.02, 0.16, lw + 0.03, hoof);
          put(-ox, 0.08, oz - swing, lw + 0.02, 0.16, lw + 0.03, hoof);
          put(ox, 0.08, oz + swing, lw + 0.02, 0.16, lw + 0.03, hoof);
        }
      }
    }

    // Cuello alto (Caballo / Llama)
    let hy = by + bh * 0.25;
    let hz = -bl * 0.5 - hl * 0.35;
    if (d.tallNeck) {
      put(0, by + bh * 0.55, -bl * 0.42, bw * 0.48, 0.62, 0.38, col);
      hy = by + bh * 0.85;
      hz = -bl * 0.48;
      // Crin realista y cola fluida + silla de montar con estribos y riendas si está domado
      if (m.kind === 'horse') {
        put(0, by + bh * 0.62, -bl * 0.22, 0.12, 0.66, 0.14, acc); // Crin
        const tailSway = Math.sin(time * 4 + m.seed) * 0.08;
        put(tailSway, by - 0.05, bl * 0.56, 0.14, 0.58, 0.14, acc); // Cola larga
        if (m.tamed) {
          const leather = [0.38, 0.18, 0.08];
          const metal = [0.76, 0.78, 0.84];
          put(0, by + bh * 0.52, 0.04, bw + 0.06, 0.10, 0.62, leather); // Silla de montar
          put(0, by + bh * 0.60, 0.30, bw * 0.75, 0.12, 0.12, leather); // Respaldo silla
          put(-bw * 0.54, by + 0.06, 0.04, 0.05, 0.52, 0.06, leather); // Correa izq
          put(bw * 0.54, by + 0.06, 0.04, 0.05, 0.52, 0.06, leather);  // Correa der
          put(-bw * 0.54, by - 0.22, 0.04, 0.08, 0.12, 0.12, metal);   // Estribo izq
          put(bw * 0.54, by - 0.22, 0.04, 0.08, 0.12, 0.12, metal);    // Estribo der
          // Brida y riendas
          put(0, hy - 0.06, hz - hl * 0.25, hw + 0.05, 0.08, 0.10, leather);
          put(-hw * 0.52, by + bh * 0.58, -bl * 0.26, 0.04, 0.05, 0.65, leather);
          put(hw * 0.52, by + bh * 0.58, -bl * 0.26, 0.04, 0.05, 0.65, leather);
        }
      }
    }

    // Cabeza
    put(0, hy, hz, hw, hh, hl, d.sheep ? acc : col);
    // Ojos
    const eyeCol = [0.08, 0.08, 0.08];
    put(-hw * 0.28, hy + hh * 0.1, hz - hl * 0.51, 0.08, 0.08, 0.04, eyeCol);
    put(hw * 0.28, hy + hh * 0.1, hz - hl * 0.51, 0.08, 0.08, 0.04, eyeCol);
    // Hocico / Pico
    put(0, hy - hh * 0.12, hz - hl * 0.58, hw * 0.48, hh * 0.34, 0.16, d.snout);

    // Orejas / Cuernos / Branquias de Ajolote
    if (d.ears) {
      put(-hw * 0.32, hy + hh * 0.5 + d.ears * 0.5, hz, 0.12, d.ears, 0.12, acc);
      put(hw * 0.32, hy + hh * 0.5 + d.ears * 0.5, hz, 0.12, d.ears, 0.12, acc);
    }
    if (d.horns) {
      put(-hw * 0.25, hy + hh * 0.62, hz + 0.05, 0.08, 0.28, 0.08, acc);
      put(hw * 0.25, hy + hh * 0.62, hz + 0.05, 0.08, 0.28, 0.08, acc);
    }
    if (d.gills) {
      put(-hw * 0.62, hy + 0.02, hz, 0.18, 0.24, 0.06, acc);
      put(hw * 0.62, hy + 0.02, hz, 0.18, 0.24, 0.06, acc);
    }
    if (d.tail) {
      put(0, by + 0.05, bl * 0.5 + d.tail * 0.4, 0.16, 0.16, d.tail, acc);
    }

    // Collar rojo brillante si está DOMADO (como el lobo/gato de Minecraft!)
    if (m.tamed) {
      put(0, hy - hh * 0.36, hz + hl * 0.32, hw + 0.06, 0.11, hl * 0.5, [0.95, 0.15, 0.18], true);
    }
  }

  // Dibuja Animatrónicos FNAF en 3D (Freddy, Bonnie, Chica, Foxy, Golden Freddy) + sombra de contacto
  function drawAnimatronic3D(r, e, time, sun) {
    const d = FNAF_DEFS[e.kind];
    if (!d) return;
    const sc = d.scale;
    if (r.addShadow) r.addShadow(e.x, e.y, e.z, 0.58 * sc);
    const yaw = e.yaw;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const put = (lx, ly, lz, sx, sy, sz, col, em = false) => {
      const wx = e.x + (lx * cos + lz * sin) * sc;
      const wz = e.z + (-lx * sin + lz * cos) * sc;
      r.addBox(wx, e.y + ly * sc, wz, sx * sc, sy * sc, sz * sc, col, yaw, 1, em, sun);
    };

    const flash = e.hurtTimer > 0;
    const body = flash ? [1, 0.25, 0.25] : d.body;
    const belly = flash ? [1, 0.45, 0.45] : d.belly;
    const swing = Math.sin(time * 8 + e.seed) * 0.18;

    // Piernas endosqueleto + carcasa
    put(-0.22, 0.38, swing, 0.28, 0.76, 0.28, body);
    put(0.22, 0.38, -swing, 0.28, 0.76, 0.28, body);
    // Torso y pancita
    put(0, 1.15, 0, 0.76, 0.82, 0.44, body);
    put(0, 1.12, -0.23, 0.48, 0.56, 0.05, belly);
    // Corbatín de Freddy/Bonnie
    if (e.kind === 'freddy' || e.kind === 'golden_freddy') put(0, 1.44, -0.25, 0.26, 0.11, 0.06, [0.06, 0.06, 0.08]);
    if (e.kind === 'bonnie') put(0, 1.44, -0.25, 0.26, 0.11, 0.06, [0.92, 0.14, 0.18]);
    // Brazos (Foxy con garfio plateado!)
    put(-0.52, 1.15, -swing * 0.8, 0.24, 0.74, 0.24, body);
    put(0.52, 1.15, swing * 0.8, 0.24, 0.74, 0.24, body);
    if (e.kind === 'foxy') put(0.52, 0.70, swing * 0.8 - 0.12, 0.14, 0.24, 0.24, [0.88, 0.90, 0.94]);

    // Cabeza
    put(0, 1.88, 0, 0.62, 0.58, 0.56, body);
    // Ojos brillantes en la oscuridad FNAF!
    const eyeCol = e.stunTimer > 0 ? [0.35, 0.9, 1] : d.eye;
    put(-0.15, 1.94, -0.29, 0.14, 0.14, 0.04, [0.05, 0.05, 0.06]);
    put(0.15, 1.94, -0.29, 0.14, 0.14, 0.04, [0.05, 0.05, 0.06]);
    if (e.kind !== 'foxy') put(-0.15, 1.94, -0.31, 0.07, 0.07, 0.03, eyeCol, true);
    put(0.15, 1.94, -0.31, 0.07, 0.07, 0.03, eyeCol, true);

    // Rasgos únicos (sombrero de copa, orejas de conejo, pico de Chica, parche de Foxy)
    if (e.kind === 'freddy' || e.kind === 'golden_freddy' || e.kind === 'nightmare_fredbear') {
      put(-0.34, 2.22, 0, 0.18, 0.18, 0.14, body);
      put(0.34, 2.22, 0, 0.18, 0.18, 0.14, body);
      const hatCol = e.kind === 'nightmare_fredbear' ? [0.55, 0.12, 0.65] : [0.08, 0.08, 0.10];
      put(0, 2.20, 0, 0.42, 0.07, 0.42, hatCol);
      put(0, 2.38, 0, 0.28, 0.30, 0.28, hatCol);
      if (e.kind === 'nightmare_fredbear') {
        // Dientes terroríficos en la panza de Nightmare Fredbear!
        put(0, 1.05, -0.26, 0.42, 0.12, 0.06, [0.96, 0.96, 0.96], true);
      }
    } else if (e.kind === 'bonnie') {
      put(-0.18, 2.48, 0, 0.16, 0.60, 0.14, body);
      put(0.18, 2.48, 0, 0.16, 0.60, 0.14, body);
    } else if (e.kind === 'chica') {
      put(0, 1.78, -0.36, 0.26, 0.18, 0.24, [0.98, 0.56, 0.10]);
    } else if (e.kind === 'foxy') {
      put(-0.32, 2.24, 0, 0.18, 0.24, 0.14, body);
      put(0.32, 2.24, 0, 0.18, 0.24, 0.14, body);
      put(0, 1.78, -0.36, 0.32, 0.20, 0.26, body);
    } else if (e.kind === 'springtrap') {
      // Orejas largas de conejo animatrónico (una rota/doblada)
      put(-0.18, 2.48, 0, 0.16, 0.58, 0.14, body);
      put(0.18, 2.34, 0, 0.16, 0.32, 0.14, body);
      put(0, 1.15, -0.25, 0.22, 0.16, 0.05, [0.16, 0.18, 0.12]);
    } else if (e.kind === 'puppet') {
      // Máscara blanca icónica con mejillas rojas y lágrimas moradas
      put(0, 1.88, -0.28, 0.54, 0.54, 0.08, [0.96, 0.96, 0.98]);
      put(-0.18, 1.82, -0.33, 0.10, 0.10, 0.03, [0.92, 0.16, 0.18]);
      put(0.18, 1.82, -0.33, 0.10, 0.10, 0.03, [0.92, 0.16, 0.18]);
      put(-0.14, 1.80, -0.33, 0.06, 0.18, 0.03, [0.65, 0.20, 0.92], true);
      put(0.14, 1.80, -0.33, 0.06, 0.18, 0.03, [0.65, 0.20, 0.92], true);
      // Rayas blancas en brazos y piernas
      put(-0.52, 1.0, 0, 0.26, 0.08, 0.26, [0.95, 0.95, 0.95]);
      put(0.52, 1.0, 0, 0.26, 0.08, 0.26, [0.95, 0.95, 0.95]);
    } else if (e.kind === 'mecha_dragon') {
      // Alas mecánicas gigantes batiendo + sombrero de copa + cola dragón luminosa!
      const flap = Math.sin(time * 8) * 0.45;
      put(-1.35, 1.45 + flap, 0.1, 1.55, 0.12, 0.85, [0.22, 0.16, 0.34]);
      put(1.35, 1.45 + flap, 0.1, 1.55, 0.12, 0.85, [0.22, 0.16, 0.34]);
      put(-1.90, 1.50 + flap * 1.4, 0.1, 0.75, 0.10, 0.55, [0.85, 0.22, 0.95], true);
      put(1.90, 1.50 + flap * 1.4, 0.1, 0.75, 0.10, 0.55, [0.85, 0.22, 0.95], true);
      put(0, 1.05, 0.95, 0.32, 0.30, 1.50, [0.18, 0.16, 0.25]);
      put(0, 1.10, 1.75, 0.24, 0.24, 0.36, [1.0, 0.35, 0.15], true); // Propulsor de cola!
      put(0, 2.25, 0, 0.48, 0.08, 0.48, [0.06, 0.06, 0.08]);
      put(0, 2.45, 0, 0.32, 0.32, 0.32, [0.06, 0.06, 0.08]);
    }
  }

  // Mascotas de la tienda Roblox en 3D (Bubbles, Carl el Cupcake, Mini-Freddy)
  function drawShopPet3D(r, petType, x, y, z, time, sun) {
    const bob = Math.sin(time * 6) * 0.12;
    if (petType === 'bubbles') {
      r.addBox(x, y + 0.4 + bob, z, 0.42, 0.42, 0.42, [0.46, 0.24, 0.10], time, 1, false, sun);
      r.addBox(x, y + 0.16 + bob, z, 0.36, 0.28, 0.32, [0.90, 0.16, 0.18], time, 1, false, sun);
    } else if (petType === 'cupcake') {
      r.addBox(x, y + 0.26 + bob, z, 0.36, 0.26, 0.36, [0.85, 0.52, 0.12], time, 1, false, sun);
      r.addBox(x, y + 0.46 + bob, z, 0.44, 0.24, 0.44, [0.96, 0.45, 0.72], time, 1, false, sun);
      r.addBox(x, y + 0.68 + bob, z, 0.08, 0.22, 0.08, [1.0, 0.92, 0.38], time, 1, true, 1);
    } else if (petType === 'minifreddy') {
      r.addBox(x, y + 0.36 + bob, z, 0.42, 0.42, 0.42, [0.56, 0.32, 0.12], time, 1, false, sun);
      r.addBox(x, y + 0.65 + bob, z, 0.24, 0.22, 0.24, [0.08, 0.08, 0.10], time, 1, false, sun);
    }
  }

  // Dibuja el avatar 3D del jugador (tercera persona) con todos sus trajes, sombreros, coronas y guante MJ
  function hexRGB(h) {
    if (!h) return [0.5, 0.5, 0.5];
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
  }

  function drawPlayer3D(r, p, time, sun, heldId) {
    // Si estás transformado en Mega Animatrónico (Freddy/Foxy), dibuja tu forma gigante FNAF!
    if (p.morphTimer > 0) {
      drawAnimatronic3D(r, {
        kind: p.morphKind || 'freddy',
        x: p.x, y: p.y, z: p.z, yaw: p.yaw,
        hurtTimer: 0, stunTimer: 0, seed: 0
      }, time, sun);
      return;
    }
    const skinDef = (window.ROBLOX_SHOP || []).find(s => s.id === p.equippedSkin) || (window.ROBLOX_SHOP && ROBLOX_SHOP[0]);
    const vis = (skinDef && skinDef.visual) || { shirt: '#0ea5e9', pants: '#3b82f6', skin: '#f1c27d', hair: '#451a03' };
    const shirt = hexRGB(vis.shirt);
    const pants = hexRGB(vis.pants);
    const skin = hexRGB(vis.skin);
    const trim = vis.trim ? hexRGB(vis.trim) : null;
    const isNeon = p.equippedSkin === 'skin_billie_neon' || p.equippedSkin === 'skin_king_gold';

    const inCar = p.vehicle === 'mooncar';
    const inBoat = p.vehicle === 'boat';
    const onHorse = !!p.riding;
    const emote = (!inCar && !inBoat && !onHorse) ? (p.emote || null) : null;
    const seated = inCar || inBoat || onHorse || emote === 'sit';

    if (!inCar && !inBoat && !onHorse && r.addShadow) r.addShadow(p.x, p.y, p.z, 0.48);

    const dancing = p.danceTimer > 0 && !seated && !emote;
    const dancePhase = dancing ? Math.floor(time * 1.4) % 3 : 0;
    const spinYaw = dancing ? (dancePhase === 0 ? time * 7.5 : Math.sin(time * 5) * 0.65) : (emote === 'thriller' ? Math.sin(time * 4.5) * 0.28 : 0);
    const yaw = p.yaw + spinYaw;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const bounce = dancing ? Math.abs(Math.sin(time * 8.2)) * 0.14 : (onHorse && p.moving ? Math.abs(Math.sin(time * 11)) * 0.06 : (emote === 'thriller' ? Math.abs(Math.sin(time * 6)) * 0.08 : 0));
    // Altura realista: sentado en silla de caballo, en asiento del auto deportivo, bote o en el suelo
    const seatY = onHorse ? 0.88 : (inCar ? -0.06 : (inBoat ? -0.16 : (emote === 'sit' ? -0.34 : 0)));
    const seatZ = inCar ? 0.22 : (inBoat ? 0.14 : (onHorse ? 0.04 : 0));
    const baseY = p.y + seatY + bounce;
    const put = (lx, ly, lz, sx, sy, sz, col, em = false) => {
      // Smooth Criminal: inclinación 45° hacia adelante (-Z) proporcional a la altura!
      const leanZ = (emote === 'smooth') ? -Math.max(0, ly - 0.12) * 0.46 : 0;
      const rz = lz + seatZ + leanZ;
      const wx = p.x + lx * cos + rz * sin;
      const wz = p.z - lx * sin + rz * cos;
      r.addBox(wx, baseY + ly, wz, sx, sy, sz, col, yaw, 1, em, sun);
    };

    const swing = dancing ? Math.sin(time * 12) * 0.34 : (p.moving && !seated ? Math.sin(time * 11) * 0.22 : 0);
    const armSwing = (p.attackCd > 0.1) ? -0.35 : -swing;

    // Piernas realistas: sentadas dobladas en auto/bote/suelo, a horcajadas en caballo, o caminando
    if (inCar || inBoat || emote === 'sit') {
      // Muslos extendidos hacia adelante descansando en el asiento o suelo
      put(-0.15, 0.64, -0.22, 0.22, 0.20, 0.48, pants);
      put(0.15, 0.64, -0.22, 0.22, 0.20, 0.48, pants);
      // Pantorrillas bajando hacia los pedales / piso
      put(-0.15, 0.44, -0.44, 0.20, 0.34, 0.20, pants);
      put(0.15, 0.44, -0.44, 0.20, 0.34, 0.20, pants);
      // Zapatos apoyados
      put(-0.15, 0.25, -0.50, 0.22, 0.10, 0.26, [0.07, 0.07, 0.09]);
      put(0.15, 0.25, -0.50, 0.22, 0.10, 0.26, [0.07, 0.07, 0.09]);
    } else if (onHorse) {
      // Piernas abiertas abrazando ambos lados de la silla de montar + botas en los estribos
      put(-0.34, 0.68, -0.06, 0.20, 0.22, 0.40, pants);
      put(0.34, 0.68, -0.06, 0.20, 0.22, 0.40, pants);
      put(-0.38, 0.40, -0.14, 0.19, 0.42, 0.20, pants);
      put(0.38, 0.40, -0.14, 0.19, 0.42, 0.20, pants);
      put(-0.38, 0.17, -0.17, 0.21, 0.11, 0.28, [0.08, 0.07, 0.07]);
      put(0.38, 0.17, -0.17, 0.21, 0.11, 0.28, [0.08, 0.07, 0.07]);
    } else {
      put(-0.14, 0.42, swing * 0.7, 0.24, 0.62, 0.24, pants);
      put(0.14, 0.42, -swing * 0.7, 0.24, 0.62, 0.24, pants);
      put(-0.14, 0.14, swing * 0.7, 0.24, 0.08, 0.24, [0.96, 0.96, 0.96]);
      put(0.14, 0.14, -swing * 0.7, 0.24, 0.08, 0.24, [0.96, 0.96, 0.96]);
      put(-0.14, 0.05, swing * 0.7 - 0.03, 0.25, 0.10, 0.30, [0.07, 0.07, 0.09]);
      put(0.14, 0.05, -swing * 0.7 - 0.03, 0.25, 0.10, 0.30, [0.07, 0.07, 0.09]);
    }

    // Torso, cinturón y detalle/corbata/franja + Armadura 3D estilo Minecraft!
    put(0, 1.05, 0, 0.56, 0.66, 0.30, shirt, p.equippedSkin === 'skin_king_gold');
    put(0, 0.74, 0, 0.57, 0.07, 0.31, [0.12, 0.12, 0.14]); // Cinturón realista
    put(0, 1.40, 0, 0.18, 0.08, 0.18, skin); // Cuello
    if (p.armor) {
      const aCols = { leather: [0.58, 0.34, 0.16], iron: [0.84, 0.86, 0.90], gold: [0.98, 0.82, 0.20], diamond: [0.26, 0.92, 0.98] };
      put(0, 1.06, 0, 0.62, 0.68, 0.36, aCols[p.armor] || aCols.iron, p.armor === 'diamond');
    } else if (trim) {
      put(0, 1.05, -0.16, 0.18, 0.58, 0.04, trim, isNeon);
      put(0, 1.05, 0.16, 0.18, 0.58, 0.04, trim, isNeon);
    }

    // Brazos: sujetando volante en auto, riendas en caballo, remos en bote, o caminando/bailando
    const leftArmY = dancing ? 1.12 + Math.sin(time * 9) * 0.18 : 1.04;
    const rightArmY = dancing ? 1.38 + Math.cos(time * 9) * 0.14 : 1.04;
    let gloveY = dancing ? rightArmY + 0.34 : rightArmY - 0.34;
    if (inCar || onHorse || inBoat || emote === 'thriller' || emote === 'sit') {
      const thr = emote === 'thriller' ? Math.sin(time * 9) * 0.14 : 0;
      const reachZ = inCar ? -0.34 : (onHorse ? -0.30 : (emote === 'thriller' ? -0.36 : -0.24));
      const reachY = inCar ? 1.04 : (onHorse ? 1.06 : (emote === 'thriller' ? 1.18 : 0.90));
      const steerWiggle = (inCar && p.moving) ? Math.sin(time * 6) * 0.04 : thr;
      put(-0.36, reachY + steerWiggle, reachZ, 0.20, 0.20, 0.56, shirt);
      put(-0.32, reachY + steerWiggle, reachZ - 0.30, 0.17, 0.16, 0.15, skin);
      put(0.36, reachY - steerWiggle, reachZ, 0.20, 0.20, 0.56, shirt);
      const gCol = p.equippedGlove === 'acc_glitter_glove' ? [0.92, 0.98, 1.0] : skin;
      put(0.32, reachY - steerWiggle, reachZ - 0.30, 0.18, 0.17, 0.16, gCol, p.equippedGlove === 'acc_glitter_glove');
      gloveY = reachY;
    } else if (emote === 'wave' || emote === 'smooth') {
      const waveX = emote === 'wave' ? Math.sin(time * 11) * 0.15 : -0.10;
      put(-0.40, 1.04, 0, 0.22, 0.62, 0.22, shirt);
      put(-0.40, 0.70, 0, 0.21, 0.14, 0.21, skin);
      put(0.42 + waveX, emote === 'wave' ? 1.56 : 1.48, -0.12, 0.22, 0.58, 0.22, shirt);
      const gCol = p.equippedGlove === 'acc_glitter_glove' ? [0.92, 0.98, 1.0] : skin;
      put(0.42 + waveX, emote === 'wave' ? 1.88 : 1.80, -0.16, 0.22, 0.16, 0.22, gCol, p.equippedGlove === 'acc_glitter_glove');
      gloveY = 1.56;
    } else {
      put(-0.40, leftArmY, -swing * 0.6, 0.22, 0.62, 0.22, shirt);
      put(-0.40, leftArmY - 0.34, -swing * 0.6, 0.21, 0.14, 0.21, skin);
      put(0.40, rightArmY, dancing ? -0.12 : armSwing * 0.6, 0.22, 0.62, 0.22, shirt);
      if (p.equippedGlove === 'acc_glitter_glove') {
        put(0.40, gloveY, dancing ? -0.12 : armSwing * 0.6, 0.24, 0.18, 0.24, [0.92, 0.98, 1.0], true);
      } else {
        put(0.40, gloveY, dancing ? -0.12 : armSwing * 0.6, 0.21, 0.14, 0.21, skin);
      }
    }

    // Herramienta / Arma / Bloque equipado en 3D en la mano derecha! (oculto mientras conduce)
    if (heldId && window.IT && IT[heldId] && !dancing && !inCar && !inBoat) {
      const it = IT[heldId];
      const hz = armSwing * 0.6 - 0.28;
      const hy = gloveY - 0.02;
      if (it.type === 'block' && window.BL && BL[it.block]) {
        const avg = (window.TEX_AVG && BL[it.block].faceTex) ? TEX_AVG[BL[it.block].faceTex[0]] : [0.7, 0.6, 0.4];
        put(0.42, hy + 0.04, hz, 0.26, 0.26, 0.26, avg, !!BL[it.block].light);
      } else if (heldId === 'bonnie_guitar') {
        put(0.44, hy + 0.10, hz - 0.12, 0.10, 0.28, 0.44, [0.68, 0.22, 0.92], true);
        put(0.44, hy + 0.24, hz - 0.44, 0.06, 0.10, 0.36, [0.2, 0.12, 0.12]);
      } else if (it.type === 'ranged') {
        put(0.42, hy + 0.06, hz - 0.08, 0.09, 0.30, 0.09, [0.22, 0.22, 0.26]);
        put(0.42, hy + 0.24, hz - 0.08, 0.16, 0.16, 0.16, it.color || [1, 0.85, 0.2], true);
      } else if (it.type === 'flashlight') {
        put(0.42, hy + 0.04, hz - 0.14, 0.12, 0.12, 0.34, [0.18, 0.20, 0.24]);
        put(0.42, hy + 0.04, hz - 0.32, 0.14, 0.14, 0.05, [1.0, 0.96, 0.6], true);
      } else if (it.type === 'tool') {
        const hc = hexRGB(it.head || '#8a8a8a');
        put(0.42, hy + 0.12, hz - 0.10, 0.07, 0.46, 0.07, [0.46, 0.30, 0.16]);
        if (it.kind === 'sword') put(0.42, hy + 0.38, hz - 0.22, 0.08, 0.46, 0.14, hc, it.tier >= 4);
        else put(0.42, hy + 0.32, hz - 0.18, 0.09, 0.14, 0.38, hc, it.tier >= 4);
      }
    }

    // Cabeza realista con ojos (esclerótica + pupila), cejas y cabello con volumen
    put(0, 1.62, 0, 0.48, 0.48, 0.48, skin);
    if (vis.ears) {
      const earCol = hexRGB(vis.ears);
      put(-0.26, 1.92, 0, 0.14, 0.18, 0.12, earCol);
      put(0.26, 1.92, 0, 0.14, 0.18, 0.12, earCol);
    } else if (vis.hair) {
      const hairCol = hexRGB(vis.hair);
      put(0, 1.84, 0.02, 0.50, 0.14, 0.50, hairCol);
      put(0, 1.64, 0.25, 0.48, 0.34, 0.06, hairCol);
      put(-0.24, 1.72, 0.06, 0.05, 0.22, 0.36, hairCol); // Patilla izq
      put(0.24, 1.72, 0.06, 0.05, 0.22, 0.36, hairCol);  // Patilla der
    }
    // Ojos expresivos mirando hacia adelante (-Z) + cejas
    put(-0.12, 1.66, -0.245, 0.11, 0.07, 0.02, [0.96, 0.96, 0.98]);
    put(0.12, 1.66, -0.245, 0.11, 0.07, 0.02, [0.96, 0.96, 0.98]);
    put(-0.11, 1.66, -0.252, 0.06, 0.065, 0.02, [0.06, 0.08, 0.14]);
    put(0.11, 1.66, -0.252, 0.06, 0.065, 0.02, [0.06, 0.08, 0.14]);
    const browCol = vis.hair ? hexRGB(vis.hair) : [0.22, 0.14, 0.08];
    put(-0.12, 1.73, -0.248, 0.12, 0.03, 0.02, browCol);
    put(0.12, 1.73, -0.248, 0.12, 0.03, 0.02, browCol);

    // Sombreros y Coronas 3D equipadas
    if (p.equippedHat === 'acc_white_fedora') {
      put(0, 1.88, 0, 0.72, 0.06, 0.72, [0.96, 0.96, 0.98]);
      put(0, 2.02, 0, 0.44, 0.22, 0.44, [0.96, 0.96, 0.98]);
      put(0, 1.94, 0, 0.46, 0.06, 0.46, [0.08, 0.08, 0.10]);
    } else if (p.equippedHat === 'acc_freddy_tophat') {
      put(0, 1.88, 0, 0.62, 0.06, 0.62, [0.08, 0.08, 0.10]);
      put(0, 2.08, 0, 0.36, 0.34, 0.36, [0.08, 0.08, 0.10]);
    } else if (p.equippedHat === 'acc_blox_crown' || p.equippedHat === 'acc_supreme_crown') {
      const isSup = p.equippedHat === 'acc_supreme_crown';
      const gold = isSup ? [1.0, 0.88, 0.22] : [0.95, 0.76, 0.12];
      put(0, 1.94, 0, 0.52, 0.16, 0.52, gold, isSup);
      put(-0.20, 2.06, -0.20, 0.10, 0.12, 0.10, gold, isSup);
      put(0.20, 2.06, -0.20, 0.10, 0.12, 0.10, gold, isSup);
      put(0, 2.09, -0.22, 0.12, 0.14, 0.08, isSup ? [0.22, 0.95, 1.0] : [0.1, 0.85, 0.45], true);
    }
  }

  // Dibuja vehículos conducibles realistas en 3D: Auto Deportivo Convertible Neón y Bote con Remos
  function drawVehicle3D(r, type, x, y, z, yaw, sun) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const put = (lx, ly, lz, sx, sy, sz, col, em = false, alpha = 1) => {
      const wx = x + lx * cos + lz * sin;
      const wz = z - lx * sin + lz * cos;
      r.addBox(wx, y + ly, wz, sx, sy, sz, col, yaw, alpha, em, sun);
    };
    if (type === 'mooncar') {
      if (r.addShadow) r.addShadow(x, y, z, 1.45);
      const body = [0.09, 0.11, 0.16];
      const trim = [0.16, 0.20, 0.28];
      const seat = [0.58, 0.10, 0.14];
      const rim = [0.80, 0.84, 0.90];
      // Piso de la cabina + Luz neón bajo el chasis
      put(0, 0.22, 0, 1.42, 0.12, 2.75, body);
      put(0, 0.15, 0, 1.48, 0.06, 2.65, [0.12, 0.92, 1.0], true);
      // Cofre delantero aerodinámico + parrilla + faros LED dobles
      put(0, 0.46, -0.96, 1.40, 0.36, 0.92, body);
      put(0, 0.56, -0.78, 1.18, 0.12, 0.62, trim);
      put(0, 0.38, -1.43, 0.72, 0.14, 0.05, [0.04, 0.04, 0.06]); // Parrilla
      put(-0.48, 0.46, -1.43, 0.30, 0.13, 0.06, [0.92, 0.98, 1.0], true); // Faro LED izq
      put(0.48, 0.46, -1.43, 0.30, 0.13, 0.06, [0.92, 0.98, 1.0], true);  // Faro LED der
      // Puertas laterales (cabina ABIERTA realista para que el jugador se vea sentado!)
      put(-0.68, 0.48, 0.08, 0.14, 0.44, 1.24, body);
      put(0.68, 0.48, 0.08, 0.14, 0.44, 1.24, body);
      put(-0.76, 0.66, -0.44, 0.16, 0.10, 0.10, trim); // Espejo retrovisor izq
      put(0.76, 0.66, -0.44, 0.16, 0.10, 0.10, trim);  // Espejo retrovisor der
      // Interior: Tablero con velocímetro neón + Volante 3D + Asiento deportivo rojo
      put(0, 0.66, -0.48, 1.22, 0.24, 0.22, [0.07, 0.08, 0.10]);
      put(0, 0.72, -0.37, 0.42, 0.10, 0.04, [0.1, 0.95, 1.0], true); // Velocímetro
      put(0, 0.80, -0.32, 0.07, 0.07, 0.26, [0.22, 0.24, 0.28]); // Columna volante
      put(0, 0.88, -0.22, 0.38, 0.32, 0.06, [0.12, 0.12, 0.15]); // Volante 3D
      put(0, 0.38, 0.20, 0.86, 0.22, 0.56, seat); // Cojín del asiento
      put(0, 0.74, 0.50, 0.84, 0.62, 0.16, seat); // Respaldo deportivo
      put(0, 1.12, 0.52, 0.34, 0.18, 0.14, [0.14, 0.14, 0.18]); // Cabecera
      // Parabrisas inclinado con pilares laterales
      put(-0.62, 0.90, -0.44, 0.08, 0.52, 0.08, trim);
      put(0.62, 0.90, -0.44, 0.08, 0.52, 0.08, trim);
      put(0, 1.14, -0.42, 1.32, 0.07, 0.08, trim);
      put(0, 0.90, -0.44, 1.16, 0.44, 0.04, [0.55, 0.85, 0.98], false, 0.38);
      // Cajuela trasera + Alerón deportivo + Luces traseras + Escape doble
      put(0, 0.52, 0.98, 1.40, 0.46, 0.80, body);
      put(-0.46, 0.84, 1.24, 0.08, 0.24, 0.10, trim);
      put(0.46, 0.84, 1.24, 0.08, 0.24, 0.10, trim);
      put(0, 0.96, 1.28, 1.46, 0.08, 0.26, [0.95, 0.22, 0.75], true); // Alerón neón
      put(-0.48, 0.54, 1.39, 0.32, 0.12, 0.06, [1.0, 0.14, 0.18], true); // Stop izq
      put(0.48, 0.54, 1.39, 0.32, 0.12, 0.06, [1.0, 0.14, 0.18], true);  // Stop der
      put(-0.28, 0.26, 1.40, 0.14, 0.10, 0.10, rim);
      put(0.28, 0.26, 1.40, 0.14, 0.10, 0.10, rim);
      // 4 Ruedas realistas con rines metálicos plateados
      for (const wx of [-0.76, 0.76]) for (const wz of [-0.88, 0.88]) {
        put(wx, 0.26, wz, 0.24, 0.50, 0.50, [0.05, 0.05, 0.06]);
        put(wx + (wx < 0 ? -0.11 : 0.11), 0.26, wz, 0.05, 0.28, 0.28, rim);
      }
    } else if (type === 'boat') {
      const wd = [0.64, 0.44, 0.24];
      const wdDark = [0.46, 0.30, 0.15];
      put(0, 0.14, 0, 1.32, 0.16, 2.20, wd);
      put(-0.62, 0.36, 0, 0.14, 0.38, 2.20, wd);
      put(0.62, 0.36, 0, 0.14, 0.38, 2.20, wd);
      put(0, 0.36, -1.06, 1.32, 0.38, 0.16, wdDark);
      put(0, 0.36, 1.06, 1.32, 0.38, 0.16, wdDark);
      // Banca interior donde se sienta el jugador + Remos de madera
      put(0, 0.30, 0.14, 1.14, 0.10, 0.42, wdDark);
      put(-0.92, 0.44, -0.10, 0.75, 0.07, 0.12, wdDark);
      put(0.92, 0.44, -0.10, 0.75, 0.07, 0.12, wdDark);
    }
  }

  window.ANIMAL_DEFS = ANIMAL_DEFS;
  window.FNAF_DEFS = FNAF_DEFS;
  window.drawAnimal3D = drawAnimal3D;
  window.drawAnimatronic3D = drawAnimatronic3D;
  window.drawShopPet3D = drawShopPet3D;
  window.drawPlayer3D = drawPlayer3D;
  window.drawVehicle3D = drawVehicle3D;
})();
