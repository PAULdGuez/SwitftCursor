const robot = require('robotjs');

function getCursorPosition() {
    return robot.getMousePos(); // Returns { x, y }
}

function moveCursor(x, y) {
    robot.moveMouse(x, y);
}

module.exports = {
    getCursorPosition,
    moveCursor
};
