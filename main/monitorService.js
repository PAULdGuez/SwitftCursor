const { screen } = require('electron');

function getMonitors() {
    return screen.getAllDisplays();
}

/**
 * Find which monitor contains the given x, y coordinates
 */
function getCurrentMonitor(cursor, monitors) {
    for (const monitor of monitors) {
        const { x, y, width, height } = monitor.bounds;
        if (
            cursor.x >= x && cursor.x < x + width &&
            cursor.y >= y && cursor.y < y + height
        ) {
            return monitor;
        }
    }
    // Fallback to primary display if cursor is out of bounds
    return screen.getPrimaryDisplay();
}

/**
 * Returns the next monitor in the array relative to the current one
 */
function getNextMonitor(currentMonitor, monitors) {
    if (!monitors || monitors.length === 0) return null;
    if (monitors.length === 1) return monitors[0];

    const currentIndex = monitors.findIndex(m => m.id === currentMonitor.id);

    // If not found or is the last one, wrap to 0
    if (currentIndex === -1 || currentIndex === monitors.length - 1) {
        return monitors[0];
    }

    return monitors[currentIndex + 1];
}

module.exports = {
    getMonitors,
    getCurrentMonitor,
    getNextMonitor
};
