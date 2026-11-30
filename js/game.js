const UPGRADES_DEF = [
    { id: 'coldIntake', cat: 'Intake', icon: 'fan', name: 'Cold Air Intake', desc: 'Improves volumetric airflow', maxLvl: 3, costs: [180, 460, 1050], effect: '+12% airflow / lvl' },
    { id: 'turbocharger', cat: 'Intake', icon: 'turbo', name: 'Turbo + Intercooler', desc: 'Adds boost above 1.0 bar', maxLvl: 3, costs: [450, 1100, 2400], effect: '+0.45 bar boost / lvl' },
    { id: 'fuelInjectors', cat: 'Intake', icon: 'droplet', name: 'Performance Injectors', desc: 'Cuts knock and boosts rich torque', maxLvl: 3, costs: [220, 560, 1250], effect: '-30% knock, +5% torque / lvl' },
    { id: 'coolingRadiator', cat: 'Cooling', icon: 'refresh', name: 'Aluminum Radiator', desc: 'Boosts cooling capacity', maxLvl: 4, costs: [160, 400, 900, 1900], effect: '+25% cooling / lvl' },
    { id: 'headGasket', cat: 'Cooling', icon: 'shield', name: 'MLS Head Gasket', desc: 'Higher safe block temperature', maxLvl: 4, costs: [280, 680, 1450, 2900], effect: '+10°C safe temp / lvl' },
    { id: 'forgedInternals', cat: 'Internals', icon: 'piston', name: 'Forged Pistons & Rods', desc: 'Higher safe redline RPM and rod strength', maxLvl: 4, costs: [350, 820, 1750, 3500], effect: '+450 safe RPM, -28% wear / lvl' },
    { id: 'balancedCrank', cat: 'Internals', icon: 'gear', name: 'Balanced Crankshaft', desc: 'Reduces high-RPM vibration', maxLvl: 3, costs: [260, 620, 1350], effect: '-25% vibration / lvl' },
    { id: 'dohcVvt', cat: 'Internals', icon: 'cruise', name: 'DOHC VVT Cam Gears', desc: 'Faster spool & higher top torque', maxLvl: 3, costs: [380, 880, 1900], effect: '+15% response, +8% torque / lvl' },
    { id: 'sportExhaust', cat: 'Internals', icon: 'flame', name: '4-2-1 Sport Header', desc: 'Lower backpressure and more power', maxLvl: 3, costs: [240, 580, 1300], effect: '+8% power / lvl' },
    { id: 'oilCooler', cat: 'Cooling', icon: 'bolt', name: 'Oil Cooler Kit', desc: 'Lower friction & cold wear', maxLvl: 3, costs: [200, 500, 1100], effect: '-22% friction & wear / lvl' },
    { id: 'autoCooling', cat: 'Control', icon: 'gauge', name: 'ECU Fan Controller', desc: 'Auto-regulates fan for 90°C', maxLvl: 1, costs: [650], effect: 'Unlocks Auto Cooling' },
    { id: 'alternator', cat: 'Economy', icon: 'coin', name: 'High-Output Alternator', desc: 'Passive coins & Cash In bonus', maxLvl: 4, costs: [300, 750, 1600, 3200], effect: '+25% Cash In & passive coins / lvl' }
];

const SKINS_DEF = [
    { id: 'aluminum', name: 'Factory Aluminum', reqLvl: 1, cost: 0, swatch: 'linear-gradient(135deg, #cbd5e1, #475569)', desc: 'Factory cast aluminum finish' },
    { id: 'redtop', name: 'Red Top Sport', reqLvl: 2, cost: 300, swatch: 'linear-gradient(135deg, #ef4444, #991b1b)', desc: 'Classic wrinkle-red DOHC cover' },
    { id: 'cobalt', name: 'Cobalt Racing', reqLvl: 4, cost: 700, swatch: 'linear-gradient(135deg, #3b82f6, #1e3a8a)', desc: 'Anodized racing blue valve cover' },
    { id: 'goldspec', name: 'Championship Gold', reqLvl: 6, cost: 1400, swatch: 'linear-gradient(135deg, #fbbf24, #78350f)', desc: 'Motorsport satin gold cover' },
    { id: 'carbon', name: 'Carbon & Neon', reqLvl: 8, cost: 2500, swatch: 'linear-gradient(135deg, #06b6d4, #0f172a)', desc: 'Stealth black ceramic with neon cyan trim' }
];

