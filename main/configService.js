const fs = require('fs');
const path = require('path');
const { app } = require('electron');

let userDataPath = '';
let configPath = '';
let defaultConfigPath = path.join(__dirname, '..', 'config', 'config.json');

let config = {};

function init() {
  // app.getPath('userData') is only safely available after app is ready
  userDataPath = app.getPath('userData');
  configPath = path.join(userDataPath, 'config.json');
}

function loadConfig() {
  if (!configPath) init();
  
  try {
    // Try to load from userData first (user's saved config)
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf8');
      config = JSON.parse(data);
    } 
    // Otherwise load from the default config.json
    else if (fs.existsSync(defaultConfigPath)) {
      const data = fs.readFileSync(defaultConfigPath, 'utf8');
      config = JSON.parse(data);
      // Save it to userData for future writes
      saveConfig(config);
    } else {
      // Hardcoded fallback
      config = {
        hotkey: "CTRL+`",
        fallbackHotkey: "CTRL+F8",
        startWithWindows: true,
        animationEnabled: true,
        animationDurationMs: 60,
        electronVersion: "25"
      };
      saveConfig(config);
    }
  } catch (err) {
    console.error('Failed to load config:', err);
  }
  return config;
}

function saveConfig(newConfig) {
  if (!configPath) init();
  
  try {
    config = { ...config, ...newConfig };
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save config:', err);
  }
}

function getConfig() {
  if (Object.keys(config).length === 0) {
    loadConfig();
  }
  return config;
}

module.exports = {
  loadConfig,
  saveConfig,
  getConfig
};
