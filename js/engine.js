class GasolineI4Engine {
    constructor() {
        this.MAX_TEMP = 126;
        this.SAFE_TEMP = 90;
        this.DANGER_RPM = 6500;
        this.MAX_RPM = 7600;
        this.FIRING_OFFSETS = [0, 3 * Math.PI, Math.PI, 2 * Math.PI];

        this.reset();
    }

    reset() {
        this.temperature = 20;
        this.manifoldPressure = 1.0;
        this.oilPressure = 0;
        this.egtTemp = 20;
        this.afr = 14.7;
        this.rpm = 0;
        this.omega = 0;
        this.torqueDrive = 0;
        this.torqueLoad = 0;
        this.angularMomentum = 0;
        this.power = 0;
        this.vibration = 0;
        this.mechDamage = 0;
        this.cylDamage = 0;
        this.knockDamage = 0;
        this.knockIntensity = 0;

        this.fuelMix = 50;
        this.coolingFan = 40;
        this.throttle = 0;
        this.engineLoad = 50;
        this.ignitionOn = false;
        this.autoCooling = false;
        this.starterTimer = 0;

        this.crankAngle = 0;
        this.cycleAngle = 0;

        this.airFlowRate = 0;
        this.fuelFlowRate = 0;
        this.coolingHeatKw = 0;
        this.turboSpool = 0;
        this.turboRpm = 0;
        this.cylPressures = [1.0, 1.0, 1.0, 1.0];
        this.cylCombustion = [0, 0, 0, 0];
        this.cylSparks = [0, 0, 0, 0];
        this.cylStrokes = [0, 0, 0, 0];
        this.lastFiringCyl = 1;

        this.isRunning = false;
        this.isCranking = false;
        this.isStalled = false;
        this.exploded = false;
        this.explosionCause = null;

        this.stateKey = 'stateOff';
        this.stateDescKey = 'stateOffInitDesc';
        this._warningSpecs = [];

        this.intakeBonus = 1.0;
        this.turboLevel = 0;
        this.injectorBonus = 0;
        this.coolingBonus = 1.0;
        this.maxTemp = this.MAX_TEMP;
        this.dangerRpm = this.DANGER_RPM;
        this.maxRpm = this.MAX_RPM;
        this.cylWearMult = 1.0;
        this.vibMult = 1.0;
        this.spoolBonus = 1.0;
        this.vvtTorqueBonus = 1.0;
        this.exhaustBonus = 1.0;
        this.frictionMult = 1.0;
        this.powerBonus = 1.0;

        this.totalTime = 0;
    }

    _tr(key, vars) {
        return typeof I18N !== 'undefined' ? I18N.t(key, vars) : key;
    }

    get state() { return this._tr(this.stateKey); }
    get stateDesc() { return this._tr(this.stateDescKey); }
    get warnings() { return this._warningSpecs.map(w => this._tr(w.key, w.vars)); }

    startCrank() {
        if (this.exploded) return;
        this.ignitionOn = true;
        this.isStalled = false;
        this.starterTimer = 1.65;
    }

    toggleIgnition() {
        if (this.exploded) return;
        if (this.ignitionOn && (this.isRunning || this.isCranking)) {
            this.ignitionOn = false;
            this.starterTimer = 0;
        } else {
            this.startCrank();
        }
    }

    _triggerExplosion(cause, titleKey, descKey) {
        this.exploded = true;
        this.explosionCause = cause;
        this.ignitionOn = false;
        this.starterTimer = 0;
        this.isCranking = false;
        this.isRunning = false;
        this.isStalled = false;
        this.rpm = 0;
        this.omega = 0;
        this.angularMomentum = 0;
        this.power = 0;
        this.torqueDrive = 0;
        this.manifoldPressure = 1.0;
        this.turboSpool = 0;
        this.cylCombustion = [0, 0, 0, 0];
        this.cylSparks = [0, 0, 0, 0];
        this.stateKey = titleKey;
        this.stateDescKey = descKey;
    }

    _computeAfr(mix) {
        if (mix <= 0) return 99;
        return Math.max(9.8, Math.min(19.5, 18.2 - (mix / 100) * 7.4));
    }

    update(dt) {
        if (this.exploded) return;
        this.totalTime += dt;

        if (this.starterTimer > 0) {
            this.starterTimer = Math.max(0, this.starterTimer - dt);
        }
        this.isCranking = this.ignitionOn && this.starterTimer > 0 && this.rpm < 550;

        const throttleNorm = Math.max(0, Math.min(1, this.throttle / 100));
        const mixNorm = Math.max(0, Math.min(1, this.fuelMix / 100));
        this.afr = this._computeAfr(this.fuelMix);

        const omegaNorm = Math.min(1.2, this.rpm / Math.max(1, this.dangerRpm));
        const pumpDrive = (this.rpm / 1200) + throttleNorm * 0.4;
        const targetBoost = this.turboLevel > 0 && this.ignitionOn && this.rpm > 1400 && throttleNorm > 0.15
            ? 1.0 + Math.min(this.turboLevel * 0.45, Math.pow(Math.max(0, (this.rpm - 1400) / 4200), 1.35) * throttleNorm * this.turboLevel * 0.48)
            : 1.0;
        const vacuumMap = 0.28 + 0.72 * Math.pow(throttleNorm, 0.72);
        const targetMap = this.rpm < 30 && !this.isCranking ? 1.0 : (throttleNorm < 0.7 ? vacuumMap : Math.max(vacuumMap, targetBoost));
        const mapRate = targetMap > this.manifoldPressure ? 3.8 * this.spoolBonus : 7.5;
        this.manifoldPressure += (targetMap - this.manifoldPressure) * Math.min(1, dt * mapRate);

        this.turboSpool = this.turboLevel > 0 ? Math.max(0, Math.min(1, (this.manifoldPressure - 1.0) / (this.turboLevel * 0.45 + 0.01))) : 0;
        this.turboRpm = this.turboLevel > 0 ? Math.round(18000 + this.turboSpool * 145000) : 0;

        const effectiveAirAngle = throttleNorm <= 0 ? 0.015 : 0.015 + 0.985 * Math.pow(throttleNorm, 1.45);
        const vePeak = 1.0 - Math.pow((this.rpm - 4600) / 5200, 2) * 0.36;
        const volEff = Math.max(0.55, Math.min(1.08, vePeak * this.intakeBonus * this.vvtTorqueBonus));
        this.airFlowRate = (this.rpm / 60) * 1.0 * effectiveAirAngle * (this.manifoldPressure / 1.0) * volEff * 1.15;

        let mixPowerFactor = 0;
        let leanHeatFactor = 1.0;
        let leanKnockRisk = 0;
        if (this.fuelMix >= 8) {
            if (this.afr <= 14.7) {
                const richOffset = (14.7 - this.afr) / 4.5;
                mixPowerFactor = this.afr >= 12.2 ? 1.0 + Math.sin(Math.min(1, (14.7 - this.afr) / 2.2) * Math.PI * 0.5) * 0.09 : Math.max(0.74, 1.08 - (12.2 - this.afr) * 0.14);
                leanHeatFactor = 1.0 - Math.min(0.18, richOffset * 0.16);
            } else {
                const leanOffset = (this.afr - 14.7) / 4.8;
                mixPowerFactor = Math.max(0.45, 1.0 - leanOffset * 0.55);
                leanHeatFactor = 1.0 + leanOffset * 0.62;
                leanKnockRisk = Math.max(0, (this.afr - 15.6) / 3.2);
            }
        }
        mixPowerFactor *= (1 + this.injectorBonus * 0.05);

        const canCombust = this.ignitionOn && this.fuelMix >= 8 && (this.rpm > 180 || this.isCranking);
        this.fuelFlowRate = canCombust ? this.airFlowRate / Math.max(9.5, this.afr) : 0;

        const coldFrictionPenalty = this.temperature < 65 ? 1.0 + (65 - this.temperature) / 140 : 1.0;
        const boostBonus = this.manifoldPressure > 1.0 ? 1.0 + (this.manifoldPressure - 1.0) * 0.88 : 1.0;
        const basePeakTorque = 216 * this.intakeBonus * this.vvtTorqueBonus * this.exhaustBonus * boostBonus;
        const coldIdleBoost = this.temperature < 65 ? ((65 - this.temperature) / 45) * 10 : 0;
        const idleAssist = throttleNorm > 0.03 && this.rpm < 1150 ? Math.min(1, throttleNorm / 0.12) * Math.max(0, 1 - this.rpm / 1150) * (36 + coldIdleBoost) : 0;
        const crankPulseRipple = this.rpm < 400 ? (0.78 + 0.34 * Math.abs(Math.sin(this.crankAngle * 2))) : (0.94 + 0.08 * Math.abs(Math.sin(this.crankAngle * 2)));

        if (canCombust && this.rpm >= 180) {
            const airTorqueShare = effectiveAirAngle;
            this.torqueDrive = ((basePeakTorque * airTorqueShare * volEff * mixPowerFactor) * crankPulseRipple + idleAssist) / Math.max(1, coldFrictionPenalty * 0.14 + 0.86);
        } else {
            this.torqueDrive = 0;
        }

        const starterTorque = this.isCranking ? Math.max(0, 82 * (1 - this.rpm / 480)) : 0;
        const loadFactor = Math.max(0.1, this.engineLoad / 100);
        const effLoad = loadFactor <= 1 ? loadFactor : 1 + Math.pow(loadFactor - 1, 1.25) * 1.65;
        const dynoEngage = this.isCranking ? 0.14 : 1.0;
        const w = this.omega;
        this.torqueLoad = (effLoad * (14 + 0.055 * w + 0.00028 * w * w) + Math.max(0, effLoad - 1) * 32) * dynoEngage;
        const torqueFriction = (10.5 + 0.022 * w + 0.000025 * w * w) * this.frictionMult * coldFrictionPenalty;
        const inertiaEff = 0.24;

        const driveTotal = this.torqueDrive + starterTorque;
        if (this.rpm < 2 && driveTotal <= this.torqueLoad + torqueFriction + 2) {
            this.omega = 0;
            this.rpm = 0;
            this.power = 0;
            this.angularMomentum = 0;
            this.isStalled = this.ignitionOn && !this.isCranking && this.fuelMix >= 8 && throttleNorm > 0.1;
        } else {
            this.isStalled = false;
            const netTorque = driveTotal - this.torqueLoad - torqueFriction;
            const alpha = (netTorque * this.spoolBonus) / inertiaEff;
            const revLimitOmega = (this.maxRpm * 1.12 * Math.PI) / 30;
            this.omega = Math.max(0, Math.min(revLimitOmega, this.omega + alpha * dt));
            this.rpm = (this.omega * 30) / Math.PI;
            this.angularMomentum = inertiaEff * this.omega;
            this.power = canCombust || this.rpm > 120
                ? Math.max(0, (this.torqueLoad * this.omega * this.powerBonus * this.exhaustBonus) / 1000)
                : 0;
        }

        this.isRunning = this.rpm > 350 && canCombust;
        this.oilPressure = this.rpm > 50
            ? Math.min(6.8, (0.9 + (this.rpm / 6000) * 5.2) * (this.temperature > 110 ? 0.72 : 1.0))
            : 0;

        const firingLoad = canCombust ? (0.14 + throttleNorm * 0.86) * (0.25 + 0.75 * (this.rpm / 3800)) * boostBonus : 0;
        const qEngineKw = firingLoad * 112 * leanHeatFactor + (this.rpm > 300 ? (this.rpm / 6500) * 18 : 0);
        const radFlow = 0.04 + (this.coolingFan / 100) * 0.96;
        const coolantPumpFlow = 0.25 + 0.75 * Math.min(1.4, this.rpm / 2800 + (this.coolingFan / 100) * 0.35);
        const dTAmb = Math.max(0, this.temperature - 20);
        const thermostatOpen = this.temperature < 72 ? 0.12 : Math.min(1.2, 0.35 + (this.temperature - 72) / 28);
        this.coolingHeatKw = dTAmb * (0.14 + radFlow * coolantPumpFlow * thermostatOpen * 1.32) * this.coolingBonus;
        const blockCap = 32;
        const dTemp = (qEngineKw - this.coolingHeatKw) / blockCap;
        this.temperature = Math.max(20, Math.min(this.maxTemp + 22, this.temperature + dTemp * dt));

        const targetEgt = this.isRunning
            ? 240 + (throttleNorm * 430 + (this.rpm / 7500) * 260) * leanHeatFactor / Math.sqrt(this.exhaustBonus)
            : 20 + Math.max(0, this.temperature - 20) * 0.5;
        this.egtTemp += (targetEgt - this.egtTemp) * Math.min(1, dt * 1.6);

        if (this.temperature > this.maxTemp + 10) {
            this._triggerExplosion('overheat', 'stateExplodedOverheat', 'stateExplodedOverheatDesc');
            return;
        }

        const knockStress = this.isRunning && leanKnockRisk > 0.1 && (throttleNorm > 0.45 || loadFactor > 1.0)
            ? leanKnockRisk * (0.55 + throttleNorm * 0.75) * (0.55 + boostBonus * 0.55) * (0.7 + Math.max(0, this.temperature - 50) / 80) * Math.max(0.25, 1 - this.injectorBonus * 0.3)
            : 0;
        this.knockIntensity += (Math.min(1, knockStress * 1.35) - this.knockIntensity) * Math.min(1, dt * 6);
        if (this.knockIntensity > 0.32) {
            this.knockDamage = Math.min(100, this.knockDamage + (this.knockIntensity - 0.28) * 18 * dt);
            if (this.knockDamage >= 100) {
                this._triggerExplosion('knock', 'stateExplodedKnock', 'stateExplodedKnockDesc');
                return;
            }
        } else {
            this.knockDamage = Math.max(0, this.knockDamage - 6 * dt);
        }

        if (this.rpm > this.dangerRpm) {
            const excessRatio = (this.rpm - this.dangerRpm) / Math.max(1, this.maxRpm - this.dangerRpm);
            const centrifugal = Math.pow(this.rpm / this.dangerRpm, 2);
            const rawVib = excessRatio * 84 * centrifugal * this.vibMult;
            this.vibration = Math.min(100, Math.max(0, rawVib + Math.sin(this.totalTime * 28) * 3.5));

            const coldMultiplier = this.temperature < 50 ? 1.85 : 1.0;
            const cylStressRate = (5.5 + 16.5 * excessRatio * excessRatio) * centrifugal * coldMultiplier * this.cylWearMult * this.frictionMult;
            this.cylDamage = Math.min(100, this.cylDamage + cylStressRate * dt);
            if (this.cylDamage >= 100) {
                this._triggerExplosion('cylinder', 'stateExplodedCylinder', 'stateExplodedCylinderDesc');
                return;
            }
        } else {
            this.vibration = Math.max(0, this.vibration - dt * 28);
            this.cylDamage = Math.max(0, this.cylDamage - 3.5 * dt);
        }

        if (this.vibration > 62) {
            const overVib = (this.vibration - 62) / 38;
            this.mechDamage = Math.min(100, this.mechDamage + (3.2 + 12.0 * overVib * overVib) * dt);
            if (this.mechDamage >= 100) {
                this._triggerExplosion('engine', 'stateExplodedEngine', 'stateExplodedEngineDesc');
                return;
            }
        } else if (this.vibration < 45) {
            this.mechDamage = Math.max(0, this.mechDamage - 4 * dt);
        }

        const prevCycle = this.cycleAngle;
        const deltaAngle = this.omega * dt;
        this.crankAngle = (this.crankAngle + deltaAngle) % (Math.PI * 2);
        this.cycleAngle = (this.cycleAngle + deltaAngle) % (Math.PI * 4);

        const FOUR_PI = Math.PI * 4;
        for (let i = 0; i < 4; i++) {
            const cTheta = (this.cycleAngle - this.FIRING_OFFSETS[i] + FOUR_PI * 2) % FOUR_PI;
            const prevTheta = (prevCycle - this.FIRING_OFFSETS[i] + FOUR_PI * 2) % FOUR_PI;

            const stroke = Math.floor(cTheta / Math.PI);
            this.cylStrokes[i] = stroke;

            const pScale = canCombust ? (0.4 + throttleNorm * 0.6) * boostBonus : 0.2;
            if (stroke === 0) {
                this.cylPressures[i] = Math.max(0.25, this.manifoldPressure);
                this.cylCombustion[i] = Math.max(0, this.cylCombustion[i] - dt * 10);
            } else if (stroke === 1) {
                const compT = (cTheta - Math.PI) / Math.PI;
                this.cylPressures[i] = this.manifoldPressure * (1 + Math.pow(compT, 2.2) * 14);
                this.cylCombustion[i] = Math.max(0, this.cylCombustion[i] - dt * 10);
            } else if (stroke === 2) {
                const powerT = (cTheta - Math.PI * 2) / Math.PI;
                if (canCombust && powerT < 0.68) {
                    const flame = Math.exp(-powerT * 4.5);
                    this.cylCombustion[i] = flame * pScale;
                    this.cylPressures[i] = 1.0 + flame * 42 * pScale;
                } else {
                    this.cylCombustion[i] = Math.max(0, this.cylCombustion[i] - dt * 8);
                    this.cylPressures[i] = 1.2 + Math.max(0, (1 - powerT) * 6);
                }
            } else {
                const exhT = (cTheta - Math.PI * 3) / Math.PI;
                this.cylPressures[i] = 1.0 + Math.max(0, (1 - exhT) * 2.2);
                this.cylCombustion[i] = Math.max(0, this.cylCombustion[i] - dt * 9);
            }

            if (canCombust && prevTheta < Math.PI * 2 && cTheta >= Math.PI * 2) {
                this.cylSparks[i] = 1.0;
                this.lastFiringCyl = i + 1;
            } else if (canCombust && cTheta >= Math.PI * 1.92 && cTheta < Math.PI * 2.08) {
                this.cylSparks[i] = Math.max(this.cylSparks[i], 0.85);
            } else {
                this.cylSparks[i] = Math.max(0, this.cylSparks[i] - dt * 14);
            }
        }

        if (this.autoCooling && this.ignitionOn) {
            const tempErr = this.temperature - 89;
            if (tempErr > 2) this.coolingFan = Math.min(100, this.coolingFan + Math.min(60, tempErr * 3) * dt);
            else if (tempErr < -3) this.coolingFan = Math.max(5, this.coolingFan - Math.min(45, -tempErr * 2.5) * dt);
        }

        this._updateState(throttleNorm, loadFactor);
    }

    _updateState(throttleNorm, loadFactor) {
        this._warningSpecs = [];

        if (this.cylDamage > 30) this._warningSpecs.push({ key: 'warnCylStress', vars: { pct: Math.round(this.cylDamage) } });
        else if (this.mechDamage > 35) this._warningSpecs.push({ key: 'warnOverstress', vars: { pct: Math.round(this.mechDamage) } });
        else if (this.vibration > 50) this._warningSpecs.push({ key: 'warnVibration', vars: { pct: Math.round(this.vibration) } });

        if (this.knockDamage > 22 || this.knockIntensity > 0.45) this._warningSpecs.push({ key: 'warnKnock', vars: { pct: Math.round(Math.max(this.knockDamage, this.knockIntensity * 100)) } });
        if (this.temperature < 50 && this.rpm > 4500) this._warningSpecs.push({ key: 'warnColdRev' });
        if (this.isStalled) this._warningSpecs.push({ key: 'warnStalled' });
        if (this.ignitionOn && this.fuelMix < 8) this._warningSpecs.push({ key: 'warnNoFuel' });
        if (this.temperature > this.maxTemp - 14) this._warningSpecs.push({ key: 'warnCriticalTemp' });
        if (this.manifoldPressure > 2.2) this._warningSpecs.push({ key: 'warnOverboost' });

        if (this.cylDamage > 62 || this.mechDamage > 65) {
            this.stateKey = 'stateCriticalStress';
            this.stateDescKey = 'stateCriticalStressDesc';
        } else if (this.knockDamage > 40 || this.knockIntensity > 0.6) {
            this.stateKey = 'stateKnock';
            this.stateDescKey = 'stateKnockDesc';
        } else if (this.temperature > this.maxTemp - 14) {
            this.stateKey = 'stateOverheating';
            this.stateDescKey = 'stateOverheatingDesc';
        } else if (this.rpm > this.dangerRpm) {
            this.stateKey = 'stateOverspeed';
            this.stateDescKey = 'stateOverspeedDesc';
        } else if (this.isStalled) {
            this.stateKey = 'stateStalled';
            this.stateDescKey = 'stateStalledDesc';
        } else if (this.isCranking) {
            this.stateKey = 'stateCranking';
            this.stateDescKey = 'stateCrankingDesc';
        } else if (!this.ignitionOn && this.rpm < 30) {
            this.stateKey = 'stateOff';
            this.stateDescKey = this.totalTime > 2 ? 'stateOffDesc' : 'stateOffInitDesc';
        } else if (this.rpm > 400 && this.temperature < 65) {
            this.stateKey = 'stateWarming';
            this.stateDescKey = 'stateWarmingDesc';
        } else if (this.rpm > 3800 || (this.power > 90 && loadFactor > 1.0)) {
            this.stateKey = 'stateSport';
            this.stateDescKey = 'stateSportDesc';
        } else if (this.rpm > 1250) {
            this.stateKey = 'stateRunning';
            this.stateDescKey = 'stateRunningDesc';
        } else if (this.rpm > 300) {
            this.stateKey = 'stateIdle';
            this.stateDescKey = 'stateIdleDesc';
        } else {
            this.stateKey = 'stateOff';
            this.stateDescKey = 'stateOffDesc';
        }
    }

    get tempDisplay() { return Math.round(this.temperature); }
    get rpmDisplay() { return Math.round(this.rpm); }
    get torqueDisplay() { return Math.round(this.torqueLoad > 0 ? this.torqueLoad : this.torqueDrive); }
    get afrDisplay() { return this.afr > 40 ? '∞' : this.afr.toFixed(1); }
    get boostDisplay() { return this.manifoldPressure.toFixed(2); }
    get powerDisplay() { return this.power.toFixed(1); }
}