class Game {
    constructor() {
        this.engine = new GasolineI4Engine();
        this.contracts = new ContractManager();
        this.sound = typeof SoundEngine !== 'undefined' ? new SoundEngine() : null;
        this.ui = null;
        this.renderer = null;

        this.paused = false;
        this.lastTime = 0;
        this._lastSave = 0;
        this._coinFrac = 0;
        this._sparkTimer = 0;
        this._activeModal = null;

        this.coins = 0;
        this.xp = 0;
        this.level = 1;
        this.xpToNext = 100;
        this.energyBank = 0;
        this.powerHistory = [0, 0];
        this.unlockedSkins = ['aluminum'];
        this.equippedSkin = 'aluminum';

        this.upgradeLevels = {};
        for (const def of UPGRADES_DEF) {
            this.upgradeLevels[def.id] = 0;
        }

        this._init();
    }

    _init() {
        const canvas = document.getElementById('mainCanvas');
        const wrap = document.getElementById('canvas-wrap');

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = Math.max(300, wrap.clientWidth);
            const h = Math.max(160, wrap.clientHeight);
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
        };
        resize();
        window.addEventListener('resize', resize);
        if (typeof ResizeObserver !== 'undefined') {
            new ResizeObserver(resize).observe(wrap);
        }

        this.renderer = new Renderer(canvas, this.engine);
        this.ui = new UI(this.engine, this.contracts);
        this.ui.renderer = this.renderer;

        window.game = this;

        document.getElementById('overlay').addEventListener('click', ev => {
            if (ev.target === document.getElementById('overlay')) this.closeModal();
        });

        this.loadGame();
        this._applyUpgrades();
        this.renderer.skin = this.equippedSkin;
        this.ui.syncAllControls();
        this.ui._refreshSoundButton();

