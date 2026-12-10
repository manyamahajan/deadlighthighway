var DL_GFX_KEY = `deadlight_gfx_quality_v1`,
  DL_BIOMES = [
    { id: `forest`, name: `Pine Valley`, terrain: 0x86ad5c, mount: 0x334155, gh: 0.26, gs: 0.38, gl: 0.34, gScale: 1, hz: null, hzAmt: 0, fog: 0 },
    { id: `desert`, name: `Dust Flats`, terrain: 0xe0b77e, mount: 0x9a6845, gh: 0.11, gs: 0.42, gl: 0.42, gScale: 0.7, hz: 0xf2d2a2, hzAmt: 0.42, fog: 0.0012 },
    { id: `snow`, name: `Frostline Pass`, terrain: 0xf4f7fb, mount: 0xdde6ef, gh: 0.56, gs: 0.14, gl: 0.84, gScale: 0.8, hz: 0xe8f0fc, hzAmt: 0.48, fog: 0.0042 },
    { id: `city`, name: `Dead City`, terrain: 0x7d8086, mount: 0x2b303a, gh: 0.1, gs: 0.06, gl: 0.26, gScale: 0.45, hz: 0xa4a9b0, hzAmt: 0.38, fog: 0.0028 },
  ],
  DL_BIOME_LEN = 2400;
function DL_todKey(e, t, n, r, i, a, o, s) {
  return { t: e, z: new Y(t), h: new Y(n), s: new Y(r), si: i, hi: a, el: o, n: s };
}
var DL_TOD = [
    DL_todKey(0, 0x3b6fb0, 0xf0c8a8, 0xffd2a0, 1.5, 0.72, 0.1, 0.06),
    DL_todKey(0.1, 3112912, 0xb4d9ee, 0xfff1cf, 2.1, 0.86, 0.24, 0),
    DL_todKey(0.4, 3112912, 0xb4d9ee, 0xfff1cf, 2.1, 0.86, 0.24, 0),
    DL_todKey(0.5, 0x2a3a7a, 0xff8a4c, 0xff9a50, 1.6, 0.64, 0.045, 0.1),
    DL_todKey(0.57, 0x161c40, 0x7a3a5a, 0xff6a3a, 0.75, 0.42, -0.02, 0.55),
    DL_todKey(0.65, 0x040812, 0x101a30, 0x8fa8ff, 0.34, 0.28, 0.3, 1),
    DL_todKey(0.87, 0x040812, 0x101a30, 0x8fa8ff, 0.34, 0.28, 0.3, 1),
    DL_todKey(0.95, 0x1c2550, 0xa0607a, 0xffb080, 0.85, 0.46, 0.02, 0.42),
    DL_todKey(1, 0x3b6fb0, 0xf0c8a8, 0xffd2a0, 1.5, 0.72, 0.1, 0.06),
  ],
  DL_AIM_RANGE = 55,
  DL_BOSS_RANGE = 95,
  DL_BOSSES = [
    { id: `jugg`, name: `JUGGERNAUT`, hp: 1, hint: `throws boulders and charges — dodge sideways!`, rig: null },
    { id: `brood`, name: `BROODMOTHER`, hp: 0.85, hint: `spits acid and births zombies — keep moving!`, rig: { scale: 2.7, skin: 0x7a9a4a, shirt: 0x24301a, eye: 0x7dff3a, sac: !0 } },
    { id: `storm`, name: `STORMCALLER`, hp: 0.9, hint: `leave the glowing circles, drive through the gap in its shockwave!`, rig: { scale: 3.4, skin: 0x5a5f80, shirt: 0x1c1834, eye: 0xb48cff } },
  ],
  DL_WEAPONS = [
    { id: `mg`, name: `Auto-Turret`, key: `1` },
    { id: `shotgun`, name: `Shotgun`, key: `2` },
    { id: `rocket`, name: `Rockets`, key: `3` },
    { id: `flame`, name: `Flamer`, key: `4` },
  ],
  DL_UPGRADES = {
    armor: { name: `Armor Plating`, desc: `+20 max hull per level and heals 20.`, costs: [60, 90, 130, 180, 240] },
    turret: { name: `Turret Motor`, desc: `Faster fire rate and +12% weapon damage per level.`, costs: [50, 80, 120, 170, 230] },
    nitro: { name: `Nitro Tank`, desc: `+25 nitro capacity, faster refill and higher boost speed.`, costs: [40, 70, 100, 140, 190] },
    ram: { name: `Ram Plating`, desc: `-13% collision damage per level. Lv3 rams brutes, Lv4 smashes barriers.`, costs: [50, 80, 120, 170, 230] },
  },
  DL_SCORE = { shambler: 100, sprinter: 140, lunger: 180, brute: 240, spitter: 200, bloater: 160, climber: 170 },
  DL_SCRAP = { shambler: 2, sprinter: 3, lunger: 3, brute: 6, spitter: 5, bloater: 4, climber: 4 },
  DL_CLIMB_SLOTS = [
    { x: 0, y: 0.92, z: -1.85, ry: 0, lean: 1.15 },
    { x: -1.25, y: 0.2, z: 0.35, ry: Math.PI / 2, lean: 0.55 },
    { x: 1.25, y: 0.2, z: 0.35, ry: -Math.PI / 2, lean: 0.55 },
  ];
