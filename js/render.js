const ENGINE_SKINS = {
    aluminum: {
        block: ['#475569', '#cbd5e1', '#94a3b8', '#334155'],
        head: ['#64748b', '#e2e8f0', '#94a3b8', '#475569'],
        cover: ['#334155', '#64748b', '#475569', '#1e293b'],
        fwRim: '#334155',
        fwRimEdge: '#94a3b8',
        fwSpoke: '#64748b',
        trim: '#d97706',
        hose: '#1e293b',
        camGear: '#d97706'
    },
    redtop: {
        block: ['#64748b', '#e2e8f0', '#cbd5e1', '#475569'],
        head: ['#94a3b8', '#f1f5f9', '#cbd5e1', '#64748b'],
        cover: ['#991b1b', '#ef4444', '#dc2626', '#7f1d1d'],
        fwRim: '#334155',
        fwRimEdge: '#f87171',
        fwSpoke: '#475569',
        trim: '#f59e0b',
        hose: '#b91c1c',
        camGear: '#b45309'
    },
    cobalt: {
        block: ['#475569', '#cbd5e1', '#94a3b8', '#334155'],
        head: ['#64748b', '#f8fafc', '#cbd5e1', '#64748b'],
        cover: ['#1e3a8a', '#3b82f6', '#2563eb', '#172554'],
        fwRim: '#1e293b',
        fwRimEdge: '#38bdf8',
        fwSpoke: '#334155',
        trim: '#38bdf8',
        hose: '#1d4ed8',
        camGear: '#38bdf8'
    },
    goldspec: {
        block: ['#292524', '#57534e', '#44403c', '#1c1917'],
        head: ['#78350f', '#fde68a', '#d97706', '#78350f'],
        cover: ['#92400e', '#fbbf24', '#d97706', '#713f12'],
        fwRim: '#44403c',
        fwRimEdge: '#fbbf24',
        fwSpoke: '#78350f',
        trim: '#fbbf24',
        hose: '#b45309',
        camGear: '#f59e0b'
    },
    carbon: {
        block: ['#0f172a', '#334155', '#1e293b', '#020617'],
        head: ['#1e293b', '#475569', '#334155', '#0f172a'],
        cover: ['#090d16', '#334155', '#1e293b', '#020617'],
        fwRim: '#0f172a',
        fwRimEdge: '#22d3ee',
        fwSpoke: '#1e293b',
        trim: '#22d3ee',
        hose: '#dc2626',
        camGear: '#06b6d4'
    }
};

class Renderer {
    constructor(canvas, engine) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.engine = engine;
        this.skin = 'aluminum';
        this.hoveredId = null;
        this._proj = { scale: 1, ox: 0, oy: 0 };

        this.intakeParticles = [];
        this.exhaustParticles = [];
        this.coolantSteam = [];
        this.oilDrops = [];
        this.sparks = [];
        this.coolantBubbles = [];
        this.explosionDebris = [];
        this.clouds = [];

        this._topPad = 24;
        this._fanAngle = 0;
        this._turboAngle = 0;
        this._throttleAnim = 0;
        this._coolFlowOffset = 0;
        this._fuelPulseOffset = 0;
        this._explosionTime = 0;
        this._explodedTriggered = false;
        this._gaugeSmooth = {};
        this._prevCylFire = [0, 0, 0, 0];

