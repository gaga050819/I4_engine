class UI {
    constructor(engine, contracts) {
        this.engine = engine;
        this.contracts = contracts;
        this.renderer = null;

        this.$ = id => document.getElementById(id);

        this._lastCoins = 0;
        this._lastLevel = 1;
        this._lastPaused = null;
        this._lastLang = null;

        this._bindControls();
        this._bindModeButtons();
        this._bindKeyboard();
        this._bindActionButtons();
        this._bindLang();
        this._bindTheme();
        this._bindSound();
        this._bindCanvasInteraction();
        this.syncAllControls();
        this.applyTranslations();
    }

    _tr(key, vars) {
        return typeof I18N !== 'undefined' ? I18N.t(key, vars) : key;
    }

    _bindLang() {
        const btn = this.$('btn-lang');
        if (!btn) return;
        this._refreshLangButton();
        btn.addEventListener('click', () => {
            if (typeof I18N !== 'undefined') I18N.toggle();
            window.game?.sound?.playTone(620, 0.05, 'sine', 0.1);
            this.applyTranslations();
            this._refreshHoverTooltip();
            window.game?.refreshOpenModal();
        });
    }

    _refreshLangButton() {
        const btn = this.$('btn-lang');
        const labelEl = this.$('lang-label');
        if (labelEl) labelEl.textContent = this._tr('langLabel');
        if (btn) btn.title = this._tr('langTitle');
    }

    applyTranslations() {
        if (typeof document !== 'undefined') {
            document.title = this._tr('pageTitle');
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (key) el.textContent = this._tr(key);
            });
        }
        const safeMark = this.$('temp-safe-mark');
        const dangerMark = this.$('temp-danger-mark');
        if (safeMark) safeMark.title = this._tr('operatingTempTitle');
        if (dangerMark) dangerMark.title = this._tr('dangerThresholdTitle');

        this._refreshLangButton();
        this._refreshThemeButton();
        this._refreshSoundButton();
        this._refreshIgnition();
        this._refreshAutoBtn();
        this._syncRepairButton();
        this._syncPauseButton(!!window.game?.paused);
        this._lastLang = typeof I18N !== 'undefined' ? I18N.lang : 'uk';
    }

    _syncPauseButton(paused) {
        const pb = this.$('btn-pause');
        if (!pb) return;
        pb.innerHTML = `<span class="mode-icon">${paused ? ICONS.play : ICONS.pause}</span> ${this._tr(paused ? 'modeResume' : 'modePause')} <kbd>P</kbd>`;
        pb.classList.toggle('active', paused);
        this._lastPaused = paused;
    }

    _syncRepairButton() {
        const repairBtn = this.$('btn-repair');
        if (!repairBtn) return;
        const e = this.engine;
        repairBtn.classList.toggle('hidden', !e.exploded);
        if (e.exploded) {
            const cause = e.explosionCause;
            const rKey = cause === 'cylinder'
                ? 'repairCylinder'
                : (cause === 'knock'
                    ? 'repairKnock'
                    : (cause === 'overheat' ? 'repairOverheat' : 'repairEngine'));
            repairBtn.innerHTML = `${ICONS.wrench} <span>${this._tr(rKey)}</span>`;
        }
    }

    _bindTheme() {
        const btn = this.$('btn-theme');
        if (!btn) return;
        this._refreshThemeButton();
        btn.addEventListener('click', () => {
            window.game?.sound?.playTone(520, 0.05, 'sine', 0.1);
            const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const next = cur === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            try { localStorage.setItem('i4_engine_theme', next); } catch {}
            this._refreshThemeButton();
        });
    }

    _refreshThemeButton() {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        const btn = this.$('btn-theme');
        const iconEl = this.$('theme-icon');
        const labelEl = this.$('theme-label');
        if (iconEl) iconEl.innerHTML = dark ? ICONS.moon : ICONS.sun;
        if (labelEl) labelEl.textContent = this._tr(dark ? 'themeDark' : 'themeLight');
        if (btn) btn.title = this._tr('themeTitle');
    }

    _bindSound() {
        const btn = this.$('btn-sound');
        if (!btn) return;
        const unlock = () => window.game?.sound?.unlock();
        document.addEventListener('pointerdown', unlock, { once: true });
        document.addEventListener('keydown', unlock, { once: true });
        btn.addEventListener('click', () => {
            if (!window.game?.sound) return;
            window.game.sound.toggle();
            this._refreshSoundButton();
        });
        this._refreshSoundButton();
    }

    _refreshSoundButton() {
        const btn = this.$('btn-sound');
        const iconEl = this.$('sound-icon');
        const labelEl = this.$('sound-label');
        const on = window.game?.sound ? window.game.sound.enabled : localStorage.getItem('i4_engine_sound') !== 'off';
        if (btn) {
            btn.classList.toggle('muted', !on);
            btn.title = this._tr('soundTitle');
        }
        if (iconEl) iconEl.innerHTML = on ? ICONS.volumeOn : ICONS.volumeOff;
        if (labelEl) labelEl.textContent = this._tr(on ? 'soundOn' : 'soundOff');
    }

    _bindCanvasInteraction() {
        const canvas = this.$('mainCanvas');
        const tip = this.$('canvas-tooltip');
        const wrap = this.$('canvas-wrap');
        if (!canvas || !tip || !wrap) return;

        this._tooltipInfo = (id) => {
            const e = this.engine;
            const mixStateKey = e.afr > 15.5 ? 'mixLean' : (e.afr < 11.2 ? 'mixFlood' : (e.afr < 13.6 ? 'mixRich' : 'mixStoich'));
            switch (id) {
                case 'radiator':
                    return {
                        title: this._tr('tipRadTitle'),
                        sub: this._tr('tipRadSub', {
                            cool: Math.round(e.coolingFan),
                            temp: e.tempDisplay,
                            fan: Math.round(e.coolingFan),
                            qCool: e.coolingHeatKw.toFixed(1)
                        })
                    };
                case 'throttle':
                    return {
                        title: this._tr('tipThrottleTitle'),
                        sub: this._tr('tipThrottleSub', {
                            pct: Math.round(e.throttle),
                            air: e.airFlowRate.toFixed(1),
                            map: e.boostDisplay
                        })
                    };
                case 'ignition':
                    return {
                        title: this._tr('tipIgnitionTitle'),
                        sub: this._tr('tipIgnitionSub', {
                            state: this._tr(e.isCranking ? 'ignCrank' : (e.ignitionOn ? 'ignOn' : 'ignOff')),
                            vvt: e.vvtTorqueBonus.toFixed(2) + 'x'
                        })
                    };
                case 'fuelRail':
                    return {
                        title: this._tr('tipFuelTitle'),
                        sub: this._tr('tipFuelSub', {
                            afr: e.afrDisplay,
                            mixState: this._tr(mixStateKey),
                            fuel: e.fuelFlowRate.toFixed(1)
                        })
                    };
                case 'engineBlock':
                    return {
                        title: this._tr('tipCylTitle'),
                        sub: this._tr('tipCylSub', {
                            firing: e.lastFiringCyl,
                            cyl: Math.round(e.cylDamage),
                            knock: Math.round(e.knockDamage),
                            temp: e.tempDisplay
                        })
                    };
                case 'turbo':
                    return {
                        title: this._tr('tipTurboTitle'),
                        sub: this._tr('tipTurboSub', {
                            boost: e.boostDisplay,
                            spool: Math.round(e.turboSpool * 100)
                        })
                    };
                case 'exhaust':
                    return {
                        title: this._tr('tipExhaustTitle'),
                        sub: this._tr('tipExhaustSub', {
                            egt: Math.round(e.egtTemp),
                            bp: (1.0 + (e.airFlowRate / 120) / e.exhaustBonus).toFixed(2)
                        })
                    };
                case 'dyno':
                    return {
                        title: this._tr('tipDynoTitle'),
                        sub: this._tr('tipDynoSub', {
                            rpm: e.rpmDisplay,
                            tq: e.torqueDisplay,
                            kw: e.powerDisplay,
                            load: Math.round(e.engineLoad),
                            int: Math.round(100 - Math.max(e.cylDamage, e.mechDamage, e.knockDamage))
                        })
                    };
                default:
                    return null;
            }
        };

        canvas.addEventListener('mousemove', ev => {
            if (!this.renderer || this.engine.exploded) {
                tip.classList.add('hidden');
                canvas.style.cursor = 'default';
                return;
            }
            const hit = this.renderer.hitTest(ev.clientX, ev.clientY);
            this.renderer.hoveredId = hit;
            if (!hit) {
                tip.classList.add('hidden');
                canvas.style.cursor = 'default';
                return;
            }
            const clickable = hit === 'throttle' || hit === 'radiator' || hit === 'ignition';
            canvas.style.cursor = clickable ? 'pointer' : 'help';
            const wr = wrap.getBoundingClientRect();
            const left = Math.min(wr.width - 285, Math.max(8, ev.clientX - wr.left + 14));
            const top = Math.max(8, ev.clientY - wr.top - 52);
            tip.style.left = left + 'px';
            tip.style.top = top + 'px';
            this._refreshHoverTooltip();
            tip.classList.remove('hidden');
        });

        canvas.addEventListener('mouseleave', () => {
            if (this.renderer) this.renderer.hoveredId = null;
            tip.classList.add('hidden');
            canvas.style.cursor = 'default';
        });

        canvas.addEventListener('click', ev => {
            if (!this.renderer || this.engine.exploded) return;
            const hit = this.renderer.hitTest(ev.clientX, ev.clientY);
            if (!hit) return;
            const e = this.engine;
            if (hit === 'ignition') {
                e.toggleIgnition();
                this._refreshIgnition();
                window.game?.sound?.playTone(e.ignitionOn ? 640 : 380, 0.07, 'sine', 0.14);
            } else if (hit === 'throttle') {
                e.throttle = e.throttle >= 100 ? 0 : Math.min(100, Math.round(e.throttle) + 15);
                this.syncAllControls();
                window.game?.sound?.playTone(460 + e.throttle * 2, 0.05, 'triangle', 0.1);
            } else if (hit === 'radiator') {
                e.coolingFan = e.coolingFan >= 100 ? 0 : Math.min(100, Math.round(e.coolingFan) + 25);
                this.syncAllControls();
                window.game?.sound?.playTone(340 + e.coolingFan * 2, 0.05, 'sine', 0.1);
            }
        });
    }

    _updateLoadStyle(val) {
        const heavy = val > 100;
        const sf = this.$('sf-load');
        const vl = this.$('val-load');
        if (sf) sf.classList.toggle('heavy', heavy);
        if (vl) vl.classList.toggle('heavy', heavy);
    }

    _bindControls() {
        const e = this.engine;

        const wire = (slId, valId, sfId, minusId, plusId, cb, fmt, btnStep = 5) => {
            const sl = this.$(slId);
            const sf = sfId ? this.$(sfId) : null;
            const fmt_ = fmt || (v => v + '%');
            const refresh = () => {
                this.$(valId).textContent = fmt_(+sl.value);
                if (sf) sf.style.width = ((+sl.value - +sl.min) / (+sl.max - +sl.min) * 100) + '%';
                cb(+sl.value);
            };
            sl.addEventListener('input', refresh);
            this.$(minusId).addEventListener('click', () => {
                sl.value = Math.max(+sl.min, +sl.value - btnStep);
                refresh();
                window.game?.sound?.playTone(420, 0.03, 'sine', 0.07);
            });
            this.$(plusId).addEventListener('click', () => {
                sl.value = Math.min(+sl.max, +sl.value + btnStep);
                refresh();
                window.game?.sound?.playTone(540, 0.03, 'sine', 0.07);
            });
        };

        wire('sl-mix', 'val-mix', 'sf-mix', 'mix-m', 'mix-p', v => e.fuelMix = v);
        wire('sl-cool', 'val-cool', 'sf-cool', 'cool-m', 'cool-p', v => e.coolingFan = v);
        wire('sl-throttle', 'val-throttle', 'sf-throttle', 'throttle-m', 'throttle-p', v => e.throttle = v);
        wire('sl-load', 'val-load', 'sf-load', 'load-m', 'load-p', v => {
            e.engineLoad = v;
            this._updateLoadStyle(v);
        }, null, 10);

        this.$('ign-btn').addEventListener('click', () => {
            e.toggleIgnition();
            this._refreshIgnition();
            window.game?.sound?.playTone(e.ignitionOn ? 640 : 380, 0.07, 'sine', 0.14);
        });

        this.$('auto-btn').addEventListener('click', () => {
            e.autoCooling = !e.autoCooling;
            this._refreshAutoBtn();
            window.game?.sound?.playTone(e.autoCooling ? 680 : 400, 0.06, 'sine', 0.1);
        });
    }

    syncAllControls() {
        const e = this.engine;
        const pairs = [
            ['sl-mix', 'val-mix', 'sf-mix', e.fuelMix],
            ['sl-cool', 'val-cool', 'sf-cool', e.coolingFan],
            ['sl-throttle', 'val-throttle', 'sf-throttle', e.throttle],
            ['sl-load', 'val-load', 'sf-load', e.engineLoad]
        ];
        pairs.forEach(([slId, valId, sfId, val]) => {
            const sl = this.$(slId);
            const sf = this.$(sfId);
            if (!sl) return;
            const v = Math.round(val);
            sl.value = v;
            this.$(valId).textContent = v + '%';
            if (sf) sf.style.width = ((v - +sl.min) / (+sl.max - +sl.min) * 100) + '%';
        });
        this._updateLoadStyle(e.engineLoad);
        this._refreshIgnition();
        this._refreshAutoBtn();
    }

    _refreshAutoBtn() {
        const btn = this.$('auto-btn');
        if (!btn) return;
        btn.textContent = this._tr(this.engine.autoCooling ? 'autoOn' : 'autoOff');
        btn.classList.toggle('on', this.engine.autoCooling);
    }

    _refreshIgnition() {
        const btn = this.$('ign-btn');
        const val = this.$('val-ign');
        const e = this.engine;
        if (!btn) return;
        const key = e.isCranking ? 'ignBtnCrank' : (e.ignitionOn ? 'ignBtnStop' : 'ignBtnStart');
        btn.innerHTML = `<span id="ign-icon">${ICONS.power}</span> ${this._tr(key)}`;
        btn.classList.toggle('on', e.ignitionOn && !e.isCranking);
        btn.classList.toggle('cranking', e.isCranking);
        if (val) {
            val.textContent = this._tr(e.isCranking ? 'ignCrank' : (e.ignitionOn ? 'ignOn' : 'ignOff'));
            val.style.color = e.ignitionOn ? 'var(--green)' : 'var(--text3)';
        }
    }

    _bindModeButtons() {
        const modeMap = { IDLE: 'btn-idle', CRUISE: 'btn-cruise', SPORT: 'btn-sport', ESTOP: 'btn-estop' };
        for (const [mode, id] of Object.entries(modeMap)) {
            this.$(id).addEventListener('click', () => this.applyMode(mode));
        }
        this.$('btn-pause').addEventListener('click', () => window.game?.togglePause());
    }

    _bindKeyboard() {
        document.addEventListener('keydown', ev => {
            if (ev.key === 'Escape') {
                window.game?.closeModal();
                return;
            }
            if (['INPUT', 'TEXTAREA'].includes(ev.target.tagName)) return;
            if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
            switch (ev.key.toLowerCase()) {
                case 'i': this.applyMode('IDLE'); break;
                case 'c': this.applyMode('CRUISE'); break;
                case 'v': this.applyMode('SPORT'); break;
                case 'x': this.applyMode('ESTOP'); break;
                case 'p': window.game?.togglePause(); break;
                case 's':
                    this.engine.startCrank();
                    this._refreshIgnition();
                    break;
            }
        });
    }

    _bindActionButtons() {
        this.$('btn-guide').addEventListener('click', () => window.game?.showGuide());
        this.$('btn-goals').addEventListener('click', () => window.game?.showGoals());
        this.$('btn-index').addEventListener('click', () => window.game?.showIndex());
        this.$('btn-upgrades').addEventListener('click', () => window.game?.showUpgrades());
        this.$('btn-cash').addEventListener('click', () => window.game?.cashIn());
        this.$('btn-reset').addEventListener('click', () => window.game?.resetGame());
        this.$('btn-shop').addEventListener('click', () => window.game?.showShop());
        this.$('modal-close').addEventListener('click', () => window.game?.closeModal());
        this.$('btn-repair')?.addEventListener('click', () => window.game?.repairEngine());
    }

    applyMode(mode) {
        const e = this.engine;
        window.game?.sound?.playTone(mode === 'ESTOP' ? 280 : 560, 0.06, 'triangle', 0.1);

        ['btn-idle', 'btn-cruise', 'btn-sport', 'btn-estop'].forEach(id => {
            this.$(id)?.classList.remove('active');
        });
        const map = { IDLE: 'btn-idle', CRUISE: 'btn-cruise', SPORT: 'btn-sport', ESTOP: 'btn-estop' };
        if (map[mode]) this.$(map[mode]).classList.add('active');

        const set = (slId, valId, sfId, v, cb) => {
            const sl = this.$(slId);
            const sf = this.$(sfId);
            sl.value = v;
            this.$(valId).textContent = v + '%';
            if (sf) sf.style.width = ((v - +sl.min) / (+sl.max - +sl.min) * 100) + '%';
            cb(v);
        };

        switch (mode) {
            case 'IDLE':
                if (!e.ignitionOn || e.rpm < 300) e.startCrank();
                set('sl-mix', 'val-mix', 'sf-mix', 50, v => e.fuelMix = v);
                set('sl-throttle', 'val-throttle', 'sf-throttle', 14, v => e.throttle = v);
                set('sl-cool', 'val-cool', 'sf-cool', 40, v => e.coolingFan = v);
                this._refreshIgnition();
                break;
            case 'CRUISE':
                if (!e.ignitionOn || e.rpm < 300) e.startCrank();
                set('sl-mix', 'val-mix', 'sf-mix', 54, v => e.fuelMix = v);
                set('sl-throttle', 'val-throttle', 'sf-throttle', 55, v => e.throttle = v);
                set('sl-cool', 'val-cool', 'sf-cool', 65, v => e.coolingFan = v);
                this._refreshIgnition();
                break;
            case 'SPORT':
                if (!e.ignitionOn || e.rpm < 300) e.startCrank();
                set('sl-mix', 'val-mix', 'sf-mix', 74, v => e.fuelMix = v);
                set('sl-throttle', 'val-throttle', 'sf-throttle', 92, v => e.throttle = v);
                set('sl-cool', 'val-cool', 'sf-cool', 90, v => e.coolingFan = v);
                this._refreshIgnition();
                break;
            case 'ESTOP':
                e.ignitionOn = false;
                e.starterTimer = 0;
                set('sl-throttle', 'val-throttle', 'sf-throttle', 0, v => e.throttle = v);
                set('sl-cool', 'val-cool', 'sf-cool', 100, v => e.coolingFan = v);
                this._refreshIgnition();
                break;
        }
    }

    _stateDotClass(e) {
        if (e.exploded || e.vibration > 58 || e.cylDamage > 35 || e.mechDamage > 40 || e.knockDamage > 30 || e.temperature > e.maxTemp - 14 || e.isStalled) return 'danger';
        if (e.isRunning) return 'running';
        if (e.isCranking || e.temperature > 55) return 'warm';
        return 'cold';
    }

    _refreshHoverTooltip() {
        if (!this.renderer || !this.renderer.hoveredId || this.engine.exploded) return;
        const tip = this.$('canvas-tooltip');
        if (!tip || !this._tooltipInfo) return;
        const info = this._tooltipInfo(this.renderer.hoveredId);
        if (!info) return;
        if (!tip.querySelector('.canvas-tooltip-title')) {
            tip.innerHTML = `<div class="canvas-tooltip-title"></div><div class="canvas-tooltip-sub"></div>`;
        }
        tip.querySelector('.canvas-tooltip-title').textContent = info.title;
        tip.querySelector('.canvas-tooltip-sub').textContent = info.sub;
    }

    _triggerPop(id) {
        const el = this.$(id);
        if (!el) return;
        el.classList.remove('pop-pulse');
        void el.offsetWidth;
        el.classList.add('pop-pulse');
    }

    update(game) {
        const e = this.engine;
        const c = this.contracts;
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';

        const gearEl = this.$('title-gear');
        if (gearEl) {
            const spin = e.isRunning && !game.paused && !e.exploded;
            gearEl.classList.toggle('spinning', spin);
            if (spin) {
                const dur = Math.max(0.14, 240 / Math.max(200, e.rpm)).toFixed(2) + 's';
                gearEl.style.setProperty('--gear-dur', dur);
            }
        }

        this._syncRepairButton();
        this._refreshIgnition();

        const wEl = this.$('warn-line');
        if (e.warnings.length > 0) {
            wEl.innerHTML = `${ICONS.warning} <span></span>`;
            wEl.querySelector('span').textContent = e.warnings.join(' · ');
            wEl.className = 'warn-text blink';
        } else {
            wEl.textContent = '';
            wEl.className = 'warn-text';
        }

        this.$('temp-val').textContent = `${e.tempDisplay} °C`;
        const maxT = e.maxTemp + 10;
        const tPct = Math.min(100, e.temperature / maxT * 100);
        const tf = this.$('temp-fill');
        tf.style.width = tPct + '%';
        if (e.temperature > e.maxTemp - 14) tf.style.background = 'linear-gradient(90deg, #dc2626, #f97316, #fbbf24)';
        else if (e.temperature > 70) tf.style.background = 'linear-gradient(90deg, #0284c7, #16a34a, #f59e0b)';
        else tf.style.background = 'linear-gradient(90deg, #0284c7, #38bdf8)';

        const safeMark = this.$('temp-safe-mark');
        const dangerMark = this.$('temp-danger-mark');
        if (safeMark) safeMark.style.left = Math.min(96, 90 / maxT * 100).toFixed(2) + '%';
        if (dangerMark) dangerMark.style.left = Math.min(98, (e.maxTemp - 14) / maxT * 100).toFixed(2) + '%';

        const ticksEl = this.$('temp-ticks');
        if (ticksEl && ticksEl.children.length === 4) {
            ticksEl.children[1].textContent = '50°C';
            ticksEl.children[2].textContent = '90°C';
            ticksEl.children[3].textContent = Math.round(maxT) + '°C';
        }

        this.$('state-name').textContent = e.state;
        this.$('state-desc').textContent = e.stateDesc;
        this.$('state-dot').className = this._stateDotClass(e);

        this.$('st-temp').textContent = `${e.tempDisplay}°C`;
        this.$('st-torque').textContent = `${e.torqueDisplay} ${this._tr('unitNm')}`;
        this.$('st-afr').textContent = e.afrDisplay;

        const pw = this.$('st-power');
        pw.textContent = `${e.powerDisplay} ${this._tr('unitKw')}`;
        pw.classList.remove('pw-high', 'pw-mid', 'pw-low', 'pw-zero');
        if (e.power > 90) pw.classList.add('pw-high');
        else if (e.power > 30) pw.classList.add('pw-mid');
        else if (e.power > 0) pw.classList.add('pw-low');
        else pw.classList.add('pw-zero');

        if (this.renderer) {
            const pCol = e.manifoldPressure > 1.05 ? (dark ? '#f97316' : '#ea580c') : (dark ? '#38bdf8' : '#0284c7');
            const rCol = dark ? '#4ade80' : '#16a34a';
            const wCol = dark ? '#fbbf24' : '#d97706';
            const bMax = e.turboLevel > 0 ? Math.max(2.5, Math.ceil((1 + e.turboLevel * 0.55) * 2) / 2) : 1.5;
            const rMax = Math.max(8000, Math.ceil((e.maxRpm + 500) / 500) * 500);
            const wMax = e.power > 320 ? 480 : e.power > 220 ? 360 : e.power > 140 ? 260 : 180;
            const bDanger = e.turboLevel > 0 ? 2.15 : null;
            this.renderer.drawGauge(this.$('g-boost'), e.manifoldPressure, bMax, this._tr('gaugeBoost'), this._tr('unitBar'), bDanger, pCol);
            this.renderer.drawGauge(this.$('g-rpm'), e.rpm, rMax, this._tr('gaugeRpm'), this._tr('unitRpm'), e.dangerRpm, rCol);
            this.renderer.drawGauge(this.$('g-power'), e.power, wMax, this._tr('gaugePower'), this._tr('unitKw'), null, wCol);
            this.renderer.drawSparkline(this.$('power-spark'), game.powerHistory, dark);
        }

        if (e.autoCooling) {
            const sl = this.$('sl-cool');
            const sf = this.$('sf-cool');
            if (sl) {
                sl.value = Math.round(e.coolingFan);
                this.$('val-cool').textContent = Math.round(e.coolingFan) + '%';
                if (sf) sf.style.width = e.coolingFan + '%';
            }
        }

        const disp = c.getDisplay(e);
        const titleEl = this.$('contract-title');
        if (disp.allDone && !disp.endless) {
            titleEl.innerHTML = `${ICONS.trophy} <span>${disp.title}</span>`;
        } else {
            titleEl.textContent = disp.rawTitle || disp.title;
        }
        const badgePrefix = disp.endless ? this._tr('endlessBadge') : this._tr('contractBadge');
        this.$('contract-num-badge').textContent = disp.id ? `${badgePrefix} #${disp.id}` : badgePrefix;
        this.$('contract-desc').textContent = disp.desc;
        this.$('contract-progbar').style.width = (disp.progress * 100) + '%';
        this.$('contract-progtext').textContent = disp.progressText;

        if (game.coins - this._lastCoins >= 5) {
            this._triggerPop('coins-block');
            this._lastCoins = game.coins;
        } else if (game.coins < this._lastCoins) {
            this._lastCoins = game.coins;
        }
        if (game.level > this._lastLevel) {
            this._triggerPop('level-block');
            this._lastLevel = game.level;
        }

        this.$('level-num').textContent = game.level;
        this.$('coins-num').textContent = game.coins.toLocaleString();
        const xpPct = Math.min(100, game.xp / game.xpToNext * 100);
        this.$('xp-fill').style.width = xpPct + '%';
        this.$('xp-label').textContent = `${game.xp} / ${game.xpToNext} XP`;

        const incomeEl = this.$('passive-income-label');
        if (incomeEl) {
            const altLvl = game.upgradeLevels.alternator || 0;
            const perSec = altLvl > 0 && e.power > 2 ? e.power * 0.04 * altLvl : 0;
            incomeEl.textContent = perSec >= 0.05 ? `+${perSec.toFixed(1)}${this._tr('perSecSuffix')}` : '';
        }

        const cashPrev = this.$('cash-preview');
        if (cashPrev) {
            const bank = Math.floor(game.energyBank);
            cashPrev.textContent = bank > 0 ? `+${bank}` : '';
        }

        const upgBadge = this.$('upgrade-badge');
        if (upgBadge) {
            upgBadge.classList.toggle('hidden', !game.canAffordAnyUpgrade());
        }

        const paused = game.paused;
        if (paused !== this._lastPaused) {
            this._syncPauseButton(paused);
        }

        const cWrap = this.$('canvas-wrap');
        if (cWrap) {
            cWrap.classList.toggle('hot', !e.exploded && e.temperature > 105 && e.temperature <= e.maxTemp - 14);
            cWrap.classList.toggle('danger', !e.exploded && (e.temperature > e.maxTemp - 14 || e.vibration > 45 || e.cylDamage > 30 || e.knockDamage > 30));
        }

        this._refreshHoverTooltip();
    }

    showToast(msg, color = 'var(--green)', iconKey = 'check') {
        const t = this.$('toast');
        t.innerHTML = `<span class="toast-icon">${ICONS[iconKey] || ICONS.info}</span><span class="toast-msg"></span>`;
        t.querySelector('.toast-msg').textContent = msg;
        t.style.borderColor = color;
        t.style.borderLeftColor = color;
        t.style.color = color;
        t.classList.remove('hidden', 'hiding');
        clearTimeout(this._toastTimer);
        clearTimeout(this._toastHideTimer);
        this._toastTimer = setTimeout(() => {
            t.classList.add('hiding');
            this._toastHideTimer = setTimeout(() => t.classList.add('hidden'), 240);
        }, 3200);
    }
}
