// Motor de Pixel Art Procedural (Texturas 16x16 escaladas a 40x40 + Avatares + Animatrónicos FNAF)
const TILE_SIZE = 40;

class PixelSprites {
  constructor() {
    this.cache = {};
    this.initTiles();
  }

  makeCanvas(w = 16, h = 16) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  px(ctx, x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }

  initTiles() {
    // Pasto estilo Minecraft top-down
    this.cache['floor_' + TILES.GRASS] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#3f9b42');
      this.px(ctx, 2, 3, 2, 2, '#358638');
      this.px(ctx, 10, 6, 2, 1, '#4db350');
      this.px(ctx, 5, 12, 2, 2, '#358638');
      this.px(ctx, 13, 13, 1, 2, '#56c259');
    });

    // Bosque oscuro Thriller
    this.cache['floor_' + TILES.DARK_GRASS] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#263829');
      this.px(ctx, 3, 4, 2, 2, '#1d2b20');
      this.px(ctx, 11, 9, 2, 2, '#334937');
      this.px(ctx, 6, 13, 1, 2, '#4a3563');
    });

    // Tierra
    this.cache['floor_' + TILES.DIRT] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#8b5a33');
      this.px(ctx, 2, 2, 2, 2, '#754927');
      this.px(ctx, 9, 7, 3, 2, '#9c683d');
      this.px(ctx, 4, 12, 2, 2, '#6c4222');
    });

    // Arena
    this.cache['floor_' + TILES.SAND] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#e7cf83');
      this.px(ctx, 3, 5, 2, 1, '#d6bc6d');
      this.px(ctx, 10, 11, 3, 1, '#f3de97');
      this.px(ctx, 6, 14, 2, 1, '#cfb362');
    });

    // Agua
    this.cache['floor_' + TILES.WATER] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#1d6fd8');
      this.px(ctx, 2, 4, 5, 1, '#3b8df2');
      this.px(ctx, 8, 11, 6, 1, '#60a5fa');
    });

    // Camino de adoquín
    this.cache['floor_' + TILES.ROAD] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#57534e');
      this.px(ctx, 1, 1, 6, 6, '#78716c');
      this.px(ctx, 8, 1, 7, 6, '#6b6661');
      this.px(ctx, 1, 8, 7, 7, '#6b6661');
      this.px(ctx, 9, 8, 6, 7, '#78716c');
    });

    // Suelo Pizzería FNAF (ajedrez blanco y negro clásico con borde rojizo sutil)
    this.cache['floor_' + TILES.PIZZA_FLOOR] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 8, 8, '#e5e7eb');
      this.px(ctx, 8, 0, 8, 8, '#18181b');
      this.px(ctx, 0, 8, 8, 8, '#18181b');
      this.px(ctx, 8, 8, 8, 8, '#e5e7eb');
    });

    // Escenario Show Stage
    this.cache['floor_' + TILES.STAGE_FLOOR] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#7c2d12');
      this.px(ctx, 0, 3, 16, 1, '#5a1e0b');
      this.px(ctx, 0, 7, 16, 1, '#9a3412');
      this.px(ctx, 0, 11, 16, 1, '#5a1e0b');
      this.px(ctx, 0, 15, 16, 1, '#9a3412');
    });

    // Pista Billie Jean (Apagada y Encendida)
    this.cache['floor_' + TILES.DISCO_FLOOR] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#1e1b4b');
      this.px(ctx, 1, 1, 14, 14, '#312e81');
      this.px(ctx, 2, 2, 12, 12, '#4338ca');
    });
    this.cache['floor_' + TILES.DISCO_FLOOR + '_lit'] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#f472b6');
      this.px(ctx, 1, 1, 14, 14, '#e879f9');
      this.px(ctx, 3, 3, 10, 10, '#fdf4ff');
    });

    // === OBJETOS Y BLOQUES ===
    this.cache['obj_' + TILES.TREE] = this.buildTile((ctx) => {
      this.px(ctx, 6, 11, 4, 5, '#6b4423');
      this.px(ctx, 2, 2, 12, 10, '#1e6b2b');
      this.px(ctx, 3, 1, 10, 9, '#2b8a3a');
      this.px(ctx, 5, 3, 4, 4, '#3da84d');
    });

    this.cache['obj_' + TILES.DARK_TREE] = this.buildTile((ctx) => {
      this.px(ctx, 6, 11, 4, 5, '#3b2314');
      this.px(ctx, 2, 2, 12, 10, '#2e1a47');
      this.px(ctx, 3, 1, 10, 8, '#462669');
      this.px(ctx, 5, 3, 3, 3, '#6b3fa0');
    });

    this.cache['obj_' + TILES.CACTUS] = this.buildTile((ctx) => {
      this.px(ctx, 6, 2, 4, 14, '#16a34a');
      this.px(ctx, 3, 5, 3, 3, '#15803d');
      this.px(ctx, 3, 3, 2, 4, '#22c55e');
      this.px(ctx, 10, 7, 3, 3, '#15803d');
      this.px(ctx, 11, 4, 2, 5, '#22c55e');
    });

    const makeOre = (oreCol, shineCol) => this.buildTile((ctx) => {
      this.px(ctx, 1, 2, 14, 13, '#52525b');
      this.px(ctx, 2, 1, 12, 13, '#71717a');
      this.px(ctx, 3, 3, 9, 8, '#868691');
      if (oreCol) {
        this.px(ctx, 4, 4, 3, 3, oreCol);
        this.px(ctx, 10, 6, 3, 2, oreCol);
        this.px(ctx, 6, 10, 3, 3, oreCol);
        this.px(ctx, 4, 4, 1, 1, shineCol);
        this.px(ctx, 7, 10, 1, 1, shineCol);
      }
    });

    this.cache['obj_' + TILES.STONE_ROCK] = makeOre(null, null);
    this.cache['obj_' + TILES.IRON_ORE] = makeOre('#e2b49a', '#fff1e6');
    this.cache['obj_' + TILES.GOLD_ORE] = makeOre('#facc15', '#fef9c3');
    this.cache['obj_' + TILES.DIAMOND_ORE] = makeOre('#22d3ee', '#ecfeff');

    // Muro de madera estilo tablones Minecraft
    this.cache['obj_' + TILES.WOOD_WALL] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#784c24');
      this.px(ctx, 1, 1, 14, 6, '#b47842');
      this.px(ctx, 1, 9, 14, 6, '#a36b37');
      this.px(ctx, 7, 1, 1, 6, '#784c24');
      this.px(ctx, 11, 9, 1, 6, '#784c24');
    });

    // Muro de ladrillo de piedra
    this.cache['obj_' + TILES.STONE_WALL] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#3f3f46');
      this.px(ctx, 1, 1, 6, 6, '#71717a');
      this.px(ctx, 8, 1, 7, 6, '#65656e');
      this.px(ctx, 1, 8, 9, 7, '#65656e');
      this.px(ctx, 11, 8, 4, 7, '#71717a');
    });

    // Muro de diamante
    this.cache['obj_' + TILES.DIAMOND_WALL] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#0284c7');
      this.px(ctx, 1, 1, 14, 14, '#38bdf8');
      this.px(ctx, 3, 3, 10, 10, '#7dd3fc');
      this.px(ctx, 4, 4, 4, 4, '#e0f2fe');
    });

    // Muro Pizzería FNAF (gris oscuro con franja roja-blanca-negra clásica de FNAF!)
    this.cache['obj_' + TILES.PIZZA_WALL] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#27272a');
      this.px(ctx, 0, 1, 16, 7, '#3f3f46');
      this.px(ctx, 0, 9, 16, 3, '#dc2626');
      for (let x = 0; x < 16; x += 4) {
        this.px(ctx, x, 12, 2, 2, '#f8fafc');
        this.px(ctx, x + 2, 12, 2, 2, '#09090b');
      }
    });

    // Puerta Blindada FNAF Cerrada y Abierta
    this.cache['obj_' + TILES.FAZBEAR_DOOR_CLOSED] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#334155');
      this.px(ctx, 2, 1, 12, 14, '#64748b');
      this.px(ctx, 2, 6, 12, 2, '#475569');
      this.px(ctx, 2, 11, 12, 2, '#eab308');
      this.px(ctx, 12, 3, 2, 2, '#ef4444'); // Luz roja cerrada
    });

    this.cache['obj_' + TILES.FAZBEAR_DOOR_OPEN] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 3, 16, '#475569');
      this.px(ctx, 13, 0, 3, 16, '#475569');
      this.px(ctx, 13, 3, 2, 2, '#22c55e'); // Luz verde abierta
    });

    // Antorcha
    this.cache['obj_' + TILES.TORCH] = this.buildTile((ctx) => {
      this.px(ctx, 7, 7, 2, 7, '#92400e');
      this.px(ctx, 6, 4, 4, 4, '#f97316');
      this.px(ctx, 7, 3, 2, 3, '#fef08a');
    });

    // Torreta Jukebox MJ
    this.cache['obj_' + TILES.JUKEBOX_TURRET] = this.buildTile((ctx) => {
      this.px(ctx, 2, 3, 12, 12, '#4a044e');
      this.px(ctx, 3, 2, 10, 12, '#be185d');
      this.px(ctx, 4, 4, 8, 4, '#38bdf8');
      this.px(ctx, 5, 9, 6, 4, '#facc15');
    });

    // Mesa de fiesta FNAF
    this.cache['obj_' + TILES.PARTY_TABLE] = this.buildTile((ctx) => {
      this.px(ctx, 2, 3, 12, 10, '#f8fafc');
      this.px(ctx, 2, 11, 12, 3, '#ef4444');
      // Gorritos de fiesta
      this.px(ctx, 4, 5, 3, 3, '#3b82f6');
      this.px(ctx, 10, 6, 3, 3, '#eab308');
    });

    // Cortina Pirate Cove (Morada con estrellas)
    this.cache['obj_' + TILES.PIRATE_CURTAIN] = this.buildTile((ctx) => {
      this.px(ctx, 0, 0, 16, 16, '#6b21a8');
      this.px(ctx, 2, 0, 2, 16, '#581c87');
      this.px(ctx, 9, 0, 2, 16, '#581c87');
      this.px(ctx, 4, 4, 2, 2, '#fde047');
      this.px(ctx, 12, 10, 2, 2, '#fde047');
    });

    // Cofre secreto
    this.cache['obj_' + TILES.LOOT_CHEST] = this.buildTile((ctx) => {
      this.px(ctx, 2, 3, 12, 11, '#854d0e');
      this.px(ctx, 3, 4, 10, 9, '#ca8a04');
      this.px(ctx, 2, 7, 12, 2, '#422006');
      this.px(ctx, 7, 6, 2, 4, '#fef08a');
    });

    // Quiosco Tienda BloxMart (estilo Roblox)
    this.cache['obj_' + TILES.SHOP_KIOSK] = this.buildTile((ctx) => {
      this.px(ctx, 1, 1, 14, 14, '#065f46');
      this.px(ctx, 2, 2, 12, 4, '#10b981');
      this.px(ctx, 3, 7, 10, 6, '#34d399');
      this.px(ctx, 6, 8, 4, 4, '#fef08a'); // Moneda M$
    });
  }

  buildTile(drawFn) {
    const { c, ctx } = this.makeCanvas(16, 16);
    drawFn(ctx);
    return c;
  }

  drawFloor(ctx, tileId, sx, sy, litDisco = false) {
    const key = (tileId === TILES.DISCO_FLOOR && litDisco)
      ? 'floor_' + tileId + '_lit'
      : 'floor_' + tileId;
    const img = this.cache[key] || this.cache['floor_0'];
    ctx.drawImage(img, sx, sy, TILE_SIZE, TILE_SIZE);
  }

  drawObject(ctx, objId, sx, sy, time) {
    const img = this.cache['obj_' + objId];
    if (!img) return;
    ctx.drawImage(img, sx, sy, TILE_SIZE, TILE_SIZE);

    // Efecto animado extra para antorcha, torreta y quiosco
    if (objId === TILES.TORCH) {
      const flicker = Math.sin(time * 14 + sx) * 2;
      ctx.fillStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.beginPath();
      ctx.arc(sx + TILE_SIZE / 2, sy + TILE_SIZE * 0.35, 10 + flicker, 0, Math.PI * 2);
      ctx.fill();
    } else if (objId === TILES.JUKEBOX_TURRET) {
      const pulse = (Math.sin(time * 8) + 1) * 0.5;
      ctx.strokeStyle = `rgba(244, 114, 182, ${0.35 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 4, sy + 4, TILE_SIZE - 8, TILE_SIZE - 8);
    } else if (objId === TILES.SHOP_KIOSK) {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TIENDA', sx + TILE_SIZE / 2, sy - 4);
    }
  }

  // Dibuja el jugador estilo Avatar Roblox / Minecraft + Accesorios MJ / FNAF
  drawPlayer(ctx, p, sx, sy, time) {
    ctx.save();
    ctx.translate(sx, sy);

    // Sombra en el suelo
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Si está haciendo el baile Inclinación 45° Smooth Criminal o girando
    if (p.danceTimer > 0) {
      if (p.activeEmote === 'lean45') {
        ctx.rotate(0.45 * Math.sin(time * 6));
      } else {
        ctx.rotate(Math.sin(time * 16) * 0.3);
      }
    }

    const skinDef = ROBLOX_SHOP.find(i => i.id === p.equippedSkin) || ROBLOX_SHOP[0];
    const vis = skinDef.visual;
    const walkBob = p.moving ? Math.sin(time * 15) * 3 : 0;

    // Piernas cuadradas estilo Roblox/Minecraft
    ctx.fillStyle = vis.pants;
    ctx.fillRect(-8, 4 + walkBob * 0.5, 7, 10);
    ctx.fillRect(1, 4 - walkBob * 0.5, 7, 10);
    // Zapatos negros estilo mocasín MJ con calcetines blancos
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-8, 10 + walkBob * 0.5, 7, 2);
    ctx.fillRect(1, 10 - walkBob * 0.5, 7, 2);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-8, 12 + walkBob * 0.5, 7, 3);
    ctx.fillRect(1, 12 - walkBob * 0.5, 7, 3);

    // Torso
    ctx.fillStyle = vis.shirt;
    ctx.fillRect(-9, -8, 18, 13);
    if (vis.trim) {
      ctx.fillStyle = vis.trim;
      ctx.fillRect(-3, -8, 6, 11);
    }

    // Brazos
    ctx.fillStyle = vis.shirt;
    ctx.fillRect(-13, -7 - walkBob * 0.4, 4, 10);
    ctx.fillRect(9, -7 + walkBob * 0.4, 4, 10);

    // Mano derecha: ¿Guante de Diamantes MJ?
    if (p.equippedGlove === 'acc_glitter_glove') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(9, 1 + walkBob * 0.4, 5, 5);
      if (Math.floor(time * 10) % 2 === 0) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(11, -1 + walkBob * 0.4, 3, 3);
      }
    } else {
      ctx.fillStyle = vis.skin;
      ctx.fillRect(9, 2 + walkBob * 0.4, 4, 3);
    }
    ctx.fillStyle = vis.skin;
    ctx.fillRect(-13, 2 - walkBob * 0.4, 4, 3);

    // Cabeza cuadrada
    ctx.fillStyle = vis.skin;
    ctx.fillRect(-8, -21, 16, 14);

    // Orejas animatrónicas si lleva skin de Freddy/Foxy/Springtrap
    if (vis.ears) {
      ctx.fillStyle = vis.ears;
      ctx.fillRect(-10, -25, 5, 5);
      ctx.fillRect(5, -25, 5, 5);
    } else if (vis.hair) {
      // Cabello con rizo clásico MJ en la frente
      ctx.fillStyle = vis.hair;
      ctx.fillRect(-8, -22, 16, 4);
      ctx.fillRect(-2, -18, 2, 3);
    }

    // Ojos mirando hacia donde apunta
    const ex = Math.round(Math.cos(p.aimAngle) * 2);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-5 + ex, -15, 3, 3);
    ctx.fillRect(2 + ex, -15, 3, 3);

    // Sombreros equipados (Fedora Smooth, Copa Freddy, Corona Roblox)
    if (p.equippedHat === 'acc_white_fedora') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-12, -23, 24, 3);
      ctx.fillRect(-7, -28, 14, 5);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-7, -24, 14, 2);
    } else if (p.equippedHat === 'acc_freddy_tophat') {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(-10, -23, 20, 3);
      ctx.fillRect(-6, -31, 12, 8);
    } else if (p.equippedHat === 'acc_blox_crown') {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-8, -26, 16, 5);
      ctx.fillRect(-8, -29, 3, 3);
      ctx.fillRect(-1, -30, 3, 4);
      ctx.fillRect(5, -29, 3, 3);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(-1, -25, 3, 2);
    }

    ctx.restore();
  }

  // Dibuja Animatrónicos FNAF: Freddy, Bonnie, Chica, Foxy y Golden Freddy
  drawAnimatronic(ctx, e, sx, sy, time) {
    ctx.save();
    ctx.translate(sx, sy);

    const scale = e.isBoss ? 1.32 : 1.05;
    ctx.scale(scale, scale);

    const bob = Math.sin(time * 10 + e.seed) * 2.5;

    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 15, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    let bodyCol = '#854d0e';
    let bellyCol = '#ca8a04';
    let eyeCol = '#38bdf8';

    if (e.kind === 'bonnie') {
      bodyCol = '#5b21b6';
      bellyCol = '#a78bfa';
      eyeCol = '#f43f5e';
    } else if (e.kind === 'chica') {
      bodyCol = '#eab308';
      bellyCol = '#f8fafc';
      eyeCol = '#d946ef';
    } else if (e.kind === 'foxy') {
      bodyCol = '#b91c1c';
      bellyCol = '#d97706';
      eyeCol = '#facc15';
    } else if (e.kind === 'golden_freddy') {
      bodyCol = '#facc15';
      bellyCol = '#fde047';
      eyeCol = '#ffffff';
    }

    // Piernas endosqueleto + carcasa
    ctx.fillStyle = '#52525b';
    ctx.fillRect(-7, 6 + bob * 0.4, 5, 9);
    ctx.fillRect(2, 6 - bob * 0.4, 5, 9);
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-8, 5 + bob * 0.4, 7, 7);
    ctx.fillRect(1, 5 - bob * 0.4, 7, 7);

    // Torso
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-10, -9, 20, 15);
    ctx.fillStyle = bellyCol;
    ctx.fillRect(-6, -6, 12, 10);

    // Pajarita roja/negra o babero LET'S EAT
    if (e.kind === 'freddy' || e.kind === 'golden_freddy') {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-4, -8, 8, 3);
    } else if (e.kind === 'bonnie') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-4, -8, 8, 3);
    }

    // Brazos (Foxy tiene garfio metálico!)
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-14, -8, 4, 11);
    ctx.fillRect(10, -8, 4, 11);
    if (e.kind === 'foxy') {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(11, 3, 4, 5);
    }

    // Cabeza
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-9, -23, 18, 14);

    // Orejas específicas o sombrero de copa
    if (e.kind === 'bonnie') {
      ctx.fillStyle = bodyCol;
      ctx.fillRect(-7, -33, 5, 10);
      ctx.fillRect(2, -33, 5, 10);
    } else if (e.kind === 'freddy' || e.kind === 'golden_freddy') {
      ctx.fillStyle = bodyCol;
      ctx.fillRect(-11, -26, 5, 5);
      ctx.fillRect(6, -26, 5, 5);
      // Sombrero de copa
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-6, -25, 12, 2);
      ctx.fillRect(-4, -31, 8, 6);
    } else if (e.kind === 'foxy') {
      ctx.fillStyle = bodyCol;
      ctx.fillRect(-11, -27, 5, 6);
      ctx.fillRect(6, -27, 5, 6);
      // Parche pirata
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-6, -18, 5, 4);
    } else if (e.kind === 'chica') {
      // Pico naranja
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-4, -14, 8, 4);
    }

    // Ojos brillantes FNAF en la noche (negros con pupila luminosa)
    ctx.fillStyle = '#09090b';
    if (e.kind !== 'foxy') ctx.fillRect(-6, -18, 4, 4);
    ctx.fillRect(2, -18, 4, 4);

    ctx.fillStyle = e.stunTimer > 0 ? '#38bdf8' : eyeCol;
    if (e.kind !== 'foxy') ctx.fillRect(-5, -17, 2, 2);
    ctx.fillRect(3, -17, 2, 2);

    // Indicador de aturdido / bailando Thriller
    if (e.stunTimer > 0) {
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎵💫', 0, -34);
    }

    // Barra de vida sobre el animatrónico
    if (e.hp < e.maxHp || e.isBoss) {
      const bw = 28;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(-bw / 2, -37, bw, 4);
      ctx.fillStyle = e.isBoss ? '#facc15' : '#ef4444';
      ctx.fillRect(-bw / 2, -37, bw * Math.max(0, e.hp / e.maxHp), 4);
    }

    ctx.restore();
  }

  // Dibuja mascota compañera estilo Roblox
  drawPet(ctx, petType, sx, sy, time) {
    ctx.save();
    ctx.translate(sx, sy + Math.sin(time * 8) * 3);
    if (petType === 'bubbles') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-6, -6, 12, 12);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-4, -4, 8, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-6, 2, 12, 5);
    } else if (petType === 'cupcake') {
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-5, 0, 10, 7);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-7, -6, 14, 7);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-1, -11, 2, 5);
    } else if (petType === 'minifreddy') {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-6, -6, 12, 12);
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-4, -10, 8, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-4, -3, 2, 2);
      ctx.fillRect(2, -3, 2, 2);
    }
    ctx.restore();
  }
}

window.sprites = new PixelSprites();
