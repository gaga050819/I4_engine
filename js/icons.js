const _ICONS = {
    gear: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 15.5A3.5 3.5 0 1 1 15.5 12 3.5 3.5 0 0 1 12 15.5Zm7.43-2.53c.04-.32.07-.65.07-.97s-.03-.66-.07-.98l2.1-1.65a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.07 7.07 0 0 0-1.69-.98l-.38-2.65A.49.49 0 0 0 14 2h-4a.49.49 0 0 0-.49.42l-.38 2.65a7.07 7.07 0 0 0-1.69.98l-2.49-1a.5.5 0 0 0-.61.22l-2 3.46a.49.49 0 0 0 .12.64l2.1 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.1 1.65a.5.5 0 0 0-.12.64l2 3.46a.5.5 0 0 0 .61.22l2.49-1c.52.4 1.09.72 1.69.98l.38 2.65a.49.49 0 0 0 .49.42h4c.24 0 .44-.17.49-.42l.38-2.65a7.07 7.07 0 0 0 1.69-.98l2.49 1a.5.5 0 0 0 .61-.22l2-3.46a.49.49 0 0 0-.12-.64Z"/></svg>',
    power: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M13 3h-2v10h2V3Zm4.83 2.17l-1.42 1.42A6.92 6.92 0 0 1 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7a6.92 6.92 0 0 1 2.59-5.41L6.17 5.17A8.93 8.93 0 0 0 3 12a9 9 0 1 0 18 0 8.93 8.93 0 0 0-3.17-6.83Z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M8 5v14l11-7Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M6 19h4V5H6v14Zm8-14v14h4V5h-4Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-5a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0V3a1 1 0 0 1 1-1Zm0 17a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1ZM5.64 5.64a1 1 0 0 1 1.41 0l.71.71a1 1 0 0 1-1.41 1.41l-.71-.71a1 1 0 0 1 0-1.41Zm12.02 12.02a1 1 0 0 1 1.41 0l.71.71a1 1 0 0 1-1.41 1.41l-.71-.71a1 1 0 0 1 0-1.41ZM2 12a1 1 0 0 1 1-1h1a1 1 0 0 1 0 2H3a1 1 0 0 1-1-1Zm17 0a1 1 0 0 1 1-1h1a1 1 0 0 1 0 2h-1a1 1 0 0 1-1-1ZM5.64 18.36a1 1 0 0 1 0-1.41l.71-.71a1 1 0 0 1 1.41 1.41l-.71.71a1 1 0 0 1-1.41 0Zm12.02-12.02a1 1 0 0 1 0-1.41l.71-.71a1 1 0 0 1 1.41 1.41l-.71.71a1 1 0 0 1-1.41 0Z"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12.05 3a9 9 0 1 0 8.49 12A7 7 0 0 1 12.05 3Z"/></svg>',
    volumeOn: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8.77v6.46A4.49 4.49 0 0 0 16.5 12ZM14 3.23v2.06a6.51 6.51 0 0 1 0 13.42v2.06A8.51 8.51 0 0 0 14 3.23Z"/></svg>',
    volumeOff: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M16.5 12A4.5 4.5 0 0 0 14 8.77v2.06l2.45 2.45c.03-.09.05-.18.05-.28Zm2.5 0a6.84 6.84 0 0 1-.54 2.64L19.9 16.1A8.77 8.77 0 0 0 21 12a8.51 8.51 0 0 0-7-8.77v2.06c2.89.86 5 3.54 5 6.71ZM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.42 8.42 0 0 0 3.58-1.77L19.73 21 21 19.73l-9-9L4.27 3ZM12 4l-2.09 2.09L12 8.18V4Z"/></svg>',
    warning: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z"/></svg>',
    coin: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M19 5h-2V3H7v2H5a2 2 0 0 0-2 2v1a5 5 0 0 0 4.43 4.96A4.99 4.99 0 0 0 11 15.9V18H8v2h8v-2h-3v-2.1a4.99 4.99 0 0 0 3.57-2.94A5 5 0 0 0 21 8V7a2 2 0 0 0-2-2ZM5 8V7h2v3.82A3 3 0 0 1 5 8Zm14 0a3 3 0 0 1-2 2.82V7h2v1Z"/></svg>',
    flag: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6Z"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 17h-2v-2h2v2Zm2.07-7.75-.9.92A3.4 3.4 0 0 0 13 15h-2v-.5a4.03 4.03 0 0 1 1.17-2.83l1.24-1.26A1.95 1.95 0 0 0 14 9a2 2 0 1 0-4 0H8a4 4 0 1 1 8 0 3.19 3.19 0 0 1-.93 2.25Z"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M19 2h-4.18C14.4.84 13.3 0 12 0S9.6.84 9.18 2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Zm-7 0a1 1 0 1 1-1 1 1 1 0 0 1 1-1Zm7 18H5V4h2v3h10V4h2v16Z"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.59 5.58L20 12l-8-8-8 8Z"/></svg>',
    cart: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M7 18c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2ZM1 2v2h2l3.6 7.59-1.35 2.45A2 2 0 0 0 7 16h12v-2H7l1.1-2h7.45a2 2 0 0 0 1.75-1.03l3.58-6.49A1 1 0 0 0 20 3H5.21l-.94-2H1Zm16 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2Zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM15.1 8H8.9V6a3.1 3.1 0 1 1 6.2 0v2Z"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M22.7 19l-9.1-9.1a5.5 5.5 0 0 0-6.32-7.65l3.88 3.88-2.72 2.72L4.57 4.98A5.5 5.5 0 0 0 12.23 11.3l9.1 9.1a.75.75 0 0 0 1.06 0l.3-.3a.75.75 0 0 0 .01-1.1Z"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z"/></svg>',
    fan: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm3.54-5.33A5 5 0 0 0 7 4.5a1.4 1.4 0 0 0 .36 1.73l2.21 1.84a2.5 2.5 0 0 1 3.97-1.4Zm2.79 2.79A5 5 0 0 0 20.5 17a1.4 1.4 0 0 0-1.73.36l-1.84 2.21a2.5 2.5 0 0 1 1.4-3.97Zm-5.33 9.08A5 5 0 0 0 17 20.5a1.4 1.4 0 0 0-.36-1.73l-2.21-1.84a2.5 2.5 0 0 1-3.97 1.4Zm-2.79-2.79A5 5 0 0 0 3.5 7a1.4 1.4 0 0 0 1.73-.36l1.84-2.21a2.5 2.5 0 0 1-1.4 3.97Z"/></svg>',
    turbo: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2Zm0 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10Zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>',
    droplet: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2C20 10.48 17.33 6.55 12 2Z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M17.65 6.35A7.96 7.96 0 0 0 12 4a8 8 0 1 0 8 8h-2a6 6 0 1 1-1.76-4.24L14 10h7V3l-3.35 3.35Z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4Zm-2 16-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8Z"/></svg>',
    piston: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><rect x="6" y="2" width="12" height="6" rx="1"/><rect x="10" y="8" width="4" height="8"/><rect x="5" y="16" width="14" height="6" rx="1"/></svg>',
    cruise: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M22 12l-4-4v3H3v2h15v3l4-4Z"/></svg>',
    flame: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67ZM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8Z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M11 21h-1l1-7H7.5a.5.5 0 0 1-.4-.8l5.4-10.2h1l-1 7h3.5a.5.5 0 0 1 .4.8L11 21Z"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm3.5-9A1.5 1.5 0 1 0 12 12.5 1.5 1.5 0 0 0 15.5 11Zm-7-4.5L12 10 15.5 6.5 12 4Z"/></svg>',
    palette: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 2a10 10 0 0 0 0 20c.55 0 1-.45 1-1 0-.25-.1-.48-.26-.65A1.47 1.47 0 0 1 12.5 19H14c3.86 0 7-3.14 7-7a10 10 0 0 0-9-10ZM6.5 12a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Zm3 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3Z"/></svg>',
    lang: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v2h11.17A15.4 15.4 0 0 1 8.86 12 15.14 15.14 0 0 1 6.42 8H4.42a17.17 17.17 0 0 0 3.26 5.44l-5.5 5.4L3.59 20.25 9 15l3.33 3.33.54-3.26ZM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12Zm-2.62 7 1.62-4.33L19.12 17h-3.24Z"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z"/></svg>'
};

(function () {
    const saved = localStorage.getItem('i4_engine_theme');
    if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else if (!saved) document.documentElement.setAttribute('data-theme', 'light');
})();

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-icon]').forEach(function (el) {
        var key = el.getAttribute('data-icon');
        if (_ICONS[key]) el.innerHTML = _ICONS[key];
    });
});

var ICONS = _ICONS;
window.ICONS = _ICONS;

