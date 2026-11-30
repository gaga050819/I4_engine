const CONTRACT_DEFS = [
    { id: 1, title: 'First Ignition', desc: 'Fire up engine above 600 RPM', type: 'rpm', target: 600, reward: { coins: 50, xp: 20 } },
    { id: 2, title: 'Operating Temp', desc: 'Warm the engine up to 85°C', type: 'temperature', target: 85, reward: { coins: 80, xp: 35 } },
    { id: 3, title: 'First Dyno Pull', desc: 'Generate 25 kW of power', type: 'power', target: 25, reward: { coins: 120, xp: 55 } },
    { id: 4, title: 'Highway Cruise', desc: 'Hold 45 kW for 30 seconds', type: 'sustain', target: 45, duration: 30, reward: { coins: 220, xp: 100 } },
    { id: 5, title: 'Rev It Up', desc: 'Reach 5500 RPM crankshaft speed', type: 'rpm', target: 5500, reward: { coins: 350, xp: 160 } },
    { id: 6, title: 'Heavy Dyno Load', desc: 'Generate 70 kW at >= 120% load', type: 'power_load', target: 70, minLoad: 120, reward: { coins: 500, xp: 240 } },
    { id: 7, title: 'Dyno Beast', desc: 'Generate 110 kW of power', type: 'power', target: 110, reward: { coins: 750, xp: 360 } },
    { id: 8, title: 'Le Mans Endurance', desc: 'Hold 90 kW for 60 seconds', type: 'sustain', target: 90, duration: 60, reward: { coins: 1400, xp: 700 } },
    { id: 9, title: 'Zero Knock Tune', desc: 'Hit 130 kW without overheat or knock', type: 'power_clean', target: 130, reward: { coins: 2200, xp: 1100 } },
    { id: 10, title: 'Master Tuner', desc: 'Generate 160 kW safely under limits', type: 'power_clean', target: 160, reward: { coins: 4000, xp: 2500 } }
];

class ContractManager {
    constructor() {
        this.defs = CONTRACT_DEFS;
        this.completed = [];
        this.index = 0;
        this._progress = 0;
        this._timeHeld = 0;
        this._dirtyTripped = false;
    }

    _tr(key, vars) {
        return typeof I18N !== 'undefined' ? I18N.t(key, vars) : key;
    }

    _localizeDef(def) {
        if (!def) return def;
        if (def.endless && def._tpl) {
            return {
                ...def,
                title: this._tr(`endlessContracts.${def._tpl}Title`, def._vars),
                desc: this._tr(`endlessContracts.${def._tpl}Desc`, def._vars)
            };
        }
        const loc = typeof I18N !== 'undefined' ? I18N.section('contracts', def.id) : null;
        return loc && loc.title ? { ...def, title: loc.title, desc: loc.desc } : def;
    }

    getLocalizedDefs() {
        return this.defs.map(d => this._localizeDef(d));
    }

    _genEndless(id) {
        const tier = id - this.defs.length;
        const kinds = ['sustain', 'power', 'rpm', 'load', 'clean'];
        const kind = kinds[(tier - 1) % kinds.length];
        const coins = Math.round(2500 * Math.pow(1.18, Math.min(18, tier)));
        const xp = Math.round(1300 * Math.pow(1.16, Math.min(18, tier)));

        let base;
        switch (kind) {
            case 'sustain': {
                const kw = Math.min(280, Math.round(105 + tier * 12));
                const dur = Math.min(150, 35 + (tier % 4) * 20);
                base = { id, _tpl: 'sustain', _vars: { tier, kw, dur }, type: 'sustain', target: kw, duration: dur, reward: { coins, xp }, endless: true };
                break;
            }
            case 'power': {
                const kw = Math.min(340, Math.round(145 + tier * 15));
                base = { id, _tpl: 'power', _vars: { tier, kw }, type: 'power', target: kw, reward: { coins, xp }, endless: true };
                break;
            }
            case 'rpm': {
                const rpm = Math.min(8200, Math.round(6200 + tier * 160));
                base = { id, _tpl: 'rpm', _vars: { tier, rpm }, type: 'rpm', target: rpm, reward: { coins, xp }, endless: true };
                break;
            }
            case 'load': {
                const kw = Math.min(300, Math.round(125 + tier * 14));
                base = { id, _tpl: 'load', _vars: { tier, kw }, type: 'power_load', target: kw, minLoad: 140, reward: { coins, xp }, endless: true };
                break;
            }
            default: {
                const kw = Math.min(310, Math.round(135 + tier * 14));
                base = { id, _tpl: 'clean', _vars: { tier, kw }, type: 'power_clean', target: kw, reward: { coins: Math.round(coins * 1.2), xp: Math.round(xp * 1.2) }, endless: true };
                break;
            }
        }
        return this._localizeDef(base);
    }

