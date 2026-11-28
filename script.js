(() => {
  const canvas = document.getElementById("cosmosCanvas");
  const gl = canvas.getContext("webgl", {
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });

  if (!gl) {
    document.body.innerHTML =
      '<div style="color:#fff;padding:40px;text-align:center;">您的浏览器不支持 WebGL，请升级浏览器后体验 3D 星空。</div>';
    return;
  }

  // ---------- Shaders ----------
  const vertexShaderSource = `
    precision highp float;

    attribute vec3 aPos0;
    attribute vec3 aPos1;
    attribute vec3 aPos2;
    attribute vec3 aRand; // x: size, y: colorT, z: phase

    uniform mat4 uProjection;
    uniform mat4 uView;
    uniform float uTime;
    uniform float uPixelRatio;
    uniform vec3 uWeights; // morph weights for 3 shapes
    uniform vec3 uMouse3D;
    uniform float uMouseActive;
    uniform float uShockTime;
    uniform vec3 uShockOrigin;
    uniform vec3 uColorCore;
    uniform vec3 uColorMid;
    uniform vec3 uColorOuter;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vTwinkle;

    mat2 rot2d(float a) {
      float s = sin(a);
      float c = cos(a);
      return mat2(c, -s, s, c);
    }

    void main() {
      // Morph between 3D formations
      vec3 pos = aPos0 * uWeights.x + aPos1 * uWeights.y + aPos2 * uWeights.z;

      // Differential orbital rotation for organic depth
      float distXZ = length(pos.xz);
      float spinSpeed = 0.08 + 0.32 / (0.6 + distXZ);
      float angle = uTime * spinSpeed * (0.65 + 0.35 * uWeights.y);
      pos.xz = rot2d(angle) * pos.xz;

      // Gentle vertical breathing wave
      pos.y += sin(uTime * 0.9 + aRand.z * 6.2831 + distXZ * 0.6) * 0.045;

      // Interactive 3D Mouse Gravity & Swirl
      float highlight = 0.0;
      if (uMouseActive > 0.001) {
        vec3 toMouse = pos - uMouse3D;
        float dMouse = length(toMouse);
        float radius = 2.6;
        if (dMouse < radius) {
          float falloff = smoothstep(radius, 0.0, dMouse);
          vec3 pushDir = normalize(toMouse + vec3(0.0001));
          // Slight outward displacement + tangential swirl
          vec3 swirl = cross(vec3(0.0, 1.0, 0.0), pushDir);
          pos += (pushDir * 0.48 + swirl * 0.35) * falloff * uMouseActive;
          highlight = falloff * uMouseActive;
        }
      }

      // Click Supernova Shockwave
      float shockGlow = 0.0;
      if (uShockTime > 0.0 && uShockTime < 2.6) {
        vec3 fromShock = pos - uShockOrigin;
        float dShock = length(fromShock);
        float waveRadius = uShockTime * 4.8;
        float waveBand = exp(-pow((dShock - waveRadius) * 1.45, 2.0));
        float decay = smoothstep(2.6, 0.2, uShockTime);
        vec3 shockDir = normalize(fromShock + vec3(0.0001));
        pos += shockDir * waveBand * 0.85 * decay;
        shockGlow = waveBand * decay;
      }

      vec4 mvPos = uView * vec4(pos, 1.0);
      gl_Position = uProjection * mvPos;

      float depth = max(0.8, -mvPos.z);
      float baseSize = mix(1.6, 5.2, aRand.x);
      float sizeBoost = 1.0 + highlight * 0.85 + shockGlow * 1.1;
      gl_PointSize = clamp((baseSize * sizeBoost * uPixelRatio * 9.5) / depth, 1.0, 36.0);

      // 3-stop radial color gradient
      float t = clamp(aRand.y, 0.0, 1.0);
      vec3 col = t < 0.45
        ? mix(uColorCore, uColorMid, t / 0.45)
        : mix(uColorMid, uColorOuter, (t - 0.45) / 0.55);

      // Boost luminance on interaction & shockwave
      col = mix(col, vec3(1.0, 0.98, 0.95), clamp(highlight * 0.55 + shockGlow * 0.75, 0.0, 0.9));

      vColor = col;
      vTwinkle = 0.75 + 0.25 * sin(uTime * (1.8 + aRand.x * 2.5) + aRand.z * 12.0);
      vAlpha = clamp(smoothstep(24.0, 4.0, depth) * (0.62 + 0.38 * aRand.x + shockGlow * 0.4), 0.12, 1.0);
    }
  `;

  const fragmentShaderSource = `
    precision highp float;

    varying vec3 vColor;
    varying float vAlpha;
    varying float vTwinkle;

    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float d = length(uv);
      if (d > 0.5) discard;

      // Physically inspired luminous star profile: crisp hot core + soft optical halo
      float core = exp(-d * d * 34.0);
      float halo = pow(max(0.0, 1.0 - d * 2.0), 2.8) * 0.52;
      float intensity = (core + halo) * vTwinkle;

      vec3 finalColor = mix(vColor, vec3(1.0), core * 0.65);
      gl_FragColor = vec4(finalColor * intensity, intensity * vAlpha);
    }
  `;

  // Background Starfield Shaders
  const bgVertSource = `
    precision mediump float;
    attribute vec3 aPos;
    attribute float aSize;
    uniform mat4 uProjection;
    uniform mat4 uView;
    uniform float uTime;
    uniform float uPixelRatio;
    varying float vAlpha;

    void main() {
      vec4 mvPos = uView * vec4(aPos, 1.0);
      gl_Position = uProjection * mvPos;
      gl_PointSize = clamp(aSize * uPixelRatio * 1.4, 1.0, 4.0);
      vAlpha = 0.25 + 0.35 * sin(uTime * 0.8 + aPos.x * 3.1 + aPos.y * 2.7);
    }
  `;

  const bgFragSource = `
    precision mediump float;
    varying float vAlpha;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float glow = pow(1.0 - d * 2.0, 2.0);
      gl_FragColor = vec4(0.82, 0.88, 1.0, glow * vAlpha);
    }
  `;

  function compileShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  }

  function createProgram(vsSource, fsSource) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return null;
    }
    return prog;
  }

  const mainProg = createProgram(vertexShaderSource, fragmentShaderSource);
  const bgProg = createProgram(bgVertSource, bgFragSource);

  // ---------- Generate 32,000 3D Particles ----------
  const COUNT = 32000;
  const pos0 = new Float32Array(COUNT * 3); // Spiral Galaxy
  const pos1 = new Float32Array(COUNT * 3); // Black Hole Singularity
  const pos2 = new Float32Array(COUNT * 3); // Quantum Sphere & Rings
  const rand = new Float32Array(COUNT * 3);

  function gaussianRandom() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  }

  const branches = 4;
  for (let i = 0; i < COUNT; i++) {
    const i3 = i * 3;

    // 1. Spiral Galaxy (Logarithmic 4-arm galaxy with dense luminous core)
    const rNorm = Math.pow(Math.random(), 1.65);
    const radius = rNorm * 6.8;
    const branchAngle = ((i % branches) / branches) * Math.PI * 2;
    const spinAngle = radius * 1.15;
    const scatter = (0.18 + rNorm * 0.95);
    const gx = Math.cos(branchAngle + spinAngle) * radius + gaussianRandom() * scatter * 0.45;
    const gz = Math.sin(branchAngle + spinAngle) * radius + gaussianRandom() * scatter * 0.45;
    const gy = gaussianRandom() * (0.55 * Math.exp(-radius * 0.42) + 0.08);
    pos0[i3] = gx;
    pos0[i3 + 1] = gy;
    pos0[i3 + 2] = gz;

    // 2. Black Hole Singularity (Event Horizon + Warped Accretion Disk + Relativistic Jets)
    const kind = Math.random();
    if (kind < 0.78) {
      // Accretion disk
      const br = 1.35 + Math.pow(Math.random(), 1.8) * 5.8;
      const ba = Math.random() * Math.PI * 2;
      const warp = Math.sin(ba * 2.0) * 0.16 * (br / 6.0);
      pos1[i3] = Math.cos(ba) * br;
      pos1[i3 + 1] = gaussianRandom() * (0.06 + (br - 1.3) * 0.03) + warp;
      pos1[i3 + 2] = Math.sin(ba) * br;
    } else if (kind < 0.92) {
      // Photon ring / Gravitational lensing halo
      const pr = 1.32 + Math.random() * 0.45;
      const pa = Math.random() * Math.PI * 2;
      const tilt = (Math.random() - 0.5) * 0.35;
      pos1[i3] = Math.cos(pa) * pr;
      pos1[i3 + 1] = Math.sin(pa) * pr;
      pos1[i3 + 2] = gaussianRandom() * 0.12 + tilt;
    } else {
      // Relativistic polar jets
      const sign = Math.random() < 0.5 ? 1 : -1;
      const h = 1.4 + Math.pow(Math.random(), 1.3) * 4.8;
      const spread = 0.08 + h * 0.09;
      const ja = Math.random() * Math.PI * 2;
      pos1[i3] = Math.cos(ja) * spread * Math.random();
      pos1[i3 + 1] = sign * h;
      pos1[i3 + 2] = Math.sin(ja) * spread * Math.random();
    }

    // 3. Quantum Sphere + Tilted Orbital Rings
    if (i < COUNT * 0.62) {
      // Golden ratio Fibonacci sphere shell with subtle volumetric depth
      const idx = i / (COUNT * 0.62);
      const phi = Math.acos(1 - 2 * idx);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const sr = 2.45 + gaussianRandom() * 0.08;
      pos2[i3] = sr * Math.sin(phi) * Math.cos(theta);
      pos2[i3 + 1] = sr * Math.cos(phi);
      pos2[i3 + 2] = sr * Math.sin(phi) * Math.sin(theta);
    } else {
      // Dual tilted Saturn-like quantum rings
      const ringSet = i % 2 === 0 ? 1 : -1;
      const rr = (ringSet === 1 ? 3.5 : 4.5) + Math.random() * 1.15;
      const ra = Math.random() * Math.PI * 2;
      let rx = Math.cos(ra) * rr;
      let ry = gaussianRandom() * 0.04;
      let rz = Math.sin(ra) * rr;
      // Tilt ring
      const tiltAngle = ringSet === 1 ? 0.42 : -0.58;
      const cosT = Math.cos(tiltAngle);
      const sinT = Math.sin(tiltAngle);
      const ty = ry * cosT - rz * sinT;
      const tz = ry * sinT + rz * cosT;
      pos2[i3] = rx;
      pos2[i3 + 1] = ty;
      pos2[i3 + 2] = tz;
    }

    // Random attributes: size, radial color parameter, phase
    rand[i3] = Math.pow(Math.random(), 2.2);
    rand[i3 + 1] = Math.min(1.0, rNorm * 0.92 + Math.random() * 0.15);
    rand[i3 + 2] = Math.random();
  }

  function createBuffer(data) {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buf;
  }

  const bufPos0 = createBuffer(pos0);
  const bufPos1 = createBuffer(pos1);
  const bufPos2 = createBuffer(pos2);
  const bufRand = createBuffer(rand);

  // Background distant stars (2,400 stars on a large sphere)
  const BG_COUNT = 2400;
  const bgPos = new Float32Array(BG_COUNT * 3);
  const bgSize = new Float32Array(BG_COUNT);
  for (let i = 0; i < BG_COUNT; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = 18 + Math.random() * 18;
    bgPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    bgPos[i * 3 + 1] = r * Math.cos(phi);
    bgPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    bgSize[i] = 0.6 + Math.random() * 1.6;
  }
  const bufBgPos = createBuffer(bgPos);
  const bufBgSize = createBuffer(bgSize);

  // ---------- Minimal Matrix Math (Zero Dependencies) ----------
  function perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function lookAt(eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let len = Math.hypot(zx, zy, zz);
    zx /= len; zy /= len; zz /= len;

    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    len = Math.hypot(xx, xy, xz);
    xx /= len; xy /= len; xz /= len;

    let yx = zy * xz - zz * xy;
    let yy = zz * xx - zx * xz;
    let yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]),
      1
    ]);
  }

  // ---------- Palettes & Mode Metadata ----------
  const palettes = [
    {
      core: [1.0, 0.96, 0.88],
      mid: [0.34, 0.64, 1.0],
      outer: [0.56, 0.28, 0.96]
    },
    {
      core: [1.0, 0.97, 0.86],
      mid: [0.98, 0.62, 0.14],
      outer: [0.85, 0.18, 0.28]
    },
    {
      core: [0.92, 0.99, 1.0],
      mid: [0.18, 0.85, 0.78],
      outer: [0.22, 0.45, 0.98]
    }
  ];

  const modeMeta = [
    { label: "01 / SPIRAL GALAXY", title: "深空星系" },
    { label: "02 / EVENT HORIZON", title: "黑洞视界" },
    { label: "03 / QUANTUM SPHERE", title: "量子星环" }
  ];

  let targetShape = 0;
  const weights = [1, 0, 0];
  let targetPalette = 0;
  const curCore = [...palettes[0].core];
  const curMid = [...palettes[0].mid];
  const curOuter = [...palettes[0].outer];

  // ---------- Camera & Interaction State ----------
  let yaw = 0.4;
  let pitch = 0.48;
  let targetYaw = 0.4;
  let targetPitch = 0.48;
  let distance = 11.2;
  let targetDistance = 11.2;
  let autoRotate = true;

  let isDragging = false;
  let dragMoved = false;
  let lastX = 0;
  let lastY = 0;

  let mouseNDC = [0, 0];
  let mouseActiveTarget = 0;
  let mouseActive = 0;
  let mouse3D = [0, 0, 0];

  let shockTime = 99;
  let shockOrigin = [0, 0, 0];

  // Resize handler
  let pixelRatio = 1;
  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * pixelRatio);
    canvas.height = Math.floor(window.innerHeight * pixelRatio);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  window.addEventListener("resize", resize);
  resize();

  // Pointer Controls
  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragMoved = false;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    mouseNDC[0] = (e.clientX / window.innerWidth) * 2 - 1;
    mouseNDC[1] = -(e.clientY / window.innerHeight) * 2 + 1;
    mouseActiveTarget = 1;

    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.hypot(dx, dy) > 3) dragMoved = true;
    lastX = e.clientX;
    lastY = e.clientY;

    targetYaw -= dx * 0.0055;
    targetPitch = Math.max(-1.25, Math.min(1.25, targetPitch + dy * 0.0055));
  });

  canvas.addEventListener("pointerup", (e) => {
    isDragging = false;
    if (!dragMoved) {
      // Trigger 3D Supernova Shockwave
      shockTime = 0.001;
      shockOrigin = [...mouse3D];
    }
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener("pointerleave", () => {
    mouseActiveTarget = 0;
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      targetDistance = Math.max(4.5, Math.min(20.0, targetDistance + e.deltaY * 0.008));
    },
    { passive: false }
  );

  // ---------- UI Wiring ----------
  const shapeSwitcher = document.getElementById("shapeSwitcher");
  const paletteSwitcher = document.getElementById("paletteSwitcher");
  const nebulaBackdrop = document.getElementById("nebulaBackdrop");
  const modeLabel = document.getElementById("modeLabel");
  const heroTitle = document.getElementById("heroTitle");
  const autoRotateBtn = document.getElementById("autoRotateBtn");
  const zenBtn = document.getElementById("zenBtn");
  const exitZenBtn = document.getElementById("exitZenBtn");
  const uiLayer = document.getElementById("uiLayer");

  autoRotateBtn.classList.add("active");

  shapeSwitcher.addEventListener("click", (e) => {
    const btn = e.target.closest(".dock-btn");
    if (!btn) return;
    document.querySelectorAll(".dock-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    targetShape = Number(btn.dataset.shape);
    modeLabel.textContent = modeMeta[targetShape].label;
    heroTitle.textContent = modeMeta[targetShape].title;
    // Trigger subtle pulse on shape change
    shockTime = 0.001;
    shockOrigin = [0, 0, 0];
  });

  paletteSwitcher.addEventListener("click", (e) => {
    const btn = e.target.closest(".swatch");
    if (!btn) return;
    document.querySelectorAll(".swatch").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    targetPalette = Number(btn.dataset.palette);
    nebulaBackdrop.className = `nebula-backdrop palette-${targetPalette}`;
  });

  autoRotateBtn.addEventListener("click", () => {
    autoRotate = !autoRotate;
    autoRotateBtn.classList.toggle("active", autoRotate);
  });

  zenBtn.addEventListener("click", () => {
    uiLayer.classList.add("zen-hidden");
    exitZenBtn.classList.remove("hidden");
  });

  exitZenBtn.addEventListener("click", () => {
    uiLayer.classList.remove("zen-hidden");
    exitZenBtn.classList.add("hidden");
  });

  // ---------- Uniform & Attribute Locations ----------
  const loc = {
    aPos0: gl.getAttribLocation(mainProg, "aPos0"),
    aPos1: gl.getAttribLocation(mainProg, "aPos1"),
    aPos2: gl.getAttribLocation(mainProg, "aPos2"),
    aRand: gl.getAttribLocation(mainProg, "aRand"),
    uProjection: gl.getUniformLocation(mainProg, "uProjection"),
    uView: gl.getUniformLocation(mainProg, "uView"),
    uTime: gl.getUniformLocation(mainProg, "uTime"),
    uPixelRatio: gl.getUniformLocation(mainProg, "uPixelRatio"),
    uWeights: gl.getUniformLocation(mainProg, "uWeights"),
    uMouse3D: gl.getUniformLocation(mainProg, "uMouse3D"),
    uMouseActive: gl.getUniformLocation(mainProg, "uMouseActive"),
    uShockTime: gl.getUniformLocation(mainProg, "uShockTime"),
    uShockOrigin: gl.getUniformLocation(mainProg, "uShockOrigin"),
    uColorCore: gl.getUniformLocation(mainProg, "uColorCore"),
    uColorMid: gl.getUniformLocation(mainProg, "uColorMid"),
    uColorOuter: gl.getUniformLocation(mainProg, "uColorOuter")
  };

  const bgLoc = {
    aPos: gl.getAttribLocation(bgProg, "aPos"),
    aSize: gl.getAttribLocation(bgProg, "aSize"),
    uProjection: gl.getUniformLocation(bgProg, "uProjection"),
    uView: gl.getUniformLocation(bgProg, "uView"),
    uTime: gl.getUniformLocation(bgProg, "uTime"),
    uPixelRatio: gl.getUniformLocation(bgProg, "uPixelRatio")
  };

  // ---------- Render Loop ----------
  let lastTime = performance.now();
  let elapsed = 0;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function render(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    if (autoRotate && !isDragging) {
      targetYaw += dt * 0.14;
    }

    // Smooth damped camera
    const damp = 1 - Math.exp(-6.5 * dt);
    yaw = lerp(yaw, targetYaw, damp);
    pitch = lerp(pitch, targetPitch, damp);
    distance = lerp(distance, targetDistance, damp);
    mouseActive = lerp(mouseActive, mouseActiveTarget, 1 - Math.exp(-5 * dt));

    if (shockTime < 5.0) {
      shockTime += dt;
    }

    // Smooth morph weights
    const morphRate = 1 - Math.exp(-3.8 * dt);
    for (let i = 0; i < 3; i++) {
      weights[i] = lerp(weights[i], i === targetShape ? 1 : 0, morphRate);
    }

    // Smooth palette transitions
    const pal = palettes[targetPalette];
    const colRate = 1 - Math.exp(-4.0 * dt);
    for (let i = 0; i < 3; i++) {
      curCore[i] = lerp(curCore[i], pal.core[i], colRate);
      curMid[i] = lerp(curMid[i], pal.mid[i], colRate);
      curOuter[i] = lerp(curOuter[i], pal.outer[i], colRate);
    }

    // Compute camera position on sphere
    const cosP = Math.cos(pitch);
    const eye = [
      distance * cosP * Math.sin(yaw),
      distance * Math.sin(pitch),
      distance * cosP * Math.cos(yaw)
    ];

    // Map 2D mouse to approximate 3D interaction plane facing camera
    const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
    const upCam = [
      -Math.sin(pitch) * Math.sin(yaw),
      Math.cos(pitch),
      -Math.sin(pitch) * Math.cos(yaw)
    ];
    const scalePlane = distance * 0.48;
    const aspect = canvas.width / canvas.height;
    mouse3D[0] = (right[0] * mouseNDC[0] * aspect + upCam[0] * mouseNDC[1]) * scalePlane;
    mouse3D[1] = (right[1] * mouseNDC[0] * aspect + upCam[1] * mouseNDC[1]) * scalePlane;
    mouse3D[2] = (right[2] * mouseNDC[0] * aspect + upCam[2] * mouseNDC[1]) * scalePlane;

    const projMat = perspective(Math.PI / 3.4, aspect, 0.1, 100.0);
    const viewMat = lookAt(eye, [0, 0, 0], [0, 1, 0]);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    // 1. Draw Background Distant Stars
    gl.useProgram(bgProg);
    gl.uniformMatrix4fv(bgLoc.uProjection, false, projMat);
    gl.uniformMatrix4fv(bgLoc.uView, false, viewMat);
    gl.uniform1f(bgLoc.uTime, elapsed);
    gl.uniform1f(bgLoc.uPixelRatio, pixelRatio);

    gl.bindBuffer(gl.ARRAY_BUFFER, bufBgPos);
    gl.enableVertexAttribArray(bgLoc.aPos);
    gl.vertexAttribPointer(bgLoc.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, bufBgSize);
    gl.enableVertexAttribArray(bgLoc.aSize);
    gl.vertexAttribPointer(bgLoc.aSize, 1, gl.FLOAT, false, 0, 0);

    gl.drawArrays(gl.POINTS, 0, BG_COUNT);

    // 2. Draw Main 32,000 Interactive 3D Particles
    gl.useProgram(mainProg);
    gl.uniformMatrix4fv(loc.uProjection, false, projMat);
    gl.uniformMatrix4fv(loc.uView, false, viewMat);
    gl.uniform1f(loc.uTime, elapsed);
    gl.uniform1f(loc.uPixelRatio, pixelRatio);
    gl.uniform3fv(loc.uWeights, weights);
    gl.uniform3fv(loc.uMouse3D, mouse3D);
    gl.uniform1f(loc.uMouseActive, mouseActive);
    gl.uniform1f(loc.uShockTime, shockTime);
    gl.uniform3fv(loc.uShockOrigin, shockOrigin);
    gl.uniform3fv(loc.uColorCore, curCore);
    gl.uniform3fv(loc.uColorMid, curMid);
    gl.uniform3fv(loc.uColorOuter, curOuter);

    gl.bindBuffer(gl.ARRAY_BUFFER, bufPos0);
    gl.enableVertexAttribArray(loc.aPos0);
    gl.vertexAttribPointer(loc.aPos0, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, bufPos1);
    gl.enableVertexAttribArray(loc.aPos1);
    gl.vertexAttribPointer(loc.aPos1, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, bufPos2);
    gl.enableVertexAttribArray(loc.aPos2);
    gl.vertexAttribPointer(loc.aPos2, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, bufRand);
    gl.enableVertexAttribArray(loc.aRand);
    gl.vertexAttribPointer(loc.aRand, 3, gl.FLOAT, false, 0, 0);

    gl.drawArrays(gl.POINTS, 0, COUNT);

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
