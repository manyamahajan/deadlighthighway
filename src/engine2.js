  bindEvents() {
    (window.addEventListener(`resize`, this.handleResize),
      window.addEventListener(`keydown`, this.handleKeyDown),
      window.addEventListener(`keyup`, this.handleKeyUp),
      window.addEventListener(`blur`, this.handleBlur),
      window.addEventListener(`pointermove`, this.handlePointerMove),
      window.addEventListener(`pointerdown`, this.handlePointerDown),
      window.addEventListener(`pointerup`, this.handlePointerUp),
      window.addEventListener(`wheel`, this.handleWheel, { passive: !0 }),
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
    if (
      ((this.camera.aspect = e / t),
      this.camera.updateProjectionMatrix(),
      this.renderer.setSize(e, t),
      this.renderer.setPixelRatio(this.pixelRatioFor(this.quality)),
      this.post)
    ) {
      let e = new K();
      (this.renderer.getDrawingBufferSize(e), this.post.setSize(e.x, e.y));
    }
  };
  handleWheel = (e) => {
    this.phase === `playing` && Math.abs(e.deltaY) > 4 && this.cycleWeapon(e.deltaY > 0 ? 1 : -1);
  };
  handleKeyDown = (e) => {
    let t = e.code;
    if ((this.keys.add(t), t === `KeyM`)) {
      this.toggleMute();
      return;
    }
    if (t === `Escape`) {
      this.phase === `playing` ? this.pauseGame() : this.phase === `paused` && this.resumeGame();
      return;
    }
    if (this.phase === `shop`) {
      (t === `Enter` || t === `Space`) && (e.preventDefault(), this.closeShop());
      return;
    }
    if (this.phase === `playing`) {
      if (t.startsWith(`Digit`)) {
        let e = Number(t.slice(5)) - 1;
        e >= 0 && e < 4 && this.selectWeapon(e);
      } else
        t === `KeyQ`
          ? this.cycleWeapon(1)
          : t === `KeyE` || t === `KeyF`
            ? this.throwMine()
            : (t === `KeyR` || t === `KeyG`) && this.useEmp();
      return;
    }
    (t !== `Enter` && t !== `Space`) ||
      this.phase !== `gameover` ||
      (e.preventDefault(), this.startNewRun());
  };
  handleKeyUp = (e) => {
    this.keys.delete(e.code);
  };
  handleBlur = () => {
    (this.keys.clear(), (this.pointerDown = !1));
  };
  handlePointerMove = (e) => {
    if (e.target && e.target.closest && e.target.closest(`[data-touchui]`)) return;
    if (e.pointerType === `touch` && !(e.target === this.renderer.domElement)) return;
    let t = this.renderer.domElement.getBoundingClientRect();
    t.width <= 0 ||
      t.height <= 0 ||
      ((this.pointerNDC.x = ((e.clientX - t.left) / t.width) * 2 - 1),
      (this.pointerNDC.y = -((e.clientY - t.top) / t.height) * 2 + 1),
      (this.hasPointerMoved = !0));
  };
  handlePointerDown = (e) => {
    if (e.button !== 0) return;
    e.pointerType === `touch` && this.phase === `playing` && this.handlePointerMove(e);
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
      (this.upg = { armor: 0, turret: 0, nitro: 0, ram: 0 }),
      this.recalcStats(),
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
      (this.weapon = 0),
      (this.unlocked = { mg: !0, shotgun: !1, rocket: !1, flame: !1 }),
      (this.shells = 0),
      (this.rockets = 0),
      (this.fuel = 0),
      (this.mineCount = 2),
      (this.empCount = 1),
      (this.scrap = 0),
      (this.shopTimer = 0),
      (this.dayTime = 0.12),
      (this.bossSpawned = !1),
      (this.slipTimer = 0),
      (this.swerveMeter = 0),
      (this.hazardTimer = 7),
      (this.landmarkTimer = 2.5),
      (this.carDrop = 0),
      this.setBiome(0, !0),
      this.car.root.position.set(0, 0, 0),
      this.car.bodyGroup.rotation.set(0, 0, 0),
      (this.aimRing.visible = !1),
      this.emitHud(!0));
  }
  recalcStats() {
    let e = this.maxHull;
    ((this.maxHull = 100 + this.upg.armor * 20),
      (this.maxBoost = 100 + this.upg.nitro * 25),
      (this.hull = Math.min(this.maxHull, this.hull + Math.max(0, this.maxHull - e))));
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
    if (e === `drive`) {
      (this.touchDrive = t), t && this.audio.unlock();
      return;
    }
    if (e === `aim`) {
      ((this.touchAim = t), t && !this.hasPointerMoved && this._aimNDC && (this.pointerNDC.copy(this._aimNDC), (this.hasPointerMoved = !0)));
      return;
    }
    if (e === `touchmode`) {
      this.touchMode = !!t;
      return;
    }
    if (e === `weapon`) {
      t && this.cycleWeapon(1);
      return;
    }
    if (e === `mine`) {
      t && this.throwMine();
      return;
    }
    if (e === `emp`) {
      t && this.useEmp();
      return;
    }
    let n = {
      left: `KeyA`,
      right: `KeyD`,
      shoot: `Space`,
      boost: `ShiftLeft`,
    };
    t ? (this.audio.unlock(), this.keys.add(n[e])) : this.keys.delete(n[e]);
  }
  clearDynamicEntities() {
    if (this.killPops) for (let p of this.killPops) ((p.life = 0), (p.mesh.visible = !1));
    (this.zombies.forEach((e) => this.scene.remove(e.rig.root)),
      (this.zombies = []),
      this.corpses.forEach((e) => this.scene.remove(e.rig.root)),
      (this.corpses = []),
      this.debris.forEach((e) => this.scene.remove(e.obj)),
      (this.debris = []),
      this.boss && (this.scene.remove(this.boss.rig.root), this.scene.remove(this.boss.tele), (this.boss = null)),
      this.obstacles.forEach((e) => this.scene.remove(e.mesh)),
      (this.obstacles = []),
      this.pickups.forEach((e) => this.scene.remove(e.mesh)),
      (this.pickups = []),
      this.activeBolts.forEach((e) => this.scene.remove(e.group)),
      (this.activeBolts = []),
      this.rocketsLive.forEach((e) => this.scene.remove(e.mesh)),
      (this.rocketsLive = []),
      this.mines.forEach((e) => this.scene.remove(e.group)),
      (this.mines = []),
      this.enemyShots.forEach((e) => (this.scene.remove(e.mesh), this.scene.remove(e.marker))),
      (this.enemyShots = []),
      this.clearBossFx(),
      this.hazards.forEach((e) => this.scene.remove(e.mesh)),
      (this.hazards = []),
      this.landmarks.forEach((e) => this.scene.remove(e.group)),
      (this.landmarks = []),
      this.decals.forEach((e) => ((e.life = 0), (e.mesh.visible = !1))),
      this.rings.forEach((e) => ((e.life = 0), (e.mesh.visible = !1))),
      this.skidData.forEach((e) => (e.z = 999)),
      this.fxAdd.clear(),
      this.fxAlpha.clear(),
      this.bullets.forEach((e) => {
        ((e.active = !1), (e.mesh.visible = !1));
      }),
      this.particles.forEach((e) => {
        ((e.active = !1), (e.mesh.visible = !1));
      }));
  }
  setBanner(e, t, n = 2.6) {
    ((this.banner = e), (this.bannerText = t), (this.bannerTimer = n));
  }
  setBiome(e, t = !1) {
    ((this.biomeIdx = e),
      t &&
        (this.biomeTerrain.setHex(DL_BIOMES[e].terrain),
        this.biomeMount.setHex(DL_BIOMES[e].mount),
        this.sceneryTrees.forEach((t) => this.placeScenery(t, e)),
        this.grassData.forEach((t, n) => {
          (this.grassColorFor(this._colorA, e), this.grassMesh.setColorAt(n, this._colorA), (t.biomeScale = DL_BIOMES[e].gScale));
        }),
        this.grassMesh.instanceColor && (this.grassMesh.instanceColor.needsUpdate = !0)));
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
      (this.setBanner(`zombie_start`, `Zombie Outbreak — Aim at Targets to Fire`, 2.8),
        (this.modeTimer = 18 + Math.random() * 7),
        (this.zombieSpawnTimer = 0.2),
        (this.flickerDipTimer = 0.14),
        (this.bossSpawned = !1),
        (this.flickerCooldown = 2.5 + Math.random() * 2.5));
      for (let e = 0; e < 6; e++)
        this.spawnZombie(-60 - e * 13 - Math.random() * 4);
    } else {
      ((this.stormsSurvived += 1),
        (this.hull = Math.min(this.maxHull, this.hull + 18)),
        (this.ammo = this.maxAmmo),
        (this.score += 500 * this.stormsSurvived),
        (this.scrap += 30 + this.stormsSurvived * 15),
        (this.modeTimer = 12 + Math.random() * 8),
        (this.sirenActive = !1),
        this.audio.playDawnClear());
      for (let e = this.zombies.length - 1; e >= 0; e--) {
        let t = this.zombies[e];
        (this.smoke(t.x, 1.2, t.z, 1.3, !1, !0),
          this.fire(t.x, 1, t.z, 0.8, !0),
          this.corpses.length < 16 && t.z > -90
            ? this.makeCorpse(t, `dawn`)
            : this.scene.remove(t.rig.root));
      }
      ((this.zombies = []),
        (this.lockedZombie = null),
        this.enemyShots.forEach((e) => (this.scene.remove(e.mesh), this.scene.remove(e.marker))),
        (this.enemyShots = []),
        this.clearBossFx(),
        this.stormsSurvived % 2 == 0
          ? (this.audio.playPowerupUnlock(),
            (this.stormsSurvived / 2) % 2 == 1
              ? ((this.ramShieldTimer = 28),
                this.setBanner(`powerup_ram`, `2 Storms Survived — Spiked Ram Blockade Armed!`, 3.2))
              : ((this.gatlingTimer = 26),
                this.setBanner(`powerup_gatling`, `2 Storms Survived — Road-Sweeper Gatling Armed!`, 3.2)))
          : this.setBanner(`day_return`, `Storm Cleared — +18 Hull · Garage opening…`, 2.6),
        (this.shopTimer = 2));
    }
  }
  pickArchetype() {
    let e = this.stormsSurvived,
      t = this.zombies.reduce((e, t) => e + (t.archetype === `spitter` ? 1 : 0), 0),
      n = this.zombies.reduce((e, t) => e + (t.archetype === `climber` ? 1 : 0), 0),
      r = [
        [`shambler`, 30],
        [`sprinter`, 16 + e * 2],
        [`lunger`, 13 + e * 1.5],
        [`brute`, 7 + e * 2],
        [`spitter`, t >= 3 ? 0 : 5 + e * 2],
        [`bloater`, 6 + e * 1.5],
        [`climber`, n >= 5 ? 0 : 6 + e * 2],
      ],
      i = r.reduce((e, t) => e + t[1], 0),
      a = Math.random() * i;
    for (let [e, t] of r) if (((a -= t), a <= 0)) return e;
    return `shambler`;
  }
  spawnZombie(e, t, n) {
    if (this.zombies.length >= Math.min(30, 20 + this.stormsSurvived * 2)) return;
    let r = n || this.pickArchetype(),
      i = Yd(r, this.shadowTex),
      a = G.clamp(t ?? (Math.random() - 0.5) * 13, -7, 7),
      o = e ?? -116 - Math.random() * 24;
    (i.root.position.set(a, 0, o), this.scene.add(i.root));
    let s =
        r === `brute`
          ? 4
          : r === `bloater`
            ? 3
            : r === `spitter` || r === `climber` || r === `shambler`
              ? 2
              : 1,
      c =
        r === `lunger`
          ? 16.5
          : r === `sprinter`
            ? 13.2
            : r === `brute`
              ? 4.8
              : r === `bloater`
                ? 3.6
                : r === `climber`
                  ? 11
                  : r === `spitter`
                    ? 7.5
                    : 6.8;
    s = Math.ceil(s * (1 + this.stormsSurvived * 0.12));
    this.zombies.push({
      id: this.nextZombieId++,
      rig: i,
      archetype: r,
      x: a,
      z: o,
      speed: c,
      hp: s,
      maxHp: s,
      hitFlashTimer: 0,
      animPhase: Math.random() * Math.PI * 2,
      lunged: !1,
      burnTimer: 0,
      stunTimer: 0,
      attached: -1,
      holdZ: -38 - Math.random() * 14,
      holdTimer: 8 + Math.random() * 4,
      throwTimer: 1.2 + Math.random() * 1.5,
    });
  }
  spawnBoss() {
    let type = DL_BOSSES[this.stormsSurvived % DL_BOSSES.length],
      e = Yd(`boss`, this.shadowTex, type.rig);
    (e.root.position.set(0, 0, -150), this.scene.add(e.root));
    let t = Math.round((90 + this.stormsSurvived * 40) * type.hp),
      n = new yi({ color: 0xff2020, transparent: !0, opacity: 0, depthWrite: !1, blending: 2 });
    n.color.multiplyScalar(2);
    let r = new X(new Mo(4.4, 1), n);
    ((r.rotation.x = -Math.PI / 2), (r.renderOrder = 3), (r.visible = !1), this.scene.add(r));
    ((this.boss = {
      rig: e,
      x: 0,
      z: -150,
      y: 0,
      hp: t,
      max: t,
      state: `approach`,
      timer: 0,
      throwTimer: 2,
      targetX: 0,
      flash: 0,
      anim: 0,
      vy: 0,
      tele: r,
      stun: 0,
      hitCar: !1,
      type: type.id,
      name: type.name,
      atk1: 2,
      atk2: 4.5,
      atk3: 7,
    }),
      (this.bossSpawned = !0),
      this.audio.playBossRoar(),
      this.setBanner(`boss`, `${type.name} INCOMING — ${type.hint}`, 4),
      (this.cameraShake = Math.max(this.cameraShake, 0.5)));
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
    if (this.inSpan(`bridge`, i, 6) && this.landmarks.some((e) => e.collapse)) return;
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
  spawnHazard() {
    if (this.hazards.length >= 4) return;
    let e = [-4.5, 0, 4.5],
      t = e[Math.floor(Math.random() * e.length)],
      n = -150;
    if (this.obstacles.some((e) => Math.abs(e.z - n) < 12 && Math.abs(e.x - t) < 3)) return;
    let r = DL_BIOMES[this.biomeIdx].id,
      i = Math.random() < (r === `desert` || r === `city` ? 0.45 : 0.6) ? `oil` : `fire`,
      a = new ir(),
      o;
    if (i === `oil`) {
      let e = new Ko({
        color: 0xffffff,
        map: this.tex.oilSheen,
        alphaMap: this.tex.oil,
        transparent: !0,
        roughness: 0.05,
        metalness: 0.85,
        envMap: this.scene.environment,
        envMapIntensity: 0.8,
        depthWrite: !1,
        polygonOffset: !0,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -4,
      });
      ((o = new X(new Mo(5, 8), e)), (o.rotation.x = -Math.PI / 2), (o.rotation.z = Math.random() * 0.4), (o.position.y = 0.012), (o.renderOrder = 2), a.add(o));
    } else {
      let e = new yi({ map: this.tex.scorch, transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      ((o = new X(new Mo(5.5, 8), e)), (o.rotation.x = -Math.PI / 2), (o.position.y = 0.012), (o.renderOrder = 2), a.add(o));
      let t = new X(new pa(0.4, 0.4, 1.1, 10), new Ko({ color: 0x7f1d1d, roughness: 0.6, metalness: 0.4 }));
      (t.position.set(1.6, 0.55, -2.2), (t.castShadow = !0), a.add(t));
      let n = t.clone();
      (n.position.set(-1.7, 0.55, 2.4), (n.rotation.z = Math.PI / 2), (n.position.y = 0.4), a.add(n));
    }
    (a.position.set(t, 0, n),
      this.scene.add(a),
      this.hazards.push({ kind: i, x: t, z: n, halfW: 2.3, halfD: 3.7, mesh: a, surface: o, warned: !1, fireAcc: 0 }));
  }
  inSpan(e, t, n = 0) {
    for (let r of this.landmarks)
      if (r.type === e && t < r.z + n && t > r.z - r.len - n) return !0;
    return !1;
  }
  spawnLandmark() {
    let e = this.landmarks.reduce((e, t) => Math.min(e, t.z - t.len), 0);
    if (e < -150) return !1;
    let t = DL_BIOMES[this.biomeIdx].id,
      n = [
        [`cars`, 26],
        [`wreckfire`, this.weatherMode === `zombie` ? 22 : 12],
        [`gas`, t === `city` ? 8 : 14],
        [`tunnel`, t === `city` || t === `snow` ? 18 : 10],
        [`bridge`, t === `desert` ? 8 : 15],
      ],
      r = n.reduce((e, t) => e + t[1], 0),
      i = Math.random() * r,
      a = `cars`;
    for (let [e, t] of n) if (((i -= t), i <= 0)) {
      a = e;
      break;
    }
    let o = -232,
      s = { type: a, group: null, z: o, len: 0, front: 0, fires: [], lightMats: null, collapse: null, side: Math.random() < 0.5 ? -1 : 1 };
    if (a === `cars` || a === `wreckfire`) {
      let e = new ir(),
        t = a === `wreckfire` ? 1 : 2 + Math.floor(Math.random() * 3);
      for (let n = 0; n < t; n++) {
        let t = a === `wreckfire` || Math.random() < 0.2,
          r = DL_buildRustCar(t),
          i = n % 2 == 0 ? s.side : Math.random() < 0.6 ? s.side : -s.side;
        (r.position.set(i * (11.8 + Math.random() * 3.5), 0, -n * (6 + Math.random() * 6)),
          (r.rotation.y += Math.random() < 0.5 ? 0 : Math.PI),
          e.add(r),
          t && s.fires.push(new q(r.position.x, 1.2, r.position.z), new q(r.position.x, 0.9, r.position.z + 1.4)));
      }
      ((s.group = e), (s.len = t * 12), (s.front = 4));
    } else if (a === `gas`) {
      let e = this.weatherMode === `zombie` && Math.random() < 0.6,
        t = DL_buildGasStation(e);
      ((t.group.position.x = s.side * 23.6),
        s.side < 0 && (t.group.rotation.y = Math.PI),
        (s.group = t.group),
        (s.len = 18),
        (s.front = 18),
        (s.lightMats = t.lightMats),
        (s.fires = t.fires.map((e) => (s.side < 0 ? new q(-e.x - 23.6, e.y, -e.z) : new q(e.x + 23.6, e.y, e.z)))));
      t.group.position.z = 0;
      let n = new ir();
      (n.add(t.group), (s.group = n));
    } else if (a === `tunnel`) ((s.len = 84), (s.group = DL_buildTunnel(84)), (s.front = 2));
    else if (a === `bridge`) {
      ((s.len = 96), (s.group = DL_buildBridge(96)), (s.front = 8));
      if (Math.random() < 0.6) {
        let e = Math.random() < 0.5 ? -1 : 1,
          t = e < 0 ? -9.25 : -1.6,
          n = e < 0 ? 1.6 : 9.25,
          r = -38 - Math.random() * 34,
          i = new X(new Mo(n - t, 7.5), new yi({ map: this.tex.hole, transparent: !0, depthWrite: !1, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
        ((i.rotation.x = -Math.PI / 2), i.position.set((t + n) / 2, 0.014, r), (i.visible = !1), (i.renderOrder = 2), s.group.add(i));
        let a = new X(new Mo(n - t, 7.5), new yi({ map: this.tex.crack, transparent: !0, depthWrite: !1, opacity: 0, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
        ((a.rotation.x = -Math.PI / 2), a.position.set((t + n) / 2, 0.016, r), (a.renderOrder = 2), s.group.add(a));
        let o = new X(new Z(n - t - 0.3, 0.6, 7.2), DL_mats().darkConcrete);
        (o.position.set((t + n) / 2, -0.32, r), (o.visible = !1), s.group.add(o));
        s.collapse = { xMin: t, xMax: n, localZ: r, state: `intact`, hole: i, crack: a, chunk: o, chunkVy: 0, hit: !1 };
      }
    }
    return ((s.group.position.z = o), this.scene.add(s.group), this.landmarks.push(s), !0);
  }
  // ---------- FX helpers ----------
  fire(e, t, n, r = 1, i = !0) {
    let a = Math.max(1, Math.round(2 * r * this.fxMult));
    for (let o = 0; o < a; o++) {
      let a = 0.6 + Math.random() * 0.5;
      this.fxAdd.spawn(
        e + (Math.random() - 0.5) * 0.9 * r,
        t + Math.random() * 0.3,
        n + (Math.random() - 0.5) * 0.9 * r,
        (Math.random() - 0.5) * 0.8,
        1.5 + Math.random() * 2.2,
        (Math.random() - 0.5) * 0.8,
        a,
        0.55 * r,
        0.15 * r,
        5,
        2.4,
        0.6,
        0.9,
        1.6,
        0.2,
        0.02,
        0.8,
        -3,
        0,
        i,
      );
    }
    Math.random() < 0.3 * this.fxMult && this.smoke(e, t + 1.6 * r, n, r * 0.9, !0, i);
  }
  smoke(e, t, n, r = 1, i = !1, a = !0) {
    let o = i ? 0.06 + Math.random() * 0.05 : 0.3 + Math.random() * 0.2;
    this.fxAlpha.spawn(
      e + (Math.random() - 0.5) * 0.6 * r,
      t,
      n + (Math.random() - 0.5) * 0.6 * r,
      (Math.random() - 0.5) * 1.2,
      1 + Math.random() * 1.4,
      (Math.random() - 0.5) * 1.2,
      1.4 + Math.random() * 1.2,
      0.7 * r,
      2.8 * r,
      o,
      o,
      o * 1.05,
      i ? 0.75 : 0.5,
      o * 1.6,
      o * 1.6,
      o * 1.7,
      0.7,
      -0.5,
      0,
      a,
    );
  }
  blood(e, t, n, r, i = 6) {
    let a = Math.max(2, Math.round(r * this.fxMult));
    for (let r = 0; r < a; r++)
      this.fxAlpha.spawn(
        e,
        t,
        n,
        (Math.random() - 0.5) * i,
        1.5 + Math.random() * i * 0.8,
        (Math.random() - 0.5) * i - 1.5,
        0.5 + Math.random() * 0.5,
        0.1 + Math.random() * 0.16,
        0.06,
        0.32,
        0.012,
        0.01,
        1,
        0.16,
        0.005,
        0.005,
        0.3,
        20,
        1,
        !0,
      );
    for (let r = 0; r < Math.max(1, Math.round(a / 3)); r++)
      this.fxAlpha.spawn(e, t, n, (Math.random() - 0.5) * 2, 0.5 + Math.random(), (Math.random() - 0.5) * 2, 0.35 + Math.random() * 0.2, 0.25, 0.8, 0.35, 0.02, 0.02, 0.6, 0.2, 0.01, 0.01, 2.5, 1, 0, !0);
  }
  sparks(e, t, n, r, i = 5, a = 2.2, o = 0.6) {
    let s = Math.max(2, Math.round(r * this.fxMult));
    for (let r = 0; r < s; r++)
      this.fxAdd.spawn(e, t, n, (Math.random() - 0.5) * 12, 2 + Math.random() * 9, (Math.random() - 0.5) * 12, 0.25 + Math.random() * 0.3, 0.09, 0.03, i, a, o, 1, i * 0.6, a * 0.3, o * 0.2, 0.6, 16, 1, !0);
  }
  ring(e, t, n, r, i, a, o = !0) {
    let s = this.rings.find((e) => e.life <= 0) || this.rings[0];
    ((s.life = i),
      (s.max = i),
      (s.r1 = r),
      (s.x = e),
      (s.y = t),
      (s.z = n),
      (s.anchored = o),
      s.mesh.material.color.setHex(a).multiplyScalar(4),
      (s.mesh.visible = !0));
  }
  addDecal(e, t, n, r, i = 14) {
    let a = this.decals.find((e) => e.life <= 0);
    if (!a) {
      if (this.decals.length < 48) {
        let e = new X(
          new Mo(1, 1),
          new Ko({ transparent: !0, depthWrite: !1, roughness: 0.3, metalness: 0.1, polygonOffset: !0, polygonOffsetFactor: -1, polygonOffsetUnits: -3 }),
        );
        ((e.rotation.x = -Math.PI / 2), (e.renderOrder = 1), (e.receiveShadow = !0), this.scene.add(e), (a = { mesh: e, life: 0, max: 1 }), this.decals.push(a));
      } else a = this.decals.reduce((e, t) => (t.life < e.life ? t : e));
    }
    let o = a.mesh.material;
    (o.map !== this.tex[e] && ((o.map = this.tex[e]), (o.needsUpdate = !0)),
      (o.roughness = e === `blood` ? 0.25 : 0.95),
      (o.opacity = 1),
      (a.life = i),
      (a.max = i),
      a.mesh.position.set(t, 0.008 + Math.random() * 0.004, n),
      a.mesh.scale.set(r, r, 1),
      (a.mesh.rotation.z = Math.random() * Math.PI * 2),
      (a.mesh.visible = !0));
  }
  explode(e, t, n, r = 6, i = 10, a = {}) {
    let o = a.scale ?? 1,
      s = Math.round(22 * o * this.fxMult);
    for (let r = 0; r < s; r++) {
      let r = Math.random() * Math.PI * 2,
        i = Math.random() * 6 * o;
      this.fxAdd.spawn(e, t + 0.4, n, Math.cos(r) * i, 2 + Math.random() * 6 * o, Math.sin(r) * i, 0.45 + Math.random() * 0.45, 1.4 * o, 0.3 * o, 9, 5, 1.6, 1, 2.4, 0.35, 0.05, 2.6, -2, 0, !0);
    }
    for (let r = 0; r < Math.round(12 * o * this.fxMult); r++)
      this.fxAlpha.spawn(e + (Math.random() - 0.5) * 2 * o, t + 0.8, n + (Math.random() - 0.5) * 2 * o, (Math.random() - 0.5) * 3, 1.5 + Math.random() * 3, (Math.random() - 0.5) * 3, 1.8 + Math.random() * 1.6, 1.4 * o, 4.2 * o, 0.07, 0.06, 0.055, 0.85, 0.28, 0.27, 0.26, 0.9, -0.6, 0, !0);
    (this.sparks(e, t + 0.5, n, 26 * o),
      this.spawnBurst(e, t + 0.4, n, 0x27272a, Math.round(10 * o)),
      this.ring(e, 0.25, n, r * 1.6, 0.5, 0xffa040),
      this.addDecal(`scorch`, e, n, r * 0.9, 16),
      this.boomLight.position.set(e, t + 2.2, n),
      (this.boomLight.intensity = 90 * o),
      this.audio.playExplosion(o > 1.3));
    let c = Math.hypot(e - this.carX, n);
    ((this.cameraShake = Math.max(this.cameraShake, G.clamp(0.9 - c / 60, 0.15, 0.9) * Math.min(1.4, o))),
      (this.aberrKick = Math.max(this.aberrKick || 0, Math.min(0.004, 0.003 * o))));
    for (let a = this.zombies.length - 1; a >= 0; a--) {
      let o = this.zombies[a];
      if (!o || o.attached >= 0) continue;
      let s = Math.hypot(o.x - e, o.z - n);
      s < r && ((o.burnTimer = Math.max(o.burnTimer, 1.5)), this.damageZombie(a, o, i * (1 - (s / r) * 0.5), `blast`, o.x - e, o.z - n));
    }
    if (this.boss) {
      let t = Math.hypot(this.boss.x - e, this.boss.z - n);
      t < r + 2.5 && this.damageBoss(i * (1 - (t / (r + 2.5)) * 0.5));
    }
    for (let t = this.obstacles.length - 1; t >= 0; t--) {
      let a = this.obstacles[t];
      Math.hypot(a.x - e, a.z - n) < r && ((a.hp -= i * 0.6), a.hp <= 0 && (this.spawnBurst(a.x, 0.9, a.z, 0xf97316, 12), this.scene.remove(a.mesh), this.obstacles.splice(t, 1), (this.score += 60)));
    }
    for (let t of this.hazards) t.kind === `oil` && Math.abs(t.x - e) < r && Math.abs(t.z - n) < r + 2 && this.igniteHazard(t);
    if (!a.friendly && c < r + 1.2) {
      let e = 1 - c / (r + 1.2);
      this.damageCar(Math.round((a.carDmg ?? 22) * e));
    }
  }
  spawnBurst(e, t, n, r, i) {
    let a = 0,
      o = Math.round(i * (0.5 + this.fxMult * 0.5));
    for (let s = 0; s < this.particles.length && a < o; s++) {
      let i = this.particles[s];
      i.active ||
        ((i.active = !0),
        i.pos.set(e, t, n),
        i.vel.set(
          (Math.random() - 0.5) * 15,
          3 + Math.random() * 8.5,
          (Math.random() - 0.5) * 12,
        ),
        i.spin.set(Math.random() * 12, Math.random() * 12, 0),
        (i.maxLife = 0.5 + Math.random() * 0.5),
        (i.life = i.maxLife),
        (i.scale = 0.55 + Math.random() * 0.75),
        i.mesh.material.color.setHex(r),
        i.mesh.position.copy(i.pos),
        i.mesh.scale.setScalar(i.scale),
        (i.mesh.visible = !0),
        a++);
    }
  }
