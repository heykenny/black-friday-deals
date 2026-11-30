/* ==========================================================================
   AETHER · 曜境 — Scroll Choreography, Tactile UI & Generative Spatial Audio
   ========================================================================== */

(function () {
  "use strict";

  const FORMS_META = [
    {
      name: "液态莫比乌斯",
      code: "FORM 01 · TORUS RIBBON",
      curvature: "G² CONTINUOUS",
      symmetry: "C₃ TWISTED",
      shading: "PBR + FRESNEL"
    },
    {
      name: "棱镜悬浮星核",
      code: "FORM 02 · PRISM MONOLITH",
      curvature: "FACETED C⁰",
      symmetry: "D₄ₕ CRYSTAL",
      shading: "REFRACT + DISP"
    },
    {
      name: "磁流体谐波球",
      code: "FORM 03 · FERROFLUID ORB",
      curvature: "HARMONIC SMIN",
      symmetry: "DYNAMIC FIELD",
      shading: "LIQUID MERCURY"
    },
    {
      name: "精密天体陀螺",
      code: "FORM 04 · CHRONO GYROSCOPE",
      curvature: "CNC CHAMFERED",
      symmetry: "TRIAXIAL GIMBAL",
      shading: "BRUSHED ALLOY"
    }
  ];

  const THEME_ORDER = ["obsidian", "titanium", "amber", "porcelain"];

  const DEFAULT_OPTICS = {
    sheen: 82,
    dispersion: 58,
    energy: 48,
    tempo: 45
  };

  // DOM References
  const preloader = document.getElementById("preloader");
  const preloaderBar = document.getElementById("preloaderBar");
  const preloaderCount = document.getElementById("preloaderCount");

  const webglCanvas = document.getElementById("webglCanvas");
  const overlayCanvas = document.getElementById("overlayCanvas");

  const fpsReadout = document.getElementById("fpsReadout");
  const angleReadout = document.getElementById("angleReadout");

  const heroFormName = document.getElementById("heroFormName");
  const heroFormCode = document.getElementById("heroFormCode");
  const heroMaterialName = document.getElementById("heroMaterialName");
  const heroIorValue = document.getElementById("heroIorValue");

  const specCurvature = document.getElementById("specCurvature");
  const specSymmetry = document.getElementById("specSymmetry");
  const specShading = document.getElementById("specShading");

  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const railDots = Array.from(document.querySelectorAll(".rail-dot"));
  const railFill = document.getElementById("railFill");
  const railCode = document.getElementById("railCode");
  const scrollCue = document.getElementById("scrollCue");
  const sections = Array.from(document.querySelectorAll(".section"));

  const formButtons = Array.from(document.querySelectorAll("[data-form]"));
  const dockFormButtons = Array.from(document.querySelectorAll("[data-dock-form]"));
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-choice]"));
  const dockThemeButtons = Array.from(document.querySelectorAll("[data-dock-theme]"));

  const sliderSheen = document.getElementById("sliderSheen");
  const sliderDispersion = document.getElementById("sliderDispersion");
  const sliderEnergy = document.getElementById("sliderEnergy");
  const sliderTempo = document.getElementById("sliderTempo");
  const valSheen = document.getElementById("valSheen");
  const valDispersion = document.getElementById("valDispersion");
  const valEnergy = document.getElementById("valEnergy");
  const valTempo = document.getElementById("valTempo");
  const resetOpticsBtn = document.getElementById("resetOpticsBtn");

  const exploreBtn = document.getElementById("exploreBtn");
  const enterGalleryBtn = document.getElementById("enterGalleryBtn");
  const autoOrbitBtn = document.getElementById("autoOrbitBtn");
  const pulseBtn = document.getElementById("pulseBtn");
  const snapshotBtn = document.getElementById("snapshotBtn");
  const zenToggle = document.getElementById("zenToggle");
  const exitZenBtn = document.getElementById("exitZenBtn");
  const audioToggle = document.getElementById("audioToggle");
  const audioLabel = document.getElementById("audioLabel");
  const toastEl = document.getElementById("toast");

  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const cursorLabel = document.getElementById("cursorLabel");

  // Initialize 3D Engine
  const engine = new window.AetherEngine3D(webglCanvas, overlayCanvas);

  let currentForm = 0;
  let currentTheme = "obsidian";
  let currentChapter = 0;
  let isZen = false;
  let toastTimer = null;

  /* ========================================================================
     Toast Helper
     ======================================================================== */
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2100);
  }

  /* ========================================================================
     Preloader Editorial Curtain
     ======================================================================== */
  function runPreloader() {
    let progress = 0;
    const tick = () => {
      progress += (100 - progress) * 0.16 + 2.4;
      if (progress >= 99.5) progress = 100;
      const pct = Math.round(progress);
      if (preloaderBar) preloaderBar.style.width = `${pct}%`;
      if (preloaderCount) preloaderCount.textContent = String(pct).padStart(2, "0");

      if (pct < 100) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          preloader.classList.add("is-done");
          document.body.classList.add("is-loaded");
          engine.triggerPulse(0.85);
        }, 220);
      }
    };
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     Generative WebAudio Spatial Soundscape (Zero External Assets)
     ======================================================================== */
  const soundscape = {
    ctx: null,
    master: null,
    osc1: null,
    osc2: null,
    lfo: null,
    enabled: false,

    toggle() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          showToast("当前浏览器不支持 WebAudio 声景");
          return;
        }
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.0001;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 420;
        filter.Q.value = 1.2;

        // Warm deep harmonic fifth drone (D2 + A2)
        this.osc1 = this.ctx.createOscillator();
        this.osc1.type = "sine";
        this.osc1.frequency.value = 73.42;

        this.osc2 = this.ctx.createOscillator();
        this.osc2.type = "triangle";
        this.osc2.frequency.value = 110.0;

        const g2 = this.ctx.createGain();
        g2.gain.value = 0.28;

        this.lfo = this.ctx.createOscillator();
        this.lfo.frequency.value = 0.14;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 120;
        this.lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        this.osc1.connect(filter);
        this.osc2.connect(g2);
        g2.connect(filter);
        filter.connect(this.master);
        this.master.connect(this.ctx.destination);

        this.osc1.start();
        this.osc2.start();
        this.lfo.start();
      }

      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      this.enabled = !this.enabled;
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.enabled ? 0.085 : 0.0001, now, 0.45);

      audioToggle.setAttribute("aria-pressed", String(this.enabled));
      if (audioLabel) audioLabel.textContent = this.enabled ? "声景开启" : "声景";
      showToast(this.enabled ? "空间环境声景已开启" : "空间环境声景已静音");
    },

    chime(freq = 528) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.6);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    }
  };

  /* ========================================================================
     Form & Theme State Synchronizers
     ======================================================================== */
  function selectForm(idx, silent = false) {
    currentForm = Math.max(0, Math.min(3, idx));
    engine.setForm(currentForm);

    formButtons.forEach((btn) => {
      const match = Number(btn.dataset.form) === currentForm;
      btn.classList.toggle("active", match);
      btn.setAttribute("aria-selected", String(match));
    });

    dockFormButtons.forEach((btn) => {
      const match = Number(btn.dataset.dockForm) === currentForm;
      btn.classList.toggle("active", match);
    });

    const meta = FORMS_META[currentForm];
    if (heroFormName) heroFormName.textContent = meta.name;
    if (heroFormCode) heroFormCode.textContent = meta.code;
    if (specCurvature) specCurvature.textContent = meta.curvature;
    if (specSymmetry) specSymmetry.textContent = meta.symmetry;
    if (specShading) specShading.textContent = meta.shading;

    soundscape.chime(440 + currentForm * 88);
    if (!silent) {
      showToast(`雕塑形态 · ${meta.name}`);
    }
  }

  function selectTheme(key, silent = false) {
    if (!window.AETHER_THEMES[key]) return;
    currentTheme = key;
    document.documentElement.setAttribute("data-theme", key);
    engine.setTheme(key);

    themeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === key);
    });
    dockThemeButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.dockTheme === key);
    });

    const tMeta = window.AETHER_THEMES[key];
    if (heroMaterialName) heroMaterialName.textContent = tMeta.name;
    if (heroIorValue) heroIorValue.textContent = tMeta.iorLabel;

    soundscape.chime(660);
    if (!silent) {
      showToast(`光学材质 · ${tMeta.name}`);
    }
  }

  /* ========================================================================
     Optics Sliders
     ======================================================================== */
  function syncSliderVisual(input, labelEl) {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const val = Number(input.value);
    const pct = ((val - min) / (max - min)) * 100;
    input.style.setProperty("--pct", `${pct}%`);
    if (labelEl) labelEl.textContent = `${val}%`;
  }

  function updateOpticsFromSliders() {
    syncSliderVisual(sliderSheen, valSheen);
    syncSliderVisual(sliderDispersion, valDispersion);
    syncSliderVisual(sliderEnergy, valEnergy);
    syncSliderVisual(sliderTempo, valTempo);

    engine.setOptics({
      sheen: Number(sliderSheen.value) / 100,
      dispersion: Number(sliderDispersion.value) / 100,
      energy: Number(sliderEnergy.value) / 100,
      tempo: Number(sliderTempo.value) / 100
    });
  }

  [sliderSheen, sliderDispersion, sliderEnergy, sliderTempo].forEach((sl) => {
    if (sl) sl.addEventListener("input", updateOpticsFromSliders);
  });

  if (resetOpticsBtn) {
    resetOpticsBtn.addEventListener("click", () => {
      sliderSheen.value = DEFAULT_OPTICS.sheen;
      sliderDispersion.value = DEFAULT_OPTICS.dispersion;
      sliderEnergy.value = DEFAULT_OPTICS.energy;
      sliderTempo.value = DEFAULT_OPTICS.tempo;
      updateOpticsFromSliders();
      engine.triggerPulse(0.7);
      showToast("已恢复默认光学参数");
    });
  }

  /* ========================================================================
     Scroll Choreography & 3D Camera Framing per Chapter
     ======================================================================== */
  function updateStagePoseForChapter(chapterIdx) {
    const mobile = window.innerWidth <= 1080;
    if (isZen) {
      engine.setStagePose({ offsetX: 0, offsetY: 0, camDist: mobile ? 5.1 : 4.05 });
      return;
    }

    if (mobile) {
      // On narrower viewports keep sculpture upper-centered above bottom editorial panels
      const mobilePoses = [
        { offsetX: 0, offsetY: 0.24, camDist: 5.25 },
        { offsetX: 0, offsetY: 0.28, camDist: 5.35 },
        { offsetX: 0, offsetY: 0.28, camDist: 5.35 },
        { offsetX: 0, offsetY: 0.08, camDist: 4.95 }
      ];
      engine.setStagePose(mobilePoses[chapterIdx] || mobilePoses[0]);
      return;
    }

    const poses = [
      { offsetX: 0.36, offsetY: 0.0, camDist: 4.45 },   // 01 Hero: Right side framing
      { offsetX: 0.35, offsetY: 0.0, camDist: 4.35 },   // 02 Forms: Right side framing
      { offsetX: -0.35, offsetY: 0.0, camDist: 4.35 },  // 03 Optics: Left side framing
      { offsetX: 0.0, offsetY: 0.04, camDist: 4.10 }    // 04 Gallery: Centerpiece showcase
    ];
    engine.setStagePose(poses[chapterIdx] || poses[0]);
  }

  function updateScrollChoreography() {
    const scrollTop = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const globalProgress = Math.max(0, Math.min(1, scrollTop / maxScroll));

    if (railFill) {
      railFill.style.height = `${Math.max(12, globalProgress * 100)}%`;
    }

    if (scrollCue) {
      scrollCue.classList.toggle("is-hidden", scrollTop > 90);
    }

    // Determine active chapter by section midpoint proximity
    const viewportMid = window.innerHeight * 0.48;
    let bestIdx = 0;
    let bestDist = Infinity;
    sections.forEach((sec, idx) => {
      const rect = sec.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const dist = Math.abs(center - viewportMid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    if (bestIdx !== currentChapter) {
      currentChapter = bestIdx;
      navLinks.forEach((lnk, i) => lnk.classList.toggle("active", i === currentChapter));
      railDots.forEach((dot, i) => dot.classList.toggle("active", i === currentChapter));
      if (railCode) railCode.textContent = `0${currentChapter + 1} / 04`;
      updateStagePoseForChapter(currentChapter);
    }
  }

  /* ========================================================================
     3D Pointer Orbiting, Click Pulse, Custom Cursor & Tilt Cards
     ======================================================================== */
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let dragMoved = 0;

  let cursorX = -100;
  let cursorY = -100;
  let ringX = -100;
  let ringY = -100;

  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (isFinePointer) {
    document.body.classList.add("custom-cursor-ready");
  }

  function isInteractiveTarget(el) {
    return Boolean(el && el.closest("a, button, input, .form-item, .optics-console, .studio-dock, .site-header"));
  }

  window.addEventListener("pointermove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -((e.clientY / window.innerHeight) * 2 - 1);
    engine.setPointer(nx, ny);

    cursorX = e.clientX;
    cursorY = e.clientY;
    if (cursorDot) {
      cursorDot.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
    }

    if (isFinePointer && cursorRing) {
      const labeledEl = e.target.closest("[data-cursor]");
      if (labeledEl && !isDragging) {
        cursorLabel.textContent = labeledEl.getAttribute("data-cursor") || "";
        cursorRing.classList.add("is-labeled");
      } else {
        cursorRing.classList.remove("is-labeled");
      }
    }

    if (isDragging) {
      const dx = e.clientX - lastDragX;
      const dy = e.clientY - lastDragY;
      dragMoved += Math.hypot(dx, dy);
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      engine.applyOrbitDelta(dx, dy);
    }
  });

  window.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (isInteractiveTarget(e.target)) return;

    isDragging = true;
    dragMoved = 0;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    lastDragX = e.clientX;
    lastDragY = e.clientY;
    if (cursorRing) cursorRing.classList.add("is-dragging");
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (cursorRing) cursorRing.classList.remove("is-dragging");

    // Treat short click on 3D canvas as an interactive light-wave pulse
    if (dragMoved < 6 && !isInteractiveTarget(e.target)) {
      engine.triggerPulse(1.0);
      soundscape.chime(587.33);
    }
  });

  window.addEventListener("pointercancel", () => {
    isDragging = false;
    if (cursorRing) cursorRing.classList.remove("is-dragging");
  });

  // 3D Tilt Cards
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - y) * 7.5;
      const ry = (x - 0.5) * 9.0;
      card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  // Magnetic Buttons
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width * 0.5);
      const dy = e.clientY - (rect.top + rect.height * 0.5);
      btn.style.transform = `translate3d(${(dx * 0.16).toFixed(1)}px, ${(dy * 0.22).toFixed(1)}px, 0)`;
    });

    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "translate3d(0, 0, 0)";
    });
  });

  /* ========================================================================
     UI Control Bindings
     ======================================================================== */
  formButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectForm(Number(btn.dataset.form)));
  });

  dockFormButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectForm(Number(btn.dataset.dockForm)));
  });

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectTheme(btn.dataset.themeChoice));
  });

  dockThemeButtons.forEach((btn) => {
    btn.addEventListener("click", () => selectTheme(btn.dataset.dockTheme));
  });

  railDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = document.querySelector(dot.dataset.target);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (exploreBtn) {
    exploreBtn.addEventListener("click", () => {
      const formsSec = document.getElementById("forms");
      if (formsSec) formsSec.scrollIntoView({ behavior: "smooth" });
    });
  }

  if (enterGalleryBtn) {
    enterGalleryBtn.addEventListener("click", () => {
      const gallerySec = document.getElementById("gallery");
      if (gallerySec) gallerySec.scrollIntoView({ behavior: "smooth" });
    });
  }

  if (autoOrbitBtn) {
    autoOrbitBtn.addEventListener("click", () => {
      const next = !engine.autoOrbit;
      engine.setAutoOrbit(next);
      autoOrbitBtn.classList.toggle("active", next);
      showToast(next ? "自动环绕已开启" : "自动环绕已暂停");
    });
  }

  if (pulseBtn) {
    pulseBtn.addEventListener("click", () => {
      engine.triggerPulse(1.1);
      soundscape.chime(587.33);
    });
  }

  if (snapshotBtn) {
    snapshotBtn.addEventListener("click", () => {
      try {
        const dataUrl = engine.captureSnapshot();
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `AETHER-${currentTheme}-form0${currentForm + 1}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast("已定格并导出高清 3D 艺术静帧");
      } catch (err) {
        console.error(err);
        showToast("导出静帧失败");
      }
    });
  }

  function setZenMode(active) {
    isZen = active;
    document.body.classList.toggle("is-zen", isZen);
    if (zenToggle) zenToggle.setAttribute("aria-pressed", String(isZen));
    updateStagePoseForChapter(currentChapter);
    showToast(isZen ? "已进入纯净 3D 展厅（按 Z 或点击按钮退出）" : "已恢复编辑导览界面");
  }

  if (zenToggle) {
    zenToggle.addEventListener("click", () => setZenMode(!isZen));
  }
  if (exitZenBtn) {
    exitZenBtn.addEventListener("click", () => setZenMode(false));
  }

  if (audioToggle) {
    audioToggle.addEventListener("click", () => soundscape.toggle());
  }

  // Keyboard Shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key >= "1" && e.key <= "4") {
      selectForm(Number(e.key) - 1);
    } else if (e.key === "m" || e.key === "M") {
      const idx = (THEME_ORDER.indexOf(currentTheme) + 1) % THEME_ORDER.length;
      selectTheme(THEME_ORDER[idx]);
    } else if (e.code === "Space") {
      e.preventDefault();
      engine.triggerPulse(1.05);
      soundscape.chime(587.33);
    } else if (e.key === "z" || e.key === "Z") {
      setZenMode(!isZen);
    } else if (e.key === "Escape" && isZen) {
      setZenMode(false);
    }
  });

  window.addEventListener("scroll", updateScrollChoreography, { passive: true });
  window.addEventListener("resize", () => {
    engine.resize();
    updateStagePoseForChapter(currentChapter);
  });

  /* ========================================================================
     Main Render Loop & Telemetry Sync
     ======================================================================== */
  let telemetryTick = 0;
  function loop(now) {
    engine.step(now);

    // Smooth lag-follow for custom cursor ring
    if (isFinePointer && cursorRing) {
      ringX += (cursorX - ringX) * 0.18;
      ringY += (cursorY - ringY) * 0.18;
      cursorRing.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
    }

    telemetryTick++;
    if (telemetryTick % 12 === 0) {
      const tel = engine.getTelemetry();
      if (fpsReadout) fpsReadout.textContent = `${tel.fps} FPS`;
      if (angleReadout) angleReadout.textContent = `${String(tel.azimuthDeg).padStart(3, "0")}°`;
    }

    requestAnimationFrame(loop);
  }

  // Bootstrap
  updateOpticsFromSliders();
  selectForm(0, true);
  selectTheme("obsidian", true);
  updateStagePoseForChapter(0);
  updateScrollChoreography();
  runPreloader();
  requestAnimationFrame(loop);
})();
