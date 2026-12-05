// Motor WebGL 1.0 con Shaders Realistas estilo Minecraft BSL/SEUS
// (Cielo atmosférico con estrellas y halo solar, AO por vértice, sombras bajo techos/árboles,
//  luz cálida de antorchas, agua con ondas y reflejo Fresnel, viento en hojas y ACES Tone Mapping)
(function () {
  // === 1. SHADER DE CIELO ATMOSFÉRICO ===
  const VS_SKY = `
    attribute vec2 aPos;
    varying vec2 vNDC;
    void main() {
      vNDC = aPos;
      gl_Position = vec4(aPos, 0.999, 1.0);
    }
  `;

  const FS_SKY = `
    precision mediump float;
    uniform vec3 uCamFwd;
    uniform vec3 uCamRight;
    uniform vec3 uCamUp;
    uniform float uAspect;
    uniform float uTanHalfFov;
    uniform vec3 uSunDir;
    uniform vec3 uSkyTop;
    uniform vec3 uSkyHoriz;
    uniform float uNight;
    uniform float uTime;
    varying vec2 vNDC;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    void main() {
      vec3 dir = normalize(
        uCamFwd +
        uCamRight * (vNDC.x * uAspect * uTanHalfFov) +
        uCamUp * (vNDC.y * uTanHalfFov)
      );
      float h = clamp(dir.y, 0.0, 1.0);
      vec3 col = mix(uSkyHoriz, uSkyTop, pow(h, 0.55));

      // Halo y disco solar
      float sunDot = max(0.0, dot(dir, uSunDir));
      float sunGlow = pow(sunDot, 8.0) * 0.45 * (1.0 - uNight);
      float sunCore = smoothstep(0.9965, 0.9985, sunDot) * (1.0 - uNight);
      col += vec3(1.0, 0.86, 0.58) * sunGlow + vec3(1.0, 0.98, 0.88) * sunCore * 1.4;

      // Luna y resplandor nocturno
      float moonDot = max(0.0, dot(dir, -uSunDir));
      float moonGlow = pow(moonDot, 18.0) * 0.28 * uNight;
      float moonCore = smoothstep(0.997, 0.9985, moonDot) * uNight;
      col += vec3(0.55, 0.72, 1.0) * moonGlow + vec3(0.92, 0.96, 1.0) * moonCore;

      // Estrellas parpadeantes de noche
      if (uNight > 0.1 && dir.y > 0.05) {
        vec2 suv = floor(dir.xz / (dir.y + 0.25) * 85.0);
        float st = hash(suv);
        if (st > 0.991) {
          float tw = 0.55 + 0.45 * sin(uTime * 3.0 + st * 90.0);
          col += vec3(0.85, 0.92, 1.0) * tw * uNight * smoothstep(0.05, 0.3, dir.y);
        }
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // === 2. SHADER REALISTA DE TERRENO, FOLLAJE CON VIENTO Y AGUA CON ONDAS ===
  const VS_TERRAIN = `
    precision highp float;
    attribute vec3 aPos;
    attribute vec2 aUV;
    attribute vec3 aNorm;
    attribute vec4 aLight; // x=ao, y=skyVis, z=torchLight, w=wave
    uniform mat4 uVP;
    uniform mediump vec3 uCam;
    uniform mediump float uTime;
    uniform mediump float uWater;
    varying vec2 vUV;
    varying vec3 vNorm;
    varying vec3 vWorldPos;
    varying vec3 vLight;
    varying float vDist;
    void main() {
      vec3 pos = aPos;
      if (aLight.w > 0.1) {
        float w = sin(uTime * 2.4 + pos.x * 0.9 + pos.z * 0.7) * 0.055 * aLight.w;
        pos.x += w;
        pos.z += cos(uTime * 2.0 + pos.z * 0.8) * 0.035 * aLight.w;
      }
      if (uWater > 0.5) {
        pos.y += sin(uTime * 2.6 + pos.x * 1.4 + pos.z * 1.1) * 0.045;
      }
      vUV = aUV;
      vNorm = aNorm;
      vWorldPos = pos;
      vLight = aLight.xyz;
      vDist = length(pos - uCam);
      gl_Position = uVP * vec4(pos, 1.0);
    }
  `;

  const FS_TERRAIN = `
    precision mediump float;
    uniform sampler2D uTex;
    uniform vec3 uCam;
    uniform vec3 uSunDir;
    uniform vec3 uSunCol;
    uniform vec3 uSkyHoriz;
    uniform vec3 uSkyTop;
    uniform float uSunStrength;
    uniform float uTime;
    uniform float uFogStart;
    uniform float uFogEnd;
    uniform float uAlpha;
    uniform float uCutout;
    uniform float uWater;
    varying vec2 vUV;
    varying vec3 vNorm;
    varying vec3 vWorldPos;
    varying vec3 vLight; // x=ao, y=skyVis, z=torch
    varying float vDist;

    vec3 aces(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    void main() {
      vec4 tex = texture2D(uTex, vUV);
      if (uCutout > 0.5 && tex.a < 0.45) discard;

      vec3 N = normalize(vNorm);
      vec3 V = normalize(uCam - vWorldPos);
      float ao = vLight.x;
      float skyVis = vLight.y;
      float torch = vLight.z;

      // Brillo cálido suave en antorchas (sin parpadeo brusco)
      float flicker = 0.985 + 0.015 * sin(uTime * 2.2);

      // Luz solar direccional + luz hemisférica del cielo (sombras azuladas realistas!)
      float ndl = max(0.0, dot(N, uSunDir));
      vec3 sunTerm = uSunCol * ndl * uSunStrength * skyVis * 0.95;
      vec3 ambSky = mix(vec3(0.09, 0.11, 0.18), uSkyHoriz * 0.65, uSunStrength);
      vec3 hemi = mix(ambSky * 0.55, ambSky * 1.05, N.y * 0.5 + 0.5) * (0.35 + 0.65 * skyVis);

      // Luz cálida de antorchas, piedra luminosa y pista Billie Jean
      vec3 torchCol = vec3(1.0, 0.66, 0.30) * (torch * torch * 1.25 * flicker);

      vec3 col;
      float alpha = tex.a * uAlpha;

      if (uWater > 0.5) {
        // Agua realista con ondas, reflejo Fresnel del cielo y brillo especular del sol
        float r1 = sin(vWorldPos.x * 3.2 + uTime * 2.8) * cos(vWorldPos.z * 2.9 - uTime * 2.2);
        float r2 = sin((vWorldPos.x + vWorldPos.z) * 5.0 - uTime * 3.6);
        vec3 wN = normalize(vec3(r1 * 0.11 + r2 * 0.05, 1.0, r1 * 0.09 - r2 * 0.05));
        float fresnel = pow(1.0 - max(0.0, dot(wN, V)), 3.2);
        vec3 reflCol = mix(uSkyHoriz, uSkyTop, 0.35);
        vec3 deepCol = tex.rgb * (hemi + sunTerm * 0.7) * 0.72;
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(0.0, dot(wN, H)), 48.0) * uSunStrength * 1.35;
        col = mix(deepCol, reflCol, clamp(fresnel * 0.78 + 0.12, 0.0, 0.88)) + uSunCol * spec + torchCol * 0.4;
        alpha = clamp(0.62 + fresnel * 0.32, 0.62, 0.94);
      } else {
        // Bloques emisivos (antorchas, glowstone, pista Billie Jean) brillan con intensidad propia
        float em = max(0.0, torch - 1.0) * 3.5;
        vec3 lighting = (hemi + sunTerm) * ao + torchCol + vec3(em);
        col = tex.rgb * lighting;
        // Sutil brillo especular en bloques húmedos/minerales mirando hacia el sol
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(0.0, dot(N, H)), 24.0) * uSunStrength * skyVis * 0.10;
        col += uSunCol * spec * ao;
      }

      col = aces(col * 1.08);

      // Niebla atmosférica exponencial suave que se funde con el horizonte
      float fogF = clamp((vDist - uFogStart) / max(1.0, uFogEnd - uFogStart), 0.0, 1.0);
      fogF = fogF * fogF * (3.0 - 2.0 * fogF);
      col = mix(col, uSkyHoriz, fogF);

      gl_FragColor = vec4(col, alpha);
    }
  `;

  // === 3. SHADER REALISTA DE ENTIDADES 3D (ANIMALES, ANIMATRÓNICOS, NUBES, SOMBRAS) ===
  const VS_BOX = `
    precision highp float;
    attribute vec3 aPos;
    attribute vec4 aCol;
    uniform mat4 uVP;
    uniform mediump vec3 uCam;
    varying vec4 vCol;
    varying float vDist;
    void main() {
      vCol = aCol;
      vDist = length(aPos - uCam);
      gl_Position = uVP * vec4(aPos, 1.0);
    }
  `;

  const FS_BOX = `
    precision mediump float;
    uniform vec3 uSkyHoriz;
    uniform float uFogStart;
    uniform float uFogEnd;
    varying vec4 vCol;
    varying float vDist;
    vec3 aces(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }
    void main() {
      vec3 col = aces(vCol.rgb * 1.05);
      float fogF = clamp((vDist - uFogStart) / max(1.0, uFogEnd - uFogStart), 0.0, 1.0);
      fogF = fogF * fogF * 0.88;
      col = mix(col, uSkyHoriz, fogF);
      gl_FragColor = vec4(col, vCol.a);
    }
  `;

  const CUBE_FACES = [
    { n: [1, 0, 0], v: [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]] },
    { n: [-1, 0, 0], v: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]] },
    { n: [0, 1, 0], v: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
    { n: [0, -1, 0], v: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] },
    { n: [0, 0, 1], v: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] },
    { n: [0, 0, -1], v: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] }
  ];
  const QUAD_IDX = [0, 1, 2, 0, 2, 3];

  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4Mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        o[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  function mat4View(cx, cy, cz, yaw, pitch) {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const fx = -syaw * cp, fy = sp, fz = -cyaw * cp;
    const rx = cyaw, ry = 0, rz = -syaw;
    const ux = syaw * sp, uy = cp, uz = cyaw * sp;
    return {
      mat: new Float32Array([
        rx, ux, -fx, 0,
        ry, uy, -fy, 0,
        rz, uz, -fz, 0,
        -(rx * cx + ry * cy + rz * cz),
        -(ux * cx + uy * cy + uz * cz),
        (fx * cx + fy * cy + fz * cz),
        1
      ]),
      fwd: [fx, fy, fz],
      right: [rx, ry, rz],
      up: [ux, uy, uz]
    };
  }

  class Renderer3D {
    constructor(canvas) {
      this.canvas = canvas;
      const ctxOpts = { antialias: true, alpha: false, depth: true, powerPreference: 'high-performance', preserveDrawingBuffer: false };
      const gl = canvas.getContext('webgl', ctxOpts) || canvas.getContext('experimental-webgl', ctxOpts);
      if (!gl) throw new Error('Tu dispositivo no soporta WebGL 3D');
      this.gl = gl;

      this.pSky = this.compileProgram(VS_SKY, FS_SKY);
      this.pTerr = this.compileProgram(VS_TERRAIN, FS_TERRAIN);
      this.pBox = this.compileProgram(VS_BOX, FS_BOX);

      this.sLoc = {
        aPos: gl.getAttribLocation(this.pSky, 'aPos'),
        uCamFwd: gl.getUniformLocation(this.pSky, 'uCamFwd'),
        uCamRight: gl.getUniformLocation(this.pSky, 'uCamRight'),
        uCamUp: gl.getUniformLocation(this.pSky, 'uCamUp'),
        uAspect: gl.getUniformLocation(this.pSky, 'uAspect'),
        uTanHalfFov: gl.getUniformLocation(this.pSky, 'uTanHalfFov'),
        uSunDir: gl.getUniformLocation(this.pSky, 'uSunDir'),
        uSkyTop: gl.getUniformLocation(this.pSky, 'uSkyTop'),
        uSkyHoriz: gl.getUniformLocation(this.pSky, 'uSkyHoriz'),
        uNight: gl.getUniformLocation(this.pSky, 'uNight'),
        uTime: gl.getUniformLocation(this.pSky, 'uTime')
      };

      this.tLoc = {
        aPos: gl.getAttribLocation(this.pTerr, 'aPos'),
        aUV: gl.getAttribLocation(this.pTerr, 'aUV'),
        aNorm: gl.getAttribLocation(this.pTerr, 'aNorm'),
        aLight: gl.getAttribLocation(this.pTerr, 'aLight'),
        uVP: gl.getUniformLocation(this.pTerr, 'uVP'),
        uCam: gl.getUniformLocation(this.pTerr, 'uCam'),
        uTex: gl.getUniformLocation(this.pTerr, 'uTex'),
        uSunDir: gl.getUniformLocation(this.pTerr, 'uSunDir'),
        uSunCol: gl.getUniformLocation(this.pTerr, 'uSunCol'),
        uSkyHoriz: gl.getUniformLocation(this.pTerr, 'uSkyHoriz'),
        uSkyTop: gl.getUniformLocation(this.pTerr, 'uSkyTop'),
        uSunStrength: gl.getUniformLocation(this.pTerr, 'uSunStrength'),
        uTime: gl.getUniformLocation(this.pTerr, 'uTime'),
        uFogStart: gl.getUniformLocation(this.pTerr, 'uFogStart'),
        uFogEnd: gl.getUniformLocation(this.pTerr, 'uFogEnd'),
        uAlpha: gl.getUniformLocation(this.pTerr, 'uAlpha'),
        uCutout: gl.getUniformLocation(this.pTerr, 'uCutout'),
        uWater: gl.getUniformLocation(this.pTerr, 'uWater')
      };

      this.bLoc = {
        aPos: gl.getAttribLocation(this.pBox, 'aPos'),
        aCol: gl.getAttribLocation(this.pBox, 'aCol'),
        uVP: gl.getUniformLocation(this.pBox, 'uVP'),
        uCam: gl.getUniformLocation(this.pBox, 'uCam'),
        uSkyHoriz: gl.getUniformLocation(this.pBox, 'uSkyHoriz'),
        uFogStart: gl.getUniformLocation(this.pBox, 'uFogStart'),
        uFogEnd: gl.getUniformLocation(this.pBox, 'uFogEnd')
      };

      // Quad de pantalla completa para el cielo atmosférico
      this.skyBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.skyBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

      this.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ATLAS);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      this.boxBuf = gl.createBuffer();
      this.boxData = [];
      this.transBoxData = [];
      this.lineBuf = gl.createBuffer();
      this.lineData = [];

      this.curSunDir = [0.4, 0.85, 0.3];
      this.curSunCol = [1.0, 0.95, 0.85];

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      this.resize();
    }

    compileProgram(vsSrc, fsSrc) {
      const gl = this.gl;
      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, vsSrc));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fsSrc));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      return p;
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    uploadChunk(world, chunk) {
      const gl = this.gl;
      const m = world.buildMeshData(chunk);
      if (chunk.mesh && chunk.mesh.dispose) chunk.mesh.dispose();
      const mk = (arr) => {
        if (!arr.length) return { buf: null, count: 0 };
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
        return { buf, count: arr.length / 12 };
      };
      const op = mk(m.opaque), cu = mk(m.cutout), wa = mk(m.water);
      chunk.mesh = {
        op, cu, wa,
        dispose() {
          if (op.buf) gl.deleteBuffer(op.buf);
          if (cu.buf) gl.deleteBuffer(cu.buf);
          if (wa.buf) gl.deleteBuffer(wa.buf);
        }
      };
      chunk.dirty = false;
    }

    beginBoxes() {
      this.boxData.length = 0;
      this.transBoxData.length = 0;
      this.lineData.length = 0;
    }

    // Caja 3D con iluminación direccional realista (sol cálido + sombra azulada del cielo)
    addBox(cx, cy, cz, sx, sy, sz, rgb, yaw = 0, alpha = 1, emissive = false, sunLight = 1) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const sd = this.curSunDir, sc = this.curSunCol;
      const out = (alpha < 0.99) ? this.transBoxData : this.boxData;
      for (let f = 0; f < 6; f++) {
        const fc = CUBE_FACES[f];
        let r, g, b;
        if (emissive) {
          r = rgb[0]; g = rgb[1]; b = rgb[2];
        } else {
          // Normal rotada por yaw
          const nx = fc.n[0] * c + fc.n[2] * s;
          const ny = fc.n[1];
          const nz = -fc.n[0] * s + fc.n[2] * c;
          const ndl = Math.max(0, nx * sd[0] + ny * sd[1] + nz * sd[2]);
          const hemi = (ny * 0.5 + 0.5) * 0.35 + 0.22;
          const ambR = hemi * (0.45 + 0.45 * sunLight);
          const ambG = hemi * (0.50 + 0.45 * sunLight);
          const ambB = hemi * (0.68 + 0.32 * sunLight);
          const dVal = ndl * sunLight * 0.85;
          r = rgb[0] * (ambR + sc[0] * dVal);
          g = rgb[1] * (ambG + sc[1] * dVal);
          b = rgb[2] * (ambB + sc[2] * dVal);
        }
        for (let k = 0; k < 6; k++) {
          const v = fc.v[QUAD_IDX[k]];
          const lx = v[0] * sx, ly = v[1] * sy, lz = v[2] * sz;
          out.push(cx + lx * c + lz * s, cy + ly, cz - lx * s + lz * c, r, g, b, alpha);
        }
      }
    }

    // Sombra suave en el suelo debajo de animales y animatrónicos (sin Z-fighting)
    addShadow(x, y, z, radius) {
      this.addBox(x, y + 0.045, z, radius * 1.75, 0.012, radius * 1.75, [0.02, 0.03, 0.06], 0, 0.34, true, 1);
    }

    addBlockOutline(bx, by, bz) {
      const e = 0.006;
      const x0 = bx - e, y0 = by - e, z0 = bz - e;
      const x1 = bx + 1 + e, y1 = by + 1 + e, z1 = bz + 1 + e;
      const segs = [
        [x0, y0, z0, x1, y0, z0], [x1, y0, z0, x1, y0, z1], [x1, y0, z1, x0, y0, z1], [x0, y0, z1, x0, y0, z0],
        [x0, y1, z0, x1, y1, z0], [x1, y1, z0, x1, y1, z1], [x1, y1, z1, x0, y1, z1], [x0, y1, z1, x0, y1, z0],
        [x0, y0, z0, x0, y1, z0], [x1, y0, z0, x1, y1, z0], [x1, y0, z1, x1, y1, z1], [x0, y0, z1, x0, y1, z1]
      ];
      for (const p of segs) {
        this.lineData.push(p[0], p[1], p[2], 0, 0, 0, 0.8, p[3], p[4], p[5], 0, 0, 0, 0.8);
      }
    }

    render(world, cam, env, drawEntitiesFn) {
      const gl = this.gl;
      this.resize();

      let rebuilt = 0;
      for (const c of world.chunks.values()) {
        if (c.dirty && rebuilt < 2) {
          this.uploadChunk(world, c);
          rebuilt++;
        }
      }

      const sun = env.sun;
      const night = Math.max(0, Math.min(1, 1.0 - (sun - 0.25) / 0.55));
      const sunDir = [Math.cos(env.sunAngle) * 0.85, Math.sin(env.sunAngle), -0.42];
      const sdLen = Math.hypot(sunDir[0], sunDir[1], sunDir[2]) || 1;
      sunDir[0] /= sdLen; sunDir[1] /= sdLen; sunDir[2] /= sdLen;
      this.curSunDir = sunDir;

      // Colores atmosféricos realistas (Nether Fazbear rojo oscuro, lluvia/tormenta, día, atardecer, noche)
      let skyTop, skyHoriz, sunCol;
      if (env.nether) {
        skyTop = [0.18, 0.03, 0.04];
        skyHoriz = [0.42, 0.08, 0.06];
        sunCol = [1.0, 0.45, 0.25];
      } else if (env.lightning > 0.05) {
        skyTop = [0.75, 0.85, 1.0];
        skyHoriz = [0.90, 0.94, 1.0];
        sunCol = [1.0, 1.0, 1.0];
      } else if (env.underwater) {
        skyTop = [0.06, 0.20, 0.44];
        skyHoriz = [0.12, 0.36, 0.62];
        sunCol = [0.55, 0.82, 1.0];
      } else if (night > 0.7) {
        skyTop = [0.02, 0.03, 0.09];
        skyHoriz = [0.06, 0.08, 0.17];
        sunCol = [0.42, 0.58, 0.92];
      } else if (env.rain) {
        skyTop = [0.22, 0.26, 0.34];
        skyHoriz = [0.40, 0.45, 0.52];
        sunCol = [0.72, 0.78, 0.86];
      } else if (sun < 0.85) {
        // Atardecer cinematográfico dorado-naranja
        const t = Math.max(0, Math.min(1, (0.85 - sun) / 0.5));
        skyTop = [0.18 + t * 0.14, 0.36 - t * 0.16, 0.78 - t * 0.35];
        skyHoriz = [0.76 + t * 0.22, 0.86 - t * 0.36, 0.96 - t * 0.66];
        sunCol = [1.0, 0.78 - t * 0.22, 0.52 - t * 0.26];
      } else {
        skyTop = [0.20, 0.48, 0.92];
        skyHoriz = [0.70, 0.86, 0.98];
        sunCol = [1.0, 0.96, 0.86];
      }
      this.curSunCol = sunCol;

      const fogStart = env.underwater ? 3 : 30;
      const fogEnd = env.underwater ? 18 : 66;
      const fovRad = 70 * Math.PI / 180;
      const aspect = this.canvas.width / this.canvas.height;
      const proj = mat4Perspective(fovRad, aspect, 0.25, 130);
      const viewObj = mat4View(cam.x, cam.y, cam.z, cam.yaw, cam.pitch);
      const vp = mat4Mul(proj, viewObj.mat);
      this.lastVP = vp;

      gl.clearColor(skyHoriz[0], skyHoriz[1], skyHoriz[2], 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // === 1. DIBUJAR CIELO ATMOSFÉRICO (GRADIENTE + SOL + LUNA + ESTRELLAS) ===
      gl.depthMask(false);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(this.pSky);
      gl.uniform3fv(this.sLoc.uCamFwd, viewObj.fwd);
      gl.uniform3fv(this.sLoc.uCamRight, viewObj.right);
      gl.uniform3fv(this.sLoc.uCamUp, viewObj.up);
      gl.uniform1f(this.sLoc.uAspect, aspect);
      gl.uniform1f(this.sLoc.uTanHalfFov, Math.tan(fovRad * 0.5));
      gl.uniform3fv(this.sLoc.uSunDir, sunDir);
      gl.uniform3fv(this.sLoc.uSkyTop, skyTop);
      gl.uniform3fv(this.sLoc.uSkyHoriz, skyHoriz);
      gl.uniform1f(this.sLoc.uNight, night);
      gl.uniform1f(this.sLoc.uTime, env.time);

      gl.bindBuffer(gl.ARRAY_BUFFER, this.skyBuf);
      gl.enableVertexAttribArray(this.sLoc.aPos);
      gl.vertexAttribPointer(this.sLoc.aPos, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disableVertexAttribArray(this.sLoc.aPos);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);

      // === 2. DIBUJAR TERRENO REALISTA (OPAQUE + CUTOUT CON VIENTO) ===
      gl.useProgram(this.pTerr);
      gl.uniformMatrix4fv(this.tLoc.uVP, false, vp);
      gl.uniform3f(this.tLoc.uCam, cam.x, cam.y, cam.z);
      gl.uniform3fv(this.tLoc.uSunDir, sunDir);
      gl.uniform3fv(this.tLoc.uSunCol, sunCol);
      gl.uniform3fv(this.tLoc.uSkyHoriz, skyHoriz);
      gl.uniform3fv(this.tLoc.uSkyTop, skyTop);
      gl.uniform1f(this.tLoc.uSunStrength, sun);
      gl.uniform1f(this.tLoc.uTime, env.time);
      gl.uniform1f(this.tLoc.uFogStart, fogStart);
      gl.uniform1f(this.tLoc.uFogEnd, fogEnd);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.uniform1i(this.tLoc.uTex, 0);

      gl.enableVertexAttribArray(this.tLoc.aPos);
      gl.enableVertexAttribArray(this.tLoc.aUV);
      gl.enableVertexAttribArray(this.tLoc.aNorm);
      gl.enableVertexAttribArray(this.tLoc.aLight);

      const drawPass = (pass, cutout, water, alpha) => {
        gl.uniform1f(this.tLoc.uCutout, cutout ? 1 : 0);
        gl.uniform1f(this.tLoc.uWater, water ? 1 : 0);
        gl.uniform1f(this.tLoc.uAlpha, alpha);
        for (const c of world.chunks.values()) {
          if (!c.mesh) continue;
          const b = c.mesh[pass];
          if (!b || !b.buf || !b.count) continue;
          gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
          gl.vertexAttribPointer(this.tLoc.aPos, 3, gl.FLOAT, false, 48, 0);
          gl.vertexAttribPointer(this.tLoc.aUV, 2, gl.FLOAT, false, 48, 12);
          gl.vertexAttribPointer(this.tLoc.aNorm, 3, gl.FLOAT, false, 48, 20);
          gl.vertexAttribPointer(this.tLoc.aLight, 4, gl.FLOAT, false, 48, 32);
          gl.drawArrays(gl.TRIANGLES, 0, b.count);
        }
      };

      drawPass('op', false, false, 1.0);
      drawPass('cu', true, false, 1.0);

      // === 3. NUBES VOLUMÉTRICAS + ENTIDADES 3D CON ILUMINACIÓN REALISTA ===
      this.beginBoxes();

      // Nubes suaves en 2 capas (blancas luminosas arriba, sombra azulada abajo)
      const cloudY = 55;
      const cloudShift = (env.time * 0.55) % 28;
      const baseCx = Math.floor(cam.x / 24) * 24;
      const baseCz = Math.floor(cam.z / 24) * 24;
      const cCol = [
        Math.min(1, skyHoriz[0] * 0.45 + sunCol[0] * 0.65 * sun + 0.14),
        Math.min(1, skyHoriz[1] * 0.45 + sunCol[1] * 0.65 * sun + 0.14),
        Math.min(1, skyHoriz[2] * 0.55 + sunCol[2] * 0.55 * sun + 0.18)
      ];
      for (let gx = -2; gx <= 2; gx++) {
        for (let gz = -2; gz <= 2; gz++) {
          if (((gx * 7 + gz * 13) & 3) === 0) {
            const cx = baseCx + gx * 24 + cloudShift - 14;
            const cz = baseCz + gz * 24;
            this.addBox(cx, cloudY, cz, 12, 1.6, 8, cCol, 0, 0.78, false, Math.max(0.35, sun));
            this.addBox(cx + 2, cloudY + 1.1, cz - 1, 7, 1.2, 5, cCol, 0, 0.72, false, Math.max(0.35, sun));
          }
        }
      }

      if (drawEntitiesFn) drawEntitiesFn(this, sun);

      gl.disableVertexAttribArray(this.tLoc.aLight);
      gl.disableVertexAttribArray(this.tLoc.aNorm);
      gl.disableVertexAttribArray(this.tLoc.aUV);
      gl.disableVertexAttribArray(this.tLoc.aPos);
      gl.useProgram(this.pBox);
      gl.uniformMatrix4fv(this.bLoc.uVP, false, vp);
      gl.uniform3f(this.bLoc.uCam, cam.x, cam.y, cam.z);
      gl.uniform3fv(this.bLoc.uSkyHoriz, skyHoriz);
      gl.uniform1f(this.bLoc.uFogStart, fogStart);
      gl.uniform1f(this.bLoc.uFogEnd, fogEnd);

      gl.enableVertexAttribArray(this.bLoc.aPos);
      gl.enableVertexAttribArray(this.bLoc.aCol);

      // Cajas opacas con escritura de profundidad
      if (this.boxData.length) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.boxBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.boxData), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.bLoc.aPos, 3, gl.FLOAT, false, 28, 0);
        gl.vertexAttribPointer(this.bLoc.aCol, 4, gl.FLOAT, false, 28, 12);
        gl.drawArrays(gl.TRIANGLES, 0, this.boxData.length / 7);
      }

      if (this.lineData.length) {
        gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.lineData), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.bLoc.aPos, 3, gl.FLOAT, false, 28, 0);
        gl.vertexAttribPointer(this.bLoc.aCol, 4, gl.FLOAT, false, 28, 12);
        gl.drawArrays(gl.LINES, 0, this.lineData.length / 7);
      }

      // Cajas translúcidas (sombras, nubes, parabrisas, lluvia) SIN escribir profundidad -> cero parpadeo!
      if (this.transBoxData.length) {
        gl.depthMask(false);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.boxBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.transBoxData), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(this.bLoc.aPos, 3, gl.FLOAT, false, 28, 0);
        gl.vertexAttribPointer(this.bLoc.aCol, 4, gl.FLOAT, false, 28, 12);
        gl.drawArrays(gl.TRIANGLES, 0, this.transBoxData.length / 7);
        gl.depthMask(true);
      }

      // === 4. AGUA REALISTA CON ONDAS, FRESNEL Y BRILLO SOLAR ===
      gl.disableVertexAttribArray(this.bLoc.aCol);
      gl.disableVertexAttribArray(this.bLoc.aPos);
      gl.useProgram(this.pTerr);
      gl.enableVertexAttribArray(this.tLoc.aPos);
      gl.enableVertexAttribArray(this.tLoc.aUV);
      gl.enableVertexAttribArray(this.tLoc.aNorm);
      gl.enableVertexAttribArray(this.tLoc.aLight);
      gl.depthMask(false);
      drawPass('wa', false, true, 0.82);
      gl.depthMask(true);
      // Limpiar TODOS los atributos de vértice al terminar el frame (evita parpadeo al volver a dibujar el cielo)
      gl.disableVertexAttribArray(this.tLoc.aLight);
      gl.disableVertexAttribArray(this.tLoc.aNorm);
      gl.disableVertexAttribArray(this.tLoc.aUV);
      gl.disableVertexAttribArray(this.tLoc.aPos);
    }
  }

  window.Renderer3D = Renderer3D;
})();