    get current() {
        if (this.index < this.defs.length) return this._localizeDef(this.defs[this.index]);
        return this._genEndless(this.index + 1);
    }

    update(engine, dt) {
        const c = this.current;
        if (!c) return null;

        let progress = 0;
        let complete = false;

        switch (c.type) {
            case 'temperature':
                progress = Math.min(1, engine.temperature / c.target);
                complete = engine.temperature >= c.target;
                break;
            case 'rpm':
                progress = Math.min(1, engine.rpm / c.target);
                complete = engine.rpm >= c.target;
                break;
            case 'power':
                progress = Math.min(1, engine.power / c.target);
                complete = engine.power >= c.target;
                break;
            case 'power_load': {
                const loadOk = engine.engineLoad >= (c.minLoad || 120);
                progress = Math.min(0.99, (engine.power / c.target) * (loadOk ? 1 : 0.65));
                if (loadOk && engine.power >= c.target) {
                    progress = 1;
                    complete = true;
                }
                break;
            }
            case 'sustain':
                if (engine.power >= c.target) {
                    this._timeHeld += dt;
                } else {
                    this._timeHeld = Math.max(0, this._timeHeld - dt * 0.4);
                }
                progress = Math.min(1, this._timeHeld / c.duration);
                complete = this._timeHeld >= c.duration;
                break;
            case 'power_clean':
                if (engine.temperature > engine.maxTemp - 10 || engine.knockIntensity > 0.45 || engine.rpm > engine.dangerRpm + 200) {
                    this._dirtyTripped = true;
                } else if (engine.throttle < 20 && engine.temperature < engine.maxTemp - 20) {
                    this._dirtyTripped = false;
                }
                if (engine.power >= c.target && !this._dirtyTripped) {
                    complete = true;
                    progress = 1;
                } else {
                    progress = Math.min(0.99, (engine.power / c.target) * (this._dirtyTripped ? 0.4 : 1));
                }
                break;
        }

        this._progress = progress;

        if (complete) {
            const reward = { ...c.reward };
            this.completed.push(c.id);
            this.index++;
            this._progress = 0;
            this._timeHeld = 0;
            this._dirtyTripped = false;
            return reward;
        }
        return null;
    }

    getDisplay(engine) {
        const c = this.current;
        const unitRpm = this._tr('unitRpm');
        const unitKw = this._tr('unitKw');
        let progressText = '';
        switch (c.type) {
            case 'temperature': progressText = `${engine.tempDisplay}°C / ${c.target}°C`; break;
            case 'rpm': progressText = `${engine.rpmDisplay} / ${c.target} ${unitRpm}`; break;
            case 'power': progressText = `${engine.powerDisplay} / ${c.target} ${unitKw}`; break;
            case 'power_load': progressText = `${engine.powerDisplay} / ${c.target} ${unitKw} (${Math.round(engine.engineLoad)}%)`; break;
            case 'sustain': progressText = `${Math.floor(this._timeHeld)}s / ${c.duration}s (${engine.powerDisplay} ${unitKw})`; break;
            case 'power_clean': progressText = `${engine.powerDisplay} / ${c.target} ${unitKw}${this._dirtyTripped ? this._tr('contractCleanFailed') : ''}`; break;
        }

        return {
            id: c.id,
            rawTitle: c.title,
            title: this._tr('contractDisplayTitle', { id: c.id, title: c.title }),
            desc: c.desc,
            progress: this._progress,
            progressText,
            allDone: this.completed.length >= this.defs.length,
            endless: !!c.endless
        };
    }
}