        for (let i = 0; i < 6; i++) {
            this.clouds.push({
                x: Math.random() * 1000,
                y: 36 + Math.random() * 68,
                w: 75 + Math.random() * 85,
                speed: 4 + Math.random() * 4.5,
                alpha: 0.42 + Math.random() * 0.32
            });
        }
        for (let i = 0; i < 10; i++) {
            this.coolantBubbles.push({
                x: 152 + Math.random() * 22,
                y: 150 + Math.random() * 80,
                r: 1.0 + Math.random() * 1.8,
                vy: -(12 + Math.random() * 18)
            });
        }
    }

    _isDark() {
        return document.documentElement.getAttribute('data-theme') === 'dark';
    }

    _tr(key) {
        return typeof I18N !== 'undefined' ? I18N.t(key) : key;
    }

    _spawnExplosion() {
        this._explodedTriggered = true;
        this._explosionTime = 0;
        const cause = this.engine.explosionCause;
        let cx = 514, cy = 180, count = 75, spdBase = 75, spdRange = 300;
        if (cause === 'cylinder' || cause === 'knock') {
            cx = 514; cy = 175; count = 82; spdBase = 85; spdRange = 330;
        } else if (cause === 'overheat') {
            cx = 260; cy = 140; count = 80; spdBase = 60; spdRange = 240;
        } else if (cause === 'engine') {
            cx = 745; cy = 225; count = 85; spdBase = 90; spdRange = 350;
        }
        for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = spdBase + Math.random() * spdRange;
            const roll = Math.random();
            let kind;
            if (cause === 'overheat') {
                kind = roll < 0.62 ? 'steam' : (roll < 0.8 ? 'chunk' : 'spark');
            } else if (cause === 'cylinder') {
                kind = roll < 0.35 ? 'metal' : (roll < 0.62 ? 'oil' : (roll < 0.85 ? 'spark' : 'chunk'));
            } else {
                kind = roll < 0.38 ? 'metal' : (roll < 0.72 ? 'spark' : 'chunk');
            }
            this.explosionDebris.push({
                x: cx + (Math.random() - 0.5) * 65,
                y: cy + (Math.random() - 0.5) * 55,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd - 65,
                size: 3 + Math.random() * (kind === 'steam' ? 14 : 9),
                rot: Math.random() * Math.PI * 2,
                vrot: (Math.random() - 0.5) * 11,
                life: 1,
                dec: 0.28 + Math.random() * 0.42,
                kind
            });
        }
    }

    update(dt) {
        const e = this.engine;

        for (const c of this.clouds) {
            c.x += c.speed * dt;
            if (c.x - c.w > 1050) c.x = -c.w;
        }

        const fanSpeed = 2 + (e.coolingFan / 100) * 26;
        this._fanAngle = (this._fanAngle + (e.exploded ? 0 : fanSpeed) * dt) % (Math.PI * 2);
        this._turboAngle = (this._turboAngle + (e.turboLevel > 0 && !e.exploded ? (4 + e.turboSpool * 36) : 0) * dt) % (Math.PI * 2);
        this._throttleAnim += ((e.throttle / 100) - this._throttleAnim) * Math.min(1, dt * 12);

        const coolantSpd = e.exploded ? 0 : (14 + (e.coolingFan / 100) * 52 + (e.rpm / 350));
        this._coolFlowOffset = (this._coolFlowOffset + coolantSpd * dt) % 24;
        const fuelSpd = (e.ignitionOn && e.fuelMix >= 8 && !e.exploded) ? (18 + e.fuelFlowRate * 9) : 0;
        this._fuelPulseOffset = (this._fuelPulseOffset + fuelSpd * dt) % 20;

        if (e.exploded) {
            if (!this._explodedTriggered) this._spawnExplosion();
            this._explosionTime += dt;
            for (let i = this.explosionDebris.length - 1; i >= 0; i--) {
                const d = this.explosionDebris[i];
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.vy += (d.kind === 'steam' ? -25 : 260) * dt;
                d.rot += d.vrot * dt;
                d.life -= d.dec * dt;
                if (d.life <= 0) this.explosionDebris.splice(i, 1);
            }
            const smokeX = e.explosionCause === 'overheat' ? 115 : (e.explosionCause === 'engine' ? 745 : 514);
            const smokeY = e.explosionCause === 'overheat' ? 115 : 175;
            if (Math.random() < dt * 15) {
                this.coolantSteam.push({
                    x: smokeX + (Math.random() - 0.5) * 75,
                    y: smokeY,
                    vx: (Math.random() - 0.5) * 18,
                    vy: -(24 + Math.random() * 24),
                    r: 8 + Math.random() * 10,
                    life: 1,
                    dec: 0.35 + Math.random() * 0.25,
                    isOverheat: e.explosionCause === 'overheat'
                });
            }
            this._stepSimpleSteam(this.coolantSteam, dt);
            return;
        } else {
            this._explodedTriggered = false;
            this.explosionDebris.length = 0;
        }

        if (e.rpm > 80) {
            const flowProb = dt * Math.min(48, 8 + (e.rpm / 180) * (0.2 + (e.throttle / 100) * 0.8));
            if (Math.random() < flowProb) {
                this.intakeParticles.push({
                    s: 0,
                    spd: 140 + (e.rpm / 6500) * 280 + (e.manifoldPressure - 1) * 90,
                    r: 2.2 + Math.random() * 2.0,
                    richness: e.fuelMix / 100
                });
            }
        }
        for (let i = this.intakeParticles.length - 1; i >= 0; i--) {
            const p = this.intakeParticles[i];
            p.s += p.spd * dt;
            if (p.s >= 175) this.intakeParticles.splice(i, 1);
        }

        for (let i = 0; i < 4; i++) {
            const comb = e.cylCombustion[i];
            if (e.isRunning && this._prevCylFire[i] < 0.25 && comb >= 0.25) {
                const backfire = e.fuelMix > 84 && e.throttle > 60 && Math.random() < 0.35;
                const puffCount = Math.min(4, 1 + Math.floor((e.throttle / 100) * 2.5));
                for (let k = 0; k < puffCount; k++) {
                    this.exhaustParticles.push({
                        x: 690 + (Math.random() - 0.5) * 10,
                        y: 12,
                        vx: 8 + (Math.random() - 0.5) * 14,
                        vy: -(48 + (e.rpm / 6500) * 85 + Math.random() * 22),
                        r: 5 + Math.random() * 6 + (e.throttle / 100) * 4,
                        life: 1,
                        dec: 0.42 + Math.random() * 0.24,
                        soot: e.fuelMix > 82 ? 1 : (e.temperature < 55 ? 0.45 : 0.12),
                        flame: backfire && k === 0 ? 1 : 0
                    });
                }
            }
            this._prevCylFire[i] = comb;
        }

        for (let i = this.exhaustParticles.length - 1; i >= 0; i--) {
            const p = this.exhaustParticles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx += 12 * dt;
            p.vy *= Math.max(0, 1 - 0.65 * dt);
            p.r += dt * (p.flame ? 5 : 11);
            p.life -= p.dec * dt;
            if (p.life <= 0) this.exhaustParticles.splice(i, 1);
        }
        if (this.exhaustParticles.length > 68) this.exhaustParticles.splice(0, 14);

        if (e.temperature > 105 && Math.random() < dt * ((e.temperature - 103) * 0.9)) {
            this.coolantSteam.push({
                x: 112 + (Math.random() - 0.5) * 46,
                y: 80,
                vx: (Math.random() - 0.5) * 16,
                vy: -(24 + Math.random() * 22),
                r: 5 + Math.random() * 6,
                life: 1,
                dec: 0.55 + Math.random() * 0.3,
                isOverheat: true
            });
        }
        this._stepSimpleSteam(this.coolantSteam, dt);

        if (e.rpm > 200 && Math.random() < dt * Math.min(36, e.rpm / 170)) {
            const cx = 362 + Math.floor(Math.random() * 4) * 76;
            this.oilDrops.push({
                x: cx + (Math.random() - 0.5) * 28,
                y: 256,
                vx: (Math.random() - 0.5) * 70,
                vy: -(18 + Math.random() * 42),
                life: 1,
                dec: 2.2 + Math.random() * 1.4
            });
        }
        for (let i = this.oilDrops.length - 1; i >= 0; i--) {
            const d = this.oilDrops[i];
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            d.vy += 200 * dt;
            d.life -= d.dec * dt;
            if (d.life <= 0 || d.y > 274) this.oilDrops.splice(i, 1);
        }

        if ((e.cylDamage > 28 || e.mechDamage > 30 || e.knockDamage > 32) && Math.random() < dt * (7 + Math.max(e.cylDamage, e.mechDamage, e.knockDamage) * 0.28)) {
            const isCyl = e.cylDamage >= e.mechDamage;
            const sx = isCyl ? 514 + (Math.random() - 0.5) * 35 : 745 + (Math.random() - 0.5) * 35;
            const sy = isCyl ? 185 + (Math.random() - 0.5) * 35 : 232 + (Math.random() - 0.5) * 35;
            this.sparks.push({
                x: sx,
                y: sy,
                vx: (Math.random() - 0.5) * 145,
                vy: -40 - Math.random() * 90,
                life: 1,
                dec: 2.4 + Math.random() * 1.5
            });
        }
        for (let i = this.sparks.length - 1; i >= 0; i--) {
            const s = this.sparks[i];
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy += 260 * dt;
            s.life -= s.dec * dt;
            if (s.life <= 0) this.sparks.splice(i, 1);
        }

        const boilChance = e.temperature > 98 ? Math.min(1, (e.temperature - 98) / 28) : 0.05;
        for (const b of this.coolantBubbles) {
            b.y += b.vy * (0.4 + boilChance * 2.5) * dt;
            if (b.y < 140) {
                b.y = 236;
                b.x = 152 + Math.random() * 22;
            }
        }
    }

    _stepSimpleSteam(pool, dt) {
        for (let i = pool.length - 1; i >= 0; i--) {
            const p = pool[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.r += 11 * dt;
            p.life -= p.dec * dt;
            if (p.life <= 0) pool.splice(i, 1);
        }
        if (pool.length > 52) pool.splice(0, 12);
    }

    draw() {
        const ctx = this.ctx;
        const W = this.canvas.width;
        const H = this.canvas.height;
        const dark = this._isDark();
        const e = this.engine;

        ctx.clearRect(0, 0, W, H);

        const LW = 1000;
        const LH = 380;
        const scale = Math.min(W / LW, H / LH);
        const ox = (W - LW * scale) * 0.5;
        const oy = (H - LH * scale) * 0.5 + this._topPad * scale;
        this._proj = { scale, ox, oy };

        let shakeX = 0;
        let shakeY = 0;
        if (e.vibration > 14 && !e.exploded) {
            const mag = ((e.vibration - 14) / 86) * 5.2;
            const t = Date.now();
            shakeX = Math.sin(t * 0.11) * mag;
            shakeY = Math.cos(t * 0.15) * mag * 0.8;
        }
        if (e.knockIntensity > 0.35 && !e.exploded) {
            shakeY += (Math.random() - 0.5) * e.knockIntensity * 3.5;
        }

        this._drawBackground(W, H, ox, oy, scale, dark);

        ctx.save();
        ctx.translate(ox + shakeX * scale, oy + shakeY * scale);
        ctx.scale(scale, scale);

        this._drawTestStand(dark);
        this._drawExhaustHeaderAndPipe(dark);
        this._drawRadiatorAndCoolant(dark);
        this._drawIntakeAndThrottle(dark);
        this._drawTimingDrive(dark);
        this._drawEngineBlock(dark);
        if (e.turboLevel > 0) this._drawTurbocharger(dark);
        this._drawDynoAndFlywheel(dark);
        this._drawOilDrops();
        this._drawSparks();
        this._drawExhaustParticles();
        this._drawCoolantSteam();
        this._drawHoverHighlight();
        this._drawLabels(dark);

        if (e.exploded) this._drawExplosion(dark);

        ctx.restore();

        this._drawVibrationOverlay(W, H, dark);
    }

    _drawBackground(W, H, ox, oy, scale, dark) {
        const ctx = this.ctx;
        const floorY = oy + 298 * scale;

        const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
        if (dark) {
            wallGrad.addColorStop(0, '#0b101b');
            wallGrad.addColorStop(1, '#161e2e');
        } else {
            wallGrad.addColorStop(0, '#e8f0fa');
            wallGrad.addColorStop(1, '#d7e3f1');
        }
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, W, floorY);

        ctx.save();
        const winLeft = ox + 32 * scale;
        const winTop = Math.max(8 * scale, oy - 12 * scale);
        const winW = 936 * scale;
        const winH = (oy + 225 * scale) - winTop;

        ctx.beginPath();
        ctx.roundRect(winLeft, winTop, winW, winH, 6 * scale);
        ctx.clip();

        const skyGrad = ctx.createLinearGradient(0, winTop, 0, winTop + winH);
        if (dark) {
            skyGrad.addColorStop(0, '#090d1a');
            skyGrad.addColorStop(0.55, '#192338');
            skyGrad.addColorStop(1, '#2c2233');
        } else {
            skyGrad.addColorStop(0, '#bae6fd');
            skyGrad.addColorStop(0.6, '#e0f2fe');
            skyGrad.addColorStop(1, '#fef9c3');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(winLeft, winTop, winW, winH);

        for (const c of this.clouds) {
            const cx = ox + c.x * scale;
            const cy = oy + c.y * scale;
            const cw = c.w * scale;
            ctx.fillStyle = dark
                ? `rgba(148, 163, 184, ${c.alpha * 0.14})`
                : `rgba(255, 255, 255, ${c.alpha * 0.85})`;
            ctx.beginPath();
            ctx.ellipse(cx, cy, cw * 0.42, cw * 0.17, 0, 0, Math.PI * 2);
            ctx.ellipse(cx - cw * 0.25, cy + cw * 0.05, cw * 0.28, cw * 0.14, 0, 0, Math.PI * 2);
            ctx.ellipse(cx + cw * 0.25, cy + cw * 0.05, cw * 0.26, cw * 0.13, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = dark ? 'rgba(12, 16, 28, 0.7)' : 'rgba(148, 163, 184, 0.35)';
        const skyBase = oy + 225 * scale;
        const blds = [
            [70, 50, 75], [155, 78, 52], [220, 42, 65], [320, 92, 68],
            [420, 62, 58], [520, 102, 74], [630, 56, 62], [750, 84, 66], [855, 58, 70]
        ];
        for (const [bx, bw, bh] of blds) {
            ctx.fillRect(ox + bx * scale, skyBase - bh * scale, bw * scale, bh * scale);
        }

        ctx.strokeStyle = dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = Math.max(1, 2 * scale);
        for (let gx = winLeft; gx < winLeft + winW; gx += 78 * scale) {
            ctx.beginPath();
            ctx.moveTo(gx, winTop);
            ctx.lineTo(gx, winTop + winH);
            ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(winLeft, winTop + winH * 0.5);
        ctx.lineTo(winLeft + winW, winTop + winH * 0.5);
        ctx.stroke();
        ctx.restore();

        const floorGrad = ctx.createLinearGradient(0, floorY, 0, H);
        if (dark) {
            floorGrad.addColorStop(0, '#1e2536');
            floorGrad.addColorStop(1, '#090b12');
        } else {
            floorGrad.addColorStop(0, '#cbd5e1');
            floorGrad.addColorStop(1, '#94a3b8');
        }
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, floorY, W, H - floorY);

        ctx.strokeStyle = dark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = Math.max(1, 2 * scale);
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        ctx.lineTo(W, floorY);
        ctx.stroke();
    }

    _drawRivet(ctx, x, y, r, dark) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = dark ? '#94a3b8' : '#64748b';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
    }

    _drawTestStand(dark) {
        const ctx = this.ctx;
        const baseGrad = ctx.createLinearGradient(250, 282, 250, 304);
        baseGrad.addColorStop(0, dark ? '#475569' : '#64748b');
        baseGrad.addColorStop(1, dark ? '#1e293b' : '#334155');
        ctx.fillStyle = baseGrad;
        ctx.beginPath();
        ctx.roundRect(240, 282, 690, 22, 5);
        ctx.fill();

        for (let bx = 260; bx <= 910; bx += 54) {
            this._drawRivet(ctx, bx, 293, 2.2, dark);
        }

        ctx.fillStyle = dark ? '#334155' : '#475569';
        ctx.fillRect(318, 254, 18, 28);
        ctx.fillRect(614, 254, 18, 28);
        ctx.fillRect(722, 250, 46, 32);
        ctx.fillRect(838, 250, 74, 32);
    }

    _drawRadiatorAndCoolant(dark) {
        const ctx = this.ctx;
        const e = this.engine;
        const pal = ENGINE_SKINS[this.skin] || ENGINE_SKINS.aluminum;
        const tempNorm = Math.max(0, Math.min(1, (e.temperature - 20) / (e.maxTemp - 20)));
        const coolR = Math.round(56 + tempNorm * 190);
        const coolG = Math.round(189 - Math.max(0, tempNorm - 0.55) * 260);
        const coolB = Math.round(248 - tempNorm * 210);
        const coolColor = `rgb(${coolR}, ${Math.max(45, coolG)}, ${Math.max(35, coolB)})`;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.strokeStyle = pal.hose;
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(126, 98);
        ctx.lineTo(175, 98);
        ctx.quadraticCurveTo(212, 98, 232, 118);
        ctx.lineTo(318, 118);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(126, 252);
        ctx.lineTo(286, 252);
        ctx.quadraticCurveTo(304, 252, 318, 226);
        ctx.stroke();

        ctx.strokeStyle = coolColor;
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 14]);
        ctx.lineDashOffset = -this._coolFlowOffset;
        ctx.beginPath();
        ctx.moveTo(126, 98);
        ctx.lineTo(175, 98);
        ctx.quadraticCurveTo(212, 98, 232, 118);
        ctx.lineTo(318, 118);
        ctx.stroke();

        ctx.lineDashOffset = this._coolFlowOffset;
        ctx.beginPath();
        ctx.moveTo(126, 252);
        ctx.lineTo(286, 252);
        ctx.quadraticCurveTo(304, 252, 318, 226);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = dark ? '#334155' : '#cbd5e1';
        ctx.beginPath();
        ctx.roundRect(50, 80, 78, 198, 6);
        ctx.fill();
        ctx.strokeStyle = dark ? '#64748b' : '#475569';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = dark ? '#0f172a' : '#334155';
        ctx.fillRect(58, 92, 62, 174);
        for (let fy = 98; fy < 264; fy += 8) {
            ctx.fillStyle = tempNorm > 0.72 ? 'rgba(248, 113, 113, 0.35)' : 'rgba(148, 163, 184, 0.32)';
            ctx.fillRect(60, fy, 58, 3);
        }

        const fcx = 89, fcy = 179, fr = 34;
        ctx.beginPath();
        ctx.arc(fcx, fcy, fr + 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(fcx, fcy);
        ctx.rotate(this._fanAngle);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            ctx.save();
            ctx.rotate(a);
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.moveTo(4, -3);
            ctx.quadraticCurveTo(fr * 0.55, -10, fr - 4, -2);
            ctx.quadraticCurveTo(fr * 0.65, 6, 4, 3);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = dark ? '#334155' : '#94a3b8';
        ctx.fillRect(72, 71, 30, 9);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(75, 67, 24, 5);

        ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.65)';
        ctx.beginPath();
        ctx.roundRect(145, 136, 36, 108, 6);
        ctx.fill();
        ctx.strokeStyle = dark ? '#64748b' : '#475569';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = coolColor;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.roundRect(148, 166, 30, 75, 4);
        ctx.fill();
        ctx.globalAlpha = 1;

        for (const b of this.coolantBubbles) {
            if (b.y > 168 && b.y < 238) {
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
                ctx.fill();
            }
        }

        if (e.exploded && e.explosionCause === 'overheat') {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(64, 120);
            ctx.lineTo(86, 152);
            ctx.lineTo(72, 185);
            ctx.lineTo(108, 224);
            ctx.stroke();
        }

        ctx.restore();
    }

    _drawIntakeAndThrottle(dark) {
        const ctx = this.ctx;
        const e = this.engine;
        const pal = ENGINE_SKINS[this.skin] || ENGINE_SKINS.aluminum;

        ctx.save();
        ctx.fillStyle = dark ? '#1e293b' : '#cbd5e1';
        ctx.strokeStyle = dark ? '#475569' : '#64748b';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(205, 58);
        ctx.lineTo(324, 58);
        ctx.lineTo(324, 82);
        ctx.lineTo(205, 82);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const afGrad = ctx.createLinearGradient(152, 48, 206, 92);
        afGrad.addColorStop(0, '#991b1b');
        afGrad.addColorStop(0.5, '#dc2626');
        afGrad.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = afGrad;
        ctx.beginPath();
        ctx.moveTo(156, 54);
        ctx.lineTo(206, 48);
        ctx.lineTo(206, 92);
        ctx.lineTo(156, 86);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.5;
        for (let px = 164; px <= 198; px += 8) {
            ctx.beginPath();
            ctx.moveTo(px, 51);
            ctx.lineTo(px, 89);
            ctx.stroke();
        }

        for (const p of this.intakeParticles) {
            const t = p.s / 175;
            const px = 165 + t * 160;
            const py = 70 + Math.sin(t * 14) * 3.5;
            ctx.beginPath();
            ctx.arc(px, py, p.r, 0, Math.PI * 2);
            const isRich = p.richness > 0.65;
            ctx.fillStyle = isRich ? 'rgba(251, 191, 36, 0.72)' : 'rgba(56, 189, 248, 0.78)';
            ctx.fill();
        }

        const tbx = 248, tby = 70;
        ctx.fillStyle = dark ? '#334155' : '#94a3b8';
        ctx.fillRect(tbx - 14, tby - 16, 28, 32);
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 2;
        ctx.strokeRect(tbx - 14, tby - 16, 28, 32);

        const plateAngle = (Math.PI * 0.5) * (1 - this._throttleAnim);
        ctx.save();
        ctx.translate(tbx, tby);
        ctx.rotate(plateAngle);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-11, 0);
        ctx.lineTo(11, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(322, 62, 298, 6);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1;
        ctx.strokeRect(322, 62, 298, 6);

        if (e.ignitionOn && e.fuelMix >= 8 && !e.exploded) {
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 14]);
            ctx.lineDashOffset = -this._fuelPulseOffset;
            ctx.beginPath();
            ctx.moveTo(324, 65);
            ctx.lineTo(618, 65);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        [362, 438, 514, 590].forEach((cx, i) => {
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(cx - 17, 68, 7, 14);
            if (e.cylStrokes[i] === 0 && e.isRunning) {
                ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
                ctx.beginPath();
                ctx.moveTo(cx - 13.5, 82);
                ctx.lineTo(cx - 19, 96);
                ctx.lineTo(cx - 8, 96);
                ctx.closePath();
                ctx.fill();
            }
        });

        ctx.restore();
    }

    _drawTimingDrive(dark) {
        const ctx = this.ctx;
        const e = this.engine;
        const pal = ENGINE_SKINS[this.skin] || ENGINE_SKINS.aluminum;
        const crankX = 300, crankY = 232, camX = 300, camY = 92;

        ctx.save();
        if (!(e.exploded && e.explosionCause === 'engine')) {
            ctx.strokeStyle = dark ? '#1c1917' : '#334155';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(camX - 18, camY);
            ctx.lineTo(crankX - 11, crankY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(camX + 18, camY);
            ctx.lineTo(crankX + 11, crankY);
            ctx.stroke();
        }

        const drawPulley = (px, py, r, angle, col) => {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle);
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fillStyle = dark ? '#1e293b' : '#cbd5e1';
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = col;
            ctx.stroke();
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2;
                ctx.strokeStyle = col;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(4 * Math.cos(a), 4 * Math.sin(a));
                ctx.lineTo((r - 3) * Math.cos(a), (r - 3) * Math.sin(a));
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#94a3b8';
            ctx.fill();
            ctx.restore();
        };

        drawPulley(camX, camY, 20, e.cycleAngle * 0.5, pal.camGear);
        drawPulley(crankX, crankY, 12, e.crankAngle, pal.trim);
        ctx.restore();
    }

    _drawEngineBlock(dark) {
        const ctx = this.ctx;
        const e = this.engine;
        const pal = ENGINE_SKINS[this.skin] || ENGINE_SKINS.aluminum;
        const cylCenters = [362, 438, 514, 590];
        const boreTop = 124, boreBot = 216, boreW = 54, crankY = 232;
        const R = 18, L = 56;
        const FOUR_PI = Math.PI * 4;
        const headLift = e.exploded && e.explosionCause === 'overheat' ? -5 : 0;

        ctx.fillStyle = dark ? 'rgba(0,0,0,0.48)' : 'rgba(15,23,42,0.16)';
        ctx.beginPath();
        ctx.roundRect(324, 122, 312, 134, 8);
        ctx.fill();

        const blkGrad = ctx.createLinearGradient(320, 120, 320, 254);
        blkGrad.addColorStop(0, pal.block[0]);
        blkGrad.addColorStop(0.35, pal.block[1]);
        blkGrad.addColorStop(0.75, pal.block[2]);
        blkGrad.addColorStop(1, pal.block[3]);
        ctx.fillStyle = blkGrad;
        ctx.beginPath();
        ctx.roundRect(320, 122, 312, 128, 6);
        ctx.fill();

        const sumpGrad = ctx.createLinearGradient(326, 246, 326, 282);
        sumpGrad.addColorStop(0, dark ? '#334155' : '#475569');
        sumpGrad.addColorStop(1, dark ? '#0f172a' : '#1e293b');
        ctx.fillStyle = sumpGrad;
        ctx.beginPath();
        ctx.roundRect(326, 244, 300, 38, [2, 2, 10, 10]);
        ctx.fill();

        ctx.fillStyle = 'rgba(217, 119, 6, 0.58)';
        ctx.beginPath();
        ctx.roundRect(332, 263, 288, 15, [0, 0, 8, 8]);
        ctx.fill();

        const tempNorm = Math.max(0, Math.min(1, (e.temperature - 20) / (e.maxTemp - 20)));
        const jacketColor = tempNorm > 0.78
            ? `rgba(239, 68, 68, ${0.28 + tempNorm * 0.25})`
            : `rgba(56, 189, 248, ${0.18 + tempNorm * 0.14})`;

        ctx.save();
        for (let i = 0; i < 4; i++) {
            const cx = cylCenters[i];
            ctx.fillStyle = jacketColor;
            ctx.fillRect(cx - boreW * 0.5 - 6, boreTop + 4, 5, boreBot - boreTop - 8);
            ctx.fillRect(cx + boreW * 0.5 + 1, boreTop + 4, 5, boreBot - boreTop - 8);

            ctx.fillStyle = dark ? '#0f141e' : '#1e293b';
            ctx.fillRect(cx - boreW * 0.5, boreTop, boreW, boreBot - boreTop);

            const crankOff = (i === 0 || i === 3) ? 0 : Math.PI;
            const th = e.crankAngle + crankOff;
            const pinX = cx + R * Math.sin(th);
            const pinY = crankY - R * Math.cos(th);
            const dx = pinX - cx;
            const dyRod = Math.sqrt(Math.max(0, L * L - dx * dx));
            const pistonPinY = pinY - dyRod;
            const crownY = pistonPinY - 14;

            const cTheta = (e.cycleAngle - e.FIRING_OFFSETS[i] + FOUR_PI * 2) % FOUR_PI;
            const stroke = Math.floor(cTheta / Math.PI);
            const comb = e.cylCombustion[i];
            const spark = e.cylSparks[i];
            const chamberH = Math.max(2, crownY - boreTop);

            if (!e.exploded) {
                if (stroke === 0) {
                    const g = ctx.createLinearGradient(cx, boreTop, cx, crownY);
                    g.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
                    g.addColorStop(1, 'rgba(14, 165, 233, 0.14)');
                    ctx.fillStyle = g;
                    ctx.fillRect(cx - boreW * 0.5, boreTop, boreW, chamberH);
                } else if (stroke === 1) {
                    const compT = (cTheta - Math.PI) / Math.PI;
                    const g = ctx.createLinearGradient(cx, boreTop, cx, crownY);
                    g.addColorStop(0, `rgba(125, 211, 252, ${0.22 + compT * 0.45})`);
                    g.addColorStop(1, `rgba(251, 191, 36, ${compT * 0.28})`);
                    ctx.fillStyle = g;
                    ctx.fillRect(cx - boreW * 0.5, boreTop, boreW, chamberH);
                } else if (stroke === 2 && comb > 0.04) {
                    const rg = ctx.createRadialGradient(cx, boreTop + 8, 2, cx, boreTop + chamberH * 0.55, Math.max(26, chamberH));
                    if (e.knockIntensity > 0.45 && Math.random() < 0.4) {
                        rg.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, comb)})`);
                        rg.addColorStop(0.5, `rgba(147, 197, 253, ${comb * 0.8})`);
                        rg.addColorStop(1, 'rgba(234, 88, 12, 0.2)');
                    } else {
                        rg.addColorStop(0, `rgba(255, 253, 210, ${Math.min(1, comb * 1.15)})`);
                        rg.addColorStop(0.45, `rgba(251, 146, 60, ${Math.min(0.92, comb)})`);
                        rg.addColorStop(1, `rgba(220, 38, 38, ${comb * 0.45})`);
                    }
                    ctx.fillStyle = rg;
                    ctx.fillRect(cx - boreW * 0.5, boreTop, boreW, chamberH);
                } else if (stroke === 3) {
                    const exhT = (cTheta - Math.PI * 3) / Math.PI;
                    ctx.fillStyle = `rgba(148, 163, 184, ${0.32 * (1 - exhT * 0.6)})`;
                    ctx.fillRect(cx - boreW * 0.5, boreTop, boreW, chamberH);
                }
            }

            if (e.cylDamage > 32 && i === 2 && !e.exploded) {
                const glowA = Math.min(0.65, (e.cylDamage - 32) / 68 * 0.65);
                ctx.fillStyle = `rgba(239, 68, 68, ${glowA})`;
                ctx.fillRect(cx - boreW * 0.5, boreTop, boreW, boreBot - boreTop);
            }

            const cylShattered = e.exploded && (e.explosionCause === 'cylinder' || e.explosionCause === 'knock') && i === 2;
            ctx.save();
            if (cylShattered) {
                ctx.strokeStyle = '#94a3b8';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(cx, crankY - 6);
                ctx.lineTo(cx + 22, 188);
                ctx.stroke();

                ctx.fillStyle = '#090b10';
                ctx.beginPath();
                ctx.moveTo(cx - 22, 152);
                ctx.lineTo(cx + 8, 164);
                ctx.lineTo(cx + 26, 154);
                ctx.lineTo(cx + 22, 206);
                ctx.lineTo(cx - 14, 212);
                ctx.lineTo(cx - 25, 180);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = '#ef4444';
                ctx.lineWidth = 2;
                ctx.stroke();
            } else {
                ctx.strokeStyle = dark ? '#94a3b8' : '#64748b';
                ctx.lineWidth = 6.5;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(cx, pistonPinY);
                ctx.lineTo(pinX, pinY);
                ctx.stroke();

                ctx.fillStyle = '#475569';
                ctx.beginPath();
                ctx.arc(cx, crankY, 13, th - 0.6, th + 0.6);
                ctx.lineTo(cx, crankY);
                ctx.closePath();
                ctx.fill();

                ctx.beginPath();
                ctx.arc(pinX, pinY, 5.5, 0, Math.PI * 2);
                ctx.fillStyle = '#fbbf24';
                ctx.fill();
                ctx.strokeStyle = '#78350f';
                ctx.lineWidth = 1.4;
                ctx.stroke();

                const pg = ctx.createLinearGradient(cx - 24, crownY, cx + 24, crownY);
                pg.addColorStop(0, '#64748b');
                pg.addColorStop(0.45, '#f8fafc');
                pg.addColorStop(1, '#475569');
                ctx.fillStyle = pg;
                ctx.fillRect(cx - 24, crownY, 48, 28);
                ctx.fillStyle = '#334155';
                ctx.fillRect(cx - 24, crownY + 4, 48, 2.5);
                ctx.fillRect(cx - 24, crownY + 9, 48, 2.5);
                ctx.beginPath();
                ctx.arc(cx, pistonPinY, 4, 0, Math.PI * 2);
                ctx.fillStyle = '#94a3b8';
                ctx.fill();
            }
            ctx.restore();
        }

        ctx.fillStyle = dark ? '#475569' : '#64748b';
        ctx.fillRect(320, 229, 312, 6);

        const headGrad = ctx.createLinearGradient(316, 74 + headLift, 316, 124 + headLift);
        headGrad.addColorStop(0, pal.head[0]);
        headGrad.addColorStop(0.5, pal.head[1]);
        headGrad.addColorStop(1, pal.head[3]);
        ctx.fillStyle = headGrad;
        ctx.beginPath();
        ctx.roundRect(316, 86 + headLift, 320, 38, 4);
        ctx.fill();

        const coverGrad = ctx.createLinearGradient(316, 68 + headLift, 316, 88 + headLift);
        coverGrad.addColorStop(0, pal.cover[1]);
        coverGrad.addColorStop(0.55, pal.cover[2]);
        coverGrad.addColorStop(1, pal.cover[3]);
        ctx.fillStyle = coverGrad;
        ctx.beginPath();
        ctx.roundRect(318, 68 + headLift, 316, 20, [7, 7, 2, 2]);
        ctx.fill();
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        for (let i = 0; i < 4; i++) {
            const cx = cylCenters[i];
            const cTheta = (e.cycleAngle - e.FIRING_OFFSETS[i] + FOUR_PI * 2) % FOUR_PI;
            const stroke = Math.floor(cTheta / Math.PI);
            const inLift = stroke === 0 ? Math.sin(cTheta) * 7 : 0;
            const exLift = stroke === 3 ? Math.sin(cTheta - Math.PI * 3) * 7 : 0;

            const drawValve = (vx, lift, isIntake) => {
                ctx.strokeStyle = isIntake ? '#38bdf8' : '#fb923c';
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(vx, 96 + headLift);
                ctx.lineTo(vx, boreTop + lift);
                ctx.stroke();

                ctx.fillStyle = isIntake ? '#bae6fd' : '#fed7aa';
                ctx.beginPath();
                ctx.moveTo(vx - 7.5, boreTop + lift);
                ctx.lineTo(vx + 7.5, boreTop + lift);
                ctx.lineTo(vx + 3, boreTop + lift - 2.5);
                ctx.lineTo(vx - 3, boreTop + lift - 2.5);
                ctx.closePath();
                ctx.fill();
            };

            drawValve(cx - 14, inLift, true);
            drawValve(cx + 14, exLift, false);

            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(cx - 2.5, 92 + headLift, 5, 22);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(cx - 4, 110 + headLift, 8, 5);
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(cx - 1.5, 115 + headLift, 3, 10);

            if (e.cylSparks[i] > 0.05 && !e.exploded) {
                const sa = e.cylSparks[i];
                const sg = ctx.createRadialGradient(cx, 127, 1, cx, 127, 14);
                sg.addColorStop(0, `rgba(255, 255, 255, ${sa})`);
                sg.addColorStop(0.5, `rgba(56, 189, 248, ${sa * 0.85})`);
                sg.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.fillStyle = sg;
                ctx.beginPath();
                ctx.arc(cx, 127, 14, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.fillStyle = dark ? '#e2e8f0' : '#0f172a';
            ctx.font = 'bold 9px Orbitron, "Exo 2", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(String(i + 1), cx, 81 + headLift);
        }

        if (e.exploded && e.explosionCause === 'overheat') {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(320, 122);
            ctx.lineTo(632, 122);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    }

    _drawExhaustHeaderAndPipe(dark) {
        const ctx = this.ctx;
        const e = this.engine;
        const egtNorm = Math.max(0, Math.min(1, (e.egtTemp - 250) / 600));
        const glowCol = egtNorm > 0.35
            ? `rgba(249, 115, 22, ${egtNorm * 0.75})`
            : null;

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = dark ? '#57534e' : '#64748b';
        ctx.lineWidth = 10;

        ctx.beginPath();
        ctx.moveTo(616, 112);
        ctx.quadraticCurveTo(665, 112, 690, 138);
        ctx.lineTo(690, 6);
        ctx.stroke();

        if (glowCol && !e.exploded) {
            ctx.strokeStyle = glowCol;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(616, 112);
            ctx.quadraticCurveTo(665, 112, 690, 138);
            ctx.lineTo(690, 75);
            ctx.stroke();
        }

        ctx.fillStyle = dark ? '#334155' : '#475569';
        ctx.fillRect(679, 4, 22, 8);
        ctx.restore();
    }

    _drawTurbocharger(dark) {
        const ctx = this.ctx;
        const e = this.engine;
        const tx = 674, ty = 176;
        const hot = Math.min(1, Math.max(0, (e.egtTemp - 300) / 550));

        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(tx - 6, ty - 14);
        ctx.quadraticCurveTo(tx - 30, ty - 50, 622, 74);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(tx, ty, 22, 0, Math.PI * 2);
        const tg = ctx.createRadialGradient(tx - 4, ty - 4, 3, tx, ty, 22);
        tg.addColorStop(0, '#94a3b8');
        tg.addColorStop(1, hot > 0.35 ? `rgb(${Math.round(120 + hot * 135)}, 68, 45)` : '#334155');
        ctx.fillStyle = tg;
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(this._turboAngle);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(13 * Math.cos(a), 13 * Math.sin(a));
            ctx.stroke();
        }
        ctx.restore();

        ctx.beginPath();
        ctx.arc(tx, ty, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.restore();
    }

    _drawDynoAndFlywheel(dark) {
        const ctx = this.ctx;
        const e = this.engine;
        const pal = ENGINE_SKINS[this.skin] || ENGINE_SKINS.aluminum;
        const FWX = 745, FWY = 232, OR = 56;
        const DYNO_X = 875, DYNO_Y = 232;
        const θ = e.crankAngle;
        const shattered = e.exploded && e.explosionCause === 'engine';

        ctx.save();
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(632, FWY - 7, FWX - 632, 14);
        ctx.fillRect(FWX, FWY - 6, DYNO_X - FWX, 12);

        const loadBow = Math.min(8, (e.engineLoad / 100) * 2.2);
        ctx.strokeStyle = dark ? '#0f172a' : '#1e293b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(FWX, FWY - 36);
        ctx.quadraticCurveTo((FWX + DYNO_X) * 0.5, FWY - 36 - loadBow, DYNO_X, DYNO_Y - 36);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(FWX, FWY + 36);
        ctx.quadraticCurveTo((FWX + DYNO_X) * 0.5, FWY + 36 + loadBow * 0.6, DYNO_X, DYNO_Y + 36);
        ctx.stroke();

        ctx.save();
        ctx.shadowColor = dark ? 'rgba(0,0,0,0.65)' : 'rgba(15,23,42,0.26)';
        ctx.shadowBlur = 14;
        if (shattered) {
            ctx.lineWidth = 14;
            ctx.strokeStyle = pal.fwRim;
            ctx.beginPath();
            ctx.arc(FWX, FWY, OR, 0.3, 2.0);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(FWX, FWY, OR, 2.8, 5.2);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(FWX, FWY, OR, 0, Math.PI * 2);
            ctx.lineWidth = 14;
            ctx.strokeStyle = pal.fwRim;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(FWX, FWY, OR - 2, 0, Math.PI * 2);
            ctx.lineWidth = 3;
            ctx.strokeStyle = pal.fwRimEdge;
            ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.translate(FWX, FWY);
        ctx.rotate(θ);
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const broken = shattered && (i === 1 || i === 4);
            ctx.strokeStyle = pal.fwSpoke;
            ctx.lineWidth = 7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(10 * Math.cos(a), 10 * Math.sin(a));
            ctx.lineTo((broken ? 26 : OR - 10) * Math.cos(a), (broken ? 26 : OR - 10) * Math.sin(a));
            ctx.stroke();
        }
        if (e.omega > 120 && !e.exploded) {
            const alpha = Math.min(0.45, (e.omega - 120) / 520);
            for (let i = 0; i < 4; i++) {
                const a = (i / 4) * Math.PI * 2;
                ctx.beginPath();
                ctx.arc(0, 0, OR - 16, a, a + 0.55);
                ctx.strokeStyle = `rgba(148, 163, 184, ${alpha})`;
                ctx.lineWidth = 6;
                ctx.stroke();
            }
        }
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fillStyle = dark ? '#94a3b8' : '#cbd5e1';
        ctx.fill();
        ctx.restore();

        const heavyHeat = e.isRunning && e.engineLoad > 95 ? Math.min(1, (e.engineLoad - 95) / 155) * Math.min(1, e.rpm / 2500) : 0;
        const dynoGrad = ctx.createRadialGradient(DYNO_X - 10, DYNO_Y - 12, 4, DYNO_X, DYNO_Y, 48);
        dynoGrad.addColorStop(0, '#64748b');
        dynoGrad.addColorStop(0.7, '#334155');
        dynoGrad.addColorStop(1, '#1e293b');
        ctx.fillStyle = dynoGrad;
        ctx.beginPath();
        ctx.arc(DYNO_X, DYNO_Y, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = heavyHeat > 0.1 ? `rgba(249, 115, 22, ${0.4 + heavyHeat * 0.6})` : '#475569';
        ctx.lineWidth = 4;
        ctx.stroke();

        for (let i = 0; i < 8; i++) {
            const ca = (i / 8) * Math.PI * 2;
            const coilX = DYNO_X + 28 * Math.cos(ca);
            const coilY = DYNO_Y + 28 * Math.sin(ca);
            ctx.beginPath();
            ctx.arc(coilX, coilY, 6, 0, Math.PI * 2);
            ctx.fillStyle = heavyHeat > 0.2 ? `rgb(${Math.round(180 + heavyHeat * 75)}, ${Math.round(100 - heavyHeat * 30)}, 20)` : '#b45309';
            ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(DYNO_X, DYNO_Y, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.restore();
    }

    _drawOilDrops() {
        if (!this.oilDrops.length) return;
        const ctx = this.ctx;
        ctx.save();
        for (const d of this.oilDrops) {
            ctx.beginPath();
            ctx.arc(d.x, d.y, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(245, 158, 11, ${d.life * 0.72})`;
            ctx.fill();
        }
        ctx.restore();
    }

    _drawSparks() {
        if (!this.sparks.length) return;
        const ctx = this.ctx;
        ctx.save();
        for (const s of this.sparks) {
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * 0.03, s.y - s.vy * 0.03);
            ctx.strokeStyle = `rgba(253, 224, 71, ${s.life})`;
            ctx.lineWidth = 2.2;
            ctx.stroke();
        }
        ctx.restore();
    }

    _drawExhaustParticles() {
        const ctx = this.ctx;
        for (const p of this.exhaustParticles) {
            const a = Math.max(0, p.life);
            if (p.flame) {
                const fg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r * 1.1);
                fg.addColorStop(0, `rgba(255, 250, 200, ${a})`);
                fg.addColorStop(0.5, `rgba(249, 115, 22, ${a * 0.85})`);
                fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
                ctx.fillStyle = fg;
            } else {
                const shade = Math.round(215 - p.soot * 135);
                const rg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
                rg.addColorStop(0, `rgba(${shade}, ${shade}, ${shade + 8}, ${a * 0.45})`);
                rg.addColorStop(1, `rgba(${shade}, ${shade}, ${shade}, 0)`);
                ctx.fillStyle = rg;
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    _drawCoolantSteam() {
        const ctx = this.ctx;
        for (const p of this.coolantSteam) {
            const a = Math.max(0, p.life) * 0.6;
            const rg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
            rg.addColorStop(0, `rgba(255, 255, 255, ${a})`);
            rg.addColorStop(1, 'rgba(224, 242, 254, 0)');
            ctx.fillStyle = rg;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    _drawHoverHighlight() {
        if (!this.hoveredId || this.engine.exploded) return;
        const ctx = this.ctx;
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = 'rgba(56, 189, 248, 0.6)';
        ctx.shadowBlur = 10;

        if (this.hoveredId === 'radiator') {
            ctx.beginPath();
            ctx.roundRect(48, 74, 136, 208, 8);
            ctx.stroke();
        } else if (this.hoveredId === 'throttle') {
            ctx.beginPath();
            ctx.arc(248, 70, 20, 0, Math.PI * 2);
            ctx.stroke();
        } else if (this.hoveredId === 'ignition') {
            ctx.beginPath();
            ctx.roundRect(316, 66, 320, 26, 6);
            ctx.stroke();
        } else if (this.hoveredId === 'fuelRail') {
            ctx.beginPath();
            ctx.roundRect(320, 56, 304, 16, 4);
            ctx.stroke();
        } else if (this.hoveredId === 'engineBlock') {
            ctx.beginPath();
            ctx.roundRect(318, 92, 316, 190, 8);
            ctx.stroke();
        } else if (this.hoveredId === 'turbo') {
            ctx.beginPath();
            ctx.arc(674, 176, 26, 0, Math.PI * 2);
            ctx.stroke();
        } else if (this.hoveredId === 'exhaust') {
            ctx.beginPath();
            ctx.roundRect(620, 12, 84, 132, 6);
            ctx.stroke();
        } else if (this.hoveredId === 'dyno') {
            ctx.beginPath();
            ctx.roundRect(688, 174, 240, 118, 12);
            ctx.stroke();
        }
        ctx.restore();
    }

    hitTest(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        const sx = (clientX - rect.left) * (this.canvas.width / rect.width);
        const sy = (clientY - rect.top) * (this.canvas.height / rect.height);
        const { scale, ox, oy } = this._proj;
        const x = (sx - ox) / scale;
        const y = (sy - oy) / scale;

        if (Math.hypot(x - 248, y - 70) <= 22) return 'throttle';
        if (this.engine.turboLevel > 0 && Math.hypot(x - 674, y - 176) <= 26) return 'turbo';
        if (x >= 320 && x <= 624 && y >= 52 && y <= 67) return 'fuelRail';
        if (x >= 316 && x <= 636 && y >= 68 && y <= 94) return 'ignition';
        if (x >= 46 && x <= 186 && y >= 72 && y <= 284) return 'radiator';
        if (x >= 624 && x <= 708 && y >= 8 && y <= 144) return 'exhaust';
        if (x >= 316 && x <= 636 && y >= 95 && y <= 284) return 'engineBlock';
        if (x >= 686 && x <= 930 && y >= 170 && y <= 294) return 'dyno';
        return null;
    }

    _drawLabels(dark) {
        const ctx = this.ctx;
        const lbl = dark ? '#cbd5e1' : '#334155';

        ctx.font = 'bold 9.5px Orbitron, "Exo 2", "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = lbl;

        ctx.textAlign = 'center';
        ctx.fillText(this._tr('lblRadiator'), 112, 316);
        ctx.fillText(this._tr('lblThrottleCanvas'), 248, 40);
        ctx.fillText(this._tr('lblHead'), 476, 52);
        ctx.fillText(this._tr('lblFlywheel'), 810, 316);

        ctx.textAlign = 'left';
        ctx.fillText(this._tr('lblExhaustCanvas'), 710, 32);

        const e = this.engine;
        ctx.font = 'bold 10.5px Orbitron, "Exo 2", "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = dark ? '#38bdf8' : '#0284c7';
        ctx.textAlign = 'center';
        ctx.fillText(`${e.tempDisplay}°C`, 163, 128);
    }

    _drawVibrationOverlay(W, H, dark) {
        const e = this.engine;
        if (e.vibration < 20 || e.exploded) return;
        const t = Date.now() / 45;
        const a = (e.vibration / 100) * (dark ? 0.14 : 0.12) * (0.4 + 0.6 * Math.abs(Math.sin(t)));
        const g = this.ctx.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.65);
        g.addColorStop(0, 'rgba(220, 38, 38, 0)');
        g.addColorStop(1, `rgba(220, 38, 38, ${a})`);
        this.ctx.fillStyle = g;
        this.ctx.fillRect(0, 0, W, H);
    }

    _drawExplosion(dark) {
        const ctx = this.ctx;
        const t = this._explosionTime;
        const cause = this.engine.explosionCause;
        const isOverheat = cause === 'overheat';
        const isCyl = cause === 'cylinder' || cause === 'knock';
        const fbx = isOverheat ? 180 : (cause === 'engine' ? 745 : 514);
        const fby = isOverheat ? 135 : (cause === 'engine' ? 232 : 175);

        if (t < 1.8) {
            const shockR = 30 + t * 235;
            const shockAlpha = Math.max(0, 1 - t / 1.8);
            ctx.beginPath();
            ctx.arc(fbx, fby, shockR, 0, Math.PI * 2);
            ctx.strokeStyle = isOverheat ? `rgba(224, 242, 254, ${shockAlpha * 0.65})` : `rgba(251, 191, 36, ${shockAlpha * 0.72})`;
            ctx.lineWidth = 6 * shockAlpha;
            ctx.stroke();
        }

        const r = ctx.createRadialGradient(fbx, fby, 0, fbx, fby, 230 + Math.sin(t * 7) * 16);
        if (isOverheat) {
            r.addColorStop(0, 'rgba(224, 242, 254, 0.88)');
            r.addColorStop(0.4, 'rgba(186, 230, 253, 0.45)');
            r.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
            r.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
            r.addColorStop(0.3, 'rgba(249, 115, 22, 0.62)');
            r.addColorStop(0.7, 'rgba(220, 38, 38, 0.25)');
            r.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = r;
        ctx.fillRect(0, 0, 1000, 360);

        for (const d of this.explosionDebris) {
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.rotate(d.rot);
            if (d.kind === 'spark') {
                ctx.fillStyle = `rgba(253, 224, 71, ${d.life})`;
                ctx.fillRect(-d.size / 2, -d.size / 4, d.size, d.size * 0.5);
            } else if (d.kind === 'metal') {
                ctx.fillStyle = `rgba(148, 163, 184, ${d.life})`;
                ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size);
            } else if (d.kind === 'oil') {
                ctx.fillStyle = `rgba(217, 119, 6, ${d.life * 0.8})`;
                ctx.beginPath();
                ctx.arc(0, 0, d.size * 0.5, 0, Math.PI * 2);
                ctx.fill();
            } else if (d.kind === 'steam') {
                const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, d.size);
                sg.addColorStop(0, `rgba(224, 242, 254, ${d.life * 0.7})`);
                sg.addColorStop(1, 'rgba(224, 242, 254, 0)');
                ctx.fillStyle = sg;
                ctx.beginPath();
                ctx.arc(0, 0, d.size, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = `rgba(71, 85, 105, ${d.life})`;
                ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size);
            }
            ctx.restore();
        }

        ctx.fillStyle = dark ? 'rgba(15, 5, 2, 0.80)' : 'rgba(255, 255, 255, 0.92)';
        ctx.beginPath();
        ctx.roundRect(195, 120, 610, 100, 12);
        ctx.fill();
        ctx.strokeStyle = isOverheat ? '#38bdf8' : '#dc2626';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = isOverheat ? '#0284c7' : '#dc2626';
        ctx.font = 'bold 21px Orbitron, "Exo 2", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        const titleKey = cause === 'overheat'
            ? 'stateExplodedOverheat'
            : (cause === 'cylinder'
                ? 'stateExplodedCylinder'
                : (cause === 'knock' ? 'stateExplodedKnock' : 'stateExplodedEngine'));
        const descKey = cause === 'overheat'
            ? 'bannerOverheatDesc'
            : (cause === 'cylinder'
                ? 'bannerCylinderDesc'
                : (cause === 'knock' ? 'bannerKnockDesc' : 'bannerEngineDesc'));

        ctx.fillText(this._tr(titleKey), 500, 162);

        ctx.font = 'bold 12px "Plus Jakarta Sans", "Exo 2", sans-serif';
        ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
        ctx.fillText(this._tr(descKey), 500, 196);
    }

    drawSparkline(canvas, history, dark) {
        if (!canvas || history.length < 2) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;
        ctx.clearRect(0, 0, W, H);

        let maxP = 40;
        for (const v of history) {
            if (v > maxP) maxP = v;
        }
        maxP = Math.ceil(maxP / 20) * 20;

        ctx.beginPath();
        let lastX = W, lastY = H - 3;
        for (let i = 0; i < history.length; i++) {
            const px = (i / (history.length - 1)) * W;
            const py = H - 3 - (history[i] / maxP) * (H - 7);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
            lastX = px;
            lastY = py;
        }
        ctx.strokeStyle = dark ? '#38bdf8' : '#0284c7';
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, dark ? 'rgba(56, 189, 248, 0.32)' : 'rgba(2, 132, 199, 0.25)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(lastX, lastY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = dark ? '#fde047' : '#d97706';
        ctx.fill();
    }

    drawGauge(canvas, value, maxVal, label, unit, dangerStart, arcColor) {
        const ctx = canvas.getContext('2d');
        const dark = this._isDark();
        const W = canvas.width;
        const H = canvas.height;
        const cx = W / 2;
        const cy = H / 2 + 10;
        const r = Math.min(W, H) / 2 - 14;

        const cacheKey = canvas.id || label;
        let st = this._gaugeSmooth[cacheKey];
        if (!st) {
            st = { val: value, vel: 0 };
            this._gaugeSmooth[cacheKey] = st;
        }
        const diff = value - st.val;
        st.vel = st.vel * 0.72 + diff * 0.16;
        st.val += st.vel;
        const jitter = this.engine.vibration > 22 && !this.engine.exploded
            ? (Math.random() - 0.5) * (this.engine.vibration / 100) * maxVal * 0.015
            : 0;
        const smoothVal = st.val + jitter;

        ctx.clearRect(0, 0, W, H);

        const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
        if (dark) {
            bezelGrad.addColorStop(0, 'rgba(148, 163, 184, 0.45)');
            bezelGrad.addColorStop(0.5, 'rgba(51, 65, 85, 0.7)');
            bezelGrad.addColorStop(1, 'rgba(15, 23, 42, 0.9)');
        } else {
            bezelGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
            bezelGrad.addColorStop(0.5, 'rgba(203, 213, 225, 0.85)');
            bezelGrad.addColorStop(1, 'rgba(148, 163, 184, 0.9)');
        }
        ctx.beginPath();
        ctx.arc(cx, cy, r + 5, 0, Math.PI * 2);
        ctx.fillStyle = bezelGrad;
        ctx.fill();

        const fg = ctx.createRadialGradient(cx - 8, cy - 10, 2, cx, cy, r);
        if (dark) {
            fg.addColorStop(0, 'rgba(38, 44, 62, 0.96)');
            fg.addColorStop(1, 'rgba(15, 20, 32, 0.98)');
        } else {
            fg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
            fg.addColorStop(0.8, 'rgba(241, 245, 249, 0.96)');
            fg.addColorStop(1, 'rgba(226, 232, 240, 0.96)');
        }
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = fg;
        ctx.fill();

        const startA = Math.PI * 0.75;
        const endA = Math.PI * 2.25;
        const totalA = endA - startA;

        if (dangerStart !== null && dangerStart !== undefined && dangerStart < maxVal) {
            const dA = startA + (dangerStart / maxVal) * totalA;
            ctx.beginPath();
            ctx.arc(cx, cy, r - 6, dA, endA);
            ctx.strokeStyle = dark ? 'rgba(255, 68, 68, 0.35)' : 'rgba(220, 38, 38, 0.28)';
            ctx.lineWidth = 10;
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(cx, cy, r - 6, startA, endA);
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(15, 23, 42, 0.1)';
        ctx.lineWidth = 4;
        ctx.stroke();

        const clampedV = Math.max(0, Math.min(smoothVal, maxVal));
        const valA = startA + (clampedV / maxVal) * totalA;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 6, startA, valA);
        ctx.strokeStyle = arcColor;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.stroke();

        for (let i = 0; i <= 10; i++) {
            const a = startA + (i / 10) * totalA;
            const big = i % 2 === 0;
            const i1 = r - (big ? 15 : 10);
            const i2 = r - 3;
            ctx.beginPath();
            ctx.moveTo(cx + i1 * Math.cos(a), cy + i1 * Math.sin(a));
            ctx.lineTo(cx + i2 * Math.cos(a), cy + i2 * Math.sin(a));
            ctx.strokeStyle = dark ? (big ? '#9c8b78' : '#5e5042') : (big ? '#475569' : '#94a3b8');
            ctx.lineWidth = big ? 2 : 1;
            ctx.stroke();
        }

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(valA);
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(r - 17, 0);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#d97706';
        ctx.fill();
        ctx.restore();

        const inDanger = dangerStart !== null && dangerStart !== undefined && value >= dangerStart;
        if (inDanger) {
            const ledBlink = Math.sin(Date.now() / 120) > 0;
            ctx.beginPath();
            ctx.arc(cx, cy + r - 11, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = ledBlink ? '#ef4444' : '#7f1d1d';
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(cx, cy, r - 3, Math.PI * 1.15, Math.PI * 1.8);
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const dispVal = value < 10 ? value.toFixed(1) : Math.round(value);
        ctx.fillStyle = dark ? '#ffffff' : '#0f172a';
        ctx.font = `bold ${Math.round(r * 0.28)}px Orbitron, "Exo 2", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(dispVal, cx, cy + 7);

        ctx.fillStyle = dark ? '#a8a29e' : '#64748b';
        ctx.font = `bold ${Math.round(r * 0.16)}px "Share Tech Mono", "Exo 2", sans-serif`;
        ctx.fillText(unit, cx, cy + r * 0.36);

        ctx.fillStyle = dark ? '#e2e8f0' : '#475569';
        ctx.font = `bold ${Math.round(r * 0.125)}px Orbitron, "Exo 2", "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(label, cx, cy - r - 8);
    }
}
