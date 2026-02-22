const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('swiftCursorAPI', {
    saveHotkey: (hotkey) => ipcRenderer.send('save-hotkey', hotkey)
});
