const Logger = require('./Logger');

/**
 * Optional Appium Flutter Driver Compatibility Layer.
 *
 * Primary architecture uses native UiAutomator2 (Android) and XCUITest (iOS)
 * with Flutter Semantics accessibility identifiers (`~id`).
 *
 * Use this helper ONLY if a custom Flutter widget (e.g., Canvas-drawn chart or
 * un-semanticized widget) cannot be exposed through native accessibility hierarchies
 * and the target app is built in debug/profile mode with `enableFlutterDriverExtension()`.
 */
class FlutterDriverHelper {
    /**
     * Checks whether Flutter Driver mode is enabled via FLUTTER_DRIVER_ENABLED=true.
     * @returns {boolean}
     */
    static isEnabled() {
        return process.env.FLUTTER_DRIVER_ENABLED === 'true';
    }

    /**
     * Switches Appium context between 'NATIVE_APP' and 'FLUTTER'.
     * Requires `appium-flutter-driver` installed and session started with `automationName: 'Flutter'`.
     * @param {'NATIVE_APP'|'FLUTTER'} targetContext
     */
    static async switchContext(targetContext) {
        if (!this.isEnabled()) {
            Logger.warn(
                'FlutterDriverHelper.switchContext called while FLUTTER_DRIVER_ENABLED is false.'
            );
            return;
        }
        const contexts = await driver.getContexts();
        if (!contexts.includes(targetContext)) {
            throw new Error(
                `Requested context "${targetContext}" not available. Found: ${contexts.join(', ')}`
            );
        }
        await driver.switchContext(targetContext);
        Logger.info(`Switched Appium context to: ${targetContext}`);
    }

    /**
     * Encodes a Flutter Finder JSON payload into base64 for `appium-flutter-driver` commands.
     * Example: byValueKey('login-button') -> { finderType: 'ByValueKey', keyValueString: 'login-button', keyValueType: 'String' }
     * @param {string} keyValue
     * @returns {string} Base64-encoded finder
     */
    static byValueKey(keyValue) {
        const finder = {
            finderType: 'ByValueKey',
            keyValueString: keyValue,
            keyValueType: 'String',
        };
        return Buffer.from(JSON.stringify(finder)).toString('base64');
    }

    /**
     * Encodes a Flutter ByText finder payload into base64.
     * @param {string} text
     * @returns {string} Base64-encoded finder
     */
    static byText(text) {
        const finder = {
            finderType: 'ByText',
            text,
        };
        return Buffer.from(JSON.stringify(finder)).toString('base64');
    }
}

module.exports = FlutterDriverHelper;
