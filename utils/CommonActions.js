const WaitUtils = require('./WaitUtils');
const PlatformUtils = require('./PlatformUtils');
const Logger = require('./Logger');

/**
 * Reusable mobile gesture and element interaction helpers.
 */
class CommonActions {
    /**
     * Waits for an element to be enabled and clicks it.
     * @param {string} selector
     * @param {number} [timeout]
     */
    static async click(selector, timeout) {
        const element = await WaitUtils.waitForEnabled(selector, timeout);
        Logger.debug(`Clicking element: ${selector}`);
        await element.click();
    }

    /**
     * Clears an input field and enters new text.
     * Masks sensitive values in logs when isSensitive is true.
     * @param {string} selector
     * @param {string} value
     * @param {object} [options]
     * @param {boolean} [options.isSensitive=false]
     * @param {boolean} [options.hideKeyboardAfter=false]
     */
    static async enterText(selector, value, options = {}) {
        const { isSensitive = false, hideKeyboardAfter = false } = options;
        const element = await WaitUtils.waitForEnabled(selector);

        Logger.debug(`Entering text into ${selector}: ${isSensitive ? '***' : value}`);
        await element.click();
        await element.clearValue();
        await element.setValue(value);

        if (hideKeyboardAfter) {
            await PlatformUtils.hideKeyboard();
        }
    }

    /**
     * Clears text from an input field.
     * @param {string} selector
     */
    static async clearField(selector) {
        const element = await WaitUtils.waitForEnabled(selector);
        Logger.debug(`Clearing field: ${selector}`);
        await element.clearValue();
    }

    /**
     * Performs a W3C Actions pointer swipe between relative screen percentages (0.0 - 1.0).
     * @param {number} startXRatio
     * @param {number} startYRatio
     * @param {number} endXRatio
     * @param {number} endYRatio
     * @param {number} [durationMs=600]
     */
    static async swipeByRatio(startXRatio, startYRatio, endXRatio, endYRatio, durationMs = 600) {
        const { width, height } = await driver.getWindowRect();
        const startX = Math.round(width * startXRatio);
        const startY = Math.round(height * startYRatio);
        const endX = Math.round(width * endXRatio);
        const endY = Math.round(height * endYRatio);

        Logger.debug(`Swiping from (${startX},${startY}) to (${endX},${endY})`);
        await driver.performActions([
            {
                type: 'pointer',
                id: 'finger1',
                parameters: { pointerType: 'touch' },
                actions: [
                    { type: 'pointerMove', duration: 0, x: startX, y: startY },
                    { type: 'pointerDown', button: 0 },
                    { type: 'pause', duration: 100 },
                    { type: 'pointerMove', duration: durationMs, x: endX, y: endY },
                    { type: 'pointerUp', button: 0 },
                ],
            },
        ]);
        await driver.releaseActions();
    }

    /**
     * Swipes in a semantic direction ('up' | 'down' | 'left' | 'right').
     * Note: 'up' scrolls content downward (finger moves bottom-to-top).
     * @param {'up'|'down'|'left'|'right'} direction
     */
    static async swipeDirection(direction) {
        const directions = {
            up: [0.5, 0.78, 0.5, 0.22],
            down: [0.5, 0.25, 0.5, 0.78],
            left: [0.85, 0.5, 0.15, 0.5],
            right: [0.15, 0.5, 0.85, 0.5],
        };
        const coords = directions[direction.toLowerCase()];
        if (!coords) {
            throw new Error(`Unsupported swipe direction: ${direction}`);
        }
        await this.swipeByRatio(...coords);
    }

    /**
     * Scrolls in the specified direction until the target element becomes displayed.
     * @param {string} selector
     * @param {number} [maxSwipes=5]
     * @param {'up'|'down'} [direction='up']
     * @returns {Promise<WebdriverIO.Element>}
     */
    static async scrollToElement(selector, maxSwipes = 5, direction = 'up') {
        for (let attempt = 0; attempt <= maxSwipes; attempt++) {
            const element = await $(selector);
            const isDisplayed = await element.isDisplayed().catch(() => false);
            if (isDisplayed) {
                return element;
            }
            if (attempt < maxSwipes) {
                await this.swipeDirection(direction);
            }
        }
        throw new Error(`Element "${selector}" not found after ${maxSwipes} swipes (${direction})`);
    }
}

module.exports = CommonActions;
