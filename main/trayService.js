const { app, Tray, Menu, nativeImage, Notification } = require('electron');
const path = require('path');
const configService = require('./configService');
const hotkeyService = require('./hotkeyService');

let tray = null;
let isTeleportEnabled = true;

function init() {
    let iconPath = path.join(__dirname, '..', 'assets', 'icon.ico');
    let icon;
    try {
        icon = nativeImage.createFromPath(iconPath);
        if (icon.isEmpty()) {
            icon = nativeImage.createEmpty();
        }
    } catch (e) {
        icon = nativeImage.createEmpty();
    }

    tray = new Tray(icon);
    tray.setToolTip('SwiftCursor Config');

    updateContextMenu();
}

function updateContextMenu() {
    const config = configService.getConfig();
    const contextMenu = Menu.buildFromTemplate([
        {
            label: isTeleportEnabled ? 'Disable Teleport' : 'Enable Teleport',
            click: () => {
                isTeleportEnabled = !isTeleportEnabled;
                updateContextMenu();
            }
        },
        { type: 'separator' },
        {
            label: `Change Hotkey (Current: ${config.hotkey})`,
            click: () => {
                openHotkeyPrompt();
            }
        },
        {
            label: 'Start with Windows',
            type: 'checkbox',
            checked: config.startWithWindows,
            click: (menuItem) => {
                const checked = menuItem.checked;
                configService.saveConfig({ startWithWindows: checked });
                app.setLoginItemSettings({
                    openAtLogin: checked,
                    path: app.getPath('exe') // required for Windows
                });
            }
        },
        { type: 'separator' },
        {
            label: 'Quit',
            click: () => {
                app.quit();
            }
        }
    ]);

    tray.setContextMenu(contextMenu);
}

function getIsTeleportEnabled() {
    return isTeleportEnabled;
}

function showNotification(title, body) {
    new Notification({ title, body }).show();
}

function openHotkeyPrompt() {
    const { BrowserWindow } = require('electron');

    let promptWin = new BrowserWindow({
        width: 400,
        height: 200,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, '..', 'preload.js')
        },
        title: 'Change Hotkey',
        autoHideMenuBar: true,
        alwaysOnTop: true,
        resizable: false
    });

    promptWin.loadFile(path.join(__dirname, '..', 'prompt.html'));

    promptWin.on('closed', () => {
        promptWin = null;
    });
}

const { ipcMain } = require('electron');
ipcMain.on('save-hotkey', (event, newHotkey) => {
    configService.saveConfig({ hotkey: newHotkey });
    hotkeyService.reload();
    updateContextMenu();
});

module.exports = {
    init,
    getIsTeleportEnabled,
    showNotification,
    updateContextMenu
};
