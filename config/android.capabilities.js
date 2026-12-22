const fs = require('fs');
const path = require('path');

/**
 * Parses a boolean environment variable with a default fallback.
 * @param {string|undefined} value
 * @param {boolean} defaultValue
 * @returns {boolean}
 */
function parseBool(value, defaultValue) {
    if (value === undefined || value === '') return defaultValue;
    return value.toLowerCase() === 'true';
}

/**
 * Builds Appium 2 W3C capabilities for Android (UiAutomator2).
 * All configurable values are driven by environment variables.
 * @returns {object} WebdriverIO capabilities object
 */
function getAndroidCapabilities() {
    const appPathEnv = process.env.ANDROID_APP_PATH;
    const resolvedAppPath = appPathEnv ? path.resolve(process.cwd(), appPathEnv) : '';

    const capabilities = {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
        'appium:platformVersion': process.env.ANDROID_PLATFORM_VERSION || '14.0',
        'appium:appPackage': process.env.ANDROID_APP_PACKAGE || 'com.roacs.flutterapp',
        'appium:appActivity': process.env.ANDROID_APP_ACTIVITY || '.MainActivity',
        'appium:autoGrantPermissions': parseBool(process.env.ANDROID_AUTO_GRANT_PERMISSIONS, true),
        'appium:noReset': parseBool(process.env.ANDROID_NO_RESET, false),
        'appium:fullReset': parseBool(process.env.ANDROID_FULL_RESET, false),
        'appium:newCommandTimeout': 240,
        'appium:uiautomator2ServerInstallTimeout': 60000,
        'appium:adbExecTimeout': 60000,
        'appium:ignoreHiddenApiPolicyError': true,
        'appium:disableIdLocatorAutocompletion': true,
    };

    if (resolvedAppPath && fs.existsSync(resolvedAppPath)) {
        capabilities['appium:app'] = resolvedAppPath;
    } else if (appPathEnv) {
        // Keep path if explicitly provided so Appium reports a clear missing-file error at session start,
        // unless appPackage is already installed on the device.
        capabilities['appium:app'] = resolvedAppPath;
    }

    if (process.env.ANDROID_UDID) {
        capabilities['appium:udid'] = process.env.ANDROID_UDID;
    }

    if (process.env.ANDROID_AVD) {
        capabilities['appium:avd'] = process.env.ANDROID_AVD;
    }

    return capabilities;
}

module.exports = {
    getAndroidCapabilities,
};
