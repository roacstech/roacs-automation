const Logger = require('./Logger');

/**
 * Cross-platform helper utilities for Android (UiAutomator2) and iOS (XCUITest).
 */
class PlatformUtils {
    /**
     * @returns {boolean} True if current WebdriverIO session is Android
     */
    static isAndroid() {
        return Boolean(driver && driver.isAndroid);
    }

    /**
     * @returns {boolean} True if current WebdriverIO session is iOS
     */
    static isIOS() {
        return Boolean(driver && driver.isIOS);
    }

    /**
     * @returns {string} Normalized platform name ('Android' | 'iOS' | 'Unknown')
     */
    static getPlatformName() {
        if (this.isAndroid()) return 'Android';
        if (this.isIOS()) return 'iOS';
        return 'Unknown';
    }

    /**
     * Returns basic device metadata from active capabilities.
     * @returns {object}
     */
    static getDeviceInfo() {
        const caps = (driver && driver.capabilities) || {};
        return {
            platform: this.getPlatformName(),
            deviceName: caps['appium:deviceName'] || caps.deviceName || 'Unknown',
            platformVersion: caps['appium:platformVersion'] || caps.platformVersion || 'Unknown',
            udid: caps['appium:udid'] || caps.udid || 'N/A',
        };
    }

    /**
     * Hides the on-screen keyboard if currently visible.
     */
    static async hideKeyboard() {
        try {
            if (this.isAndroid()) {
                const isShown = await driver.isKeyboardShown();
                if (isShown) {
                    await driver.hideKeyboard();
                }
            } else if (this.isIOS()) {
                // On iOS, hideKeyboard with 'Done' or 'Return' key or tapOutside
                await driver.hideKeyboard('pressKey', 'Done').catch(async () => {
                    await driver.hideKeyboard('tapOutside').catch(() => {});
                });
            }
        } catch (err) {
            Logger.debug(`hideKeyboard skipped: ${err.message}`);
        }
    }

    /**
     * Terminates and relaunches the application under test for clean test isolation.
     */
    static async relaunchApp() {
        const appId = this.isAndroid()
            ? process.env.ANDROID_APP_PACKAGE || 'com.roacs.flutterapp'
            : process.env.IOS_BUNDLE_ID || 'com.roacs.flutterapp';

        Logger.info(`Relaunching app [${appId}] on ${this.getPlatformName()}`);
        try {
            await driver.terminateApp(appId);
        } catch (err) {
            Logger.debug(`terminateApp ignored: ${err.message}`);
        }
        await driver.activateApp(appId);
    }
}

module.exports = PlatformUtils;
