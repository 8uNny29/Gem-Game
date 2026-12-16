document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* =========================================================
     CONFIG — seluruh angka aturan (lihat docs/sot/)
     ========================================================= */
  const GEM_BASE = "src/assets/images/gems/";
  const CONFIG = {
    difficulty: {
      easy: { label: "Mudah", time: 30, maxGems: 5, lifetime: 2.8, spawnInterval: 0.6 },
      medium: { label: "Sedang", time: 25, maxGems: 6, lifetime: 2.2, spawnInterval: 0.45 },
      hard: { label: "Sulit", time: 20, maxGems: 7, lifetime: 1.7, spawnInterval: 0.35 },
    },
    scoring: {
      stonePenalty: 30,
      minScore: 0,
    },
    combo: {
      window: 1.5,
      tiers: [
        { min: 12, mult: 5 },
        { min: 9, mult: 4 },
        { min: 6, mult: 3 },
        { min: 3, mult: 2 },
        { min: 0, mult: 1 },
      ],
    },
    special: {
      chance: 0.08,
      types: ["ruby", "pearl", "aquamarine", "tanzanite"],
      pearlBonusTime: 3,
      maxTime: 99,
      aquamarineFreeze: 3,
      maxFreeze: 6,
      tanzaniteDouble: 5,
      maxDouble: 10,
    },
    spawn: {
      weights: {
        amber: 30,
        diamond: 22,
        emerald: 18,
        sapphire: 12,
        amethyst: 8,
        stone: 10,
      },
      padding: { left: 12, right: 12, bottom: 12, top: 64 },
      minGap: 12,
      maxAttempts: 60,
    },
    escalation: {
      everySeconds: 10,
      spawnFactor: 0.92,
      spawnMinFactor: 0.5,
      lifetimeFactor: 0.95,
      lifetimeMinFactor: 0.6,
    },
    timing: {
      maxDelta: 0.1,
      lowTimeWarning: 5,
      collectedFadeMs: 180,
      expiringFadeMs: 180,
      shakeMs: 200,
      floatMs: 750,
      particleMs: 600,
    },
    gem: {
      points: {
        amber: 10,
        diamond: 20,
        emerald: 25,
        sapphire: 30,
        amethyst: 50,
        ruby: 100,
        pearl: 0,
        aquamarine: 0,
        tanzanite: 0,
        stone: 0,
      },
      labels: {
        amber: "Amber, 10 poin",
        diamond: "Diamond, 20 poin",
        emerald: "Emerald, 25 poin",
        sapphire: "Sapphire, 30 poin",
        amethyst: "Amethyst, 50 poin",
        ruby: "Ruby, bonus 100 poin",
        pearl: "Pearl, tambah 3 detik",
        aquamarine: "Aquamarine, bekukan waktu 3 detik",
        tanzanite: "Tanzanite, poin ganda 5 detik",
        stone: "Batu, kurangi 30 poin",
      },
      particles: {
        amber: "#ffb347",
        diamond: "#bfefff",
        emerald: "#3ddc97",
        sapphire: "#4d8dff",
        amethyst: "#b266ff",
        ruby: "#ffd166",
        pearl: "#e8f6ff",
        aquamarine: "#3ddc97",
        tanzanite: "#ff33cc",
        stone: "#ff4d6d",
      },
    },
    storage: {
      highscoresKey: "gemgame.highscores.v1",
      settingsKey: "gemgame.settings.v1",
    },
    fx: {
      maxParticles: 60,
      particlesPerCollect: 8,
    },
    audio: {
      comboPitchStep: 0.05,
      comboPitchMaxSteps: 8,
      stoneRate: 0.5,
      vibrateStone: 60,
      vibrateRuby: 30,
    },
  };

  /* =========================================================
     STATE
     ========================================================= */
  const state = {
    phase: "idle", // idle | playing | paused | gameover
    screen: "menu",
    difficulty: "easy",
    score: 0,
    timeLeft: 0,
    activeTime: 0,
    combo: 0,
    maxCombo: 0,
    comboRemaining: 0,
    spawnRemaining: 0,
    freezeRemaining: 0,
    doubleRemaining: 0,
    stats: { collected: 0, stones: 0 },
    gems: [],
    nextGemId: 1,
    highscores: { easy: 0, medium: 0, hard: 0 },
    settings: { music: true, sfx: true },
    area: { width: 0, height: 0, topInset: 64 },
    lastFrame: 0,
    rafId: 0,
    shakeTimer: 0,
  };

  /* =========================================================
     STORAGE
     ========================================================= */
  const memoryStore = {};

  const storage = {
    read(key) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        return memoryStore[key] || null;
      }
    },
    write(key, value) {
      memoryStore[key] = value;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        // Storage tidak tersedia: data tetap di memori.
      }
    },
  };

  function loadHighscores() {
    const saved = storage.read(CONFIG.storage.highscoresKey);
    const result = { easy: 0, medium: 0, hard: 0 };
    if (saved && typeof saved === "object") {
      Object.keys(result).forEach((key) => {
        const value = saved[key];
        result[key] = typeof value === "number" && isFinite(value) && value > 0 ? Math.floor(value) : 0;
      });
    }
    return result;
  }

  function saveHighscores() {
    storage.write(CONFIG.storage.highscoresKey, state.highscores);
  }

  function loadSettings() {
    const saved = storage.read(CONFIG.storage.settingsKey);
    const result = { music: true, sfx: true };
    if (saved && typeof saved === "object") {
      result.music = typeof saved.music === "boolean" ? saved.music : true;
      result.sfx = typeof saved.sfx === "boolean" ? saved.sfx : true;
    }
    return result;
  }

  function saveSettings() {
    storage.write(CONFIG.storage.settingsKey, state.settings);
  }

  /* =========================================================
     AUDIO
     ========================================================= */
  const audio = {
    click: document.getElementById("clickSound"),
    select: document.getElementById("selectSound"),
    collect: document.getElementById("collectSound"),
    end: document.getElementById("endSound"),
    music: document.getElementById("backgroundMusic"),
    unlocked: false,
  };

  function safePlay(el) {
    if (!el) return;
    try {
      const promise = el.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {});
      }
    } catch (err) {
      // Autoplay ditolak browser: abaikan.
    }
  }

  function unlockAudio() {
    if (audio.unlocked) return;
    audio.unlocked = true;
    if (state.settings.music && state.phase === "playing") {
      safePlay(audio.music);
    }
  }

  function playClick() {
    if (!state.settings.sfx || !audio.click) return;
    audio.click.currentTime = 0;
    safePlay(audio.click);
  }

  function playSelect() {
    if (!state.settings.sfx || !audio.select) return;
    audio.select.currentTime = 0;
    safePlay(audio.select);
  }

  function playCollect(comboCount) {
    if (!state.settings.sfx || !audio.collect) return;
    const steps = Math.min(Math.max(comboCount - 1, 0), CONFIG.audio.comboPitchMaxSteps);
    audio.collect.playbackRate = 1 + CONFIG.audio.comboPitchStep * steps;
    audio.collect.currentTime = 0;
    safePlay(audio.collect);
  }

  function playStone() {
    if (!state.settings.sfx || !audio.collect) return;
    audio.collect.playbackRate = CONFIG.audio.stoneRate;
    audio.collect.currentTime = 0;
    safePlay(audio.collect);
  }

  function playEnd() {
    if (!state.settings.sfx || !audio.end) return;
    audio.end.currentTime = 0;
    safePlay(audio.end);
  }

  function startMusic() {
    if (!state.settings.music || !audio.music) return;
    audio.music.currentTime = 0;
    safePlay(audio.music);
  }

  function pauseMusic() {
    if (audio.music) audio.music.pause();
  }

  function resumeMusic() {
    if (!state.settings.music || !audio.music) return;
    safePlay(audio.music);
  }

  /* =========================================================
     UI — referensi elemen & navigasi
     ========================================================= */
  const screens = document.querySelectorAll("[data-screen]");
  const gameplay = document.getElementById("gameplay");
  const hud = document.querySelector(".hud");
  const scoreEl = document.getElementById("score");
  const timeEl = document.getElementById("time");
  const comboEl = document.getElementById("combo");
  const multiplierEl = document.getElementById("multiplier");
  const comboBar = document.getElementById("comboBar");
  const effectBadges = document.getElementById("effectBadges");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const gameoverOverlay = document.getElementById("gameoverOverlay");
  const recordBadge = document.getElementById("recordBadge");
  const finalScoreEl = document.getElementById("finalScore");
  const finalRecordEl = document.getElementById("finalRecord");
  const statCollectedEl = document.getElementById("statCollected");
  const statStonesEl = document.getElementById("statStones");
  const statMaxComboEl = document.getElementById("statMaxCombo");
  const fxLayer = document.getElementById("fxLayer");
  const musicToggle = document.getElementById("musicToggle");
  const sfxToggle = document.getElementById("sfxToggle");

  function showScreen(name) {
    state.screen = name;
    screens.forEach((section) => {
      section.hidden = section.dataset.screen !== name;
    });
    if (name === "difficulty") refreshDifficultyRecords();
    if (name === "settings") refreshSettingsUI();
  }

  function refreshDifficultyRecords() {
    document.querySelectorAll("[data-record]").forEach((el) => {
      const key = el.dataset.record;
      el.textContent = state.highscores[key] || 0;
    });
  }

  function refreshSettingsUI() {
    musicToggle.setAttribute("aria-checked", String(state.settings.music));
    sfxToggle.setAttribute("aria-checked", String(state.settings.sfx));
  }

  const hudCache = { score: null, time: null, combo: null, mult: null, ratio: null, low: null };

  function updateHud() {
    const shownTime = Math.max(0, Math.ceil(state.timeLeft));
    const mult = getMultiplier(state.combo);
    const ratio = state.combo > 0 ? Math.max(0, state.comboRemaining / CONFIG.combo.window) : 0;
    const low = state.phase === "playing" && state.timeLeft <= CONFIG.timing.lowTimeWarning;

    if (hudCache.score !== state.score) {
      hudCache.score = state.score;
      scoreEl.textContent = state.score;
    }
    if (hudCache.time !== shownTime) {
      hudCache.time = shownTime;
      timeEl.textContent = shownTime;
    }
    if (hudCache.combo !== state.combo) {
      hudCache.combo = state.combo;
      comboEl.textContent = state.combo;
    }
    if (hudCache.mult !== mult) {
      hudCache.mult = mult;
      multiplierEl.textContent = "x" + mult;
    }
    if (hudCache.ratio !== ratio) {
      hudCache.ratio = ratio;
      comboBar.style.transform = "scaleX(" + ratio.toFixed(3) + ")";
    }
    if (hudCache.low !== low) {
      hudCache.low = low;
      hud.classList.toggle("hud--low", low);
    }
  }

  let lastBadgeHtml = "";
  function updateEffectBadges() {
    let html = "";
    if (state.freezeRemaining > 0) {
      html += '<span class="effect-badge">BEKU ' + state.freezeRemaining.toFixed(1) + "s</span>";
    }
    if (state.doubleRemaining > 0) {
      html += '<span class="effect-badge effect-badge--double">x2 ' + state.doubleRemaining.toFixed(1) + "s</span>";
    }
    if (html !== lastBadgeHtml) {
      lastBadgeHtml = html;
      effectBadges.innerHTML = html;
    }
  }

  /* =========================================================
     HELPERS
     ========================================================= */
  const NORMAL_TYPES = ["amber", "diamond", "emerald", "sapphire", "amethyst", "stone"];

  function getMultiplier(combo) {
    for (let i = 0; i < CONFIG.combo.tiers.length; i++) {
      if (combo >= CONFIG.combo.tiers[i].min) return CONFIG.combo.tiers[i].mult;
    }
    return 1;
  }

  function getDifficultyConfig() {
    return CONFIG.difficulty[state.difficulty];
  }

  function getEscalationSteps() {
    return Math.floor(state.activeTime / CONFIG.escalation.everySeconds);
  }

  function getCurrentSpawnInterval() {
    const base = getDifficultyConfig().spawnInterval;
    const steps = getEscalationSteps();
    const factor = Math.max(CONFIG.escalation.spawnMinFactor, Math.pow(CONFIG.escalation.spawnFactor, steps));
    return base * factor;
  }

  function getCurrentLifetime() {
    const base = getDifficultyConfig().lifetime;
    const steps = getEscalationSteps();
    const factor = Math.max(CONFIG.escalation.lifetimeMinFactor, Math.pow(CONFIG.escalation.lifetimeFactor, steps));
    return base * factor;
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* =========================================================
     SPAWNER
     ========================================================= */
  function pickWeightedNormalType() {
    const weights = CONFIG.spawn.weights;
    const total = NORMAL_TYPES.reduce((sum, type) => sum + weights[type], 0);
    let roll = Math.random() * total;
    for (let i = 0; i < NORMAL_TYPES.length; i++) {
      roll -= weights[NORMAL_TYPES[i]];
      if (roll < 0) return NORMAL_TYPES[i];
    }
    return NORMAL_TYPES[0];
  }

  function pickSpecialType() {
    const types = CONFIG.special.types;
    return types[Math.floor(Math.random() * types.length)];
  }

  function overlapsExisting(x, y, w, h, ignoreGem) {
    const gap = CONFIG.spawn.minGap;
    for (let i = 0; i < state.gems.length; i++) {
      const other = state.gems[i];
      if (other === ignoreGem) continue;
      if (
        x < other.x + other.w + gap &&
        x + w + gap > other.x &&
        y < other.y + other.h + gap &&
        y + h + gap > other.y
      ) {
        return true;
      }
    }
    return false;
  }

  function placeGem(gem) {
    const el = gem.el;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const pad = CONFIG.spawn.padding;
    const area = state.area;
    const minX = pad.left;
    const maxX = Math.max(minX, area.width - w - pad.right);
    const minY = area.topInset;
    const maxY = Math.max(minY, area.height - h - pad.bottom);
    let x = minX;
    let y = minY;

    for (let attempt = 0; attempt < CONFIG.spawn.maxAttempts; attempt++) {
      x = randomBetween(minX, maxX);
      y = randomBetween(minY, maxY);
      if (!overlapsExisting(x, y, w, h, gem)) break;
    }

    gem.x = x;
    gem.y = y;
    gem.w = w;
    gem.h = h;
    el.style.left = x + "px";
    el.style.top = y + "px";
  }

  function spawnGem(isInitial) {
    const diff = getDifficultyConfig();
    if (state.gems.length >= diff.maxGems) return;

    let type = pickWeightedNormalType();
    if (!isInitial && Math.random() < CONFIG.special.chance) {
      type = pickSpecialType();
    }

    const el = document.createElement("button");
    el.type = "button";
    el.className = "gem gem--" + type;
    if (CONFIG.special.types.indexOf(type) !== -1) el.classList.add("gem--special");
    if (type === "stone") el.classList.add("gem--stone");
    el.setAttribute("aria-label", CONFIG.gem.labels[type]);

    const img = document.createElement("img");
    img.src = GEM_BASE + type + ".png";
    img.alt = "";
    img.draggable = false;
    el.appendChild(img);

    const gem = {
      id: state.nextGemId++,
      type: type,
      el: el,
      remaining: getCurrentLifetime(),
      collected: false,
      x: 0,
      y: 0,
      w: 0,
      h: 0,
    };

    el.addEventListener("click", function () {
      collectGem(gem);
    });

    gameplay.appendChild(el);
    state.gems.push(gem);
    placeGem(gem);
  }

  function cacheArea() {
    const rect = gameplay.getBoundingClientRect();
    const hudRect = hud.getBoundingClientRect();
    state.area.width = rect.width;
    state.area.height = rect.height;
    state.area.topInset = Math.max(CONFIG.spawn.padding.top, hudRect.bottom - rect.top);
  }

  function clampGemsToArea() {
    const pad = CONFIG.spawn.padding;
    const area = state.area;
    state.gems.forEach((gem) => {
      if (gem.collected) return;
      const maxX = Math.max(pad.left, area.width - gem.w - pad.right);
      const maxY = Math.max(area.topInset, area.height - gem.h - pad.bottom);
      gem.x = clamp(gem.x, pad.left, maxX);
      gem.y = clamp(gem.y, area.topInset, maxY);
      gem.el.style.left = gem.x + "px";
      gem.el.style.top = gem.y + "px";
    });
  }

  /* =========================================================
     FEEDBACK (visual, audio, haptic)
     ========================================================= */
  function floatingScore(clientX, clientY, text, modifier) {
    const el = document.createElement("div");
    el.className = "floating-score" + (modifier ? " " + modifier : "");
    el.textContent = text;
    el.style.left = clientX + "px";
    el.style.top = clientY + "px";
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), CONFIG.timing.floatMs);
  }

  function spawnParticles(clientX, clientY, color, count) {
    if (prefersReducedMotion()) return;
    const active = fxLayer.querySelectorAll(".particle").length;
    const allowed = Math.min(count, CONFIG.fx.maxParticles - active);
    for (let i = 0; i < allowed; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      p.style.left = clientX + "px";
      p.style.top = clientY + "px";
      p.style.background = color;
      p.style.boxShadow = "0 0 8px " + color;
      const angle = Math.random() * Math.PI * 2;
      const distance = 28 + Math.random() * 46;
      p.style.setProperty("--dx", Math.cos(angle) * distance + "px");
      p.style.setProperty("--dy", Math.sin(angle) * distance + "px");
      fxLayer.appendChild(p);
      setTimeout(() => p.remove(), CONFIG.timing.particleMs);
    }
  }

  function screenShake() {
    gameplay.classList.remove("shake");
    void gameplay.offsetWidth;
    gameplay.classList.add("shake");
    clearTimeout(state.shakeTimer);
    state.shakeTimer = setTimeout(() => gameplay.classList.remove("shake"), CONFIG.timing.shakeMs);
  }

  function vibrate(ms) {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (err) {
        // Abaikan jika getaran tidak didukung.
      }
    }
  }

  function flashHud() {
    hud.classList.remove("hud--flash");
    void hud.offsetWidth;
    hud.classList.add("hud--flash");
  }

  /* =========================================================
     SCORING & COLLECT
     ========================================================= */
  function collectGem(gem) {
    if (state.phase !== "playing" || gem.collected) return;
    gem.collected = true;

    const rect = gem.el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (gem.type === "stone") {
      state.score = Math.max(CONFIG.scoring.minScore, state.score - CONFIG.scoring.stonePenalty);
      state.combo = 0;
      state.comboRemaining = 0;
      state.stats.stones += 1;
      playStone();
      floatingScore(cx, cy, "-" + CONFIG.scoring.stonePenalty, "floating-score--bad");
      spawnParticles(cx, cy, CONFIG.gem.particles.stone, CONFIG.fx.particlesPerCollect);
      screenShake();
      vibrate(CONFIG.audio.vibrateStone);
    } else {
      const prevMultiplier = getMultiplier(state.combo);
      state.combo += 1;
      state.comboRemaining = CONFIG.combo.window;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      state.stats.collected += 1;

      const multiplier = getMultiplier(state.combo);
      const doubled = multiplier > prevMultiplier;
      const doubleActive = state.doubleRemaining > 0;
      const base = CONFIG.gem.points[gem.type] || 0;
      const gained = base * multiplier * (doubleActive ? 2 : 1);
      state.score += gained;

      if (gem.type === "ruby") {
        vibrate(CONFIG.audio.vibrateRuby);
      } else if (gem.type === "pearl") {
        state.timeLeft = Math.min(CONFIG.special.maxTime, state.timeLeft + CONFIG.special.pearlBonusTime);
      } else if (gem.type === "aquamarine") {
        state.freezeRemaining = Math.min(
          CONFIG.special.maxFreeze,
          state.freezeRemaining + CONFIG.special.aquamarineFreeze
        );
      } else if (gem.type === "tanzanite") {
        state.doubleRemaining = Math.min(
          CONFIG.special.maxDouble,
          state.doubleRemaining + CONFIG.special.tanzaniteDouble
        );
      }

      playCollect(state.combo);
      let text = "+" + gained;
      let modifier = "";
      if (gem.type === "ruby") {
        modifier = "floating-score--gold";
      } else if (gem.type === "pearl") {
        text = "+" + CONFIG.special.pearlBonusTime + " dtk";
        modifier = "floating-score--gold";
      } else if (gem.type === "aquamarine") {
        text = "BEKU";
        modifier = "floating-score--gold";
      } else if (gem.type === "tanzanite") {
        text = "x2";
        modifier = "floating-score--gold";
      } else if (multiplier > 1) {
        modifier = "floating-score--gold";
      }
      floatingScore(cx, cy, text, modifier);
      spawnParticles(cx, cy, CONFIG.gem.particles[gem.type], CONFIG.fx.particlesPerCollect);
      if (doubled) flashHud();
    }

    removeGemFromState(gem);
    gem.el.classList.add("gem--collected");
    gem.el.disabled = true;
    gem.el.setAttribute("aria-hidden", "true");
    setTimeout(() => gem.el.remove(), CONFIG.timing.collectedFadeMs);
    updateHud();
    updateEffectBadges();
  }

  function removeGemFromState(gem) {
    const index = state.gems.indexOf(gem);
    if (index !== -1) state.gems.splice(index, 1);
  }

  function expireGem(gem) {
    removeGemFromState(gem);
    gem.el.classList.add("gem--expiring");
    gem.el.disabled = true;
    setTimeout(() => gem.el.remove(), CONFIG.timing.expiringFadeMs);
  }

  function clearGems() {
    state.gems.forEach((gem) => gem.el.remove());
    state.gems = [];
    gameplay.innerHTML = "";
  }

  function clearFx() {
    fxLayer.innerHTML = "";
  }

  /* =========================================================
     GAME FLOW
     ========================================================= */
  function resetSession() {
    const diff = getDifficultyConfig();
    state.score = 0;
    state.timeLeft = diff.time;
    state.activeTime = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.comboRemaining = 0;
    state.spawnRemaining = diff.spawnInterval;
    state.freezeRemaining = 0;
    state.doubleRemaining = 0;
    state.stats = { collected: 0, stones: 0 };
    state.nextGemId = 1;
    state.lastFrame = 0;
  }

  function startGame(difficulty) {
    if (difficulty) state.difficulty = difficulty;
    clearGems();
    clearFx();
    resetSession();
    pauseOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    recordBadge.hidden = true;
    showScreen("gameplay");
    cacheArea();
    state.phase = "playing";

    const maxGems = getDifficultyConfig().maxGems;
    for (let i = 0; i < maxGems; i++) spawnGem(true);

    startMusic();
    updateHud();
    updateEffectBadges();
    state.lastFrame = performance.now();
    startLoop();
  }

  function pauseGame() {
    if (state.phase !== "playing") return;
    state.phase = "paused";
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    pauseOverlay.hidden = false;
    pauseMusic();
    updateHud();
  }

  function resumeGame() {
    if (state.phase !== "paused") return;
    state.phase = "playing";
    pauseOverlay.hidden = true;
    resumeMusic();
    updateHud();
    startLoop();
  }

  function endGame() {
    if (state.phase !== "playing") return;
    state.phase = "gameover";
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    clearGems();
    pauseMusic();
    playEnd();
    state.freezeRemaining = 0;
    state.doubleRemaining = 0;
    state.combo = 0;
    state.comboRemaining = 0;

    const prevRecord = state.highscores[state.difficulty] || 0;
    const isNewRecord = state.score > prevRecord && state.score > 0;
    if (isNewRecord) {
      state.highscores[state.difficulty] = state.score;
      saveHighscores();
    }

    recordBadge.hidden = !isNewRecord;
    finalScoreEl.textContent = state.score;
    finalRecordEl.textContent = state.highscores[state.difficulty] || 0;
    statCollectedEl.textContent = state.stats.collected;
    statStonesEl.textContent = state.stats.stones;
    statMaxComboEl.textContent = state.maxCombo;
    pauseOverlay.hidden = true;
    gameoverOverlay.hidden = false;
    updateHud();
    updateEffectBadges();
  }

  function exitToScreen(screenName) {
    state.phase = "idle";
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    clearGems();
    clearFx();
    pauseOverlay.hidden = true;
    gameoverOverlay.hidden = true;
    pauseMusic();
    showScreen(screenName);
  }

  /* =========================================================
     GAME LOOP
     ========================================================= */
  function startLoop() {
    if (state.rafId) return;
    state.lastFrame = performance.now();
    state.rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (state.phase !== "playing") {
      state.rafId = 0;
      return;
    }
    state.rafId = requestAnimationFrame(tick);
    const dt = Math.min(CONFIG.timing.maxDelta, Math.max(0, (now - state.lastFrame) / 1000));
    state.lastFrame = now;

    if (state.freezeRemaining > 0) {
      state.freezeRemaining = Math.max(0, state.freezeRemaining - dt);
    } else {
      state.activeTime += dt;
      state.timeLeft -= dt;
    }

    if (state.doubleRemaining > 0) {
      state.doubleRemaining = Math.max(0, state.doubleRemaining - dt);
    }

    if (state.combo > 0) {
      state.comboRemaining -= dt;
      if (state.comboRemaining <= 0) {
        state.combo = 0;
        state.comboRemaining = 0;
      }
    }

    state.spawnRemaining -= dt;
    if (state.spawnRemaining <= 0) {
      spawnGem(false);
      state.spawnRemaining = getCurrentSpawnInterval();
    }

    for (let i = state.gems.length - 1; i >= 0; i--) {
      const gem = state.gems[i];
      gem.remaining -= dt;
      if (gem.remaining <= 0) {
        expireGem(gem);
      }
    }

    updateHud();
    updateEffectBadges();

    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endGame();
    }
  }

  /* =========================================================
     INPUT
     ========================================================= */
  function bindButton(id, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", handler);
  }

  bindButton("startGameBtn", () => {
    playClick();
    showScreen("difficulty");
  });

  bindButton("howToPlayBtn", () => {
    playClick();
    showScreen("howto");
  });

  bindButton("settingsBtn", () => {
    playClick();
    showScreen("settings");
  });

  bindButton("creditsBtn", () => {
    playClick();
    showScreen("credits");
  });

  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playClick();
      showScreen("menu");
    });
  });

  document.querySelectorAll("[data-difficulty]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playSelect();
      startGame(btn.dataset.difficulty);
    });
  });

  bindButton("pauseBtn", () => {
    playClick();
    pauseGame();
  });

  bindButton("resumeBtn", () => {
    playClick();
    resumeGame();
  });

  bindButton("retryPauseBtn", () => {
    playClick();
    startGame(state.difficulty);
  });

  bindButton("menuPauseBtn", () => {
    playClick();
    exitToScreen("menu");
  });

  bindButton("restartBtn", () => {
    playClick();
    startGame(state.difficulty);
  });

  bindButton("changeDifficultyBtn", () => {
    playClick();
    exitToScreen("difficulty");
  });

  bindButton("menuGameoverBtn", () => {
    playClick();
    exitToScreen("menu");
  });

  function toggleSetting(key) {
    state.settings[key] = !state.settings[key];
    saveSettings();
    refreshSettingsUI();
    if (key === "sfx" && state.settings.sfx) {
      playSelect();
    } else if (key === "music") {
      if (state.settings.music && state.phase === "playing") {
        resumeMusic();
      } else if (!state.settings.music) {
        pauseMusic();
      }
      playSelect();
    }
  }

  musicToggle.addEventListener("click", () => toggleSetting("music"));
  sfxToggle.addEventListener("click", () => toggleSetting("sfx"));

  document.addEventListener(
    "pointerdown",
    () => {
      unlockAudio();
    },
    { once: true }
  );

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (state.phase === "playing") pauseGame();
      else if (state.phase === "paused") resumeGame();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.phase === "playing") {
      pauseGame();
    }
  });

  window.addEventListener("resize", () => {
    if (state.screen !== "gameplay") return;
    cacheArea();
    clampGemsToArea();
  });

  /* =========================================================
     INIT
     ========================================================= */
  state.highscores = loadHighscores();
  state.settings = loadSettings();
  refreshSettingsUI();
  showScreen("menu");
  updateHud();
  updateEffectBadges();
});
