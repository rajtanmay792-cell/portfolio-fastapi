/* ==========================================================================
   Tanmay Raj — Cosmic Sound System (v14)
   Uses frontend/audio/space-bg.wav & click-soft.wav with Web Audio fallback.
   Defaults to Sound On and starts on the visitor's first gesture.
   ========================================================================== */

(function initSoundSystem() {
  const CUSTOM_BG_AUDIO = "audio/space-bg.wav";
  const CUSTOM_CLICK_AUDIO = "audio/click-soft.wav";

  const BG_VOLUME = 0.28;     // 0.0 (mute) to 1.0 (max)
  const CLICK_VOLUME = 0.42;  // 0.0 (mute) to 1.0 (max)
  const STORAGE_KEY = "tr_cosmic_sound";

  const btn = document.getElementById("sound-hud");
  const label = document.getElementById("sound-label");

  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch {}

  let enabled = saved !== "off";
  let started = false;
  let audioCtx = null;
  let masterGain = null;
  let filterNode = null;
  let synthStarted = false;
  let bgAudioEl = null;

  const clickTemplate = CUSTOM_CLICK_AUDIO ? new Audio(CUSTOM_CLICK_AUDIO) : null;
  if (clickTemplate) {
    clickTemplate.preload = "auto";
    clickTemplate.volume = CLICK_VOLUME;
  }

  function updateUI() {
    if (!btn) return;
    btn.classList.toggle("on", enabled);
    btn.setAttribute("aria-pressed", String(enabled));
    if (label) label.textContent = enabled ? "Sound On" : "Sound Off";
  }

  function ensureContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function startSynthAmbient() {
    const ctx = ensureContext();
    if (!ctx) return;

    if (!synthStarted) {
      synthStarted = true;
      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      filterNode = ctx.createBiquadFilter();
      filterNode.type = "lowpass";
      filterNode.frequency.setValueAtTime(280, ctx.currentTime);
      filterNode.Q.setValueAtTime(1.2, ctx.currentTime);

      [
        [73.42, "sine", 0.45],
        [73.85, "triangle", 0.16],
        [110.0, "sine", 0.26],
        [146.83, "sine", 0.14],
        [220.4, "sine", 0.06]
      ].forEach(([freq, type, level]) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(level, ctx.currentTime);
        osc.connect(g);
        g.connect(filterNode);
        osc.start();
      });

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      lfoGain.gain.setValueAtTime(75, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filterNode.frequency);
      lfo.start();

      filterNode.connect(masterGain);
      masterGain.connect(ctx.destination);
    }

    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(BG_VOLUME, now, 0.45);
  }

  function stopSynthAmbient() {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.0001, now, 0.22);
  }

  function startBackground() {
    if (CUSTOM_BG_AUDIO) {
      if (!bgAudioEl) {
        bgAudioEl = new Audio(CUSTOM_BG_AUDIO);
        bgAudioEl.loop = true;
        bgAudioEl.volume = BG_VOLUME;
      }
      bgAudioEl.play().then(() => {
        started = true;
      }).catch(() => {
        // Fallback to synth if WAV path fails or browser still blocks
        startSynthAmbient();
        started = true;
      });
    } else {
      startSynthAmbient();
      started = true;
    }
  }

  function stopBackground() {
    if (bgAudioEl) bgAudioEl.pause();
    stopSynthAmbient();
  }

  function playFallbackClick() {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(CLICK_VOLUME * 0.42, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  function playClickSound() {
    if (!enabled) return;
    if (clickTemplate) {
      clickTemplate.currentTime = 0;
      clickTemplate.volume = CLICK_VOLUME;
      clickTemplate.play().catch(playFallbackClick);
      return;
    }
    playFallbackClick();
  }

  function setSound(state) {
    enabled = state;
    try { localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off"); } catch {}
    if (enabled) {
      startBackground();
      playClickSound();
    } else {
      stopBackground();
    }
    updateUI();
  }

  btn?.addEventListener("click", e => {
    e.stopPropagation();
    setSound(!enabled);
  });

  // Use pointerdown so clicks play immediately even on links/buttons that navigate
  document.addEventListener("pointerdown", e => {
    if (!enabled) return;
    if (e.target.closest("#sound-hud")) return;
    if (e.target.closest("button, a, summary, label.addon, select")) {
      playClickSound();
    }
  }, true);

  addEventListener("scroll", () => {
    if (!enabled || !audioCtx || !filterNode) return;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / max));
    filterNode.frequency.setTargetAtTime(240 + p * 360, audioCtx.currentTime, 0.25);
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (!enabled) return;
    if (document.hidden) stopBackground();
    else if (started) startBackground();
  });

  // Auto-start audio on the visitor's first interaction if sound isn't explicitly muted
  if (enabled) {
    const startOnce = e => {
      if (e.target && e.target.closest && e.target.closest("#sound-hud")) return;
      if (enabled && !started) startBackground();
    };
    addEventListener("pointerdown", startOnce, { once: true });
    addEventListener("keydown", startOnce, { once: true });
  }

  updateUI();
})();