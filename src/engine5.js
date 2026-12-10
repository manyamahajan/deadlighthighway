  updateRockets(e) {
    for (let t = this.rocketsLive.length - 1; t >= 0; t--) {
      let n = this.rocketsLive[t],
        r = n.target;
      if (r) {
        let t = r.isBoss ? (this.boss ? this._vecC.set(this.boss.x, 3, this.boss.z) : null) : this.zombies.includes(r) ? this._vecC.set(r.x, 1.1, r.z) : null;
        if (t) {
          let r = n.vel.length();
          (this._vecD.copy(t).sub(n.pos).normalize().multiplyScalar(r), n.vel.lerp(this._vecD, Math.min(1, e * 4)).setLength(r));
        } else n.target = null;
      }
      (n.vel.multiplyScalar(1 + e * 0.6),
        n.vel.length() > 95 && n.vel.setLength(95),
        n.pos.addScaledVector(n.vel, e),
        n.mesh.position.copy(n.pos),
        n.mesh.lookAt(this._vecC.copy(n.pos).add(n.vel)),
        (n.life -= e),
        (n.trail += e * 90 * this.fxMult));
      for (; n.trail >= 1; )
        ((n.trail -= 1),
          this.fxAlpha.spawn(n.pos.x, n.pos.y, n.pos.z, (Math.random() - 0.5) * 0.6, 0.4, (Math.random() - 0.5) * 0.6, 0.9 + Math.random() * 0.5, 0.25, 1.1, 0.55, 0.55, 0.56, 0.55, 0.75, 0.75, 0.76, 1, -0.3, 0, !0),
          this.fxAdd.spawn(n.pos.x, n.pos.y, n.pos.z, 0, 0, 0, 0.12, 0.35, 0.1, 6, 3, 0.8, 1, 2, 0.4, 0.1, 0, 0, 0, !1));
      let i = n.life <= 0 || n.pos.y < 0.15 || n.pos.z < -135;
      if (!i)
        for (let e of this.zombies)
          if (e.attached < 0 && Math.abs(e.x - n.pos.x) < 1.5 && Math.abs(e.z - n.pos.z) < 1.8) {
            i = !0;
            break;
          }
      (!i && this.boss && Math.abs(this.boss.x - n.pos.x) < 2.8 && Math.abs(this.boss.z - n.pos.z) < 3 && (i = !0),
        !i && this.obstacles.some((e) => Math.abs(e.x - n.pos.x) < e.halfW && Math.abs(e.z - n.pos.z) < e.halfD + 0.6) && (i = !0),
        i &&
          (this.explode(n.pos.x, Math.max(0.5, n.pos.y), n.pos.z, 6.5, 11 * this.dmgMult(), { friendly: n.pos.z < -6, scale: 1.1, carDmg: 10 }),
          this.scene.remove(n.mesh),
          this.rocketsLive.splice(t, 1)));
    }
  }
  updateMines(e) {
    for (let t = this.mines.length - 1; t >= 0; t--) {
      let n = this.mines[t];
      if (n.flying) {
        n.t += e / 0.5;
        let t = Math.min(1, n.t);
        ((n.tz += this.forwardSpeed * e),
          n.group.position.set(G.lerp(n.sx, n.tx, t), 1.4 + Math.sin(t * Math.PI) * 4 - t * 1.4, G.lerp(0, n.tz, t)),
          (n.group.rotation.x += e * 10),
          t >= 1 && ((n.flying = !1), (n.x = n.tx), (n.z = n.tz), n.group.rotation.set(0, 0, 0), this.sparks(n.x, 0.2, n.z, 4, 3, 2.5, 1)));
        continue;
      }
      ((n.z += this.forwardSpeed * e), (n.life -= e), (n.blink += e), n.group.position.set(n.x, 0, n.z), (n.light.visible = n.blink % 0.4 < 0.2));
      let r = n.life <= 0 || n.z > 8;
      if (!r)
        for (let e of this.zombies)
          if (e.attached < 0 && Math.abs(e.x - n.x) < 2.8 && Math.abs(e.z - n.z) < 2.8) {
            r = !0;
            break;
          }
      (!r && this.boss && Math.abs(this.boss.x - n.x) < 4.5 && Math.abs(this.boss.z - n.z) < 4.5 && (r = !0),
        r && (this.explode(n.x, 0.5, n.z, 6, 14 * this.dmgMult(), { friendly: !0, scale: 1.15 }), this.scene.remove(n.group), this.mines.splice(t, 1)));
    }
  }
  igniteHazard(e) {
    e.kind === `oil` &&
      ((e.kind = `fire`),
      (e.fireAcc = 0),
      e.surface.material.map && (e.surface.material.color.setHex(0x553322), (e.surface.material.roughness = 0.8)),
      this.fire(e.x, 0.3, e.z, 2.5, !0),
      this.audio.playExplosion(!1),
      (this.score += 50));
  }
  updateHazards(e) {
    let t = this.armorMult();
    for (let n = this.hazards.length - 1; n >= 0; n--) {
      let r = this.hazards[n];
      if (((r.z += this.forwardSpeed * e), r.mesh.position.set(r.x, 0, r.z), r.kind === `fire` && r.z > -150 && r.z < 20)) {
        r.fireAcc += e * 26 * this.fxMult;
        for (; r.fireAcc >= 1; ) ((r.fireAcc -= 1), this.fire(r.x + (Math.random() - 0.5) * 4, 0.1, r.z + (Math.random() - 0.5) * 6.5, 1.15, !0));
      }
      let i = Math.abs(r.x - this.carX) < r.halfW + 1 && Math.abs(r.z) < r.halfD + 2;
      if (
        (i &&
          r.kind === `oil` &&
          this.slipTimer <= 0 &&
          ((this.slipTimer = 1.8), (this.slipDir = Math.random() < 0.5 ? -1 : 1), this.audio.playSizzle(), this.setBanner(`oil`, `Oil slick — traction lost!`, 1.4)),
        i &&
          r.kind === `fire` &&
          ((this.hull = Math.max(0, this.hull - 16 * t * e)),
          Math.random() < e * 6 && this.audio.playSizzle(),
          (this.cameraShake = Math.max(this.cameraShake, 0.08)),
          this.hull <= 0 && this.damageCar(0),
          !r.warned && ((r.warned = !0), this.setBanner(`fire`, `Driving through fire!`, 1.2))),
        r.kind === `fire`)
      )
        for (let e of this.zombies) e.attached < 0 && Math.abs(e.x - r.x) < r.halfW && Math.abs(e.z - r.z) < r.halfD && (e.burnTimer = 3);
      r.z > 26 && (this.scene.remove(r.mesh), this.hazards.splice(n, 1));
    }
  }
  updateLandmarks(e, t, n) {
    let r = 0;
    for (let n = this.landmarks.length - 1; n >= 0; n--) {
      let i = this.landmarks[n];
      ((i.z += t * e), (i.group.position.z = i.z));
      if (i.type === `tunnel` && i.z > -2 && i.z - i.len < 2) {
        let e = Math.min(i.z + 2, 2 - (i.z - i.len));
        r = Math.max(r, G.clamp(e / 6, 0, 1));
      }
      if (i.fires.length)
        for (let t of i.fires) {
          let n = i.z + t.z;
          n > -160 && n < 20 && Math.random() < e * 22 * this.fxMult && this.fire(t.x + (Math.random() - 0.5), t.y, n + (Math.random() - 0.5), 1.3, !1);
        }
      if (i.lightMats) {
        let e = this.lampOn ?? 0;
        for (let t of i.lightMats) t.emissiveIntensity = 0.6 + e * 2.6;
      }
      let a = i.collapse;
      if (a && this.phase === `playing`) {
        let t = i.z + a.localZ;
        (a.state === `intact` && t > -118 && ((a.state = `cracked`), this.audio.playRumble()),
          a.state === `cracked` && ((a.crack.material.opacity = Math.min(1, a.crack.material.opacity + e * 1.5)), Math.random() < e * 10 && this.smoke(G.lerp(a.xMin, a.xMax, Math.random()), 0.2, t, 0.7, !1, !0)),
          a.state === `cracked` &&
            t > -62 &&
            ((a.state = `collapsed`),
            (a.hole.visible = !0),
            (a.crack.visible = !1),
            (a.chunk.visible = !0),
            (a.chunkVy = 0),
            this.audio.playRumble(),
            this.audio.playCrash(),
            (this.cameraShake = Math.max(this.cameraShake, 0.55)),
            this.setBanner(`collapse`, `BRIDGE COLLAPSING — change lanes!`, 2.4)),
          a.state === `collapsed` && a.chunk.visible &&
            ((a.chunkVy -= 18 * e),
            (a.chunk.position.y += a.chunkVy * e),
            (a.chunk.rotation.x += e * 0.6),
            Math.random() < e * 30 * this.fxMult && this.smoke(G.lerp(a.xMin, a.xMax, Math.random()), 0.3, t + (Math.random() - 0.5) * 7, 1.2, !1, !0),
            Math.random() < e * 20 && this.spawnBurst(G.lerp(a.xMin, a.xMax, Math.random()), 0.3, t, 0x4a4c50, 2),
            a.chunk.position.y < -14 && ((a.chunk.visible = !1), this.audio.playSplash())));
        if (a.state === `collapsed` && !a.hit && Math.abs(t) < 3.4 && this.carX + 1.05 > a.xMin && this.carX - 1.05 < a.xMax) {
          ((a.hit = !0),
            (this.carDrop = 1),
            this.damageCar(Math.round(34 * this.armorMult())),
            this.spawnBurst(this.carX, 0.4, 0, 0x4a4c50, 14),
            this.smoke(this.carX, 0.4, 1, 2, !1, !0),
            this.setBanner(`collapse_hit`, `Slammed into the collapsed section!`, 1.8));
        }
      }
      i.z - i.len > 40 && (this.scene.remove(i.group), this.landmarks.splice(n, 1));
    }
    this.tunnelFactor = G.damp(this.tunnelFactor, r, 5, e);
  }
  updateObstacles(e, t) {
    let n = this.ramShieldTimer > 0,
      r = this.upg.ram >= 4 && t;
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      let a = this.obstacles[i];
      ((a.z += this.forwardSpeed * e), (a.mesh.position.z = a.z));
      let o = a.halfW + (n ? 1.4 : 0.85),
        s = a.halfD + (n ? 2.85 : 2.15);
      if (Math.abs(a.x - this.carX) < o && Math.abs(a.z) < s) {
        if (n || r) {
          (this.audio.playRamSmash(),
            this.spawnBurst(a.x, 1, a.z, 3718648, 16),
            this.sparks(a.x, 1, a.z, 18),
            this.scene.remove(a.mesh),
            this.obstacles.splice(i, 1),
            (this.score += 120),
            (this.cameraShake = Math.max(this.cameraShake, 0.24)));
          continue;
        }
        let e = a.kind === `wreck` ? 20 : 12;
        (this.damageCar(Math.round((t ? e * 0.6 : e) * this.armorMult())),
          this.spawnBurst(a.x, 1, a.z, 0xf97316, 14),
          this.sparks(a.x, 1, a.z, 20),
          a.kind === `wreck` && this.smoke(a.x, 1, a.z, 1.5, !0, !0),
          this.scene.remove(a.mesh),
          this.obstacles.splice(i, 1));
      } else
        a.z > 20 && (this.scene.remove(a.mesh), this.obstacles.splice(i, 1));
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
                this.unlocked.shotgun && (this.shells = Math.min(this.maxShells, this.shells + 8)),
                this.unlocked.rocket && (this.rockets = Math.min(this.maxRockets, this.rockets + 2)),
                this.unlocked.flame && (this.fuel = Math.min(this.maxFuel, this.fuel + 35)),
                this.audio.playPickup(`ammo`),
                this.spawnBurst(n.x, 1, n.z, 0xf59e0b, 10)),
            (this.score += 125),
            (this.scrap += 4),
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
        (n.pos.z += this.forwardSpeed * e * 0.5),
        (n.life -= e),
        n.pos.y < 0.12 && ((n.pos.y = 0.12), (n.vel.y *= -0.35), (n.vel.x *= 0.5), (n.vel.z *= 0.5)),
        n.life <= 0
          ? ((n.active = !1), (n.mesh.visible = !1))
          : (n.mesh.position.copy(n.pos),
            (n.mesh.rotation.x += n.spin.x * e),
            (n.mesh.rotation.y += n.spin.y * e),
            n.mesh.scale.setScalar(n.scale * Math.min(1, (n.life / n.maxLife) * 2))));
    }
  }
  updateFx(e, t) {
    (this.fxAdd.update(e, t, this.fog), this.fxAlpha.update(e, t, this.fog), this.updateKillPops(e, t));
    for (let n of this.decals)
      n.life > 0 &&
        ((n.life -= e),
        (n.mesh.position.z += t * e),
        (n.mesh.material.opacity = Math.min(1, n.life / 2)),
        (n.life <= 0 || n.mesh.position.z > 26) && ((n.life = 0), (n.mesh.visible = !1)));
    for (let n of this.rings)
      if (n.life > 0) {
        ((n.life -= e), n.anchored && (n.z += t * e));
        let r = 1 - n.life / n.max,
          i = G.lerp(0.5, n.r1, 1 - (1 - r) * (1 - r));
        (n.mesh.position.set(n.x, n.y, n.z), n.mesh.scale.set(i, i, i), (n.mesh.material.opacity = (1 - r) * 0.9), n.life <= 0 && (n.mesh.visible = !1));
      }
    ((this.boomLight.intensity = Math.max(0, this.boomLight.intensity - e * 260)),
      this.boomLight.intensity <= 0 && this.boomLight.position.set(0, -50, 0));
    let n = 0;
    for (let r = 0; r < this.skidData.length; r++) {
      let i = this.skidData[r];
      if (i.z > 40) continue;
      ((i.z += t * e),
        this._dummy.position.set(i.x, 0.01, i.z),
        this._dummy.rotation.set(0, i.a, 0),
        this._dummy.scale.setScalar(i.z > 30 ? 0 : 1),
        this._dummy.updateMatrix(),
        this.skid.setMatrixAt(r, this._dummy.matrix),
        i.z > 30 && (i.z = 999),
        n++);
    }
    ((this.skid.instanceMatrix.needsUpdate = !0), this.updateFireLights(e));
  }
  updateFireLights(e) {
    let t = [];
    for (let e of this.landmarks)
      for (let n of e.fires) {
        let r = e.z + n.z;
        r > -90 && r < 15 && t.push([n.x, n.y + 1, r]);
      }
    for (let e of this.hazards) e.kind === `fire` && e.z > -90 && e.z < 15 && t.push([e.x, 1.2, e.z]);
    t.sort((e, t) => Math.abs(e[2] + 15) - Math.abs(t[2] + 15));
    for (let e = 0; e < this.fireLights.length; e++) {
      let n = this.fireLights[e],
        r = t[e];
      r
        ? (n.position.set(r[0], r[1], r[2]), (n.intensity = 20 + Math.random() * 14))
        : ((n.intensity = 0), n.position.set(0, -50, 0));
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
    if (this.phase !== `playing`) return;
    if (
      ((this.hull = Math.max(0, this.hull - e)),
      e > 0 && (this.audio.playCrash(), (this.cameraShake = Math.max(this.cameraShake, 0.58)), (this.hitstopTimer = 0.035), (this.aberrKick = 0.003)),
      this.hull <= 0)
    ) {
      ((this.phase = `gameover`),
        (this.pointerDown = !1),
        this.keys.clear(),
        this.audio.setEngineRunning(!1),
        this.explode(this.carX, 1, 0, 5, 0, { friendly: !0, scale: 1.4 }),
        (this.car.root.visible = !0));
      let e = gf(this.score, this.distanceMeters / 1e3, this.zombiesKilled);
      ((this.bestScore = e.bestScore), this.emitHud(!0));
    }
  }
  computeTimeOfDay() {
    let e = this.dayTime,
      t = DL_TOD.length - 2;
    for (let n = 0; n < DL_TOD.length - 1; n++)
      if (e >= DL_TOD[n].t && e <= DL_TOD[n + 1].t) {
        t = n;
        break;
      }
    let n = DL_TOD[t],
      r = DL_TOD[t + 1],
      i = (e - n.t) / Math.max(1e-4, r.t - n.t);
    return (
      this._colorC.copy(n.z).lerp(r.z, i),
      this._colorD.copy(n.h).lerp(r.h, i),
      this._colorE.copy(n.s).lerp(r.s, i),
      { si: G.lerp(n.si, r.si, i), hi: G.lerp(n.hi, r.hi, i), el: G.lerp(n.el, r.el, i), night: G.lerp(n.n, r.n, i) }
    );
  }
  timeLabel() {
    let e = this.dayTime;
    return e < 0.07 ? `Dawn` : e < 0.45 ? `Day` : e < 0.55 ? `Sunset` : e < 0.62 ? `Dusk` : e < 0.9 ? `Night` : `Dawn`;
  }
  updateEnvironmentAtmosphere(e, t) {
    let n = this.phase === `title`,
      r = n
        ? 0.78
        : this.weatherMode === `zombie`
          ? 1
          : this.preStormProgress * 0.62;
    this.stormBlend = G.damp(this.stormBlend, r, 3.2, e);
    let i = this.computeTimeOfDay(),
      a = n ? 0.72 : i.night,
      o = DL_BIOMES[this.biomeIdx];
    ((this.nightAmt = a),
      this.biomeTerrain.lerp(this._colorA.setHex(o.terrain), Math.min(1, e * 0.8)),
      this.biomeMount.lerp(this._colorA.setHex(o.mount), Math.min(1, e * 0.8)),
      this.terrainMat.color.copy(this.biomeTerrain).multiplyScalar(G.lerp(1, 0.55, this.stormBlend)),
      this.mountainMesh.material.color.copy(this.biomeMount));
    let s = n ? kd : this._colorC,
      c = n ? Ad : this._colorD;
    (!n && o.hz && c.lerp(this._colorA.setHex(o.hz), o.hzAmt * (1 - a)),
      this._colorA.copy(s).lerp(Dd, this.stormBlend),
      this._colorB.copy(c).lerp(Od, this.stormBlend),
      this.lightningFlash > 0.01 &&
        this._colorB.lerp(jd, this.lightningFlash * 0.6),
      this.tunnelFactor > 0.01 && this._colorB.lerp(this._colorD.setHex(0x1a1510), this.tunnelFactor * 0.7),
      this.scene.background.copy(this._colorB),
      this.fog.color.copy(this._colorB),
      this._colorC.copy(Td).lerp(Ed, this.stormBlend),
      a > 0 && this._colorC.lerp(this._colorD.setHex(0x1a2238), a * (1 - this.stormBlend)));
    let l = Math.max(-0.05, n ? 0.24 : i.el);
    (this._sunDir.set(0.28, l, -1).normalize(),
      this.sky.update({
        zenith: this._colorA,
        horizon: this._colorB,
        cloudColor: this._colorC,
        storm: this.stormBlend,
        flash: this.lightningFlash,
        time: t,
        cameraPos: this.camera.position,
        night: a * (1 - this.stormBlend * 0.6),
        sunDir: this._sunDir,
        sunColor: n ? this._colorD.setRGB(1, 0.82, 0.55) : this._colorE,
      }));
    let u = this.biomeIdx === 2;
    this.wetness = G.damp(this.wetness, u ? 0.15 * this.stormBlend : G.smoothstep(this.stormBlend, 0.2, 0.9), 0.8, e);
    let d = this.wetness * (1 - this.tunnelFactor);
    ((this.roadMat.roughness = G.lerp(0.88, 0.32, d)),
      (this.roadMat.metalness = G.lerp(0.1, 0.22, d)),
      (this.roadMat.envMapIntensity = G.lerp(0.1, 0.45, this.stormBlend) * (1 - a * 0.7)),
      (this.puddleMesh.visible = d > 0.05),
      (this.puddleMesh.material.opacity = d * 0.85),
      (this.puddleMesh.material.envMapIntensity = 0.5 * (1 - a * 0.8) * (1 - this.stormBlend * 0.5)),
      (this.scene.environmentIntensity = G.lerp(0.55, 0.16, this.stormBlend) * (1 - a * 0.6)),
      (this.fog.density = G.lerp(0.0072 + a * 0.003 + o.fog, 0.0195 + o.fog * 0.5, this.stormBlend)));
    let f = this.tunnelFactor;
    (this.sunLight.color.copy(n ? Md : this._colorE).lerp(Nd, this.stormBlend),
      (this.sunLight.intensity =
        G.lerp(n ? 2.1 : i.si, 0.45, this.stormBlend) * (1 - f * 0.85) + this.lightningFlash * 4.4 * (1 - f)),
      this.hemiLight.color.copy(Pd).lerp(Fd, Math.max(this.stormBlend, a * 0.8)),
      this.hemiLight.groundColor.copy(Id).lerp(Ld, Math.max(this.stormBlend, a * 0.8)),
      f > 0.01 && this.hemiLight.color.lerp(this._colorD.setHex(0xffb060), f * 0.5),
      (this.hemiLight.intensity = G.lerp(n ? 0.86 : i.hi, 0.4, this.stormBlend) * (1 - f * 0.45)),
      (this.lightningLight.intensity = this.lightningFlash * 30 * (1 - f)));
    let p = Math.max(this.stormBlend, a, f * 0.9);
    this.lampOn = p;
    for (let e = 0; e < this.streetLamps.length; e++) {
      let n = this.streetLamps[e],
        r =
          Math.sin(t * 19 + n.basePhase) * Math.sin(t * 7 + n.basePhase) >
            -0.35 || this.stormBlend < 0.3
            ? 1
            : 0.14;
      ((n.flick = r), (n.bulbMat.emissiveIntensity = (0.1 + p * 2.4) * r));
    }
    ((this.lampConeMat.opacity = p * 0.07),
      (this.lampStreakMat.opacity = d * p * 0.55),
      DL_BLDG_MATS && DL_BLDG_MATS.forEach((e) => (e.emissiveIntensity = 0.05 + p * 1.6)));
    let m = p * this.headlightFlicker;
    ((this.car.headlightLeft.intensity = m * 48),
      (this.car.headlightRight.intensity = m * 48),
      (this.car.headlightLensMat.emissiveIntensity = 0.45 + m * 3.2));
    let h = this.keys.has(`KeyS`) || this.keys.has(`ArrowDown`);
    ((this.car.taillightMat.emissiveIntensity = 0.9 + p * 1.8 + (h ? 3 : 0)),
      (this.tailStreakMat.opacity = d * (0.08 + p * 0.18 + (h ? 0.2 : 0))),
      (this.headStreakMat.opacity = d * m * 0.35));
    let g = Math.max(0, (m - 0.15) * 0.3);
    ((this.car.headlightBeamLeft.material.opacity = g),
      (this.car.headlightBeamLeft.visible = g > 0.01),
      (this.car.headlightBeamRight.visible = g > 0.01));
  }
  // ---------- Garage / upgrade shop ----------
  shopItems() {
    let e = [];
    for (let t of Object.keys(DL_UPGRADES)) {
      let n = DL_UPGRADES[t],
        r = this.upg[t];
      e.push({ id: t, kind: `upgrade`, name: n.name, desc: n.desc, level: r, maxLevel: 5, cost: r >= 5 ? null : n.costs[r] });
    }
    return (
      e.push(
        { id: `shotgun`, kind: `weapon`, name: `Shotgun`, desc: `9-pellet spread. Shreds anything close. Key 2.`, owned: this.unlocked.shotgun, cost: this.unlocked.shotgun ? null : 120 },
        { id: `flame`, kind: `weapon`, name: `Flamethrower`, desc: `Short-range cone that sets the horde and oil slicks ablaze. Key 4.`, owned: this.unlocked.flame, cost: this.unlocked.flame ? null : 180 },
        { id: `rocket`, kind: `weapon`, name: `Rocket Launcher`, desc: `Homing rockets with a big blast radius. Key 3.`, owned: this.unlocked.rocket, cost: this.unlocked.rocket ? null : 220 },
        { id: `mines`, kind: `item`, name: `Proximity Mines ×2`, desc: `Lob ahead with E. Detonate when the horde steps close.`, count: this.mineCount, cost: 35 },
        { id: `emp`, kind: `item`, name: `EMP Charge`, desc: `Press R: stuns every zombie nearby, knocks off climbers, stops projectiles.`, count: this.empCount, cost: 60 },
        { id: `restock`, kind: `item`, name: `Ammo Restock`, desc: `Refill turret, shells, rockets and fuel.`, cost: 30 },
        { id: `repair`, kind: `item`, name: `Field Repair`, desc: `Restore 40 hull right now.`, cost: 40, disabled: this.hull >= this.maxHull },
      ),
      e
    );
  }
  openShop() {
    this.phase === `playing` &&
      ((this.phase = `shop`),
      (this.pointerDown = !1),
      this.keys.clear(),
      (this.banner = `none`),
      this.emitHud(!0));
  }
  closeShop() {
    this.phase === `shop` &&
      ((this.phase = `playing`),
      (this.lastTime = performance.now()),
      this.audio.playDawnClear(),
      this.setBanner(`shop_done`, `Back on the road — next storm incoming`, 2),
      this.emitHud(!0));
  }
  buyItem(e) {
    let t = this.shopItems().find((t) => t.id === e);
    if (!t || t.cost === null || t.disabled || this.scrap < t.cost) {
      (this.audio.playDeny(), this.emitHud(!0));
      return;
    }
    ((this.scrap -= t.cost), this.audio.playBuy());
    if (t.kind === `upgrade`) ((this.upg[e] += 1), this.recalcStats(), e === `armor` && (this.hull = Math.min(this.maxHull, this.hull + 20)));
    else if (t.kind === `weapon`)
      ((this.unlocked[e] = !0),
        e === `shotgun` && (this.shells = this.maxShells),
        e === `rocket` && (this.rockets = this.maxRockets),
        e === `flame` && (this.fuel = this.maxFuel),
        (this.weapon = DL_WEAPONS.findIndex((t) => t.id === e)));
    else
      e === `mines`
        ? (this.mineCount += 2)
        : e === `emp`
          ? (this.empCount += 1)
          : e === `restock`
            ? ((this.ammo = this.maxAmmo), this.unlocked.shotgun && (this.shells = this.maxShells), this.unlocked.rocket && (this.rockets = this.maxRockets), this.unlocked.flame && (this.fuel = this.maxFuel))
            : e === `repair` && (this.hull = Math.min(this.maxHull, this.hull + 40));
    this.emitHud(!0);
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
      bannerText: this.bannerText,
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
      quality: this.quality,
      scrap: this.scrap,
      weapon: this.weapon,
      weapons: DL_WEAPONS.map((e, t) => ({
        id: e.id,
        name: e.name,
        key: e.key,
        unlocked: this.unlocked[e.id],
        ammo: e.id === `mg` ? Math.ceil(this.ammo) : Math.ceil(this.weaponAmmo(t)),
        max: e.id === `mg` ? this.maxAmmo : e.id === `shotgun` ? this.maxShells : e.id === `rocket` ? this.maxRockets : this.maxFuel,
      })),
      mines: this.mineCount,
      emps: this.empCount,
      boss: this.boss ? { hp: Math.ceil(this.boss.hp), max: this.boss.max, flash: this.bossBarFlash > 0, name: this.boss.name } : null,
      biomeName: DL_BIOMES[this.biomeIdx].name,
      timeLabel: this.timeLabel(),
      climbers: this.zombies.reduce((e, t) => e + (t.attached >= 0 ? 1 : 0), 0),
      empFlash: this.empFlash,
      tunnel: this.tunnelFactor,
      upgrades: { ...this.upg },
      shop: this.phase === `shop` ? this.shopItems() : null,
    });
    this.bossBarFlash = Math.max(0, this.bossBarFlash - 0.05);
  }
  dispose() {
    (this.xhair && this.xhair.remove(), this.xhairStyle && this.xhairStyle.remove());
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
      window.removeEventListener(`wheel`, this.handleWheel),
      this.audio.dispose(),
      this.post && this.post.dispose(),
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
    bannerText: ``,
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
    quality: `medium`,
    scrap: 0,
    weapon: 0,
    weapons: [],
    mines: 0,
    emps: 0,
    boss: null,
    biomeName: `Pine Valley`,
    timeLabel: `Day`,
    climbers: 0,
    empFlash: 0,
    tunnel: 0,
    upgrades: { armor: 0, turret: 0, nitro: 0, ram: 0 },
    shop: null,
  };
