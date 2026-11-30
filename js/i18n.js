const _TRANSLATIONS = {
    uk: {
        pageTitle: 'Бензиновий двигун I4 — Кімната керування',
        brandMain: 'БЕНЗИНОВИЙ I4',
        brandSub: 'ДИНОСТЕНД ТА ПУЛЬТ',
        contractBadge: 'КОНТРАКТ',
        endlessBadge: 'НЕСКІНЧЕННИЙ',
        engineMode: 'РЕЖИМ РОБОТИ',
        modeIdle: 'ХОЛОСТ.',
        modeCruise: 'КРЕЙСЕР',
        modeSport: 'ФОРСАЖ',
        modeEstop: 'СТОП',
        modePause: 'ПАУЗА',
        modeResume: 'ДАЛІ',
        levelLabel: 'РІВЕНЬ',
        coinsLabel: 'МОНЕТИ',
        soundOn: 'ЗВУК',
        soundOff: 'ТИША',
        soundTitle: 'Увімкнути / вимкнути звук',
        themeLight: 'СВІТЛА',
        themeDark: 'ТЕМНА',
        themeTitle: 'Перемкнути світлу / темну тему',
        langLabel: 'УКР',
        langTitle: 'Switch language / Змінити мову (УКР / ENG)',
        engineTemp: 'ТЕМПЕРАТУРА ДВИГУНА',
        operatingTempTitle: 'Робоча температура: 90°C',
        dangerThresholdTitle: 'Поріг перегріву',
        grpSystems: 'ЖИВЛЕННЯ І ОХОЛ.',
        grpThrottle: 'ДРОСЕЛЬ І СТЕНД',
        grpInstruments: 'ПРИЛАДИ',
        grpState: 'СТАН ДВИГУНА',
        grpTools: 'ІНСТРУМЕНТИ',
        autoOn: 'АВТО УВІМК',
        autoOff: 'АВТО ВИМК',
        lblMix: 'ПАЛИВНА СУМІШ',
        lblCooling: 'ОХОЛОДЖЕННЯ',
        lblIgnition: 'ЗАПАЛЮВАННЯ',
        lblThrottle: 'ДРОСЕЛЬ (ГАЗ)',
        lblLoad: 'НАВАНТАЖЕННЯ',
        ignBtnStart: 'ПУСК / ЗАПАЛ.',
        ignBtnStop: 'ЗАПАЛ. УВІМК',
        ignBtnCrank: 'СТАРТЕР...',
        ignOff: 'ВИМК',
        ignOn: 'УВІМК',
        ignCrank: 'ПУСК',
        outputLabel: 'ПОТУЖНІСТЬ',
        statTemp: 'ТЕМП',
        statTorque: 'МОМЕНТ',
        statAfr: 'СУМІШ',
        statPower: 'ПОТУЖН.',
        btnGuide: 'Довідник',
        btnGoals: 'Контракти',
        btnIndex: 'Індекс',
        btnUpgrades: 'Тюнінг',
        btnCash: 'У монети',
        btnShop: 'Крамниця',
        btnReset: 'Скинути прогрес',
        repairOverheat: 'ЗАМІНИТИ ПРОКЛАДКУ ГБЦ І ЗАПУСТИТИ',
        repairCylinder: 'ЗАМІНИТИ БЛОК ЦИЛІНДРІВ І ШАТУНИ',
        repairKnock: 'ВІДНОВИТИ ПОРШНІ ПІСЛЯ ДЕТОНАЦІЇ',
        repairEngine: 'КАПІТАЛЬНИЙ РЕМОНТ ДВИГУНА',
        gaugeBoost: 'ВПУСК / НАДДУВ',
        gaugeRpm: 'ОБЕРТИ',
        gaugePower: 'ПОТУЖНІСТЬ',
        unitBar: 'бар',
        unitRpm: 'об/хв',
        unitKw: 'кВт',
        unitNm: 'Н·м',
        lblRadiator: 'РАДІАТОР І ВЕНТИЛЯТОР',
        lblThrottleCanvas: 'ДРОСЕЛЬ',
        lblIntake: 'ВПУСК',
        lblHead: 'ГБЦ DOHC · 1-3-4-2',
        lblExhaustCanvas: 'ВИХЛОП 4-1',
        lblFlywheel: 'МАХОВИК І ДИНОСТЕНД',
        stateOff: 'Заглушений',
        stateOffInitDesc: 'Натисніть ПУСК або виберіть режим роботи',
        stateOffDesc: 'Запалювання вимкнено — натисніть ПУСК',
        stateCranking: 'Прокрутка стартером',
        stateCrankingDesc: 'Стартер розкручує колінвал до пуску...',
        stateWarming: 'Прогрів двигуна',
        stateWarmingDesc: 'Холодний старт — уникайте високих обертів',
        stateIdle: 'Холостий хід',
        stateIdleDesc: 'Рівна робота на холостих обертах',
        stateRunning: 'Робочий режим',
        stateRunningDesc: 'Усі 4 циліндри працюють стабільно',
        stateSport: 'Форсаж / Тяга',
        stateSportDesc: 'Високе навантаження та потужність на стенді',
        stateOverspeed: 'Відсічка / Перекрут!',
        stateOverspeedDesc: 'Небезпечні оберти — зменшіть дросель або додайте навантаження',
        stateStalled: 'Заглух під навантаженням!',
        stateStalledDesc: 'Момент гальмування перевищує тягу — зменшіть навантаження або відкрийте газ',
        stateKnock: 'Детонація в циліндрах!',
        stateKnockDesc: 'Надто бідна суміш під навантаженням — збагатіть паливо!',
        stateOverheating: 'Перегрів блоку!',
        stateOverheatingDesc: 'Підвищіть охолодження або зменшіть газ',
        stateCriticalStress: 'Критичне перевантаження!',
        stateCriticalStressDesc: 'Шатуни й циліндри на межі руйнування!',
        stateExplodedOverheat: 'ПРОБІЙ ГБЦ / ПЕРЕГРІВ!',
        stateExplodedOverheatDesc: 'Критичний перегрів закипʼятив охолодження й деформував головку блоку!',
        stateExplodedCylinder: 'ОБРИВ ШАТУНА (КУЛАК ДРУЖБИ)!',
        stateExplodedCylinderDesc: 'Надмірні оберти зруйнували циліндр №3 та пробили стінку блоку!',
        stateExplodedKnock: 'ПРОГАР ПОРШНЯ ВІД ДЕТОНАЦІЇ!',
        stateExplodedKnockDesc: 'Тривала детонація бідної суміші розплавила поршневу групу!',
        stateExplodedEngine: 'РУЙНУВАННЯ КШМ І МАХОВИКА!',
        stateExplodedEngineDesc: 'Критична вібрація на високих обертах розірвала маховик і колінвал!',
        bannerOverheatDesc: 'Увімкніть сильніше охолодження й стежте за температурою. Натисніть «Відновити» нижче!',
        bannerCylinderDesc: 'Перекрут вище червоної зони перевантажив шатуни й циліндр! Натисніть «Відновити» нижче.',
        bannerKnockDesc: 'Не їздіть на повному газу з надто бідною сумішшю (<35%)! Натисніть «Відновити» нижче.',
        bannerEngineDesc: 'Надмірні оберти й вібрація розірвали кривошипно-шатунний механізм! Натисніть «Відновити» нижче.',
        warnCylStress: 'РИЗИК ОБРИВУ ШАТУНА / ЦИЛІНДРА ({pct}%) — знизьте оберти!',
        warnOverstress: 'КРИТИЧНИЙ ЗНОС КШМ ({pct}%) — РИЗИК РУЙНУВАННЯ!',
        warnVibration: 'СИЛЬНА ВІБРАЦІЯ ({pct}%) — перевищено безпечні оберти',
        warnKnock: 'ДЕТОНАЦІЯ ({pct}%) — ЗБАГАТІТЬ СУМІШ АБО ЗМЕНШІТЬ НАВАНТАЖЕННЯ!',
        warnColdRev: 'ВИСОКІ ОБЕРТИ НА ХОЛОДНОМУ ДВИГУНІ — підвищений знос!',
        warnStalled: 'ДВИГУН ЗАГЛУХ ПІД НАВАНТАЖЕННЯМ!',
        warnNoFuel: 'ПАЛИВНА СУМІШ НА НУЛІ — двигун без пального!',
        warnCriticalTemp: 'КРИТИЧНИЙ ПЕРЕГРІВ — РИЗИК ПРОБОЮ ГБЦ!',
        warnOverboost: 'НАДМІРНИЙ НАДДУВ — високе навантаження на блок',
        tipRadTitle: 'Радіатор і помпа охолодження (клік +25%)',
        tipRadSub: 'Охолодження {cool}% · ТЕМП {temp}°C · Вентилятор {fan}% · Тепловідвід {qCool} кВт',
        tipThrottleTitle: 'Дросельна заслінка (клік +15%)',
        tipThrottleSub: 'Відкрито {pct}% · Витрата повітря {air} г/с · Тиск впуску {map} бар',
        tipIgnitionTitle: 'ГБЦ DOHC та система запалювання (клік — пуск/стоп)',
        tipIgnitionSub: 'Запалювання: {state} · Порядок роботи 1-3-4-2 · Фази ГРМ {vvt}',
        tipCylTitle: 'Блок 4 циліндрів (I4)',
        tipCylSub: 'Такт #{firing} · Знос циліндрів {cyl}% · Детонація {knock}% · ТЕМП {temp}°C',
        tipFuelTitle: 'Паливна рампа й форсунки',
        tipFuelSub: 'AFR {afr}:1 ({mixState}) · Витрата {fuel} г/с',
        tipTurboTitle: 'Турбокомпресор та інтеркулер',
        tipTurboSub: 'Наддув {boost} бар · Розкрутка {spool}%',
        tipExhaustTitle: 'Випускний колектор 4-1',
        tipExhaustSub: 'Темп. вихлопу (EGT) {egt}°C · Протитиск {bp} бар',
        tipDynoTitle: 'Маховик і вихровий диностенд',
        tipDynoSub: '{rpm} об/хв · {tq} Н·м · {kw} кВт · Навантаження {load}% · Цілісність {int}%',
        mixLean: 'Бідна',
        mixStoich: 'Стехіом.',
        mixRich: 'Багата',
        mixFlood: 'Перелив',
        contractDisplayTitle: 'Контракт #{id}: {title}',
        contractCleanFailed: ' (Був перегрів/детонація — скиньте газу!)',
        toastContractComplete: 'Контракт виконано! +{coins} монет, +{xp} XP',
        toastLevelUp: 'Новий рівень! Тепер у вас Рівень {level}!',
        toastNoCoins: 'Недостатньо монет!',
        toastUpgraded: '{name} покращено до рівня {lvl}!',
        toastEquipped: 'Встановлено оформлення: {name}!',
        toastReqLvl: 'Потрібен рівень {lvl}!',
        toastSkinBought: 'Придбано та встановлено {name}!',
        toastRepaired: 'Двигун повністю відремонтовано й зібрано!',
        toastCashedIn: 'Отримано {coins} монет з диностенду!',
        toastNoEnergy: 'Запустіть двигун під навантаженням, щоб накопичити монети!',
        confirmReset: 'Скинути ВЕСЬ прогрес? Цю дію неможливо скасувати!',
        perSecSuffix: '/с',
        guideTitle: 'ДОВІДНИК — Бензиновий двигун I4',
        guideHtml: `<h3>Як завести та керувати</h3>
<ol>
  <li>Увімкніть <strong>Запалювання / Пуск</strong> (або клікніть прямо по клапанній кришці на схемі) — стартер розкрутить колінвал, і двигун заведеться!</li>
  <li>Регулюйте <strong>Дросель (Газ)</strong> повзунком або кліком по дросельній заслінці, щоб додавати повітря й оберти.</li>
  <li>Балансуйте <strong>Паливну суміш (AFR)</strong>: 50% (14.7:1) — ідеальний баланс; 70–80% (~12.6:1) — максимальна потужність і холодніша камера; нижче 35% — бідна суміш, що викликає <strong>детонацію</strong>!</li>
  <li>Тримайте <strong>Температуру</strong> біля 90°C за допомогою <strong>Охолодження</strong> (вентилятор і помпа радіатора). Прогрівайте мотор перед великими обертами!</li>
  <li>Підвищуйте <strong>Навантаження диностенду</strong> (до 250%), щоб гальмувати двигун, піднімати крутний момент (Н·м) та знімати рекордні кіловати без перекруту.</li>
</ol>
<h3>Кнопки режимів</h3>
<ul>
  <li><strong>ХОЛОСТ. (I)</strong> — пуск двигуна, 15% газу, стабільні ~850 об/хв</li>
  <li><strong>КРЕЙСЕР (C)</strong> — оптимальний прогрітий хід (55% газу, 55% охолодження)</li>
  <li><strong>ФОРСАЖ (V)</strong> — бойова робота під високу потужність і збагачену суміш</li>
  <li><strong>СТОП (X)</strong> — миттєво вимикає запалювання, закриває дросель і вмикає обдув</li>
  <li><strong>ПАУЗА (P)</strong> — зупинити симуляцію</li>
</ul>
<h3>{warnIcon} Правила безпеки</h3>
<ul>
  <li>Тримайте <strong>оберти нижче {dangerRpm} об/хв</strong> — тривала робота в червоній зоні призведе до <strong>обриву шатуна (пробою циліндра)</strong> або руйнування маховика!</li>
  <li>Не крутіть до межі непрогрітий мотор (&lt;50°C) — холодний зазор губить циліндри вдвічі швидше.</li>
  <li>Уникайте <strong>бідної суміші (&lt;35%)</strong> під великим газом і навантаженням — <strong>детонація</strong> проплавить поршень!</li>
  <li>Якщо температура перевищить <strong>{maxTemp}°C</strong> — прогорить прокладка ГБЦ!</li>
</ul>
<h3>Тюнінг, турбіна та крамниця</h3>
<p>Заробляйте монети за контракти та безперервну роботу на диностенді. Купуйте <strong>Тюнінг</strong> (від кованих поршнів до турбонаддуву!) та стильні клапанні кришки у <strong>Крамниці</strong>.</p>`,
        contractsTitle: 'КОНТРАКТИ ДИНОСТЕНДУ',
        contractsSub: 'Виконано: {count} контрактів (після #10 відкривається нескінченний режим)',
        colContract: 'Контракт',
        colGoal: 'Ціль',
        colReward: 'Нагорода',
        colStatus: 'Статус',
        indexTitle: 'ДОВІДНИК ВУЗЛІВ I4',
        indexHtml: `<h3>Будова рядного 4-циліндрового двигуна</h3>
<dl>
  <dt>Блок і 4 циліндри (1-3-4-2)</dt><dd>Рядне розташування 4 циліндрів із класичним порядком спалахів 1–3–4–2. Колінвал має шатунні шийки під 180°, тож поршні 1 і 4 рухаються синхронно протилежно до 2 і 3.</dd>
  <dt>ГБЦ DOHC і розподілвали</dt><dd>Два верхні розподілвали обертаються рівно вдвічі повільніше за колінвал (1:2), керуючи впускними й випускними клапанами в 4 такти: Впуск, Стиск, Робочий хід, Випуск.</dd>
  <dt>Свічки запалювання</dt><dd>Подають іскру у верхній мертвій точці наприкінці такту стиску, запалюючи паливо-повітряну суміш.</dd>
  <dt>Дросельна заслінка</dt><dd>Дозує потік повітря у впускний колектор. На схемі обертається пропорційно до повзунка газу.</dd>
  <dt>Радіатор і водяна помпа</dt><dd>Прокачує антифриз водяною сорочкою блоку та охолоджує його зустрічним потоком вентилятора.</dd>
  <dt>Випуск 4-1 та турбіна</dt><dd>Відводить гарячі вихлопні гази. При встановленні тюнінгу турбіна використовує енергію вихлопу для нагнітання наддуву вище 1.0 бар!</dd>
  <dt>Вихровий диностенд</dt><dd>Навантажує маховик регульованим гальмівним моментом (10–250%), дозволяючи точно вимірювати потужність у кВт та Н·м.</dd>
</dl>
<h3>Ключові параметри</h3>
<dl>
  <dt>AFR (Склад суміші)</dt><dd>Співвідношення повітря до бензину. 14.7:1 — стехіометрія; 12.6:1 — максимальна тяга; &gt;16:1 — небезпечна детонація.</dd>
  <dt>Тиск у впуску (бар)</dt><dd>Атмосферний двигун: 0.25–1.00 бар (розрідження на холостих). З турбонаддувом: до 2.35 бар.</dd>
  <dt>Крутний момент (Н·м) і Потужність (кВт)</dt><dd>P (кВт) = Момент (Н·м) × ω (рад/с) / 1000.</dd>
</dl>`,
        upgradesTitle: 'ТЮНІНГ ТА АПГРЕЙДИ ({count} систем)',
        availableCoins: 'Доступно:',
        installedUpgrades: 'Встановлено тюнінгу:',
        maxedOut: 'МАКСИМУМ ({cur}/{max})',
        buyBtn: 'КУПИТИ',
        needCoinsBtn: 'МАЛО МОНЕТ',
        lvlWord: 'Рів.',
        shopTitle: 'КРАМНИЦЯ ОЗДОБЛЕННЯ I4',
        yourLevel: 'Рівень:',
        skinsOwned: 'Оформлень:',
        requiresLvl: 'Потрібен рівень {lvl}',
        equippedTag: 'ВСТАНОВЛЕНО',
        equipBtn: 'ВСТАНОВИТИ',
        unlocksAtLvl: 'ВІДКРИЄТЬСЯ НА РІВ. {lvl}',
        endlessContracts: {
            sustainTitle: 'Трековий заїзд {tier}',
            sustainDesc: 'Утримуйте {kw} кВт протягом {dur}с',
            powerTitle: 'Пікова віддача {tier}',
            powerDesc: 'Видайте {kw} кВт на диностенді',
            rpmTitle: 'Червона межа {tier}',
            rpmDesc: 'Розкрутіть двигун до {rpm} об/хв',
            loadTitle: 'Тяга під гальмом {tier}',
            loadDesc: 'Видайте {kw} кВт при навантаженні ≥140%',
            cleanTitle: 'Чистий дино-тест {tier}',
            cleanDesc: 'Досягніть {kw} кВт без перегріву й детонації'
        },
        contracts: {
            1: { title: 'Перший запуск', desc: 'Заведіть двигун вище 600 об/хв' },
            2: { title: 'Робоча температура', desc: 'Прогрійте двигун до 85°C' },
            3: { title: 'Перша тяга', desc: 'Згенеруйте 25 кВт на стенді' },
            4: { title: 'Швидкісна траса', desc: 'Утримуйте 45 кВт протягом 30 секунд' },
            5: { title: 'Високі оберти', desc: 'Розкрутіть колінвал до 5500 об/хв' },
            6: { title: 'Важкий диностенд', desc: 'Видайте 70 кВт при навантаженні ≥ 120%' },
            7: { title: 'Спорткар на стенді', desc: 'Досягніть потужності 110 кВт' },
            8: { title: 'Марафон Ле-Ману', desc: 'Утримуйте 90 кВт протягом 60 секунд' },
            9: { title: 'Бездоганна настройка', desc: 'Видайте 130 кВт без перегріву й детонації' },
            10: { title: 'Легенда тюнінгу', desc: 'Згенеруйте 160 кВт без перевищення червоної зони' }
        },
        upgradeCats: {
            Intake: 'Впуск і паливо',
            Cooling: 'Охолодження',
            Internals: 'Двигун і КШМ',
            Control: 'Електроніка',
            Economy: 'Економіка'
        },
        upgrades: {
            coldIntake: { name: 'Холодний впуск', desc: 'Збільшує наповнення циліндрів повітрям і тягу', effect: '+12% наповнення / рів.' },
            turbocharger: { name: 'Турбонаддув + Інтеркулер', desc: 'Встановлює турбіну, що піднімає тиск у впуску вище 1.0 бар', effect: '+0.45 бар наддуву / рів.' },
            fuelInjectors: { name: 'Спортивні форсунки', desc: 'Покращує розпилення пального й зменшує ризик детонації', effect: '-30% детонації, +5% моменту / рів.' },
            coolingRadiator: { name: 'Алюмінієвий радіатор', desc: 'Значно ефективніший відвід тепла від блоку', effect: '+25% потужності охолодження / рів.' },
            headGasket: { name: 'Посилена ГБЦ', desc: 'Витримує вищі температури без пробою прокладки', effect: '+10°C безпечної темп. / рів.' },
            forgedInternals: { name: 'Ковані поршні й шатуни', desc: 'Різко піднімає межу безпечних обертів і міцність циліндрів', effect: '+450 макс. об/хв, -28% зносу / рів.' },
            balancedCrank: { name: 'Балансований колінвал', desc: 'Глушить високооборотні вібрації КШМ та маховика', effect: '-25% вібрації / рів.' },
            dohcVvt: { name: 'Фазорегулятор VVT', desc: 'Швидший підхоп газу та краща тяга у всьому діапазоні', effect: '+15% відгуку, +8% моменту / рів.' },
            sportExhaust: { name: 'Прямоточний випуск 4-2-1', desc: 'Зменшує опір вихлопу й додає потужності', effect: '+8% потужності / рів.' },
            oilCooler: { name: 'Масляний радіатор', desc: 'Зменшує механічне тертя та знос на холодну', effect: '-22% тертя й зносу / рів.' },
            autoCooling: { name: 'Електронний ЕБУ', desc: 'Автоматично підтримує 90°C і керує вентилятором', effect: 'Відкриває АВТО-охолодження' },
            alternator: { name: 'Потужний генератор', desc: 'Генерує пасивні монети під час роботи й підсилює вивід', effect: '+25% доходу і пасивні монети / рів.' }
        },
        skins: {
            aluminum: { name: 'Заводський алюміній', desc: 'Чисте лиття алюмінієвого блоку та графітова кришка ГБЦ' },
            redtop: { name: 'Red Top Sport', desc: 'Культова текстурована червона кришка ГБЦ і бронзові шестерні' },
            cobalt: { name: 'Кобальтовий спорт', desc: 'Анодована синя кришка клапанів і фрезерована алюмінієва голова' },
            goldspec: { name: 'Золотий Motorsport', desc: 'Чемпіонське матове золото та темно-графітовий спортивний блок' },
            carbon: { name: 'Карбон і неон', desc: 'Чорне керамічне покриття, неон-ціанові шківи та червоний силікон' }
        }
    },
    en: {
        pageTitle: 'Gasoline I4 Engine — Control Room',
        brandMain: 'GASOLINE I4',
        brandSub: 'DYNO & CONTROL ROOM',
        contractBadge: 'CONTRACT',
        endlessBadge: 'ENDLESS',
        engineMode: 'ENGINE MODE',
        modeIdle: 'IDLE',
        modeCruise: 'CRUISE',
        modeSport: 'SPORT',
        modeEstop: 'E-STOP',
        modePause: 'PAUSE',
        modeResume: 'RESUME',
        levelLabel: 'LEVEL',
        coinsLabel: 'COINS',
        soundOn: 'SOUND',
        soundOff: 'MUTED',
        soundTitle: 'Toggle Engine Sound',
        themeLight: 'LIGHT',
        themeDark: 'DARK',
        themeTitle: 'Switch Light / Dark theme',
        langLabel: 'ENG',
        langTitle: 'Switch language / Змінити мову (УКР / ENG)',
        engineTemp: 'ENGINE TEMPERATURE',
        operatingTempTitle: 'Operating temperature: 90°C',
        dangerThresholdTitle: 'Overheat threshold',
        grpSystems: 'FUEL & COOLING',
        grpThrottle: 'THROTTLE & DYNO',
        grpInstruments: 'INSTRUMENTS',
        grpState: 'ENGINE STATE',
        grpTools: 'TOOLS',
        autoOn: 'AUTO ON',
        autoOff: 'AUTO OFF',
        lblMix: 'FUEL MIXTURE',
        lblCooling: 'COOLING FAN',
        lblIgnition: 'IGNITION',
        lblThrottle: 'THROTTLE',
        lblLoad: 'DYNO LOAD',
        ignBtnStart: 'START / IGN.',
        ignBtnStop: 'IGNITION ON',
        ignBtnCrank: 'CRANKING...',
        ignOff: 'OFF',
        ignOn: 'ON',
        ignCrank: 'START',
        outputLabel: 'OUTPUT',
        statTemp: 'TEMP',
        statTorque: 'TORQUE',
        statAfr: 'AFR MIX',
        statPower: 'POWER',
        btnGuide: 'Guide',
        btnGoals: 'Contracts',
        btnIndex: 'Index',
        btnUpgrades: 'Upgrades',
        btnCash: 'Cash In',
        btnShop: 'Shop',
        btnReset: 'Reset Progress',
        repairOverheat: 'REBUILD HEAD GASKET & RESTART',
        repairCylinder: 'REPLACE CYLINDER BLOCK & RODS',
        repairKnock: 'REPLACE MELTED PISTONS & RESTART',
        repairEngine: 'FULL ENGINE OVERHAUL & RESTART',
        gaugeBoost: 'INTAKE / BOOST',
        gaugeRpm: 'ENGINE RPM',
        gaugePower: 'POWER',
        unitBar: 'bar',
        unitRpm: 'rpm',
        unitKw: 'kW',
        unitNm: 'N·m',
        lblRadiator: 'RADIATOR & FAN',
        lblThrottleCanvas: 'THROTTLE',
        lblIntake: 'INTAKE',
        lblHead: 'DOHC HEAD · 1-3-4-2',
        lblExhaustCanvas: 'EXHAUST 4-1',
        lblFlywheel: 'FLYWHEEL & DYNO',
        stateOff: 'Engine Off',
        stateOffInitDesc: 'Press START or choose an operating mode',
        stateOffDesc: 'Ignition off — press START to crank',
        stateCranking: 'Cranking Starter',
        stateCrankingDesc: 'Starter motor spinning crankshaft...',
        stateWarming: 'Warming Up',
        stateWarmingDesc: 'Cold engine — avoid revving high yet',
        stateIdle: 'Idling',
        stateIdleDesc: 'Smooth four-stroke idle',
        stateRunning: 'Running',
        stateRunningDesc: 'All 4 cylinders firing cleanly',
        stateSport: 'High Power Pull',
        stateSportDesc: 'Heavy dyno pull at high output',
        stateOverspeed: 'Redline Overspeed!',
        stateOverspeedDesc: 'Dangerous RPM — lower throttle or add dyno load',
        stateStalled: 'Stalled Under Load!',
        stateStalledDesc: 'Dyno load exceeds engine torque — cut load or add throttle',
        stateKnock: 'Cylinder Knock!',
        stateKnockDesc: 'Mixture too lean under load — richen fuel mix!',
        stateOverheating: 'Overheating!',
        stateOverheatingDesc: 'Increase cooling fan/pump or ease off throttle',
        stateCriticalStress: 'Critical Stress!',
        stateCriticalStressDesc: 'Connecting rods & cylinders near shattering!',
        stateExplodedOverheat: 'HEAD GASKET BLOWN!',
        stateExplodedOverheatDesc: 'Extreme overheat boiled coolant and warped the cylinder head!',
        stateExplodedCylinder: 'THROWN ROD / CYLINDER SHATTERED!',
        stateExplodedCylinderDesc: 'Excessive RPM snapped rod #3 and punched through the block wall!',
        stateExplodedKnock: 'PISTON MELTDOWN (KNOCK)!',
        stateExplodedKnockDesc: 'Severe lean detonation burned through the piston crown!',
        stateExplodedEngine: 'CRANK & FLYWHEEL SHATTERED!',
        stateExplodedEngineDesc: 'Extreme overspeed vibration tore the rotating assembly apart!',
        bannerOverheatDesc: 'Keep coolant near 90°C with the Cooling Fan slider. Click Rebuild below!',
        bannerCylinderDesc: 'Exceeding redline overloaded piston rods and shattered Cylinder #3! Click Rebuild below.',
        bannerKnockDesc: 'Never run high throttle/load with lean fuel (<35%)! Click Rebuild below.',
        bannerEngineDesc: 'Sustained overspeed vibration shattered the flywheel & crank! Click Rebuild below.',
        warnCylStress: 'ROD / CYLINDER OVERSTRESS ({pct}%) — REDUCE RPM!',
        warnOverstress: 'CRANK OVERSTRESS ({pct}%) — SHATTER RISK!',
        warnVibration: 'SEVERE VIBRATION ({pct}%) — reduce RPM',
        warnKnock: 'ENGINE KNOCK ({pct}%) — RICHEN MIX OR CUT LOAD!',
        warnColdRev: 'HIGH RPM ON COLD ENGINE — accelerated cylinder wear!',
        warnStalled: 'ENGINE STALLED UNDER HEAVY DYNO LOAD!',
        warnNoFuel: 'FUEL MIX AT ZERO — no fuel supplied!',
        warnCriticalTemp: 'CRITICAL OVERHEAT — HEAD GASKET RISK!',
        warnOverboost: 'HIGH BOOST PRESSURE — heavy cylinder stress',
        tipRadTitle: 'Radiator & Water Pump (Click +25%)',
        tipRadSub: 'Cooling {cool}% · Coolant {temp}°C · Fan {fan}% · Heat rejection {qCool} kW',
        tipThrottleTitle: 'Throttle Body (Click +15%)',
        tipThrottleSub: '{pct}% open · Airflow {air} g/s · Manifold {map} bar',
        tipIgnitionTitle: 'DOHC Valve Cover & Ignition (Click Start/Stop)',
        tipIgnitionSub: 'Ignition: {state} · Firing order 1-3-4-2 · Cam sync {vvt}',
        tipCylTitle: 'Inline-4 Cylinder Block',
        tipCylSub: 'Active cyl #{firing} · Cylinder wear {cyl}% · Knock {knock}% · Temp {temp}°C',
        tipFuelTitle: 'Fuel Rail & Injectors',
        tipFuelSub: 'AFR {afr}:1 ({mixState}) · Fuel flow {fuel} g/s',
        tipTurboTitle: 'Turbocharger & Intercooler',
        tipTurboSub: 'Boost {boost} bar · Spool {spool}%',
        tipExhaustTitle: '4-into-1 Exhaust Header',
        tipExhaustSub: 'Exhaust Gas Temp (EGT) {egt}°C · Backpressure {bp} bar',
        tipDynoTitle: 'Flywheel & Eddy-Current Dyno',
        tipDynoSub: '{rpm} RPM · {tq} N·m · {kw} kW · Load {load}% · Integrity {int}%',
        mixLean: 'Lean',
        mixStoich: 'Stoich',
        mixRich: 'Rich',
        mixFlood: 'Over-rich',
        contractDisplayTitle: 'Contract #{id}: {title}',
        contractCleanFailed: ' (Temp/knock limit tripped - ease off)',
        toastContractComplete: 'Contract complete! +{coins} coins, +{xp} XP',
        toastLevelUp: 'Level Up! You are now Level {level}!',
        toastNoCoins: 'Not enough coins!',
        toastUpgraded: '{name} upgraded to Lvl {lvl}!',
        toastEquipped: 'Equipped finish: {name}!',
        toastReqLvl: 'Requires Level {lvl}!',
        toastSkinBought: 'Unlocked & equipped {name}!',
        toastRepaired: 'Engine rebuilt and ready to fire up!',
        toastCashedIn: 'Cashed in {coins} coins from dyno output!',
        toastNoEnergy: 'Run the engine under load to charge Cash In bank!',
        confirmReset: 'Reset ALL progress? This cannot be undone!',
        perSecSuffix: '/s',
        guideTitle: 'GUIDE — Inline-4 Engine Control',
        guideHtml: `<h3>Getting Started</h3>
<ol>
  <li>Click <strong>Start / Ignition</strong> (or click directly on the DOHC valve cover) to crank the starter and fire up all 4 cylinders.</li>
  <li>Adjust <strong>Throttle</strong> (slider or click the throttle butterfly) to feed air and raise RPM.</li>
  <li>Tune <strong>Fuel Mixture (AFR)</strong>: 50% (14.7:1) is ideal stoich; 70–80% (~12.6:1) makes peak power &amp; cooler combustion; below 35% runs lean and triggers <strong>detonation knock</strong>!</li>
  <li>Hold engine temperature near <strong>90°C</strong> using the <strong>Cooling Fan</strong> slider. Let it warm up before heavy redline pulls!</li>
  <li>Increase <strong>Dyno Load</strong> (up to 250%) to apply braking torque, prevent overspeed, and extract maximum kW!</li>
</ol>
<h3>Mode Buttons</h3>
<ul>
  <li><strong>IDLE (I)</strong> — cranks engine, 15% throttle, smooth ~850 RPM idle</li>
  <li><strong>CRUISE (C)</strong> — balanced warmed cruise (55% throttle, 55% cooling)</li>
  <li><strong>SPORT (V)</strong> — high-throttle rich performance pull</li>
  <li><strong>E-STOP (X)</strong> — cuts ignition, closes throttle, max cooling fan</li>
  <li><strong>PAUSE (P)</strong> — freeze simulation</li>
</ul>
<h3>{warnIcon} Safety Rules</h3>
<ul>
  <li>Keep <strong>RPM below {dangerRpm}</strong> — redline overspeed overloads connecting rods and can <strong>throw a rod / shatter Cylinder #3</strong> or explode the flywheel!</li>
  <li>Avoid revving hard when cold (&lt;50°C) — cold tolerances double cylinder wear.</li>
  <li>Avoid <strong>lean mix (&lt;35%)</strong> under heavy load — knock will melt a piston!</li>
  <li>Keep coolant below <strong>{maxTemp}°C</strong> to avoid blowing the head gasket!</li>
</ul>
<h3>Upgrades, Turbo &amp; Liveries</h3>
<p>Complete dyno contracts for coins &amp; XP. Install forged internals, twin-cam VVT, or a <strong>Turbocharger</strong> in <strong>Upgrades</strong>, and customize valve covers in the <strong>Shop</strong>.</p>`,
        contractsTitle: 'DYNO CONTRACTS',
        contractsSub: 'Completed: {count} contracts (Endless mode unlocks after #10)',
        colContract: 'Contract',
        colGoal: 'Goal',
        colReward: 'Reward',
        colStatus: 'Status',
        indexTitle: 'I4 ENGINE INDEX',
        indexHtml: `<h3>Inline-4 Architecture</h3>
<dl>
  <dt>4-Cylinder Block (1-3-4-2)</dt><dd>Four pistons in a row with a 180° flat-plane crank. Pistons 1 &amp; 4 move opposite 2 &amp; 3 with 1-3-4-2 four-stroke ignition.</dd>
  <dt>DOHC Head &amp; Camshafts</dt><dd>Twin overhead camshafts spin at half crank speed (1:2) to actuate intake &amp; exhaust valves across all 4 strokes.</dd>
  <dt>Spark Plugs</dt><dd>Fire at Top Dead Center on compression, igniting the compressed fuel-air mixture.</dd>
  <dt>Throttle Body</dt><dd>Controls intake manifold airflow. Butterfly angle animates directly with throttle %.</dd>
  <dt>Radiator &amp; Water Pump</dt><dd>Circulates coolant through the block water jackets to hold ~90°C operating temperature.</dd>
  <dt>4-into-1 Exhaust &amp; Turbo</dt><dd>Channels exhaust pulses out. Purchasing the Turbocharger upgrade adds a spinning turbo &amp; boost above 1.0 bar!</dd>
  <dt>Eddy-Current Dyno</dt><dd>Applies 10–250% braking torque to measure real power in kW and torque in N·m.</dd>
</dl>
<h3>Key Measurements</h3>
<dl>
  <dt>AFR (Air-Fuel Ratio)</dt><dd>14.7:1 stoichiometric, 12.6:1 rich peak power, &gt;16:1 lean knock hazard.</dd>
  <dt>Manifold / Boost (bar)</dt><dd>0.25–1.00 bar naturally aspirated; up to 2.35 bar with Turbocharger upgrades.</dd>
  <dt>Torque (N·m) &amp; Power (kW)</dt><dd>P (kW) = Torque (N·m) × ω (rad/s) / 1000.</dd>
</dl>`,
        upgradesTitle: 'PERFORMANCE UPGRADES ({count} Systems)',
        availableCoins: 'Available:',
        installedUpgrades: 'Upgrades Installed:',
        maxedOut: 'MAXED OUT ({cur}/{max})',
        buyBtn: 'BUY',
        needCoinsBtn: 'NEED COINS',
        lvlWord: 'Lvl',
        shopTitle: 'VALVE COVER & BLOCK SHOP',
        yourLevel: 'Level:',
        skinsOwned: 'Skins Owned:',
        requiresLvl: 'Requires Level {lvl}',
        equippedTag: 'EQUIPPED',
        equipBtn: 'EQUIP FINISH',
        unlocksAtLvl: 'UNLOCKS AT LVL {lvl}',
        endlessContracts: {
            sustainTitle: 'Track Endurance {tier}',
            sustainDesc: 'Hold {kw} kW for {dur}s',
            powerTitle: 'Peak Dyno Surge {tier}',
            powerDesc: 'Generate {kw} kW on the dyno',
            rpmTitle: 'Redline Sprint {tier}',
            rpmDesc: 'Spin engine up to {rpm} RPM',
            loadTitle: 'Heavy Brake Pull {tier}',
            loadDesc: 'Generate {kw} kW at ≥140% dyno load',
            cleanTitle: 'Clean Tuning Run {tier}',
            cleanDesc: 'Hit {kw} kW with no overheat or knock'
        },
        contracts: {
            1: { title: 'First Ignition', desc: 'Fire up engine above 600 RPM' },
            2: { title: 'Operating Temp', desc: 'Warm the engine up to 85°C' },
            3: { title: 'First Dyno Pull', desc: 'Generate 25 kW of power' },
            4: { title: 'Highway Cruise', desc: 'Hold 45 kW for 30 seconds' },
            5: { title: 'Rev It Up', desc: 'Reach 5500 RPM crankshaft speed' },
            6: { title: 'Heavy Dyno Load', desc: 'Generate 70 kW at ≥ 120% load' },
            7: { title: 'Dyno Beast', desc: 'Generate 110 kW of power' },
            8: { title: 'Le Mans Endurance', desc: 'Hold 90 kW for 60 seconds' },
            9: { title: 'Zero Knock Tune', desc: 'Hit 130 kW without overheat or knock' },
            10: { title: 'Master Tuner', desc: 'Generate 160 kW safely under limits' }
        },
        upgradeCats: {
            Intake: 'Intake & Fuel',
            Cooling: 'Cooling',
            Internals: 'Engine & Crank',
            Control: 'Electronics',
            Economy: 'Economy'
        },
        upgrades: {
            coldIntake: { name: 'Cold Air Intake', desc: 'Improves volumetric airflow into all 4 cylinders', effect: '+12% airflow / lvl' },
            turbocharger: { name: 'Turbo + Intercooler', desc: 'Installs exhaust-driven turbo boosting intake above 1.0 bar', effect: '+0.45 bar boost / lvl' },
            fuelInjectors: { name: 'Performance Injectors', desc: 'Precision fueling reduces lean knock and adds rich torque', effect: '-30% knock, +5% torque / lvl' },
            coolingRadiator: { name: 'Aluminum Radiator', desc: 'Substantially increases block heat rejection capacity', effect: '+25% cooling rate / lvl' },
            headGasket: { name: 'MLS Head Gasket', desc: 'Raises safe operating temperature ceiling', effect: '+10°C max safe temp / lvl' },
            forgedInternals: { name: 'Forged Pistons & Rods', desc: 'Raises safe redline RPM and cylinder strength dramatically', effect: '+450 safe RPM, -28% wear / lvl' },
            balancedCrank: { name: 'Balanced Crankshaft', desc: 'Damps high-RPM harmonic vibrations on crank and flywheel', effect: '-25% vibration / lvl' },
            dohcVvt: { name: 'DOHC VVT Cam Gears', desc: 'Faster throttle response and stronger top-end torque', effect: '+15% response, +8% torque / lvl' },
            sportExhaust: { name: '4-2-1 Sport Header', desc: 'Cuts exhaust backpressure for extra power', effect: '+8% power output / lvl' },
            oilCooler: { name: 'Oil Cooler Kit', desc: 'Lowers internal friction and cold-rev bearing wear', effect: '-22% friction & wear / lvl' },
            autoCooling: { name: 'ECU Fan Controller', desc: 'Automatically regulates cooling fan to hold optimal 90°C', effect: 'Unlocks Auto Cooling' },
            alternator: { name: 'High-Output Alternator', desc: 'Generates passive coins while running & boosts Cash In', effect: '+25% Cash In & passive coins / lvl' }
        },
        skins: {
            aluminum: { name: 'Factory Aluminum', desc: 'Clean cast aluminum block with charcoal DOHC cover' },
            redtop: { name: 'Red Top Sport', desc: 'Iconic wrinkle-red DOHC valve cover with bronze cam gears' },
            cobalt: { name: 'Cobalt Racing', desc: 'Anodized metallic blue cover with billet silver head' },
            goldspec: { name: 'Championship Gold', desc: 'Satin motorsport gold cover and dark titanium block' },
            carbon: { name: 'Carbon & Neon', desc: 'Ceramic stealth black block with cyan gears and red hoses' }
        }
    }
};

