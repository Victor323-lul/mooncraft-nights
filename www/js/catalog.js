// Catálogo de Bloques, Ítems, Crafteo y Tienda estilo Roblox (BloxMart)
window.TILES = {
  GRASS: 0,
  DIRT: 1,
  SAND: 2,
  WATER: 3,
  DARK_GRASS: 4,
  PIZZA_FLOOR: 5,     // Suelo ajedrezado blanco y negro FNAF
  STAGE_FLOOR: 6,     // Madera del escenario Show Stage
  DISCO_FLOOR: 7,     // Baldosa luminosa Billie Jean (da +velocidad)
  ROAD: 8,

  // Bloques sólidos / interactivos (en capa de objetos/estructuras)
  NONE: 0,
  TREE: 101,
  DARK_TREE: 102,
  STONE_ROCK: 103,
  IRON_ORE: 104,
  GOLD_ORE: 105,
  DIAMOND_ORE: 106,
  CACTUS: 107,

  WOOD_WALL: 201,
  STONE_WALL: 202,
  DIAMOND_WALL: 203,
  PIZZA_WALL: 204,
  FAZBEAR_DOOR_CLOSED: 205,
  FAZBEAR_DOOR_OPEN: 206,
  TORCH: 207,
  JUKEBOX_TURRET: 208,
  PARTY_TABLE: 209,
  PIRATE_CURTAIN: 210,
  LOOT_CHEST: 211,
  SHOP_KIOSK: 212
};

window.BLOCK_DEFS = {
  [TILES.TREE]: { name: 'Árbol de Roble', hp: 40, solid: true, drop: 'wood', dropAmt: [3, 5], moonbux: 2, color: '#2d7a36' },
  [TILES.DARK_TREE]: { name: 'Árbol Thriller', hp: 55, solid: true, drop: 'wood', dropAmt: [4, 6], moonbux: 4, color: '#3b2854' },
  [TILES.STONE_ROCK]: { name: 'Roca de Piedra', hp: 55, solid: true, drop: 'stone', dropAmt: [3, 5], moonbux: 3, color: '#7d848d' },
  [TILES.IRON_ORE]: { name: 'Mena de Hierro', hp: 75, solid: true, drop: 'iron', dropAmt: [2, 4], moonbux: 8, color: '#d8af93' },
  [TILES.GOLD_ORE]: { name: 'Mena de Oro', hp: 95, solid: true, drop: 'gold', dropAmt: [2, 3], moonbux: 16, color: '#ffd633' },
  [TILES.DIAMOND_ORE]: { name: 'Mena de Diamante', hp: 130, solid: true, drop: 'diamond', dropAmt: [1, 3], moonbux: 30, color: '#45f3ff' },
  [TILES.CACTUS]: { name: 'Cactus del Desierto', hp: 30, solid: true, drop: 'wood', dropAmt: [2, 3], moonbux: 3, color: '#3ca34b' },

  [TILES.WOOD_WALL]: { name: 'Muro de Madera', hp: 90, solid: true, drop: 'wood_wall', dropAmt: [1, 1], playerBuilt: true, color: '#a3703f' },
  [TILES.STONE_WALL]: { name: 'Muro de Ladrillo', hp: 190, solid: true, drop: 'stone_wall', dropAmt: [1, 1], playerBuilt: true, color: '#6b7280' },
  [TILES.DIAMOND_WALL]: { name: 'Muro de Diamante', hp: 480, solid: true, drop: 'diamond_wall', dropAmt: [1, 1], playerBuilt: true, color: '#38bdf8' },
  [TILES.PIZZA_WALL]: { name: 'Muro Fazbear Pizza', hp: 500, solid: true, unbreakable: true, color: '#4a1d35' },
  [TILES.FAZBEAR_DOOR_CLOSED]: { name: 'Puerta Blindada (Cerrada)', hp: 380, solid: true, drop: 'fazbear_door', dropAmt: [1, 1], interactive: 'door', color: '#94a3b8' },
  [TILES.FAZBEAR_DOOR_OPEN]: { name: 'Puerta Blindada (Abierta)', hp: 380, solid: false, drop: 'fazbear_door', dropAmt: [1, 1], interactive: 'door', color: '#475569' },
  [TILES.TORCH]: { name: 'Antorcha Luminosa', hp: 20, solid: false, light: 170, drop: 'torch', dropAmt: [1, 1], color: '#fb923c' },
  [TILES.JUKEBOX_TURRET]: { name: 'Torreta Jukebox MJ', hp: 180, solid: true, light: 120, turret: true, drop: 'jukebox_turret', dropAmt: [1, 1], color: '#ec4899' },
  [TILES.PARTY_TABLE]: { name: 'Mesa de Fiesta FNAF', hp: 65, solid: true, drop: 'wood', dropAmt: [2, 4], moonbux: 6, color: '#f43f5e' },
  [TILES.PIRATE_CURTAIN]: { name: 'Cortina Pirate Cove', hp: 400, solid: false, unbreakable: true, color: '#7e22ce' },
  [TILES.LOOT_CHEST]: { name: 'Cofre Fazbear Secreto', hp: 45, solid: true, interactive: 'chest', moonbux: 55, color: '#eab308' },
  [TILES.SHOP_KIOSK]: { name: 'Quiosco Tienda BloxMart', hp: 999, solid: true, unbreakable: true, interactive: 'shop', light: 180, color: '#10b981' }
};

