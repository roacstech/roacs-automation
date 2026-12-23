const CommonActions = require('../utils/CommonActions');
const WaitUtils = require('../utils/WaitUtils');
const PlatformUtils = require('../utils/PlatformUtils');
const ScreenshotUtils = require('../utils/ScreenshotUtils');
const AllureHelper = require('../helpers/allure.helper');

/**
 * Base Page Object providing common Appium + Flutter interaction primitives.
 * All page objects extend this class to avoid duplicate automation logic.
 */
class BasePage {
    /**
     * Finds an element by WebdriverIO selector (preferring `~accessibility-id`).
     * @param {string} selector
     * @returns {Promise<WebdriverIO.Element>}
     */
    async findElement(selector) {
        return $(selector);
    }

    /**
     * Waits for an element to be enabled and clicks it.
     * @param {string} selector
     * @param {number} [timeout]
     */
    async clickElement(selector, timeout) {
        await CommonActions.click(selector, timeout);
    }

    /**
     * Clears and types text into an input field.
     * @param {string} selector
     * @param {string} text
     * @param {object} [options]
     */
    async enterText(selector, text, options = {}) {
        await CommonActions.enterText(selector, text, options);
    }

    /**
     * Clears text from an input field.
     * @param {string} selector
     */
    async clearField(selector) {
        await CommonActions.clearField(selector);
    }

    /**
     * Explicitly waits for an element to be displayed.
     * @param {string} selector
     * @param {number} [timeout]
     * @returns {Promise<WebdriverIO.Element>}
     */
    async waitForElement(selector, timeout) {
        return WaitUtils.waitForDisplayed(selector, timeout);
    }

    /**
     * Verifies an element is displayed within timeout using expect-webdriverio.
     * @param {string} selector
     * @param {number} [timeout]
     * @returns {Promise<boolean>}
     */
    async verifyElementDisplayed(selector, timeout) {
        const element = await WaitUtils.waitForDisplayed(selector, timeout);
        await expect(element).toBeDisplayed();
        return true;
    }

    /**
     * Safely checks whether an element is currently displayed without throwing.
     * @param {string} selector
     * @returns {Promise<boolean>}
     */
    async isElementDisplayed(selector) {
        try {
            const element = await $(selector);
            return await element.isDisplayed();
        } catch {
            return false;
        }
    }

    /**
     * Waits for an element and returns its visible text.
     * @param {string} selector
     * @param {number} [timeout]
     * @returns {Promise<string>}
     */
    async getElementText(selector, timeout) {
        const element = await WaitUtils.waitForDisplayed(selector, timeout);
        return element.getText();
    }

    /**
     * Scrolls until the target element is displayed.
     * @param {string} selector
     * @param {number} [maxSwipes=5]
     * @param {'up'|'down'} [direction='up']
     * @returns {Promise<WebdriverIO.Element>}
     */
    async scrollToElement(selector, maxSwipes = 5, direction = 'up') {
        return CommonActions.scrollToElement(selector, maxSwipes, direction);
    }

    /**
     * Performs a directional swipe gesture.
     * @param {'up'|'down'|'left'|'right'} direction
     */
    async swipe(direction) {
        await CommonActions.swipeDirection(direction);
    }

    /**
     * Hides the software keyboard if visible.
     */
    async hideKeyboard() {
        await PlatformUtils.hideKeyboard();
    }

    /**
     * Captures a screenshot and attaches it to the Allure report.
     * @param {string} label
     * @returns {Promise<string|null>}
     */
    async takeScreenshot(label) {
        return ScreenshotUtils.captureScreenshot(label);
    }

    /**
     * Executes a page action inside a tracked Allure step.
     * @param {string} title
     * @param {Function} fn
     */
    async step(title, fn) {
        return AllureHelper.step(title, fn);
    }
}

module.exports = BasePage;
