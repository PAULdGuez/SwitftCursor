const cursorService = require('./cursorService');

/**
 * Animates the cursor movement over a specified duration using chained setTimeouts
 */
function animateCursor(fromX, fromY, toX, toY, durationMs) {
    // We use 10 steps as requested in requirements (5-10 max)
    const steps = 10;
    const timePerStep = Math.max(1, Math.floor(durationMs / steps));

    const stepX = (toX - fromX) / steps;
    const stepY = (toY - fromY) / steps;

    let currentStep = 0;

    function nextStep() {
        currentStep++;

        // On the final step, snap exactly to the target to avoid rounding errors
        if (currentStep >= steps) {
            cursorService.moveCursor(toX, toY);
            return;
        }

        const curX = Math.round(fromX + (stepX * currentStep));
        const curY = Math.round(fromY + (stepY * currentStep));

        cursorService.moveCursor(curX, curY);

        setTimeout(nextStep, timePerStep);
    }

    nextStep();
}

module.exports = {
    animateCursor
};