window.ITEMS = {
  // Herramientas y Armas
  wood_pickaxe: { id: 'wood_pickaxe', name: 'Pico de Madera', type: 'tool', minePower: 18, dmg: 12, range: 62, icon: '⛏️', color: '#b47b44' },
  stone_pickaxe: { id: 'stone_pickaxe', name: 'Pico de Piedra', type: 'tool', minePower: 30, dmg: 18, range: 66, icon: '⛏️', color: '#9ca3af' },
  diamond_pickaxe: { id: 'diamond_pickaxe', name: 'Pico de Diamante', type: 'tool', minePower: 55, dmg: 28, range: 74, icon: '💎', color: '#38bdf8' },

  mic_basic: { id: 'mic_basic', name: 'Micrófono Pop', type: 'ranged', dmg: 22, cooldown: 0.34, projSpeed: 390, projColor: '#facc15', icon: '🎤', color: '#eab308' },
  silver_mic: { id: 'silver_mic', name: 'Micrófono Sónico Plata', type: 'ranged', dmg: 38, cooldown: 0.25, projSpeed: 460, projColor: '#38bdf8', pierce: 2, icon: '🎙️', color: '#60a5fa' },
  bonnie_guitar: { id: 'bonnie_guitar', name: 'Guitarra de Bonnie', type: 'ranged', dmg: 52, cooldown: 0.32, projSpeed: 430, projColor: '#c084fc', spread: 3, icon: '🎸', color: '#a855f7' },
  fedora_boomerang: { id: 'fedora_boomerang', name: 'Sombrero Búmeran MJ', type: 'ranged', dmg: 64, cooldown: 0.42, projSpeed: 410, projColor: '#ffffff', boomerang: true, pierce: 5, icon: '🎩', color: '#f8fafc' },
  diamond_sword: { id: 'diamond_sword', name: 'Espada Diamante Beat', type: 'melee', minePower: 35, dmg: 68, cooldown: 0.26, range: 86, icon: '⚔️', color: '#22d3ee' },
  fazbear_flashlight: { id: 'fazbear_flashlight', name: 'Linterna Fazbear Ultra', type: 'light_weapon', dmg: 26, stun: 1.5, lightBoost: 240, cooldown: 0.38, icon: '🔦', color: '#fde047' },

  // Bloques colocables
  wood_wall: { id: 'wood_wall', name: 'Muro de Madera', type: 'block', placeTile: TILES.WOOD_WALL, icon: '🪵', color: '#a3703f' },
  stone_wall: { id: 'stone_wall', name: 'Muro de Ladrillo', type: 'block', placeTile: TILES.STONE_WALL, icon: '🧱', color: '#6b7280' },
  diamond_wall: { id: 'diamond_wall', name: 'Muro de Diamante', type: 'block', placeTile: TILES.DIAMOND_WALL, icon: '💠', color: '#38bdf8' },
  torch: { id: 'torch', name: 'Antorcha', type: 'block', placeTile: TILES.TORCH, icon: '🔥', color: '#fb923c' },
  fazbear_door: { id: 'fazbear_door', name: 'Puerta Fazbear', type: 'block', placeTile: TILES.FAZBEAR_DOOR_CLOSED, icon: '🚪', color: '#94a3b8' },
  jukebox_turret: { id: 'jukebox_turret', name: 'Torreta Jukebox', type: 'block', placeTile: TILES.JUKEBOX_TURRET, icon: '📻', color: '#ec4899' },
  disco_floor_item: { id: 'disco_floor_item', name: 'Pista Billie Jean', type: 'floor_block', placeFloor: TILES.DISCO_FLOOR, icon: '✨', color: '#e879f9' },

  // Consumibles
  pizza_slice: { id: 'pizza_slice', name: 'Pizza Fazbear (+45 HP)', type: 'consumable', heal: 45, icon: '🍕', color: '#f97316' },

  // Materiales (en inventario de recursos)
  wood: { id: 'wood', name: 'Madera', type: 'material', icon: '🌲' },
  stone: { id: 'stone', name: 'Piedra', type: 'material', icon: '🪨' },
  iron: { id: 'iron', name: 'Hierro', type: 'material', icon: '🔩' },
  gold: { id: 'gold', name: 'Oro', type: 'material', icon: '🪙' },
  diamond: { id: 'diamond', name: 'Diamante', type: 'material', icon: '💎' }
};

