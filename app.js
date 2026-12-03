/* ==========================================================================
   NOËL ATELIER — Interactive Christmas Canvas Engine, Audio & Motion Studio
   Pure Vanilla JavaScript · Zero Dependencies · 60fps High-DPI Canvas
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Curated Palettes, Presets & State Store
     ------------------------------------------------------------------------ */
  const THEME_PALETTES = {
    pine: {
      skyTop: '#071311',
      skyMid: '#0d221e',
      skyLow: '#132d27',
      aurora: ['rgba(94, 214, 174, 0.24)', 'rgba(232, 194, 118, 0.16)', 'rgba(62, 168, 158, 0.18)'],
      mountains: ['#0b1c19', '#102621', '#16312b'],
      snowGround: 'rgba(222, 236, 230, 0.12)',
      treeLayers: ['#0e2b22', '#13372b', '#174234', '#1d4f3e'],
      treeSnow: 'rgba(238, 245, 240, 0.26)',
      lights: ['#ffe5a3', '#f4be66', '#ff9b7d', '#fff6dc', '#e85d68'],
      ornaments: ['#c93b4b', '#e6b863', '#f2e8d5', '#2b7a62'],
      fireworks: ['#f7cb75', '#ff8b7b', '#fff0c2', '#7de0c2'],
      particleTint: '#f6efe0',
      goldTint: '#f0c46c',
    },
    fireside: {
      skyTop: '#14080b',
      skyMid: '#240f15',
      skyLow: '#33161d',
      aurora: ['rgba(238, 148, 86, 0.22)', 'rgba(218, 86, 98, 0.18)', 'rgba(246, 202, 122, 0.16)'],
      mountains: ['#1c0b10', '#271017', '#341620'],
      snowGround: 'rgba(248, 228, 214, 0.12)',
      treeLayers: ['#12261d', '#173125', '#1d3c2d', '#234937'],
      treeSnow: 'rgba(255, 239, 224, 0.25)',
      lights: ['#ffd584', '#ff9b54', '#ff6b6b', '#fff0c8', '#f5b95b'],
      ornaments: ['#d94646', '#ebb559', '#faebd7', '#a62c38'],
      fireworks: ['#ffbe6b', '#ff7b6b', '#ffe8b0', '#ff9c66'],
      particleTint: '#fbf0e2',
      goldTint: '#f3be5e',
    },
    frost: {
      skyTop: '#06101b',
      skyMid: '#0c1f33',
      skyLow: '#14304a',
      aurora: ['rgba(102, 232, 212, 0.28)', 'rgba(116, 198, 255, 0.22)', 'rgba(182, 245, 232, 0.16)'],
      mountains: ['#0a1929', '#102439', '#17324d'],
      snowGround: 'rgba(214, 240, 255, 0.15)',
      treeLayers: ['#0f2836', '#153445', '#1b4257', '#22526b'],
      treeSnow: 'rgba(225, 246, 255, 0.34)',
      lights: ['#b8f5ff', '#7ce6d2', '#ffffff', '#94cfff', '#e4d6ff'],
      ornaments: ['#69d2c7', '#dceeff', '#78b7f5', '#f2e4ba'],
      fireworks: ['#8ff5e6', '#98d2ff', '#ffffff', '#cbefff'],
      particleTint: '#eaf7ff',
      goldTint: '#8de8dc',
    },
  };

  const DEFAULT_CONFIG = {
    theme: 'pine',
    motionPath: 'drift',     // drift | wind | vortex | rise
    particleStyle: 'snowflake', // snowflake | bokeh | stardust | goldleaf
    treeLights: 'twinkle',   // twinkle | spiral | aurora | chase | pulse | candle
    cursorFx: 'trail',       // trail | repel | ripple | off
    uiMotion: 'float',       // float | breathe | shimmer | calm
    density: 130,
    speed: 1.0,
    wind: 1.5,
    turbulence: 45,
    glow: 65,
    aurora: true,
    treeSway: true,
    autoFireworks: false,
    tilt: true,
  };

  const PRESETS = {
    silent: {
      label: '静夜初雪',
      theme: 'pine',
      motionPath: 'drift',
      particleStyle: 'snowflake',
      treeLights: 'twinkle',
      cursorFx: 'trail',
      uiMotion: 'float',
      density: 120,
      speed: 0.9,
      wind: 1.0,
      turbulence: 40,
      glow: 65,
      aurora: true,
      treeSway: true,
      autoFireworks: false,
      tilt: true,
    },
    blizzard: {
      label: '暴风雪夜',
      theme: 'frost',
      motionPath: 'wind',
      particleStyle: 'snowflake',
      treeLights: 'chase',
      cursorFx: 'repel',
      uiMotion: 'breathe',
      density: 230,
      speed: 2.0,
      wind: 7.5,
      turbulence: 85,
      glow: 55,
      aurora: true,
      treeSway: true,
      autoFireworks: false,
      tilt: true,
    },
    gala: {
      label: '鎏金盛宴',
      theme: 'fireside',
      motionPath: 'vortex',
      particleStyle: 'goldleaf',
      treeLights: 'spiral',
      cursorFx: 'trail',
      uiMotion: 'shimmer',
      density: 150,
      speed: 1.2,
      wind: 1.5,
      turbulence: 60,
      glow: 90,
      aurora: false,
      treeSway: true,
      autoFireworks: true,
      tilt: true,
    },
    aurora: {
      label: '极光幻境',
      theme: 'frost',
      motionPath: 'rise',
      particleStyle: 'stardust',
      treeLights: 'aurora',
      cursorFx: 'ripple',
      uiMotion: 'float',
      density: 145,
      speed: 1.0,
      wind: -1.0,
      turbulence: 55,
      glow: 95,
      aurora: true,
      treeSway: true,
      autoFireworks: false,
      tilt: true,
    },
  };

  const GIFT_REWARDS = [
    {
      title: '「暖冬私语 · 岁末安康」',
      copy: '愿你的壁炉永远温热，所有漫长等待都在今冬化作不期而遇的温柔回响。已在圣诞树上为你挂上一颗绯红琉璃球。',
      ornamentColor: '#d94858',
    },
    {
      title: '「松雪听风 · 灵感常青」',
      copy: '如北欧雪原上挺拔的冷杉，愿你在新的一年依然保有热爱、敏锐与从容生长的力量。已为你点亮一颗鎏金松果球。',
      ornamentColor: '#f0c46c',
    },
    {
      title: '「极光入梦 · 万事顺遂」',
      copy: '抬头便是漫天星火与流动极光——愿 2027 的每一段旅程都闪耀惊喜，所愿皆可成真。夜空已为你绽放专属礼花！',
      ornamentColor: '#7ce6d2',
    },
  ];

  const STARTER_WISHES = [
    { author: '林间雪', message: '愿新的一年家人平安健康，冬夜总有暖灯等候。', color: '#f5c678', time: '平安夜前夕' },
    { author: 'Clara', message: '希望今年能去北欧看一场真正的极光与初雪！', color: '#7ce6d2', time: '12月冬日' },
    { author: '木子', message: '愿所有认真生活的人，都被岁月温柔以待。', color: '#f0786c', time: '圣诞季' },
    { author: '星河旅人', message: '保持好奇与热爱，做出更多闪闪发光的作品。', color: '#f6e6c8', time: '2026 冬' },
  ];

  const config = { ...DEFAULT_CONFIG };
  const STORAGE_KEY_WISHES = 'noel_atelier_wishes_v1';

  /* ------------------------------------------------------------------------
     2. Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     3. Pure Web Audio API Music Box & Interactive Chimes
     ------------------------------------------------------------------------ */
  class MusicBoxAudio {
    constructor() {
      this.ctx = null;
      this.playing = false;
      this.stepIndex = 0;
      this.timer = null;

      // Gentle holiday music-box melody (Silent Night opening + festive arpeggio, Hz)
      this.melody = [
        { f: 392.0, d: 0.7 }, { f: 440.0, d: 0.35 }, { f: 392.0, d: 0.55 }, { f: 329.63, d: 1.1 },
        { f: 392.0, d: 0.7 }, { f: 440.0, d: 0.35 }, { f: 392.0, d: 0.55 }, { f: 329.63, d: 1.1 },
        { f: 587.33, d: 0.8 }, { f: 587.33, d: 0.45 }, { f: 493.88, d: 1.15 },
        { f: 523.25, d: 0.8 }, { f: 523.25, d: 0.45 }, { f: 392.0, d: 1.2 },
        { f: 440.0, d: 0.75 }, { f: 440.0, d: 0.4 }, { f: 523.25, d: 0.65 }, { f: 493.88, d: 0.4 },
        { f: 440.0, d: 0.55 }, { f: 392.0, d: 0.65 }, { f: 440.0, d: 0.4 }, { f: 392.0, d: 0.55 },
        { f: 329.63, d: 1.35 },
      ];
      this.chimeScale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playBellNote(freq, duration = 1.4, volume = 0.09) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      master.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      master.connect(ctx.destination);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.22, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.45);

      osc1.connect(master);
      osc2.connect(overtoneGain);
      overtoneGain.connect(master);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    playChime() {
      const freq = this.chimeScale[Math.floor(Math.random() * this.chimeScale.length)];
      this.playBellNote(freq, 1.1, 0.075);
    }

    playStarburst() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => this.playBellNote(f, 1.5, 0.07), idx * 75);
      });
    }

    playLantern() {
      [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
        setTimeout(() => this.playBellNote(f, 1.8, 0.065), idx * 105);
      });
    }

    toggle() {
      if (this.playing) {
        this.stop();
      } else {
        this.start();
      }
      return this.playing;
    }

    start() {
      if (this.playing) return;
      this.ensureContext();
      this.playing = true;
      const tick = () => {
        if (!this.playing) return;
        const note = this.melody[this.stepIndex % this.melody.length];
        this.playBellNote(note.f, note.d * 1.9, 0.075);
        this.stepIndex++;
        this.timer = setTimeout(tick, note.d * 780);
      };
      tick();
    }

    stop() {
      this.playing = false;
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  const audio = new MusicBoxAudio();

  /* ------------------------------------------------------------------------
     4. Full-Bleed High-DPI Interactive Christmas Canvas Engine
     ------------------------------------------------------------------------ */
  class ChristmasCanvasEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.time = 0;
      this.lastFrame = performance.now();
      this.pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
      this.lastRippleTime = 0;
      this.lastAutoFirework = 0;

      this.stars = [];
      this.particles = [];
      this.trailParticles = [];
      this.ripples = [];
      this.fireworks = [];
      this.sparks = [];
      this.lanterns = [];
      this.ornaments = [];
      this.garlandLights = [];
      this.starBurstPulse = 0;

      this.treeGeom = { cx: 0, baseY: 0, height: 0, maxWidth: 0, starX: 0, starY: 0 };

      this.resize();
      this.initStars();
      this.initTreeDecorations();
      this.syncParticleCount();
      this.spawnAmbientLanterns();
      this.bindEvents();
      this.loop(performance.now());
    }

    getPalette() {
      return THEME_PALETTES[config.theme] || THEME_PALETTES.pine;
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Position Christmas Tree harmoniously on desktop right or mobile lower-center
      const isNarrow = this.width < 960;
      const treeH = isNarrow
        ? Math.min(this.height * 0.44, 340)
        : Math.min(this.height * 0.68, 560);
      this.treeGeom = {
        cx: isNarrow ? this.width * 0.56 : this.width * 0.74,
        baseY: isNarrow ? this.height * 0.91 : this.height * 0.89,
        height: treeH,
        maxWidth: treeH * 0.62,
        starX: 0,
        starY: 0,
      };
    }

    initStars() {
      this.stars = Array.from({ length: 110 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.68,
        r: 0.5 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8,
      }));
    }

    initTreeDecorations() {
      // 76 fairy lights arranged along a graceful helical garland from bottom to top
      this.garlandLights = [];
      const count = 76;
      const turns = 5.4;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1); // 0 = bottom, 1 = top
        const angle = t * Math.PI * 2 * turns;
        const radiusFrac = (1 - t * 0.9) * 0.44;
        const relX = Math.sin(angle) * radiusFrac;
        const relY = 0.08 + t * 0.84;
        const depth = Math.cos(angle); // > 0 means front-facing
        if (depth > -0.32) {
          this.garlandLights.push({
            relX,
            relY,
            t,
            index: i,
            phase: Math.random() * Math.PI * 2,
            colorIdx: i % 5,
            size: 2.2 + (1 - t) * 1.6,
          });
        }
      }

      // Starter curated glass ornaments (stored in normalized tree coords)
      const starterCoords = [
        [-0.18, 0.22], [0.16, 0.25], [-0.04, 0.30], [0.27, 0.16], [-0.28, 0.14],
        [0.08, 0.42], [-0.16, 0.46], [0.21, 0.38], [-0.02, 0.56], [0.12, 0.60],
        [-0.12, 0.68], [0.05, 0.74], [-0.06, 0.81], [0.02, 0.18],
      ];
      const pal = this.getPalette();
      this.ornaments = starterCoords.map(([rx, ry], idx) => ({
        relX: rx,
        relY: ry,
        radius: 6 + (1 - ry) * 3.5,
        color: pal.ornaments[idx % pal.ornaments.length],
        swayAngle: 0,
        swayVel: 0,
        scale: 1,
      }));
    }

    addOrnamentAt(relX, relY, customColor) {
      const pal = this.getPalette();
      const color = customColor || pal.ornaments[Math.floor(Math.random() * pal.ornaments.length)];
      this.ornaments.push({
        relX,
        relY,
        radius: 6.5 + (1 - relY) * 3.2,
        color,
        swayAngle: (Math.random() - 0.5) * 0.6,
        swayVel: (Math.random() - 0.5) * 0.14,
        scale: 0.1,
      });
      if (this.ornaments.length > 48) {
        this.ornaments.shift();
      }
    }

    addRandomOrnament(customColor) {
      const ry = 0.16 + Math.random() * 0.66;
      const halfSpan = (1 - ry * 0.9) * 0.38;
      const rx = (Math.random() * 2 - 1) * halfSpan;
      this.addOrnamentAt(rx, ry, customColor);
    }

    createParticle(randomY = true) {
      const depth = 0.35 + Math.random() * 0.95; // parallax layer
      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : (config.motionPath === 'rise' ? this.height + 20 : -20),
        vx: (Math.random() - 0.5) * 0.4,
        vy: (0.45 + Math.random() * 1.1) * depth,
        r: (1.8 + Math.random() * 4.4) * depth,
        depth,
        alpha: 0.25 + depth * 0.62,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.035,
        flip: Math.random() * Math.PI * 2,
      };
    }

    syncParticleCount() {
      const target = Math.round(config.density);
      while (this.particles.length < target) {
        this.particles.push(this.createParticle(true));
      }
      if (this.particles.length > target) {
        this.particles.length = target;
      }
    }

    shakeSnowglobe() {
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      for (const p of this.particles) {
        const angle = Math.atan2(p.y - cy, p.x - cx) + (Math.random() - 0.5) * 1.5;
        const burst = 6 + Math.random() * 12;
        p.vx += Math.cos(angle) * burst;
        p.vy += Math.sin(angle) * burst - 6;
      }
      // Also nudge all ornaments
      for (const o of this.ornaments) {
        o.swayVel += (Math.random() - 0.5) * 0.35;
      }
      // Spawn festive sparkles
      const pal = this.getPalette();
      for (let i = 0; i < 42; i++) {
        this.trailParticles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.85,
          vx: (Math.random() - 0.5) * 4.5,
          vy: -1 - Math.random() * 3.5,
          r: 1.5 + Math.random() * 3.2,
          life: 1,
          decay: 0.012 + Math.random() * 0.015,
          color: pal.fireworks[i % pal.fireworks.length],
        });
      }
      audio.playStarburst();
    }

    launchFirework(targetX, targetY) {
      const pal = this.getPalette();
      const tx = targetX ?? (this.width * (0.18 + Math.random() * 0.64));
      const ty = targetY ?? (this.height * (0.14 + Math.random() * 0.34));
      const startX = tx + (Math.random() - 0.5) * 110;
      const color = pal.fireworks[Math.floor(Math.random() * pal.fireworks.length)];
      this.fireworks.push({
        x: startX,
        y: this.height + 10,
        tx,
        ty,
        vx: (tx - startX) / 38,
        vy: (ty - (this.height + 10)) / 38,
        color,
        trail: [],
      });
    }

    explodeFirework(x, y, baseColor) {
      const pal = this.getPalette();
      const count = 46;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.6 + Math.random() * 4.2;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.4 + Math.random() * 2.2,
          life: 1,
          decay: 0.013 + Math.random() * 0.014,
          color: Math.random() > 0.35 ? baseColor : pal.fireworks[Math.floor(Math.random() * pal.fireworks.length)],
        });
      }
      // Subtle glow ring
      this.ripples.push({ x, y, r: 8, maxR: 92, life: 0.75, color: baseColor });
    }

    spawnWishLantern(text, color = '#f5c678', startBottom = true) {
      this.lanterns.push({
        x: this.width * (0.15 + Math.random() * 0.7),
        y: startBottom ? this.height + 40 : this.height * (0.35 + Math.random() * 0.45),
        vy: 0.45 + Math.random() * 0.35,
        swayPhase: Math.random() * Math.PI * 2,
        scale: 0.8 + Math.random() * 0.35,
        color,
        text: text ? (text.length > 16 ? text.slice(0, 16) + '…' : text) : '',
      });
      if (this.lanterns.length > 14) {
        this.lanterns.shift();
      }
    }

    spawnAmbientLanterns() {
      this.spawnWishLantern('平安喜乐', '#f5c678', false);
      this.spawnWishLantern('冬日安康', '#f0786c', false);
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());

      window.addEventListener('pointermove', (e) => {
        this.pointer.vx = e.clientX - this.pointer.x;
        this.pointer.vy = e.clientY - this.pointer.y;
        this.pointer.x = e.clientX;
        this.pointer.y = e.clientY;
        this.pointer.active = true;

        const pal = this.getPalette();
        if (config.cursorFx === 'trail') {
          for (let i = 0; i < 2; i++) {
            this.trailParticles.push({
              x: e.clientX + (Math.random() - 0.5) * 10,
              y: e.clientY + (Math.random() - 0.5) * 10,
              vx: (Math.random() - 0.5) * 1.1 + this.pointer.vx * 0.04,
              vy: (Math.random() - 0.5) * 1.1 - 0.35,
              r: 1.2 + Math.random() * 2.4,
              life: 1,
              decay: 0.025 + Math.random() * 0.02,
              color: Math.random() > 0.4 ? pal.goldTint : pal.particleTint,
            });
          }
        } else if (config.cursorFx === 'ripple') {
          const now = performance.now();
          if (now - this.lastRippleTime > 120) {
            this.lastRippleTime = now;
            this.ripples.push({
              x: e.clientX,
              y: e.clientY,
              r: 4,
              maxR: 62,
              life: 0.65,
              color: pal.goldTint,
            });
          }
        }
      });

      window.addEventListener('pointerleave', () => {
        this.pointer.active = false;
      });

      // Click directly on canvas stage: hang ornament on tree, click star, or launch firework
      this.canvas.addEventListener('click', (e) => {
        const x = e.clientX;
        const y = e.clientY;

        // 1. Check topper star hit
        const dStar = Math.hypot(x - this.treeGeom.starX, y - this.treeGeom.starY);
        if (dStar < 32) {
          this.starBurstPulse = 1;
          this.explodeFirework(this.treeGeom.starX, this.treeGeom.starY, this.getPalette().goldTint);
          audio.playStarburst();
          showToast('✦ 你点亮了圣诞树顶之星，星愿已送达夜空！');
          return;
        }

        // 2. Check if click is inside tree cone silhouette
        const relY = (this.treeGeom.baseY - y) / this.treeGeom.height;
        if (relY > 0.1 && relY < 0.92) {
          const halfWidthAtY = this.treeGeom.maxWidth * 0.5 * (1 - relY * 0.88);
          const dx = x - this.treeGeom.cx;
          if (Math.abs(dx) <= halfWidthAtY) {
            const relX = dx / this.treeGeom.maxWidth;
            this.addOrnamentAt(relX, relY);
            audio.playChime();
            this.ripples.push({ x, y, r: 4, maxR: 34, life: 0.8, color: this.getPalette().goldTint });
            showToast('❄ 已在圣诞树上挂上一颗新的发光彩球');
            return;
          }
        }

        // 3. Open sky click -> launch graceful firework
        if (y < this.height * 0.78) {
          this.launchFirework(x, y);
          audio.playChime();
        }
      });
    }

    /* ---------------- Rendering Helpers ---------------- */

    drawSky(ctx, pal) {
      const grad = ctx.createLinearGradient(0, 0, 0, this.height);
      grad.addColorStop(0, pal.skyTop);
      grad.addColorStop(0.55, pal.skyMid);
      grad.addColorStop(1, pal.skyLow);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    drawStars(ctx, t) {
      for (const s of this.stars) {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = `rgba(255, 250, 236, ${twinkle * 0.82})`;
        ctx.beginPath();
        ctx.arc(s.x * this.width, s.y * this.height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawAurora(ctx, pal, t) {
      if (!config.aurora) return;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const glowFactor = 0.45 + (config.glow / 100) * 0.85;

      pal.aurora.forEach((col, bandIdx) => {
        ctx.beginPath();
        const baseY = this.height * (0.14 + bandIdx * 0.08);
        const amp = 26 + bandIdx * 14;
        ctx.moveTo(0, baseY);
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const px = (i / steps) * this.width;
          const wave =
            Math.sin(i * 0.55 + t * (0.35 + bandIdx * 0.12) + bandIdx * 2) * amp +
            Math.cos(i * 0.3 - t * 0.22) * (amp * 0.45);
          ctx.lineTo(px, baseY + wave);
        }
        ctx.lineTo(this.width, baseY + 180);
        ctx.lineTo(0, baseY + 180);
        ctx.closePath();

        const g = ctx.createLinearGradient(0, baseY - amp, 0, baseY + 170);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.35, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = Math.min(1, glowFactor);
        ctx.fillStyle = g;
        ctx.fill();
      });
      ctx.restore();
    }

    drawMountains(ctx, pal) {
      const h = this.height;
      const w = this.width;
      const ridges = [
        { yBase: h * 0.82, amp: 70, freq: 0.0022, phase: 0.4, color: pal.mountains[0] },
        { yBase: h * 0.87, amp: 52, freq: 0.0031, phase: 2.1, color: pal.mountains[1] },
        { yBase: h * 0.92, amp: 34, freq: 0.0044, phase: 4.0, color: pal.mountains[2] },
      ];

      ridges.forEach((ridge) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 24) {
          const y =
            ridge.yBase -
            Math.abs(Math.sin(x * ridge.freq + ridge.phase)) * ridge.amp -
            Math.sin(x * ridge.freq * 2.3) * (ridge.amp * 0.25);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = ridge.color;
        ctx.fill();
      });

      // Soft snowy valley mist
      const snowGrad = ctx.createLinearGradient(0, h * 0.84, 0, h);
      snowGrad.addColorStop(0, 'rgba(255,255,255,0)');
      snowGrad.addColorStop(1, pal.snowGround);
      ctx.fillStyle = snowGrad;
      ctx.fillRect(0, h * 0.84, w, h * 0.16);
    }

    drawChristmasTree(ctx, pal, t, dt) {
      const { cx, baseY, height, maxWidth } = this.treeGeom;
      const glowStrength = config.glow / 100;

      // Subtle wind sway
      const swayAngle = config.treeSway
        ? Math.sin(t * 1.15) * (0.012 + Math.abs(config.wind) * 0.0042) + config.wind * 0.0055
        : 0;

      ctx.save();
      ctx.translate(cx, baseY);

      // Soft warm glow pool on snow beneath tree
      const poolGrad = ctx.createRadialGradient(0, 6, 10, 0, 6, maxWidth * 0.72);
      poolGrad.addColorStop(0, `rgba(244, 198, 114, ${0.18 * glowStrength})`);
      poolGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.ellipse(0, 6, maxWidth * 0.72, 26, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = '#3b2419';
      ctx.beginPath();
      ctx.roundRect(-maxWidth * 0.055, -height * 0.11, maxWidth * 0.11, height * 0.12, 4);
      ctx.fill();

      // Rotate upper canopy gently around trunk base
      ctx.rotate(swayAngle);

      // 6 lush evergreen tiers
      const tiers = 6;
      for (let i = 0; i < tiers; i++) {
        const tierRatio = i / (tiers - 1); // 0 bottom -> 1 top
        const yBottom = -height * (0.1 + tierRatio * 0.7);
        const tierHeight = height * (0.29 - tierRatio * 0.09);
        const yTop = yBottom - tierHeight;
        const halfW = maxWidth * 0.5 * (1 - tierRatio * 0.74);

        const grad = ctx.createLinearGradient(-halfW, yTop, halfW, yBottom);
        grad.addColorStop(0, pal.treeLayers[0]);
        grad.addColorStop(0.55, pal.treeLayers[Math.min(3, Math.floor(tierRatio * 3) + 1)]);
        grad.addColorStop(1, pal.treeLayers[0]);

        ctx.beginPath();
        ctx.moveTo(0, yTop);
        ctx.quadraticCurveTo(halfW * 0.55, yTop + tierHeight * 0.55, halfW, yBottom);
        ctx.quadraticCurveTo(0, yBottom + tierHeight * 0.14, -halfW, yBottom);
        ctx.quadraticCurveTo(-halfW * 0.55, yTop + tierHeight * 0.55, 0, yTop);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        // Subtle frosted snow highlight along bough underside edges
        ctx.strokeStyle = pal.treeSnow;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-halfW * 0.94, yBottom - 1);
        ctx.quadraticCurveTo(0, yBottom + tierHeight * 0.13, halfW * 0.94, yBottom - 1);
        ctx.stroke();
      }

      // Draw Fairy Lights Garland (6 choreography modes)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const bulb of this.garlandLights) {
        const bx = bulb.relX * maxWidth;
        const by = -bulb.relY * height;
        let intensity = 0.7;
        let color = pal.lights[bulb.colorIdx % pal.lights.length];

        switch (config.treeLights) {
          case 'twinkle':
            intensity = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.8 + bulb.phase));
            break;
          case 'spiral': {
            const wave = Math.sin(bulb.t * 10 - t * 4.2);
            intensity = 0.25 + 0.75 * Math.max(0, wave);
            break;
          }
          case 'aurora': {
            const hue = (155 + bulb.t * 95 + t * 38) % 360;
            color = `hsl(${hue}, 78%, 74%)`;
            intensity = 0.55 + 0.45 * Math.sin(t * 2.2 + bulb.t * 5);
            break;
          }
          case 'chase': {
            const activeIdx = Math.floor(t * 14) % 5;
            intensity = (bulb.index % 5 === activeIdx) ? 1.0 : 0.18;
            break;
          }
          case 'pulse':
            intensity = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4), 2);
            break;
          case 'candle': {
            const flick = Math.sin(t * 9.5 + bulb.phase) * 0.18 + Math.sin(t * 17 + bulb.index) * 0.12;
            intensity = Math.max(0.25, Math.min(1, 0.72 + flick));
            color = '#ffd480';
            break;
          }
        }

        const glowR = bulb.size * (3.2 + glowStrength * 3.8) * (0.65 + intensity * 0.55);
        const halo = ctx.createRadialGradient(bx, by, 0, bx, by, glowR);
        halo.addColorStop(0, color);
        halo.addColorStop(0.35, color + (color.startsWith('#') ? '66' : ''));
        halo.addColorStop(1, 'rgba(0,0,0,0)');

        ctx.globalAlpha = intensity * (0.45 + glowStrength * 0.55);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(bx, by, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bright bulb core
        ctx.globalAlpha = Math.min(1, intensity + 0.15);
        ctx.fillStyle = '#fffdf5';
        ctx.beginPath();
        ctx.arc(bx, by, bulb.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Draw Interactive Glass Ornaments with spring hover physics
      for (const o of this.ornaments) {
        if (o.scale < 1) {
          o.scale = Math.min(1, o.scale + dt * 4.5);
        }
        const ox = o.relX * maxWidth;
        const oy = -o.relY * height;

        // World position approximation for pointer hover nudge
        const worldX = cx + ox;
        const worldY = baseY + oy;
        if (this.pointer.active) {
          const dist = Math.hypot(this.pointer.x - worldX, this.pointer.y - worldY);
          if (dist < 42) {
            o.swayVel += Math.max(-0.08, Math.min(0.08, this.pointer.vx * 0.0045));
          }
        }
        // Damped harmonic spring
        o.swayVel += -o.swayAngle * 0.08;
        o.swayVel *= 0.91;
        o.swayAngle += o.swayVel;

        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(o.swayAngle);
        ctx.scale(o.scale, o.scale);

        // Ornament cap
        ctx.fillStyle = '#e6c27a';
        ctx.fillRect(-2, -o.radius - 2.5, 4, 3);

        // Glossy glass sphere
        const sphereGrad = ctx.createRadialGradient(-o.radius * 0.3, -o.radius * 0.3, 1, 0, 0, o.radius);
        sphereGrad.addColorStop(0, '#fff7e8');
        sphereGrad.addColorStop(0.28, o.color);
        sphereGrad.addColorStop(1, 'rgba(8, 12, 14, 0.85)');

        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(0, 0, o.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Topper Nordic Star
      const starLocalY = -height * 0.955;
      // Record world coords for click hit-testing
      this.treeGeom.starX = cx - Math.sin(swayAngle) * starLocalY;
      this.treeGeom.starY = baseY + Math.cos(swayAngle) * starLocalY;

      if (this.starBurstPulse > 0) {
        this.starBurstPulse = Math.max(0, this.starBurstPulse - dt * 1.4);
      }

      ctx.save();
      ctx.translate(0, starLocalY);
      const starPulse = 1 + Math.sin(t * 2.5) * 0.08 + this.starBurstPulse * 0.55;
      const starGlowR = (38 + glowStrength * 44) * starPulse;
      const sGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, starGlowR);
      sGrad.addColorStop(0, 'rgba(255, 245, 206, 0.95)');
      sGrad.addColorStop(0.35, 'rgba(244, 198, 114, 0.42)');
      sGrad.addColorStop(1, 'rgba(244, 198, 114, 0)');
      ctx.fillStyle = sGrad;
      ctx.beginPath();
      ctx.arc(0, 0, starGlowR, 0, Math.PI * 2);
      ctx.fill();

      // 8-point crisp golden star
      ctx.fillStyle = '#fff5d1';
      ctx.scale(starPulse, starPulse);
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? (i % 4 === 0 ? 18 : 11) : 4.2;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    updateAndDrawParticles(ctx, pal, t, dt) {
      const spd = config.speed;
      const windForce = config.wind * 0.42;
      const turb = config.turbulence / 100;
      const glowAlpha = config.glow / 100;

      for (const p of this.particles) {
        // Motion Path Physics
        if (config.motionPath === 'drift') {
          const sway = Math.sin(t * 1.15 + p.phase) * turb * 1.45;
          p.vx += (windForce * 0.35 + sway - p.vx) * 0.04;
          p.vy += (p.depth * 1.15 - p.vy) * 0.04;
        } else if (config.motionPath === 'wind') {
          const gust = Math.sin(t * 2.1 + p.phase) * turb * 2.2;
          const targetVx = (windForce === 0 ? 2.5 : windForce * 1.35) + gust;
          p.vx += (targetVx - p.vx) * 0.06;
          p.vy += (p.depth * 1.65 - p.vy) * 0.05;
        } else if (config.motionPath === 'vortex') {
          const cx = this.treeGeom.cx;
          const cy = this.height * 0.46;
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.max(40, Math.hypot(dx, dy));
          // Tangential swirl + gentle inward/downward pull
          const swirlX = (-dy / dist) * (1.2 + turb * 2.2) + windForce * 0.2;
          const swirlY = (dx / dist) * (0.8 + turb * 1.4) + 0.45 * p.depth;
          p.vx += (swirlX - p.vx) * 0.05;
          p.vy += (swirlY - p.vy) * 0.05;
        } else if (config.motionPath === 'rise') {
          const sway = Math.cos(t * 1.4 + p.phase) * turb * 1.5;
          p.vx += (windForce * 0.3 + sway - p.vx) * 0.04;
          p.vy += (-p.depth * 1.15 - p.vy) * 0.04;
        }

        // Cursor Wind Repel interaction
        if (config.cursorFx === 'repel' && this.pointer.active) {
          const dx = p.x - this.pointer.x;
          const dy = p.y - this.pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 135 && d > 1) {
            const push = (1 - d / 135) * 2.8;
            p.vx += (dx / d) * push;
            p.vy += (dy / d) * push;
          }
        }

        p.x += p.vx * spd * (dt * 60);
        p.y += p.vy * spd * (dt * 60);
        p.rot += p.rotSpeed * spd * (dt * 60);
        p.flip += 0.05 * spd * (dt * 60);

        // Wrap screen edges seamlessly
        if (p.y > this.height + 24) {
          p.y = -18;
          p.x = Math.random() * this.width;
        } else if (p.y < -28) {
          p.y = this.height + 18;
          p.x = Math.random() * this.width;
        }
        if (p.x > this.width + 24) p.x = -18;
        if (p.x < -24) p.x = this.width + 18;

        // Draw according to selected particleStyle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = p.alpha;

        if (config.particleStyle === 'snowflake') {
          ctx.rotate(p.rot);
          if (p.r > 3.1) {
            // Detailed 6-branch crystalline snowflake
            ctx.strokeStyle = pal.particleTint;
            ctx.lineWidth = 1;
            const arm = p.r * 1.55;
            for (let b = 0; b < 6; b++) {
              ctx.rotate(Math.PI / 3);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(0, -arm);
              ctx.moveTo(0, -arm * 0.55);
              ctx.lineTo(arm * 0.28, -arm * 0.78);
              ctx.moveTo(0, -arm * 0.55);
              ctx.lineTo(-arm * 0.28, -arm * 0.78);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = pal.particleTint;
            ctx.beginPath();
            ctx.arc(0, 0, p.r * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (config.particleStyle === 'bokeh') {
          const br = p.r * (2.6 + glowAlpha * 1.6);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, br);
          g.addColorStop(0, pal.goldTint);
          g.addColorStop(0.45, pal.particleTint);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = p.alpha * 0.52;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, br, 0, Math.PI * 2);
          ctx.fill();
        } else if (config.particleStyle === 'stardust') {
          const twinkle = 0.45 + 0.55 * Math.sin(t * 4.2 + p.phase);
          const sr = p.r * 1.55 * twinkle;
          ctx.rotate(p.rot);
          ctx.fillStyle = p.depth > 0.8 ? pal.goldTint : pal.particleTint;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? sr : sr * 0.26;
            const a = (i * Math.PI) / 4;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
        } else if (config.particleStyle === 'goldleaf') {
          ctx.rotate(p.rot);
          const flipX = Math.cos(p.flip);
          ctx.scale(flipX, 1);
          ctx.fillStyle = p.depth > 0.72 ? pal.goldTint : '#fff0c4';
          ctx.fillRect(-p.r * 0.9, -p.r * 0.55, p.r * 1.8, p.r * 1.1);
        }

        ctx.restore();
      }
    }

    updateAndDrawLanterns(ctx, t, dt) {
      const spd = config.speed;
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.y -= l.vy * spd * (dt * 60);
        l.x += (Math.sin(t * 0.9 + l.swayPhase) * 0.45 + config.wind * 0.08) * (dt * 60);

        if (l.y < -90) {
          // Respawn ambient ones quietly at bottom if few remain, else remove
          if (this.lanterns.length <= 2) {
            l.y = this.height + 50;
            l.x = this.width * (0.15 + Math.random() * 0.7);
          } else {
            this.lanterns.splice(i, 1);
            continue;
          }
        }

        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.scale(l.scale, l.scale);

        // Warm outer halo
        const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 48);
        halo.addColorStop(0, l.color + 'aa');
        halo.addColorStop(0.45, l.color + '33');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.fill();

        // Paper lantern silhouette
        ctx.fillStyle = l.color;
        ctx.beginPath();
        ctx.moveTo(-10, -14);
        ctx.quadraticCurveTo(-15, 0, -8, 13);
        ctx.lineTo(8, 13);
        ctx.quadraticCurveTo(15, 0, 10, -14);
        ctx.closePath();
        ctx.fill();

        // Bright inner flame
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.ellipse(0, 3, 4.5, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle wish caption
        if (l.text) {
          ctx.font = '12px "Noto Sans SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255, 248, 232, 0.78)';
          ctx.fillText(l.text, 0, 30);
        }
        ctx.restore();
      }
    }

    updateAndDrawEffects(ctx, dt) {
      const step = dt * 60;

      // Auto fireworks if enabled
      if (config.autoFireworks) {
        const now = performance.now();
        if (now - this.lastAutoFirework > 2200 / Math.max(0.5, config.speed)) {
          this.lastAutoFirework = now;
          this.launchFirework();
        }
      }

      // Rising firework rockets
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.trail.push({ x: fw.x, y: fw.y });
        if (fw.trail.length > 9) fw.trail.shift();

        fw.x += fw.vx * step;
        fw.y += fw.vy * step;

        ctx.save();
        ctx.strokeStyle = fw.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        fw.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.restore();

        if (Math.hypot(fw.x - fw.tx, fw.y - fw.ty) < 16 || fw.y <= fw.ty) {
          this.explodeFirework(fw.x, fw.y, fw.color);
          this.fireworks.splice(i, 1);
        }
      }

      // Firework sparks
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.x += sp.vx * step;
        sp.y += sp.vy * step;
        sp.vx *= 0.975;
        sp.vy = sp.vy * 0.975 + 0.045 * step;
        sp.life -= sp.decay * step;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pointer stardust trail
      for (let i = this.trailParticles.length - 1; i >= 0; i--) {
        const tp = this.trailParticles[i];
        tp.x += tp.vx * step;
        tp.y += tp.vy * step;
        tp.life -= tp.decay * step;
        if (tp.life <= 0) {
          this.trailParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = tp.life;
        ctx.fillStyle = tp.color;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, tp.r * tp.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Frost / Glow Ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.09 * step;
        rp.life -= 0.024 * step;
        if (rp.life <= 0) {
          this.ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = rp.life * 0.55;
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    loop(now) {
      const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
      this.lastFrame = now;
      this.time += dt * config.speed;

      const ctx = this.ctx;
      const pal = this.getPalette();

      this.drawSky(ctx, pal);
      this.drawStars(ctx, this.time);
      this.drawAurora(ctx, pal, this.time);
      this.drawMountains(ctx, pal);
      this.updateAndDrawLanterns(ctx, this.time, dt);
      this.drawChristmasTree(ctx, pal, this.time, dt);
      this.updateAndDrawParticles(ctx, pal, this.time, dt);
      this.updateAndDrawEffects(ctx, dt);

      requestAnimationFrame((ts) => this.loop(ts));
    }
  }

  /* ------------------------------------------------------------------------
     5. Initialize Engine & Sync Config to DOM / CSS
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('scene-canvas');
  const engine = new ChristmasCanvasEngine(canvas);

  function applyConfigToDOM() {
    document.documentElement.setAttribute('data-theme', config.theme);
    document.documentElement.setAttribute('data-ui-motion', config.uiMotion);
    document.documentElement.style.setProperty('--ui-speed', String(config.speed));
    document.documentElement.style.setProperty('--ui-float-amp', `${4 + (config.turbulence / 100) * 10}px`);
    document.documentElement.style.setProperty('--ui-glow-alpha', String(0.08 + (config.glow / 100) * 0.24));

    engine.syncParticleCount();
    syncStudioControls();
  }

  function setSegmentedActive(containerId, value) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.value === value);
    });
  }

  function syncStudioControls() {
    setSegmentedActive('ctrl-theme', config.theme);
    setSegmentedActive('ctrl-motion-path', config.motionPath);
    setSegmentedActive('ctrl-particle-style', config.particleStyle);
    setSegmentedActive('ctrl-tree-lights', config.treeLights);
    setSegmentedActive('ctrl-cursor-fx', config.cursorFx);

    // UI Motion bar pills
    document.querySelectorAll('[data-ui-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.uiMode === config.uiMotion);
    });

    // Sliders & readouts
    const setSlider = (id, valId, value, formatter) => {
      const input = document.getElementById(id);
      const out = document.getElementById(valId);
      if (input) input.value = String(value);
      if (out) out.textContent = formatter(value);
    };

    setSlider('slider-density', 'val-density', config.density, (v) => `${v}`);
    setSlider('slider-speed', 'val-speed', config.speed, (v) => `${Number(v).toFixed(1)}x`);
    setSlider('slider-wind', 'val-wind', config.wind, (v) => `${v > 0 ? '+' : ''}${Number(v).toFixed(1)}`);
    setSlider('slider-turbulence', 'val-turbulence', config.turbulence, (v) => `${v}%`);
    setSlider('slider-glow', 'val-glow', config.glow, (v) => `${v}%`);

    // Toggles
    const setCheck = (id, checked) => {
      const el = document.getElementById(id);
      if (el) el.checked = Boolean(checked);
    };
    setCheck('toggle-aurora', config.aurora);
    setCheck('toggle-tree-sway', config.treeSway);
    setCheck('toggle-fireworks', config.autoFireworks);
    setCheck('toggle-tilt', config.tilt);
  }

  /* ------------------------------------------------------------------------
     6. Motion Studio Drawer & Control Bindings
     ------------------------------------------------------------------------ */
  const studioDrawer = document.getElementById('motion-studio');
  const openStudioTriggers = [
    document.getElementById('btn-open-studio'),
    document.getElementById('btn-hero-studio'),
    document.getElementById('dock-open-studio'),
    document.getElementById('footer-open-studio'),
  ];
  const closeStudioBtn = document.getElementById('btn-close-studio');

  function setStudioOpen(open) {
    studioDrawer.classList.toggle('open', open);
    studioDrawer.setAttribute('aria-hidden', String(!open));
    const headerBtn = document.getElementById('btn-open-studio');
    if (headerBtn) headerBtn.setAttribute('aria-expanded', String(open));
  }

  openStudioTriggers.forEach((btn) => {
    if (btn) btn.addEventListener('click', () => setStudioOpen(true));
  });
  if (closeStudioBtn) {
    closeStudioBtn.addEventListener('click', () => setStudioOpen(false));
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && studioDrawer.classList.contains('open')) {
      setStudioOpen(false);
    }
  });

  function clearDockPresetActive() {
    document.querySelectorAll('.dock-preset-btn[data-preset]').forEach((b) => b.classList.remove('active'));
  }

  // Bind Segmented Controls
  function bindSegmented(containerId, configKey) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      config[configKey] = btn.dataset.value;
      clearDockPresetActive();
      applyConfigToDOM();
    });
  }

  bindSegmented('ctrl-theme', 'theme');
  bindSegmented('ctrl-motion-path', 'motionPath');
  bindSegmented('ctrl-particle-style', 'particleStyle');
  bindSegmented('ctrl-tree-lights', 'treeLights');
  bindSegmented('ctrl-cursor-fx', 'cursorFx');

  // Bind Sliders
  function bindSlider(id, configKey, parser = Number) {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('input', () => {
      config[configKey] = parser(input.value);
      clearDockPresetActive();
      applyConfigToDOM();
    });
  }

  bindSlider('slider-density', 'density', Number);
  bindSlider('slider-speed', 'speed', parseFloat);
  bindSlider('slider-wind', 'wind', parseFloat);
  bindSlider('slider-turbulence', 'turbulence', Number);
  bindSlider('slider-glow', 'glow', Number);

  // Bind Toggles
  function bindToggle(id, configKey) {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('change', () => {
      config[configKey] = input.checked;
      clearDockPresetActive();
      applyConfigToDOM();
    });
  }

  bindToggle('toggle-aurora', 'aurora');
  bindToggle('toggle-tree-sway', 'treeSway');
  bindToggle('toggle-fireworks', 'autoFireworks');
  bindToggle('toggle-tilt', 'tilt');

  // Bind Quick Preset Dock
  document.querySelectorAll('.dock-preset-btn[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.preset;
      const preset = PRESETS[key];
      if (!preset) return;
      Object.assign(config, preset);
      document.querySelectorAll('.dock-preset-btn[data-preset]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      applyConfigToDOM();
      showToast(`✧ 已切换至「${preset.label}」动效预设`);
    });
  });

  // Bind UI Motion Mode Bar
  document.querySelectorAll('[data-ui-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.uiMotion = btn.dataset.uiMode;
      applyConfigToDOM();
      showToast(`已切换卡片动效：${btn.textContent}`);
    });
  });

  // Copy JSON Config & Reset Buttons
  document.getElementById('btn-copy-config')?.addEventListener('click', async () => {
    const payload = JSON.stringify(config, null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      showToast('✓ 已复制当前动效 JSON 配置到剪贴板');
    } catch {
      showToast('已生成配置（当前环境限制剪贴板访问）');
    }
  });

  document.getElementById('btn-reset-config')?.addEventListener('click', () => {
    Object.assign(config, DEFAULT_CONFIG);
    document.querySelectorAll('.dock-preset-btn[data-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === 'silent');
    });
    applyConfigToDOM();
    showToast('已恢复默认「静夜初雪」配置');
  });

  // Hero Action Buttons
  document.getElementById('btn-shake-globe')?.addEventListener('click', () => {
    engine.shakeSnowglobe();
    showToast('❄ 摇动水晶球！雪花与彩球正在飞舞');
  });

  document.getElementById('btn-launch-firework')?.addEventListener('click', () => {
    engine.launchFirework();
    setTimeout(() => engine.launchFirework(), 220);
    setTimeout(() => engine.launchFirework(), 460);
    audio.playStarburst();
    showToast('✶ 三发圣诞礼花已升空！');
  });

  // Music Box Toggle
  const musicBtn = document.getElementById('btn-music-toggle');
  const musicLabel = document.getElementById('music-btn-label');
  musicBtn?.addEventListener('click', () => {
    const playing = audio.toggle();
    musicBtn.setAttribute('aria-pressed', String(playing));
    musicBtn.classList.toggle('btn-active', playing);
    if (musicLabel) {
      musicLabel.textContent = playing ? '八音盒 · 演奏中' : '八音盒 · 静音';
    }
    showToast(playing ? '♪ 圣诞八音盒旋律已开启' : '♪ 已暂停八音盒旋律');
  });

  /* ------------------------------------------------------------------------
     7. Live Christmas Countdown
     ------------------------------------------------------------------------ */
  function updateCountdown() {
    const now = new Date();
    let targetYear = now.getFullYear();
    let target = new Date(targetYear, 11, 25, 0, 0, 0);
    if (now > target) {
      // If it's Dec 25 itself, keep 00; if after Dec 25, count to next year
      if (now.getMonth() === 11 && now.getDate() === 25) {
        target = now;
      } else {
        target = new Date(targetYear + 1, 11, 25, 0, 0, 0);
      }
    }
    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    const pad = (n) => String(n).padStart(2, '0');
    document.getElementById('cd-days').textContent = pad(days);
    document.getElementById('cd-hours').textContent = pad(hours);
    document.getElementById('cd-mins').textContent = pad(mins);
    document.getElementById('cd-secs').textContent = pad(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     8. Interactive Gift Boxes & 3D Parallax Card Tilt
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.gift-card').forEach((card) => {
    const idx = Number(card.dataset.giftIndex);
    const reward = GIFT_REWARDS[idx];
    const origTitle = document.getElementById(`gift-title-${idx}`).textContent;
    const origCopy = document.getElementById(`gift-copy-${idx}`).textContent;

    const toggleGift = () => {
      const opened = card.classList.toggle('opened');
      card.setAttribute('aria-pressed', String(opened));
      const statusEl = document.getElementById(`gift-status-${idx}`);
      const titleEl = document.getElementById(`gift-title-${idx}`);
      const copyEl = document.getElementById(`gift-copy-${idx}`);
      const hintEl = document.getElementById(`gift-hint-${idx}`);

      if (opened) {
        statusEl.textContent = '已拆封 ✦';
        titleEl.textContent = reward.title;
        copyEl.textContent = reward.copy;
        hintEl.textContent = '再次点击重新系上丝带';
        engine.addRandomOrnament(reward.ornamentColor);
        engine.launchFirework();
        audio.playStarburst();
        showToast(`🎁 已拆开礼盒 ${idx + 1}，限定彩球已挂上圣诞树！`);
      } else {
        statusEl.textContent = '未拆封';
        titleEl.textContent = origTitle;
        copyEl.textContent = origCopy;
        hintEl.textContent = '点击拆开礼盒 →';
      }
    };

    card.addEventListener('click', toggleGift);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleGift();
      }
    });
  });

  // 3D Tilt & Specular Sheen on Holiday Cards
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);

      if (!config.tilt) return;
      const rotY = (px - 0.5) * 10;
      const rotX = (0.5 - py) * 10;
      card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  /* ------------------------------------------------------------------------
     9. Wish Lantern Composer & Persistent Wish Wall
     ------------------------------------------------------------------------ */
  let selectedLanternColor = '#f5c678';
  const swatchContainer = document.getElementById('lantern-swatches');
  swatchContainer?.addEventListener('click', (e) => {
    const btn = e.target.closest('.swatch-btn');
    if (!btn) return;
    selectedLanternColor = btn.dataset.color;
    swatchContainer.querySelectorAll('.swatch-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
  });

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_WISHES));
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore storage errors
    }
    return [...STARTER_WISHES];
  }

  let wishes = loadWishes();

  function renderWishes() {
    const listEl = document.getElementById('wish-list');
    if (!listEl) return;
    listEl.innerHTML = '';
    wishes.slice(0, 6).forEach((w) => {
      const card = document.createElement('div');
      card.className = 'wish-item';

      const text = document.createElement('p');
      text.className = 'wish-item-text';
      text.textContent = `“${w.message}”`;

      const foot = document.createElement('div');
      foot.className = 'wish-item-footer';

      const authorWrap = document.createElement('span');
      const dot = document.createElement('span');
      dot.className = 'wish-lantern-dot';
      dot.style.background = w.color;
      dot.style.boxShadow = `0 0 10px ${w.color}`;
      authorWrap.appendChild(dot);
      authorWrap.appendChild(document.createTextNode(w.author || '冬夜旅人'));

      const timeEl = document.createElement('span');
      timeEl.textContent = w.time;

      foot.appendChild(authorWrap);
      foot.appendChild(timeEl);
      card.appendChild(text);
      card.appendChild(foot);
      listEl.appendChild(card);
    });
  }

  renderWishes();

  document.getElementById('wish-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const authorInput = document.getElementById('wish-author');
    const msgInput = document.getElementById('wish-message');
    const message = msgInput.value.trim();
    if (!message) return;

    const author = authorInput.value.trim() || '冬夜旅人';
    const newWish = {
      author,
      message,
      color: selectedLanternColor,
      time: '刚刚放飞',
    };

    wishes.unshift(newWish);
    wishes = wishes.slice(0, 12);
    try {
      localStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(wishes));
    } catch {
      // ignore storage quota errors
    }

    renderWishes();
    engine.spawnWishLantern(message, selectedLanternColor, true);
    audio.playLantern();
    msgInput.value = '';
    showToast('✦ 你的圣诞许愿天灯已缓缓升向夜空！');
  });

  /* ------------------------------------------------------------------------
     10. Scroll Header State & Scroll-Reveal Observer
     ------------------------------------------------------------------------ */
  const headerEl = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    headerEl?.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal-on-scroll').forEach((el) => observer.observe(el));

  // Initial sync
  applyConfigToDOM();
})();
