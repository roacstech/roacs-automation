const path = require('path');
const dotenv = require('dotenv');

// Load .env from project root if present
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const ENVIRONMENTS = {
    development: {
        name: 'development',
        waitTimeout: Number(process.env.WAIT_TIMEOUT) || 15000,
        shortTimeout: Number(process.env.SHORT_TIMEOUT) || 5000,
        pollInterval: Number(process.env.POLL_INTERVAL) || 500,
        mochaTimeout: Number(process.env.MOCHA_TIMEOUT) || 120000,
        specRetries: Number(process.env.SPEC_RETRIES) || 0,
        androidPackageSuffix: '.dev',
        iosBundleSuffix: '.dev',
    },
    qa: {
        name: 'qa',
        waitTimeout: Number(process.env.WAIT_TIMEOUT) || 15000,
        shortTimeout: Number(process.env.SHORT_TIMEOUT) || 5000,
        pollInterval: Number(process.env.POLL_INTERVAL) || 500,
        mochaTimeout: Number(process.env.MOCHA_TIMEOUT) || 120000,
        specRetries: Number(process.env.SPEC_RETRIES) || 1,
        androidPackageSuffix: '.qa',
        iosBundleSuffix: '.qa',
    },
    staging: {
        name: 'staging',
        waitTimeout: Number(process.env.WAIT_TIMEOUT) || 15000,
        shortTimeout: Number(process.env.SHORT_TIMEOUT) || 5000,
        pollInterval: Number(process.env.POLL_INTERVAL) || 500,
        mochaTimeout: Number(process.env.MOCHA_TIMEOUT) || 120000,
        specRetries: Number(process.env.SPEC_RETRIES) || 1,
        androidPackageSuffix: '.staging',
        iosBundleSuffix: '.staging',
    },
    production: {
        name: 'production',
        waitTimeout: Number(process.env.WAIT_TIMEOUT) || 20000,
        shortTimeout: Number(process.env.SHORT_TIMEOUT) || 7000,
        pollInterval: Number(process.env.POLL_INTERVAL) || 500,
        mochaTimeout: Number(process.env.MOCHA_TIMEOUT) || 150000,
        specRetries: Number(process.env.SPEC_RETRIES) || 2,
        androidPackageSuffix: '',
        iosBundleSuffix: '',
    },
};

/**
 * Resolves the active environment configuration based on TEST_ENV.
 * Defaults to 'staging' if TEST_ENV is unset or unrecognized.
 * @returns {object} Active environment settings
 */
function getEnvironmentConfig() {
    const envName = (process.env.TEST_ENV || 'staging').toLowerCase().trim();
    const envConfig = ENVIRONMENTS[envName] || ENVIRONMENTS.staging;

    const pkg = require('../package.json');
    let appiumVersion = '2.x';
    try {
        appiumVersion = require('appium/package.json').version;
    } catch {
        // Fallback if appium is global
    }

    return {
        ...envConfig,
        appVersion: process.env.APP_VERSION || '1.0.0',
        frameworkVersion: pkg.version || '1.0.0',
        appiumVersion,
        isCI: process.env.CI === 'true',
        buildNumber: process.env.BUILD_NUMBER || process.env.GITHUB_RUN_NUMBER || 'local',
        buildUrl: process.env.BUILD_URL || '',
        appium: {
            host: process.env.APPIUM_HOST || '127.0.0.1',
            port: Number(process.env.APPIUM_PORT) || 4723,
            basePath: process.env.APPIUM_BASE_PATH || '/',
        },
        logging: {
            level: process.env.LOG_LEVEL || 'info',
            autoScreenshotOnFail: process.env.AUTO_SCREENSHOT_ON_FAIL !== 'false',
            screenshotOnStep: process.env.SCREENSHOT_ON_STEP === 'true',
            videoRecording: process.env.VIDEO_RECORDING !== 'false',
        },
        flutterDriverEnabled: process.env.FLUTTER_DRIVER_ENABLED === 'true',
        tags: process.env.TAGS || '',
    };
}

module.exports = {
    ENVIRONMENTS,
    getEnvironmentConfig,
};