function DL_loadQuality(e) {
  try {
    let e = localStorage.getItem(DL_GFX_KEY);
    if (e === `low` || e === `medium` || e === `high`) return e;
  } catch {}
  return e ? `low` : `medium`;
}
function DL_terrainTex(e) {
  let [t, n] = DL_canvas(512, 512),
    [r, i] = DL_canvas(512, 512),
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
        u = Math.round(120 + s * 60 + c * 40 - l * 30);
      ((a.data[i] = Math.min(255, u + 4)),
        (a.data[i + 1] = Math.min(255, u)),
        (a.data[i + 2] = Math.min(255, u - 6)),
        (a.data[i + 3] = 255));
      let d = Math.round(90 + s * 85 + c * 65);
      ((o.data[i] = d), (o.data[i + 1] = d), (o.data[i + 2] = d), (o.data[i + 3] = 255));
    }
  }
  (n.putImageData(a, 0, 0), i.putImageData(o, 0, 0));
  let s = new la(t);
  ((s.colorSpace = gt), (s.wrapS = I), (s.wrapT = I), s.repeat.set(16, 14), (s.anisotropy = e));
  let c = new la(r);
  return ((c.wrapS = I), (c.wrapT = I), c.repeat.set(16, 14), (c.anisotropy = e), { map: s, bumpMap: c });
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
  bannerText = ``;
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
  // --- new systems ---
  quality = `medium`;
  post = null;
  fxMult = 1;
  rainCount = 600;
  fxAdd;
  fxAlpha;
  decals = [];
  rings = [];
  skid;
  skidData = [];
  skidNext = 0;
  corpses = [];
  debris = [];
  rocketsLive = [];
  mines = [];
  enemyShots = [];
  hazards = [];
  landmarks = [];
  fireLights = [];
  boomLight;
  muzzleLight;
  lampStreaks = [];
  lampCones = [];
  tailStreaks = [];
  puddleMesh;
  puddleTex;
  mountainMesh;
  boss = null;
  bossSpawned = !1;
  weapon = 0;
  unlocked = { mg: !0, shotgun: !1, rocket: !1, flame: !1 };
  shells = 0;
  maxShells = 24;
  rockets = 0;
  maxRockets = 8;
  fuel = 0;
  maxFuel = 100;
  mineCount = 2;
  empCount = 1;
  scrap = 0;
  upg = { armor: 0, turret: 0, nitro: 0, ram: 0 };
  shopTimer = 0;
  dayTime = 0.12;
  biomeIdx = 0;
  biomeTerrain = new Y(0x86ad5c);
  biomeMount = new Y(0x334155);
  tunnelFactor = 0;
  wetness = 0;
  slipTimer = 0;
  slipDir = 1;
  swerveMeter = 0;
  lastSwerveSign = 0;
  empFlash = 0;
  hazardTimer = 6;
  landmarkTimer = 3;
  flameSoundTimer = 0;
  smokeAccum = 0;
  splashAccum = 0;
  carDrop = 0;
  speedFx = 0;
  bossBarFlash = 0;
  _vecA = new q();
  _vecB = new q();
  _vecC = new q();
  _vecD = new q();
  _colorA = new Y();
  _colorB = new Y();
  _colorC = new Y();
  _colorD = new Y();
  _colorE = new Y();
  _sunDir = new q();
  _dummy = new rr();
  constructor(e, t) {
    ((this.container = e),
      (this.onHudUpdate = t),
      (this.bestScore = hf().bestScore),
      (void 0),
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
      (this.quality = DL_loadQuality(this.isSoftwareGl)),
      (this.renderer = new gd({
        antialias: !this.isSoftwareGl,
        powerPreference: `high-performance`,
      })),
      (this.renderer.outputColorSpace = gt),
      (this.renderer.toneMapping = 4),
      (this.renderer.toneMappingExposure = 1.08),
      this.renderer.setPixelRatio(this.pixelRatioFor(this.quality)),
      this.renderer.setSize(
        this.container.clientWidth || window.innerWidth,
        this.container.clientHeight || window.innerHeight,
      ),
      (this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.quality !== `low`),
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
      this.sunLight.shadow.mapSize.set(this.quality === `high` ? 2048 : 1024, this.quality === `high` ? 2048 : 1024),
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
    for (let e = 0; e < 3; e++) {
      let e = new Ps(0xff7a26, 0, 26, 1.6);
      (e.position.set(0, -50, 0), this.scene.add(e), this.fireLights.push(e));
    }
    ((this.boomLight = new Ps(0xffa04a, 0, 40, 1.4)),
      this.boomLight.position.set(0, -50, 0),
      this.scene.add(this.boomLight));
    let r = this.renderer.capabilities.getMaxAnisotropy(),
      i = cf(r);
    ((this.roadAlbedo = i.map),
      (this.roadRoughness = i.roughnessMap),
      (this.roadBump = i.bumpMap));
    let a = DL_terrainTex(r);
    ((this.terrainAlbedo = a.map),
      (this.terrainBump = a.bumpMap),
      (this.stripeTex = uf(r)),
      (this.gantryTex = df(r)),
      (this.fogPatchTex = ff()),
      (this.shadowTex = pf()),
      (this.tex = {
        blood: DL_bloodTex(),
        scorch: DL_scorchTex(),
        oil: DL_oilTex(),
        oilSheen: DL_oilSheenTex(),
        hole: DL_holeTex(),
        crack: DL_crackTex(),
        streak: DL_streakTex(),
        cone: DL_gradTex([
          [0, `#ffffff`],
          [0.4, `#7a7a7a`],
          [1, `#000000`],
        ]),
      }),
      this.buildEnvironment(),
      this.buildCar(),
      this.buildPlow(),
      this.buildKillPops(),
      this.buildCrosshair(),
      this.buildPools(),
      this.applyQuality(this.quality, !0),
      this.isSoftwareGl || this.renderer.compile(this.scene, this.camera));
  }
  pixelRatioFor(e) {
    if (this.isSoftwareGl) return 1;
    let t = window.devicePixelRatio || 1;
    return e === `low` ? Math.min(t, 1) : e === `medium` ? Math.min(t, 1.5) : Math.min(t, 2);
  }
  applyQuality(e, t = !1) {
    ((this.quality = e),
      (this.fxMult = e === `low` ? 0.5 : e === `medium` ? 0.8 : 1),
      (this.rainCount = e === `low` ? 320 : e === `medium` ? 650 : 1000),
      this.renderer.setPixelRatio(this.pixelRatioFor(e)));
    let n = !this.isSoftwareGl && e !== `low`;
    if (n !== this.renderer.shadowMap.enabled || (!t && n)) {
      ((this.renderer.shadowMap.enabled = n), (this.sunLight.castShadow = n));
      let t = e === `high` ? 2048 : 1024;
      (this.sunLight.shadow.mapSize.x !== t &&
        (this.sunLight.shadow.mapSize.set(t, t),
        this.sunLight.shadow.map && (this.sunLight.shadow.map.dispose(), (this.sunLight.shadow.map = null))),
        this.scene.traverse((e) => {
          e.material &&
            (Array.isArray(e.material) ? e.material.forEach((e) => (e.needsUpdate = !0)) : (e.material.needsUpdate = !0));
        }));
    }
    if ((this.post && (this.post.dispose(), (this.post = null)), e !== `low`)) {
      this.post = new DL_PostFX(this.renderer, {
        bloom: !0,
        levels: e === `high` ? 6 : 5,
        msaa: this.isSoftwareGl ? 0 : e === `high` ? 4 : 2,
      });
      let t = new K();
      (this.renderer.getDrawingBufferSize(t), this.post.setSize(t.x, t.y));
    }
    this.rainLines && this.rainLines.geometry.setDrawRange(0, this.rainCount * 2);
  }
  setQuality(e) {
    if (e !== `low` && e !== `medium` && e !== `high`) return;
    try {
      localStorage.setItem(DL_GFX_KEY, e);
    } catch {}
    (this.applyQuality(e), this.emitHud(!0));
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
        color: this.biomeTerrain,
      }),
    );
    ((e.rotation.x = -Math.PI / 2),
      e.position.set(0, -0.04, -80),
      (e.receiveShadow = !0),
      this.scene.add(e),
      (this.terrainMat = e.material));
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
      this.scene.add(r),
      (this.puddleTex = DL_puddleTex()));
    let pm = new Ko({
      color: 0x0b0e14,
      roughness: 0.03,
      metalness: 0.9,
      envMap: this.scene.environment,
      envMapIntensity: 0.5,
      alphaMap: this.puddleTex,
      transparent: !0,
      opacity: 0,
      depthWrite: !1,
      polygonOffset: !0,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    });
    ((this.puddleMesh = new X(new Mo(18.5, 280), pm)),
      (this.puddleMesh.rotation.x = -Math.PI / 2),
      this.puddleMesh.position.set(0, 0.004, -80),
      (this.puddleMesh.receiveShadow = !0),
      (this.puddleMesh.visible = !1),
      (this.puddleMesh.renderOrder = 1),
      this.scene.add(this.puddleMesh));
    let i = Xd(),
      a = new Ko({
        color: 0xffffff,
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
        biomeScale: 1,
      }),
        this.grassColorFor(o, 0),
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
    let coneMat = new yi({
        color: 0xffe2a8,
        alphaMap: this.tex.cone,
        transparent: !0,
        opacity: 0,
        depthWrite: !1,
        blending: 2,
        side: 2,
        fog: !0,
      }),
      coneGeo = new ma(2.2, 6.8, 18, 1, !0),
      streakMat = new yi({
        color: 0xffc97a,
        alphaMap: this.tex.streak,
        transparent: !0,
        opacity: 0,
        depthWrite: !1,
        blending: 2,
      });
    (streakMat.color.multiplyScalar(1.6),
      (this.lampConeMat = coneMat),
      (this.lampStreakMat = streakMat));
    let streakGeo = new Mo(1.1, 16);
    streakGeo.rotateX(-Math.PI / 2);
    for (let e = 0; e < 10; e++) {
      let t = nf(),
        n = e % 2 == 0 ? -1 : 1;
      (t.group.position.set(n * 10.6, 0, -170 + e * 20),
        n === 1 && (t.group.rotation.y = Math.PI),
        this.scene.add(t.group),
        (t.side = n),
        this.streetLamps.push(t));
      let r = new X(coneGeo, coneMat);
      (r.position.set(2.1, 3.42, 0), (r.renderOrder = 3), t.group.add(r));
      let i = new X(streakGeo, streakMat);
      ((i.renderOrder = 2), (i.visible = !1), this.scene.add(i), (t.streak = i));
    }
    for (let e = 0; e < 2; e++) {
      let t = rf(this.gantryTex);
      (t.group.position.set(0, 0, -75 - e * 105),
        this.scene.add(t.group),
        this.gantries.push(t));
    }
    for (let e = 0; e < 48; e++) {
      let t = new ir(),
        n = [
          e % 2 == 0 ? tf() : ef(),
          e % 3 == 0 ? DL_buildRocks() : DL_buildCactus(),
          e % 3 == 0 ? DL_buildSnowDrift() : DL_buildSnowPine(),
          DL_buildBuilding(),
        ];
      n.forEach((e, n) => {
        ((e.visible = n === 0), t.add(e));
      });
      let r = e % 2 == 0 ? -1 : 1,
        i = -180 + (e / 48) * 208;
      ((t.userData.side = r),
        this.placeScenery(t, 0),
        (t.position.z = i),
        this.scene.add(t),
        this.sceneryTrees.push(t));
    }
    let f = new Hi(
        new ma(18, 30, 5),
        new Ko({ color: 0xffffff, roughness: 0.95, metalness: 0.05 }),
        28,
      ),
      p = new rr();
    (f.material.color.copy(this.biomeMount), (this.mountainMesh = f));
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
      (this.rainPositions = new Float32Array(6e3)));
    for (let e = 0; e < 1e3; e++) this.resetRainDrop(e, !0);
    let m = new si();
    m.setAttribute(`position`, new Kr(this.rainPositions, 3));
    let h = new Yi({ color: 9684477, transparent: !0, opacity: 0.48 });
    ((this.rainLines = new sa(m, h)),
      (this.rainLines.visible = !1),
      (this.rainLines.frustumCulled = !1),
      m.setDrawRange(0, this.rainCount * 2),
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
  grassColorFor(e, t) {
    let n = DL_BIOMES[t];
    return e.setHSL(
      n.gh + (Math.random() - 0.5) * 0.05,
      n.gs,
      n.gl + Math.random() * 0.12,
    );
  }
  placeScenery(e, t) {
    let n = e.userData.side,
      r = DL_BIOMES[t].id;
    (e.children.forEach((e, n) => {
      e.visible = n === t;
    }),
      r === `city`
        ? (e.position.x = n * (17 + Math.random() * 26))
        : (e.position.x = n * (13.6 + Math.random() * 28)),
      e.scale.setScalar(r === `city` ? 1 : 0.85 + Math.random() * 0.5),
      (e.rotation.y = r === `city` ? (Math.random() < 0.5 ? 0 : Math.PI / 2) : Math.random() * Math.PI * 2),
      (e.userData.biome = t));
  }
  resetRainDrop(e, t) {
    let n = this.rainPositions,
      r = e * 6,
      i = (Math.random() - 0.5) * 46,
      a = t ? Math.random() * 28 : 18 + Math.random() * 10,
      o = t ? 12 - Math.random() * 95 : -78 + Math.random() * 64,
      s = this.biomeIdx === 2,
      c = s ? 0.12 : 1.6,
      l = s ? 0.1 : 0.65;
    ((n[r] = i),
      (n[r + 1] = a),
      (n[r + 2] = o),
      (n[r + 3] = i - (s ? 0.06 : 0.18)),
      (n[r + 4] = a - c),
      (n[r + 5] = o + l));
  }
  buildCar() {
    ((this.car = zd(this.shadowTex, this.stripeTex)),
      this.scene.add(this.car.root),
      (this.muzzleLight = new Ps(0xffc86a, 0, 16, 1.8)),
      this.muzzleLight.position.set(0, 0.1, -1.4),
      this.car.gunElevation.add(this.muzzleLight));
    let e = new yi({
        color: 0xff2222,
        alphaMap: this.tex.streak,
        transparent: !0,
        opacity: 0,
        depthWrite: !1,
        blending: 2,
      }),
      t = new Mo(0.55, 7);
    (t.rotateX(-Math.PI / 2), e.color.multiplyScalar(2), (this.tailStreakMat = e));
    [-0.72, 0.72].forEach((n) => {
      let r = new X(t, e);
      (r.position.set(n, 0.015, 5.6), (r.renderOrder = 2), this.car.root.add(r), this.tailStreaks.push(r));
    });
    let n = new yi({
        color: 0xfff1c8,
        alphaMap: this.tex.streak,
        transparent: !0,
        opacity: 0,
        depthWrite: !1,
        blending: 2,
      }),
      r = new Mo(1.3, 12);
    (r.rotateX(-Math.PI / 2), (this.headStreakMat = n));
    [-0.9, 0.9].forEach((e) => {
      let t = new X(r, n);
      (t.position.set(e, 0.015, -9), (t.renderOrder = 2), this.car.root.add(t));
    });
  }
  buildPlow() {
    let g = new ir(),
      steel = new Ko({ color: 0x3a3f46, metalness: 0.85, roughness: 0.38 }),
      dark = new Ko({ color: 0x1a1c20, metalness: 0.7, roughness: 0.55 }),
      tip = new Ko({ color: 0xc9ccd2, metalness: 0.95, roughness: 0.22 }),
      stripe = new Ko({ color: 0xffb020, metalness: 0.3, roughness: 0.5, emissive: 0xff9000, emissiveIntensity: 0.9 });
    [-1, 1].forEach((s) => {
      let p = new X(new Z(1.62, 0.95, 0.12), steel);
      (p.position.set(s * 0.74, 0.66, -2.92), (p.rotation.y = s * 0.32), (p.rotation.x = -0.22), (p.castShadow = !0), g.add(p));
      let w = new X(new Z(1.5, 0.16, 0.14), stripe);
      (w.position.set(s * 0.74, 1.08, -3.02), (w.rotation.y = s * 0.32), g.add(w));
      let a = new X(new Z(0.1, 0.1, 0.62), dark);
      (a.position.set(s * 0.62, 0.48, -2.62), g.add(a));
    });
    let bar = new X(new pa(0.07, 0.07, 3.0, 10), dark);
    ((bar.rotation.z = Math.PI / 2), bar.position.set(0, 0.3, -2.92), g.add(bar));
    let cg = new ma(0.11, 0.6, 8);
    cg.rotateX(-Math.PI / 2);
    for (let i = 0; i < 7; i++) {
      let x = (i - 3) * 0.46,
        c = new X(cg, tip);
      (c.position.set(x, 0.62, -3.4 + Math.abs(x) * 0.33), (c.rotation.y = -x * 0.12), (c.castShadow = !0), g.add(c));
    }
    (this.car.root.add(g), (this.plow = g));
  }
  buildCrosshair() {
    let st = document.createElement(`style`);
    ((st.textContent = `
.dlx{position:fixed;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;pointer-events:none;z-index:40;display:none;transition:transform 80ms ease-out}
.dlx i{position:absolute;display:block;background:#fff;box-shadow:0 0 0 1.5px rgba(0,0,0,.65);border-radius:2px;transition:background 80ms}
.dlx i.r{inset:8px;background:transparent!important;border:2.5px solid #fff;border-radius:50%;box-shadow:0 0 0 1.5px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(0,0,0,.35)}
.dlx .d{left:26px;top:26px;width:4px;height:4px;border-radius:50%}
.dlx .t1,.dlx .t3{width:3px;height:10px;left:26.5px}.dlx .t1{top:-4px}.dlx .t3{bottom:-4px}
.dlx .t2,.dlx .t4{height:3px;width:10px;top:26.5px}.dlx .t2{right:-4px}.dlx .t4{left:-4px}
.dlx .x1,.dlx .x2{width:4px;height:30px;left:26px;top:13px;background:#fff;opacity:0}
.dlx .x1{transform:rotate(45deg)}.dlx .x2{transform:rotate(-45deg)}
.dlx b{position:absolute;top:60px;left:50%;transform:translateX(-50%);white-space:nowrap;font:800 12px/1 system-ui,sans-serif;letter-spacing:.06em;color:#fff;text-shadow:0 1px 3px #000,0 0 2px #000}
.dlx.on i:not(.x1):not(.x2){background:#ff3030}.dlx.on i.r{background:transparent!important;border-color:#ff3030}.dlx.on{transform:scale(.82)}
.dlx.far i:not(.x1):not(.x2){background:#9ca3af}.dlx.far i.r{background:transparent!important;border-color:#9ca3af}
.dlx.hit .x1,.dlx.hit .x2{opacity:1}.dlx.kill .x1,.dlx.kill .x2{opacity:1;background:#ff3030;height:40px;top:8px}
`),
      document.head.appendChild(st));
    let c = document.createElement(`div`);
    ((c.className = `dlx`), (c.innerHTML = `<i class="r"></i><i class="d"></i><i class="t1"></i><i class="t2"></i><i class="t3"></i><i class="t4"></i><i class="x1"></i><i class="x2"></i><b></b>`), document.body.appendChild(c));
    ((this.xhair = c), (this.xhairStyle = st), (this.xhairLabel = c.querySelector(`b`)), (this.hitMarkT = 0), (this.killMarkT = 0), (this._aimNDC = new K()), (this._xState = ``));
  }
  updateCrosshair(e, state, label, ndc) {
    let c = this.xhair;
    if (!c) return;
    let show = this.phase === `playing`;
    c.style.display = show ? `block` : `none`;
    let cv = this.renderer.domElement;
    cv.style.cursor = show ? `none` : ``;
    if (!show) return;
    let rc = cv.getBoundingClientRect();
    ((c.style.left = rc.left + ((ndc.x + 1) / 2) * rc.width + `px`), (c.style.top = rc.top + ((1 - ndc.y) / 2) * rc.height + `px`));
    ((this.hitMarkT -= e), (this.killMarkT -= e));
    let cls = `dlx` + (state ? ` ` + state : ``) + (this.killMarkT > 0 ? ` kill` : this.hitMarkT > 0 ? ` hit` : ``);
    cls !== this._xState && ((c.className = cls), (this._xState = cls));
    this.xhairLabel.textContent !== label && (this.xhairLabel.textContent = label);
  }
  buildKillPops() {
    this.killPops = [];
    let geo = new Mo(1, 0.5);
    for (let i = 0; i < 14; i++) {
      let c = document.createElement(`canvas`);
      ((c.width = 256), (c.height = 128));
      let t = new la(c);
      t.colorSpace = gt;
      let m = new yi({ map: t, transparent: !0, depthTest: !1, depthWrite: !1, toneMapped: !1 }),
        mesh = new X(geo, m);
      ((mesh.visible = !1), (mesh.renderOrder = 50), this.scene.add(mesh), this.killPops.push({ mesh, canvas: c, tex: t, life: 0, x: 0, y: 0, z: 0 }));
    }
  }
  spawnKillPop(x, y, z, pts, big) {
    let p = this.killPops && (this.killPops.find((e) => e.life <= 0) || this.killPops[0]);
    if (!p) return;
    let g = p.canvas.getContext(`2d`);
    g.clearRect(0, 0, 256, 128);
    // red X mark
    (g.save(), g.translate(52, 64), (g.lineCap = `round`), (g.strokeStyle = `rgba(0,0,0,0.75)`), (g.lineWidth = 26));
    for (let k = 0; k < 2; k++) (g.beginPath(), g.moveTo(-30, -30), g.lineTo(30, 30), g.moveTo(30, -30), g.lineTo(-30, 30), g.stroke(), (g.strokeStyle = big ? `#ffb020` : `#ff2a2a`), (g.lineWidth = 15));
    g.restore();
    (g.font = `900 46px system-ui, sans-serif`), (g.textBaseline = `middle`), (g.lineWidth = 9), (g.strokeStyle = `rgba(0,0,0,0.8)`), (g.fillStyle = `#ffffff`);
    (g.strokeText(`KILL`, 100, 42), g.fillText(`KILL`, 100, 42));
    ((g.font = `800 34px system-ui, sans-serif`), (g.fillStyle = `#ffd24a`), g.strokeText(`+${pts}`, 100, 92), g.fillText(`+${pts}`, 100, 92));
    ((p.tex.needsUpdate = !0), (p.life = 1.1), (p.max = 1.1), (p.x = x), (p.y = y), (p.z = z), (p.mesh.visible = !0));
  }
  updateKillPops(e, t) {
    if (!this.killPops) return;
    for (let p of this.killPops) {
      if (p.life <= 0) continue;
      ((p.life -= e), (p.z += t * e * 0.55), (p.y += e * 1.6));
      let k = 1 - p.life / p.max,
        d = Math.max(8, this.camera.position.distanceTo(p.mesh.position)),
        s = (d / 6.5) * (k < 0.12 ? 0.6 + (k / 0.12) * 0.55 : 1.15 - (k - 0.12) * 0.15);
      (p.mesh.position.set(p.x, p.y, p.z), p.mesh.quaternion.copy(this.camera.quaternion), p.mesh.scale.set(s, s, 1), (p.mesh.material.opacity = Math.min(1, p.life / 0.35)));
      (p.life <= 0 || p.z > 6) && ((p.life = 0), (p.mesh.visible = !1));
    }
  }
  buildPools() {
    let e = new Z(0.15, 0.15, 1.55);
    for (let t = 0; t < 140; t++) {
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
          dmg: 1,
          targetZombieId: null,
        }));
    }
    let t = new Z(0.25, 0.25, 0.25);
    for (let e = 0; e < 160; e++) {
      let e = new X(t, new Ko({ color: 0xf97316, roughness: 0.8 }));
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
          spin: new q(),
        }));
    }
    ((this.fxAlpha = new DL_Particles(1400, !1)),
      (this.fxAdd = new DL_Particles(1400, !0)),
      this.scene.add(this.fxAlpha.mesh),
      this.scene.add(this.fxAdd.mesh));
    for (let e = 0; e < 6; e++) {
      let e = new yi({
        color: 0xffb060,
        transparent: !0,
        opacity: 0,
        depthWrite: !1,
        blending: 2,
        side: 2,
      });
      e.color.multiplyScalar(4);
      let t = new X(new No(0.82, 1, 48), e);
      ((t.rotation.x = -Math.PI / 2), (t.visible = !1), (t.renderOrder = 7), this.scene.add(t), this.rings.push({ mesh: t, life: 0, max: 1, r0: 1, r1: 10, y: 0.2, anchored: !0 }));
    }
    let n = new Mo(0.32, 1.3);
    n.rotateX(-Math.PI / 2);
    ((this.skid = new Hi(
      n,
      new yi({ color: 0x050505, transparent: !0, opacity: 0.5, depthWrite: !1 }),
      320,
    )),
      (this.skid.frustumCulled = !1),
      (this.skid.renderOrder = 1));
    for (let e = 0; e < 320; e++)
      (this.skidData.push({ x: 0, z: 999, a: 0 }),
        this._dummy.position.set(0, -10, 0),
        this._dummy.scale.setScalar(0),
        this._dummy.updateMatrix(),
        this.skid.setMatrixAt(e, this._dummy.matrix));
    this.scene.add(this.skid);
  }
