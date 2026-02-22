const { app, Menu } = require('electron');
const configService = require('./main/configService');
const trayService = require('./main/trayService');
const hotkeyService = require('./main/hotkeyService');
const monitorService = require('./main/monitorService');
const cursorService = require('./main/cursorService');
const animationService = require('./main/animationService');

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
    app.quit();
    return;
}

Menu.setApplicationMenu(null);

app.on('ready', () => {
    const config = configService.loadConfig();

    trayService.init();
    hotkeyService.init();
    hotkeyService.register();

    hotkeyService.on('hotkey-error', (err) => {
        trayService.showNotification('SwiftCursor Error', err);
    });

    hotkeyService.on('hotkey-triggered', () => {
        if (!trayService.getIsTeleportEnabled()) return;

        const monitors = monitorService.getMonitors();
        if (monitors.length <= 1) return;

        const cursor = cursorService.getCursorPosition();
        const currentMonitor = monitorService.getCurrentMonitor(cursor, monitors);
        const nextMonitor = monitorService.getNextMonitor(currentMonitor, monitors);

        if (!nextMonitor || currentMonitor.id === nextMonitor.id) return;

        // Relative positioning
        const localX = cursor.x - currentMonitor.bounds.x;
        const localY = cursor.y - currentMonitor.bounds.y;

        const targetX = Math.min(
            nextMonitor.bounds.x + localX,
            nextMonitor.bounds.x + nextMonitor.bounds.width - 1
        );
        const targetY = Math.min(
            nextMonitor.bounds.y + localY,
            nextMonitor.bounds.y + nextMonitor.bounds.height - 1
        );

        // Animate or Instant Move
        if (config.animationEnabled) {
            animationService.animateCursor(
                cursor.x, cursor.y,
                targetX, targetY,
                config.animationDurationMs || 60
            );
        } else {
            cursorService.moveCursor(targetX, targetY);
        }
    });

    app.setLoginItemSettings({
        openAtLogin: config.startWithWindows,
        path: app.getPath('exe')
    });
});

app.on('window-all-closed', () => {
    // Let it run in background even if prompt window closes
});

app.on('will-quit', () => {
    hotkeyService.unregister();
});
