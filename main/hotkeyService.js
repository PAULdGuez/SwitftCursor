const { GlobalKeyboardListener } = require('node-global-key-listener');
const { globalShortcut } = require('electron');
const configService = require('./configService');
const EventEmitter = require('events');

class HotkeyService extends EventEmitter {
    constructor() {
        super();
        this.listener = null;
        this.currentHotkey = null;
        this.lastTrigger = 0;
        this.handleKeydown = this.handleKeydown.bind(this);
    }

    init() {
        // node-global-key-listener might require elevation for some contexts,
        // note: run as administrator if it fails to hook globally on certain Windows setups.
        try {
            this.listener = new GlobalKeyboardListener();
            this.listener.addListener(this.handleKeydown);
        } catch (err) {
            console.error('Failed to init GlobalKeyboardListener', err);
        }
    }

    register() {
        const config = configService.getConfig();
        let hotkeyToTry = config.hotkey;

        try {
            // Map keys for electron (e.g. CTRL+` -> CommandOrControl+`)
            const elHotkey = hotkeyToTry.replace('CTRL', 'CommandOrControl');

            const registered = globalShortcut.register(elHotkey, () => {
                this.trigger();
            });

            if (!registered) {
                throw new Error(`Hotkey ${hotkeyToTry} is already claimed by another process.`);
            }

            this.currentHotkey = hotkeyToTry;

        } catch (err) {
            console.error('Registration error:', err.message);
            this.emit('hotkey-error', err.message);

            // Graceful fallback
            if (hotkeyToTry !== config.fallbackHotkey) {
                console.log(`Falling back to ${config.fallbackHotkey}`);
                config.hotkey = config.fallbackHotkey;
                configService.saveConfig({ hotkey: config.fallbackHotkey });
                this.register();
            } else {
                this.currentHotkey = hotkeyToTry; // Try to use keylogger even if strictly claimed
            }
        }
    }

    unregister() {
        globalShortcut.unregisterAll();
    }

    reload() {
        this.unregister();
        this.register();
    }

    trigger() {
        // Debounce to prevent multiple triggers from both hooks
        const now = Date.now();
        if (now - this.lastTrigger > 300) {
            this.lastTrigger = now;
            this.emit('hotkey-triggered');
        }
    }

    parseHotkey(hotkeyStr) {
        if (!hotkeyStr) return [];
        return hotkeyStr.toUpperCase().split('+').map(k => k.trim());
    }

    handleKeydown(e, down) {
        if (e.state !== 'DOWN') return;
        if (!this.currentHotkey) return;

        const requiredKeys = this.parseHotkey(this.currentHotkey);
        if (requiredKeys.length === 0) return;

        let match = true;
        for (const req of requiredKeys) {
            if (req === 'CTRL' && !(down['LEFT CTRL'] || down['RIGHT CTRL'])) match = false;
            else if (req === 'ALT' && !(down['LEFT ALT'] || down['RIGHT ALT'])) match = false;
            else if (req === 'SHIFT' && !(down['LEFT SHIFT'] || down['RIGHT SHIFT'])) match = false;
            else if (req === 'WIN' && !(down['LEFT META'] || down['RIGHT META'])) match = false;
            else if (req !== 'CTRL' && req !== 'ALT' && req !== 'SHIFT' && req !== 'WIN') {
                let keyName = e.name;
                let mappedReq = req;
                if (req === '`') mappedReq = 'GRAVE ACCENT';
                if (req === 'F8') mappedReq = 'F8';
                if (req === 'F7') mappedReq = 'F7';

                if (keyName !== mappedReq) match = false;
            }
        }

        if (match) {
            this.trigger();
        }
    }
}

module.exports = new HotkeyService();
