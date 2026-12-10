  spawnBulletAtDirection(e, t, n, r) {
    let i = this.bullets.find((e) => !e.active);
    if (!i) return;
    ((this.muzzleToggle = !this.muzzleToggle),
      (this.muzzleToggle
        ? this.car.muzzleLeft
        : this.car.muzzleRight
      ).getWorldPosition(this._vecA),
      (i.active = !0),
      (i.heavy = t),
      (i.targetZombieId = n),
      (i.dmg = (r?.dmg ?? (t ? 3.5 : 1.7)) * this.dmgMult()),
      i.pos.copy(this._vecA),
      i.vel.copy(e).multiplyScalar(r?.speed ?? (t ? 132 : 118)),
      (i.life = r?.life ?? (this.lockedZombie && this.lockedZombie.isBoss ? 1.1 : 0.6)));
    let a = r?.color ?? (t ? 0xf59e0b : 0xfef08a);
    (i.mesh.material.color.setHex(a).multiplyScalar(3),
      i.mesh.scale.set(t ? 1.65 : 1.15, t ? 1.65 : 1.15, t ? 1.5 : 1.15),
      r?.pellet && i.mesh.scale.set(0.7, 0.7, 0.6),
      i.mesh.position.copy(i.pos),
      i.mesh.lookAt(this._vecC.copy(i.pos).add(i.vel)),
      (i.mesh.visible = !0));
  }
  dmgMult() {
    return 1 + this.upg.turret * 0.12;
  }
  armorMult() {
    return 1 - this.upg.ram * 0.13;
  }
  weaponAmmo(e) {
    let t = DL_WEAPONS[e].id;
    return t === `mg` ? this.ammo : t === `shotgun` ? this.shells : t === `rocket` ? this.rockets : this.fuel;
  }
  selectWeapon(e) {
    let t = DL_WEAPONS[e];
    if (!t || !this.unlocked[t.id]) {
      (this.audio.playDeny(), t && this.setBanner(`locked`, `${t.name} locked — buy it in the Garage between storms`, 1.8));
      return;
    }
    e !== this.weapon && ((this.weapon = e), this.audio.playWeaponSwitch(), (this.fireCooldown = Math.max(this.fireCooldown, 0.15)));
  }
  cycleWeapon(e) {
    for (let t = 1; t <= 4; t++) {
      let n = (((this.weapon + e * t) % 4) + 4) % 4;
      if (this.unlocked[DL_WEAPONS[n].id] && (n === 0 || this.weaponAmmo(n) > 0)) {
        n !== this.weapon && ((this.weapon = n), this.audio.playWeaponSwitch());
        return;
      }
    }
  }
  aimTarget() {
    let e = this.lockedZombie;
    return e
      ? this._vecC.set(e.x, e.isBoss ? 3.2 : 1.15, e.z)
      : this.aimWorldPoint;
  }
  fireWeapon(e) {
    let t = DL_WEAPONS[this.weapon].id;
    if (e) t = `gatling`;
    else if (t !== `mg` && this.weaponAmmo(this.weapon) <= 0) return this.outOfAmmo();
    this.car.muzzleLeft.getWorldPosition(this._vecA);
    let n = this.lockedZombie,
      r = n ? (n.isBoss ? -1 : n.id) : null;
    if (n && n.attached >= 0 && !n.isBoss) {
      let e = this.zombies.indexOf(n),
        r = t === `shotgun` ? 5 : t === `rocket` ? 12 : t === `flame` ? 0.9 : 2;
      (t === `shotgun` ? (this.shells--, this.audio.playShotgun()) : t === `rocket` ? (this.rockets--, this.audio.playRocketLaunch()) : t === `flame` ? (this.fuel = Math.max(0, this.fuel - 0.6), (n.burnTimer = 2.5), this.flameFx(!0)) : (this.audio.playGunshot(!1), this.weatherMode === `zombie` && (this.ammo = Math.max(0, this.ammo - 1))),
        this.sparks(n.x, 1.1, n.z, 4, 6, 4, 1.5),
        e >= 0 && this.damageZombie(e, n, r * this.dmgMult(), `shot`, n.x - this.carX, -1),
        this.muzzleFlash(t === `shotgun` ? 1.6 : 1));
      return;
    }
    let i = this.aimTarget();
    if (
      (this._vecB.copy(i).sub(this._vecA),
      (this._vecB.y = G.clamp(this._vecB.y, -0.5, 0.5)),
      this._vecB.z > -1 && (this._vecB.z = -12),
      this._vecB.normalize(),
      t === `gatling`)
    ) {
      let e = [-0.05, -0.025, 0, 0.025, 0.05];
      for (let t = 0; t < e.length; t++) this.spawnBulletAtDirection(this.rotY(this._vecB, e[t]), !0, t === 2 ? r : null);
      (this.audio.playGunshot(!0), this.muzzleFlash(1.4));
    } else if (t === `shotgun`) {
      if (this.shells <= 0) return this.outOfAmmo();
      this.shells--;
      for (let e = 0; e < 9; e++) {
        let t = this.rotY(this._vecB, (Math.random() - 0.5) * 0.36);
        ((t.y += (Math.random() - 0.5) * 0.06), this.spawnBulletAtDirection(t.normalize(), !1, null, { dmg: 1.7, life: 0.6, speed: 125, color: 0xffe6b0, pellet: !0 }));
      }
      (this.audio.playShotgun(), this.muzzleFlash(2.2), (this.cameraShake = Math.max(this.cameraShake, 0.16)));
    } else if (t === `rocket`) {
      if (this.rockets <= 0) return this.outOfAmmo();
      (this.rockets--, this.fireRocket(this._vecA, this._vecB, n), this.muzzleFlash(1.8), (this.cameraShake = Math.max(this.cameraShake, 0.2)));
    } else if (t === `flame`) {
      if (this.fuel <= 0) return this.outOfAmmo();
      ((this.fuel = Math.max(0, this.fuel - 0.62)), this.flameFx(!1));
      let e = 22 + this.upg.turret;
      for (let t = this.zombies.length - 1; t >= 0; t--) {
        let n = this.zombies[t];
        if (!n || n.attached >= 0) continue;
        let r = n.x - this._vecA.x,
          i = n.z - this._vecA.z,
          a = Math.hypot(r, i);
        if (a > e || i > 0.5) continue;
        let o = (r * this._vecB.x + i * this._vecB.z) / Math.max(0.01, a);
        o > 0.93 - (a < 4 ? 0.3 : 0) && ((n.burnTimer = 3.2), this.damageZombie(t, n, 0.42 * this.dmgMult(), `flame`, r, i));
      }
      if (this.boss) {
        let t = this.boss.x - this._vecA.x,
          n = this.boss.z - this._vecA.z,
          r = Math.hypot(t, n);
        r < e + 2.5 && (t * this._vecB.x + n * this._vecB.z) / r > 0.88 && ((this.boss.burn = 2), this.damageBoss(0.35 * this.dmgMult()));
      }
      for (let t of this.hazards)
        if (t.kind === `oil`) {
          let n = t.x - this._vecA.x,
            r = t.z - this._vecA.z,
            i = Math.hypot(n, r);
          i < e + 3 && (n * this._vecB.x + r * this._vecB.z) / i > 0.85 && this.igniteHazard(t);
        }
      ((this.flameSoundTimer -= 0.045), this.flameSoundTimer <= 0 && ((this.flameSoundTimer = 0.14), this.audio.playFlame()));
      return;
    } else {
      (this.ammo <= 0 && (this.ammo = 18),
        this.spawnBulletAtDirection(this._vecB, !1, r),
        (this.heat = Math.min(92, this.heat + 2.1)),
        (this.overheated = !1),
        this.weatherMode === `zombie` && (this.ammo = Math.max(0, this.ammo - 1)),
        this.audio.playGunshot(!1),
        this.muzzleFlash(1));
    }
  }
  rotY(e, t) {
    let n = Math.cos(t),
      r = Math.sin(t);
    return new q(e.x * n - e.z * r, e.y, e.x * r + e.z * n).normalize();
  }
  outOfAmmo() {
    (this.audio.playDeny(), this.setBanner(`ammo`, `${DL_WEAPONS[this.weapon].name} empty — switching to Auto-Turret`, 1.6), (this.weapon = 0));
  }
  muzzleFlash(e = 1) {
    ((this.muzzleTimer = 0.055),
      (this.car.muzzleLeft.visible = !0),
      (this.car.muzzleRight.visible = !0),
      (this.muzzleLight.intensity = 26 * e),
      this.car.muzzleLeft.getWorldPosition(this._vecD),
      this.fxAdd.spawn(this._vecD.x, this._vecD.y, this._vecD.z, 0, 0, 0, 0.06, 0.55 * e, 0.9 * e, 6, 4.2, 1.6, 1, 3, 1.5, 0.3, 0, 0, 0, !1),
      e > 1.5 && this.smoke(this._vecD.x, this._vecD.y, this._vecD.z - 0.6, 0.5, !1, !0));
  }
  flameFx(e) {
    this.car.muzzleLeft.getWorldPosition(this._vecD);
    let t = this._vecB,
      n = Math.round(4 * this.fxMult) + 1;
    for (let r = 0; r < n; r++) {
      let n = e ? 6 : 24 + Math.random() * 6,
        r = (Math.random() - 0.5) * 0.2;
      this.fxAdd.spawn(
        this._vecD.x,
        this._vecD.y,
        this._vecD.z,
        (t.x + r) * n,
        t.y * n + Math.random() * 1.5,
        (t.z + r * 0.4) * n,
        0.42 + Math.random() * 0.22,
        0.22,
        1.5,
        7,
        3.4,
        0.9,
        0.9,
        1.4,
        0.18,
        0.03,
        1.6,
        -2.5,
        0,
        !1,
      );
    }
    ((this.muzzleLight.intensity = 30), (this.muzzleTimer = 0.06), Math.random() < 0.3 && this.smoke(this._vecD.x + t.x * 12, 1.6, this._vecD.z + t.z * 12, 0.8, !0, !1));
  }
  fireRocket(e, t, n) {
    let r = DL_buildRocket();
    (r.position.copy(e), this.scene.add(r));
    let i = t.clone();
    ((i.y = Math.max(i.y, -0.05)),
      this.rocketsLive.push({ mesh: r, pos: e.clone(), vel: i.multiplyScalar(58), life: 2.4, target: n || null, trail: 0 }),
      this.audio.playRocketLaunch());
  }
  throwMine() {
    if (this.phase !== `playing`) return;
    if (this.mineCount <= 0) {
      (this.audio.playDeny(), this.setBanner(`locked`, `No mines left — restock in the Garage`, 1.6));
      return;
    }
    this.mineCount--;
    let e = this.lockedZombie && !this.lockedZombie.isBoss && this.lockedZombie.attached < 0 ? this.lockedZombie : null,
      t = G.clamp(e ? e.x : this.aimWorldPoint.x, -8.5, 8.5),
      n = G.clamp(e ? e.z + 4 : Math.min(-14, this.aimWorldPoint.z), -60, -14),
      r = DL_buildMine();
    (r.group.position.set(this.carX, 1.4, 0), this.scene.add(r.group));
    (this.mines.push({ group: r.group, light: r.light, sx: this.carX, tx: t, tz: n, t: 0, flying: !0, x: t, z: n, life: 7, blink: 0 }),
      this.audio.playMineDrop());
  }
  useEmp() {
    if (this.phase !== `playing`) return;
    if (this.empCount <= 0) {
      (this.audio.playDeny(), this.setBanner(`locked`, `No EMP charges — buy one in the Garage`, 1.6));
      return;
    }
    (this.empCount--,
      this.audio.playEmp(),
      (this.empFlash = 1),
      this.ring(this.carX, 0.3, 0, 40, 0.6, 0x66e0ff, !1),
      this.ring(this.carX, 0.9, 0, 26, 0.45, 0x9fe8ff, !1),
      (this.cameraShake = Math.max(this.cameraShake, 0.3)));
    for (let e = this.zombies.length - 1; e >= 0; e--) {
      let t = this.zombies[e];
      t.z > -70 &&
        (t.attached >= 0
          ? this.detachClimber(t, !0)
          : ((t.stunTimer = 3.6), this.sparks(t.x, 1.2, t.z, 5, 1.2, 4, 8), this.damageZombie(e, t, 1, `emp`, 0, -1)));
    }
    (this.enemyShots.forEach((e) => (this.sparks(e.mesh.position.x, e.mesh.position.y, e.mesh.position.z, 6, 1, 4, 8), this.scene.remove(e.mesh), this.scene.remove(e.marker))),
      (this.enemyShots = []),
      this.boss && this.boss.z > -80 && ((this.boss.stun = 1.8), (this.boss.state = this.boss.state === `charge` ? `recoil` : this.boss.state), (this.boss.timer = 0.6), this.damageBoss(8)));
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
    let n = Math.min(Math.max(t, 0.001), 0.05),
      r = e * 0.001;
    (this.phase === `title`
      ? this.updateTitleScene(n, r)
      : this.phase === `playing`
        ? this.hitstopTimer > 0
          ? (this.hitstopTimer -= n)
          : this.updatePlaying(n, r)
        : this.phase === `shop`
          ? (this.updateEnvironmentAtmosphere(n, r), this.updateFx(n, 0), this.audio.setEngineRunning(!0, 0.1, !1, 0, 0, r))
          : this.phase === `gameover` &&
            (this.updateEnvironmentAtmosphere(n, r),
            this.updateFx(n, 0),
            this.updateCorpses(n, 0),
            this.audio.setEngineRunning(!1)),
      this.renderFrame(n, r),
      (this.hudEmitAccum += n),
      this.hudEmitAccum >= 0.05 &&
        ((this.hudEmitAccum = 0), this.emitHud(!1)),
      this.scheduleNextTick());
  }
  renderFrame(e, t) {
    if (!this.post) {
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.scene, this.camera);
      return;
    }
    let n = this.post,
      r = this.phase === `title` ? 0.75 : Math.max(this.stormBlend, this.nightAmt || 0, this.tunnelFactor);
    ((n.threshold = G.lerp(1.9, 0.85, r)),
      (n.strength = G.lerp(0.35, 0.95, r) + this.lightningFlash * 0.15),
      (n.u.uTime.value = t),
      (n.u.uRain.value =
        this.phase === `playing` || this.phase === `title`
          ? this.wetness * (1 - this.tunnelFactor) * (this.biomeIdx === 2 ? 0 : 1) * (this.quality === `high` ? 1 : 0.7)
          : 0),
      (n.u.uSpeed.value = this.speedFx),
      (n.u.uZoom.value = this.speedFx * 0.022),
      (this.aberrKick = Math.max(0, (this.aberrKick || 0) - e * 0.02)),
      (n.u.uAberr.value = Math.min(0.005, this.speedFx * 0.003 + this.aberrKick)),
      n.u.uTint.value.setRGB(0.2, 0.7, 1.4),
      (n.u.uTintAmt.value = this.empFlash * 0.6),
      n.render(this.scene, this.camera));
  }
  updateTitleScene(e, t) {
    if (
      (this.audio.setEngineRunning(!1),
      this.scrollWorld(24, e, t),
      (this.titleLightningCooldown -= e),
      this.titleLightningCooldown <= 0)
    ) {
      ((this.titleLightningCooldown = 2.2 + Math.random() * 3),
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
      }),
      this.updateFx(e, 24),
      this.updateLandmarks(e, 24, t));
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
      td = this.touchDrive,
      s = td ? G.clamp(td.x * 1.15, -1, 1) * 16 : (!!r - +!!n) * 16;
    this.slipTimer > 0
      ? ((this.slipTimer -= e),
        (this.carVx = G.damp(this.carVx, s * 0.35 + this.slipDir * 9 * Math.sin(this.slipTimer * 5), 2.2, e)))
      : (this.carVx = G.damp(this.carVx, s, 11.5, e));
    let c0 = this.carX;
    ((this.carX = G.clamp(this.carX + this.carVx * e, -Rd, Rd)),
      Math.abs(this.carX - c0) < 1e-4 && Math.abs(this.carVx) > 4 && (this.carVx *= 0.5));
    let c = o && !a && !(td && td.y < -0.3);
    ((this.boost = c
      ? Math.max(0, this.boost - 26 * e)
      : Math.min(this.maxBoost, this.boost + 10 * (1 + this.upg.nitro * 0.2) * e)),
      (this.dayTime = (this.dayTime + e / 180) % 1));
    let l = c ? 65 + this.upg.nitro * 3 : td && (td.x || td.y) ? (td.y >= 0 ? 38 + 14 * td.y : td.y < -0.85 ? 0 : 38 * (1 + td.y)) : i ? 50 : a ? 22 : 38;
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
      (this.carDrop = Math.max(0, this.carDrop - e * 2.2)),
      (this.car.root.position.y = -Math.sin(this.carDrop * Math.PI) * 0.5),
      (this.car.bodyGroup.rotation.z = G.damp(
        this.car.bodyGroup.rotation.z,
        -this.carVx * 0.0085,
        12,
        e,
      )),
      (this.car.bodyGroup.rotation.y = G.damp(
        this.car.bodyGroup.rotation.y,
        -this.carVx * (this.slipTimer > 0 ? 0.03 : 0.011),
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
      for (let e of [-0.58, 0.58])
        Math.random() < 0.7 &&
          this.fxAdd.spawn(this.carX + e, 0.38, 2.9, (Math.random() - 0.5) * 0.6, 0.3, 6 + Math.random() * 4, 0.16, 0.3, 0.08, 0.6, 1.6, 5, 1, 0.2, 0.4, 2, 0, 0, 0, !1);
    }
    // Climbers: swerving hard left/right shakes them off
    let u0 = Math.sign(Math.round(this.carVx / 7));
    (u0 !== 0 && u0 !== this.lastSwerveSign && (this.lastSwerveSign !== 0 && (this.swerveMeter += 1), (this.lastSwerveSign = u0)),
      (this.swerveMeter = Math.max(0, this.swerveMeter - e * 0.55)));
    let attachedN = this.zombies.reduce((e, t) => e + (t.attached >= 0 ? 1 : 0), 0);
    if (attachedN > 0 && this.swerveMeter >= 3) {
      for (let e of [...this.zombies]) e.attached >= 0 && this.detachClimber(e, !0);
      ((this.swerveMeter = 0), this.setBanner(`climber_off`, `Shook them off!`, 1.4));
    }
    // Tire smoke + skid marks when drifting
    let d0 = Math.abs(this.carVx) > 10.5 || this.slipTimer > 0 || (a && this.forwardSpeed > 30);
    if (d0) {
      this.smokeAccum += e * (this.slipTimer > 0 ? 34 : 22) * this.fxMult;
      let bId = DL_BIOMES[this.biomeIdx].id,
        sc = bId === `snow` ? 0.92 : bId === `desert` ? 0.7 : 0.62,
        sc2 = bId === `desert` ? 0.55 : sc;
      for (; this.smokeAccum >= 1; ) {
        this.smokeAccum -= 1;
        let wx = Math.random() < 0.5 ? -1.08 : 1.08;
        this.fxAlpha.spawn(this.carX + wx, 0.3, 1.5, (Math.random() - 0.5) * 2 - this.carVx * 0.08, 0.6 + Math.random() * 0.8, 2 + Math.random() * 2, 0.9 + Math.random() * 0.7, 0.45, 2.4, sc, sc * 0.97, sc2 * 0.95, 0.55, sc, sc, sc, 1.2, -0.25, 0, !0);
      }
      Math.random() < e * 30 && this.biomeIdx !== 2 && this.addSkid();
    }
    if (
      ((this.modeTimer -= e),
      this.weatherMode === `day`
        ? (this.modeTimer <= 2.3 && this.modeTimer > 0
            ? ((this.preStormProgress = G.clamp(
                (2.3 - this.modeTimer) / 2.3,
                0,
                1,
              )),
              (this.sirenActive = !0),
              this.banner !== `storm_incoming` &&
                this.setBanner(`storm_incoming`, `Storm Siren — Zombie Outbreak Incoming`, 2.3))
            : ((this.preStormProgress = 0), (this.sirenActive = !1)),
          this.modeTimer <= 0 && this.triggerLightningTransition(`zombie`))
        : ((this.preStormProgress = 0),
          (this.sirenActive = this.modeTimer > 15),
          !this.bossSpawned && this.modeTimer < 9 && this.spawnBoss(),
          this.boss && (this.modeTimer = Math.max(this.modeTimer, 1.5)),
          this.modeTimer <= 0 && !this.boss && this.triggerLightningTransition(`day`)),
      this.shopTimer > 0 && ((this.shopTimer -= e), this.shopTimer <= 0 && this.openShop()),
      this.phase !== `playing`)
    )
      return;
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
      (this.empFlash = Math.max(0, this.empFlash - e * 2.4)),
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
      (this.muzzleLight.intensity = Math.max(0, this.muzzleLight.intensity - e * 400)),
      (this.fireCooldown -= e));
    let f = this.gatlingTimer > 0,
      p = this.pointerDown || this.keys.has(`Space`),
      m = this.targetLocked,
      wid = DL_WEAPONS[this.weapon].id;
    if (m && !f && this.lockedZombie) {
      let e = this.lockedZombie,
        t = Math.hypot(e.x - this.carX, e.z);
      ((wid === `flame` && t > 24) || (wid === `shotgun` && t > 60) || (wid === `rocket` && t < 8 && e.attached < 0)) && (m = !1);
    }
    let cd = (f ? 0.085 : wid === `shotgun` ? 0.62 : wid === `rocket` ? 0.8 : wid === `flame` ? 0.045 : 0.095) * (1 - this.upg.turret * 0.08);
    if (
      (m && this.fireCooldown <= 0 && ((this.fireCooldown = cd), this.fireWeapon(f)),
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
      (this.hazardTimer -= e),
      this.hazardTimer <= 0 &&
        (this.spawnHazard(), (this.hazardTimer = (this.weatherMode === `day` ? 5.5 : 6.5) + Math.random() * 4.5)),
      (this.landmarkTimer -= e),
      this.landmarkTimer <= 0 &&
        (this.landmarkTimer = this.spawnLandmark() ? 5 + Math.random() * 7 : 1.5),
      this.weatherMode === `zombie` &&
        ((this.zombieSpawnTimer -= e), this.zombieSpawnTimer <= 0))
    ) {
      let e =
          1 +
          +(Math.random() < 0.4) +
          +(Math.random() < 0.08),
        t = (Math.random() - 0.5) * 11,
        n = -116 - Math.random() * 24;
      for (let r = 0; r < e; r++)
        this.spawnZombie(
          n - r * (6 + Math.random() * 4),
          t + (r % 2 ? 1 : -1) * (2.5 + Math.random() * 2),
        );
      let r = Math.max(0.6, 1 - this.stormsSurvived * 0.06) * (this.boss ? 2 : 1);
      this.zombieSpawnTimer = r + Math.random() * 0.5;
    }
    let bi = Math.floor(this.distanceMeters / DL_BIOME_LEN) % DL_BIOMES.length;
    (bi !== this.biomeIdx &&
      (this.setBiome(bi), this.setBanner(`biome`, `Entering ${DL_BIOMES[bi].name}`, 3)),
      this.processPendingBlasts(),
      this.updateBullets(e),
      this.updateRockets(e),
      this.updateMines(e),
      this.updateEnemyShots(e),
      this.updateZombies(e, c),
      this.updateBoss(e, t),
      this.updateBossFx(e),
      this.updateObstacles(e, c),
      this.updatePickups(e),
      this.updateHazards(e),
      this.updateLandmarks(e, this.forwardSpeed, t),
      this.updateCorpses(e, this.forwardSpeed),
      this.updateParticles(e),
      this.updateFx(e, this.forwardSpeed),
      this.updateBolts(e),
      this.hull < this.maxHull * 0.4 &&
        Math.random() < e * (this.hull < this.maxHull * 0.2 ? 14 : 6) * this.fxMult &&
        (this.smoke(this.carX, 1.2, -1.6, 0.6, !0, !0), this.hull < this.maxHull * 0.2 && this.fire(this.carX, 1, -1.8, 0.35, !0)),
      this.updateEnvironmentAtmosphere(e, t));
    this.speedFx = G.damp(this.speedFx, c ? 1 : this.forwardSpeed > 52 ? 0.25 : 0, 6, e);
    let h = G.clamp(54 + (this.forwardSpeed - 30) * 0.36, 54, 68) + this.speedFx * 9;
    ((this.camera.fov = G.damp(this.camera.fov, h, 6, e)),
      this.camera.updateProjectionMatrix(),
      (this.cameraShake = Math.max(c ? 0.07 : 0, this.cameraShake - e * 2.4)));
    let g = (Math.random() - 0.5) * this.cameraShake * 0.78,
      _ = (Math.random() - 0.5) * this.cameraShake * 0.58;
    ((this.camera.position.x =
      G.damp(this.camera.position.x, this.carX * 0.72, 7.5, e) + g),
      (this.camera.position.y =
        G.damp(this.camera.position.y, 4.75 - this.speedFx * 0.35, 7.5, e) + _),
      (this.camera.position.z = G.damp(this.camera.position.z, 10.6 - this.speedFx * 0.8, 7.5, e)),
      this.camera.lookAt(this.carX * 0.55, 1.35, -18),
      this.score > this.bestScore &&
        this.bestScore > 0 &&
        (this.isNewRecord = !0));
  }
  addSkid() {
    for (let e of [-1.08, 1.08]) {
      let t = this.skidData[this.skidNext];
      ((t.x = this.carX + e), (t.z = 1.46), (t.a = this.car.bodyGroup.rotation.y), (this.skidNext = (this.skidNext + 1) % this.skidData.length));
    }
  }
  updateTurretAim(e, t) {
    let ta = this.touchAim;
    if (ta && (ta.x || ta.y)) {
      let m = Math.hypot(ta.x, ta.y),
        k = (1.6 * Math.pow(m, 1.7)) / Math.max(m, 1e-3);
      ((this.pointerNDC.x = G.clamp(this.pointerNDC.x + ta.x * k * e, -0.96, 0.96)), (this.pointerNDC.y = G.clamp(this.pointerNDC.y + ta.y * k * e, -0.8, 0.85)), (this.hasPointerMoved = !0));
    }
    if (this.hasPointerMoved) {
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      let e = this.raycaster.ray.intersectPlane(this.aimPlane, this._vecA);
      if (e && e.z < -2.5)
        ((this.aimWorldPoint.x = G.clamp(e.x, -16, 16)),
          (this.aimWorldPoint.y = 1.1),
          (this.aimWorldPoint.z = G.clamp(e.z, -DL_AIM_RANGE, -4)));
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
            -DL_AIM_RANGE,
            -16,
          )));
      }
    } else this.aimWorldPoint.set(this.carX, 1.1, -30);
    let r = null,
      i = 1 / 0,
      far = !1,
      cv = this.renderer.domElement,
      W = cv.clientWidth || 1,
      H = cv.clientHeight || 1,
      aim = this.hasPointerMoved ? this.pointerNDC : this._aimNDC.set(0, 0).copy(this._vecC.set(this.carX, 1.1, -30).project(this.camera)),
      px = ((aim.x + 1) / 2) * W,
      py = ((1 - aim.y) / 2) * H,
      R = this.touchMode ? 46 : 24;
    this.aimRadius = 2;
    for (let e of this.zombies) e.rig.lockRing.visible = !1;
    let climber = this.zombies.find((e) => e.attached >= 0);
    if (climber) r = climber;
    else {
      for (let t = 0; t < this.zombies.length; t++) {
        let s = this.zombies[t];
        if (s.z > -2 || s.z < -140 || s.falling) continue;
        let sc = s.rig.scale || 1,
          f = this._vecC.set(s.x, 0, s.z).project(this.camera),
          fx = ((f.x + 1) / 2) * W,
          fy = ((1 - f.y) / 2) * H,
          h = this._vecC.set(s.x, sc * 1.95, s.z).project(this.camera),
          hx = ((h.x + 1) / 2) * W,
          hy = ((1 - h.y) / 2) * H,
          cx = (fx + hx) / 2,
          cy = (fy + hy) / 2,
          hh = Math.abs(fy - hy) / 2,
          hw = Math.max(hh * 0.4, 5),
          dx = Math.abs(px - cx),
          dy = Math.abs(py - cy);
        if (dx < hw + R && dy < hh + R * 0.7) {
          if (s.z < -DL_AIM_RANGE) {
            far = !0;
            continue;
          }
          let sco = dx + dy * 0.5;
          sco < i && ((i = sco), (r = s));
        }
      }
      // Boss: lock when the cursor is anywhere over its body (it is tall and stands far back)
      let bs = this.boss;
      if (bs && bs.z > -DL_BOSS_RANGE && bs.z < -2 && bs.state !== `flee`) {
        let over = !1;
        {
          let sc = bs.rig.scale || 3,
            top = this._vecC.set(bs.x, (bs.y || 0) + sc * 2.1, bs.z).project(this.camera),
            tx = top.x,
            ty = top.y,
            bot = this._vecC.set(bs.x, bs.y || 0, bs.z).project(this.camera),
            bx = bot.x,
            by = bot.y,
            side = this._vecC.set(bs.x + sc * 0.9, (bs.y || 0) + sc, bs.z).project(this.camera),
            hw = Math.abs(side.x - (tx + bx) / 2) + 0.03,
            qx = aim.x,
            qy = aim.y;
          over = qy > by - 0.04 && qy < ty + 0.05 && Math.abs(qx - (tx + bx) / 2) < hw + 0.02;
        }
        over && !r && (r = this.bossTarget());
      }
    }
    ((this.lockedZombie = r),
      (this.targetLocked = r !== null),
      r &&
        !r.isBoss &&
        ((r.rig.lockRing.visible = r.attached < 0), (r.rig.lockRing.rotation.z = t * 4)),
      (this.aimRing.visible = !1),
      this.updateCrosshair(e, r ? `on` : far ? `far` : ``, r ? (r.isBoss ? (this.boss && this.boss.name) || `BOSS` : r.attached >= 0 ? `ON YOUR CAR` : ``) : far ? `TOO FAR` : ``, aim),
      this.aimRing.position.set(r && r.isBoss ? r.x : this.aimWorldPoint.x, 0.06, r && r.isBoss ? r.z : this.aimWorldPoint.z),
      this.aimRing.scale.setScalar(r && r.isBoss ? 4.2 : this.aimRadius / 0.78),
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
      l = r && r.attached >= 0 ? Math.atan2(-s, -c) : Math.atan2(-s, -c);
    ((this.car.turretPivot.rotation.y = G.damp(
      this.car.turretPivot.rotation.y,
      l - this.car.bodyGroup.rotation.y,
      24,
      e,
    )),
      (this.car.gunElevation.rotation.x = G.damp(this.car.gunElevation.rotation.x, r && r.attached >= 0 ? -0.35 : 0, 10, e)));
  }
  bossTarget() {
    let e = this.boss;
    return ((this._bossProxy = this._bossProxy || { isBoss: !0, attached: -1, id: -1, rig: { lockRing: { visible: !1, rotation: {} } } }), (this._bossProxy.x = e.x), (this._bossProxy.z = e.z), this._bossProxy);
  }
