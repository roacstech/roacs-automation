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
 * Builds Appium 2 W3C capabilities for iOS (XCUITest).
 * Supports .app (simulators) and .ipa (physical devices) plus WebDriverAgent options.
 * @returns {object} WebdriverIO capabilities object
 */
function getIosCapabilities() {
    const appPathEnv = process.env.IOS_APP_PATH;
    const resolvedAppPath = appPathEnv ? path.resolve(process.cwd(), appPathEnv) : '';

    const capabilities = {
        platformName: 'iOS',
        'appium:automationName': 'XCUITest',
        'appium:deviceName': process.env.IOS_DEVICE_NAME || 'iPhone 15',
        'appium:platformVersion': process.env.IOS_PLATFORM_VERSION || '17.5',
        'appium:bundleId': process.env.IOS_BUNDLE_ID || 'com.roacs.flutterapp',
        'appium:autoAcceptAlerts': parseBool(process.env.IOS_AUTO_ACCEPT_ALERTS, true),
        'appium:noReset': parseBool(process.env.IOS_NO_RESET, false),
        'appium:fullReset': parseBool(process.env.IOS_FULL_RESET, false),
        'appium:newCommandTimeout': 240,
        'appium:wdaLaunchTimeout': 120000,
        'appium:wdaConnectionTimeout': 120000,
        'appium:wdaLocalPort': Number(process.env.IOS_WDA_LOCAL_PORT) || 8100,
        'appium:useNewWDA': parseBool(process.env.IOS_USE_NEW_WDA, false),
        'appium:includeSafariInWebviews': false,
        'appium:connectHardwareKeyboard': false,
    };

    if (resolvedAppPath && fs.existsSync(resolvedAppPath)) {
        capabilities['appium:app'] = resolvedAppPath;
    } else if (appPathEnv) {
        capabilities['appium:app'] = resolvedAppPath;
    }

    if (process.env.IOS_UDID) {
        capabilities['appium:udid'] = process.env.IOS_UDID;
    }

    // Physical iOS devices require Xcode signing identities for WebDriverAgent
    if (process.env.IOS_XCODE_ORG_ID) {
        capabilities['appium:xcodeOrgId'] = process.env.IOS_XCODE_ORG_ID;
        capabilities['appium:xcodeSigningId'] = process.env.IOS_XCODE_SIGNING_ID || 'iPhone Developer';
    }

    return capabilities;
}

module.exports = {
    getIosCapabilities,
};