// Recetas de Crafteo estilo Minecraft
window.RECIPES = [
  { id: 'r_wood_wall', out: 'wood_wall', qty: 4, cost: { wood: 4 }, desc: 'Bloque básico para construir refugios.' },
  { id: 'r_torch', out: 'torch', qty: 4, cost: { wood: 2, stone: 1 }, desc: 'Ilumina la oscuridad en las noches FNAF.' },
  { id: 'r_stone_pick', out: 'stone_pickaxe', qty: 1, cost: { wood: 4, stone: 6 }, desc: 'Pica rocas y menas mucho más rápido.' },
  { id: 'r_stone_wall', out: 'stone_wall', qty: 4, cost: { stone: 5 }, desc: 'Muro resistente a los ataques de Freddy y Bonnie.' },
  { id: 'r_pizza', out: 'pizza_slice', qty: 2, cost: { wood: 3, iron: 1 }, desc: 'Pizza recién horneada: restaura 45 de vida.' },
  { id: 'r_door', out: 'fazbear_door', qty: 2, cost: { stone: 4, iron: 3 }, desc: 'Puerta metálica FNAF que puedes abrir y cerrar.' },
  { id: 'r_disco', out: 'disco_floor_item', qty: 6, cost: { stone: 2, gold: 2 }, desc: 'Suelo luminoso Billie Jean: brilla y acelera tus pasos.' },
  { id: 'r_turret', out: 'jukebox_turret', qty: 1, cost: { wood: 6, iron: 4, gold: 2 }, desc: 'Dispara ondas musicales automáticas a los animatrónicos.' },
  { id: 'r_dia_pick', out: 'diamond_pickaxe', qty: 1, cost: { wood: 4, diamond: 3 }, desc: 'El mejor pico estilo Minecraft para minar todo al instante.' },
  { id: 'r_dia_wall', out: 'diamond_wall', qty: 4, cost: { diamond: 2, stone: 4 }, desc: 'Fortaleza casi indestructible de diamante puro.' }
];

