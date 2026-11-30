class SoundEngine {
    constructor() {
        this.ctx = null;
        this.enabled = localStorage.getItem('i4_engine_sound') !== 'off';
        this._initialized = false;
        this._noiseBuf = null;
        this._master = null;
        this._oscBase = null;
        this._oscGrowl = null;
        this._oscHarm = null;
        this._exhFilter = null;
        this._exhGain = null;
        this._fanGain = null;
        this._fanFilter = null;
        this._turboOsc = null;
        this._turboGain = null;
        this._starterOsc = null;
        this._starterGain = null;
        this._lastKnock = 0;
        this._wasExploded = false;
    }

    _ensureInit() {
        if (!this.enabled || this._initialized) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
            this.ctx = new AC();
            this._master = this.ctx.createGain();
            this._master.gain.value = 0.34;
            this._master.connect(this.ctx.destination);

            const len = this.ctx.sampleRate * 2;
            const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < len; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            this._noiseBuf = buf;

            this._exhFilter = this.ctx.createBiquadFilter();
            this._exhFilter.type = 'lowpass';
            this._exhFilter.frequency.value = 260;
            this._exhFilter.Q.value = 1.6;
            this._exhGain = this.ctx.createGain();
            this._exhGain.gain.value = 0;
            this._exhFilter.connect(this._exhGain);
            this._exhGain.connect(this._master);

            this._oscBase = this.ctx.createOscillator();
            this._oscBase.type = 'triangle';
            this._oscBase.frequency.value = 30;
            const baseG = this.ctx.createGain();
            baseG.gain.value = 0.65;
            this._oscBase.connect(baseG);
            baseG.connect(this._exhFilter);
            this._oscBase.start();

            this._oscGrowl = this.ctx.createOscillator();
            this._oscGrowl.type = 'sawtooth';
            this._oscGrowl.frequency.value = 30;
            const growlG = this.ctx.createGain();
            growlG.gain.value = 0.55;
            this._oscGrowl.connect(growlG);
            growlG.connect(this._exhFilter);
            this._oscGrowl.start();

            this._oscHarm = this.ctx.createOscillator();
            this._oscHarm.type = 'sawtooth';
            this._oscHarm.frequency.value = 60;
            const harmG = this.ctx.createGain();
            harmG.gain.value = 0.25;
            this._oscHarm.connect(harmG);
            harmG.connect(this._exhFilter);
            this._oscHarm.start();

            const fanSrc = this.ctx.createBufferSource();
            fanSrc.buffer = buf;
            fanSrc.loop = true;
            this._fanFilter = this.ctx.createBiquadFilter();
            this._fanFilter.type = 'bandpass';
            this._fanFilter.frequency.value = 420;
            this._fanFilter.Q.value = 0.9;
            this._fanGain = this.ctx.createGain();
            this._fanGain.gain.value = 0;
            fanSrc.connect(this._fanFilter);
            this._fanFilter.connect(this._fanGain);
            this._fanGain.connect(this._master);
            fanSrc.start();

            this._turboOsc = this.ctx.createOscillator();
            this._turboOsc.type = 'sine';
            this._turboOsc.frequency.value = 1800;
            this._turboGain = this.ctx.createGain();
            this._turboGain.gain.value = 0;
            this._turboOsc.connect(this._turboGain);
            this._turboGain.connect(this._master);
            this._turboOsc.start();

            this._starterOsc = this.ctx.createOscillator();
            this._starterOsc.type = 'sawtooth';
            this._starterOsc.frequency.value = 115;
            this._starterGain = this.ctx.createGain();
            this._starterGain.gain.value = 0;
            this._starterOsc.connect(this._starterGain);
            this._starterGain.connect(this._master);
            this._starterOsc.start();

            this._initialized = true;
        } catch {}
    }

    unlock() {
        if (!this.enabled) return;
        this._ensureInit();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        try { localStorage.setItem('i4_engine_sound', this.enabled ? 'on' : 'off'); } catch {}
        if (this.enabled) {
            this.unlock();
            this.playTone(580, 0.07, 'sine', 0.14);
        } else if (this.ctx) {
            const now = this.ctx.currentTime;
            [this._exhGain, this._fanGain, this._turboGain, this._starterGain].forEach(g => {
                if (g) g.gain.setTargetAtTime(0, now, 0.05);
            });
        }
        return this.enabled;
    }

    update(engine, paused) {
        if (!this.enabled || !this._initialized || !this.ctx || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;

        if (paused) {
            [this._exhGain, this._fanGain, this._turboGain, this._starterGain].forEach(g => {
                if (g) g.gain.setTargetAtTime(0, now, 0.06);
            });
            return;
        }

        if (engine.exploded) {
            [this._exhGain, this._fanGain, this._turboGain, this._starterGain].forEach(g => {
                if (g) g.gain.setTargetAtTime(0, now, 0.04);
            });
            if (!this._wasExploded) {
                this._wasExploded = true;
                this._playExplosion(engine.explosionCause);
            }
            return;
        }
        this._wasExploded = false;

        const firingFreq = Math.max(16, (engine.rpm / 60) * 2);
        this._oscBase.frequency.setTargetAtTime(firingFreq * 0.5, now, 0.04);
        this._oscGrowl.frequency.setTargetAtTime(firingFreq, now, 0.04);
        this._oscHarm.frequency.setTargetAtTime(firingFreq * 2.0, now, 0.04);

        const th = engine.throttle / 100;
        const runningVol = engine.rpm > 120
            ? Math.min(0.32, (0.06 + (engine.rpm / 7000) * 0.16 + th * 0.11) * (engine.isRunning ? 1 : 0.45))
            : 0;
        this._exhGain.gain.setTargetAtTime(runningVol, now, 0.05);

        const cutoff = 160 + (engine.rpm / 7200) * 1400 + th * 650;
        this._exhFilter.frequency.setTargetAtTime(cutoff, now, 0.06);

        const crankVol = engine.isCranking ? (0.04 + 0.03 * Math.abs(Math.sin(engine.totalTime * 22))) : 0;
        this._starterOsc.frequency.setTargetAtTime(105 + (engine.rpm / 450) * 55, now, 0.04);
        this._starterGain.gain.setTargetAtTime(crankVol, now, 0.04);

        const fanVol = engine.ignitionOn ? (engine.coolingFan / 100) * 0.07 : 0;
        this._fanGain.gain.setTargetAtTime(fanVol, now, 0.12);
        this._fanFilter.frequency.setTargetAtTime(320 + (engine.coolingFan / 100) * 600, now, 0.12);

        const turboVol = engine.turboLevel > 0 && engine.turboSpool > 0.06 ? Math.min(0.065, engine.turboSpool * 0.06) : 0;
        this._turboOsc.frequency.setTargetAtTime(1400 + engine.turboSpool * 3600, now, 0.08);
        this._turboGain.gain.setTargetAtTime(turboVol, now, 0.08);

        if (engine.knockIntensity > 0.35 && engine.totalTime - this._lastKnock > 0.12) {
            this._lastKnock = engine.totalTime;
            this.playTone(1850 + Math.random() * 450, 0.035, 'triangle', 0.12);
        }
    }

    _playExplosion(cause) {
        if (!this.ctx || !this._noiseBuf) return;
        const now = this.ctx.currentTime;
        const src = this.ctx.createBufferSource();
        src.buffer = this._noiseBuf;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(cause === 'overheat' ? 1200 : 1800, now);
        filt.frequency.exponentialRampToValueAtTime(65, now + 1.15);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.75, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

        src.connect(filt);
        filt.connect(g);
        g.connect(this._master);
        src.start(now);
        src.stop(now + 1.3);

        if (cause === 'cylinder' || cause === 'engine' || cause === 'knock') {
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(cause === 'cylinder' ? 760 : 940, now);
            osc.frequency.exponentialRampToValueAtTime(70, now + 0.52);
            const mg = this.ctx.createGain();
            mg.gain.setValueAtTime(0.38, now);
            mg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            osc.connect(mg);
            mg.connect(this._master);
            osc.start(now);
            osc.stop(now + 0.58);
        }
    }

    playTone(freq, dur = 0.1, type = 'triangle', vol = 0.15) {
        if (!this.enabled) return;
        this.unlock();
        if (!this.ctx || this.ctx.state !== 'running') return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(g);
        g.connect(this._master);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }

    playReward() {
        this.playTone(523.25, 0.11, 'sine', 0.16);
        setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.16), 80);
        setTimeout(() => this.playTone(783.99, 0.2, 'sine', 0.18), 160);
    }

    playCash() {
        this.playTone(880, 0.08, 'triangle', 0.14);
        setTimeout(() => this.playTone(1174.66, 0.15, 'triangle', 0.16), 65);
    }
}
