var yd = class {
    ctx = null;
    masterGain = null;
    engineOsc = null;
    engineSubOsc = null;
    engineGain = null;
    dreadOsc = null;
    dreadGain = null;
    sirenOscA = null;
    sirenOscB = null;
    sirenGain = null;
    noiseBuffer = null;
    muted = !1;
    engineActive = !1;
    isMuted() {
      return this.muted;
    }
    setMuted(e) {
      ((this.muted = e),
        this.masterGain &&
          this.ctx &&
          this.masterGain.gain.setTargetAtTime(
            e ? 0 : 0.65,
            this.ctx.currentTime,
            0.03,
          ));
    }
    toggleMute() {
      return (this.setMuted(!this.muted), this.muted);
    }
    ensureContext() {
      if (typeof window > `u`) return null;
      if (!this.ctx) {
        let e = window.AudioContext || window.webkitAudioContext;
        if (!e) return null;
        ((this.ctx = new e()),
          (this.masterGain = this.ctx.createGain()),
          (this.masterGain.gain.value = this.muted ? 0 : 0.65),
          this.masterGain.connect(this.ctx.destination),
          (this.noiseBuffer = this.createNoiseBuffer(this.ctx)));
      }
      return (this.ctx.state === `suspended` && this.ctx.resume(), this.ctx);
    }
    createNoiseBuffer(e) {
      let t = e.sampleRate * 2,
        n = e.createBuffer(1, t, e.sampleRate),
        r = n.getChannelData(0);
      for (let e = 0; e < t; e++) r[e] = Math.random() * 2 - 1;
      return n;
    }
    unlock() {
      this.ensureContext();
    }
    setEngineRunning(e, t = 0.4, n = !1, r = 0, i = 0, a = 0) {
      let o = this.ensureContext();
      if (o && this.masterGain) {
        if (e && !this.engineActive) {
          ((this.engineGain = o.createGain()),
            (this.engineGain.gain.value = 0.04));
          let e = o.createBiquadFilter();
          ((e.type = `lowpass`),
            (e.frequency.value = 280),
            (this.engineOsc = o.createOscillator()),
            (this.engineOsc.type = `sawtooth`),
            (this.engineOsc.frequency.value = 55),
            (this.engineSubOsc = o.createOscillator()),
            (this.engineSubOsc.type = `triangle`),
            (this.engineSubOsc.frequency.value = 28),
            this.engineOsc.connect(e),
            this.engineSubOsc.connect(e),
            e.connect(this.engineGain),
            this.engineGain.connect(this.masterGain),
            (this.dreadGain = o.createGain()),
            (this.dreadGain.gain.value = 0));
          let t = o.createBiquadFilter();
          ((t.type = `lowpass`),
            (t.frequency.value = 145),
            (this.dreadOsc = o.createOscillator()),
            (this.dreadOsc.type = `sawtooth`),
            (this.dreadOsc.frequency.value = 36.7),
            this.dreadOsc.connect(t),
            t.connect(this.dreadGain),
            this.dreadGain.connect(this.masterGain),
            (this.sirenGain = o.createGain()),
            (this.sirenGain.gain.value = 0));
          let n = o.createBiquadFilter();
          ((n.type = `bandpass`),
            (n.frequency.value = 620),
            (n.Q.value = 1.6),
            (this.sirenOscA = o.createOscillator()),
            (this.sirenOscA.type = `sawtooth`),
            (this.sirenOscA.frequency.value = 440),
            (this.sirenOscB = o.createOscillator()),
            (this.sirenOscB.type = `triangle`),
            (this.sirenOscB.frequency.value = 446),
            this.sirenOscA.connect(n),
            this.sirenOscB.connect(n),
            n.connect(this.sirenGain),
            this.sirenGain.connect(this.masterGain),
            this.engineOsc.start(),
            this.engineSubOsc.start(),
            this.dreadOsc.start(),
            this.sirenOscA.start(),
            this.sirenOscB.start(),
            (this.engineActive = !0));
        }
        if (
          this.engineActive &&
          this.engineGain &&
          this.engineOsc &&
          this.engineSubOsc &&
          this.dreadGain &&
          this.sirenGain &&
          this.sirenOscA &&
          this.sirenOscB
        ) {
          let s = e ? (n ? 0.095 : 0.052) : 0,
            c = 46 + t * 58 + (n ? 26 : 0);
          (this.engineGain.gain.setTargetAtTime(s, o.currentTime, 0.08),
            this.engineOsc.frequency.setTargetAtTime(c, o.currentTime, 0.06),
            this.engineSubOsc.frequency.setTargetAtTime(
              c * 0.5,
              o.currentTime,
              0.06,
            ),
            this.dreadGain.gain.setTargetAtTime(
              e ? r * 0.09 : 0,
              o.currentTime,
              0.25,
            ));
          let l = 340 + (0.5 + 0.5 * Math.sin(a * 2.1)) * 330;
          (this.sirenOscA.frequency.setTargetAtTime(l, o.currentTime, 0.08),
            this.sirenOscB.frequency.setTargetAtTime(
              l * 1.014,
              o.currentTime,
              0.08,
            ),
            this.sirenGain.gain.setTargetAtTime(
              e ? i * 0.085 : 0,
              o.currentTime,
              0.14,
            ));
        }
      }
    }
    playGunshot(e = !1) {
      let t = this.ensureContext();
      if (!t || !this.masterGain || !this.noiseBuffer || this.muted) return;
      let n = t.currentTime,
        r = t.createBufferSource();
      r.buffer = this.noiseBuffer;
      let i = t.createBiquadFilter();
      ((i.type = `bandpass`),
        i.frequency.setValueAtTime(e ? 1900 : 1400, n),
        i.frequency.exponentialRampToValueAtTime(280, n + 0.08),
        (i.Q.value = e ? 1.8 : 1.4));
      let a = t.createGain();
      (a.gain.setValueAtTime(e ? 0.18 : 0.22, n),
        a.gain.exponentialRampToValueAtTime(0.001, n + 0.09),
        r.connect(i),
        i.connect(a),
        a.connect(this.masterGain),
        r.start(n),
        r.stop(n + 0.095));
      let o = t.createOscillator();
      ((o.type = e ? `sawtooth` : `triangle`),
        o.frequency.setValueAtTime(e ? 210 : 175, n),
        o.frequency.exponentialRampToValueAtTime(52, n + 0.065));
      let s = t.createGain();
      (s.gain.setValueAtTime(e ? 0.14 : 0.19, n),
        s.gain.exponentialRampToValueAtTime(0.001, n + 0.07),
        o.connect(s),
        s.connect(this.masterGain),
        o.start(n),
        o.stop(n + 0.075));
    }
    playZombieHit(e) {
      let t = this.ensureContext();
      if (!t || !this.masterGain || this.muted) return;
      let n = t.currentTime,
        r = t.createOscillator();
      ((r.type = e ? `sawtooth` : `square`),
        r.frequency.setValueAtTime(e ? 260 : 190, n),
        r.frequency.exponentialRampToValueAtTime(
          e ? 62 : 105,
          n + (e ? 0.17 : 0.06),
        ));
      let i = t.createGain();
      (i.gain.setValueAtTime(e ? 0.18 : 0.09, n),
        i.gain.exponentialRampToValueAtTime(0.001, n + (e ? 0.18 : 0.07)),
        r.connect(i),
        i.connect(this.masterGain),
        r.start(n),
        r.stop(n + (e ? 0.19 : 0.08)));
    }
    playLungerScreech() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || !this.noiseBuffer || this.muted) return;
      let t = e.currentTime,
        n = e.createOscillator();
      ((n.type = `sawtooth`),
        n.frequency.setValueAtTime(680, t),
        n.frequency.exponentialRampToValueAtTime(1120, t + 0.08),
        n.frequency.exponentialRampToValueAtTime(340, t + 0.38));
      let r = e.createBiquadFilter();
      ((r.type = `bandpass`),
        r.frequency.setValueAtTime(1250, t),
        (r.Q.value = 3.2));
      let i = e.createGain();
      (i.gain.setValueAtTime(0.01, t),
        i.gain.linearRampToValueAtTime(0.24, t + 0.03),
        i.gain.exponentialRampToValueAtTime(0.001, t + 0.4),
        n.connect(r),
        r.connect(i),
        i.connect(this.masterGain),
        n.start(t),
        n.stop(t + 0.42));
    }
    playElectricalBuzz() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || !this.noiseBuffer || this.muted) return;
      let t = e.currentTime,
        n = e.createBufferSource();
      n.buffer = this.noiseBuffer;
      let r = e.createBiquadFilter();
      ((r.type = `bandpass`),
        r.frequency.setValueAtTime(2400, t),
        (r.Q.value = 4.5));
      let i = e.createGain();
      (i.gain.setValueAtTime(0.11, t),
        i.gain.exponentialRampToValueAtTime(0.001, t + 0.12),
        n.connect(r),
        r.connect(i),
        i.connect(this.masterGain),
        n.start(t),
        n.stop(t + 0.13));
    }
    playRamSmash() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || !this.noiseBuffer || this.muted) return;
      let t = e.currentTime,
        n = e.createBufferSource();
      n.buffer = this.noiseBuffer;
      let r = e.createBiquadFilter();
      ((r.type = `bandpass`),
        r.frequency.setValueAtTime(480, t),
        r.frequency.exponentialRampToValueAtTime(110, t + 0.18));
      let i = e.createGain();
      (i.gain.setValueAtTime(0.28, t),
        i.gain.exponentialRampToValueAtTime(0.001, t + 0.19),
        n.connect(r),
        r.connect(i),
        i.connect(this.masterGain),
        n.start(t),
        n.stop(t + 0.2));
    }
    playPowerupUnlock() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || this.muted) return;
      let t = e.currentTime;
      [329.63, 440, 554.37, 659.25, 880].forEach((n, r) => {
        let i = e.createOscillator();
        i.type = `sawtooth`;
        let a = t + r * 0.06;
        i.frequency.setValueAtTime(n, a);
        let o = e.createBiquadFilter();
        ((o.type = `lowpass`), o.frequency.setValueAtTime(2200, a));
        let s = e.createGain();
        (s.gain.setValueAtTime(0.001, a),
          s.gain.linearRampToValueAtTime(0.14, a + 0.02),
          s.gain.exponentialRampToValueAtTime(0.001, a + 0.34),
          i.connect(o),
          o.connect(s),
          s.connect(this.masterGain),
          i.start(a),
          i.stop(a + 0.36));
      });
    }
    playLightningThunder() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || !this.noiseBuffer || this.muted) return;
      let t = e.currentTime,
        n = e.createBufferSource();
      n.buffer = this.noiseBuffer;
      let r = e.createBiquadFilter();
      ((r.type = `highpass`), r.frequency.setValueAtTime(1750, t));
      let i = e.createGain();
      (i.gain.setValueAtTime(0.45, t),
        i.gain.exponentialRampToValueAtTime(0.03, t + 0.15),
        i.gain.setValueAtTime(0.32, t + 0.18),
        i.gain.exponentialRampToValueAtTime(0.001, t + 0.45),
        n.connect(r),
        r.connect(i),
        i.connect(this.masterGain),
        n.start(t),
        n.stop(t + 0.48));
      let a = e.createBufferSource();
      a.buffer = this.noiseBuffer;
      let o = e.createBiquadFilter();
      ((o.type = `lowpass`),
        o.frequency.setValueAtTime(310, t + 0.04),
        o.frequency.exponentialRampToValueAtTime(65, t + 2.2));
      let s = e.createGain();
      (s.gain.setValueAtTime(0.01, t),
        s.gain.linearRampToValueAtTime(0.62, t + 0.14),
        s.gain.exponentialRampToValueAtTime(0.001, t + 2.3),
        a.connect(o),
        o.connect(s),
        s.connect(this.masterGain),
        a.start(t),
        a.stop(t + 2.35));
      let c = e.createOscillator();
      ((c.type = `sine`),
        c.frequency.setValueAtTime(116.5, t + 0.08),
        c.frequency.linearRampToValueAtTime(110, t + 1.1));
      let l = e.createGain();
      (l.gain.setValueAtTime(0.14, t + 0.08),
        l.gain.exponentialRampToValueAtTime(0.001, t + 1.2),
        c.connect(l),
        l.connect(this.masterGain),
        c.start(t + 0.08),
        c.stop(t + 1.25));
    }
    playDawnClear() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || this.muted) return;
      let t = e.currentTime;
      [392, 493.88, 587.33, 783.99].forEach((n, r) => {
        let i = e.createOscillator();
        i.type = `triangle`;
        let a = t + r * 0.08;
        i.frequency.setValueAtTime(n, a);
        let o = e.createGain();
        (o.gain.setValueAtTime(0.001, a),
          o.gain.linearRampToValueAtTime(0.14, a + 0.03),
          o.gain.exponentialRampToValueAtTime(0.001, a + 0.45),
          i.connect(o),
          o.connect(this.masterGain),
          i.start(a),
          i.stop(a + 0.46));
      });
    }
    playPickup(e) {
      let t = this.ensureContext();
      if (!t || !this.masterGain || this.muted) return;
      let n = t.currentTime;
      (e === `repair` ? [523.25, 659.25, 783.99] : [440, 587.33]).forEach(
        (e, r) => {
          let i = t.createOscillator();
          i.type = `sine`;
          let a = n + r * 0.055;
          i.frequency.setValueAtTime(e, a);
          let o = t.createGain();
          (o.gain.setValueAtTime(0.15, a),
            o.gain.exponentialRampToValueAtTime(0.001, a + 0.16),
            i.connect(o),
            o.connect(this.masterGain),
            i.start(a),
            i.stop(a + 0.18));
        },
      );
    }
    playCrash() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || !this.noiseBuffer || this.muted) return;
      let t = e.currentTime,
        n = e.createBufferSource();
      n.buffer = this.noiseBuffer;
      let r = e.createBiquadFilter();
      ((r.type = `lowpass`),
        r.frequency.setValueAtTime(520, t),
        r.frequency.exponentialRampToValueAtTime(90, t + 0.3));
      let i = e.createGain();
      (i.gain.setValueAtTime(0.38, t),
        i.gain.exponentialRampToValueAtTime(0.001, t + 0.32),
        n.connect(r),
        r.connect(i),
        i.connect(this.masterGain),
        n.start(t),
        n.stop(t + 0.34));
    }
    _noiseHit(type, f0, f1, dur, vol, q = 1, delay = 0) {
      let e = this.ensureContext();
      if (!e || !this.masterGain || !this.noiseBuffer || this.muted) return;
      let t = e.currentTime + delay,
        n = e.createBufferSource();
      n.buffer = this.noiseBuffer;
      let r = e.createBiquadFilter();
      ((r.type = type),
        r.frequency.setValueAtTime(f0, t),
        r.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur),
        (r.Q.value = q));
      let i = e.createGain();
      (i.gain.setValueAtTime(vol, t),
        i.gain.exponentialRampToValueAtTime(0.001, t + dur),
        n.connect(r),
        r.connect(i),
        i.connect(this.masterGain),
        n.start(t, Math.random() * 1.2),
        n.stop(t + dur + 0.02));
    }
    _tone(type, f0, f1, dur, vol, delay = 0) {
      let e = this.ensureContext();
      if (!e || !this.masterGain || this.muted) return;
      let t = e.currentTime + delay,
        n = e.createOscillator();
      ((n.type = type),
        n.frequency.setValueAtTime(f0, t),
        n.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur));
      let i = e.createGain();
      (i.gain.setValueAtTime(vol, t),
        i.gain.exponentialRampToValueAtTime(0.001, t + dur),
        n.connect(i),
        i.connect(this.masterGain),
        n.start(t),
        n.stop(t + dur + 0.02));
    }
    playExplosion(big = !1) {
      (this._noiseHit(`lowpass`, big ? 900 : 1400, 50, big ? 1.6 : 0.9, big ? 0.7 : 0.5, 0.8),
        this._tone(`sine`, big ? 90 : 120, 28, big ? 1.2 : 0.6, big ? 0.45 : 0.3),
        this._noiseHit(`highpass`, 2600, 900, 0.12, 0.18));
    }
    playShotgun() {
      (this._noiseHit(`bandpass`, 1100, 160, 0.22, 0.42, 0.9),
        this._tone(`triangle`, 140, 40, 0.16, 0.28),
        this._noiseHit(`highpass`, 3200, 1800, 0.05, 0.12, 1, 0.28));
    }
    playRocketLaunch() {
      (this._noiseHit(`bandpass`, 600, 2400, 0.45, 0.28, 0.7),
        this._tone(`sawtooth`, 180, 420, 0.3, 0.06));
    }
    playFlame() {
      this._noiseHit(`bandpass`, 520 + Math.random() * 200, 300, 0.16, 0.1, 0.6);
    }
    playEmp() {
      (this._tone(`sawtooth`, 1800, 60, 0.9, 0.16),
        this._tone(`sine`, 70, 900, 0.5, 0.18),
        this._noiseHit(`bandpass`, 3000, 400, 0.6, 0.18, 3));
    }
    playMineDrop() {
      (this._tone(`square`, 880, 880, 0.06, 0.06),
        this._tone(`square`, 1320, 1320, 0.06, 0.05, 0.08));
    }
    playSpit() {
      (this._noiseHit(`bandpass`, 400, 1400, 0.25, 0.18, 2),
        this._tone(`sawtooth`, 300, 120, 0.2, 0.05));
    }
    playSplash() {
      this._noiseHit(`lowpass`, 1800, 200, 0.3, 0.25, 0.8);
    }
    playBossRoar() {
      let e = this.ensureContext();
      if (!e || !this.masterGain || this.muted) return;
      (this._tone(`sawtooth`, 110, 48, 1.6, 0.22),
        this._tone(`square`, 82, 40, 1.4, 0.12, 0.05),
        this._noiseHit(`bandpass`, 500, 160, 1.4, 0.3, 1.5));
    }
    playRumble() {
      (this._noiseHit(`lowpass`, 300, 40, 2.2, 0.55, 0.6),
        this._tone(`sine`, 60, 30, 1.8, 0.3));
    }
    playBuy() {
      [523.25, 783.99, 1046.5].forEach((e, t) =>
        this._tone(`triangle`, e, e, 0.14, 0.12, t * 0.05),
      );
    }
    playDeny() {
      this._tone(`square`, 180, 120, 0.18, 0.08);
    }
    playWeaponSwitch() {
      (this._noiseHit(`highpass`, 4000, 2000, 0.04, 0.12),
        this._tone(`square`, 600, 900, 0.05, 0.04, 0.04));
    }
    playSizzle() {
      this._noiseHit(`highpass`, 5000, 2500, 0.25, 0.06, 0.5);
    }
    dispose() {
      try {
        (this.engineOsc?.stop(),
          this.engineSubOsc?.stop(),
          this.dreadOsc?.stop(),
          this.sirenOscA?.stop(),
          this.sirenOscB?.stop(),
          this.ctx?.close());
      } catch {}
      ((this.ctx = null), (this.engineActive = !1));
    }
  },
  bd = `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_Position.z = gl_Position.w; // always at the far plane
  }
`,
  xd = `
  varying vec3 vDir;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uMoonDir;
  uniform vec3 uCloudColor;
  uniform float uSun;      // 0..1 daylight sun strength
  uniform float uMoon;     // 0..1 blood moon strength
  uniform float uCloud;    // 0..1 cloud cover
  uniform float uFlash;    // lightning flash
  uniform float uTime;
  uniform float uNight;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 d = normalize(vDir);
    float h = clamp(d.y, 0.0, 1.0);

    // Base vertical gradient
    vec3 col = mix(uHorizon, uZenith, pow(h, 0.32));

    // Sun: soft glow plus a hot core
    float sd = max(dot(d, uSunDir), 0.0);
    col += uSunColor * (pow(sd, 900.0) * 3.0 + pow(sd, 40.0) * 0.45 + pow(sd, 6.0) * 0.16) * uSun;

    // Blood moon: disc, mottled surface and a crimson halo
    float md = dot(d, uMoonDir);
    float disc = smoothstep(0.9968, 0.9971, md);
    float mottle = 0.4 + 0.6 * fbm(d.xy * 90.0);
    float limb = smoothstep(0.9968, 0.9990, md); // brighter toward the centre
    vec3 moonCol = vec3(0.62, 0.035, 0.025) * mottle * (0.6 + 0.6 * limb);
    col = mix(col, moonCol, disc * uMoon);
    col += vec3(0.5, 0.03, 0.02) * (pow(max(md, 0.0), 220.0) * 0.5 + pow(max(md, 0.0), 12.0) * 0.1) * uMoon;

    // Drifting clouds projected on a plane above the camera
    if (d.y > 0.02) {
      vec2 uv = d.xz / (d.y + 0.25) * 1.6 + vec2(uTime * 0.012, uTime * 0.004);
      float c = smoothstep(0.42 - uCloud * 0.18, 0.85, fbm(uv));
      c *= smoothstep(0.02, 0.22, d.y);
      col = mix(col, uCloudColor, c * (0.35 + uCloud * 0.55));
    }

    // Stars at night
    if (d.y > 0.0 && uNight > 0.01) {
      vec2 sp = d.xz / (d.y + 0.35) * 70.0;
      vec2 cell = floor(sp);
      float hs = hash(cell);
      vec2 fp = fract(sp) - 0.5 - (vec2(hash(cell + 3.1), hash(cell + 7.7)) - 0.5) * 0.6;
      float star = step(0.93, hs) * smoothstep(0.09, 0.0, length(fp));
      float tw = 0.6 + 0.4 * sin(uTime * (2.0 + hs * 5.0) + hs * 40.0);
      col += vec3(0.85, 0.9, 1.0) * star * tw * uNight * (1.0 - uCloud * 0.85) * smoothstep(0.02, 0.25, d.y) * 1.6;
    }

    // Lightning lights the whole dome
    col += vec3(0.62, 0.68, 1.0) * uFlash * (0.35 + 0.65 * h);

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,
  Sd = class {
    mesh;
    u = {
      uZenith: { value: new Y() },
      uHorizon: { value: new Y() },
      uSunDir: { value: new q(0.28, 0.24, -1).normalize() },
      uSunColor: { value: new Y(1, 0.82, 0.55) },
      uMoonDir: { value: new q(-0.3, 0.3, -1).normalize() },
      uCloudColor: { value: new Y() },
      uSun: { value: 1 },
      uMoon: { value: 0 },
      uCloud: { value: 0.3 },
      uFlash: { value: 0 },
      uTime: { value: 0 },
      uNight: { value: 0 },
    };
    constructor() {
      let e = new Wo({
        uniforms: this.u,
        vertexShader: bd,
        fragmentShader: xd,
        side: 1,
        depthWrite: !1,
        fog: !1,
      });
      ((this.mesh = new X(new Po(200, 32, 16), e)),
        (this.mesh.frustumCulled = !1),
        (this.mesh.renderOrder = -1));
    }
    update(e) {
      (this.u.uZenith.value.copy(e.zenith),
        this.u.uHorizon.value.copy(e.horizon),
        this.u.uCloudColor.value.copy(e.cloudColor),
        (this.u.uSun.value =
          (1 - G.smoothstep(e.storm, 0.15, 0.7)) * (1 - (e.night ?? 0))),
        (this.u.uMoon.value = Math.max(
          G.smoothstep(e.storm, 0.45, 0.95),
          (e.night ?? 0) * 0.55,
        )),
        (this.u.uNight.value = e.night ?? 0),
        e.sunDir && this.u.uSunDir.value.copy(e.sunDir),
        e.sunColor && this.u.uSunColor.value.copy(e.sunColor),
        (this.u.uCloud.value = 0.25 + e.storm * 0.75),
        (this.u.uFlash.value = e.flash),
        (this.u.uTime.value = e.time),
        this.mesh.position.copy(e.cameraPos));
    }
    dispose() {
      (this.mesh.geometry.dispose(), this.mesh.material.dispose());
    }
  },
  Cd = new Y(3112912),
  wd = new Y(0xb4d9ee),
  Td = new Y(0xffffff),
  Ed = new Y(2826035),
  Dd = new Y(329486),
  Od = new Y(1379610),
  kd = new Y(1120038),
  Ad = new Y(1449779),
  jd = new Y(0xe0e7ff),
  Md = new Y(0xfff1cf),
  Nd = new Y(4148851),
  Pd = new Y(9688565),
  Fd = new Y(1778490),
  Id = new Y(4349746),
  Ld = new Y(724500),
  Rd = 6.8;
function zd(e, t) {
  let n = new ir(),
    r = new X(
      new Mo(3.6, 6.2),
      new yi({ map: e, transparent: !0, depthWrite: !1, opacity: 0.66 }),
    );
  ((r.rotation.x = -Math.PI / 2), (r.position.y = 0.02), n.add(r));
  let i = new ir();
  n.add(i);
  let a = new qo({
      color: 0xc2381c,
      metalness: 0.62,
      roughness: 0.24,
      clearcoat: 0.92,
      clearcoatRoughness: 0.12,
    }),
    o = new Ko({ color: 1712169, metalness: 0.42, roughness: 0.76 }),
    s = new Ko({ color: 3357770, metalness: 0.78, roughness: 0.34 }),
    c = new Ko({ color: 0xdbe3ee, metalness: 0.94, roughness: 0.15 }),
    l = new qo({
      color: 923170,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1,
    }),
    u = new Ga();
  (u.moveTo(-2.28, 0.26),
    u.lineTo(2.28, 0.26),
    u.lineTo(2.38, 0.54),
    u.lineTo(2.1, 0.8),
    u.lineTo(0.85, 0.88),
    u.lineTo(0.32, 1.32),
    u.lineTo(-1.2, 1.32),
    u.lineTo(-1.84, 0.94),
    u.lineTo(-2.34, 0.88),
    u.lineTo(-2.4, 0.44),
    u.closePath());
  let d = new Ao(u, {
    depth: 1.9,
    bevelEnabled: !0,
    bevelThickness: 0.11,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  (d.center(), d.rotateY(Math.PI / 2));
  let f = new X(d, a);
  ((f.position.y = 0.85),
    (f.castShadow = !0),
    (f.receiveShadow = !0),
    i.add(f),
    [-1.02, 1.02].forEach((e) => {
      let t = new X(new Z(0.14, 0.22, 2.3), o);
      (t.position.set(e, 0.44, 0), i.add(t));
    }));
  let p = new X(new Z(0.72, 0.05, 1.6), o);
  (p.position.set(0, 1.03, -1.25), i.add(p));
  let m = new X(new Z(0.56, 0.24, 0.58), c);
  (m.position.set(0, 1.12, -1.16), (m.castShadow = !0), i.add(m));
  let h = new X(new Z(0.46, 0.12, 0.14), o);
  (h.position.set(0, 1.18, -1.46), i.add(h));
  let g = new X(new Z(1.56, 0.44, 0.72), l);
  (g.position.set(0, 1.25, -0.35),
    (g.rotation.x = 0.62),
    i.add(g),
    [-0.5, 0, 0.5].forEach((e) => {
      let t = new X(new Z(0.045, 0.46, 0.05), s);
      (t.position.set(e, 1.27, -0.37), (t.rotation.x = 0.62), i.add(t));
    }));
  for (let e = 0; e < 4; e++) {
    let t = new X(new Z(1.48, 0.05, 0.16), o);
    (t.position.set(0, 1.36 - e * 0.08, 0.56 + e * 0.22),
      (t.rotation.x = -0.32),
      i.add(t));
  }
  let _ = new X(new Z(2.18, 0.34, 0.34), o);
  (_.position.set(0, 0.5, -2.4), (_.castShadow = !0), i.add(_));
  let v = new X(new pa(0.06, 0.06, 1.94, 10), c);
  ((v.rotation.z = Math.PI / 2), v.position.set(0, 0.74, -2.48), i.add(v));
  let y = new ir();
  (y.position.set(0, 0.52, -2.75), (y.visible = !1), i.add(y));
  let b = new Ko({ map: t, roughness: 0.42, metalness: 0.65 }),
    x = new X(new Z(1.78, 0.76, 0.24), b);
  (x.position.set(-0.78, 0.06, 0.18),
    (x.rotation.y = 0.34),
    (x.castShadow = !0),
    y.add(x));
  let S = new X(new Z(1.78, 0.76, 0.24), b);
  (S.position.set(0.78, 0.06, 0.18),
    (S.rotation.y = -0.34),
    (S.castShadow = !0),
    y.add(S));
  let C = new X(new Z(3.2, 0.1, 0.28), new yi({ color: 3718648 }));
  (C.position.set(0, 0.48, 0.04), y.add(C));
  for (let e = -2; e <= 2; e++) {
    let t = new X(new ma(0.11, 0.55, 6), c);
    ((t.rotation.x = -Math.PI / 2),
      t.position.set(e * 0.62, -0.05, -0.18 + Math.abs(e) * 0.12),
      y.add(t));
  }
  let w = new X(new Z(2.12, 0.09, 0.38), o);
  (w.position.set(0, 1.3, 2.1),
    (w.castShadow = !0),
    i.add(w),
    [-0.74, 0.74].forEach((e) => {
      let t = new X(new Z(0.08, 0.28, 0.18), o);
      (t.position.set(e, 1.15, 2.06), i.add(t));
    }));
  let T = new Ko({
      color: 0xffffff,
      emissive: 0xfff3c4,
      emissiveIntensity: 0.45,
      roughness: 0.15,
    }),
    E = document.createElement(`canvas`);
  ((E.width = 4), (E.height = 64));
  let D = E.getContext(`2d`),
    O = D.createLinearGradient(0, 0, 0, 64);
  (O.addColorStop(0, `#ffffff`),
    O.addColorStop(0.35, `#8c8c8c`),
    O.addColorStop(1, `#000000`),
    (D.fillStyle = O),
    D.fillRect(0, 0, 4, 64));
  let k = new yi({
      color: 0xfff5d6,
      alphaMap: new la(E),
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      blending: 2,
      side: 2,
    }),
    A = [];
  [-0.72, 0.72].forEach((e) => {
    let t = new X(new Z(0.38, 0.15, 0.1), T);
    (t.position.set(e, 0.74, -2.38), i.add(t));
    let n = new X(new ma(2.7, 22, 20, 1, !0), k);
    ((n.rotation.x = Math.PI / 2),
      n.position.set(e, 0.65, -12.4),
      i.add(n),
      A.push(n));
  });
  let j = new Ko({
    color: 0x991b1b,
    emissive: 0xef4444,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  [-0.72, 0.72].forEach((e) => {
    let t = new X(new Z(0.48, 0.14, 0.08), j);
    (t.position.set(e, 0.76, 2.36), i.add(t));
  });
  let M = new yi({ color: 3718648, transparent: !0, opacity: 0.88 });
  M.color.multiplyScalar(4);
  let N = [];
  [-0.58, 0.58].forEach((e) => {
    let t = new X(new pa(0.085, 0.095, 0.36, 10), c);
    ((t.rotation.x = Math.PI / 2), t.position.set(e, 0.36, 2.38), i.add(t));
    let n = new X(new ma(0.12, 0.82, 10), M);
    ((n.rotation.x = Math.PI / 2),
      n.position.set(e, 0.36, 2.86),
      (n.visible = !1),
      i.add(n),
      N.push(n));
  });
  let P = new X(new pa(0.44, 0.52, 0.14, 16), o);
  (P.position.set(0, 1.48, 0.16), i.add(P));
  let F = new ir();
  (F.position.set(0, 1.56, 0.16), i.add(F));
  let I = new X(new Z(0.6, 0.28, 0.62), s);
  ((I.castShadow = !0), F.add(I));
  let ee = new yi({
      color: 0xef4444,
      transparent: !0,
      opacity: 0.48,
      depthWrite: !1,
    }),
    te = new X(new Z(0.028, 0.028, 34), ee);
  (te.position.set(0, 0.06, -17.5), (te.visible = !1), F.add(te));
  let ne = new ir();
  (ne.position.set(0, 0.04, -0.15), F.add(ne));
  let re = new yi({ color: 0xfde047 });
  re.color.multiplyScalar(5);
  let ie0 = 0,
    ie = [];
  [-0.18, 0.18].forEach((e) => {
    let t = new X(new pa(0.048, 0.058, 1.12, 10), c);
    ((t.rotation.x = Math.PI / 2),
      t.position.set(e, 0, -0.56),
      (t.castShadow = !0),
      ne.add(t));
    let n = new X(new ma(0.14, 0.4, 8), re);
    ((n.rotation.x = -Math.PI / 2),
      n.position.set(e, 0, -1.18),
      (n.visible = !1),
      ne.add(n),
      ie.push(n));
  });
  let ae = new ir();
  ((ae.visible = !1), ne.add(ae));
  let oe = new yi({ color: 0xf59e0b }),
    se = new X(new Z(0.92, 0.34, 0.56), o);
  (se.position.set(0, 0.08, -0.12), ae.add(se));
  let ce = new ir();
  (ce.position.set(0, 0.08, -0.68),
    ae.add(ce),
    [-0.36, 0.36].forEach((e) => {
      for (let t = 0; t < 3; t++) {
        let n = (t / 3) * Math.PI * 2,
          r = new X(new pa(0.036, 0.036, 1.24, 8), c);
        ((r.rotation.x = Math.PI / 2),
          r.position.set(e + Math.cos(n) * 0.09, Math.sin(n) * 0.09, 0),
          ce.add(r));
      }
      let t = new X(new Fo(0.13, 0.025, 8, 16), oe);
      (t.position.set(e, 0, -0.58), ce.add(t));
    }));
  let le = new Ko({ color: 1382172, roughness: 0.88, metalness: 0.05 }),
    ue = new Ko({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.88 }),
    de = [];
  [
    [-1.06, -1.46],
    [1.06, -1.46],
    [-1.08, 1.46],
    [1.08, 1.46],
  ].forEach(([e, t]) => {
    let r = new ir();
    r.position.set(e, 0.42, t);
    let i = new X(new pa(0.42, 0.42, 0.34, 18), le);
    ((i.rotation.z = Math.PI / 2), (i.castShadow = !0), r.add(i));
    let a = new X(new pa(0.26, 0.26, 0.36, 10), ue);
    ((a.rotation.z = Math.PI / 2), r.add(a));
    let s = new X(new Z(0.38, 0.08, 0.44), o);
    (r.add(s), n.add(r), de.push(r));
  });
  let fe = new Ms(0xfff6d6, 0, 74, Math.PI / 5, 0.55, 1.05);
  (fe.position.set(-0.72, 0.8, -2.35),
    fe.target.position.set(-1.1, 0, -34),
    i.add(fe),
    i.add(fe.target));
  let pe = new Ms(0xfff6d6, 0, 74, Math.PI / 5, 0.55, 1.05);
  return (
    pe.position.set(0.72, 0.8, -2.35),
    pe.target.position.set(1.1, 0, -34),
    i.add(pe),
    i.add(pe.target),
    {
      root: n,
      bodyGroup: i,
      turretPivot: F,
      gunElevation: ne,
      muzzleLeft: ie[0],
      muzzleRight: ie[1],
      gatlingPod: ae,
      gatlingBarrels: ce,
      ramBlockade: y,
      laserSight: te,
      wheels: de,
      headlightLeft: fe,
      headlightRight: pe,
      headlightBeamLeft: A[0],
      headlightBeamRight: A[1],
      headlightLensMat: T,
      taillightMat: j,
      boostFlameLeft: N[0],
      boostFlameRight: N[1],
    }
  );
}
var Bd = new Z(0.68, 0.84, 0.4),
  Vd = new Z(0.46, 0.08, 0.44),
  Hd = new Z(0.44, 0.44, 0.44),
  Ud = new Z(0.32, 0.14, 0.34),
  Wd = new Z(0.11, 0.09, 0.08),
  Gd = new Z(0.19, 0.82, 0.2),
  Kd = new Z(0.24, 0.76, 0.26),
  qd = new Mo(1.55, 1.55),
  Jd = new No(0.85, 1.05, 20);
var DL_SHIRTS = [0x5b6b7a, 0x7a3b3b, 0x3b5a7a, 0x6b5b3b, 0x2f4f3f, 0x8a7a5a, 0x4a4a5a, 0x7a6a8a, 0x9a8f7a, 0x2d3b55, 0x6e2f45, 0xb0a890],
  DL_PANTS = [0x2b3340, 0x3a2f25, 0x1f2a3a, 0x40403a, 0x2a2a2a, 0x4a3b2b, 0x23303a],
  DL_GEO = {
    sphere: new Po(0.5, 12, 10),
    stain: new Z(0.3, 0.26, 0.02),
    spike: new ma(0.12, 0.55, 6),
    hair: new Z(0.46, 0.12, 0.46),
    cap: new pa(0.27, 0.27, 0.14, 10),
    brim: new Z(0.42, 0.04, 0.26),
    stump: new pa(0.07, 0.05, 0.18, 6),
  };
function DL_pick(e) {
  return e[Math.floor(Math.random() * e.length)];
}
function Yd(e, t, bv) {
  let n = new ir(),
    r =
      e === `boss`
        ? (bv?.scale ?? 3.1)
        : e === `brute`
          ? 1.56
          : e === `bloater`
            ? 1.3
            : e === `lunger`
              ? 1.04
              : e === `sprinter`
                ? 0.94
                : e === `climber`
                  ? 0.98
                  : e === `spitter`
                    ? 1.02
                    : 1.08,
    skinBase =
      e === `boss`
        ? (bv?.skin ?? 0x3f4a3a)
        : e === `brute`
          ? 4411710
          : e === `lunger`
            ? 0x9ca3af
            : e === `sprinter`
              ? 6056026
              : e === `spitter`
                ? 0x6f8f4a
                : e === `bloater`
                  ? 0x8a9a52
                  : e === `climber`
                    ? 0x7d6f8f
                    : 6781538,
    skin = new Y(skinBase);
  {
    let e = {};
    (skin.getHSL(e),
      skin.setHSL(
        e.h + (Math.random() - 0.5) * 0.06,
        e.s * (0.75 + Math.random() * 0.5),
        e.l * (0.85 + Math.random() * 0.3),
      ));
  }
  let shirtHex =
      e === `boss`
        ? (bv?.shirt ?? 0x2a1d1a)
        : e === `brute`
          ? DL_pick([2235162, 0x3a3020, 0x283828])
          : DL_pick(DL_SHIRTS),
    pantsHex = e === `boss` ? 0x1a1414 : DL_pick(DL_PANTS),
    o =
      e === `boss`
        ? (bv?.eye ?? 0xff2200)
        : e === `brute`
          ? 0xf59e0b
          : e === `lunger`
            ? 0xff0033
            : e === `spitter` || e === `bloater`
              ? 0x7dff3a
              : e === `climber`
                ? 0xc084fc
                : 0xef4444,
    s = new X(
      qd,
      new yi({ map: t, transparent: !0, depthWrite: !1, opacity: 0.55 }),
    );
  ((s.rotation.x = -Math.PI / 2),
    (s.position.y = 0.03),
    s.scale.setScalar(r),
    n.add(s));
  let c = new X(
    Jd,
    new yi({
      color: 0xef4444,
      side: 2,
      transparent: !0,
      opacity: 0.88,
      depthWrite: !1,
    }),
  );
  ((c.rotation.x = -Math.PI / 2),
    (c.position.y = 0.06),
    c.scale.setScalar(r),
    (c.visible = !1),
    n.add(c));
  let l = new Ko({ color: skin, roughness: 0.85, metalness: 0.04 }),
    u = new Ko({ color: pantsHex, roughness: 0.94, metalness: 0.08 }),
    shirt = new Ko({ color: shirtHex, roughness: 0.92, metalness: 0.04 }),
    d = new Ko({ color: 0xd6cfc2, roughness: 0.72 }),
    blood = new Ko({ color: 0x4a0606, roughness: 0.35, metalness: 0.1 }),
    f = new yi({ color: o, fog: !1 });
  f.color.multiplyScalar(e === `boss` ? 9 : 4.5);
  let p = new ir();
  (p.scale.setScalar(r), n.add(p));
  let m = new X(Kd, u);
  (m.position.set(-0.17, 0.38, 0), (m.castShadow = !0), p.add(m));
  let h = new X(Kd, u);
  (h.position.set(0.17, 0.38, 0), (h.castShadow = !0), p.add(h));
  let g = new ir();
  (g.position.set(0, 1.15, 0),
    (g.rotation.x =
      e === `lunger`
        ? 0.42
        : e === `sprinter`
          ? 0.28
          : e === `climber`
            ? 0.62
            : 0.16),
    p.add(g));
  let _ = new X(Bd, shirt);
  ((_.castShadow = !0), g.add(_));
  let ribs = Math.random() < 0.55 || e === `brute` || e === `boss`;
  if (ribs)
    for (let e = 0; e < 3; e++) {
      let t = new X(Vd, d);
      (t.position.set(0, 0.14 - e * 0.14, 0.02), g.add(t));
    }
  let stains = 1 + Math.floor(Math.random() * 3);
  for (let e = 0; e < stains; e++) {
    let t = new X(DL_GEO.stain, blood);
    (t.position.set(
      (Math.random() - 0.5) * 0.42,
      (Math.random() - 0.5) * 0.6,
      0.205,
    ),
      (t.rotation.z = Math.random() * 3),
      t.scale.setScalar(0.5 + Math.random() * 0.8),
      g.add(t));
  }
  if (e === `brute` || e === `boss`) {
    let t = new Ko({ color: 3882822, roughness: 0.45, metalness: 0.75 }),
      n = new X(new Z(0.32, 0.32, 0.52), t);
    (n.position.set(-0.44, 0.32, 0), g.add(n));
    let r = new X(new Z(0.32, 0.32, 0.52), t);
    if ((r.position.set(0.44, 0.32, 0), g.add(r), e === `boss`)) {
      for (let e = 0; e < 5; e++) {
        let t = new X(DL_GEO.spike, d);
        (t.position.set((e - 2) * 0.14, 0.2 + Math.abs(e - 2) * -0.05, -0.24),
          (t.rotation.x = -2.1),
          t.scale.setScalar(0.7),
          g.add(t));
      }
      let t = new yi({ color: 0xff3300, fog: !1 });
      t.color.multiplyScalar(6);
      let n = new X(DL_GEO.sphere, t);
      (n.scale.setScalar(0.22), n.position.set(0, 0.05, 0.2), g.add(n));
    }
  }
  let sac = null;
  if (e === `bloater` || bv?.sac) {
    let e = new Ko({
        color: 0xa3b55a,
        emissive: 0x6dff2a,
        emissiveIntensity: 0.35,
        roughness: 0.4,
      }),
      t = new X(DL_GEO.sphere, e);
    (t.scale.set(1.05, 0.95, 1.0),
      t.position.set(0, -0.12, 0.12),
      (t.castShadow = !0),
      g.add(t),
      (sac = t));
    let n = new yi({ color: 0x9dff4a, fog: !1 });
    n.color.multiplyScalar(3);
    for (let e = 0; e < 6; e++) {
      let e = new X(DL_GEO.sphere, n),
        r = Math.random() * Math.PI * 2,
        i = Math.random() * 1.2 - 0.6;
      (e.scale.setScalar(0.07 + Math.random() * 0.06),
        e.position.set(Math.sin(r) * 0.5, i * 0.5, Math.cos(r) * 0.5),
        t.add(e));
    }
  }
  if (e === `spitter`) {
    let e = new Ko({
        color: 0x9bd14a,
        emissive: 0x7dff3a,
        emissiveIntensity: 0.9,
        roughness: 0.35,
      }),
      t = new X(DL_GEO.sphere, e);
    (t.scale.set(0.42, 0.34, 0.36), t.position.set(0, 0.42, 0.14), g.add(t), (sac = t));
  }
  let v = new X(Hd, l);
  (v.position.set(0, 0.67, 0.06),
    (v.rotation.z = (Math.random() - 0.5) * 0.28),
    (v.castShadow = !0),
    g.add(v));
  let hairRoll = Math.random();
  if (e !== `boss` && hairRoll < 0.4) {
    let e = new X(
      DL_GEO.hair,
      new Ko({ color: DL_pick([0x1a1410, 0x3b2a1a, 0x5a4a3a, 0x8a8a8a, 0x2a1a0a]), roughness: 1 }),
    );
    (e.position.set(0, 0.24, -0.02), v.add(e));
  } else if (e !== `boss` && hairRoll < 0.55) {
    let e = new Ko({ color: DL_pick([0xb91c1c, 0x1d4ed8, 0x374151, 0xca8a04]), roughness: 0.8 }),
      t = new X(DL_GEO.cap, e);
    (t.position.set(0, 0.26, 0), v.add(t));
    let n = new X(DL_GEO.brim, e);
    (n.position.set(0, 0.21, 0.22), v.add(n));
  }
  if (Math.random() < 0.35) {
    let e = new X(DL_GEO.stain, blood);
    (e.position.set((Math.random() - 0.5) * 0.25, (Math.random() - 0.5) * 0.25, 0.225),
      e.scale.set(0.5, 0.6, 1),
      v.add(e));
  }
  let y = new X(Ud, d);
  (y.position.set(0, -0.22, 0.08),
    (y.rotation.x = e === `lunger` || e === `spitter` ? 0.52 : 0.28),
    v.add(y));
  let b = new X(Wd, f);
  (b.position.set(-0.1, 0.06, 0.22), v.add(b));
  let x = new X(Wd, f);
  (x.position.set(0.1, 0.06, 0.22), v.add(x));
  let S = new X(Gd, l);
  (S.position.set(-0.44, 0.22, 0.28),
    (S.rotation.x = -Math.PI / 2.2),
    (S.castShadow = !0),
    g.add(S));
  let C = new X(Gd, l);
  ((C.position.set(0.44, 0.22, 0.28),
    (C.rotation.x = -Math.PI / 2.05),
    (C.castShadow = !0),
    g.add(C)),
    e === `climber` && (S.scale.set(1, 1.45, 1), C.scale.set(1, 1.45, 1)));
  if (
    e !== `boss` &&
    e !== `brute` &&
    e !== `climber` &&
    Math.random() < 0.18
  ) {
    let e = Math.random() < 0.5 ? S : C;
    e.visible = !1;
    let t = new X(DL_GEO.stump, blood);
    (t.position.copy(e.position), (t.rotation.x = -Math.PI / 2), g.add(t));
  }
  return {
    root: n,
    body: p,
    shadow: s,
    torso: g,
    leftArm: S,
    rightArm: C,
    leftLeg: m,
    rightLeg: h,
    headMesh: v,
    lockRing: c,
    hitFlashMat: l,
    sac,
    scale: r,
  };
}
function Xd() {
  let e = [],
    t = [];
  [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((n, r) => {
    let i = Math.cos(n),
      a = Math.sin(n),
      o = 0.11,
      s = 0.55 + (r % 2) * 0.18,
      c = 0.14,
      l = -0.11 * i,
      u = -0.11 * a,
      d = o * i,
      f = o * a,
      p = -a * c,
      m = i * c;
    (e.push(l, 0, u, d, 0, f, p, s, m),
      t.push(0, 0.85, 0.5, 0, 0.85, 0.5, 0, 0.85, 0.5),
      e.push(d, 0, f, l, 0, u, p, s, m),
      t.push(0, 0.85, -0.5, 0, 0.85, -0.5, 0, 0.85, -0.5));
  });
  let n = new si();
  return (
    n.setAttribute(`position`, new Yr(e, 3)),
    n.setAttribute(`normal`, new Yr(t, 3)),
    n
  );
}
function Zd(e, t) {
  let n = new ir(),
    r = new X(
      new Mo(3.4, 1.6),
      new yi({ map: t, transparent: !0, depthWrite: !1, opacity: 0.48 }),
    );
  ((r.rotation.x = -Math.PI / 2), (r.position.y = 0.02), n.add(r));
  let i = new Ko({ color: 7041664, roughness: 0.9, metalness: 0.05 }),
    a = new X(new Z(3.1, 0.65, 0.72), i);
  ((a.position.y = 0.325),
    (a.castShadow = !0),
    (a.receiveShadow = !0),
    n.add(a));
  let o = new Ko({ map: e, roughness: 0.55, metalness: 0.15 }),
    s = new X(new Z(3.14, 0.42, 0.76), o);
  ((s.position.y = 0.86), (s.castShadow = !0), n.add(s));
  let c = new Ko({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  return (
    [-1.2, 1.2].forEach((e) => {
      let t = new X(new pa(0.11, 0.13, 0.18, 10), c);
      (t.position.set(e, 1.16, 0), n.add(t));
    }),
    n
  );
}
function Qd(e) {
  let t = new ir(),
    n = new X(
      new Mo(3.2, 5.2),
      new yi({ map: e, transparent: !0, depthWrite: !1, opacity: 0.55 }),
    );
  ((n.rotation.x = -Math.PI / 2), (n.position.y = 0.02), t.add(n));
  let r = [4937059, 6045228, 3359061],
    i = new Ko({
      color: r[Math.floor(Math.random() * r.length)],
      roughness: 0.82,
      metalness: 0.42,
    }),
    a = new Ko({ color: 1119e3, roughness: 0.9 }),
    o = new X(new Z(2, 0.62, 4.1), i);
  ((o.position.y = 0.56),
    (o.castShadow = !0),
    (o.receiveShadow = !0),
    t.add(o));
  let s = new X(new Z(1.66, 0.54, 1.95), i);
  (s.position.set(0, 1.1, 0.15), (s.castShadow = !0), t.add(s));
  let c = new X(new Z(1.7, 0.32, 1.75), a);
  return (
    c.position.set(0, 1.08, 0.15),
    t.add(c),
    [
      [-0.98, -1.25],
      [0.98, -1.25],
      [-0.98, 1.25],
      [0.98, 1.25],
    ].forEach(([e, n]) => {
      let r = new X(new pa(0.36, 0.36, 0.28, 12), a);
      ((r.rotation.z = Math.PI / 2), r.position.set(e, 0.36, n), t.add(r));
    }),
    t
  );
}
function $d(e) {
  let t = new ir(),
    n = e === `repair`,
    r = new Ko({ color: 2042167, roughness: 0.5, metalness: 0.6 }),
    i = new Ko({
      color: n ? 1096065 : 0xf59e0b,
      emissive: n ? 1096065 : 0xf59e0b,
      emissiveIntensity: 1.45,
      roughness: 0.25,
    }),
    a = new X(new Z(1.08, 1.08, 1.08), r);
  ((a.position.y = 0.85), (a.castShadow = !0), t.add(a));
  let o = new X(new Z(1.16, 0.24, 1.16), i);
  ((o.position.y = 0.85), t.add(o));
  let s = new X(new Z(0.24, 1.16, 1.16), i);
  return ((s.position.y = 0.85), t.add(s), t);
}
function ef() {
  let e = new ir(),
    t = new Ko({ color: 5059362, roughness: 0.92 }),
    n = new Ko({ color: 2510126, roughness: 0.86 }),
    r = new Ko({ color: 3301946, roughness: 0.82 }),
    i = new X(new pa(0.28, 0.42, 2.2, 7), t);
  ((i.position.y = 1.1), (i.castShadow = !0), e.add(i));
  let a = new X(new ma(2.1, 3.6, 8), n);
  ((a.position.y = 3.4), (a.castShadow = !0), e.add(a));
  let o = new X(new ma(1.55, 3, 8), n);
  ((o.position.y = 5.3), (o.castShadow = !0), e.add(o));
  let s = new X(new ma(1, 2.2, 8), r);
  return ((s.position.y = 6.9), (s.castShadow = !0), e.add(s), e);
}
function tf() {
  let e = new ir(),
    t = new Ko({ color: 2761761, roughness: 0.95 }),
    n = new X(new pa(0.22, 0.46, 4.6, 7), t);
  ((n.position.y = 2.3),
    (n.rotation.z = (Math.random() - 0.5) * 0.16),
    (n.castShadow = !0),
    e.add(n));
  for (let n = 0; n < 4; n++) {
    let r = new X(new pa(0.06, 0.15, 2.5, 6), t),
      i = (n / 4) * Math.PI * 2 + Math.random() * 0.5;
    (r.position.set(
      Math.cos(i) * 0.75,
      3.4 + (n % 2) * 0.6,
      Math.sin(i) * 0.75,
    ),
      (r.rotation.z = Math.cos(i) * -0.9),
      (r.rotation.x = Math.sin(i) * 0.9),
      (r.castShadow = !0),
      e.add(r));
  }
  return e;
}
function nf() {
  let e = new ir(),
    t = new Ko({ color: 3359061, roughness: 0.55, metalness: 0.72 }),
    n = new X(new pa(0.11, 0.16, 7.2, 8), t);
  ((n.position.y = 3.6), (n.castShadow = !0), e.add(n));
  let r = new X(new Z(2.4, 0.14, 0.14), t);
  (r.position.set(1.1, 7.05, 0), e.add(r));
  let i = new X(new Z(0.65, 0.16, 0.36), t);
  (i.position.set(2.1, 6.95, 0), e.add(i));
  let a = new Ko({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.2,
      roughness: 0.2,
    }),
    o = new X(new Z(0.45, 0.08, 0.26), a);
  return (
    o.position.set(2.1, 6.85, 0),
    e.add(o),
    { group: e, bulbMat: a, basePhase: Math.random() * 100 }
  );
}
function rf(e) {
  let t = new ir(),
    n = new Ko({ color: 3883602, roughness: 0.48, metalness: 0.78 });
  [-10.4, 10.4].forEach((e) => {
    let r = new X(new Z(0.55, 9.2, 0.55), n);
    (r.position.set(e, 4.6, 0), (r.castShadow = !0), t.add(r));
  });
  let r = new X(new Z(21.6, 0.65, 0.55), n);
  (r.position.set(0, 8.9, 0), (r.castShadow = !0), t.add(r));
  let i = new Ko({ map: e, roughness: 0.5, metalness: 0.15 }),
    a = new X(new Z(11.5, 2.7, 0.18), i);
  (a.position.set(0, 8.4, 0.32), t.add(a));
  let o = new Ko({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  return (
    [-6.2, 6.2].forEach((e) => {
      let n = new X(new Po(0.24, 10, 10), o);
      (n.position.set(e, 9.45, 0), t.add(n));
    }),
    { group: t, beaconMat: o }
  );
}
function af(e, t, n, r, i, a) {
  let o = new ir(),
    s = [];
  for (let a = 0; a <= 12; a++) {
    let o = a / 12,
      c = a === 0 || a === 12 ? 0 : (1 - Math.abs(o - 0.5)) * 5.2;
    s.push(
      new q(
        G.lerp(e, r, o) + (Math.random() - 0.5) * c,
        G.lerp(t, 0, o),
        G.lerp(n, i, o) + (Math.random() - 0.5) * c * 0.6,
      ),
    );
  }
  let c = new yi({ color: a, transparent: !0, opacity: 0.98, fog: !1 });
  c.color.multiplyScalar(6);
  for (let e = 0; e < s.length - 1; e++) {
    let t = s[e],
      n = s[e + 1],
      r = new X(new pa(0.2, 0.26, t.distanceTo(n), 6), c);
    if (
      (r.position.copy(t).add(n).multiplyScalar(0.5),
      r.quaternion.setFromUnitVectors(
        new q(0, 1, 0),
        n.clone().sub(t).normalize(),
      ),
      o.add(r),
      e > 1 && e < 10 && Math.random() < 0.65)
    ) {
      let e = n
          .clone()
          .add(
            new q(
              (Math.random() - 0.5) * 8.5,
              -3.5 - Math.random() * 5,
              (Math.random() - 0.5) * 4,
            ),
          ),
        t = new X(new pa(0.08, 0.14, n.distanceTo(e), 5), c);
      (t.position.copy(n).add(e).multiplyScalar(0.5),
        t.quaternion.setFromUnitVectors(
          new q(0, 1, 0),
          e.clone().sub(n).normalize(),
        ),
        o.add(t));
    }
  }
  return o;
}
function of(e, t, n, r) {
  let i = e * Math.PI * 2 * n,
    a = t * Math.PI * 2 * n,
    o = Math.sin(i + Math.cos(+a + r) * 1.3),
    s = Math.cos(a - Math.sin(+i - r * 1.7) * 1.1),
    c = Math.sin(i + a + r * 0.5);
  return (o + s + c) / 6 + 0.5;
}
function sf(e, t, n) {
  let r = 0;
  return (
    (r += of(e, t, 2, n) * 0.45),
    (r += of(e, t, 5, n + 3.1) * 0.3),
    (r += of(e, t, 11, n + 7.4) * 0.16),
    (r += of(e, t, 23, n + 12.9) * 0.09),
    r
  );
}
function cf(e) {
  let t = 1024,
    n = document.createElement(`canvas`);
  ((n.width = t), (n.height = t));
  let r = n.getContext(`2d`),
    i = document.createElement(`canvas`);
  ((i.width = 512), (i.height = 512));
  let a = i.getContext(`2d`),
    o = document.createElement(`canvas`);
  ((o.width = 512), (o.height = 512));
  let s = o.getContext(`2d`),
    c = r.createImageData(t, t),
    l = c.data;
  for (let e = 0; e < t; e++) {
    let n = e / t;
    for (let r = 0; r < t; r++) {
      let i = r / t,
        a = (e * t + r) * 4,
        o = sf(i, n, 1.7),
        s = of(i, n, 42, 4.2);
      if (r < 86 || r > 938) {
        let e = r < 86 ? (86 - r) / 86 : (r - 938) / 86,
          t = 44 + o * 28 + (s - 0.5) * 22,
          n = Math.max(0, e - 0.35) * 1.4;
        ((l[a] = Math.round(t * (1 - n * 0.35) + 46 * n)),
          (l[a + 1] = Math.round((t - 3) * (1 - n * 0.2) + 74 * n)),
          (l[a + 2] = Math.round((t - 10) * (1 - n * 0.45) + 34 * n)),
          (l[a + 3] = 255));
      } else {
        let e = (((r - 86) / 852) * 3) % 1,
          t =
            Math.exp(-(((e - 0.32) * 11) ** 2)) +
            Math.exp(-(((e - 0.68) * 11) ** 2)),
          c = sf(i, n, 5.3) > 0.63 ? 0.7 : 1,
          u = (38 + o * 18 + (s - 0.5) * 14 - t * 7) * c;
        ((l[a] = Math.max(12, Math.min(255, Math.round(u)))),
          (l[a + 1] = Math.max(12, Math.min(255, Math.round(u + 2)))),
          (l[a + 2] = Math.max(15, Math.min(255, Math.round(u + 6)))),
          (l[a + 3] = 255));
      }
    }
  }
  r.putImageData(c, 0, 0);
  let u = (e, t, n, i) => {
    ((r.strokeStyle = `rgba(8, 10, 14, 0.85)`), (r.lineWidth = 2.2));
    let a = e,
      o = t;
    (r.beginPath(), r.moveTo(a, o));
    for (let t = 0; t < n; t++)
      ((a += (Math.sin(t * 1.7 + e) * 0.6 + (Math.random() - 0.5)) * 16),
        (o += 18 + Math.random() * 14),
        r.lineTo(a, o),
        i > 0 &&
          t === 3 &&
          (r.stroke(), u(a, o, 4, 0), r.beginPath(), r.moveTo(a, o)));
    r.stroke();
  };
  for (let e = 0; e < 12; e++) {
    let n = 131 + ((e * 197) % 762),
      r = ((e * 241) % t) - 90;
    (u(n, r, 7, 1), r < 120 && u(n, r + t, 7, 1));
  }
  ((r.fillStyle = `rgba(218, 158, 38, 0.92)`),
    r.fillRect(100, 0, 12, t),
    (r.fillStyle = `rgba(226, 232, 240, 0.9)`),
    r.fillRect(912, 0, 12, t),
    (r.fillStyle = `rgba(226, 232, 240, 0.88)`));
  for (let e = 32; e < t; e += 256)
    (r.fillRect(363.97159999999997, e, 12, 128),
      r.fillRect(648.0283999999999, e, 12, 128));
  let d = a.createImageData(512, 512),
    f = s.createImageData(512, 512);
  for (let e = 0; e < 512; e++) {
    let t = e / 512;
    for (let n = 0; n < 512; n++) {
      let r = n / 512,
        i = (e * 512 + n) * 4,
        a = sf(r, t, 5.3),
        o = of(r, t, 36, 9.1),
        s = a > 0.63 && n > 48 && n < 464 ? 42 + o * 25 : 175 + o * 55;
      ((d.data[i] = s),
        (d.data[i + 1] = s),
        (d.data[i + 2] = s),
        (d.data[i + 3] = 255));
      let c = Math.round(115 + a * 55 + o * 45);
      ((f.data[i] = c),
        (f.data[i + 1] = c),
        (f.data[i + 2] = c),
        (f.data[i + 3] = 255));
    }
  }
  (a.putImageData(d, 0, 0), s.putImageData(f, 0, 0));
  let p = new la(n);
  ((p.colorSpace = gt),
    (p.wrapS = ee),
    (p.wrapT = I),
    p.repeat.set(1, 7),
    (p.anisotropy = e));
  let m = new la(i);
  ((m.wrapS = ee), (m.wrapT = I), m.repeat.set(1, 7), (m.anisotropy = e));
  let h = new la(o);
  return (
    (h.wrapS = ee),
    (h.wrapT = I),
    h.repeat.set(1, 7),
    (h.anisotropy = e),
    { map: p, roughnessMap: m, bumpMap: h }
  );
}
function lf(e) {
  let t = document.createElement(`canvas`);
  ((t.width = 512), (t.height = 512));
  let n = t.getContext(`2d`),
    r = document.createElement(`canvas`);
  ((r.width = 512), (r.height = 512));
  let i = r.getContext(`2d`),
    a = n.createImageData(512, 512),
    o = i.createImageData(512, 512);
  for (let e = 0; e < 512; e++) {
    let t = e / 512;
    for (let n = 0; n < 512; n++) {
      let r = n / 512,
        i = (e * 512 + n) * 4,
        s = sf(r, t, 2.4),
        c = of(r, t, 28, 6.7),
        l = Math.max(0, 0.42 - s) * 2.2,
        u = Math.round(52 + s * 26 + c * 16 + l * 28),
        d = Math.round(82 + s * 38 + c * 24 - l * 18),
        f = Math.round(38 + s * 14 + c * 10);
      ((a.data[i] = Math.min(255, u)),
        (a.data[i + 1] = Math.min(255, d)),
        (a.data[i + 2] = Math.min(255, f)),
        (a.data[i + 3] = 255));
      let p = Math.round(90 + s * 85 + c * 65);
      ((o.data[i] = p),
        (o.data[i + 1] = p),
        (o.data[i + 2] = p),
        (o.data[i + 3] = 255));
    }
  }
  (n.putImageData(a, 0, 0), i.putImageData(o, 0, 0));
  let s = new la(t);
  ((s.colorSpace = gt),
    (s.wrapS = I),
    (s.wrapT = I),
    s.repeat.set(16, 14),
    (s.anisotropy = e));
  let c = new la(r);
  return (
    (c.wrapS = I),
    (c.wrapT = I),
    c.repeat.set(16, 14),
    (c.anisotropy = e),
    { map: s, bumpMap: c }
  );
}
function uf(e) {
  let t = document.createElement(`canvas`);
  ((t.width = 128), (t.height = 128));
  let n = t.getContext(`2d`);
  ((n.fillStyle = `#eab308`),
    n.fillRect(0, 0, 128, 128),
    (n.fillStyle = `#18181b`));
  for (let e = -128; e < 256; e += 32)
    (n.beginPath(),
      n.moveTo(e, 0),
      n.lineTo(e + 16, 0),
      n.lineTo(e - 16, 128),
      n.lineTo(e - 32, 128),
      n.closePath(),
      n.fill());
  let r = new la(t);
  return (
    (r.colorSpace = gt),
    (r.wrapS = I),
    (r.wrapT = I),
    (r.anisotropy = e),
    r
  );
}
function df(e) {
  let t = document.createElement(`canvas`);
  ((t.width = 512), (t.height = 128));
  let n = t.getContext(`2d`);
  ((n.fillStyle = `#0f3d2e`),
    n.fillRect(0, 0, 512, 128),
    (n.strokeStyle = `#e2e8f0`),
    (n.lineWidth = 6),
    n.strokeRect(8, 8, 496, 112),
    (n.fillStyle = `rgba(15, 23, 42, 0.35)`));
  for (let e = 0; e < 45; e++)
    n.fillRect(Math.random() * 512, Math.random() * 128, 22, 3);
  ((n.fillStyle = `#f8fafc`),
    (n.font = `bold 34px sans-serif`),
    (n.textAlign = `center`),
    n.fillText(`QUARANTINE SECTOR 7`, 256, 58),
    (n.fillStyle = `#fbbf24`),
    (n.font = `bold 22px sans-serif`),
    n.fillText(`STORM SURGE ZONE  ·  NO STOPPING`, 256, 98));
  let r = new la(t);
  return ((r.colorSpace = gt), (r.anisotropy = e), r);
}
function ff() {
  let e = document.createElement(`canvas`);
  ((e.width = 256), (e.height = 256));
  let t = e.getContext(`2d`),
    n = t.createRadialGradient(128, 128, 12, 128, 128, 128);
  (n.addColorStop(0, `rgba(185, 200, 225, 0.42)`),
    n.addColorStop(0.55, `rgba(148, 168, 198, 0.16)`),
    n.addColorStop(1, `rgba(120, 140, 175, 0)`),
    (t.fillStyle = n),
    t.fillRect(0, 0, 256, 256));
  let r = new la(e);
  return ((r.colorSpace = gt), r);
}
function pf() {
  let e = document.createElement(`canvas`);
  ((e.width = 128), (e.height = 128));
  let t = e.getContext(`2d`),
    n = t.createRadialGradient(64, 64, 4, 64, 64, 64);
  (n.addColorStop(0, `rgba(0,0,0,0.78)`),
    n.addColorStop(0.55, `rgba(0,0,0,0.36)`),
    n.addColorStop(1, `rgba(0,0,0,0)`),
    (t.fillStyle = n),
    t.fillRect(0, 0, 128, 128));
  let r = new la(e);
  return ((r.colorSpace = gt), r);
}
var mf = `deadlight_highway_stats_v1`;
function hf() {
  try {
    let e = localStorage.getItem(mf);
    if (!e) return { bestScore: 0, bestDistanceKm: 0, bestKills: 0 };
    let t = JSON.parse(e);
    return {
      bestScore: typeof t.bestScore == `number` ? t.bestScore : 0,
      bestDistanceKm:
        typeof t.bestDistanceKm == `number` ? t.bestDistanceKm : 0,
      bestKills: typeof t.bestKills == `number` ? t.bestKills : 0,
    };
  } catch {
    return { bestScore: 0, bestDistanceKm: 0, bestKills: 0 };
  }
}
function gf(e, t, n) {
  let r = hf(),
    i = {
      bestScore: Math.max(r.bestScore, Math.floor(e)),
      bestDistanceKm: Math.max(r.bestDistanceKm, Number(t.toFixed(2))),
      bestKills: Math.max(r.bestKills, n),
    };
  try {
    localStorage.setItem(mf, JSON.stringify(i));
  } catch {}
  return i;
}
var _f = class {
    container;
    onHudUpdate;
    audio = new yd();
    renderer;
    scene;
    sky;
    roadMat;
    camera;
    isSoftwareGl = !1;
    webglUnavailable = !1;
    sunLight;
    hemiLight;
    lightningLight;
    fog;
    roadAlbedo;
    roadRoughness;
    roadBump;
    terrainAlbedo;
    terrainBump;
    stripeTex;
    gantryTex;
    fogPatchTex;
    shadowTex;
    sceneryTrees = [];
    guardPosts = [];
    streetLamps = [];
    gantries = [];
    grassMesh;
    grassData = [];
    fogPatches = [];
    rainLines;
    rainPositions;
    aimRing;
    car;
    carX = 0;
    carVx = 0;
    forwardSpeed = 36;
    wheelAngle = 0;
    hull = 100;
    maxHull = 100;
    boost = 100;
    maxBoost = 100;
    ammo = 80;
    maxAmmo = 80;
    heat = 0;
    overheated = !1;
    fireCooldown = 0;
    muzzleToggle = !1;
    muzzleTimer = 0;
    ramShieldTimer = 0;
    gatlingTimer = 0;
    preStormProgress = 0;
    splatterIntensity = 0;
    headlightFlicker = 1;
    flickerCooldown = 2.8;
    flickerDipTimer = 0;
    sirenActive = !1;
    raycaster = new tc();
    pointerNDC = new K(0, 0.08);
    aimPlane = new di(new q(0, 1, 0), -1.1);
    aimWorldPoint = new q(0, 1.1, -28);
    hasPointerMoved = !1;
    lockedZombie = null;
    targetLocked = !1;
    phase = `title`;
    weatherMode = `day`;
    stormBlend = 0;
    modeTimer = 9;
    lightningFlash = 0;
    strobeSequence = [];
    titleLightningCooldown = 3.2;
    hitstopTimer = 0;
    cameraShake = 0;
    score = 0;
    bestScore = 0;
    isNewRecord = !1;
    distanceMeters = 0;
    zombiesKilled = 0;
    stormsSurvived = 0;
    combo = 1;
    comboTimer = 0;
    banner = `none`;
    bannerTimer = 0;
    bullets = [];
    particles = [];
    zombies = [];
    obstacles = [];
    pickups = [];
    activeBolts = [];
    nextZombieId = 1;
    zombieSpawnTimer = 0.5;
    obstacleSpawnTimer = 1.6;
    pickupSpawnTimer = 4.2;
    keys = new Set();
    pointerDown = !1;
    frameId = 0;
    lastTime = 0;
    hudEmitAccum = 0;
    disposed = !1;
    _vecA = new q();
    _vecB = new q();
    _vecC = new q();
    _colorA = new Y();
    _colorB = new Y();
    _colorC = new Y();
    _dummy = new rr();
    constructor(e, t) {
      ((this.container = e),
        (this.onHudUpdate = t),
        (this.bestScore = hf().bestScore),
        this.initRendererAndScene(),
        this.webglUnavailable
          ? this.emitHud(!0)
          : (this.bindEvents(),
            (this.lastTime = performance.now()),
            this.emitHud(!0),
            this.scheduleNextTick()));
    }
    detectSoftwareGl() {
      try {
        let e = document.createElement(`canvas`),
          t = e.getContext(`webgl2`) || e.getContext(`webgl`);
        if (!t) return !0;
        let n = t.getExtension(`WEBGL_debug_renderer_info`),
          r = n ? n.UNMASKED_RENDERER_WEBGL : t.RENDERER,
          i = String(t.getParameter(r) || ``);
        return (
          t.getExtension(`WEBGL_lose_context`)?.loseContext(),
          /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(i)
        );
      } catch {
        return !0;
      }
    }
    initRendererAndScene() {
      let e = document.createElement(`canvas`);
      if (!(e.getContext(`webgl2`) || e.getContext(`webgl`))) {
        this.webglUnavailable = !0;
        return;
      }
      ((this.isSoftwareGl = this.detectSoftwareGl()),
        (this.renderer = new gd({
          antialias: !this.isSoftwareGl,
          powerPreference: `high-performance`,
        })),
        (this.renderer.outputColorSpace = gt),
        (this.renderer.toneMapping = 4),
        (this.renderer.toneMappingExposure = 1.08),
        this.renderer.setPixelRatio(
          this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
        ),
        this.renderer.setSize(
          this.container.clientWidth || window.innerWidth,
          this.container.clientHeight || window.innerHeight,
        ),
        (this.renderer.shadowMap.enabled = !this.isSoftwareGl),
        (this.renderer.shadowMap.type = 1),
        (this.renderer.domElement.style.display = `block`),
        (this.renderer.domElement.style.width = `100%`),
        (this.renderer.domElement.style.height = `100%`),
        this.container.appendChild(this.renderer.domElement),
        (this.scene = new pr()),
        (this.scene.background = kd.clone()),
        (this.fog = new fr(Ad.getHex(), 0.012)),
        (this.scene.fog = this.fog),
        (this.sky = new Sd()),
        this.scene.add(this.sky.mesh));
      let t =
        (this.container.clientWidth || window.innerWidth) /
        (this.container.clientHeight || window.innerHeight);
      ((this.camera = new As(56, t, 0.2, 260)),
        this.camera.position.set(0, 4.8, 11.2),
        this.camera.lookAt(0, 1.4, -18));
      let n = new Dc(this.renderer);
      ((this.scene.environment = n.fromScene(new _d(), 0.04).texture),
        n.dispose(),
        (this.hemiLight = new vs(Pd.getHex(), Id.getHex(), 0.85)),
        this.scene.add(this.hemiLight),
        (this.sunLight = new Ls(Md.getHex(), 2)),
        this.sunLight.position.set(24, 38, 16),
        this.sunLight.target.position.set(0, 0, -14),
        this.scene.add(this.sunLight.target),
        (this.sunLight.castShadow = !this.isSoftwareGl),
        this.sunLight.shadow.mapSize.set(1024, 1024),
        (this.sunLight.shadow.camera.near = 2),
        (this.sunLight.shadow.camera.far = 110),
        (this.sunLight.shadow.camera.left = -28),
        (this.sunLight.shadow.camera.right = 28),
        (this.sunLight.shadow.camera.top = 28),
        (this.sunLight.shadow.camera.bottom = -28),
        (this.sunLight.shadow.bias = -5e-4),
        (this.sunLight.shadow.normalBias = 0.02),
        this.scene.add(this.sunLight),
        (this.lightningLight = new Ps(0xdbeafe, 0, 240, 0.8)),
        this.lightningLight.position.set(0, 34, -45),
        this.scene.add(this.lightningLight));
      let r = this.renderer.capabilities.getMaxAnisotropy(),
        i = cf(r);
      ((this.roadAlbedo = i.map),
        (this.roadRoughness = i.roughnessMap),
        (this.roadBump = i.bumpMap));
      let a = lf(r);
      ((this.terrainAlbedo = a.map),
        (this.terrainBump = a.bumpMap),
        (this.stripeTex = uf(r)),
        (this.gantryTex = df(r)),
        (this.fogPatchTex = ff()),
        (this.shadowTex = pf()),
        this.buildEnvironment(),
        this.buildCar(),
        this.buildPools(),
        this.isSoftwareGl || this.renderer.compile(this.scene, this.camera));
    }
    buildEnvironment() {
      let e = new X(
        new Mo(340, 280),
        new Ko({
          map: this.terrainAlbedo,
          bumpMap: this.terrainBump,
          bumpScale: 0.14,
          roughness: 0.92,
          metalness: 0.02,
        }),
      );
      ((e.rotation.x = -Math.PI / 2),
        e.position.set(0, -0.04, -80),
        (e.receiveShadow = !0),
        this.scene.add(e));
      let t = new Mo(18.5, 280),
        n = new Ko({
          envMap: this.scene.environment,
          map: this.roadAlbedo,
          roughnessMap: this.roadRoughness,
          bumpMap: this.roadBump,
          bumpScale: 0.08,
          roughness: 0.88,
          metalness: 0.1,
        });
      this.roadMat = n;
      let r = new X(t, n);
      ((r.rotation.x = -Math.PI / 2),
        r.position.set(0, 0, -80),
        (r.receiveShadow = !0),
        this.scene.add(r));
      let i = Xd(),
        a = new Ko({
          color: 4947001,
          roughness: 0.85,
          metalness: 0.02,
          side: 2,
        });
      ((this.grassMesh = new Hi(i, a, 340)),
        (this.grassMesh.frustumCulled = !1));
      let o = new Y();
      for (let e = 0; e < 340; e++) {
        let t = (e % 2 == 0 ? -1 : 1) * (9.8 + Math.random() * 19.5),
          n = -175 + Math.random() * 198,
          r = 0.78 + Math.random() * 0.65,
          i = Math.random() * Math.PI * 2;
        (this.grassData.push({
          x: t,
          z: n,
          scale: r,
          rotY: i,
          phase: Math.random() * Math.PI * 2,
        }),
          o.setHSL(
            0.26 + (Math.random() - 0.5) * 0.05,
            0.38,
            0.34 + Math.random() * 0.12,
          ),
          this.grassMesh.setColorAt(e, o));
      }
      (this.grassMesh.instanceColor &&
        (this.grassMesh.instanceColor.needsUpdate = !0),
        this.scene.add(this.grassMesh));
      let s = new Mo(24, 14);
      for (let e = 0; e < 18; e++) {
        let t = new X(
          s,
          new yi({
            map: this.fogPatchTex,
            transparent: !0,
            opacity: 0,
            depthWrite: !1,
            side: 2,
          }),
        );
        t.rotation.x = -Math.PI / 2 + 0.15;
        let n = (Math.random() - 0.5) * 26,
          r = 0.65 + Math.random() * 1.1,
          i = -130 + (e / 18) * 145;
        (t.position.set(n, r, i),
          (t.visible = !1),
          this.scene.add(t),
          this.fogPatches.push({
            mesh: t,
            x: n,
            y: r,
            z: i,
            driftVx: (Math.random() - 0.5) * 2.4,
          }));
      }
      let c = new Z(0.24, 0.88, 0.24),
        l = new Ko({ color: 4674921, roughness: 0.55, metalness: 0.68 });
      for (let e = 0; e < 24; e++) {
        let t = -170 + e * 8.5;
        [-9.5, 9.5].forEach((e) => {
          let n = new X(c, l);
          (n.position.set(e, 0.44, t),
            (n.castShadow = !0),
            this.scene.add(n),
            this.guardPosts.push(n));
        });
      }
      let u = new Z(0.14, 0.22, 280),
        d = new Ko({ color: 6583435, roughness: 0.45, metalness: 0.78 });
      [-9.38, 9.38].forEach((e) => {
        let t = new X(u, d);
        (t.position.set(e, 0.68, -80), this.scene.add(t));
      });
      for (let e = 0; e < 10; e++) {
        let t = nf(),
          n = e % 2 == 0 ? -1 : 1;
        (t.group.position.set(n * 10.6, 0, -170 + e * 20),
          n === 1 && (t.group.rotation.y = Math.PI),
          this.scene.add(t.group),
          this.streetLamps.push(t));
      }
      for (let e = 0; e < 2; e++) {
        let t = rf(this.gantryTex);
        (t.group.position.set(0, 0, -75 - e * 105),
          this.scene.add(t.group),
          this.gantries.push(t));
      }
      for (let e = 0; e < 48; e++) {
        let t = e % 2 == 0 ? tf() : ef(),
          n = (e % 2 == 0 ? -1 : 1) * (13.6 + Math.random() * 28),
          r = -180 + (e / 48) * 208,
          i = 0.85 + Math.random() * 0.5;
        (t.position.set(n, 0, r),
          t.scale.setScalar(i),
          (t.rotation.y = Math.random() * Math.PI * 2),
          this.scene.add(t),
          this.sceneryTrees.push(t));
      }
      let f = new Hi(
          new ma(18, 30, 5),
          new Ko({ color: 3359061, roughness: 0.95, metalness: 0.05 }),
          28,
        ),
        p = new rr();
      for (let e = 0; e < 28; e++) {
        let t = e % 2 == 0 ? -1 : 1;
        (p.position.set(
          t * (62 + Math.random() * 45),
          11,
          -170 + (e / 28) * 200,
        ),
          p.scale.set(
            1 + Math.random() * 1.4,
            0.85 + Math.random() * 1.2,
            1 + Math.random() * 1.2,
          ),
          (p.rotation.y = Math.random() * Math.PI),
          p.updateMatrix(),
          f.setMatrixAt(e, p.matrix));
      }
      ((f.instanceMatrix.needsUpdate = !0),
        f.computeBoundingSphere(),
        this.scene.add(f),
        (this.rainPositions = new Float32Array(1560)));
      for (let e = 0; e < 260; e++) {
        let t = (Math.random() - 0.5) * 46,
          n = Math.random() * 28,
          r = 12 - Math.random() * 95;
        ((this.rainPositions[e * 6] = t),
          (this.rainPositions[e * 6 + 1] = n),
          (this.rainPositions[e * 6 + 2] = r),
          (this.rainPositions[e * 6 + 3] = t - 0.18),
          (this.rainPositions[e * 6 + 4] = n - 1.6),
          (this.rainPositions[e * 6 + 5] = r + 0.65));
      }
      let m = new si();
      m.setAttribute(`position`, new Kr(this.rainPositions, 3));
      let h = new Yi({ color: 9684477, transparent: !0, opacity: 0.48 });
      ((this.rainLines = new sa(m, h)),
        (this.rainLines.visible = !1),
        this.scene.add(this.rainLines));
      let g = new No(0.6, 0.78, 24),
        _ = new yi({
          color: 0xf59e0b,
          side: 2,
          transparent: !0,
          opacity: 0.78,
          depthWrite: !1,
        });
      ((this.aimRing = new X(g, _)),
        (this.aimRing.rotation.x = -Math.PI / 2),
        this.aimRing.position.set(0, 0.05, -24),
        (this.aimRing.visible = !1),
        this.scene.add(this.aimRing));
    }
    buildCar() {
      ((this.car = zd(this.shadowTex, this.stripeTex)),
        this.scene.add(this.car.root));
    }
    buildPools() {
      let e = new Z(0.15, 0.15, 1.55);
      for (let t = 0; t < 96; t++) {
        let t = new X(e, new yi({ color: 0xfef08a }));
        ((t.visible = !1),
          this.scene.add(t),
          this.bullets.push({
            active: !1,
            mesh: t,
            pos: new q(),
            vel: new q(),
            life: 0,
            heavy: !1,
            targetZombieId: null,
          }));
      }
      let t = new Z(0.25, 0.25, 0.25);
      for (let e = 0; e < 110; e++) {
        let e = new X(t, new yi({ color: 0xf97316 }));
        ((e.visible = !1),
          this.scene.add(e),
          this.particles.push({
            active: !1,
            mesh: e,
            pos: new q(),
            vel: new q(),
            life: 0,
            maxLife: 0.5,
            scale: 1,
          }));
      }
    }
    bindEvents() {
      (window.addEventListener(`resize`, this.handleResize),
        window.addEventListener(`keydown`, this.handleKeyDown),
        window.addEventListener(`keyup`, this.handleKeyUp),
        window.addEventListener(`blur`, this.handleBlur),
        window.addEventListener(`pointermove`, this.handlePointerMove),
        window.addEventListener(`pointerdown`, this.handlePointerDown),
        window.addEventListener(`pointerup`, this.handlePointerUp),
        this.renderer.domElement.addEventListener(
          `webglcontextlost`,
          this.handleContextLost,
        ),
        this.renderer.domElement.addEventListener(
          `webglcontextrestored`,
          this.handleContextRestored,
        ));
    }
    handleContextLost = (e) => {
      (e.preventDefault(),
        cancelAnimationFrame(this.frameId),
        clearTimeout(this.frameId));
    };
    handleContextRestored = () => {
      ((this.lastTime = performance.now()), this.scheduleNextTick());
    };
    handleResize = () => {
      if (this.disposed || this.webglUnavailable) return;
      let e = this.container.clientWidth || window.innerWidth,
        t = this.container.clientHeight || window.innerHeight;
      ((this.camera.aspect = e / t),
        this.camera.updateProjectionMatrix(),
        this.renderer.setSize(e, t),
        this.renderer.setPixelRatio(
          this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
        ));
    };
    handleKeyDown = (e) => {
      let t = e.code;
      (this.keys.add(t),
        t === `KeyM`
          ? this.toggleMute()
          : t === `Escape`
            ? this.phase === `playing`
              ? this.pauseGame()
              : this.phase === `paused` && this.resumeGame()
            : (t !== `Enter` && t !== `Space`) ||
              (this.phase !== `title` && this.phase !== `gameover`) ||
              (e.preventDefault(), this.startNewRun()));
    };
    handleKeyUp = (e) => {
      this.keys.delete(e.code);
    };
    handleBlur = () => {
      (this.keys.clear(), (this.pointerDown = !1));
    };
    handlePointerMove = (e) => {
      let t = this.renderer.domElement.getBoundingClientRect();
      t.width <= 0 ||
        t.height <= 0 ||
        ((this.pointerNDC.x = ((e.clientX - t.left) / t.width) * 2 - 1),
        (this.pointerNDC.y = -((e.clientY - t.top) / t.height) * 2 + 1),
        (this.hasPointerMoved = !0));
    };
    handlePointerDown = (e) => {
      if (e.button !== 0) return;
      let t = e.target;
      (t && t.closest(`button`)) ||
        (this.audio.unlock(), (this.pointerDown = !0));
    };
    handlePointerUp = () => {
      this.pointerDown = !1;
    };
    startNewRun() {
      (this.audio.unlock(),
        this.clearDynamicEntities(),
        (this.phase = `playing`),
        (this.weatherMode = `day`),
        (this.stormBlend = 0),
        (this.preStormProgress = 0),
        (this.splatterIntensity = 0),
        (this.headlightFlicker = 1),
        (this.flickerCooldown = 2.8),
        (this.flickerDipTimer = 0),
        (this.sirenActive = !1),
        (this.modeTimer = 8 + Math.random() * 3.5),
        (this.lightningFlash = 0),
        (this.strobeSequence = []),
        (this.carX = 0),
        (this.carVx = 0),
        (this.forwardSpeed = 37),
        (this.hull = this.maxHull),
        (this.boost = this.maxBoost),
        (this.ammo = this.maxAmmo),
        (this.heat = 0),
        (this.overheated = !1),
        (this.ramShieldTimer = 0),
        (this.gatlingTimer = 0),
        (this.car.ramBlockade.visible = !1),
        (this.car.gatlingPod.visible = !1),
        (this.score = 0),
        (this.isNewRecord = !1),
        (this.distanceMeters = 0),
        (this.zombiesKilled = 0),
        (this.stormsSurvived = 0),
        (this.combo = 1),
        (this.comboTimer = 0),
        (this.banner = `none`),
        (this.bannerTimer = 0),
        (this.obstacleSpawnTimer = 1.6),
        (this.pickupSpawnTimer = 4.2),
        (this.zombieSpawnTimer = 0.4),
        (this.lockedZombie = null),
        (this.targetLocked = !1),
        this.car.root.position.set(0, 0, 0),
        this.car.bodyGroup.rotation.set(0, 0, 0),
        (this.aimRing.visible = !0),
        this.emitHud(!0));
    }
    pauseGame() {
      this.phase === `playing` &&
        ((this.phase = `paused`),
        (this.pointerDown = !1),
        this.keys.clear(),
        this.audio.setEngineRunning(!1),
        this.emitHud(!0));
    }
    resumeGame() {
      this.phase === `paused` &&
        ((this.phase = `playing`),
        (this.lastTime = performance.now()),
        this.emitHud(!0));
    }
    toggleMute() {
      (this.audio.toggleMute(), this.emitHud(!0));
    }
    triggerMobileAction(e, t) {
      let n = {
        left: `KeyA`,
        right: `KeyD`,
        shoot: `Space`,
        boost: `ShiftLeft`,
      };
      t ? (this.audio.unlock(), this.keys.add(n[e])) : this.keys.delete(n[e]);
    }
    clearDynamicEntities() {
      (this.zombies.forEach((e) => this.scene.remove(e.rig.root)),
        (this.zombies = []),
        this.obstacles.forEach((e) => this.scene.remove(e.mesh)),
        (this.obstacles = []),
        this.pickups.forEach((e) => this.scene.remove(e.mesh)),
        (this.pickups = []),
        this.activeBolts.forEach((e) => this.scene.remove(e.group)),
        (this.activeBolts = []),
        this.bullets.forEach((e) => {
          ((e.active = !1), (e.mesh.visible = !1));
        }),
        this.particles.forEach((e) => {
          ((e.active = !1), (e.mesh.visible = !1));
        }));
    }
    triggerLightningTransition(e) {
      ((this.weatherMode = e),
        (this.preStormProgress = 0),
        this.audio.playLightningThunder(),
        (this.cameraShake = Math.max(this.cameraShake, 0.62)),
        (this.strobeSequence = [0.2, 0.14, 0.08]),
        (this.lightningFlash = 1));
      let t = e === `zombie` ? 0xc4b5fd : 0xfef08a;
      for (let e = 0; e < 4; e++) {
        let n = (e - 1.5) * 14 + (Math.random() - 0.5) * 7,
          r = -38 - Math.random() * 52,
          i = af(n + (Math.random() - 0.5) * 16, 38, r - 8, n, r, t);
        (this.scene.add(i), this.activeBolts.push({ group: i, life: 0.38 }));
      }
      if (e === `zombie`) {
        ((this.banner = `zombie_start`),
          (this.bannerTimer = 2.8),
          (this.modeTimer = 15 + Math.random() * 7),
          (this.zombieSpawnTimer = 0.2),
          (this.flickerDipTimer = 0.14),
          (this.flickerCooldown = 2.5 + Math.random() * 2.5));
        for (let e = 0; e < 14; e++)
          this.spawnZombie(-56 - e * 5 - Math.random() * 4);
      } else
        ((this.stormsSurvived += 1),
          (this.hull = Math.min(this.maxHull, this.hull + 18)),
          (this.ammo = this.maxAmmo),
          (this.score += 500 * this.stormsSurvived),
          (this.modeTimer = 10 + Math.random() * 8),
          (this.sirenActive = !1),
          this.audio.playDawnClear(),
          this.stormsSurvived % 2 == 0
            ? (this.audio.playPowerupUnlock(),
              (this.stormsSurvived / 2) % 2 == 1
                ? ((this.ramShieldTimer = 28),
                  (this.banner = `powerup_ram`),
                  (this.bannerTimer = 3.2))
                : ((this.gatlingTimer = 26),
                  (this.banner = `powerup_gatling`),
                  (this.bannerTimer = 3.2)))
            : ((this.banner = `day_return`), (this.bannerTimer = 2.6)));
    }
    spawnZombie(e, t) {
      if (this.zombies.length >= 55) return;
      let n = Math.random(),
        r = Math.min(0.34, this.stormsSurvived * 0.06),
        i = `shambler`;
      n < 0.22 + r * 0.35
        ? (i = `lunger`)
        : n < 0.45 + r * 0.45
          ? (i = `sprinter`)
          : n > 0.84 - r * 0.35 && (i = `brute`);
      let a = Yd(i, this.shadowTex),
        o = G.clamp(t ?? (Math.random() - 0.5) * 13, -7, 7),
        s = e ?? -116 - Math.random() * 24;
      (a.root.position.set(o, 0, s), this.scene.add(a.root));
      let c = i === `brute` ? 4 : i === `lunger` || i === `sprinter` ? 1 : 2,
        l =
          i === `lunger`
            ? 16.5
            : i === `sprinter`
              ? 13.2
              : i === `brute`
                ? 4.8
                : 6.8;
      this.zombies.push({
        id: this.nextZombieId++,
        rig: a,
        archetype: i,
        x: o,
        z: s,
        speed: l,
        hp: c,
        maxHp: c,
        hitFlashTimer: 0,
        animPhase: Math.random() * Math.PI * 2,
        lunged: !1,
      });
    }
    spawnObstacle() {
      if (this.obstacles.length >= 8) return;
      let e = [-4.5, 0, 4.5],
        t = e[Math.floor(Math.random() * e.length)],
        n = Math.random() < 0.55 ? `barrier` : `wreck`,
        r =
          n === `barrier`
            ? Zd(this.stripeTex, this.shadowTex)
            : Qd(this.shadowTex),
        i = -145;
      (r.position.set(t, 0, i),
        this.scene.add(r),
        this.obstacles.push({
          mesh: r,
          kind: n,
          x: t,
          z: i,
          halfW: n === `barrier` ? 1.55 : 1.05,
          halfD: n === `barrier` ? 0.45 : 2.1,
          hp: n === `barrier` ? 3 : 6,
        }));
    }
    spawnPickup() {
      if (this.pickups.length >= 4) return;
      let e = [-4.5, 0, 4.5],
        t = e[Math.floor(Math.random() * e.length)],
        n = this.hull < 75 || Math.random() < 0.5 ? `repair` : `ammo`,
        r = $d(n),
        i = -135;
      (r.position.set(t, 0, i),
        this.scene.add(r),
        this.pickups.push({ mesh: r, kind: n, x: t, z: i, spin: 0 }));
    }
    spawnBurst(e, t, n, r, i) {
      let a = 0;
      for (let o = 0; o < this.particles.length && a < i; o++) {
        let i = this.particles[o];
        i.active ||
          ((i.active = !0),
          i.pos.set(e, t, n),
          i.vel.set(
            (Math.random() - 0.5) * 15,
            3 + Math.random() * 8.5,
            (Math.random() - 0.5) * 12,
          ),
          (i.maxLife = 0.28 + Math.random() * 0.28),
          (i.life = i.maxLife),
          (i.scale = 0.75 + Math.random() * 0.85),
          i.mesh.material.color.setHex(r),
          i.mesh.position.copy(i.pos),
          i.mesh.scale.setScalar(i.scale),
          (i.mesh.visible = !0),
          a++);
      }
    }
    spawnBulletAtDirection(e, t, n) {
      let r = this.bullets.find((e) => !e.active);
      r &&
        ((this.muzzleToggle = !this.muzzleToggle),
        (this.muzzleToggle
          ? this.car.muzzleLeft
          : this.car.muzzleRight
        ).getWorldPosition(this._vecA),
        (r.active = !0),
        (r.heavy = t),
        (r.targetZombieId = n),
        r.pos.copy(this._vecA),
        r.vel.copy(e).multiplyScalar(t ? 132 : 118),
        (r.life = 1.35),
        r.mesh.material.color.setHex(t ? 0xf59e0b : 0xfef08a),
        r.mesh.scale.set(t ? 1.65 : 1.15, t ? 1.65 : 1.15, t ? 1.5 : 1.15),
        r.mesh.position.copy(r.pos),
        r.mesh.lookAt(this._vecC.copy(r.pos).add(r.vel)),
        (r.mesh.visible = !0));
    }
    fireWeapon(e) {
      (this.ammo <= 0 && !e && (this.ammo = 18),
        this.car.muzzleLeft.getWorldPosition(this._vecA));
      let t = this.lockedZombie ? this.lockedZombie.id : null,
        n = this.lockedZombie
          ? this._vecC.set(this.lockedZombie.x, 1.15, this.lockedZombie.z)
          : this.aimWorldPoint;
      if (
        (this._vecB.copy(n).sub(this._vecA),
        (this._vecB.y = G.clamp(this._vecB.y, -0.5, 0.5)),
        this._vecB.z > -1 && (this._vecB.z = -12),
        this._vecB.normalize(),
        e)
      ) {
        let e = [-0.26, -0.13, 0, 0.13, 0.26];
        for (let n = 0; n < e.length; n++) {
          let r = e[n],
            i = Math.cos(r),
            a = Math.sin(r),
            o = new q(
              this._vecB.x * i - this._vecB.z * a,
              this._vecB.y,
              this._vecB.x * a + this._vecB.z * i,
            ).normalize();
          this.spawnBulletAtDirection(o, !0, n === 2 ? t : null);
        }
        this.audio.playGunshot(!0);
      } else
        (this.spawnBulletAtDirection(this._vecB, !1, t),
          (this.heat = Math.min(92, this.heat + 2.1)),
          (this.overheated = !1),
          this.weatherMode === `zombie` &&
            (this.ammo = Math.max(0, this.ammo - 1)),
          this.audio.playGunshot(!1));
      ((this.muzzleTimer = 0.055),
        (this.car.muzzleLeft.visible = !0),
        (this.car.muzzleRight.visible = !0));
    }
    scheduleNextTick() {
      this.disposed ||
        (this.isSoftwareGl
          ? this.afterDraw(() => {
              this.disposed || this.tick();
            })
          : (this.frameId = requestAnimationFrame(() => this.tick())));
    }
    afterDraw(e) {
      let t = this.renderer.getContext();
      if (!t || typeof t.fenceSync != `function`) {
        this.frameId = window.setTimeout(e, 80);
        return;
      }
      let n = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
      t.flush();
      let r = () => {
        this.disposed ||
          ((n && t.getSyncParameter(n, t.SYNC_STATUS)) === t.UNSIGNALED
            ? (this.frameId = window.setTimeout(r, 5))
            : (n && t.deleteSync(n),
              (this.frameId = window.setTimeout(e, 80))));
      };
      this.frameId = window.setTimeout(r, 5);
    }
    tick() {
      if (this.disposed) return;
      let e = performance.now(),
        t = (e - this.lastTime) / 1e3;
      this.lastTime = e;
      let n = Math.min(Math.max(t, 0.001), 0.05);
      (this.phase === `title`
        ? this.updateTitleScene(n, e * 0.001)
        : this.phase === `playing`
          ? this.hitstopTimer > 0
            ? (this.hitstopTimer -= n)
            : this.updatePlaying(n, e * 0.001)
          : this.phase === `gameover` &&
            (this.updateEnvironmentAtmosphere(n, e * 0.001),
            this.audio.setEngineRunning(!1)),
        this.renderer.render(this.scene, this.camera),
        (this.hudEmitAccum += n),
        this.hudEmitAccum >= 0.05 &&
          ((this.hudEmitAccum = 0), this.emitHud(!1)),
        this.scheduleNextTick());
    }
    updateTitleScene(e, t) {
      if (
        (this.audio.setEngineRunning(!1),
        this.scrollWorld(24, e, t),
        (this.titleLightningCooldown -= e),
        this.titleLightningCooldown <= 0)
      ) {
        ((this.titleLightningCooldown = 3 + Math.random() * 3.5),
          (this.lightningFlash = 0.78));
        let e = af(
          (Math.random() - 0.5) * 42,
          36,
          -68 - Math.random() * 25,
          (Math.random() - 0.5) * 28,
          -68,
          0xc4b5fd,
        );
        (this.scene.add(e), this.activeBolts.push({ group: e, life: 0.25 }));
      }
      ((this.lightningFlash = G.damp(this.lightningFlash, 0, 14, e)),
        this.updateBolts(e),
        (this.carX = Math.sin(t * 0.55) * 2),
        this.car.root.position.set(this.carX, 0, 0),
        (this.car.bodyGroup.rotation.z = -Math.cos(t * 0.55) * 0.04),
        (this.car.turretPivot.rotation.y = Math.sin(t * 0.8) * 0.35),
        (this.car.ramBlockade.visible = !1),
        (this.car.gatlingPod.visible = !1),
        (this.wheelAngle += 24 * e * 1.6),
        this.car.wheels.forEach((e) => {
          e.rotation.x = -this.wheelAngle;
        }));
      let n = Math.sin(t * 0.32) * 3.1 + this.carX * 0.4,
        r = 3.75 + Math.sin(t * 0.48) * 0.3,
        i = 9.4 + Math.cos(t * 0.3) * 1;
      ((this.camera.position.x = G.damp(this.camera.position.x, n, 4, e)),
        (this.camera.position.y = G.damp(this.camera.position.y, r, 4, e)),
        (this.camera.position.z = G.damp(this.camera.position.z, i, 4, e)),
        this.camera.lookAt(this.carX * 0.5, 1.35, -14),
        this.updateEnvironmentAtmosphere(e, t));
    }
    updatePlaying(e, t) {
      let n = this.keys.has(`KeyA`) || this.keys.has(`ArrowLeft`),
        r = this.keys.has(`KeyD`) || this.keys.has(`ArrowRight`),
        i = this.keys.has(`KeyW`) || this.keys.has(`ArrowUp`),
        a = this.keys.has(`KeyS`) || this.keys.has(`ArrowDown`),
        o =
          (this.keys.has(`ShiftLeft`) || this.keys.has(`ShiftRight`)) &&
          this.boost > 4,
        s = (!!r - +!!n) * 16;
      ((this.carVx = G.damp(this.carVx, s, 11.5, e)),
        (this.carX = G.clamp(this.carX + this.carVx * e, -Rd, Rd)));
      let c = o && !a;
      this.boost = c
        ? Math.max(0, this.boost - 26 * e)
        : Math.min(this.maxBoost, this.boost + 10 * e);
      let l = c ? 65 : i ? 50 : a ? 22 : 38;
      if (
        ((this.forwardSpeed = G.damp(this.forwardSpeed, l, 5.5, e)),
        this.ramShieldTimer > 0 &&
          (this.ramShieldTimer = Math.max(0, this.ramShieldTimer - e)),
        this.gatlingTimer > 0 &&
          ((this.gatlingTimer = Math.max(0, this.gatlingTimer - e)),
          (this.car.gatlingBarrels.rotation.z += e * 24)),
        (this.car.ramBlockade.visible = this.ramShieldTimer > 0),
        (this.car.gatlingPod.visible = this.gatlingTimer > 0),
        (this.car.root.position.x = this.carX),
        (this.car.bodyGroup.rotation.z = G.damp(
          this.car.bodyGroup.rotation.z,
          -this.carVx * 0.0085,
          12,
          e,
        )),
        (this.car.bodyGroup.rotation.y = G.damp(
          this.car.bodyGroup.rotation.y,
          -this.carVx * 0.011,
          10,
          e,
        )),
        (this.car.boostFlameLeft.visible = c),
        (this.car.boostFlameRight.visible = c),
        c)
      ) {
        let e = 0.85 + Math.random() * 0.45;
        (this.car.boostFlameLeft.scale.set(1, e, 1),
          this.car.boostFlameRight.scale.set(1, e, 1));
      }
      ((this.wheelAngle += this.forwardSpeed * e * 1.7),
        this.car.wheels.forEach((t, n) => {
          ((t.rotation.x = -this.wheelAngle),
            n < 2 &&
              (t.rotation.y = G.damp(t.rotation.y, -this.carVx * 0.02, 12, e)));
        }),
        (this.modeTimer -= e),
        this.weatherMode === `day`
          ? (this.modeTimer <= 2.3 && this.modeTimer > 0
              ? ((this.preStormProgress = G.clamp(
                  (2.3 - this.modeTimer) / 2.3,
                  0,
                  1,
                )),
                (this.sirenActive = !0),
                this.banner !== `storm_incoming` &&
                  ((this.banner = `storm_incoming`), (this.bannerTimer = 2.3)))
              : ((this.preStormProgress = 0), (this.sirenActive = !1)),
            this.modeTimer <= 0 && this.triggerLightningTransition(`zombie`))
          : ((this.preStormProgress = 0),
            (this.sirenActive = this.modeTimer > 11.5),
            this.modeTimer <= 0 && this.triggerLightningTransition(`day`)));
      let u =
        this.weatherMode === `day`
          ? this.preStormProgress
          : this.sirenActive
            ? 0.65
            : 0.12 * this.stormBlend;
      if (
        (this.audio.setEngineRunning(
          !0,
          (this.forwardSpeed - 20) / 45,
          c,
          this.stormBlend,
          u,
          t,
        ),
        this.bannerTimer > 0 &&
          ((this.bannerTimer -= e),
          this.bannerTimer <= 0 && (this.banner = `none`)),
        this.splatterIntensity > 0 &&
          (this.splatterIntensity = Math.max(
            0,
            this.splatterIntensity - e * 0.72,
          )),
        this.weatherMode === `zombie`
          ? ((this.flickerCooldown -= e),
            this.flickerCooldown <= 0 &&
              ((this.flickerDipTimer = 0.09 + Math.random() * 0.08),
              (this.flickerCooldown = 3.2 + Math.random() * 4.5),
              this.audio.playElectricalBuzz()),
            this.flickerDipTimer > 0
              ? ((this.flickerDipTimer -= e),
                (this.headlightFlicker = 0.14 + Math.random() * 0.18))
              : (this.headlightFlicker = G.damp(
                  this.headlightFlicker,
                  1,
                  22,
                  e,
                )))
          : (this.headlightFlicker = 1),
        this.strobeSequence.length > 0
          ? ((this.strobeSequence[0] -= e),
            this.strobeSequence[0] <= 0 &&
              (this.strobeSequence.shift(),
              (this.lightningFlash =
                this.strobeSequence.length > 0 ? 0.94 : 0)))
          : (this.lightningFlash = G.damp(this.lightningFlash, 0, 14, e)),
        this.weatherMode === `zombie` &&
          Math.random() < e * 0.32 &&
          this.lightningFlash < 0.1)
      ) {
        this.lightningFlash = 0.75;
        let e = af(
          (Math.random() - 0.5) * 46,
          36,
          -58 - Math.random() * 48,
          (Math.random() - 0.5) * 34,
          -58 - Math.random() * 48,
          0xc4b5fd,
        );
        (this.scene.add(e), this.activeBolts.push({ group: e, life: 0.24 }));
      }
      let d = this.overheated ? 28 : 42;
      ((this.heat = Math.max(0, this.heat - d * e)),
        this.overheated && this.heat <= 22 && (this.overheated = !1),
        this.weatherMode === `day` &&
          (this.ammo = Math.min(this.maxAmmo, this.ammo + 12 * e)),
        this.updateTurretAim(e, t),
        this.muzzleTimer > 0 &&
          ((this.muzzleTimer -= e),
          this.muzzleTimer <= 0 &&
            ((this.car.muzzleLeft.visible = !1),
            (this.car.muzzleRight.visible = !1))),
        (this.fireCooldown -= e));
      let f = this.gatlingTimer > 0,
        p = this.pointerDown || this.keys.has(`Space`),
        m = this.targetLocked;
      if (
        ((p || m) &&
          this.fireCooldown <= 0 &&
          ((this.fireCooldown = f ? 0.085 : 0.095), this.fireWeapon(f)),
        this.scrollWorld(this.forwardSpeed, e, t),
        (this.distanceMeters += this.forwardSpeed * e),
        (this.score += this.forwardSpeed * e * 0.9),
        this.comboTimer > 0 &&
          ((this.comboTimer -= e), this.comboTimer <= 0 && (this.combo = 1)),
        (this.obstacleSpawnTimer -= e),
        this.obstacleSpawnTimer <= 0 &&
          (this.spawnObstacle(),
          (this.obstacleSpawnTimer =
            this.weatherMode === `day`
              ? 1.25 + Math.random() * 1.1
              : 2.8 + Math.random() * 1.8)),
        (this.pickupSpawnTimer -= e),
        this.pickupSpawnTimer <= 0 &&
          (this.spawnPickup(),
          (this.pickupSpawnTimer = 5.2 + Math.random() * 3.5)),
        this.weatherMode === `zombie` &&
          ((this.zombieSpawnTimer -= e), this.zombieSpawnTimer <= 0))
      ) {
        let e =
            1 +
            +(Math.random() < 0.65) +
            +(Math.random() < 0.4) +
            +(Math.random() < 0.15),
          t = (Math.random() - 0.5) * 11,
          n = -116 - Math.random() * 24;
        for (let r = 0; r < e; r++)
          this.spawnZombie(
            n - r * (2.5 + Math.random() * 2),
            t + (Math.random() - 0.5) * 4,
          );
        let r = Math.max(0.14, 0.36 - this.stormsSurvived * 0.04);
        this.zombieSpawnTimer = r + Math.random() * 0.3;
      }
      (this.updateBullets(e),
        this.updateZombies(e, c),
        this.updateObstacles(e, c),
        this.updatePickups(e),
        this.updateParticles(e),
        this.updateBolts(e),
        this.updateEnvironmentAtmosphere(e, t));
      let h = G.clamp(54 + (this.forwardSpeed - 30) * 0.36, 54, 68);
      ((this.camera.fov = G.damp(this.camera.fov, h, 6, e)),
        this.camera.updateProjectionMatrix(),
        (this.cameraShake = Math.max(0, this.cameraShake - e * 2.4)));
      let g = (Math.random() - 0.5) * this.cameraShake * 0.78,
        _ = (Math.random() - 0.5) * this.cameraShake * 0.58;
      ((this.camera.position.x =
        G.damp(this.camera.position.x, this.carX * 0.72, 7.5, e) + g),
        (this.camera.position.y =
          G.damp(this.camera.position.y, 4.75, 7.5, e) + _),
        (this.camera.position.z = G.damp(this.camera.position.z, 10.6, 7.5, e)),
        this.camera.lookAt(this.carX * 0.55, 1.35, -18),
        this.score > this.bestScore &&
          this.bestScore > 0 &&
          (this.isNewRecord = !0));
    }
    updateTurretAim(e, t) {
      if (this.hasPointerMoved) {
        this.raycaster.setFromCamera(this.pointerNDC, this.camera);
        let e = this.raycaster.ray.intersectPlane(this.aimPlane, this._vecA);
        if (e && e.z < -2.5)
          ((this.aimWorldPoint.x = G.clamp(e.x, -16, 16)),
            (this.aimWorldPoint.y = 1.1),
            (this.aimWorldPoint.z = G.clamp(e.z, -110, -4)));
        else {
          let e = this.raycaster.ray.direction;
          ((this.aimWorldPoint.x = G.clamp(
            this.raycaster.ray.origin.x + e.x * 95,
            -16,
            16,
          )),
            (this.aimWorldPoint.y = 1.1),
            (this.aimWorldPoint.z = G.clamp(
              this.raycaster.ray.origin.z + e.z * 95,
              -110,
              -16,
            )));
        }
      } else this.aimWorldPoint.set(this.carX, 1.1, -34);
      let n = Math.max(0.6, this.camera.aspect || 1.6),
        r = null,
        i = 1 / 0;
      for (let e = 0; e < this.zombies.length; e++) {
        let t = this.zombies[e];
        if (((t.rig.lockRing.visible = !1), t.z > -1 || t.z < -120)) continue;
        let a = this.gatlingTimer > 0,
          o = Math.abs(t.z);
        if (!a) {
          if (this.hasPointerMoved) {
            if (
              (this._vecC.set(t.x, 1.2, t.z).project(this.camera),
              this._vecC.z > -1 && this._vecC.z < 1)
            ) {
              let e = (this._vecC.x - this.pointerNDC.x) * n,
                r = this._vecC.y - this.pointerNDC.y,
                i = Math.hypot(e, r);
              i < 0.22 && ((a = !0), (o = i * 30 + Math.abs(t.z) * 0.08));
            }
            if (!a) {
              let e = Math.abs(t.x - this.aimWorldPoint.x),
                n = Math.abs(t.z - this.aimWorldPoint.z),
                r = Math.abs(
                  t.x -
                    G.lerp(
                      this.carX,
                      this.aimWorldPoint.x,
                      G.clamp(
                        Math.abs(t.z) /
                          Math.max(5, Math.abs(this.aimWorldPoint.z)),
                        0,
                        1.4,
                      ),
                    ),
                );
              ((e < 4.8 && n < 20) || r < 3.4) &&
                ((a = !0), (o = Math.min(e, r) * 2.2 + n * 0.35));
            }
          } else {
            let e = Math.abs(t.x - this.carX);
            e < 4.8 &&
              t.z > -95 &&
              ((a = !0), (o = e * 2 + Math.abs(t.z) * 0.25));
          }
        }
        a && o < i && ((i = o), (r = t));
      }
      ((this.lockedZombie = r),
        (this.targetLocked = r !== null),
        r &&
          ((r.rig.lockRing.visible = !0), (r.rig.lockRing.rotation.z = t * 4)),
        (this.aimRing.visible = this.phase === `playing`),
        this.aimRing.position.set(
          r ? r.x : this.aimWorldPoint.x,
          0.06,
          r ? r.z : this.aimWorldPoint.z,
        ),
        this.aimRing.material.color.setHex(
          this.targetLocked
            ? 0xef4444
            : this.gatlingTimer > 0
              ? 0xf59e0b
              : 0xfbbf24,
        ));
      let a = r ? r.x : this.aimWorldPoint.x,
        o = r ? r.z : this.aimWorldPoint.z,
        s = a - this.carX,
        c = o - 0.16,
        l = Math.atan2(-s, -c);
      this.car.turretPivot.rotation.y = G.damp(
        this.car.turretPivot.rotation.y,
        l - this.car.bodyGroup.rotation.y,
        24,
        e,
      );
    }
    scrollWorld(e, t, n) {
      let r = (e * t) / 40;
      ((this.roadAlbedo.offset.y -= r),
        (this.roadRoughness.offset.y = this.roadAlbedo.offset.y),
        (this.roadBump.offset.y = this.roadAlbedo.offset.y));
      let i = (e * t) / 20;
      ((this.terrainAlbedo.offset.y -= i),
        (this.terrainBump.offset.y = this.terrainAlbedo.offset.y));
      let a = 0.08 + this.stormBlend * 0.24;
      for (let r = 0; r < 340; r++) {
        let i = this.grassData[r];
        ((i.z += e * t),
          i.z > 23 && (i.z -= 198),
          this._dummy.position.set(i.x, -0.02, i.z),
          this._dummy.rotation.set(
            Math.sin(n * 4.5 + i.phase) * a,
            i.rotY,
            Math.cos(n * 3.8 + i.phase) * a * 0.7,
          ),
          this._dummy.scale.setScalar(i.scale),
          this._dummy.updateMatrix(),
          this.grassMesh.setMatrixAt(r, this._dummy.matrix));
      }
      this.grassMesh.instanceMatrix.needsUpdate = !0;
      let o = this.stormBlend > 0.08;
      for (let n = 0; n < this.fogPatches.length; n++) {
        let r = this.fogPatches[n];
        ((r.z += e * 0.72 * t),
          (r.x += r.driftVx * t),
          r.z > 18 && ((r.z -= 148), (r.x = (Math.random() - 0.5) * 26)),
          (r.mesh.visible = o),
          o &&
            (r.mesh.position.set(r.x, r.y, r.z),
            (r.mesh.material.opacity = Math.min(
              0.45,
              this.stormBlend * 0.42,
            ))));
      }
      for (let n = 0; n < this.sceneryTrees.length; n++) {
        let r = this.sceneryTrees[n];
        ((r.position.z += e * t), r.position.z > 24 && (r.position.z -= 208));
      }
      for (let n = 0; n < this.guardPosts.length; n++) {
        let r = this.guardPosts[n];
        ((r.position.z += e * t), r.position.z > 24 && (r.position.z -= 204));
      }
      for (let n = 0; n < this.streetLamps.length; n++) {
        let r = this.streetLamps[n];
        ((r.group.position.z += e * t),
          r.group.position.z > 24 && (r.group.position.z -= 200));
      }
      for (let n = 0; n < this.gantries.length; n++) {
        let r = this.gantries[n];
        ((r.group.position.z += e * t),
          r.group.position.z > 24 && (r.group.position.z -= 210));
      }
      if (this.stormBlend > 0.12) {
        ((this.rainLines.visible = !0),
          (this.rainLines.material.opacity = Math.min(
            0.6,
            this.stormBlend * 0.62,
          )));
        for (let n = 0; n < 260; n++) {
          let r = n * 6;
          if (
            ((this.rainPositions[r + 1] -= 44 * t),
            (this.rainPositions[r + 2] += (e * 0.85 + 15) * t),
            (this.rainPositions[r + 4] = this.rainPositions[r + 1] - 1.6),
            (this.rainPositions[r + 5] = this.rainPositions[r + 2] + 0.65),
            this.rainPositions[r + 1] < 0 || this.rainPositions[r + 2] > 16)
          ) {
            let e = (Math.random() - 0.5) * 46,
              t = 18 + Math.random() * 10,
              n = -78 + Math.random() * 64;
            ((this.rainPositions[r] = e),
              (this.rainPositions[r + 1] = t),
              (this.rainPositions[r + 2] = n),
              (this.rainPositions[r + 3] = e - 0.18),
              (this.rainPositions[r + 4] = t - 1.6),
              (this.rainPositions[r + 5] = n + 0.65));
          }
        }
        this.rainLines.geometry.attributes.position.needsUpdate = !0;
      } else this.rainLines.visible = !1;
    }
    updateBullets(e) {
      for (let t = 0; t < this.bullets.length; t++) {
        let n = this.bullets[t];
        if (!n.active) continue;
        if (n.targetZombieId !== null) {
          let e = this.zombies.find((e) => e.id === n.targetZombieId);
          if (e && e.z < n.pos.z + 2.5) {
            let t = n.vel.length() || 118;
            (this._vecC
              .set(e.x - n.pos.x, 1.15 - n.pos.y, e.z - n.pos.z)
              .normalize(),
              n.vel.copy(this._vecC).multiplyScalar(t));
          }
        }
        let r = n.pos.x,
          i = n.pos.z;
        if (
          (n.pos.addScaledVector(n.vel, e),
          n.mesh.position.copy(n.pos),
          n.mesh.lookAt(this._vecC.copy(n.pos).add(n.vel)),
          (n.life -= e),
          n.life <= 0 || n.pos.z < -135)
        ) {
          ((n.active = !1), (n.mesh.visible = !1));
          continue;
        }
        let a = n.pos.x - r,
          o = n.pos.z - i,
          s = a * a + o * o,
          c = Math.min(i, n.pos.z) - 2.4,
          l = Math.max(i, n.pos.z) + 2.4,
          u = !1;
        for (let e = this.zombies.length - 1; e >= 0; e--) {
          let t = this.zombies[e];
          if (t.z < c || t.z > l) continue;
          let d =
              (t.archetype === `brute` ? 1.45 : 1.15) + (n.heavy ? 0.65 : 0.25),
            f = n.pos.x,
            p = n.pos.z;
          if (s > 1e-4) {
            let e = G.clamp(((t.x - r) * a + (t.z - i) * o) / s, 0, 1);
            ((f = r + a * e), (p = i + o * e));
          }
          if (Math.abs(f - t.x) < d && Math.abs(p - t.z) < 2.4) {
            ((t.hp -= n.heavy ? 3 : 1),
              (t.hitFlashTimer = 0.08),
              t.rig.hitFlashMat.emissive.setHex(0xffffff),
              (t.rig.hitFlashMat.emissiveIntensity = 1.6),
              this.spawnBurst(t.x, 1.2, t.z, 0x991b1b, 6),
              t.hp <= 0
                ? this.killZombie(e, t, !0)
                : this.audio.playZombieHit(!1),
              (u = !0));
            break;
          }
        }
        if (u) ((n.active = !1), (n.mesh.visible = !1));
        else if (n.targetZombieId === null)
          for (let e = this.obstacles.length - 1; e >= 0; e--) {
            let t = this.obstacles[e];
            if (
              Math.abs(n.pos.x - t.x) < t.halfW &&
              Math.abs(n.pos.z - t.z) < t.halfD + 0.8
            ) {
              ((t.hp -= n.heavy ? 3 : 1),
                this.spawnBurst(n.pos.x, 0.8, n.pos.z, 0xfbbf24, 4),
                t.hp <= 0 &&
                  (this.spawnBurst(t.x, 0.9, t.z, 0xf97316, 14),
                  this.scene.remove(t.mesh),
                  this.obstacles.splice(e, 1),
                  (this.score += 60)),
                (n.active = !1),
                (n.mesh.visible = !1));
              break;
            }
          }
      }
    }
    killZombie(e, t, n) {
      (this.audio.playZombieHit(!0),
        this.spawnBurst(
          t.x,
          1.15,
          t.z,
          t.archetype === `brute` ? 0xf59e0b : 8330525,
          t.archetype === `brute` ? 16 : 11,
        ),
        this.lockedZombie &&
          this.lockedZombie.id === t.id &&
          (this.lockedZombie = null),
        this.scene.remove(t.rig.root),
        this.zombies.splice(e, 1),
        (this.zombiesKilled += 1),
        (this.combo = Math.min(12, this.combo + 1)),
        (this.comboTimer = 3.2));
      let r =
        t.archetype === `brute`
          ? 240
          : t.archetype === `lunger`
            ? 180
            : t.archetype === `sprinter`
              ? 140
              : 100;
      ((this.score += r * this.combo),
        t.archetype === `brute` &&
          ((this.hitstopTimer = 0.035),
          (this.cameraShake = Math.max(this.cameraShake, 0.25))),
        n &&
          Math.random() < 0.34 &&
          (this.ammo = Math.min(this.maxAmmo, this.ammo + 4)));
    }
    updateZombies(e, t) {
      let n = this.ramShieldTimer > 0;
      for (let r = this.zombies.length - 1; r >= 0; r--) {
        let i = this.zombies[r];
        if (
          ((i.z += (this.forwardSpeed + i.speed) * e), i.archetype === `lunger`)
        ) {
          let t = this.carX - i.x;
          ((i.x = G.clamp(i.x + Math.sign(t) * 5.2 * e, -Rd, Rd)),
            !i.lunged &&
              i.z > -14 &&
              ((i.lunged = !0), this.audio.playLungerScreech()));
        } else if (i.archetype === `sprinter`) {
          let t = this.carX - i.x;
          i.x = G.clamp(i.x + Math.sign(t) * 3.3 * e, -Rd, Rd);
        } else if (i.archetype === `shambler`) {
          let t = this.carX - i.x;
          i.x = G.clamp(i.x + Math.sign(t) * 1.15 * e, -Rd, Rd);
        }
        let a = 0;
        if (i.archetype === `lunger` && i.z > -12 && i.z < 0) {
          let e = (i.z + 12) / 12;
          a = Math.sin(e * Math.PI) * 1.45;
        }
        (i.rig.root.position.set(i.x, a, i.z),
          (i.animPhase +=
            e *
            (i.archetype === `lunger`
              ? 17
              : i.archetype === `sprinter`
                ? 14
                : 8)));
        let o = Math.sin(i.animPhase);
        ((i.rig.leftLeg.rotation.x = o * 0.65),
          (i.rig.rightLeg.rotation.x = -o * 0.65),
          (i.rig.torso.rotation.z = Math.cos(i.animPhase * 0.5) * 0.09),
          (i.rig.leftArm.rotation.x = -Math.PI / 2.3 + o * 0.18),
          (i.rig.rightArm.rotation.x = -Math.PI / 2.3 - o * 0.18),
          i.hitFlashTimer > 0 &&
            ((i.hitFlashTimer -= e),
            i.hitFlashTimer <= 0 &&
              (i.rig.hitFlashMat.emissive.setHex(0),
              (i.rig.hitFlashMat.emissiveIntensity = 0))));
        let s = n ? 2.15 : i.archetype === `brute` ? 1.5 : 1.25,
          c = n ? 3.25 : 2.55;
        if (Math.abs(i.x - this.carX) < s && Math.abs(i.z) < c) {
          if (n || (t && i.archetype !== `brute`)) {
            (this.audio.playRamSmash(),
              (this.splatterIntensity = Math.min(
                1,
                this.splatterIntensity + 0.45,
              )),
              this.killZombie(r, i, !1),
              (this.cameraShake = Math.max(this.cameraShake, 0.22)));
            continue;
          }
          {
            let e =
              i.archetype === `brute` ? 22 : i.archetype === `lunger` ? 14 : 11;
            ((this.splatterIntensity = 0.95),
              this.damageCar(e),
              this.killZombie(r, i, !1),
              (this.combo = 1));
            continue;
          }
        }
        i.z > 18 && (this.scene.remove(i.rig.root), this.zombies.splice(r, 1));
      }
    }
    updateObstacles(e, t) {
      let n = this.ramShieldTimer > 0;
      for (let r = this.obstacles.length - 1; r >= 0; r--) {
        let i = this.obstacles[r];
        ((i.z += this.forwardSpeed * e), (i.mesh.position.z = i.z));
        let a = i.halfW + (n ? 1.4 : 0.85),
          o = i.halfD + (n ? 2.85 : 2.15);
        if (Math.abs(i.x - this.carX) < a && Math.abs(i.z) < o) {
          if (n) {
            (this.audio.playRamSmash(),
              this.spawnBurst(i.x, 1, i.z, 3718648, 16),
              this.scene.remove(i.mesh),
              this.obstacles.splice(r, 1),
              (this.score += 120),
              (this.cameraShake = Math.max(this.cameraShake, 0.24)));
            continue;
          }
          let e = i.kind === `wreck` ? 20 : 12;
          (this.damageCar(t ? Math.floor(e * 0.6) : e),
            this.spawnBurst(i.x, 1, i.z, 0xf97316, 14),
            this.scene.remove(i.mesh),
            this.obstacles.splice(r, 1));
        } else
          i.z > 20 && (this.scene.remove(i.mesh), this.obstacles.splice(r, 1));
      }
    }
    updatePickups(e) {
      for (let t = this.pickups.length - 1; t >= 0; t--) {
        let n = this.pickups[t];
        ((n.z += this.forwardSpeed * e),
          (n.spin += e * 2.4),
          n.mesh.position.set(n.x, Math.sin(n.spin * 1.4) * 0.16, n.z),
          (n.mesh.rotation.y = n.spin),
          Math.abs(n.x - this.carX) < 1.85 && Math.abs(n.z) < 2.7
            ? (n.kind === `repair`
                ? ((this.hull = Math.min(this.maxHull, this.hull + 24)),
                  (this.boost = Math.min(this.maxBoost, this.boost + 35)),
                  this.audio.playPickup(`repair`),
                  this.spawnBurst(n.x, 1, n.z, 1096065, 10))
                : ((this.ammo = this.maxAmmo),
                  (this.heat = 0),
                  (this.overheated = !1),
                  (this.boost = Math.min(this.maxBoost, this.boost + 30)),
                  this.audio.playPickup(`ammo`),
                  this.spawnBurst(n.x, 1, n.z, 0xf59e0b, 10)),
              (this.score += 125),
              this.scene.remove(n.mesh),
              this.pickups.splice(t, 1))
            : n.z > 18 &&
              (this.scene.remove(n.mesh), this.pickups.splice(t, 1)));
      }
    }
    updateParticles(e) {
      for (let t = 0; t < this.particles.length; t++) {
        let n = this.particles[t];
        n.active &&
          ((n.vel.y -= 24 * e),
          n.pos.addScaledVector(n.vel, e),
          (n.life -= e),
          n.life <= 0 || n.pos.y < 0
            ? ((n.active = !1), (n.mesh.visible = !1))
            : (n.mesh.position.copy(n.pos),
              n.mesh.scale.setScalar(n.scale * (n.life / n.maxLife))));
      }
    }
    updateBolts(e) {
      for (let t = this.activeBolts.length - 1; t >= 0; t--) {
        let n = this.activeBolts[t];
        ((n.life -= e),
          n.life <= 0 &&
            (this.scene.remove(n.group), this.activeBolts.splice(t, 1)));
      }
    }
    damageCar(e) {
      if (
        ((this.hull = Math.max(0, this.hull - e)),
        this.audio.playCrash(),
        (this.cameraShake = Math.max(this.cameraShake, 0.58)),
        (this.hitstopTimer = 0.035),
        this.hull <= 0)
      ) {
        ((this.phase = `gameover`),
          (this.pointerDown = !1),
          this.keys.clear(),
          this.audio.setEngineRunning(!1));
        let e = gf(this.score, this.distanceMeters / 1e3, this.zombiesKilled);
        ((this.bestScore = e.bestScore), this.emitHud(!0));
      }
    }
    updateEnvironmentAtmosphere(e, t) {
      let n = this.phase === `title`,
        r = n
          ? 0.78
          : this.weatherMode === `zombie`
            ? 1
            : this.preStormProgress * 0.62;
      this.stormBlend = G.damp(this.stormBlend, r, 3.2, e);
      let i = n ? kd : Cd,
        a = n ? Ad : wd;
      (this._colorA.copy(i).lerp(Dd, this.stormBlend),
        this._colorB.copy(a).lerp(Od, this.stormBlend),
        this.lightningFlash > 0.01 &&
          this._colorB.lerp(jd, this.lightningFlash * 0.6),
        this.scene.background.copy(this._colorB),
        this.fog.color.copy(this._colorB),
        this._colorC.copy(Td).lerp(Ed, this.stormBlend),
        this.sky.update({
          zenith: this._colorA,
          horizon: this._colorB,
          cloudColor: this._colorC,
          storm: this.stormBlend,
          flash: this.lightningFlash,
          time: t,
          cameraPos: this.camera.position,
        }),
        (this.roadMat.envMapIntensity = G.lerp(0.1, 0.65, this.stormBlend)),
        (this.scene.environmentIntensity = G.lerp(0.55, 0.16, this.stormBlend)),
        (this.fog.density = G.lerp(0.0072, 0.0195, this.stormBlend)),
        this.sunLight.color.copy(Md).lerp(Nd, this.stormBlend),
        (this.sunLight.intensity =
          G.lerp(2.1, 0.45, this.stormBlend) + this.lightningFlash * 4.4),
        this.hemiLight.color.copy(Pd).lerp(Fd, this.stormBlend),
        this.hemiLight.groundColor.copy(Id).lerp(Ld, this.stormBlend),
        (this.hemiLight.intensity = G.lerp(0.86, 0.4, this.stormBlend)),
        (this.lightningLight.intensity = this.lightningFlash * 30));
      for (let e = 0; e < this.streetLamps.length; e++) {
        let n = this.streetLamps[e],
          r =
            Math.sin(t * 19 + n.basePhase) * Math.sin(t * 7 + n.basePhase) >
            -0.35
              ? 1
              : 0.14;
        n.bulbMat.emissiveIntensity = (0.1 + this.stormBlend * 1.9) * r;
      }
      let o = this.stormBlend * this.headlightFlicker;
      ((this.car.headlightLeft.intensity = o * 48),
        (this.car.headlightRight.intensity = o * 48),
        (this.car.headlightLensMat.emissiveIntensity = 0.45 + o * 2.2));
      let s = Math.max(0, (o - 0.15) * 0.3);
      ((this.car.headlightBeamLeft.material.opacity = s),
        (this.car.headlightBeamLeft.visible = s > 0.01),
        (this.car.headlightBeamRight.visible = s > 0.01));
    }
    emitHud(e) {
      if (this.disposed && !e) return;
      let t =
        this.phase === `playing` &&
        (this.keys.has(`ShiftLeft`) || this.keys.has(`ShiftRight`)) &&
        this.boost > 4;
      this.onHudUpdate({
        phase: this.phase,
        weatherMode: this.weatherMode,
        stormBlend: this.stormBlend,
        preStormProgress: this.preStormProgress,
        hull: Math.ceil(this.hull),
        maxHull: this.maxHull,
        boost: Math.round(this.boost),
        maxBoost: this.maxBoost,
        ammo: Math.ceil(this.ammo),
        maxAmmo: this.maxAmmo,
        overheated: this.overheated,
        heat: Math.round(this.heat),
        speedKmh: Math.round(this.forwardSpeed * 3.6),
        score: Math.floor(this.score),
        bestScore: Math.max(this.bestScore, Math.floor(this.score)),
        distanceKm: Number((this.distanceMeters / 1e3).toFixed(2)),
        zombiesKilled: this.zombiesKilled,
        stormsSurvived: this.stormsSurvived,
        combo: this.combo,
        comboTimer: G.clamp(this.comboTimer / 3.2, 0, 1),
        banner: this.banner,
        bannerAlpha:
          this.bannerTimer > 0 ? Math.min(1, this.bannerTimer * 1.4) : 0,
        isNewRecord: this.isNewRecord,
        muted: this.audio.isMuted(),
        isBoosting: t,
        lightningFlash: this.lightningFlash,
        ramShieldTimer: Number(this.ramShieldTimer.toFixed(1)),
        gatlingTimer: Number(this.gatlingTimer.toFixed(1)),
        targetLocked: this.targetLocked,
        splatterIntensity: this.splatterIntensity,
        headlightFlicker: this.headlightFlicker,
        sirenActive: this.sirenActive,
        webglUnavailable: this.webglUnavailable,
      });
    }
    dispose() {
      ((this.disposed = !0),
        cancelAnimationFrame(this.frameId),
        clearTimeout(this.frameId),
        window.removeEventListener(`resize`, this.handleResize),
        window.removeEventListener(`keydown`, this.handleKeyDown),
        window.removeEventListener(`keyup`, this.handleKeyUp),
        window.removeEventListener(`blur`, this.handleBlur),
        window.removeEventListener(`pointermove`, this.handlePointerMove),
        window.removeEventListener(`pointerdown`, this.handlePointerDown),
        window.removeEventListener(`pointerup`, this.handlePointerUp),
        this.audio.dispose(),
        this.renderer &&
          (this.renderer.domElement.removeEventListener(
            `webglcontextlost`,
            this.handleContextLost,
          ),
          this.renderer.domElement.removeEventListener(
            `webglcontextrestored`,
            this.handleContextRestored,
          ),
          this.scene?.traverse((e) => {
            let t = e;
            (t.geometry && t.geometry.dispose(),
              t.material &&
                (Array.isArray(t.material)
                  ? t.material.forEach((e) => e.dispose())
                  : t.material.dispose()));
          }),
          this.roadAlbedo?.dispose(),
          this.roadRoughness?.dispose(),
          this.roadBump?.dispose(),
          this.terrainAlbedo?.dispose(),
          this.terrainBump?.dispose(),
          this.stripeTex?.dispose(),
          this.gantryTex?.dispose(),
          this.fogPatchTex?.dispose(),
          this.shadowTex?.dispose(),
          this.renderer.dispose(),
          this.renderer.domElement.parentNode === this.container &&
            this.container.removeChild(this.renderer.domElement)));
    }
  },
  vf = {
    phase: `title`,
    weatherMode: `day`,
    stormBlend: 0,
    preStormProgress: 0,
    hull: 100,
    maxHull: 100,
    boost: 100,
    maxBoost: 100,
    ammo: 80,
    maxAmmo: 80,
    overheated: !1,
    heat: 0,
    speedKmh: 0,
    score: 0,
    bestScore: 0,
    distanceKm: 0,
    zombiesKilled: 0,
    stormsSurvived: 0,
    combo: 1,
    comboTimer: 0,
    banner: `none`,
    bannerAlpha: 0,
    isNewRecord: !1,
    muted: !1,
    isBoosting: !1,
    lightningFlash: 0,
    ramShieldTimer: 0,
    gatlingTimer: 0,
    targetLocked: !1,
    splatterIntensity: 0,
    headlightFlicker: 1,
    sirenActive: !1,
    webglUnavailable: !1,
  };
