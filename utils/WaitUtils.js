const { getEnvironmentConfig } = require('../config/environments');
const Logger = require('./Logger');

const env = getEnvironmentConfig();

/**
 * Explicit wait utilities built on WebdriverIO primitives.
 * Avoids fixed sleep statements in favor of condition-based polling.
 */
class WaitUtils {
    /**
     * Waits until an element is displayed on screen.
     * @param {string} selector - WebdriverIO selector (e.g. '~login-email')
     * @param {number} [timeout] - Max wait in ms
     * @returns {Promise<WebdriverIO.Element>}
     */
    static async waitForDisplayed(selector, timeout = env.waitTimeout) {
        Logger.debug(`Waiting for element to be displayed: ${selector} (${timeout}ms)`);
        const element = await $(selector);
        await element.waitForDisplayed({
            timeout,
            interval: env.pollInterval,
            timeoutMsg: `Element "${selector}" was not displayed within ${timeout}ms`,
        });
        return element;
    }

    /**
     * Waits until an element exists in the accessibility tree and is enabled.
     * @param {string} selector
     * @param {number} [timeout]
     * @returns {Promise<WebdriverIO.Element>}
     */
    static async waitForEnabled(selector, timeout = env.waitTimeout) {
        const element = await this.waitForDisplayed(selector, timeout);
        await element.waitForEnabled({
            timeout,
            interval: env.pollInterval,
            timeoutMsg: `Element "${selector}" was not enabled within ${timeout}ms`,
        });
        return element;
    }

    /**
     * Waits until an element disappears from view.
     * @param {string} selector
     * @param {number} [timeout]
     */
    static async waitForDisappear(selector, timeout = env.waitTimeout) {
        Logger.debug(`Waiting for element to disappear: ${selector} (${timeout}ms)`);
        const element = await $(selector);
        await element.waitForDisplayed({
            timeout,
            reverse: true,
            interval: env.pollInterval,
            timeoutMsg: `Element "${selector}" did not disappear within ${timeout}ms`,
        });
    }

    /**
     * Waits until an element's text matches or contains expected text.
     * @param {string} selector
     * @param {string} expectedText
     * @param {number} [timeout]
     * @returns {Promise<WebdriverIO.Element>}
     */
    static async waitForText(selector, expectedText, timeout = env.waitTimeout) {
        const element = await this.waitForDisplayed(selector, timeout);
        await driver.waitUntil(
            async () => {
                const text = await element.getText();
                return text && text.includes(expectedText);
            },
            {
                timeout,
                interval: env.pollInterval,
                timeoutMsg: `Element "${selector}" did not contain text "${expectedText}" within ${timeout}ms`,
            }
        );
        return element;
    }

    /**
     * Waits until a custom async predicate returns true.
     * @param {Function} conditionFn
     * @param {string} timeoutMsg
     * @param {number} [timeout]
     */
    static async waitUntil(conditionFn, timeoutMsg, timeout = env.waitTimeout) {
        await driver.waitUntil(conditionFn, {
            timeout,
            interval: env.pollInterval,
            timeoutMsg,
        });
    }
}

module.exports = WaitUtils;
