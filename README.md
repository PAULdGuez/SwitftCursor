# SwiftCursor 2.0

A lightweight background Windows app that teleports the mouse cursor between monitors using a configurable global hotkey. Runs silently in the system tray, starts with Windows, and includes a smooth micro-animation.

## Requirements
- Node.js (v16+)
- Visual Studio Build Tools (C++ workloads) - *Required for `robotjs` native module compilation on Windows.*

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Generate Native Icon**
   The tray requires an `.ico` file.
   ```bash
   npm run generate-icon
   ```

3. **Development Run**
   ```bash
   npm start
   ```

4. **Build Production Executable**
   ```bash
   npm run build
   ```

## Features
- **Configurable Hotkey**: Default is `Ctrl + \``. You can change it at runtime from the tray icon menu.
- **Smart Monitor Routing**: Automatically calculates proportion and coordinates for the next monitor.
- **Background operation**: Zero overhead when idle. Only processes simple hooks on key presses.
