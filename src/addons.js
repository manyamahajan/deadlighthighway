// ===================== Deadlight Highway — extended graphics & gameplay modules =====================
var DL_FSVERT = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`,
  DL_PREFILTER = `
  uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold; uniform float uKnee;
  varying vec2 vUv;
  void main() {
    vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
    c += texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
    c += texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
    c += texture2D(tSrc, vUv + uTexel).rgb;
    c = min(c * 0.25, vec3(24.0));
    float br = max(c.r, max(c.g, c.b));
    float soft = clamp(br - uThreshold + uKnee, 0.0, 2.0 * uKnee);
    soft = soft * soft / (4.0 * uKnee + 1e-4);
    float contrib = max(soft, br - uThreshold) / max(br, 1e-4);
    gl_FragColor = vec4(c * contrib, 1.0);
  }
`,
  DL_DOWN = `
  uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
  void main() {
    vec3 s = texture2D(tSrc, vUv).rgb * 4.0;
    s += texture2D(tSrc, vUv - uTexel).rgb;
    s += texture2D(tSrc, vUv + uTexel).rgb;
    s += texture2D(tSrc, vUv + vec2(uTexel.x, -uTexel.y)).rgb;
    s += texture2D(tSrc, vUv - vec2(uTexel.x, -uTexel.y)).rgb;
    gl_FragColor = vec4(s / 8.0, 1.0);
  }
`,
  DL_UP = `
  uniform sampler2D tSrc; uniform sampler2D tCur; uniform vec2 uTexel; uniform float uScatter; varying vec2 vUv;
  void main() {
    vec2 o = uTexel;
    vec3 s = texture2D(tSrc, vUv + vec2(-o.x * 2.0, 0.0)).rgb;
    s += texture2D(tSrc, vUv + vec2(-o.x, o.y)).rgb * 2.0;
    s += texture2D(tSrc, vUv + vec2(0.0, o.y * 2.0)).rgb;
    s += texture2D(tSrc, vUv + vec2(o.x, o.y)).rgb * 2.0;
    s += texture2D(tSrc, vUv + vec2(o.x * 2.0, 0.0)).rgb;
    s += texture2D(tSrc, vUv + vec2(o.x, -o.y)).rgb * 2.0;
    s += texture2D(tSrc, vUv + vec2(0.0, -o.y * 2.0)).rgb;
    s += texture2D(tSrc, vUv + vec2(-o.x, -o.y)).rgb * 2.0;
    gl_FragColor = vec4(s / 12.0 * uScatter + texture2D(tCur, vUv).rgb, 1.0);
  }
