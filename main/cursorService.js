const koffi = require('koffi');

// Load Windows user32 library
const user32 = koffi.load('user32.dll');

// Define POINT struct
const POINT = koffi.struct('POINT', {
    x: 'long',
    y: 'long'
});

// Bind GetCursorPos and SetCursorPos
const GetCursorPos = user32.func('bool __stdcall GetCursorPos(_Out_ POINT *lpPoint)');
const SetCursorPos = user32.func('bool __stdcall SetCursorPos(int X, int Y)');

function getCursorPosition() {
    let pt = {};
    GetCursorPos(pt);
    return { x: pt.x, y: pt.y };
}

function moveCursor(x, y) {
    SetCursorPos(x, y);
}

module.exports = {
    getCursorPosition,
    moveCursor
};