const I18N = {
    lang: (function () {
        try {
            const saved = localStorage.getItem('i4_engine_lang');
            if (saved === 'en' || saved === 'uk') return saved;
        } catch {}
        return 'uk';
    })(),
    setLang(next) {
        this.lang = next === 'en' ? 'en' : 'uk';
        try { localStorage.setItem('i4_engine_lang', this.lang); } catch {}
        if (typeof document !== 'undefined' && document.documentElement) {
            document.documentElement.lang = this.lang;
        }
        return this.lang;
    },
    toggle() {
        return this.setLang(this.lang === 'uk' ? 'en' : 'uk');
    },
    t(key, vars) {
        const dict = _TRANSLATIONS[this.lang] || _TRANSLATIONS.uk;
        let str = dict[key];
        if (str === undefined) str = _TRANSLATIONS.en[key];
        if (str === undefined) return key;
        if (vars && typeof str === 'string') {
            for (const [k, v] of Object.entries(vars)) {
                str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(v));
            }
        }
        return str;
    },
    section(sec, id) {
        const dict = _TRANSLATIONS[this.lang] || _TRANSLATIONS.uk;
        const fallback = _TRANSLATIONS.en[sec]?.[id] || {};
        return dict[sec]?.[id] || fallback;
    }
};

(function () {
    if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.lang = I18N.lang;
    }
})();