        requestAnimationFrame(ts => this._loop(ts));
    }

    _loop(ts) {
        const dt = this.lastTime ? Math.min((ts - this.lastTime) / 1000, 0.1) : 0.016;
        this.lastTime = ts;

        if (!this.paused) {
            if (!this.engine.exploded) {
                this.engine.update(dt);

                const altLvl = this.upgradeLevels.alternator || 0;
                if (this.engine.power > 1.5) {
                    const altMult = 1 + altLvl * 0.25;
                    this.energyBank = Math.min(25000, this.energyBank + this.engine.power * 0.16 * altMult * dt);
                }
                if (altLvl > 0 && this.engine.power > 2) {
                    this._coinFrac += this.engine.power * 0.04 * altLvl * dt;
                    if (this._coinFrac >= 1) {
                        const add = Math.floor(this._coinFrac);
                        this._coinFrac -= add;
                        this.coins += add;
                    }
                }

                this._sparkTimer += dt;
                if (this._sparkTimer >= 0.25) {
                    this._sparkTimer = 0;
                    this.powerHistory.push(this.engine.power);
                    if (this.powerHistory.length > 48) this.powerHistory.shift();
                }

                const reward = this.contracts.update(this.engine, dt);
                if (reward) {
                    this.coins += reward.coins;
                    this._addXP(reward.xp);
                    this.sound?.playReward();
                    this.ui.showToast(this._tr('toastContractComplete', reward), 'var(--green)', 'check');
                    this.saveGame();
                }

                if (ts - this._lastSave > 30000) {
                    this.saveGame();
                    this._lastSave = ts;
                }
            }
            this.renderer.update(dt);
        }

        this.sound?.update(this.engine, this.paused);
        this.renderer.draw();
        this.ui.update(this);

        requestAnimationFrame(ts2 => this._loop(ts2));
    }

    _tr(key, vars) {
        return typeof I18N !== 'undefined' ? I18N.t(key, vars) : key;
    }

    _sec(sec, id) {
        return typeof I18N !== 'undefined' ? I18N.section(sec, id) : {};
    }

    refreshOpenModal() {
        if (!this._activeModal) return;
        const ov = document.getElementById('overlay');
        if (ov && ov.classList.contains('hidden')) {
            this._activeModal = null;
            return;
        }
        switch (this._activeModal) {
            case 'guide': this.showGuide(); break;
            case 'goals': this.showGoals(); break;
            case 'index': this.showIndex(); break;
            case 'upgrades': this.showUpgrades(); break;
            case 'shop': this.showShop(); break;
        }
    }

    _addXP(amount) {
        this.xp += amount;
        while (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.level++;
            this.xpToNext = Math.round(this.xpToNext * 1.6);
            this.sound?.playReward();
            this.ui.showToast(this._tr('toastLevelUp', { level: this.level }), 'var(--gold)', 'trophy');
        }
    }

    _applyUpgrades() {
        const lvl = this.upgradeLevels;
        const e = this.engine;
        e.intakeBonus = 1 + (lvl.coldIntake || 0) * 0.12;
        e.turboLevel = lvl.turbocharger || 0;
        e.injectorBonus = lvl.fuelInjectors || 0;
        e.coolingBonus = 1 + (lvl.coolingRadiator || 0) * 0.25;
        e.maxTemp = e.MAX_TEMP + (lvl.headGasket || 0) * 10;
        e.dangerRpm = e.DANGER_RPM + (lvl.forgedInternals || 0) * 450;
        e.maxRpm = e.MAX_RPM + (lvl.forgedInternals || 0) * 450;
        e.cylWearMult = Math.max(0.18, 1 - (lvl.forgedInternals || 0) * 0.28);
        e.vibMult = Math.max(0.25, 1 - (lvl.balancedCrank || 0) * 0.25);
        e.spoolBonus = 1 + (lvl.dohcVvt || 0) * 0.15;
        e.vvtTorqueBonus = 1 + (lvl.dohcVvt || 0) * 0.08;
        e.exhaustBonus = 1 + (lvl.sportExhaust || 0) * 0.08;
        e.frictionMult = Math.max(0.35, 1 - (lvl.oilCooler || 0) * 0.22);
        e.powerBonus = 1 + (lvl.sportExhaust || 0) * 0.04;
        if (lvl.autoCooling) e.autoCooling = true;
    }

    canAffordAnyUpgrade() {
        for (const def of UPGRADES_DEF) {
            const cur = this.upgradeLevels[def.id] || 0;
            if (cur < def.maxLvl && this.coins >= def.costs[cur]) {
                return true;
            }
        }
        return false;
    }

    buyUpgrade(id) {
        const def = UPGRADES_DEF.find(u => u.id === id);
        if (!def) return;
        const curLvl = this.upgradeLevels[id] || 0;
        if (curLvl >= def.maxLvl) return;
        const actualCost = def.costs[curLvl];
        if (this.coins < actualCost) {
            this.ui.showToast(this._tr('toastNoCoins'), 'var(--red)', 'warning');
            return;
        }
        this.coins -= actualCost;
        this.upgradeLevels[id] = curLvl + 1;
        this._applyUpgrades();
        this.ui.syncAllControls();
        this.saveGame();
        this.showUpgrades();
        this.sound?.playReward();
        const locName = this._sec('upgrades', id).name || def.name;
        this.ui.showToast(this._tr('toastUpgraded', { name: locName, lvl: curLvl + 1 }), 'var(--green)', 'check');
    }

    buyOrEquipSkin(id) {
        const skin = SKINS_DEF.find(s => s.id === id);
        if (!skin) return;
        const locName = this._sec('skins', id).name || skin.name;
        if (this.unlockedSkins.includes(id)) {
            this.equippedSkin = id;
            this.renderer.skin = id;
            this.saveGame();
            this.showShop();
            this.sound?.playTone(620, 0.08, 'sine', 0.14);
            this.ui.showToast(this._tr('toastEquipped', { name: locName }), 'var(--green)', 'palette');
            return;
        }
        if (this.level < skin.reqLvl) {
            this.ui.showToast(this._tr('toastReqLvl', { lvl: skin.reqLvl }), 'var(--red)', 'lock');
            return;
        }
        if (this.coins < skin.cost) {
            this.ui.showToast(this._tr('toastNoCoins'), 'var(--red)', 'warning');
            return;
        }
        this.coins -= skin.cost;
        this.unlockedSkins.push(id);
        this.equippedSkin = id;
        this.renderer.skin = id;
        this.saveGame();
        this.showShop();
        this.sound?.playReward();
        this.ui.showToast(this._tr('toastSkinBought', { name: locName }), 'var(--gold)', 'palette');
    }

    repairEngine() {
        this.engine.reset();
        this._applyUpgrades();
        this.ui.syncAllControls();
        this.ui.applyMode('IDLE');
        this.saveGame();
        this.sound?.playCash();
        this.ui.showToast(this._tr('toastRepaired'), 'var(--green)', 'wrench');
    }

    togglePause() { this.paused = !this.paused; }

    cashIn() {
        const harvested = Math.floor(this.energyBank);
        if (harvested > 0) {
            this.coins += harvested;
            this.energyBank -= harvested;
            this.saveGame();
            this.sound?.playCash();
            this.ui.showToast(this._tr('toastCashedIn', { coins: harvested }), 'var(--gold)', 'coin');
        } else {
            this.ui.showToast(this._tr('toastNoEnergy'), 'var(--red)', 'warning');
        }
    }

    resetGame() {
        if (!confirm(this._tr('confirmReset'))) return;
        localStorage.removeItem('i4_engine_v1');
        location.reload();
    }

    showGuide() {
        this._activeModal = 'guide';
        const html = this._tr('guideHtml', {
            warnIcon: ICONS.warning,
            dangerRpm: this.engine.dangerRpm,
            maxTemp: this.engine.maxTemp + 10
        });
        this.showModal(`${ICONS.help} ${this._tr('guideTitle')}`, html);
    }

    showGoals() {
        this._activeModal = 'goals';
        const c = this.contracts;
        let html = `<p class="modal-submeta">${this._tr('contractsSub', { count: c.completed.length })}</p>`;
        html += `<table><tr><th>${this._tr('colContract')}</th><th>${this._tr('colGoal')}</th><th>${this._tr('colReward')}</th><th>${this._tr('colStatus')}</th></tr>`;
        const list = c.getLocalizedDefs();
        if (c.index >= CONTRACT_DEFS.length) {
            list.push(c.current);
        }
        for (const def of list) {
            const done = c.completed.includes(def.id);
            const current = c.current && c.current.id === def.id;
            const rowClass = done ? 'done' : current ? 'current' : '';
            const statusClass = done ? 'done' : current ? 'current' : 'locked';
            const icon = done ? ICONS.check : current ? ICONS.play : ICONS.lock;
            html += `<tr class="goal-row ${rowClass}">
              <td>#${def.id} <strong>${def.title}</strong></td>
              <td>${def.desc}</td>
              <td class="goal-reward">${ICONS.coin} ${def.reward.coins} / ${def.reward.xp} XP</td>
              <td class="goal-status ${statusClass}">${icon}</td>
            </tr>`;
        }
        html += '</table>';
        this.showModal(`${ICONS.flag} ${this._tr('contractsTitle')}`, html);
    }

    showIndex() {
        this._activeModal = 'index';
        this.showModal(`${ICONS.clipboard} ${this._tr('indexTitle')}`, this._tr('indexHtml'));
    }

    showUpgrades() {
        this._activeModal = 'upgrades';
        const lvls = this.upgradeLevels;
        const coins = this.coins;
        let totalOwned = 0;
        let totalMax = 0;
        for (const def of UPGRADES_DEF) {
            totalOwned += lvls[def.id] || 0;
            totalMax += def.maxLvl;
        }

        let html = `<div class="upgrades-topbar">
          <div class="modal-coins-banner">${ICONS.coin} ${this._tr('availableCoins')} <strong>${coins.toLocaleString()}</strong></div>
          <div class="modal-submeta">${this._tr('installedUpgrades')} <strong>${totalOwned} / ${totalMax}</strong></div>
        </div><div class="upgrade-grid">`;

        for (const def of UPGRADES_DEF) {
            const curLvl = lvls[def.id] || 0;
            const isMax = curLvl >= def.maxLvl;
            const cost = def.costs[curLvl];
            const canBuy = !isMax && coins >= cost;
            const loc = this._sec('upgrades', def.id);
            const uName = loc.name || def.name;
            const uDesc = loc.desc || def.desc;
            const uEffect = loc.effect || def.effect;
            const uCat = this._sec('upgradeCats', def.cat);
            const catLabel = typeof uCat === 'string' ? uCat : def.cat;

            let pips = '<div class="upgrade-pips">';
            for (let i = 0; i < def.maxLvl; i++) {
                pips += `<span class="lvl-pip ${i < curLvl ? 'filled' : ''}"></span>`;
            }
            pips += '</div>';

            html += `<div class="upgrade-card">
              <div class="upgrade-head">
                <span class="upgrade-icon">${ICONS[def.icon]}</span>
                <div class="upgrade-title-wrap">
                  <span class="upgrade-name">${uName}</span>
                  <span class="upgrade-cat">${catLabel}</span>
                </div>
                ${pips}
              </div>
              <div class="upgrade-desc">${uDesc}</div>
              <div class="upgrade-effect">${uEffect}</div>
              <div class="upgrade-foot">`;

            if (isMax) {
                html += `<div class="upgrade-max">${ICONS.check} ${this._tr('maxedOut', { cur: curLvl, max: def.maxLvl })}</div>`;
            } else {
                const btnCls = canBuy ? 'ready' : 'locked';
                const btnIcon = canBuy ? ICONS.cart : ICONS.lock;
                html += `<button class="upgrade-btn ${btnCls}" onclick="window.game.buyUpgrade('${def.id}')">
                  ${btnIcon} ${this._tr(canBuy ? 'buyBtn' : 'needCoinsBtn')} ${this._tr('lvlWord')} ${curLvl + 1} — ${ICONS.coin} ${cost}
                </button>`;
            }
            html += '</div></div>';
        }
        html += '</div>';
        this.showModal(`${ICONS.arrowUp} ${this._tr('upgradesTitle', { count: UPGRADES_DEF.length })}`, html);
    }

    showShop() {
        this._activeModal = 'shop';
        let html = `<div class="upgrades-topbar">
          <div class="modal-coins-banner">${ICONS.coin} ${this._tr('availableCoins')} <strong>${this.coins.toLocaleString()}</strong></div>
          <div class="modal-submeta">${this._tr('yourLevel')} <strong>${this.level}</strong> · ${this._tr('skinsOwned')} <strong>${this.unlockedSkins.length}/${SKINS_DEF.length}</strong></div>
        </div><div class="skin-grid">`;

        for (const skin of SKINS_DEF) {
            const owned = this.unlockedSkins.includes(skin.id);
            const equipped = this.equippedSkin === skin.id;
            const lvlOk = this.level >= skin.reqLvl;
            const canBuy = !owned && lvlOk && this.coins >= skin.cost;
            const loc = this._sec('skins', skin.id);
            const sName = loc.name || skin.name;
            const sDesc = loc.desc || skin.desc;

            html += `<div class="skin-card ${equipped ? 'equipped' : ''}">
              <div class="skin-head">
                <span class="skin-swatch" style="background:${skin.swatch}"></span>
                <div>
                  <div class="skin-name">${sName}</div>
                  <div class="skin-req">${this._tr('requiresLvl', { lvl: skin.reqLvl })}</div>
                </div>
              </div>
              <div class="upgrade-desc">${sDesc}</div>
              <div class="upgrade-foot">`;

            if (equipped) {
                html += `<div class="upgrade-max">${ICONS.check} ${this._tr('equippedTag')}</div>`;
            } else if (owned) {
                html += `<button class="upgrade-btn ready" onclick="window.game.buyOrEquipSkin('${skin.id}')">${ICONS.palette} ${this._tr('equipBtn')}</button>`;
            } else if (!lvlOk) {
                html += `<button class="upgrade-btn locked" disabled>${ICONS.lock} ${this._tr('unlocksAtLvl', { lvl: skin.reqLvl })}</button>`;
            } else {
                html += `<button class="upgrade-btn ${canBuy ? 'ready' : 'locked'}" onclick="window.game.buyOrEquipSkin('${skin.id}')">
                  ${canBuy ? ICONS.cart : ICONS.lock} ${this._tr('buyBtn')} — ${ICONS.coin} ${skin.cost}
                </button>`;
            }
            html += '</div></div>';
        }

        html += '</div>';
        this.showModal(`${ICONS.cart} ${this._tr('shopTitle')}`, html);
    }

    showModal(title, body) {
        document.getElementById('modal-title').innerHTML = title;
        document.getElementById('modal-body').innerHTML = body;
        document.getElementById('overlay').classList.remove('hidden');
    }

    closeModal() {
        this._activeModal = null;
        document.getElementById('overlay').classList.add('hidden');
    }

    saveGame() {
        const e = this.engine;
        const data = {
            coins: this.coins,
            xp: this.xp,
            level: this.level,
            xpToNext: this.xpToNext,
            energyBank: this.energyBank,
            unlockedSkins: this.unlockedSkins,
            equippedSkin: this.equippedSkin,
            upgradeLevels: this.upgradeLevels,
            contractsCompleted: this.contracts.completed,
            contractIndex: this.contracts.index,
            engine: {
                temperature: e.temperature,
                manifoldPressure: e.manifoldPressure,
                fuelMix: e.fuelMix,
                coolingFan: e.coolingFan,
                throttle: e.throttle,
                engineLoad: e.engineLoad,
                rpm: e.rpm,
                omega: e.omega,
                ignitionOn: e.ignitionOn,
                autoCooling: e.autoCooling
            }
        };
        try { localStorage.setItem('i4_engine_v1', JSON.stringify(data)); } catch {}
    }

    loadGame() {
        try {
            const raw = localStorage.getItem('i4_engine_v1');
            if (!raw) return;
            const data = JSON.parse(raw);

            this.coins = data.coins || 0;
            this.xp = data.xp || 0;
            this.level = data.level || 1;
            this.xpToNext = data.xpToNext || 100;
            this.energyBank = data.energyBank || 0;
            this.unlockedSkins = Array.isArray(data.unlockedSkins) ? data.unlockedSkins : ['aluminum'];
            this.equippedSkin = data.equippedSkin || 'aluminum';
            this.upgradeLevels = { ...this.upgradeLevels, ...(data.upgradeLevels || {}) };

            this.contracts.completed = data.contractsCompleted || [];
            this.contracts.index = data.contractIndex || 0;

            if (data.engine) {
                Object.assign(this.engine, data.engine);
                if (typeof data.engine.omega !== 'number' && typeof data.engine.rpm === 'number') {
                    this.engine.omega = (data.engine.rpm * Math.PI) / 30;
                }
            }
        } catch (err) {
            console.warn('Could not load save:', err);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => { new Game(); });