// Catálogo de la Tienda estilo Roblox ("BloxMart")
window.ROBLOX_SHOP = [
  // === SKINS / AVATARES ===
  {
    id: 'skin_steve_mj',
    category: 'skins',
    name: 'Steve Moonwalker',
    rarity: 'Común',
    price: 0,
    desc: 'Explorador cúbico clásico con ritmo pop.',
    bonusText: 'Equilibrado',
    visual: { shirt: '#0ea5e9', pants: '#3b82f6', skin: '#f1c27d', hair: '#451a03' }
  },
  {
    id: 'skin_thriller',
    category: 'skins',
    name: 'Chaqueta Thriller Roja',
    rarity: 'Raro',
    price: 120,
    desc: 'Icónica chaqueta roja con hombreras negras de Thriller.',
    bonusText: '+15% Daño Musical',
    stats: { dmgMult: 1.15 },
    visual: { shirt: '#dc2626', trim: '#111827', pants: '#dc2626', skin: '#f1c27d', hair: '#09090b' }
  },
  {
    id: 'skin_smooth',
    category: 'skins',
    name: 'Traje Smooth Criminal',
    rarity: 'Épico',
    price: 240,
    desc: 'Traje blanco impecable con corbata azul. ¡Annie, are you OK?',
    bonusText: '+18% Velocidad y Recarga Moonwalk',
    stats: { speedMult: 1.18 },
    visual: { shirt: '#f8fafc', trim: '#2563eb', pants: '#e2e8f0', skin: '#f1c27d', hair: '#09090b' }
  },
  {
    id: 'skin_freddy',
    category: 'skins',
    name: 'Traje Freddy Fazbear',
    rarity: 'Épico',
    price: 280,
    desc: 'Armadura animatrónica de oso con pajarita negra.',
    bonusText: '+40 Vida Máxima',
    stats: { bonusHp: 40 },
    visual: { shirt: '#92400e', trim: '#111827', pants: '#78350f', skin: '#b45309', ears: '#92400e' }
  },
  {
    id: 'skin_foxy',
    category: 'skins',
    name: 'Traje Foxy Pirata',
    rarity: 'Épico',
    price: 305,
    desc: 'Corre por el mundo abierto tan veloz como Foxy desde Pirate Cove.',
    bonusText: '+25% Velocidad de Carrera',
    stats: { speedMult: 1.25 },
    visual: { shirt: '#b91c1c', trim: '#eab308', pants: '#78350f', skin: '#dc2626', ears: '#b91c1c' }
  },
  {
    id: 'skin_king_gold',
    category: 'skins',
    name: 'Rey del Pop Dorado',
    rarity: 'Legendario',
    price: 480,
    desc: 'Traje dorado History Tour que irradia luz propia en la oscuridad.',
    bonusText: '+25% Daño, +30 HP y Luz Propia',
    stats: { dmgMult: 1.25, bonusHp: 30, auraLight: 70 },
    visual: { shirt: '#facc15', trim: '#ffffff', pants: '#eab308', skin: '#f1c27d', hair: '#09090b' }
  },
  {
    id: 'skin_springtrap',
    category: 'skins',
    name: 'Avatar Springtrap Mítico',
    rarity: 'Mítico',
    price: 705,
    desc: 'Siempre regresa. Regenera salud constantemente y resiste golpes.',
    bonusText: '+60 HP + Regeneración Activa',
    stats: { bonusHp: 60, regen: 2.5, dmgMult: 1.2 },
    visual: { shirt: '#65a30d', trim: '#3f6212', pants: '#4d7c0f', skin: '#84cc16', ears: '#65a30d' }
  },
  {
    id: 'skin_billie_neon',
    category: 'skins',
    exclusive: true,
    name: 'Traje Billie Jean Neón (Exclusivo)',
    rarity: 'Mítico',
    price: 0,
    desc: 'Premio exclusivo de misión. Brilla con energía neón en cada paso.',
    bonusText: '+20% Velocidad y +20% Daño',
    stats: { speedMult: 1.2, dmgMult: 1.2, auraLight: 65 },
    visual: { shirt: '#111827', trim: '#f472b6', pants: '#09090b', skin: '#f1c27d', hair: '#09090b' }
  },

  // === ACCESORIOS (SOMBREROS Y GUANTES) ===
  {
    id: 'acc_glitter_glove',
    category: 'accessories',
    slot: 'glove',
    name: 'Guante de Diamantes MJ',
    rarity: 'Raro',
    price: 140,
    desc: 'El legendario guante blanco brillante con cristales.',
    bonusText: '+20% Poder de Minado y Críticos',
    stats: { mineMult: 1.25, critChance: 0.2 }
  },
  {
    id: 'acc_white_fedora',
    category: 'accessories',
    slot: 'hat',
    name: 'Fedora Blanca Smooth',
    rarity: 'Raro',
    price: 130,
    desc: 'Sombrero inclinado con banda negra de verdadero ícono pop.',
    bonusText: '-20% Enfriamiento de Hee-Hee!',
    stats: { cooldownMult: 0.8 }
  },
  {
    id: 'acc_freddy_tophat',
    category: 'accessories',
    slot: 'hat',
    name: 'Sombrero Copa Fazbear',
    rarity: 'Épico',
    price: 205,
    desc: 'Chistera negra del escenario principal de Freddy.',
    bonusText: '+25 Vida y +visión nocturna',
    stats: { bonusHp: 25, auraLight: 55 }
  },
  {
    id: 'acc_blox_crown',
    category: 'accessories',
    slot: 'hat',
    name: 'Corona Dominus MoonBux',
    rarity: 'Legendario',
    price: 405,
    desc: 'Exclusivo coleccionable estilo Roblox VIP.',
    bonusText: 'x1.5 MoonBux ganados siempre',
    stats: { coinMult: 1.5, auraLight: 45 }
  },
  {
    id: 'acc_supreme_crown',
    category: 'accessories',
    slot: 'hat',
    exclusive: true,
    name: 'Corona Suprema MoonCraft (Exclusiva)',
    rarity: 'Mítico',
    price: 0,
    desc: 'Solo para quienes derrotaron a Golden Freddy.',
    bonusText: 'x2.0 MoonBux y +50 HP Máximo',
    stats: { coinMult: 2.0, bonusHp: 50, auraLight: 80 }
  },

  // === ARMAS, PODERES Y BAILES ===
  {
    id: 'wpn_silver_mic',
    category: 'powers',
    giveItem: 'silver_mic',
    name: 'Micrófono Sónico de Plata',
    rarity: 'Raro',
    price: 155,
    desc: 'Dispara ondas agudas que atraviesan hasta 2 animatrónicos.',
    bonusText: 'Arma a distancia perforante'
  },
  {
    id: 'wpn_flashlight',
    category: 'powers',
    giveItem: 'fazbear_flashlight',
    name: 'Linterna Fazbear Ultra',
    rarity: 'Raro',
    price: 175,
    desc: 'Ilumina un gran cono nocturno y paraliza a Foxy y Bonnie.',
    bonusText: 'Aturde enemigos 1.5s'
  },
  {
    id: 'wpn_bonnie_guitar',
    category: 'powers',
    giveItem: 'bonnie_guitar',
    name: 'Guitarra Eléctrica de Bonnie',
    rarity: 'Épico',
    price: 315,
    desc: 'Dispara 3 acordes eléctricos en abanico con alto daño.',
    bonusText: 'Triple disparo rockero'
  },
  {
    id: 'wpn_diamond_sword',
    category: 'powers',
    giveItem: 'diamond_sword',
    name: 'Espada Diamante Beat',
    rarity: 'Épico',
    price: 340,
    desc: 'Espada de diamante encantada con notas musicales.',
    bonusText: '68 de Daño cuerpo a cuerpo + Mina rápido'
  },
  {
    id: 'wpn_fedora_boomerang',
    category: 'powers',
    giveItem: 'fedora_boomerang',
    name: 'Sombrero Búmeran MJ',
    rarity: 'Legendario',
    price: 460,
    desc: 'Lanza tu sombrero afilado que corta filas enteras y regresa a tu mano.',
    bonusText: 'Atraviesa hasta 5 enemigos'
  },
  {
    id: 'emote_lean',
    category: 'powers',
    emoteId: 'lean45',
    name: 'Baile: Inclinación 45°',
    rarity: 'Raro',
    price: 110,
    desc: 'Desafía la gravedad al bailar: cura +15 HP y recarga energía.',
    bonusText: 'Mejora el botón Bailar'
  },
  {
    id: 'emote_thriller',
    category: 'powers',
    emoteId: 'thriller',
    name: 'Baile: Coreografía Thriller',
    rarity: 'Legendario',
    price: 350,
    desc: 'Al bailar hipnotizas y pones a bailar a los animatrónicos cercanos por 2.5s.',
    bonusText: 'Aturde en área al bailar'
  },

  // === MASCOTAS Y PACKS DE BLOQUES ===
  {
    id: 'pet_bubbles',
    category: 'pets',
    petType: 'bubbles',
    name: 'Mascota: Bubbles Chimpancé',
    rarity: 'Raro',
    price: 205,
    desc: 'El fiel amigo de MJ con camiseta roja. Aumenta MoonBux y golpea rocas cercanas.',
    bonusText: '+25% MoonBux y ayuda a minar'
  },
  {
    id: 'pet_cupcake',
    category: 'pets',
    petType: 'cupcake',
    name: 'Mascota: Carl el Cupcake',
    rarity: 'Épico',
    price: 270,
    desc: 'El famoso cupcake rosa de Chica. Te cura cada 4 segundos.',
    bonusText: 'Cura +6 HP periódicamente'
  },
  {
    id: 'pet_minifreddy',
    category: 'pets',
    petType: 'minifreddy',
    name: 'Mascota: Mini-Freddy Beat',
    rarity: 'Legendario',
    price: 390,
    desc: 'Compañero animatrónico que dispara notas doradas a los enemigos.',
    bonusText: 'Ataca automáticamente de noche'
  },
  {
    id: 'pack_turrets',
    category: 'pets',
    givePack: { item: 'jukebox_turret', qty: 3 },
    repeatable: true,
    name: 'Pack x3 Torretas Jukebox',
    rarity: 'Épico',
    price: 165,
    desc: '3 torretas musicales listas para defender tu base de noche.',
    bonusText: 'Consumible repetible'
  },
  {
    id: 'pack_doors_disco',
    category: 'pets',
    givePack: { item: 'fazbear_door', qty: 4, extraItem: 'disco_floor_item', extraQty: 12 },
    repeatable: true,
    name: 'Kit Pizzería Billie Jean',
    rarity: 'Raro',
    price: 120,
    desc: 'Incluye 4 Puertas Blindadas Fazbear + 12 Pistas Luminosas Billie Jean.',
    bonusText: 'Construcción rápida'
  },
  {
    id: 'veh_mooncar',
    category: 'pets',
    giveItem: 'mooncar',
    name: 'Auto Deportivo MoonCar 3D',
    rarity: 'Legendario',
    price: 335,
    desc: 'Auto deportivo neón con faros y velocidad turbo para explorar el mundo infinito.',
    bonusText: 'Velocidad x2.5 y embiste animatrónicos'
  },
  {
    id: 'pack_security',
    category: 'pets',
    givePack: { item: 'laser_door', qty: 4, extraItem: 'music_mine', extraQty: 6 },
    repeatable: true,
    name: 'Kit Trampas Láser FNAF',
    rarity: 'Épico',
    price: 175,
    desc: '4 Barreras Láser (electrocutan animatrónicos) + 6 Minas Musicales explosivas.',
    bonusText: 'Defensa definitiva'
  }
];
