/* ==========================================================================
   AETHER · 曜境 — Zero-Dependency WebGL2 PBR Raymarching 3D Sculpture Engine
   + Synchronized 3D Perspective Particle & Architectural Orbital HUD Canvas
   ========================================================================== */

(function (global) {
  "use strict";

  const THEMES = {
    obsidian: {
      name: "曜石鎏金",
      iorLabel: "IOR 1.52 · 3800K STUDIO",
      bgTop: [0.022, 0.025, 0.034],
      bgBot: [0.008, 0.009, 0.013],
      bgGlow: [0.22, 0.16, 0.09],
      baseColor: [0.045, 0.047, 0.056],
      accentColor: [0.89, 0.72, 0.44],
      keyColor: [1.0, 0.91, 0.76],
      rimColor: [0.68, 0.78, 0.98],
      metalness: 0.92,
      lightMode: 0.0,
      particleHex: "rgba(232, 202, 150, ",
      arcHex: "rgba(216, 184, 132, "
    },
    titanium: {
      name: "液态钛银",
      iorLabel: "IOR 1.68 · 6500K STUDIO",
      bgTop: [0.032, 0.046, 0.072],
      bgBot: [0.012, 0.018, 0.028],
      bgGlow: [0.11, 0.19, 0.30],
      baseColor: [0.42, 0.48, 0.56],
      accentColor: [0.64, 0.82, 1.0],
      keyColor: [0.95, 0.98, 1.0],
      rimColor: [0.54, 0.78, 1.0],
      metalness: 0.96,
      lightMode: 0.0,
      particleHex: "rgba(178, 214, 255, ",
      arcHex: "rgba(158, 197, 240, "
    },
    amber: {
      name: "琥珀琉璃",
      iorLabel: "IOR 1.54 · 2700K STUDIO",
      bgTop: [0.055, 0.030, 0.018],
      bgBot: [0.016, 0.009, 0.006],
      bgGlow: [0.30, 0.13, 0.05],
      baseColor: [0.14, 0.068, 0.036],
      accentColor: [0.98, 0.58, 0.24],
      keyColor: [1.0, 0.80, 0.56],
      rimColor: [0.95, 0.44, 0.22],
      metalness: 0.84,
      lightMode: 0.0,
      particleHex: "rgba(255, 182, 122, ",
      arcHex: "rgba(232, 150, 90, "
    },
    porcelain: {
      name: "美术馆白瓷",
      iorLabel: "IOR 1.49 · GALLERY DAYLIGHT",
      bgTop: [0.94, 0.93, 0.905],
      bgBot: [0.855, 0.84, 0.81],
      bgGlow: [0.99, 0.96, 0.91],
      baseColor: [0.92, 0.905, 0.88],
      accentColor: [0.74, 0.56, 0.36],
      keyColor: [1.0, 0.98, 0.95],
      rimColor: [0.76, 0.82, 0.90],
      metalness: 0.28,
      lightMode: 1.0,
      particleHex: "rgba(128, 96, 58, ",
      arcHex: "rgba(130, 102, 68, "
    }
  };

  const VERT_SRC = `#version 300 es
  precision highp float;
  void main() {
    vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
  }`;

  const FRAG_SRC = `#version 300 es
  precision highp float;

  out vec4 fragColor;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uOffset;
  uniform vec3 uCamPos;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;
  uniform vec3 uCamFwd;
  uniform float uFov;

  uniform int uFormA;
  uniform int uFormB;
  uniform float uMorph;

  uniform float uSheen;
  uniform float uDispersion;
  uniform float uEnergy;

  uniform vec3 uPointer3D;
  uniform float uPulseRadius;
  uniform float uPulseStrength;

  uniform vec3 uBgTop;
  uniform vec3 uBgBot;
  uniform vec3 uBgGlow;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uKeyColor;
  uniform vec3 uRimColor;
  uniform float uMetalness;
  uniform float uLightMode;

  const float PI = 3.14159265359;

  mat2 rot(float a) {
    float s = sin(a), c = cos(a);
    return mat2(c, -s, s, c);
  }

  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * h * k * (1.0 / 6.0);
  }

  vec2 opUnion(vec2 a, vec2 b) {
    return a.x < b.x ? a : b;
  }

  float sdChamferRing(vec3 p, float R, float rW, float rH, float bevel) {
    vec2 q = vec2(length(p.xz) - R, p.y);
    vec2 d = abs(q) - vec2(rW, rH);
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - bevel;
  }

  float sdOctahedron(vec3 p, float s) {
    p = abs(p);
    float m = p.x + p.y + p.z - s;
    vec3 q;
    if (3.0 * p.x < m) q = p.xyz;
    else if (3.0 * p.y < m) q = p.yzx;
    else if (3.0 * p.z < m) q = p.zxy;
    else return m * 0.57735027;
    float k = clamp(0.5 * (q.z - q.y + s), 0.0, s);
    return length(vec3(q.x, q.y - s + k, q.z - k));
  }

  /* ---- FORM 0: OBSIDIAN MÖBIUS RIBBON + FLOATING CORE ---- */
  vec2 formMobius(vec3 p) {
    float t = uTime;
    vec3 q3 = p;
    q3.xz *= rot(t * 0.28);
    q3.xy *= rot(0.32 + sin(t * 0.35) * 0.12);

    float a = atan(q3.z, q3.x);
    vec2 sec = vec2(length(q3.xz) - 1.04, q3.y);
    sec = rot(a * 1.5 + t * 0.45) * sec;

    float wave = sin(a * 3.0 - t * 1.25) * (0.055 * (0.25 + uEnergy));
    vec2 dBox = abs(sec) - vec2(0.29 + wave, 0.052);
    float dRibbon = (length(max(dBox, 0.0)) + min(max(dBox.x, dBox.y), 0.0) - 0.058) * 0.54;

    // Subtle sculptural spine groove
    dRibbon -= sin(sec.x * 16.0) * 0.0035 * uEnergy;

    // Levitating luminous core pearl
    vec3 pc = p - vec3(0.0, sin(t * 1.15) * 0.065, 0.0);
    float dCore = length(pc) - (0.33 + sin(t * 2.1) * 0.015 * uEnergy);

    return opUnion(vec2(dRibbon, 0.0), vec2(dCore, 1.0));
  }

  /* ---- FORM 1: PRISM MONOLITH + DUAL CNC TITANIUM RINGS ---- */
  vec2 formPrism(vec3 p) {
    float t = uTime;

    // Cut architectural 16-facet diamond crystal core
    vec3 pc = p;
    pc.xz *= rot(t * 0.34);
    pc.xy *= rot(sin(t * 0.42) * 0.14);
    vec3 pcScaled = vec3(pc.x, pc.y * 0.72, pc.z);
    float oct1 = sdOctahedron(pcScaled, 0.88);
    vec3 pc2 = pcScaled;
    pc2.xz *= rot(0.78539816);
    float oct2 = sdOctahedron(pc2, 0.94);
    float dCrystal = (-smin(-oct1, -oct2, 0.045) - 0.022) * 0.72;

    // Outer precision chamfered orbital ring
    vec3 r1 = p;
    r1.xy *= rot(0.54 + sin(t * 0.35) * 0.14);
    r1.yz *= rot(t * 0.42);
    float dRing1 = sdChamferRing(r1, 1.32, 0.048, 0.015, 0.011);

    // Inner orthogonal chamfered ring
    vec3 r2 = p;
    r2.yz *= rot(-0.68 + cos(t * 0.3) * 0.12);
    r2.xz *= rot(-t * 0.55);
    float dRing2 = sdChamferRing(r2, 1.08, 0.036, 0.013, 0.009);

    // Three micro-satellite pearls orbiting ring 1
    float dSat = 1e5;
    for (int i = 0; i < 3; i++) {
      float ang = float(i) * 2.094395 + t * 0.75;
      vec3 sp = r1 - vec3(cos(ang) * 1.32, 0.0, sin(ang) * 1.32);
      dSat = min(dSat, length(sp) - 0.068);
    }

    vec2 rings = vec2(min(dRing1, dRing2), 0.0);
    vec2 crystal = vec2(min(dCrystal, dSat), 1.0);
    return opUnion(rings, crystal);
  }

  /* ---- FORM 2: FERROFLUID HARMONIC ORB + LIQUID SATELLITES ---- */
  vec2 formFerrofluid(vec3 p) {
    float t = uTime;
    vec3 q = p;
    q.xz *= rot(t * 0.25);
    q.yz *= rot(t * 0.18);

    float amp = 0.06 + uEnergy * 0.14;
    float harmonic =
      sin(q.x * 3.8 + t * 1.05) *
      cos(q.y * 3.8 - t * 0.85) *
      sin(q.z * 3.8 + t * 0.75);
    float fineWave = sin(q.x * 7.2 - q.y * 5.6 + t * 1.5) * 0.018 * uEnergy;

    float dOrb = length(q) - (0.86 + harmonic * amp + fineWave);

    // Magnetic attraction bulge toward pointer in 3D space
    float ptrDist = length(p - uPointer3D * 1.05);
    dOrb -= exp(-ptrDist * 1.75) * (0.14 + 0.08 * uEnergy);

    // 4 smooth liquid mercury droplets merging and separating via smin
    float dDrops = 1e5;
    for (int i = 0; i < 4; i++) {
      float fi = float(i);
      float a = t * (0.55 + fi * 0.13) + fi * 1.5708;
      float rad = 1.08 + sin(t * 0.9 + fi * 2.1) * 0.24;
      vec3 c = vec3(
        cos(a) * rad,
        sin(a * 1.3 + fi) * 0.52,
        sin(a) * rad * 0.85
      );
      dDrops = min(dDrops, length(p - c) - (0.20 + 0.04 * sin(t + fi)));
    }

    float dFluid = smin(dOrb * 0.62, dDrops, 0.30);

    // Two luminous gold/amber floating micro-satellites outside the liquid surface
    vec3 g1 = vec3(cos(t * 0.65) * 1.42, sin(t * 0.95) * 0.45, sin(t * 0.65) * 1.42);
    vec3 g2 = vec3(cos(-t * 0.5 + 2.2) * 1.34, cos(t * 0.8) * 0.55, sin(-t * 0.5 + 2.2) * 1.34);
    float dJewels = min(length(p - g1) - 0.095, length(p - g2) - 0.072);

    return opUnion(vec2(dFluid, 0.0), vec2(dJewels, 1.0));
  }

  /* ---- FORM 3: CHRONO GYROSCOPE (SWISS HAUTE HORLOGERIE) ---- */
  vec2 formGyroscope(vec3 p) {
    float t = uTime;

    // Outer gimbal ring
    vec3 p1 = p;
    p1.xy *= rot(t * 0.32 + 0.4);
    p1.yz *= rot(0.38);
    float d1 = sdChamferRing(p1, 1.36, 0.056, 0.022, 0.012);

    // Middle gimbal ring
    vec3 p2 = p;
    p2.yz *= rot(t * 0.52 + 0.9);
    p2.xz *= rot(t * 0.28);
    float d2 = sdChamferRing(p2, 1.04, 0.046, 0.020, 0.010);

    // Inner golden bezel ring
    vec3 p3 = p;
    p3.xz *= rot(-t * 0.68);
    p3.xy *= rot(t * 0.44 + 1.2);
    float d3 = sdChamferRing(p3, 0.72, 0.036, 0.016, 0.008);

    // Precision chronometer core jewel (soft beveled sphere-octahedron hybrid)
    vec3 pc = p;
    pc.xz *= rot(t * 0.55);
    pc.xy *= rot(t * 0.35);
    float dSphere = length(pc) - 0.37;
    float dOct = sdOctahedron(pc, 0.56) - 0.04;
    float dCore = mix(dSphere, dOct, 0.48 + 0.22 * uEnergy);

    vec2 outerMetal = vec2(min(d1, d2), 0.0);
    vec2 innerGold = vec2(min(d3, dCore), 1.0);
    return opUnion(outerMetal, innerGold);
  }

  vec2 evalForm(int id, vec3 p) {
    if (id == 0) return formMobius(p);
    if (id == 1) return formPrism(p);
    if (id == 2) return formFerrofluid(p);
    return formGyroscope(p);
  }

  /* ---- MASTER SCENE SDF WITH SMOOTH MORPH + PULSE WAVE ---- */
  vec2 mapScene(vec3 p) {
    vec2 resA = evalForm(uFormA, p);
    vec2 res = resA;

    if (uMorph > 0.001) {
      vec2 resB = evalForm(uFormB, p);
      float transitionWave = sin(uMorph * PI) * 0.055 * sin(p.y * 5.0 + uTime * 3.0);
      res.x = mix(resA.x, resB.x, uMorph) + transitionWave;
      res.y = mix(resA.y, resB.y, smoothstep(0.25, 0.75, uMorph));
    }

    // Interactive click shockwave slight physical ripple
    if (uPulseStrength > 0.005) {
      float rDist = length(p);
      float wave = exp(-pow(rDist - uPulseRadius, 2.0) * 16.0);
      res.x -= wave * 0.038 * uPulseStrength;
    }

    return res;
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0014, -0.0014);
    return normalize(
      e.xyy * mapScene(p + e.xyy).x +
      e.yyx * mapScene(p + e.yyx).x +
      e.yxy * mapScene(p + e.yxy).x +
      e.xxx * mapScene(p + e.xxx).x
    );
  }

  float calcAO(vec3 pos, vec3 nor) {
    float occ = 0.0;
    float sca = 1.0;
    for (int i = 0; i < 5; i++) {
      float h = 0.03 + 0.14 * float(i) / 4.0;
      float d = mapScene(pos + h * nor).x;
      occ += (h - d) * sca;
      sca *= 0.76;
    }
    return clamp(1.0 - 2.2 * occ, 0.15, 1.0);
  }

  /* ---- PROCEDURAL HDRI PHOTOGRAPHY STUDIO ENVIRONMENT ---- */
  vec3 sampleStudioEnv(vec3 rd, float roughness) {
    float blur = mix(0.04, 0.55, roughness);

    // Architectural studio cyclorama gradient
    float v = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 env = mix(uBgBot * 1.4, uBgTop * 1.8, smoothstep(0.1, 0.9, v));

    // In light museum porcelain mode, add soft dark studio flags for crisp sculptural contrast
    if (uLightMode > 0.01) {
      float darkFlag = smoothstep(0.25, -0.35, rd.x) * smoothstep(-0.4, 0.45, rd.y);
      env = mix(env, env * 0.58, darkFlag * 0.45 * uLightMode);
    }

    // Key Softbox 1 (tracks user cursor gently in 3D)
    vec3 keyDir = normalize(vec3(0.55 + uPointer3D.x * 0.35, 0.72 + uPointer3D.y * 0.25, 0.52));
    float keyDot = max(dot(rd, keyDir), 0.0);
    float keyBox = smoothstep(0.84 - blur * 0.45, 0.985, keyDot);
    env += uKeyColor * keyBox * mix(2.8, 1.1, roughness);

    // Overhead Linear Architectural Diffuser Strip
    float strip = exp(-pow((rd.y - 0.86) / (0.12 + blur * 0.3), 2.0)) *
                  smoothstep(-0.2, 0.65, abs(rd.x) * 0.4 + 0.5);
    env += mix(uKeyColor, vec3(1.0), 0.5) * strip * mix(1.85, 0.75, roughness);

    // Cool/Accent Rim Softbox (Back-Left contour carver)
    vec3 rimDir = normalize(vec3(-0.82, 0.28, -0.45));
    float rimDot = max(dot(rd, rimDir), 0.0);
    float rimBox = smoothstep(0.76 - blur * 0.4, 0.97, rimDot);
    env += uRimColor * rimBox * mix(2.2, 0.9, roughness);

    // Warm Accent Horizon Bounce
    vec3 bounceDir = normalize(vec3(0.25, -0.62, 0.65));
    float bounce = pow(max(dot(rd, bounceDir), 0.0), mix(5.0, 2.0, roughness));
    env += uAccentColor * bounce * 0.95;

    return env;
  }

  /* ---- IRIDESCENT THIN-FILM SPECTRUM ---- */
  vec3 thinFilm(float cosTheta, float strength) {
    float phase = (1.0 - cosTheta) * 5.2 + uTime * 0.25;
    vec3 spec = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.05, 4.18));
    return mix(vec3(1.0), spec * 1.25, strength);
  }

  /* ---- ANALYTIC BOUNDING SPHERE INTERSECTION ---- */
  vec2 intersectSphere(vec3 ro, vec3 rd, float rad) {
    float b = dot(ro, rd);
    float c = dot(ro, ro) - rad * rad;
    float h = b * b - c;
    if (h < 0.0) return vec2(-1.0);
    h = sqrt(h);
    return vec2(-b - h, -b + h);
  }

  /* ---- ACES FILMIC TONE MAPPING ---- */
  vec3 acesFilm(vec3 x) {
    const float a = 2.51;
    const float b = 0.03;
    const float c = 2.43;
    const float d = 0.59;
    const float e = 0.14;
    return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
  }

  void main() {
    float aspect = uResolution.x / uResolution.y;
    vec2 screenUV = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
    vec2 uv = screenUV - vec2(uOffset.x * aspect * 0.5, uOffset.y * 0.5);

    vec3 ro = uCamPos;
    vec3 rd = normalize(uCamFwd * uFov + uCamRight * uv.x + uCamUp * uv.y);

    // Rich Studio Backdrop with Volumetric Radial Aura around Sculpture Center
    float bgGrad = clamp(gl_FragCoord.y / uResolution.y, 0.0, 1.0);
    vec3 col = mix(uBgBot, uBgTop, smoothstep(0.0, 1.0, bgGrad));

    // Soft atmospheric studio glow centered behind the 3D object
    float glowDist = length(uv);
    float halo = exp(-glowDist * glowDist * 2.15);
    float coreBloom = exp(-glowDist * glowDist * 7.5);
    if (uLightMode < 0.5) {
      col += uBgGlow * halo * 0.95;
      col += uAccentColor * coreBloom * 0.11;
    } else {
      // Soft architectural museum pedestal light vignette in Porcelain mode
      col = mix(col, uBgGlow, halo * 0.65);
      col -= vec3(0.035, 0.032, 0.028) * smoothstep(0.35, 1.25, glowDist);
    }

    // Interactive click shockwave atmospheric bloom on background
    if (uPulseStrength > 0.005) {
      float bgWave = exp(-pow(glowDist - uPulseRadius * 0.24, 2.0) * 90.0);
      col += uAccentColor * bgWave * 0.26 * uPulseStrength;
    }

    // Fast Bounding Sphere Early-Out (R = 2.05 encloses all 4 sculptures)
    vec2 bounds = intersectSphere(ro, rd, 2.05);
    if (bounds.y > 0.0) {
      float t = max(bounds.x, 0.0);
      float tMax = bounds.y;
      float hitMat = -1.0;
      float closest = 1e5;

      for (int i = 0; i < 82; i++) {
        vec3 p = ro + rd * t;
        vec2 h = mapScene(p);
        closest = min(closest, h.x);
        if (h.x < 0.0012) {
          hitMat = h.y;
          break;
        }
        t += h.x;
        if (t > tMax) break;
      }

      // Subtle atmospheric silhouette rim glow around near-miss edges
      if (hitMat < 0.0) {
        float aura = exp(-closest * 11.0);
        if (uLightMode < 0.5) {
          col += uAccentColor * aura * 0.14;
        } else {
          col -= vec3(0.04, 0.038, 0.034) * aura * 0.35;
        }
      } else {
        vec3 pos = ro + rd * t;
        vec3 N = calcNormal(pos);
        vec3 V = -rd;
        float NdotV = max(dot(N, V), 0.0);

        // Micro-lathed brushed groove shading detail on rings
        float microLathe = sin(length(pos.xz) * 140.0 + pos.y * 80.0) * 0.015;
        N = normalize(N + vec3(microLathe, 0.0, -microLathe) * (1.0 - hitMat) * 0.45);

        float ao = calcAO(pos, N);
        float roughness = clamp(1.0 - uSheen * 0.88, 0.06, 0.72);
        vec3 R = reflect(rd, N);

        // Fresnel reflectance
        vec3 F0 = mix(vec3(0.045), mix(uBaseColor, uAccentColor, hitMat * 0.75 + 0.15), uMetalness);
        float fresnelPow = pow(1.0 - NdotV, 5.0);
        vec3 F = F0 + (1.0 - F0) * fresnelPow;

        // Primary Studio Reflection
        vec3 envRefl = sampleStudioEnv(R, roughness);

        // Chromatic Dispersion / Thin-film Grazing Iridescence
        vec3 irid = thinFilm(NdotV, uDispersion * 0.72);
        vec3 dispRefl = vec3(
          sampleStudioEnv(normalize(R + N * 0.045 * uDispersion), roughness).r,
          envRefl.g,
          sampleStudioEnv(normalize(R - N * 0.045 * uDispersion), roughness).b
        );
        vec3 reflection = mix(envRefl, dispRefl * irid, uDispersion * (0.35 + 0.65 * pow(1.0 - NdotV, 2.0)));

        // Direct Key + Rim Studio Specular & Diffuse
        vec3 L1 = normalize(vec3(0.55 + uPointer3D.x * 0.35, 0.72 + uPointer3D.y * 0.25, 0.52));
        vec3 L2 = normalize(vec3(-0.82, 0.28, -0.45));
        vec3 H1 = normalize(L1 + V);
        vec3 H2 = normalize(L2 + V);

        float specExp = mix(18.0, 140.0, uSheen);
        float spec1 = pow(max(dot(N, H1), 0.0), specExp);
        float spec2 = pow(max(dot(N, H2), 0.0), specExp * 0.65);

        float diff1 = max(dot(N, L1), 0.0);
        float diff2 = max(dot(N, L2), 0.0);

        // Base material body (mat 0: obsidian/titanium/bronze/porcelain)
        vec3 bodyDiffuse = uBaseColor * (0.28 + diff1 * 0.68 * uKeyColor + diff2 * 0.32 * uRimColor);
        vec3 bodyCol = mix(bodyDiffuse, uBaseColor * envRefl, uMetalness * 0.45) * (1.0 - F * 0.55);
        bodyCol += reflection * F * mix(1.05, 1.65, uSheen);
        bodyCol += uKeyColor * spec1 * mix(0.6, 1.45, uSheen);
        bodyCol += uRimColor * spec2 * 0.65;
        bodyCol += uAccentColor * pow(1.0 - NdotV, 3.2) * mix(0.32, 0.72, uSheen);

        // Luminous Glass / Gold Core material (mat 1)
        vec3 refrR = refract(rd, N, 1.0 / (1.46 + 0.08 * uDispersion));
        vec3 refrG = refract(rd, N, 1.0 / 1.46);
        vec3 refrB = refract(rd, N, 1.0 / (1.46 - 0.08 * uDispersion));
        vec3 refrEnv = vec3(
          sampleStudioEnv(refrR, 0.08).r,
          sampleStudioEnv(refrG, 0.08).g,
          sampleStudioEnv(refrB, 0.08).b
        );
        float coreGlow = pow(1.0 - NdotV, 2.2) * 0.85 + 0.25;
        vec3 coreCol = refrEnv * mix(vec3(1.0), uAccentColor * 1.45, 0.68);
        coreCol += uAccentColor * coreGlow * mix(0.85, 0.55, uLightMode);
        coreCol += reflection * (0.35 + 0.65 * fresnelPow) * 1.35;
        coreCol += uKeyColor * spec1 * 1.8;

        vec3 surface = mix(bodyCol, coreCol, hitMat);
        surface *= mix(0.55, 1.0, ao);

        // Subtle pulse energy contour sweeping over 3D geometry
        if (uPulseStrength > 0.005) {
          float pRing = exp(-pow(length(pos) - uPulseRadius, 2.0) * 20.0);
          surface += uAccentColor * pRing * 1.8 * uPulseStrength;
        }

        // Depth atmospheric perspective blending cleanly into studio void
        float fog = smoothstep(5.6, 8.2, t);
        col = mix(surface, col, fog * 0.35);
      }
    }

    // Filmic ACES Tone Mapping + sRGB Gamma + Subtle Anti-Banding Dither
    if (uLightMode < 0.5) {
      col = acesFilm(col * 1.08);
    } else {
      col = mix(acesFilm(col * 1.04), col, 0.35);
    }
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

    // Tiny blue-noise-like hash dither to eliminate 8-bit gradient banding
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    col += dither / 255.0;

    fragColor = vec4(col, 1.0);
  }`;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpVec3(out, target, t) {
    out[0] += (target[0] - out[0]) * t;
    out[1] += (target[1] - out[1]) * t;
    out[2] += (target[2] - out[2]) * t;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  class AetherEngine3D {
    constructor(webglCanvas, overlayCanvas) {
      this.canvas = webglCanvas;
      this.overlay = overlayCanvas;
      this.ctx2d = overlayCanvas.getContext("2d");

      this.gl = webglCanvas.getContext("webgl2", {
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false
      });

      this.supported = Boolean(this.gl);

      // Camera & 3D Orbit State (Spring-damped)
      this.yaw = 0.48;
      this.pitch = 0.22;
      this.targetYaw = 0.48;
      this.targetPitch = 0.22;
      this.velYaw = 0;
      this.velPitch = 0;

      this.camDist = 4.45;
      this.targetCamDist = 4.45;
      this.fov = 1.38;

      this.offsetX = 0.36;
      this.offsetY = 0.0;
      this.targetOffsetX = 0.36;
      this.targetOffsetY = 0.0;

      // Sculpture & Morphing State
      this.formA = 0;
      this.formB = 0;
      this.morph = 0;
      this.morphActive = false;

      // Optics Parameters
      this.sheen = 0.82;
      this.targetSheen = 0.82;
      this.dispersion = 0.58;
      this.targetDispersion = 0.58;
      this.energy = 0.48;
      this.targetEnergy = 0.48;
      this.tempo = 0.45;
      this.targetTempo = 0.45;
      this.autoOrbit = true;

      // Interactive Pointer & Pulse
      this.pointerNdcX = 0;
      this.pointerNdcY = 0;
      this.pointer3D = [0, 0, 0];
      this.pulseRadius = 0;
      this.pulseStrength = 0;

      // Theme Color Interpolation State
      this.themeKey = "obsidian";
      const initT = THEMES.obsidian;
      this.curTheme = {
        bgTop: [...initT.bgTop],
        bgBot: [...initT.bgBot],
        bgGlow: [...initT.bgGlow],
        baseColor: [...initT.baseColor],
        accentColor: [...initT.accentColor],
        keyColor: [...initT.keyColor],
        rimColor: [...initT.rimColor],
        metalness: initT.metalness,
        lightMode: initT.lightMode
      };

      // Timing & Adaptive DPR
      this.simTime = 0;
      this.lastTime = performance.now();
      this.fps = 60;
      this.frameCount = 0;
      this.fpsTimer = 0;
      this.qualityScale = 1.0;

      // 3D Spatial Particles (Synchronized with 3D camera!)
      this.particles = this._createParticles(88);

      if (this.supported) {
        this._initGL();
      }
      this.resize();
    }

    _createParticles(count) {
      const list = [];
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 1.65 + Math.random() * 2.15;
        list.push({
          baseR: r,
          theta,
          phi,
          speed: (0.04 + Math.random() * 0.14) * (Math.random() > 0.5 ? 1 : -1),
          bobFreq: 0.4 + Math.random() * 1.1,
          bobAmp: 0.05 + Math.random() * 0.14,
          size: 0.8 + Math.random() * 2.1,
          alpha: 0.18 + Math.random() * 0.58,
          phase: Math.random() * Math.PI * 2
        });
      }
      return list;
    }

    _compileShader(type, source) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    _initGL() {
      const gl = this.gl;
      const vs = this._compileShader(gl.VERTEX_SHADER, VERT_SRC);
      const fs = this._compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        this.supported = false;
        return;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error("Program link error:", gl.getProgramInfoLog(prog));
        this.supported = false;
        return;
      }

      this.program = prog;
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);

      const uNames = [
        "uResolution", "uTime", "uOffset",
        "uCamPos", "uCamRight", "uCamUp", "uCamFwd", "uFov",
        "uFormA", "uFormB", "uMorph",
        "uSheen", "uDispersion", "uEnergy",
        "uPointer3D", "uPulseRadius", "uPulseStrength",
        "uBgTop", "uBgBot", "uBgGlow",
        "uBaseColor", "uAccentColor", "uKeyColor", "uRimColor",
        "uMetalness", "uLightMode"
      ];
      this.u = {};
      for (const name of uNames) {
        this.u[name] = gl.getUniformLocation(prog, name);
      }
    }

    resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.55) * this.qualityScale;

      this.width = w;
      this.height = h;

      this.canvas.width = Math.max(1, Math.floor(w * dpr));
      this.canvas.height = Math.max(1, Math.floor(h * dpr));

      const overlayDpr = Math.min(window.devicePixelRatio || 1, 2);
      this.overlay.width = Math.max(1, Math.floor(w * overlayDpr));
      this.overlay.height = Math.max(1, Math.floor(h * overlayDpr));
      this.ctx2d.setTransform(overlayDpr, 0, 0, overlayDpr, 0, 0);

      if (this.gl) {
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      }
    }

    setTheme(key) {
      if (!THEMES[key]) return;
      this.themeKey = key;
    }

    setForm(index) {
      const idx = clamp(index, 0, 3);
      if (idx === this.formB && this.morphActive) return;
      if (idx === this.formA && !this.morphActive) return;

      if (this.morphActive && this.morph > 0.5) {
        this.formA = this.formB;
      }
      this.formB = idx;
      this.morph = 0.001;
      this.morphActive = true;
      this.triggerPulse(0.65);
    }

    setStagePose({ offsetX, offsetY, camDist }) {
      if (typeof offsetX === "number") this.targetOffsetX = offsetX;
      if (typeof offsetY === "number") this.targetOffsetY = offsetY;
      if (typeof camDist === "number") this.targetCamDist = camDist;
    }

    setOptics({ sheen, dispersion, energy, tempo }) {
      if (typeof sheen === "number") this.targetSheen = sheen;
      if (typeof dispersion === "number") this.targetDispersion = dispersion;
      if (typeof energy === "number") this.targetEnergy = energy;
      if (typeof tempo === "number") this.targetTempo = tempo;
    }

    setAutoOrbit(enabled) {
      this.autoOrbit = Boolean(enabled);
    }

    setPointer(ndcX, ndcY) {
      this.pointerNdcX = clamp(ndcX, -1, 1);
      this.pointerNdcY = clamp(ndcY, -1, 1);
    }

    applyOrbitDelta(dx, dy) {
      const sensitivity = 0.0068;
      this.targetYaw -= dx * sensitivity;
      this.targetPitch = clamp(this.targetPitch + dy * sensitivity, -1.12, 1.12);
      this.velYaw = -dx * sensitivity * 0.35;
      this.velPitch = dy * sensitivity * 0.35;
    }

    triggerPulse(strength = 1.0) {
      this.pulseRadius = 0.12;
      this.pulseStrength = Math.max(this.pulseStrength, strength);
    }

    getTelemetry() {
      const deg = (((this.yaw * 180) / Math.PI) % 360 + 360) % 360;
      return {
        fps: Math.round(this.fps),
        azimuthDeg: Math.round(deg)
      };
    }

    _computeCameraBasis() {
      const pitch = this.pitch + this.pointerNdcY * 0.075;
      const yaw = this.yaw + this.pointerNdcX * 0.095;
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);

      const pos = [
        this.camDist * cp * sy,
        this.camDist * sp,
        this.camDist * cp * cy
      ];

      // Forward points to origin (0,0,0)
      const fwdLen = Math.hypot(pos[0], pos[1], pos[2]) || 1;
      const fwd = [-pos[0] / fwdLen, -pos[1] / fwdLen, -pos[2] / fwdLen];

      // Right = normalize(cross(fwd, worldUp(0,1,0)))
      let rx = -fwd[2];
      let ry = 0;
      let rz = fwd[0];
      const rLen = Math.hypot(rx, ry, rz) || 1;
      const right = [rx / rLen, 0, rz / rLen];

      // Up = cross(right, fwd)
      const up = [
        right[1] * fwd[2] - right[2] * fwd[1],
        right[2] * fwd[0] - right[0] * fwd[2],
        right[0] * fwd[1] - right[1] * fwd[0]
      ];

      return { pos, right, up, fwd };
    }

    step(now) {
      const rawDt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      const dt = Math.max(rawDt, 0.001);

      // FPS counter
      this.frameCount++;
      this.fpsTimer += dt;
      if (this.fpsTimer >= 0.45) {
        this.fps = lerp(this.fps, this.frameCount / this.fpsTimer, 0.5);
        this.frameCount = 0;
        this.fpsTimer = 0;
      }

      // Advance sculpture time scaled by Kinetic Tempo
      const timeScale = 0.22 + this.tempo * 1.55;
      this.simTime += dt * timeScale;

      // Smooth auto-orbit + damped rotational inertia
      if (this.autoOrbit) {
        this.targetYaw += dt * (0.14 + this.tempo * 0.34);
      }
      this.targetYaw += this.velYaw;
      this.targetPitch = clamp(this.targetPitch + this.velPitch, -1.12, 1.12);
      this.velYaw *= Math.pow(0.05, dt);
      this.velPitch *= Math.pow(0.05, dt);

      const spring = 1 - Math.exp(-7.5 * dt);
      this.yaw = lerp(this.yaw, this.targetYaw, spring);
      this.pitch = lerp(this.pitch, this.targetPitch, spring);
      this.camDist = lerp(this.camDist, this.targetCamDist, 1 - Math.exp(-5.0 * dt));
      this.offsetX = lerp(this.offsetX, this.targetOffsetX, 1 - Math.exp(-5.2 * dt));
      this.offsetY = lerp(this.offsetY, this.targetOffsetY, 1 - Math.exp(-5.2 * dt));

      // Optics smoothing
      const optLerp = 1 - Math.exp(-9.0 * dt);
      this.sheen = lerp(this.sheen, this.targetSheen, optLerp);
      this.dispersion = lerp(this.dispersion, this.targetDispersion, optLerp);
      this.energy = lerp(this.energy, this.targetEnergy, optLerp);
      this.tempo = lerp(this.tempo, this.targetTempo, optLerp);

      // Smooth morph transition between sculptural SDFs
      if (this.morphActive) {
        this.morph += dt * 1.45;
        if (this.morph >= 1.0) {
          this.formA = this.formB;
          this.morph = 0.0;
          this.morphActive = false;
        }
      }

      // Eased morph value (cubic in-out)
      const m = this.morph;
      const easedMorph = m < 0.5 ? 4 * m * m * m : 1 - Math.pow(-2 * m + 2, 3) / 2;

      // Pulse expansion & decay
      if (this.pulseStrength > 0.002) {
        this.pulseRadius += dt * 2.45;
        this.pulseStrength *= Math.exp(-2.35 * dt);
      } else {
        this.pulseStrength = 0;
      }

      // Smooth Theme Palette Crossfade
      const targetT = THEMES[this.themeKey];
      const themeLerp = 1 - Math.exp(-4.6 * dt);
      lerpVec3(this.curTheme.bgTop, targetT.bgTop, themeLerp);
      lerpVec3(this.curTheme.bgBot, targetT.bgBot, themeLerp);
      lerpVec3(this.curTheme.bgGlow, targetT.bgGlow, themeLerp);
      lerpVec3(this.curTheme.baseColor, targetT.baseColor, themeLerp);
      lerpVec3(this.curTheme.accentColor, targetT.accentColor, themeLerp);
      lerpVec3(this.curTheme.keyColor, targetT.keyColor, themeLerp);
      lerpVec3(this.curTheme.rimColor, targetT.rimColor, themeLerp);
      this.curTheme.metalness = lerp(this.curTheme.metalness, targetT.metalness, themeLerp);
      this.curTheme.lightMode = lerp(this.curTheme.lightMode, targetT.lightMode, themeLerp);

      // Compute exact 3D camera basis
      const cam = this._computeCameraBasis();

      // Project mouse cursor gently into sculpture-local 3D space
      const pTargetX = cam.right[0] * this.pointerNdcX + cam.up[0] * this.pointerNdcY;
      const pTargetY = cam.right[1] * this.pointerNdcX + cam.up[1] * this.pointerNdcY;
      const pTargetZ = cam.right[2] * this.pointerNdcX + cam.up[2] * this.pointerNdcY;
      this.pointer3D[0] = lerp(this.pointer3D[0], pTargetX, optLerp);
      this.pointer3D[1] = lerp(this.pointer3D[1], pTargetY, optLerp);
      this.pointer3D[2] = lerp(this.pointer3D[2], pTargetZ, optLerp);

      this._renderWebGL(cam, easedMorph);
      this._renderOverlay(cam, dt);
    }

    _renderWebGL(cam, easedMorph) {
      if (!this.supported) return;
      const gl = this.gl;
      const u = this.u;

      gl.useProgram(this.program);
      gl.bindVertexArray(this.vao);

      gl.uniform2f(u.uResolution, this.canvas.width, this.canvas.height);
      gl.uniform1f(u.uTime, this.simTime);
      gl.uniform2f(u.uOffset, this.offsetX, this.offsetY);

      gl.uniform3fv(u.uCamPos, cam.pos);
      gl.uniform3fv(u.uCamRight, cam.right);
      gl.uniform3fv(u.uCamUp, cam.up);
      gl.uniform3fv(u.uCamFwd, cam.fwd);
      gl.uniform1f(u.uFov, this.fov);

      gl.uniform1i(u.uFormA, this.formA);
      gl.uniform1i(u.uFormB, this.formB);
      gl.uniform1f(u.uMorph, easedMorph);

      gl.uniform1f(u.uSheen, this.sheen);
      gl.uniform1f(u.uDispersion, this.dispersion);
      gl.uniform1f(u.uEnergy, this.energy);

      gl.uniform3fv(u.uPointer3D, this.pointer3D);
      gl.uniform1f(u.uPulseRadius, this.pulseRadius);
      gl.uniform1f(u.uPulseStrength, this.pulseStrength);

      gl.uniform3fv(u.uBgTop, this.curTheme.bgTop);
      gl.uniform3fv(u.uBgBot, this.curTheme.bgBot);
      gl.uniform3fv(u.uBgGlow, this.curTheme.bgGlow);
      gl.uniform3fv(u.uBaseColor, this.curTheme.baseColor);
      gl.uniform3fv(u.uAccentColor, this.curTheme.accentColor);
      gl.uniform3fv(u.uKeyColor, this.curTheme.keyColor);
      gl.uniform3fv(u.uRimColor, this.curTheme.rimColor);
      gl.uniform1f(u.uMetalness, this.curTheme.metalness);
      gl.uniform1f(u.uLightMode, this.curTheme.lightMode);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    _projectPoint(px, py, pz, cam) {
      const dx = px - cam.pos[0];
      const dy = py - cam.pos[1];
      const dz = pz - cam.pos[2];

      const cz = dx * cam.fwd[0] + dy * cam.fwd[1] + dz * cam.fwd[2];
      if (cz <= 0.25) return null;

      const cx = dx * cam.right[0] + dy * cam.right[1] + dz * cam.right[2];
      const cy = dx * cam.up[0] + dy * cam.up[1] + dz * cam.up[2];

      const uvx = (cx / cz) * this.fov;
      const uvy = (cy / cz) * this.fov;

      const aspect = this.width / this.height;
      const sx = (uvx + this.offsetX * aspect * 0.5) * this.height + this.width * 0.5;
      const sy = this.height * 0.5 - (uvy + this.offsetY * 0.5) * this.height;

      return { x: sx, y: sy, depth: cz };
    }

    _renderOverlay(cam, dt) {
      const ctx = this.ctx2d;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      const theme = THEMES[this.themeKey];
      const t = this.simTime;

      // 1. Delicate Architectural 3D Calibration Ellipse Orbiting in Sync
      const ringRadius = 1.98;
      const segments = 96;
      const tiltA = 0.42;
      const cosT = Math.cos(tiltA);
      const sinT = Math.sin(tiltA);

      ctx.save();
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = `${theme.arcHex}0.16)`;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2 + t * 0.08;
        const rx = Math.cos(a) * ringRadius;
        const rz = Math.sin(a) * ringRadius;
        const ry = rz * sinT;
        const rz2 = rz * cosT;
        const pt = this._projectPoint(rx, ry, rz2, cam);
        if (!pt) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();

      // 4 Minimal Architectural Cardinal Tick Markers on the 3D Calibration Ring
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI * 0.5) + t * 0.08;
        const rx = Math.cos(a) * ringRadius;
        const rz = Math.sin(a) * ringRadius;
        const pt = this._projectPoint(rx, rz * sinT, rz * cosT, cam);
        if (pt) {
          const depthAlpha = clamp(1.15 - pt.depth / 8.5, 0.14, 0.58);
          ctx.fillStyle = `${theme.arcHex}${depthAlpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Depth-of-Field 3D Floating Specular Dust Particles
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.theta += p.speed * dt;
        const r = p.baseR + Math.sin(t * p.bobFreq + p.phase) * p.bobAmp;
        const sinP = Math.sin(p.phi);
        const px = r * sinP * Math.cos(p.theta);
        const py = r * Math.cos(p.phi) + Math.cos(t * p.bobFreq * 0.8 + p.phase) * 0.08;
        const pz = r * sinP * Math.sin(p.theta);

        const proj = this._projectPoint(px, py, pz, cam);
        if (!proj) continue;
        if (proj.x < -30 || proj.x > w + 30 || proj.y < -30 || proj.y > h + 30) continue;

        const scale = clamp(4.2 / proj.depth, 0.45, 2.2);
        const radius = p.size * scale;
        const pulseBoost = this.pulseStrength > 0.01
          ? Math.exp(-Math.pow(r - this.pulseRadius * 1.4, 2) * 3.0) * this.pulseStrength * 0.55
          : 0;
        const alpha = clamp(p.alpha * clamp(scale * 0.65, 0.25, 1.0) + pulseBoost, 0.04, 0.92);

        ctx.fillStyle = `${theme.particleHex}${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Subtle bokeh halo on closest foreground dust motes
        if (scale > 1.35) {
          ctx.fillStyle = `${theme.particleHex}${(alpha * 0.18).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, radius * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    captureSnapshot() {
      // Force one crisp synchronous frame before reading canvas pixels
      const cam = this._computeCameraBasis();
      const m = this.morph;
      const easedMorph = m < 0.5 ? 4 * m * m * m : 1 - Math.pow(-2 * m + 2, 3) / 2;
      this._renderWebGL(cam, easedMorph);

      const out = document.createElement("canvas");
      out.width = this.canvas.width;
      out.height = this.canvas.height;
      const octx = out.getContext("2d");
      octx.drawImage(this.canvas, 0, 0);
      octx.drawImage(this.overlay, 0, 0, out.width, out.height);

      // Subtle architectural museum watermark stamp at bottom-right
      octx.save();
      const pad = Math.round(out.width * 0.028);
      octx.font = `400 ${Math.max(12, Math.round(out.width * 0.0095))}px "JetBrains Mono", monospace`;
      octx.textAlign = "right";
      octx.fillStyle = this.themeKey === "porcelain" ? "rgba(23,22,20,0.48)" : "rgba(244,241,234,0.48)";
      octx.fillText("AETHER · ATELIER 3D", out.width - pad, out.height - pad);
      octx.restore();

      return out.toDataURL("image/png");
    }
  }

  global.AetherEngine3D = AetherEngine3D;
  global.AETHER_THEMES = THEMES;
})(window);
