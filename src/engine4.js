  scrollWorld(e, t, n) {
    let r = (e * t) / 40;
    ((this.roadAlbedo.offset.y -= r),
      (this.roadRoughness.offset.y = this.roadAlbedo.offset.y),
      (this.roadBump.offset.y = this.roadAlbedo.offset.y),
      (this.puddleTex.offset.y = this.roadAlbedo.offset.y * 0.7));
    let i = (e * t) / 20;
    ((this.terrainAlbedo.offset.y -= i),
      (this.terrainBump.offset.y = this.terrainAlbedo.offset.y));
    let a = 0.08 + this.stormBlend * 0.24,
      o0 = !1;
    for (let r = 0; r < 340; r++) {
      let i = this.grassData[r];
      ((i.z += e * t),
        i.z > 23 &&
          ((i.z -= 198),
          i.biome !== this.biomeIdx &&
            ((i.biome = this.biomeIdx),
            (i.biomeScale = DL_BIOMES[this.biomeIdx].gScale),
            this.grassColorFor(this._colorA, this.biomeIdx),
            this.grassMesh.setColorAt(r, this._colorA),
            (o0 = !0))));
      let s = this.inSpan(`bridge`, i.z, 4) ? 0 : i.scale * (i.biomeScale ?? 1);
      (this._dummy.position.set(i.x, -0.02, i.z),
        this._dummy.rotation.set(
          Math.sin(n * 4.5 + i.phase) * a,
          i.rotY,
          Math.cos(n * 3.8 + i.phase) * a * 0.7,
        ),
        this._dummy.scale.setScalar(s),
        this._dummy.updateMatrix(),
        this.grassMesh.setMatrixAt(r, this._dummy.matrix));
    }
    ((this.grassMesh.instanceMatrix.needsUpdate = !0),
      o0 && this.grassMesh.instanceColor && (this.grassMesh.instanceColor.needsUpdate = !0));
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
      ((r.position.z += e * t),
        r.position.z > 24 && ((r.position.z -= 208), this.placeScenery(r, this.biomeIdx)),
        (r.visible = !this.inSpan(`bridge`, r.position.z, 6)));
    }
    for (let n = 0; n < this.guardPosts.length; n++) {
      let r = this.guardPosts[n];
      ((r.position.z += e * t), r.position.z > 24 && (r.position.z -= 204));
    }
    let s = this.lampOn ?? 0;
    for (let n = 0; n < this.streetLamps.length; n++) {
      let r = this.streetLamps[n];
      ((r.group.position.z += e * t),
        r.group.position.z > 24 && (r.group.position.z -= 200),
        (r.group.visible = !this.inSpan(`tunnel`, r.group.position.z, 3)));
      let i = r.streak;
      ((i.visible = r.group.visible && this.wetness > 0.05 && s > 0.05 && r.flick > 0.5),
        i.visible && i.position.set(r.side * 8.5, 0.016, r.group.position.z + 8.5));
    }
    for (let n = 0; n < this.gantries.length; n++) {
      let r = this.gantries[n];
      ((r.group.position.z += e * t),
        r.group.position.z > 24 && (r.group.position.z -= 210),
        (r.group.visible = !this.inSpan(`tunnel`, r.group.position.z, 4)));
    }
    let c = this.biomeIdx === 2,
      l = c ? 0.35 : this.stormBlend;
    if (l > 0.12 && this.tunnelFactor < 0.95) {
      ((this.rainLines.visible = !0),
        this.rainLines.material.color.setHex(c ? 0xf1f5f9 : 9684477),
        (this.rainLines.material.opacity = c ? Math.min(0.95, 0.55 + this.stormBlend * 0.4) : Math.min(0.6, this.stormBlend * 0.62) * (1 - this.tunnelFactor)));
      let n = c ? 6 + this.stormBlend * 6 : 44,
        r = c ? 0.12 : 1.6,
        i = c ? 0.1 : 0.65,
        a = c ? 0.25 : 0.85,
        o = Math.sin(performance.now() * 0.0007) * (c ? 3 : 0.6);
      for (let s = 0; s < this.rainCount; s++) {
        let c = s * 6,
          l = this.rainPositions;
        ((l[c + 1] -= n * t),
          (l[c] += o * t),
          (l[c + 2] += (e * a + 15) * t),
          (l[c + 3] = l[c] - o * 0.04 - 0.05),
          (l[c + 4] = l[c + 1] - r),
          (l[c + 5] = l[c + 2] + i),
          (l[c + 1] < 0 || l[c + 2] > 16) && this.resetRainDrop(s, !1));
      }
      this.rainLines.geometry.attributes.position.needsUpdate = !0;
      if (!c && this.stormBlend > 0.3 && this.tunnelFactor < 0.5 && this.phase !== `title`) {
        this.splashAccum += t * 140 * this.stormBlend * this.fxMult;
        for (; this.splashAccum >= 1; ) {
          this.splashAccum -= 1;
          let e = (Math.random() - 0.5) * 22,
            t = -Math.random() * 45 + 4;
          if (this.inSpan(`tunnel`, t)) continue;
          for (let n = 0; n < 2; n++)
            this.fxAlpha.spawn(e, 0.03, t, (Math.random() - 0.5) * 1.6, 1.4 + Math.random() * 1.6, (Math.random() - 0.5) * 1.6, 0.22 + Math.random() * 0.12, 0.05, 0.03, 0.75, 0.82, 0.95, 0.55, 0.7, 0.78, 0.9, 0, 9, 1, !0);
        }
      }
    } else this.rainLines.visible = !1;
  }
  processPendingBlasts() {
    if (!this.pendingBlasts || this.pendingBlasts.length === 0) return;
    let e = this.pendingBlasts;
    this.pendingBlasts = [];
    for (let t of e) {
      this.explode(t.x, 1, t.z, 6.5, 12, { scale: 1.2, carDmg: 24 * this.armorMult() });
      for (let e = 0; e < 12; e++)
        this.fxAlpha.spawn(t.x, 1.2, t.z, (Math.random() - 0.5) * 12, 2 + Math.random() * 6, (Math.random() - 0.5) * 12, 0.8, 0.3, 0.15, 0.4, 0.75, 0.15, 1, 0.25, 0.5, 0.1, 0.3, 16, 1, !0);
    }
  }
  updateBullets(e) {
    for (let t = 0; t < this.bullets.length; t++) {
      let n = this.bullets[t];
      if (!n.active) continue;
      if (n.targetZombieId !== null) {
        let e = n.targetZombieId === -1 ? (this.boss ? { x: this.boss.x, z: this.boss.z, y: 3.2 } : null) : this.zombies.find((e) => e.id === n.targetZombieId);
        if (e && e.z < n.pos.z + 2.5) {
          let t = n.vel.length() || 118;
          (this._vecC
            .set(e.x - n.pos.x, (e.y ?? 1.15) - n.pos.y, e.z - n.pos.z)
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
        u = !1,
        seg = (e, t) => {
          let n = 0;
          return (s > 1e-4 && (n = G.clamp(((e - r) * a + (t - i) * o) / s, 0, 1)), [r + a * n, i + o * n]);
        };
      for (let e = this.zombies.length - 1; e >= 0; e--) {
        let t = this.zombies[e];
        if (t.attached >= 0 || t.z < c || t.z > l) continue;
        let r = (t.archetype === `brute` || t.archetype === `bloater` ? 1.6 : 1.3) + (n.heavy ? 0.7 : 0.4),
          [i, a] = seg(t.x, t.z);
        if (Math.abs(i - t.x) < r && Math.abs(a - t.z) < 2.4) {
          (this.damageZombie(e, t, n.dmg, `shot`, n.vel.x * 0.02, n.vel.z * 0.02), (u = !0));
          break;
        }
      }
      if (!u && this.boss && this.boss.z > c - 2 && this.boss.z < l + 2) {
        let bs = this.boss,
          [e, t] = seg(bs.x, bs.z);
        Math.abs(e - bs.x) < 2.6 && Math.abs(t - bs.z) < 3.2 && (this.sparks(n.pos.x, 3, bs.z + 1.5, 3, 5, 2, 0.6), this.blood(n.pos.x, 3, bs.z + 1.5, 3), this.damageBoss(n.dmg), (u = !0));
      }
      if (!u)
        for (let e = this.enemyShots.length - 1; e >= 0; e--) {
          let t = this.enemyShots[e],
            r = t.mesh.position;
          if (Math.abs(r.z - n.pos.z) < 2.2 && Math.abs(r.x - n.pos.x) < 1.3 && Math.abs(r.y - n.pos.y) < 2.5) {
            (this.sparks(r.x, r.y, r.z, 8, t.kind === `boulder` ? 3 : 1, t.kind === `boulder` ? 2 : 5, 0.4),
              this.scene.remove(t.mesh),
              this.scene.remove(t.marker),
              this.enemyShots.splice(e, 1),
              (this.score += 40),
              (u = !0));
            break;
          }
        }
      if (u) ((n.active = !1), (n.mesh.visible = !1));
      else if (n.targetZombieId === null) {
        for (let e = this.obstacles.length - 1; e >= 0; e--) {
          let t = this.obstacles[e];
          if (
            Math.abs(n.pos.x - t.x) < t.halfW &&
            Math.abs(n.pos.z - t.z) < t.halfD + 0.8
          ) {
            ((t.hp -= n.heavy ? 3 : 1),
              this.sparks(n.pos.x, 0.8, n.pos.z, 4, 5, 3.2, 1),
              t.hp <= 0 &&
                (t.kind === `wreck`
                  ? this.explode(t.x, 0.8, t.z, 5, 6, { friendly: !0, scale: 0.9 })
                  : this.spawnBurst(t.x, 0.9, t.z, 0xf97316, 14),
                this.scene.remove(t.mesh),
                this.obstacles.splice(e, 1),
                (this.score += 60)),
              (n.active = !1),
              (n.mesh.visible = !1));
            break;
          }
        }
        if (n.active && n.pos.y < 1.6)
          for (let e of this.hazards)
            e.kind === `oil` && Math.abs(n.pos.x - e.x) < e.halfW && Math.abs(n.pos.z - e.z) < e.halfD && Math.random() < 0.25 && this.igniteHazard(e);
      }
    }
  }
  damageZombie(e, t, n, r, i = 0, a = -1) {
    this.hitMarkT = 0.1;
    if (
      ((t.hp -= n),
      (t.hitFlashTimer = 0.08),
      t.rig.hitFlashMat.emissive.setHex(r === `emp` ? 0x66ccff : 0xffffff),
      (t.rig.hitFlashMat.emissiveIntensity = 1.6),
      r !== `flame` && r !== `emp` && this.blood(t.x, 1.2 * t.rig.scale, t.z, r === `blast` ? 10 : 5, r === `blast` ? 10 : 6),
      t.hp <= 0)
    )
      this.killZombie(e, t, r !== `ram`, r, i, a);
    else r !== `flame` && this.audio.playZombieHit(!1);
  }
  killZombie(e, t, n, r = n ? `shot` : `ram`, i = 0, a = -1) {
    if (this.zombies[e] !== t && ((e = this.zombies.indexOf(t)), e < 0)) return;
    r !== `ram` && (this.killMarkT = 0.28);
    (this.audio.playZombieHit(!0),
      this.blood(t.x, 1.1 * t.rig.scale, t.z, t.archetype === `brute` ? 18 : 12, r === `ram` ? 11 : 7),
      this.spawnBurst(
        t.x,
        1.15,
        t.z,
        t.archetype === `brute` ? 0x5a0b0b : 0x7f1212,
        t.archetype === `brute` ? 10 : 6,
      ),
      this.addDecal(`blood`, t.x + (Math.random() - 0.5), t.z + (Math.random() - 0.5) * 2, 1.6 + Math.random() * 1.6, 12),
      this.lockedZombie &&
        this.lockedZombie.id === t.id &&
        (this.lockedZombie = null),
      this.zombies.splice(e, 1),
      (this.zombiesKilled += 1),
      (this.combo = Math.min(12, this.combo + 1)),
      (this.comboTimer = 3.2));
    let o = DL_SCORE[t.archetype] ?? 100;
    this.spawnKillPop(t.x, 2.6 * t.rig.scale, t.z, o * this.combo, t.archetype === `brute` || t.archetype === `bloater`);
    if (
      ((this.score += o * this.combo),
      (this.scrap += DL_SCRAP[t.archetype] ?? 3),
      t.archetype === `brute` &&
        ((this.hitstopTimer = 0.035),
        (this.cameraShake = Math.max(this.cameraShake, 0.25))),
      n &&
        Math.random() < 0.34 &&
        (this.ammo = Math.min(this.maxAmmo, this.ammo + 4)),
      t.archetype === `bloater`)
    ) {
      ((this.pendingBlasts = this.pendingBlasts || []), this.pendingBlasts.push({ x: t.x, z: t.z }), this.scene.remove(t.rig.root));
      return;
    }
    this.makeCorpse(t, r, i, a);
  }
  makeCorpse(e, t, n = 0, r = -1) {
    let i = e.rig;
    if (((i.shadow.visible = !1), (i.lockRing.visible = !1), this.corpses.length >= 20)) {
      let e = this.corpses.shift();
      this.scene.remove(e.rig.root);
    }
    i.root.parent !== this.scene && (this.scene.attach(i.root));
    let a = Math.hypot(n, r) || 1,
      o = n / a,
      s = r / a,
      c = { rig: i, x: e.x, y: i.root.position.y, z: e.z, vx: 0, vy: 0, vz: 0, ax: 0, ay: 0, az: 0, life: 0, grounded: !1, burn: t === `flame` || t === `dawn` ? 3 : e.burnTimer > 0 ? 2 : 0, lx: [], scale: i.scale };
    if (t === `ram`) {
      ((c.vx = (Math.sign(e.x - this.carX) || 1) * (5 + Math.random() * 5)),
        (c.vy = 7 + Math.random() * 4),
        (c.vz = -this.forwardSpeed * (0.85 + Math.random() * 0.25) - 4),
        (c.ax = -7 - Math.random() * 6),
        (c.az = (Math.random() - 0.5) * 10));
    } else if (t === `blast`) {
      ((c.vx = o * 9 + (Math.random() - 0.5) * 4),
        (c.vy = 8 + Math.random() * 5),
        (c.vz = s * 9 - 3),
        (c.ax = (Math.random() - 0.5) * 16),
        (c.ay = (Math.random() - 0.5) * 8),
        (c.az = (Math.random() - 0.5) * 16));
      for (let e of [i.headMesh, Math.random() < 0.6 ? i.leftArm : i.rightArm])
        if (e && e.visible && Math.random() < 0.7) {
          (this.scene.attach(e),
            this.debris.push({ obj: e, vx: (Math.random() - 0.5) * 12 + o * 6, vy: 6 + Math.random() * 6, vz: (Math.random() - 0.5) * 10 + s * 6 - 2, ax: (Math.random() - 0.5) * 20, az: (Math.random() - 0.5) * 20, life: 0 }),
            this.blood(e.position.x, e.position.y, e.position.z, 6, 4));
        }
    } else if (t === `shot`) {
      ((c.vx = (Math.random() - 0.5) * 2 + n * 0.4),
        (c.vy = 2.5 + Math.random() * 2),
        (c.vz = -3 - Math.random() * 3),
        (c.ax = -3 - Math.random() * 3),
        (c.az = (Math.random() - 0.5) * 4));
    } else if (t === `boss`) {
      ((c.vy = 3), (c.vz = -this.forwardSpeed * 0.75), (c.ax = -1.6), (c.burn = 4));
    } else if (t === `thrown`) {
      ((c.vx = n), (c.vy = 5), (c.vz = -this.forwardSpeed * 0.9), (c.ax = -4), (c.az = Math.sign(n) * 8));
    } else ((c.vy = 1), (c.ax = -2.2 - Math.random()), (c.az = (Math.random() - 0.5) * 2));
    c.limb = [i.leftArm, i.rightArm, i.leftLeg, i.rightLeg].map(() => (Math.random() - 0.5) * 18);
    this.corpses.push(c);
  }
  updateCorpses(e, t) {
    for (let n = this.corpses.length - 1; n >= 0; n--) {
      let r = this.corpses[n],
        i = r.rig;
      ((r.life += e),
        r.grounded || (r.vy -= 22 * e),
        (r.x += r.vx * e),
        (r.y += r.vy * e),
        (r.z += (r.vz + t) * e));
      let a = i.root.rotation;
      if (((a.x += r.ax * e), (a.y += r.ay * e), (a.z += r.az * e), r.y <= 0 && r.vy <= 0)) {
        if (((r.y = 0), r.vy < -5)) ((r.vy *= -0.28), (r.vx *= 0.55), (r.vz *= 0.55), (r.ax *= 0.4), (r.az *= 0.4), r.life > 0.15 && this.blood(r.x, 0.3, r.z, 4, 4));
        else {
          ((r.vy = 0), (r.grounded = !0));
        }
      }
      if (r.grounded) {
        let t = Math.max(0, 1 - 5 * e);
        ((r.vx *= t), (r.vz *= t), (r.ax *= t), (r.ay *= t), (r.az *= t));
        let n = Math.abs(((a.x % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI) < Math.PI / 2 ? -Math.PI / 2 : Math.PI / 2;
        ((a.x = G.damp(a.x, Math.round((a.x - n) / (Math.PI * 2)) * Math.PI * 2 + n, 6, e)), (a.z = G.damp(a.z, Math.round(a.z / Math.PI) * Math.PI, 6, e)));
      }
      let o = [i.leftArm, i.rightArm, i.leftLeg, i.rightLeg];
      for (let t = 0; t < 4; t++) o[t] && ((o[t].rotation.x += r.limb[t] * e), (r.limb[t] *= Math.max(0, 1 - 3 * e)));
      (i.root.position.set(r.x, r.y + (r.grounded ? 0.2 * r.scale : 0), r.z),
        r.burn > 0 && ((r.burn -= e), Math.random() < e * 14 * this.fxMult && this.fire(r.x, 0.4, r.z, 0.5, !0)),
        (r.z > 22 || r.life > 12) && (this.scene.remove(i.root), this.corpses.splice(n, 1)));
    }
    for (let n = this.debris.length - 1; n >= 0; n--) {
      let r = this.debris[n],
        i = r.obj;
      ((r.life += e),
        (r.vy -= 22 * e),
        i.position.x += r.vx * e,
        (i.position.y += r.vy * e),
        (i.position.z += (r.vz + t) * e),
        (i.rotation.x += r.ax * e),
        (i.rotation.z += r.az * e),
        i.position.y < 0.15 && ((i.position.y = 0.15), (r.vy *= -0.3), (r.vx *= 0.6), (r.vz *= 0.6), (r.ax *= 0.5), (r.az *= 0.5)),
        r.life < 0.6 && Math.random() < 0.5 && this.blood(i.position.x, i.position.y, i.position.z, 1, 1),
        (i.position.z > 22 || r.life > 6) && (this.scene.remove(i), this.debris.splice(n, 1)));
    }
  }
  detachClimber(e, t) {
    let n = this.zombies.indexOf(e);
    if (n < 0) return;
    let r = DL_CLIMB_SLOTS[e.attached];
    ((e.attached = -1), (e.rig.body.rotation.x = 0), (e.rig.root.rotation.y = 0), (e.x = this.carX + r.x), (e.z = r.z));
    let i = (r.x === 0 ? Math.sign(this.carVx) || 1 : Math.sign(r.x)) * 10;
    (this.zombies.splice(n, 1),
      (this.zombiesKilled += 1),
      (this.score += 150),
      (this.scrap += 5),
      this.blood(e.x, 1, e.z, 8, 6),
      this.makeCorpse(e, `thrown`, i, 0),
      this.audio.playRamSmash());
  }
  updateZombies(e, t) {
    let n = this.ramShieldTimer > 0,
      r = this.armorMult();
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      let a = this.zombies[i];
      if (!a) continue;
      if (a.attached >= 0) {
        let t = DL_CLIMB_SLOTS[a.attached];
        ((a.x = this.carX + t.x),
          (a.z = t.z),
          a.rig.root.position.set(a.x, t.y + this.car.root.position.y, a.z + Math.sin(performance.now() * 0.02) * 0.04),
          (a.rig.root.rotation.y = t.ry),
          (a.rig.body.rotation.x = t.lean),
          (a.animPhase += e * 16));
        let n = Math.sin(a.animPhase);
        ((a.rig.leftArm.rotation.x = -Math.PI / 1.6 + n * 0.6),
          (a.rig.rightArm.rotation.x = -Math.PI / 1.6 - n * 0.6),
          (a.rig.leftLeg.rotation.x = 0.6 + n * 0.3),
          (a.rig.rightLeg.rotation.x = 0.6 - n * 0.3),
          (this.hull = Math.max(0, this.hull - 4.5 * r * e)),
          Math.random() < e * 3 && (this.audio.playZombieHit(!1), this.sparks(a.x, 1, a.z, 3, 5, 3, 1)),
          a.hitFlashTimer > 0 && ((a.hitFlashTimer -= e), a.hitFlashTimer <= 0 && (a.rig.hitFlashMat.emissive.setHex(0), (a.rig.hitFlashMat.emissiveIntensity = 0))),
          a.burnTimer > 0 && ((a.burnTimer -= e), (a.hp -= e * 2.5), Math.random() < e * 12 && this.fire(a.x, 1, a.z, 0.4, !1), a.hp <= 0 && this.killZombie(i, a, !0, `flame`)),
          this.hull <= 0 && this.damageCar(0));
        continue;
      }
      let o = a.stunTimer > 0 ? 0 : a.speed;
      if (a.stunTimer > 0) ((a.stunTimer -= e), Math.random() < e * 8 && this.sparks(a.x, 1.4, a.z, 2, 1, 4, 8));
      if (a.archetype === `spitter` && a.holdTimer > 0 && a.z >= a.holdZ && a.stunTimer <= 0) {
        ((a.holdTimer -= e), (a.z = G.damp(a.z, a.holdZ, 3, e)), (a.throwTimer -= e));
        let t = this.carX + Math.sin(performance.now() * 0.0007 + a.id) * 4 - a.x;
        if (((a.x = G.clamp(a.x + Math.sign(t) * Math.min(Math.abs(t), 2.5 * e), -8, 8)), a.rig.sac)) {
          let e = 1 + Math.max(0, 1 - a.throwTimer) * 0.6;
          a.rig.sac.scale.set(0.42 * e, 0.34 * e, 0.36 * e);
        }
        a.throwTimer <= 0 && ((a.throwTimer = 2.4 + Math.random() * 1.4), this.enemyThrow(a.x, 2.1 * a.rig.scale, a.z, `acid`));
      } else a.z += (this.forwardSpeed + o) * e;
      if (a.stunTimer <= 0) {
        if (a.archetype === `lunger`) {
          let t = this.carX - a.x;
          ((a.x = G.clamp(a.x + Math.sign(t) * 5.2 * e, -Rd, Rd)),
            !a.lunged &&
              a.z > -14 &&
              ((a.lunged = !0), this.audio.playLungerScreech()));
        } else if (a.archetype === `sprinter` || a.archetype === `climber`) {
          let t = this.carX - a.x;
          a.x = G.clamp(a.x + Math.sign(t) * (a.archetype === `climber` ? 4.2 : 3.3) * e, -Rd, Rd);
        } else if (a.archetype === `shambler` || a.archetype === `bloater`) {
          let t = this.carX - a.x;
          a.x = G.clamp(a.x + Math.sign(t) * 1.15 * e, -Rd, Rd);
        }
      }
      if (a.burnTimer > 0) {
        ((a.burnTimer -= e), (a.hp -= e * 2.2), Math.random() < e * 16 * this.fxMult && this.fire(a.x, 0.8 + Math.random(), a.z, 0.45, !0));
        if (a.hp <= 0) {
          this.killZombie(i, a, !0, `flame`);
          continue;
        }
      }
      let s = 0;
      if (a.archetype === `lunger` && a.z > -12 && a.z < 0) {
        let e = (a.z + 12) / 12;
        s = Math.sin(e * Math.PI) * 1.45;
      }
      for (let e of this.landmarks)
        if (e.collapse && e.collapse.state === `collapsed`) {
          let t = e.collapse,
            n = e.z + t.localZ;
          Math.abs(a.z - n) < 3.6 && a.x > t.xMin && a.x < t.xMax && (a.falling = !0);
        }
      if (a.falling) {
        ((a.fallY = (a.fallY || 0) - e * 14), (s = a.fallY));
        if (s < -8) {
          (this.scene.remove(a.rig.root), this.zombies.splice(i, 1), (this.score += 80), (this.scrap += 2));
          continue;
        }
      }
      (a.rig.root.position.set(a.x, s, a.z),
        (a.animPhase +=
          e *
          (a.stunTimer > 0
            ? 2
            : a.archetype === `lunger`
              ? 17
              : a.archetype === `sprinter` || a.archetype === `climber`
                ? 14
                : 8)));
      let c = Math.sin(a.animPhase);
      ((a.rig.leftLeg.rotation.x = c * 0.65),
        (a.rig.rightLeg.rotation.x = -c * 0.65),
        (a.rig.torso.rotation.z = Math.cos(a.animPhase * 0.5) * 0.09 + (a.stunTimer > 0 ? Math.sin(a.animPhase * 9) * 0.15 : 0)),
        (a.rig.leftArm.rotation.x = -Math.PI / 2.3 + c * 0.18),
        (a.rig.rightArm.rotation.x = -Math.PI / 2.3 - c * 0.18),
        a.archetype === `bloater` && a.rig.sac && a.rig.sac.scale.setScalar(1 + Math.sin(a.animPhase * 1.7) * 0.06),
        a.hitFlashTimer > 0 &&
          ((a.hitFlashTimer -= e),
          a.hitFlashTimer <= 0 &&
            (a.rig.hitFlashMat.emissive.setHex(0),
            (a.rig.hitFlashMat.emissiveIntensity = 0))));
      let l = n ? 2.15 : a.archetype === `brute` ? 1.95 : 1.8,
        u = n ? 3.25 : 3.6,
        plow = a.z < -1.6 && a.z > -3.9 && Math.abs(a.x - this.carX) < 1.95;
      if (Math.abs(a.x - this.carX) < l && Math.abs(a.z) < u && !a.falling) {
        let e = plow || (t && (a.archetype !== `brute` || this.upg.ram >= 3));
        if (n || e) {
          if (a.archetype === `bloater`) {
            ((a.hp = 0), this.killZombie(i, a, !1, `ram`));
            continue;
          }
          (this.audio.playRamSmash(),
            (this.splatterIntensity = Math.min(
              1,
              this.splatterIntensity + 0.45,
            )),
            this.killZombie(i, a, !1, `ram`, a.x - this.carX, -1),
            (this.cameraShake = Math.max(this.cameraShake, 0.22)));
          continue;
        }
        if (a.archetype === `climber`) {
          let e = [0, 1, 2].filter((e) => !this.zombies.some((t) => t.attached === e));
          if (e.length > 0) {
            ((a.attached = e[Math.floor(Math.random() * e.length)]),
              (a.rig.shadow.visible = !1),
              (a.rig.lockRing.visible = !1),
              this.audio.playLungerScreech(),
              (this.cameraShake = Math.max(this.cameraShake, 0.2)),
              this.setBanner(`climber`, `Climber on the car! Swerve left-right to shake it off`, 2.4));
            continue;
          }
        }
        if (a.archetype === `bloater`) {
          ((a.hp = 0), this.killZombie(i, a, !1, `ram`));
          continue;
        }
        {
          let e =
            a.archetype === `brute` ? 22 : a.archetype === `lunger` ? 14 : 11;
          ((this.splatterIntensity = 0.95),
            this.damageCar(Math.round(e * r)),
            this.killZombie(i, a, !1, `ram`, a.x - this.carX, -1),
            (this.combo = 1));
          continue;
        }
      }
      a.z > 18 && (this.scene.remove(a.rig.root), this.zombies.splice(i, 1));
    }
  }
  updateBossAlt(n, e, t) {
    let r = 3,
      cast = !1;
    if (n.stun > 0) ((n.stun -= e), (r = 1), Math.random() < e * 14 && this.sparks(n.x, 3 + Math.random() * 3, n.z, 2, 1, 4, 8));
    else if (n.state === `approach`) {
      ((r = 7), (n.z += 24 * e), (n.x = G.damp(n.x, 0, 1, e)));
      n.z >= (n.type === `brood` ? -46 : -40) && ((n.state = `hold`), (n.timer = 0));
    } else if (n.type === `brood`) {
      ((n.z = G.damp(n.z, -46, 2, e)), (n.x = G.damp(n.x, Math.sin(n.age * 0.45) * 4.5, 1.2, e)), (r = 4));
      ((n.atk1 -= e), (n.atk2 -= e), (n.atk3 -= e));
      if (n.atk1 <= 0) {
        n.atk1 = 2.3 + Math.random() * 0.8;
        for (let o of [-3.2, 0, 3.2]) this.enemyThrow(n.x + o * 0.3, 5.5, n.z + 1, `acid`, { off: o });
        cast = !0;
      }
      if (n.atk2 <= 0) {
        n.atk2 = 5 + Math.random() * 1.5;
        let kinds = [`sprinter`, `shambler`, `climber`];
        for (let k = 0; k < 3; k++) this.spawnZombie(n.z + 3 + k * 1.5, n.x + (k - 1) * 2.6, kinds[k]);
        for (let k = 0; k < 20 * this.fxMult; k++) this.fxAlpha.spawn(n.x, 2, n.z + 2, (Math.random() - 0.5) * 9, 2 + Math.random() * 5, Math.random() * 5, 0.8, 0.4, 0.2, 0.4, 0.8, 0.15, 1, 0.2, 0.5, 0.05, 0.4, 14, 1, !0);
        (this.audio.playSplash(), this.audio.playBossRoar(), this.setBanner(`brood`, `The Broodmother births more zombies!`, 1.6));
      }
      if (n.atk3 <= 0) {
        n.atk3 = 9 + Math.random() * 2;
        let gap = [-4.5, 0, 4.5][Math.floor(Math.random() * 3)];
        for (let x = -6; x <= 6; x += 3) Math.abs(x - gap) > 2.5 && this.enemyThrow(n.x, 6, n.z + 1, `acid`, { tx: x });
        (this.setBanner(`acidrain`, `Acid rain — find the gap!`, 1.6), (cast = !0));
      }
    } else {
      // Stormcaller: floats, blinks between lanes, calls lightning, sends shockwaves
      ((n.z = G.damp(n.z, -40, 2, e)), (r = 2.5));
      ((n.atk1 -= e), (n.atk2 -= e), (n.atk3 -= e));
      if (n.atk1 <= 0) {
        n.atk1 = 2.1 + Math.random() * 0.7;
        this.bossStrike(G.clamp(this.carX + this.carVx * 0.5, -Rd, Rd));
        cast = !0;
      }
      if (n.atk2 <= 0) {
        n.atk2 = 7 + Math.random() * 1.5;
        this.bossWave(n.z + 2, [-4.5, 0, 4.5][Math.floor(Math.random() * 3)]);
        cast = !0;
      }
      if (n.atk3 <= 0) {
        n.atk3 = 4 + Math.random() * 1.5;
        let opts = [-5, 0, 5].filter((x) => Math.abs(x - n.x) > 2),
          nx = opts[Math.floor(Math.random() * opts.length)];
        (this.smoke(n.x, 3, n.z, 2.2, !1, !0), this.sparks(n.x, 4, n.z, 14, 2, 6, 10), (n.x = nx), this.sparks(n.x, 4, n.z, 14, 2, 6, 10), this.audio.playElectricalBuzz());
      }
    }
    n.type === `storm` && n.state !== `approach` ? (n.y = 1.2 + Math.sin(n.age * 2.2) * 0.4) : (n.y = 0);
    cast && (n.castT = 0.5);
    n.castT > 0 && (n.castT -= e);
    this.animBoss(n, e, r);
    if (n.castT > 0) ((n.rig.leftArm.rotation.x = -Math.PI * 0.95), (n.rig.rightArm.rotation.x = -Math.PI * 0.95));
    n.rig.sac && n.rig.sac.scale.setScalar(1 + Math.sin(n.age * 3) * 0.08);
  }
  bossStrike(x) {
    let m = new yi({ color: 0xb48cff, transparent: !0, opacity: 0.6, depthWrite: !1, blending: 2, side: 2 });
    m.color.multiplyScalar(2.2);
    let mk = new X(new No(1.8, 2.3, 32), m);
    ((mk.rotation.x = -Math.PI / 2), mk.position.set(x, 0.06, 0), (mk.renderOrder = 4), this.scene.add(mk));
    (this.bossFx = this.bossFx || []).push({ kind: `strike`, x, t: 0, dur: 1.05, mesh: mk });
  }
  bossWave(z, gap) {
    let g = new ir(),
      m = new yi({ color: 0x9b6bff, transparent: !0, opacity: 0.85, depthWrite: !1, blending: 2, side: 2 });
    m.color.multiplyScalar(2.4);
    let hw = 1.9;
    for (let [a, b] of [[-10, gap - hw], [gap + hw, 10]]) {
      if (b - a < 0.2) continue;
      let p = new X(new Mo(b - a, 1.8), m);
      (p.position.set((a + b) / 2, 0.9, 0), g.add(p));
      let f = new X(new Mo(b - a, 1.4), m);
      ((f.rotation.x = -Math.PI / 2), f.position.set((a + b) / 2, 0.05, 0), g.add(f));
    }
    (g.position.z = z), this.scene.add(g);
    (this.bossFx = this.bossFx || []).push({ kind: `wave`, gap, z, hit: !1, mesh: g, mat: m });
    (this.audio.playBossRoar(), this.setBanner(`wave`, `Shockwave! Steer into the gap`, 1.6));
  }
  updateBossFx(e) {
    if (!this.bossFx) return;
    for (let i = this.bossFx.length - 1; i >= 0; i--) {
      let f = this.bossFx[i];
      if (f.kind === `strike`) {
        f.t += e;
        let k = f.t / f.dur;
        (f.mesh.scale.setScalar(1.15 - k * 0.25), (f.mesh.material.opacity = 0.3 + 0.6 * Math.abs(Math.sin(f.t * (8 + k * 14)))));
        if (k >= 1) {
          let b = af(f.x + (Math.random() - 0.5) * 8, 38, -10, f.x, 0, 0xc4b5fd);
          (this.scene.add(b), this.activeBolts.push({ group: b, life: 0.3 }));
          (this.sparks(f.x, 0.4, 0, 16, 2, 8, 10), this.ring(f.x, 0.15, 0, 6, 0.4, 0xb48cff), this.addDecal(`scorch`, f.x, 0, 2.6, 6), (this.lightningFlash = Math.max(this.lightningFlash || 0, 0.5)), this.audio.playLightningThunder());
          (this.boomLight.position.set(f.x, 3, 0), (this.boomLight.intensity = 60));
          Math.abs(this.carX - f.x) < 2.3 && (this.damageCar(Math.round(15 * this.armorMult())), (this.cameraShake = Math.max(this.cameraShake, 0.6)));
          (this.scene.remove(f.mesh), this.bossFx.splice(i, 1));
        }
      } else {
        ((f.z += 24 * e), (f.mesh.position.z = f.z), (f.mat.opacity = 0.6 + 0.3 * Math.sin(f.z * 2)));
        Math.random() < e * 30 && this.sparks((Math.random() - 0.5) * 18, 0.6, f.z, 1, 1, 3, 6);
        if (!f.hit && f.z > -1.2) {
          f.hit = !0;
          Math.abs(this.carX - f.gap) > 1.9 && (this.damageCar(Math.round(16 * this.armorMult())), (this.carVx += (Math.sign(f.gap - this.carX) || 1) * 14), (this.cameraShake = Math.max(this.cameraShake, 0.7)));
        }
        f.z > 12 && (this.scene.remove(f.mesh), this.bossFx.splice(i, 1));
      }
    }
  }
  clearBossFx() {
    (this.bossFx || []).forEach((f) => this.scene.remove(f.mesh));
    this.bossFx = [];
  }
  enemyThrow(e, t, n, r, opt) {
    let i = DL_buildGlob(r),
      a = new yi({ color: r === `boulder` ? 0xff3030 : 0x7dff3a, transparent: !0, opacity: 0.8, depthWrite: !1, blending: 2, side: 2 });
    a.color.multiplyScalar(2);
    let o = new X(new No(r === `boulder` ? 2 : 1.2, r === `boulder` ? 2.4 : 1.45, 32), a),
      s = G.clamp(opt?.tx ?? this.carX + this.carVx * 0.45 + (opt?.off ?? 0), -Rd, Rd);
    ((o.rotation.x = -Math.PI / 2), o.position.set(s, 0.05, 0), (o.renderOrder = 4), i.position.set(e, t, n), this.scene.add(i), this.scene.add(o));
    let c = r === `boulder` ? 1.5 : 1.25;
    (this.enemyShots.push({ mesh: i, marker: o, sx: e, sy: t, sz: n, tx: s, t: 0, dur: c, kind: r, radius: r === `boulder` ? 2.3 : 1.5, dmg: r === `boulder` ? 18 : 10 }), r === `acid` ? this.audio.playSpit() : this.audio.playBossRoar());
  }
  updateEnemyShots(e) {
    for (let t = this.enemyShots.length - 1; t >= 0; t--) {
      let n = this.enemyShots[t];
      n.t += e;
      let r = Math.min(1, n.t / n.dur),
        i = G.lerp(n.sx, n.tx, r),
        a = G.lerp(n.sz, 0, r),
        o = G.lerp(n.sy, 0.4, r) + Math.sin(r * Math.PI) * (n.kind === `boulder` ? 12 : 7);
      (n.mesh.position.set(i, o, a), (n.mesh.rotation.x += e * 6), n.marker.scale.setScalar(0.6 + r * 0.4), (n.marker.material.opacity = 0.35 + 0.5 * Math.abs(Math.sin(n.t * 12))));
      n.kind === `acid` && Math.random() < 0.6 && this.fxAdd.spawn(i, o, a, 0, 0, 0, 0.3, 0.3, 0.05, 0.6, 2.4, 0.3, 1, 0.1, 0.5, 0.05, 0, 0, 0, !1);
      if (r >= 1) {
        let e = Math.abs(this.carX - n.tx) < n.radius;
        if (n.kind === `acid`) {
          for (let e = 0; e < 14 * this.fxMult; e++)
            this.fxAlpha.spawn(n.tx, 0.4, 0, (Math.random() - 0.5) * 8, 2 + Math.random() * 4, (Math.random() - 0.5) * 8, 0.7, 0.22, 0.1, 0.35, 0.9, 0.12, 1, 0.2, 0.5, 0.05, 0.3, 16, 1, !0);
          this.audio.playSplash();
        } else ((this.cameraShake = Math.max(this.cameraShake, 0.4)), this.spawnBurst(n.tx, 0.6, 0, 0x6b5b4b, 10), this.smoke(n.tx, 0.6, 0, 1.4, !1, !0), this.audio.playCrash());
        (e && (this.damageCar(Math.round(n.dmg * this.armorMult())), (this.splatterIntensity = Math.max(this.splatterIntensity, 0.7))),
          this.scene.remove(n.mesh),
          this.scene.remove(n.marker),
          this.enemyShots.splice(t, 1));
      }
    }
  }
  damageBoss(e) {
    let t = this.boss;
    if (!t || t.hp <= 0) return;
    ((this.hitMarkT = 0.1), (t.hp -= e), (t.flash = 0.08), t.rig.hitFlashMat.emissive.setHex(0xffffff), (t.rig.hitFlashMat.emissiveIntensity = 1.2), (this.bossBarFlash = 0.15));
    if (t.hp <= 0) {
      ((t.hp = 0),
        this.explode(t.x, 2, t.z, 9, 20, { friendly: !0, scale: 2.2 }),
        this.blood(t.x, 4, t.z, 40, 14),
        this.addDecal(`blood`, t.x, t.z, 7, 16),
        (this.score += 2500 + this.stormsSurvived * 1000),
        (this.scrap += 70 + this.stormsSurvived * 15),
        (this.zombiesKilled += 1),
        (this.hitstopTimer = 0.18),
        (this.cameraShake = 1),
        this.setBanner(`boss_down`, `${t.name || `BOSS`} DOWN — +${70 + this.stormsSurvived * 15} scrap`, 3),
        this.scene.remove(t.tele));
      let e = { x: t.x, z: t.z, burnTimer: 2, rig: t.rig };
      (this.makeCorpse(e, `boss`, 0, -1), (this.boss = null), (this.modeTimer = Math.min(this.modeTimer, 2.2)));
    }
  }
  updateBoss(e, t) {
    let n = this.boss;
    if (!n) return;
    (n.flash > 0 && ((n.flash -= e), n.flash <= 0 && (n.rig.hitFlashMat.emissive.setHex(0), (n.rig.hitFlashMat.emissiveIntensity = 0))),
      n.burn > 0 && ((n.burn -= e), Math.random() < e * 20 && this.fire(n.x + (Math.random() - 0.5) * 3, 2 + Math.random() * 3, n.z, 0.8, !0)),
      (n.timer += e),
      (n.age = (n.age || 0) + e));
    if (n.age > 50 && n.state !== `flee`) ((n.state = `flee`), (n.timer = 0), (n.tele.visible = !1), this.setBanner(`boss_flee`, `The ${(n.name || `boss`).toLowerCase()} retreats into the storm…`, 2.4), this.audio.playBossRoar());
    if (n.state === `flee`) {
      ((n.z -= 40 * e), (n.anim += e * 12), n.rig.root.position.set(n.x, 0, n.z));
      n.z < -170 && (this.scene.remove(n.rig.root), this.scene.remove(n.tele), (this.boss = null), (this.modeTimer = Math.min(this.modeTimer, 2)));
      return;
    }
    if (n.type === `brood` || n.type === `storm`) return this.updateBossAlt(n, e, t);
    let r = 7;
    if (n.stun > 0) ((n.stun -= e), (r = 1.5), Math.random() < e * 14 && this.sparks(n.x, 3 + Math.random() * 3, n.z, 2, 1, 4, 8));
    else if (n.state === `approach`) ((n.z += 26 * e), (n.x = G.damp(n.x, this.carX * 0.5, 1, e)), n.z >= -42 && ((n.state = `hold`), (n.timer = 0), (n.holdDur = 4 + Math.random() * 2)));
    else if (n.state === `hold`) {
      ((n.z = G.damp(n.z, -40, 2, e)), (n.x = G.damp(n.x, this.carX, 0.9, e)), (n.throwTimer -= e));
      (n.throwTimer <= 0 && ((n.throwTimer = 2 + Math.random()), this.enemyThrow(n.x, 6.5, n.z + 1, `boulder`)),
        n.timer > n.holdDur && ((n.state = `windup`), (n.timer = 0), (n.targetX = G.clamp(this.carX, -Rd, Rd)), this.audio.playBossRoar(), (n.tele.visible = !0)));
      r = 5;
    } else if (n.state === `windup`) {
      ((r = 0), (n.x = G.damp(n.x, n.targetX, 6, e)), (n.rig.body.rotation.x = -0.25 * Math.min(1, n.timer * 2)));
      let t = Math.max(1, -n.z);
      (n.tele.position.set(n.targetX, 0.03, n.z / 2), n.tele.scale.set(1, t, 1), (n.tele.material.opacity = 0.25 + 0.45 * Math.abs(Math.sin(n.timer * 14))));
      n.timer > 1.15 && ((n.state = `charge`), (n.timer = 0), (n.hitCar = !1), (n.rig.body.rotation.x = 0.35));
    } else if (n.state === `charge`) {
      ((r = 20), (n.z += 50 * e), (n.tele.material.opacity = Math.max(0, n.tele.material.opacity - e * 3)));
      if (!n.hitCar && Math.abs(n.x - this.carX) < 2.9 && n.z > -3.6 && n.z < 2) {
        n.hitCar = !0;
        let e = this.ramShieldTimer > 0;
        (this.damageCar(Math.round((e ? 8 : 28) * this.armorMult())),
          e && this.damageBoss(18),
          (this.splatterIntensity = 1),
          (this.cameraShake = 1),
          (this.carVx += (Math.sign(this.carX - n.x) || 1) * 24),
          (n.state = `recoil`),
          (n.timer = 0));
      } else n.z > 6 && ((n.state = `leap`), (n.timer = 0), (n.leapFrom = n.z));
    } else if (n.state === `recoil`) ((r = 10), (n.z -= 34 * e), (n.rig.body.rotation.x = G.damp(n.rig.body.rotation.x, 0, 4, e)), n.timer > 0.7 && ((n.state = `hold`), (n.timer = 0), (n.holdDur = 3 + Math.random() * 2), (n.tele.visible = !1)));
    else if (n.state === `leap`) {
      let t = Math.min(1, n.timer / 1.3);
      ((n.z = G.lerp(n.leapFrom, -50, t)), (n.y = Math.sin(t * Math.PI) * 10), (n.rig.body.rotation.x = 0), (n.tele.visible = !1));
      t >= 1 && ((n.y = 0), (n.state = `hold`), (n.timer = 0), (n.holdDur = 3 + Math.random() * 2), (this.cameraShake = Math.max(this.cameraShake, 0.6)), this.smoke(n.x, 0.5, n.z, 3, !1, !0), this.ring(n.x, 0.2, n.z, 14, 0.5, 0xd4a373), this.audio.playCrash());
    }
    this.animBoss(n, e, r);
  }
  animBoss(n, e, r) {
    ((n.anim += e * r), n.rig.root.position.set(n.x, n.y, n.z));
    let i = Math.sin(n.anim);
    ((n.rig.leftLeg.rotation.x = i * 0.7),
      (n.rig.rightLeg.rotation.x = -i * 0.7),
      (n.rig.leftArm.rotation.x = -Math.PI / 2.4 + i * 0.3),
      (n.rig.rightArm.rotation.x = -Math.PI / 2.4 - i * 0.3),
      (n.rig.torso.rotation.z = Math.cos(n.anim * 0.5) * 0.06),
      r > 4 && n.y === 0 && Math.abs(i) > 0.97 && Math.random() < 0.3 && ((this.cameraShake = Math.max(this.cameraShake, 0.12)), this.smoke(n.x + (Math.random() - 0.5) * 2, 0.3, n.z, 0.8, !1, !0)));
  }