`,
  DL_COMPOSITE = `
  uniform sampler2D tScene; uniform sampler2D tBloom;
  uniform float uBloom; uniform float uTime; uniform vec2 uRes;
  uniform float uRain; uniform float uSpeed; uniform float uAberr; uniform float uZoom;
  uniform vec3 uTint; uniform float uTintAmt;
  varying vec2 vUv;

  float h21(vec2 p) { p = fract(p * vec2(233.34, 851.73)); p += dot(p, p + 23.45); return fract(p.x * p.y); }

  // Water on the lens: beads that bloom and evaporate, plus runnels that slide down the glass.
  vec3 lensRain(vec2 uv) {
    float asp = uRes.x / uRes.y;
    vec3 acc = vec3(0.0);
    for (int L = 0; L < 2; L++) {
      float sc = L == 0 ? 8.0 : 15.0;
      vec2 g = vec2(uv.x * asp, uv.y) * sc;
      vec2 id = floor(g);
      vec2 f = fract(g) - 0.5;
      float h = h21(id + float(L) * 13.7);
      float life = fract(uTime * (0.08 + h * 0.12) + h * 7.0);
      float alive = smoothstep(0.0, 0.06, life) * smoothstep(1.0, 0.55, life) * step(L == 0 ? 0.8 : 0.86, h);
      vec2 c = (vec2(h21(id + 1.3), h21(id + 5.1)) - 0.5) * 0.55;
      float rad = 0.1 + 0.2 * h21(id + 9.4);
      vec2 dv = f - c;
      float d = length(dv);
      float m = smoothstep(rad, rad * 0.2, d) * alive;
      acc.xy += -dv / sc * m * 0.9;
      acc.z = max(acc.z, m);
    }
    float cols = 30.0;
    float cx = floor(uv.x * cols);
    float hc = h21(vec2(cx, 3.3));
    if (hc > 0.62) {
      float headY = 1.15 - fract(uTime * (0.1 + hc * 0.22) + hc * 10.0) * 1.4;
      float lx = fract(uv.x * cols) - 0.5 + 0.18 * sin(uv.y * 23.0 + hc * 6.0) * (hc - 0.4);
      float dx = lx / cols * asp;
      float dy = uv.y - headY;
      float r = 0.008 + 0.009 * hc;
      float head = smoothstep(r, r * 0.4, length(vec2(dx, dy * 0.8)));
      float trail = smoothstep(r * 0.55, 0.0, abs(dx)) * step(0.0, dy) * smoothstep(0.28, 0.0, dy) * 0.65;
      acc.xy += vec2(-dx, -dy) * head * 1.1 + vec2(-dx * 1.0, 0.0) * trail;
      acc.z = max(acc.z, max(head, trail * 0.6));
    }
    return acc;
  }

  void main() {
    vec2 uv = vUv;
    vec3 rain = vec3(0.0);
    if (uRain > 0.01) { rain = lensRain(uv); rain.xy *= uRain; rain.z *= uRain; uv += rain.xy; }
    vec2 cdir = uv - 0.5;
    vec3 col;
    if (uAberr > 0.0005) {
      col.r = texture2D(tScene, uv - cdir * uAberr).r;
      col.g = texture2D(tScene, uv).g;
      col.b = texture2D(tScene, uv + cdir * uAberr).b;
    } else {
      col = texture2D(tScene, uv).rgb;
    }
    if (uZoom > 0.001) {
      vec3 acc = col;
      for (int i = 1; i < 6; i++) acc += texture2D(tScene, uv - cdir * uZoom * float(i) / 5.0).rgb;
      col = mix(col, acc / 6.0, smoothstep(0.08, 0.45, length(cdir)));
    }
    col += texture2D(tBloom, uv).rgb * uBloom;
    col += rain.z * 0.012;
    if (uSpeed > 0.01) {
      vec2 c = vUv - 0.5; c.x *= uRes.x / uRes.y;
      float r = length(c);
      float a = atan(c.y, c.x);
      float fa = (a / 6.28318 + 0.5) * 150.0;
      float id = floor(fa);
      float h = h21(vec2(id, floor(uTime * 16.0)));
      float w = 1.0 - smoothstep(0.0, 0.32, abs(fract(fa) - 0.5));
      float dash = smoothstep(0.25, 0.85, fract(r * 2.2 - uTime * 4.5 + h * 3.0));
      float line = step(0.8, h) * w * dash * smoothstep(0.3, 0.78, r);
      col += vec3(0.85, 0.92, 1.0) * line * uSpeed * 0.6;
    }
    col = mix(col, col + uTint, uTintAmt);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
var DL_PostFX = class {
  constructor(e, t) {
    ((this.renderer = e),
      (this.bloomOn = t.bloom),
      (this.levels = t.levels || 5),
      (this.msaa = t.msaa || 0),
      (this.cam = new Fs(-1, 1, 1, -1, 0, 1)),
      (this.scene = new pr()),
      (this.quad = new X(new Mo(2, 2))),
      (this.quad.frustumCulled = !1),
      this.scene.add(this.quad));
    let n = (e, t) =>
      new Wo({
        uniforms: t,
        vertexShader: DL_FSVERT,
        fragmentShader: e,
        depthTest: !1,
        depthWrite: !1,
      });
    ((this.matPre = n(DL_PREFILTER, {
      tSrc: { value: null },
      uTexel: { value: new K() },
      uThreshold: { value: 1 },
      uKnee: { value: 0.5 },
    })),
      (this.matDown = n(DL_DOWN, {
        tSrc: { value: null },
        uTexel: { value: new K() },
      })),
      (this.matUp = n(DL_UP, {
        tSrc: { value: null },
        tCur: { value: null },
        uTexel: { value: new K() },
        uScatter: { value: 0.85 },
      })),
      (this.matComp = n(DL_COMPOSITE, {
        tScene: { value: null },
        tBloom: { value: null },
        uBloom: { value: 0 },
        uTime: { value: 0 },
        uRes: { value: new K(1, 1) },
        uRain: { value: 0 },
        uSpeed: { value: 0 },
        uAberr: { value: 0 },
        uZoom: { value: 0 },
        uTint: { value: new Y(0, 0, 0) },
        uTintAmt: { value: 0 },
      })),
      (this.matPre.toneMapped = !1),
      (this.matDown.toneMapped = !1),
      (this.matUp.toneMapped = !1),
      (this.u = this.matComp.uniforms),
      (this.threshold = 1),
      (this.strength = 0.6),
      (this.rtScene = null),
      (this.mips = []),
      (this.ups = []));
  }
  setSize(e, t) {
    ((e = Math.max(2, Math.floor(e))), (t = Math.max(2, Math.floor(t))));
    if (this.rtScene && this.w === e && this.h === t) return;
    ((this.w = e), (this.h = t), this.disposeTargets());
    let n = { type: 1016, depthBuffer: !0, samples: this.msaa };
    if (((this.rtScene = new Dn(e, t, n)), this.bloomOn)) {
      let n = e,
        r = t;
      for (let e = 0; e < this.levels; e++) {
        ((n = Math.max(2, Math.floor(n / 2))), (r = Math.max(2, Math.floor(r / 2))));
        let e = { type: 1016, depthBuffer: !1 };
        (this.mips.push(new Dn(n, r, e)), this.ups.push(new Dn(n, r, e)));
      }
    }
    this.u.uRes.value.set(e, t);
  }
  disposeTargets() {
    (this.rtScene?.dispose(),
      this.mips.forEach((e) => e.dispose()),
      this.ups.forEach((e) => e.dispose()),
      (this.rtScene = null),
      (this.mips = []),
      (this.ups = []));
  }
  pass(e, t) {
    ((this.quad.material = e),
      this.renderer.setRenderTarget(t),
      this.renderer.render(this.scene, this.cam));
  }
  render(e, t) {
    let n = this.renderer;
    if (
      (n.setRenderTarget(this.rtScene),
      n.render(e, t),
      this.bloomOn && this.mips.length > 0)
    ) {
      let e = this.matPre.uniforms;
      ((e.tSrc.value = this.rtScene.texture),
        e.uTexel.value.set(1 / this.w, 1 / this.h),
        (e.uThreshold.value = this.threshold),
        (e.uKnee.value = this.threshold * 0.5),
        this.pass(this.matPre, this.mips[0]));
      let t = this.matDown.uniforms;
      for (let e = 1; e < this.mips.length; e++) {
        let n = this.mips[e - 1];
        ((t.tSrc.value = n.texture),
          t.uTexel.value.set(1 / n.width, 1 / n.height),
          this.pass(this.matDown, this.mips[e]));
      }
      let r = this.matUp.uniforms,
        i = this.mips[this.mips.length - 1];
      for (let e = this.mips.length - 2; e >= 0; e--)
        ((r.tSrc.value = i.texture),
          (r.tCur.value = this.mips[e].texture),
          r.uTexel.value.set(1 / i.width, 1 / i.height),
          this.pass(this.matUp, this.ups[e]),
          (i = this.ups[e]));
      ((this.u.tBloom.value = i.texture),
        (this.u.uBloom.value = this.strength / Math.max(1, this.mips.length * 0.55)));
    } else ((this.u.tBloom.value = this.rtScene.texture), (this.u.uBloom.value = 0));
    ((this.u.tScene.value = this.rtScene.texture), this.pass(this.matComp, null));
  }
  dispose() {
    (this.disposeTargets(),
      this.matPre.dispose(),
      this.matDown.dispose(),
      this.matUp.dispose(),
      this.matComp.dispose(),
      this.quad.geometry.dispose());
  }
};

// ---------- Billboard particle system (one draw call per blend mode) ----------
var DL_PVERT = `
  attribute vec2 corner; attribute vec4 pcol; attribute vec3 pdat;
  uniform float uFogDensity;
  varying vec4 vCol; varying vec2 vUv; varying float vHard; varying float vFog;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float c = cos(pdat.y), s = sin(pdat.y);
    vec2 cr = vec2(corner.x * c - corner.y * s, corner.x * s + corner.y * c);
    mv.xy += cr * pdat.x;
    gl_Position = projectionMatrix * mv;
    vUv = corner; vCol = pcol; vHard = pdat.z;
    float fd = -mv.z * uFogDensity;
    vFog = exp(-fd * fd);
  }
`,
  DL_PFRAG = `
  uniform float uAdd; uniform vec3 uFogColor;
  varying vec4 vCol; varying vec2 vUv; varying float vHard; varying float vFog;
  void main() {
    float d = length(vUv);
    if (d > 1.0) discard;
    float soft = pow(1.0 - d, 1.5);
    float hard = smoothstep(1.0, 0.7, d);
    float a = mix(soft, hard, clamp(vHard, 0.0, 1.0)) * vCol.a;
    if (vHard > 1.5) { a = smoothstep(1.0, 0.6, d) * smoothstep(0.0, 0.25, d) * vCol.a; }
    if (uAdd > 0.5) {
      gl_FragColor = vec4(vCol.rgb * vFog, a);
    } else {
      gl_FragColor = vec4(mix(uFogColor, vCol.rgb, vFog), a);
    }
  }
`;
var DL_Particles = class {
  constructor(e, t) {
    ((this.cap = e), (this.additive = t), (this.n = 0));
    let n = e * 4;
    ((this.aPos = new Float32Array(n * 3)),
      (this.aCol = new Float32Array(n * 4)),
      (this.aDat = new Float32Array(n * 3)));
    let r = new Float32Array(n * 2),
      i = [];
    for (let t = 0; t < e; t++) {
      (r.set([-1, -1, 1, -1, 1, 1, -1, 1], t * 8),
        i.push(t * 4, t * 4 + 1, t * 4 + 2, t * 4, t * 4 + 2, t * 4 + 3));
    }
    let a = new si();
    ((this.posAttr = new Kr(this.aPos, 3)),
      (this.colAttr = new Kr(this.aCol, 4)),
      (this.datAttr = new Kr(this.aDat, 3)),
      this.posAttr.setUsage(35048),
      this.colAttr.setUsage(35048),
      this.datAttr.setUsage(35048),
      a.setAttribute(`position`, this.posAttr),
      a.setAttribute(`corner`, new Kr(r, 2)),
      a.setAttribute(`pcol`, this.colAttr),
      a.setAttribute(`pdat`, this.datAttr),
      a.setIndex(i),
      (this.geo = a),
      (this.mat = new Wo({
        uniforms: {
          uFogDensity: { value: 0.01 },
          uFogColor: { value: new Y() },
          uAdd: { value: t ? 1 : 0 },
        },
        vertexShader: DL_PVERT,
        fragmentShader: DL_PFRAG,
        transparent: !0,
        depthWrite: !1,
        blending: t ? 2 : 1,
      })),
      (this.mesh = new X(a, this.mat)),
      (this.mesh.frustumCulled = !1),
      (this.mesh.renderOrder = t ? 8 : 6));
    let o = (t) => new Float32Array(e * t);
    ((this.p = o(3)),
      (this.v = o(3)),
      (this.life = o(1)),
      (this.max = o(1)),
      (this.size = o(2)),
      (this.c0 = o(4)),
      (this.c1 = o(3)),
      (this.phys = o(4)),
      (this.rot = o(2)),
      (this.anch = new Uint8Array(e)),
      (this.next = 0),
      (this.hi = 0));
  }
  // x,y,z, vx,vy,vz, life, s0,s1, r,g,b,a, r1,g1,b1, drag, gravity, hardness, anchored
  spawn(e, t, n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _, v, y) {
    let b = -1;
    for (let e = 0; e < this.cap; e++) {
      let t = (this.next + e) % this.cap;
      if (this.life[t] <= 0) {
        b = t;
        break;
      }
    }
    if (b < 0) b = this.next;
    this.next = (b + 1) % this.cap;
    let x = b * 3;
    ((this.p[x] = e),
      (this.p[x + 1] = t),
      (this.p[x + 2] = n),
      (this.v[x] = r),
      (this.v[x + 1] = i),
      (this.v[x + 2] = a),
      (this.life[b] = o),
      (this.max[b] = o),
      (this.size[b * 2] = s),
      (this.size[b * 2 + 1] = c),
      (this.c0[b * 4] = l),
      (this.c0[b * 4 + 1] = u),
      (this.c0[b * 4 + 2] = d),
      (this.c0[b * 4 + 3] = f),
      (this.c1[x] = p),
      (this.c1[x + 1] = m),
      (this.c1[x + 2] = h),
      (this.phys[b * 4] = g),
      (this.phys[b * 4 + 1] = _),
      (this.phys[b * 4 + 2] = v),
      (this.rot[b * 2] = Math.random() * 6.28),
      (this.rot[b * 2 + 1] = (Math.random() - 0.5) * 2.5),
      (this.anch[b] = y ? 1 : 0),
      b + 1 > this.hi && (this.hi = b + 1));
  }
  update(e, t, n) {
    let r = 0;
    for (let i = 0; i < this.hi; i++) {
      let a = i * 3,
        o = i * 12;
      if (this.life[i] <= 0) {
        (this.aDat[i * 12] = 0),
          (this.aDat[i * 12 + 3] = 0),
          (this.aDat[i * 12 + 6] = 0),
          (this.aDat[i * 12 + 9] = 0);
        continue;
      }
      if (((this.life[i] -= e), this.life[i] <= 0)) {
        ((this.aDat[o] = 0), (this.aDat[o + 3] = 0), (this.aDat[o + 6] = 0), (this.aDat[o + 9] = 0));
        continue;
      }
      r = i + 1;
      let s = Math.max(0, 1 - this.phys[i * 4] * e);
      ((this.v[a] *= s),
        (this.v[a + 1] = this.v[a + 1] * s - this.phys[i * 4 + 1] * e),
        (this.v[a + 2] *= s),
        (this.p[a] += this.v[a] * e),
        (this.p[a + 1] += this.v[a + 1] * e),
        (this.p[a + 2] += this.v[a + 2] * e + (this.anch[i] ? t * e : 0)),
        this.p[a + 1] < 0.02 &&
          this.phys[i * 4 + 1] > 0 &&
          ((this.p[a + 1] = 0.02),
          (this.v[a + 1] *= -0.25),
          (this.v[a] *= 0.5),
          (this.v[a + 2] *= 0.5),
          (this.anch[i] = 1)));
      let c = 1 - this.life[i] / this.max[i],
        l = this.size[i * 2] + (this.size[i * 2 + 1] - this.size[i * 2]) * c,
        u = Math.min(1, c * 8) * (1 - c * c),
        d = this.c0[i * 4],
        f = this.c0[i * 4 + 1],
        p = this.c0[i * 4 + 2],
        m = d + (this.c1[a] - d) * c,
        h = f + (this.c1[a + 1] - f) * c,
        g = p + (this.c1[a + 2] - p) * c,
        _ = this.c0[i * 4 + 3] * u;
      this.rot[i * 2] += this.rot[i * 2 + 1] * e;
      let v = this.rot[i * 2],
        y = this.phys[i * 4 + 2];
      for (let e = 0; e < 4; e++) {
        let t = (i * 4 + e) * 3,
          n = (i * 4 + e) * 4;
        ((this.aPos[t] = this.p[a]),
          (this.aPos[t + 1] = this.p[a + 1]),
          (this.aPos[t + 2] = this.p[a + 2]),
          (this.aCol[n] = m),
          (this.aCol[n + 1] = h),
          (this.aCol[n + 2] = g),
          (this.aCol[n + 3] = _),
          (this.aDat[t] = l),
          (this.aDat[t + 1] = v),
          (this.aDat[t + 2] = y));
      }
    }
    ((this.hi = r),
      this.geo.setDrawRange(0, r * 6),
      (this.posAttr.needsUpdate = !0),
      (this.colAttr.needsUpdate = !0),
      (this.datAttr.needsUpdate = !0),
      n &&
        ((this.mat.uniforms.uFogDensity.value = n.density),
        this.mat.uniforms.uFogColor.value.copy(n.color)));
  }
  clear() {
    (this.life.fill(0), (this.hi = 0), this.geo.setDrawRange(0, 0));
  }
};

// ---------- Procedural textures ----------
function DL_canvas(e, t) {
  let n = document.createElement(`canvas`);
  return ((n.width = e), (n.height = t), [n, n.getContext(`2d`)]);
}
function DL_bloodTex() {
  let [e, t] = DL_canvas(256, 256);
  t.fillStyle = `rgba(0,0,0,0)`;
  t.clearRect(0, 0, 256, 256);
  let n = (e, n, r, i) => {
    let a = t.createRadialGradient(e, n, 0, e, n, r);
    (a.addColorStop(0, `rgba(120,6,6,${i})`),
      a.addColorStop(0.7, `rgba(95,4,4,${i * 0.9})`),
      a.addColorStop(1, `rgba(70,0,0,0)`),
      (t.fillStyle = a),
      t.beginPath(),
      t.arc(e, n, r, 0, Math.PI * 2),
      t.fill());
  };
  n(128, 128, 62, 0.95);
  for (let e = 0; e < 26; e++) {
    let t = Math.random() * Math.PI * 2,
      r = 40 + Math.random() * 80;
    n(128 + Math.cos(t) * r, 128 + Math.sin(t) * r, 4 + Math.random() * 14, 0.9);
  }
  for (let e = 0; e < 8; e++) {
    let n = Math.random() * Math.PI * 2;
    ((t.strokeStyle = `rgba(100,5,5,0.85)`),
      (t.lineWidth = 3 + Math.random() * 5),
      t.beginPath(),
      t.moveTo(128, 128),
      t.lineTo(128 + Math.cos(n) * 118, 128 + Math.sin(n) * 118),
      t.stroke());
  }
  let r = new la(e);
  return ((r.colorSpace = gt), r);
}
function DL_scorchTex() {
  let [e, t] = DL_canvas(256, 256),
    n = t.createRadialGradient(128, 128, 0, 128, 128, 128);
  (n.addColorStop(0, `rgba(8,6,5,0.95)`),
    n.addColorStop(0.55, `rgba(15,10,8,0.8)`),
    n.addColorStop(1, `rgba(20,14,10,0)`),
    (t.fillStyle = n),
    t.fillRect(0, 0, 256, 256));
  for (let e = 0; e < 40; e++) {
    let e = Math.random() * Math.PI * 2,
      n = 60 + Math.random() * 60;
    ((t.fillStyle = `rgba(10,8,6,${0.3 + Math.random() * 0.4})`),
      t.beginPath(),
      t.arc(128 + Math.cos(e) * n, 128 + Math.sin(e) * n, 3 + Math.random() * 10, 0, 7),
      t.fill());
  }
  let r = new la(e);
  return ((r.colorSpace = gt), r);
}
function DL_oilTex() {
  let [e, t] = DL_canvas(256, 256);
  t.clearRect(0, 0, 256, 256);
  for (let e = 0; e < 14; e++) {
    let n = 128 + (Math.random() - 0.5) * 120,
      r = 128 + (Math.random() - 0.5) * 150,
      i = 30 + Math.random() * 50,
      a = t.createRadialGradient(n, r, 0, n, r, i);
    (a.addColorStop(0, `rgba(255,255,255,1)`),
      a.addColorStop(0.75, `rgba(255,255,255,0.95)`),
      a.addColorStop(1, `rgba(255,255,255,0)`),
      (t.fillStyle = a),
      t.beginPath(),
      t.arc(n, r, i, 0, 7),
      t.fill());
  }
  let n = new la(e);
  return n;
}
function DL_oilSheenTex() {
  let [e, t] = DL_canvas(256, 256);
  ((t.fillStyle = `#050507`), t.fillRect(0, 0, 256, 256));
  for (let e = 0; e < 70; e++) {
    let e = Math.random() * 256,
      n = Math.random() * 256,
      r = 10 + Math.random() * 40,
      i = Math.floor(Math.random() * 360),
      a = t.createRadialGradient(e, n, 0, e, n, r);
    (a.addColorStop(0, `hsla(${i},80%,45%,0.35)`),
      a.addColorStop(1, `hsla(${(i + 90) % 360},80%,30%,0)`),
      (t.fillStyle = a),
      t.fillRect(e - r, n - r, r * 2, r * 2));
  }
  let n = new la(e);
  return ((n.colorSpace = gt), n);
}
function DL_holeTex() {
  let [e, t] = DL_canvas(256, 256);
  t.clearRect(0, 0, 256, 256);
  let n = [];
  for (let e = 0; e < 28; e++) {
    let t = (e / 28) * Math.PI * 2,
      r = 100 + Math.random() * 24;
    n.push([128 + Math.cos(t) * r, 128 + Math.sin(t) * r * 0.98]);
  }
  ((t.fillStyle = `#0b1720`), t.beginPath(), t.moveTo(n[0][0], n[0][1]));
  for (let e of n) t.lineTo(e[0], e[1]);
  (t.closePath(), t.fill());
  let r = t.createRadialGradient(128, 128, 10, 128, 128, 120);
  (r.addColorStop(0, `rgba(30,70,90,0.7)`),
    r.addColorStop(1, `rgba(5,10,15,0)`),
    (t.fillStyle = r),
    t.fill(),
    (t.strokeStyle = `#3a3a3a`),
    (t.lineWidth = 9),
    t.stroke(),
    (t.strokeStyle = `#7a5a3a`),
    (t.lineWidth = 2));
  for (let e = 0; e < 10; e++) {
    let e = n[Math.floor(Math.random() * n.length)];
    (t.beginPath(),
      t.moveTo(e[0], e[1]),
      t.lineTo(e[0] + (128 - e[0]) * 0.35 + (Math.random() - 0.5) * 20, e[1] + (128 - e[1]) * 0.35),
      t.stroke());
  }
  let i = new la(e);
  return ((i.colorSpace = gt), i);
}
function DL_crackTex() {
  let [e, t] = DL_canvas(256, 256);
  (t.clearRect(0, 0, 256, 256), (t.strokeStyle = `rgba(5,5,5,0.9)`));
  let n = (e, r, i, a, o) => {
    if (o <= 0) return;
    let s = e + Math.cos(i) * a,
      c = r + Math.sin(i) * a;
    ((t.lineWidth = o * 1.3),
      t.beginPath(),
      t.moveTo(e, r),
      t.lineTo(s, c),
      t.stroke(),
      n(s, c, i + (Math.random() - 0.5) * 0.9, a * 0.8, o - 1),
      Math.random() < 0.5 && n(s, c, i + (Math.random() - 0.5) * 2, a * 0.6, o - 2));
  };
  for (let e = 0; e < 7; e++) n(128, 128, (e / 7) * Math.PI * 2, 28, 5);
  let r = new la(e);
  return ((r.colorSpace = gt), r);
}
function DL_puddleTex() {
  let [e, t] = DL_canvas(256, 1024);
  ((t.fillStyle = `#000`), t.fillRect(0, 0, 256, 1024));
  for (let e = 0; e < 46; e++) {
    let n = 30 + Math.random() * 196,
      r = Math.random() * 1024,
      i = 10 + Math.random() * 34,
      a = t.createRadialGradient(n, r, 0, n, r, i);
    (a.addColorStop(0, `rgba(255,255,255,1)`),
      a.addColorStop(0.6, `rgba(255,255,255,0.85)`),
      a.addColorStop(1, `rgba(255,255,255,0)`),
      (t.fillStyle = a),
      t.save(),
      t.translate(n, r),
      t.scale(1, 1.8 + Math.random() * 1.5),
      t.translate(-n, -r),
      t.beginPath(),
      t.arc(n, r, i, 0, 7),
      t.fill(),
      t.restore());
  }
  let n = t.createLinearGradient(0, 0, 256, 0);
  (n.addColorStop(0, `rgba(255,255,255,0.55)`),
    n.addColorStop(0.08, `rgba(255,255,255,0)`),
    n.addColorStop(0.92, `rgba(255,255,255,0)`),
    n.addColorStop(1, `rgba(255,255,255,0.55)`),
    (t.fillStyle = n),
    t.fillRect(0, 0, 256, 1024));
  let r = new la(e);
  return ((r.wrapS = I), (r.wrapT = I), r.repeat.set(1, 7), r);
}
function DL_gradTex(e) {
  let [t, n] = DL_canvas(4, 128),
    r = n.createLinearGradient(0, 0, 0, 128);
  for (let [t, n] of e) r.addColorStop(t, n);
  ((n.fillStyle = r), n.fillRect(0, 0, 4, 128));
  return new la(t);
}
function DL_streakTex() {
  let [e, t] = DL_canvas(64, 256),
    n = t.createLinearGradient(0, 0, 64, 0);
  (n.addColorStop(0, `rgba(255,255,255,0)`),
    n.addColorStop(0.5, `rgba(255,255,255,1)`),
    n.addColorStop(1, `rgba(255,255,255,0)`),
    (t.fillStyle = n),
    t.fillRect(0, 0, 64, 256),
    (t.globalCompositeOperation = `destination-in`));
  let r = t.createLinearGradient(0, 0, 0, 256);
  (r.addColorStop(0, `rgba(0,0,0,0)`),
    r.addColorStop(0.25, `rgba(0,0,0,0.9)`),
    r.addColorStop(0.5, `rgba(0,0,0,0.6)`),
    r.addColorStop(1, `rgba(0,0,0,0)`),
    (t.fillStyle = r),
    t.fillRect(0, 0, 64, 256));
  for (let e = 0; e < 30; e++)
    ((t.globalCompositeOperation = `destination-out`),
      (t.fillStyle = `rgba(0,0,0,${Math.random() * 0.5})`),
      t.fillRect(0, Math.random() * 256, 64, 2 + Math.random() * 6));
  return new la(e);
}
function DL_windowTex() {
  let [e, t] = DL_canvas(128, 256),
    [n, r] = DL_canvas(128, 256);
  ((t.fillStyle = `#5b6068`), t.fillRect(0, 0, 128, 256), (r.fillStyle = `#000`), r.fillRect(0, 0, 128, 256));
  for (let e = 0; e < 16; e++)
    for (let n = 0; n < 8; n++) {
      let i = 6 + n * 15,
        a = 6 + e * 15.5,
        o = Math.random();
      ((t.fillStyle = o < 0.25 ? `#2a2f38` : `#1c2028`),
        t.fillRect(i, a, 10, 10),
        o < 0.22 &&
          ((r.fillStyle = Math.random() < 0.6 ? `#ffcf7a` : `#bfe3ff`), r.fillRect(i, a, 10, 10)));
    }
  let i = new la(e);
  ((i.colorSpace = gt), (i.wrapS = I), (i.wrapT = I));
  let a = new la(n);
  return ((a.colorSpace = gt), (a.wrapS = I), (a.wrapT = I), { map: i, emissiveMap: a });
}
function DL_signTex(e, t, n) {
  let [r, i] = DL_canvas(512, 128);
  ((i.fillStyle = n || `#111827`),
    i.fillRect(0, 0, 512, 128),
    (i.fillStyle = t),
    (i.font = `bold 78px sans-serif`),
    (i.textAlign = `center`),
    (i.textBaseline = `middle`),
    i.fillText(e, 256, 68));
  let a = new la(r);
  return ((a.colorSpace = gt), a);
}

// ---------- World set pieces ----------
var DL_MAT = {};
function DL_mats() {
  if (DL_MAT.ready) return DL_MAT;
  return (
    Object.assign(DL_MAT, {
      ready: !0,
      concrete: new Ko({ color: 0x8b8d90, roughness: 0.92, metalness: 0.02 }),
      darkConcrete: new Ko({ color: 0x4a4c50, roughness: 0.95 }),
      steel: new Ko({ color: 0x5b6470, roughness: 0.5, metalness: 0.75 }),
      rustSteel: new Ko({ color: 0x7a4a2a, roughness: 0.8, metalness: 0.45 }),
      tire: new Ko({ color: 0x141414, roughness: 0.95 }),
      glassDark: new Ko({ color: 0x0c1218, roughness: 0.15, metalness: 0.6 }),
      charred: new Ko({ color: 0x1a1612, roughness: 1 }),
      water: new Ko({ color: 0x0f2a38, roughness: 0.06, metalness: 0.35 }),
      cactus: new Ko({ color: 0x4f7a3a, roughness: 0.8 }),
      rock: new Ko({ color: 0x9a7650, roughness: 0.95 }),
      snow: new Ko({ color: 0xf3f7fb, roughness: 0.85 }),
      pineDark: new Ko({ color: 0x1f3a2a, roughness: 0.9 }),
      bark: new Ko({ color: 0x3a2a1e, roughness: 0.95 }),
      tunnelLight: new Ko({ color: 0xfff1c4, emissive: 0xffc46a, emissiveIntensity: 4 }),
      canopyLight: new Ko({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 3.2 }),
      redNeon: new Ko({ color: 0xff3344, emissive: 0xff2233, emissiveIntensity: 3 }),
      pumpScreen: new Ko({ color: 0x6ee7b7, emissive: 0x34d399, emissiveIntensity: 2 }),
    }),
    DL_MAT
  );
}
function DL_buildRustCar(e) {
  let t = DL_mats(),
    n = new ir(),
    r = e
      ? t.charred
      : new Ko({
          color: DL_pick([0x6b4a32, 0x5a6b74, 0x7a2f2f, 0x4a5a3a, 0x8a7a5a, 0x3a3f55]),
          roughness: 0.85,
          metalness: 0.35,
        }),
    i = new X(new Z(1.9, 0.6, 4.2), r);
  ((i.position.y = 0.62), (i.castShadow = !0), n.add(i));
  let a = new X(new Z(1.62, 0.55, 2), r);
  (a.position.set(0, 1.18, 0.2), (a.castShadow = !0), n.add(a));
  let o = new X(new Z(1.66, 0.4, 1.8), t.glassDark);
  (o.position.set(0, 1.18, 0.2), n.add(o));
  let s = [
    [-0.95, -1.3],
    [0.95, -1.3],
    [-0.95, 1.3],
    [0.95, 1.3],
  ];
  (s.forEach(([e, r], i) => {
    if (Math.random() < 0.2) return;
    let a = new X(new pa(0.36, 0.36, 0.26, 10), t.tire);
    ((a.rotation.z = Math.PI / 2), a.position.set(e, 0.34, r), n.add(a));
  }),
    (n.rotation.y = (Math.random() - 0.5) * 0.7),
    (n.rotation.z = (Math.random() - 0.5) * 0.08));
  return n;
}
function DL_buildCactus() {
  let e = DL_mats(),
    t = new ir(),
    n = 2.5 + Math.random() * 2.5,
    r = new X(new pa(0.32, 0.38, n, 8), e.cactus);
  ((r.position.y = n / 2), (r.castShadow = !0), t.add(r));
  for (let r = 0; r < 2; r++) {
    if (Math.random() < 0.3) continue;
    let i = r === 0 ? -1 : 1,
      a = 0.9 + Math.random() * 1.2,
      o = new X(new pa(0.2, 0.22, 0.7, 7), e.cactus);
    ((o.rotation.z = (i * Math.PI) / 2), o.position.set(i * 0.6, n * (0.4 + Math.random() * 0.3), 0), t.add(o));
    let s = new X(new pa(0.2, 0.22, a, 7), e.cactus);
    (s.position.set(i * 0.92, o.position.y + a / 2, 0), (s.castShadow = !0), t.add(s));
  }
  return t;
}
function DL_buildRocks() {
  let e = DL_mats(),
    t = new ir();
  for (let n = 0; n < 3; n++) {
    let n = new X(new Po(0.9 + Math.random() * 1.4, 6, 5), e.rock);
    (n.position.set((Math.random() - 0.5) * 3, 0.3, (Math.random() - 0.5) * 3),
      n.scale.set(1, 0.55 + Math.random() * 0.5, 1),
      (n.rotation.y = Math.random() * 3),
      (n.castShadow = !0),
      t.add(n));
  }
  return t;
}
function DL_buildSnowPine() {
  let e = DL_mats(),
    t = new ir(),
    n = new X(new pa(0.24, 0.36, 2, 7), e.bark);
  ((n.position.y = 1), t.add(n));
  [
    [2, 3.4, 3.2],
    [1.5, 3, 5.1],
    [1, 2.3, 6.8],
  ].forEach(([n, r, i]) => {
    let a = new X(new ma(n, r, 8), e.pineDark);
    ((a.position.y = i), (a.castShadow = !0), t.add(a));
    let o = new X(new ma(n * 0.82, r * 0.45, 8), e.snow);
    ((o.position.y = i + r * 0.3), t.add(o));
  });
  return t;
}
function DL_buildSnowDrift() {
  let e = DL_mats(),
    t = new ir();
  for (let n = 0; n < 2; n++) {
    let n = new X(new Po(1.2 + Math.random(), 8, 6), e.snow);
    (n.position.set((Math.random() - 0.5) * 2.5, 0, (Math.random() - 0.5) * 2.5),
      n.scale.set(1.4, 0.45, 1),
      t.add(n));
  }
  let n = new X(new pa(0.08, 0.1, 1.6, 5), e.bark);
  return ((n.position.set(0.3, 0.8, 0), (n.rotation.z = 0.2), t.add(n)), t);
}
var DL_WIN = null,
  DL_BLDG_MATS = null;
function DL_buildBuilding() {
  if (!DL_WIN) {
    DL_WIN = DL_windowTex();
    DL_BLDG_MATS = [0x6b7078, 0x7a6a5a, 0x4f5866, 0x857b70].map(
      (e) =>
        new Ko({
          color: e,
          map: DL_WIN.map,
          emissiveMap: DL_WIN.emissiveMap,
          emissive: 0xffffff,
          emissiveIntensity: 0.2,
          roughness: 0.85,
          metalness: 0.1,
        }),
    );
  }
  let e = new ir(),
    t = 6 + Math.random() * 6,
    n = 9 + Math.random() * 24,
    r = 6 + Math.random() * 6,
    i = new Z(t, n, r),
    a = i.attributes.uv;
  for (let e = 0; e < a.count; e++) {
    let i = Math.floor(e / 4),
      o = i === 0 || i === 1 ? r : t;
    i === 2 || i === 3 ? a.setXY(e, a.getX(e) * t / 8, a.getY(e) * r / 8) : a.setXY(e, (a.getX(e) * o) / 8, (a.getY(e) * n) / 16);
  }
  let o = new X(i, DL_pick(DL_BLDG_MATS));
  return (
    (o.position.y = n / 2 - 0.1),
    (o.castShadow = !0),
    (o.receiveShadow = !0),
    e.add(o),
    Math.random() < 0.4 &&
      (() => {
        let r = new X(new Z(1.4, 1.2, 1.4), DL_mats().darkConcrete);
        (r.position.set((Math.random() - 0.5) * t * 0.5, n + 0.5, 0), e.add(r));
      })(),
    e
  );
}
function DL_buildTunnel(e) {
  let t = DL_mats(),
    n = new ir(),
    r = new X(new Z(0.9, 8, e), t.concrete);
  (r.position.set(-10.15, 4, -e / 2), (r.receiveShadow = !0), n.add(r));
  let i = r.clone();
  (i.position.x = 10.15), n.add(i);
  let a = new X(new Z(21.2, 0.9, e), t.darkConcrete);
  (a.position.set(0, 8.2, -e / 2), (a.castShadow = !0), n.add(a));
  [0, -e].forEach((e) => {
    let r = new X(new Z(26, 4.2, 1.6), t.concrete);
    (r.position.set(0, 9.9, e), (r.castShadow = !0), n.add(r));
    [-12.4, 12.4].forEach((r) => {
      let i = new X(new Z(4.4, 12, 1.6), t.concrete);
      (i.position.set(r, 6, e), n.add(i));
    });
    let i = new X(new Z(21.2, 0.35, 1.8), t.steel);
    (i.position.set(0, 7.85, e), n.add(i));
  });
  let o = new Z(0.45, 0.12, 2.2);
  for (let r = -4; r > -e; r -= 7)
    [-5.5, 5.5].forEach((e) => {
      let i = new X(o, t.tunnelLight);
      (i.position.set(e, 7.7, r), n.add(i));
    });
  let s = new X(
    new Mo(18.5, e),
    new yi({ color: 0, transparent: !0, opacity: 0.55, depthWrite: !1 }),
  );
  return (
    (s.rotation.x = -Math.PI / 2),
    s.position.set(0, 0.01, -e / 2),
    (s.renderOrder = 1),
    n.add(s),
    n
  );
}
function DL_buildBridge(e) {
  let t = DL_mats(),
    n = new ir(),
    r = new X(new Mo(240, e + 14), t.water);
  ((r.rotation.x = -Math.PI / 2), r.position.set(0, -0.015, -e / 2), (r.receiveShadow = !0), n.add(r));
  let i = new X(new Z(19.6, 1.6, e), t.concrete);
  (i.position.set(0, -0.85, -e / 2), n.add(i));
  for (let r = -6; r > -e; r -= 22)
    [-5, 5].forEach((e) => {
      let i = new X(new Z(2.2, 9, 2.2), t.concrete);
      (i.position.set(e, -5.4, r), n.add(i));
    });
  let a = new Z(0.28, 6.2, 0.28),
    o = new Z(0.3, 0.3, e),
    s = Math.hypot(6, 5.6);
  return (
    [-9.85, 9.85].forEach((r) => {
      let i = new X(o, t.rustSteel);
      (i.position.set(r, 6.1, -e / 2), (i.castShadow = !0), n.add(i));
      let c = new X(o, t.rustSteel);
      (c.position.set(r, 0.9, -e / 2), n.add(c));
      for (let i = 0, c = 0; i > -e; i -= 6, c++) {
        let e = new X(a, t.rustSteel);
        (e.position.set(r, 3.1, i), (e.castShadow = !0), n.add(e));
        let o = new X(new Z(0.2, s, 0.2), t.rustSteel);
        (o.position.set(r, 3.4, i - 3), (o.rotation.x = c % 2 ? 0.82 : -0.82), n.add(o));
      }
    }),
    n
  );
}
function DL_buildGasStation(e) {
  let t = DL_mats(),
    n = new ir(),
    r = new X(new Mo(28, 34), t.concrete);
  ((r.rotation.x = -Math.PI / 2), r.position.set(0, 0.005, 0), (r.receiveShadow = !0), n.add(r));
  let i = new X(new Z(12, 0.7, 12), new Ko({ color: 0xe5e7eb, roughness: 0.6 }));
  (i.position.set(-2, 6, 2), (i.castShadow = !0), n.add(i));
  let a = new X(new Z(12.1, 0.72, 0.5), new Ko({ color: 0xb91c1c, roughness: 0.5 }));
  (a.position.set(-2, 6, -4.1), n.add(a));
  let o = new X(new Z(12.1, 0.72, 0.5), a.material);
  (o.position.set(-2, 6, 8.1), n.add(o));
  for (let e = 0; e < 3; e++)
    for (let r = 0; r < 2; r++) {
      let i = new X(new Z(2.2, 0.08, 0.6), t.canopyLight);
      (i.position.set(-5.5 + e * 3.5, 5.62, -0.5 + r * 5), n.add(i));
    }
  [
    [-7, -2.5],
    [3, -2.5],
    [-7, 6.5],
    [3, 6.5],
  ].forEach(([e, r]) => {
    let i = new X(new Z(0.45, 6, 0.45), t.steel);
    (i.position.set(e, 3, r), n.add(i));
  });
  [-4.5, 0.5].forEach((e) => {
    [0, 5].forEach((r) => {
      let i = new X(new Z(0.8, 1.7, 0.6), new Ko({ color: 0x334155, roughness: 0.5, metalness: 0.4 }));
      (i.position.set(e, 0.85, r), (i.castShadow = !0), n.add(i));
      let a = new X(new Z(0.82, 0.3, 0.3), t.pumpScreen);
      (a.position.set(e, 1.35, r), n.add(a));
    });
  });
  let s = new X(new Z(7, 4.4, 10), new Ko({ color: 0xcbd5e1, roughness: 0.75 }));
  (s.position.set(7.5, 2.2, 6), (s.castShadow = !0), n.add(s));
  let c = new X(new Z(0.1, 1.8, 6.2), new Ko({ color: 0x1e293b, emissive: 0xfde68a, emissiveIntensity: 1.4 }));
  (c.position.set(3.95, 1.6, 6), n.add(c));
  let l = new X(new Z(0.15, 1.1, 5), new Ko({ map: DL_signTex(`FUEL · 24H`, `#ff4d5e`), emissive: 0xffffff, emissiveMap: DL_signTex(`FUEL · 24H`, `#ff4d5e`, `#000`), emissiveIntensity: 2.6 }));
  (l.position.set(3.9, 4.05, 6), (l.rotation.y = -Math.PI / 2), n.add(l));
  let u = new X(new pa(0.18, 0.2, 9, 8), t.steel);
  (u.position.set(-9.5, 4.5, -10), n.add(u));
  let d = new X(new Z(0.3, 2.2, 3.2), new Ko({ map: DL_signTex(`GAS`, `#fde047`), emissive: 0xffffff, emissiveMap: DL_signTex(`GAS`, `#fde047`, `#000`), emissiveIntensity: 2.4 }));
  (d.position.set(-9.5, 9.4, -10), n.add(d));
  let f = [];
  return (
    e &&
      (f.push(new q(-2, 6.6, 0), new q(-4.5, 1.6, 5), new q(7.5, 4.6, 4)),
      (i.material = t.charred)),
    { group: n, fires: f, lightMats: [t.canopyLight, c.material, l.material, d.material] }
  );
}
function DL_buildMine() {
  let e = new ir(),
    t = new X(new pa(0.34, 0.4, 0.14, 12), new Ko({ color: 0x3f4a3a, roughness: 0.6, metalness: 0.5 }));
  ((t.position.y = 0.07), e.add(t));
  let n = new yi({ color: 0xff2020, fog: !1 });
  n.color.multiplyScalar(5);
  let r = new X(new Po(0.08, 8, 6), n);
  return ((r.position.y = 0.17), e.add(r), { group: e, light: r });
}
function DL_buildRocket() {
  let e = new ir(),
    t = new X(new pa(0.09, 0.09, 0.8, 8), new Ko({ color: 0x9ca3af, metalness: 0.7, roughness: 0.3 }));
  ((t.rotation.x = Math.PI / 2), e.add(t));
  let n = new X(new ma(0.09, 0.26, 8), new Ko({ color: 0xb91c1c, roughness: 0.4 }));
  ((n.rotation.x = -Math.PI / 2), (n.position.z = -0.52), e.add(n));
  let r = new yi({ color: 0xffa040, fog: !1 });
  r.color.multiplyScalar(6);
  let i = new X(new Po(0.12, 8, 6), r);
  return ((i.position.z = 0.45), i.scale.set(1, 1, 2.2), e.add(i), e);
}
function DL_buildGlob(e) {
  let t = e === `boulder`,
    n = t
      ? new Ko({ color: 0x6b5b4b, roughness: 0.95 })
      : new Ko({ color: 0x9bff4a, emissive: 0x6dff2a, emissiveIntensity: 2.2, roughness: 0.3 }),
    r = new X(new Po(t ? 0.9 : 0.32, 10, 8), n);
  return ((r.castShadow = !0), r);
}
