const fs = require('fs');
const path = require('path');
const allureReporter = require('@wdio/allure-reporter').default;
const Logger = require('./Logger');

const screenshotsDir = path.resolve(process.cwd(), 'screenshots');

/**
 * Screenshot capture and Allure attachment utilities.
 */
class ScreenshotUtils {
    /**
     * Ensures the screenshots directory exists.
     */
    static ensureDir() {
        if (!fs.existsSync(screenshotsDir)) {
            fs.mkdirSync(screenshotsDir, { recursive: true });
        }
    }

    /**
     * Sanitizes a test or step name for safe filesystem usage.
     * @param {string} name
     * @returns {string}
     */
    static sanitizeName(name) {
        return (name || 'screenshot')
            .toLowerCase()
            .replace(/[^a-z0-9-_]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 80);
    }

    /**
     * Captures a screenshot, saves it to disk, and attaches it to Allure.
     * @param {string} label - Descriptive label for the screenshot
     * @returns {Promise<string|null>} File path of saved screenshot or null on error
     */
    static async captureScreenshot(label) {
        try {
            this.ensureDir();
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `${this.sanitizeName(label)}_${timestamp}.png`;
            const filePath = path.join(screenshotsDir, filename);

            const base64Png = await driver.takeScreenshot();
            const buffer = Buffer.from(base64Png, 'base64');
            fs.writeFileSync(filePath, buffer);

            allureReporter.addAttachment(label, buffer, 'image/png');
            Logger.info(`Screenshot saved: ${filePath}`);
            return filePath;
        } catch (err) {
            Logger.warn(`Failed to capture screenshot "${label}": ${err.message}`);
            return null;
        }
    }

    /**
     * Captures a failure screenshot with a standardized prefix.
     * @param {string} testTitle
     * @returns {Promise<string|null>}
     */
    static async captureFailureScreenshot(testTitle) {
        return this.captureScreenshot(`FAILED_${testTitle}`);
    }
}

module.exports = ScreenshotUtils;
