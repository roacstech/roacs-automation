const fs = require('fs');
const path = require('path');
const { getEnvironmentConfig } = require('./environments');
const Logger = require('../utils/Logger');
const ScreenshotUtils = require('../utils/ScreenshotUtils');
const AllureHelper = require('../helpers/allure.helper');
const VideoHelper = require('../helpers/video.helper');

const env = getEnvironmentConfig();
const ALLURE_RESULTS_DIR = path.resolve(process.cwd(), 'reports', 'allure-results');

/**
 * Ensures required output directories exist before test execution.
 */
function ensureDirectories() {
    const dirs = ['reports/allure-results', 'reports/videos', 'screenshots', 'logs'];
    for (const dir of dirs) {
        const fullPath = path.resolve(process.cwd(), dir);
        if (!fs.existsSync(fullPath)) {
            fs.mkdirSync(fullPath, { recursive: true });
        }
    }
}

/**
 * Builds the shared WebdriverIO configuration merged by platform-specific configs.
 * @param {object} platformConfig - Platform-specific capabilities and overrides
 * @returns {object} Complete WebdriverIO configuration
 */
function createWdioConfig(platformConfig) {
    const useAppiumService = process.env.START_APPIUM_SERVICE !== 'false';

    const services = useAppiumService
        ? [
              [
                  'appium',
                  {
                      args: {
                          address: env.appium.host,
                          port: env.appium.port,
                          basePath: env.appium.basePath,
                      },
                      logPath: './logs',
                  },
              ],
          ]
        : [];

    return {
        runner: 'local',
        hostname: env.appium.host,
        port: env.appium.port,
        path: env.appium.basePath,
        specs: [
            path.resolve(process.cwd(), 'tests/specs/login.test.js'),
            path.resolve(process.cwd(), 'tests/specs/register.test.js'),
            path.resolve(process.cwd(), 'tests/specs/dashboard.test.js'),
            path.resolve(process.cwd(), 'tests/specs/profile.test.js'),
            path.resolve(process.cwd(), 'tests/specs/smoke.test.js'),
        ],
        exclude: [],
        maxInstances: 1,
        capabilities: [platformConfig.capabilities],
        logLevel: process.env.WDIO_LOG_LEVEL || 'warn',
        bail: 0,
        waitforTimeout: env.waitTimeout,
        connectionRetryTimeout: 120000,
        connectionRetryCount: 3,
        services,
        framework: 'mocha',
        reporters: [
            'spec',
            [
                'allure',
                {
                    outputDir: 'reports/allure-results',
                    disableWebdriverStepsReporting: true,
                    disableWebdriverScreenshotsReporting: false,
                    reportedEnvironmentVars: {
                        Environment: env.name,
                        'App Version': env.appVersion,
                        Platform: platformConfig.capabilities.platformName,
                        Device: platformConfig.capabilities['appium:deviceName'],
                        'OS Version': platformConfig.capabilities['appium:platformVersion'],
                        Automation: platformConfig.capabilities['appium:automationName'],
                        'Appium Version': env.appiumVersion,
                        'Framework Version': env.frameworkVersion,
                    },
                },
            ],
        ],
        mochaOpts: {
            ui: 'bdd',
            timeout: env.mochaTimeout,
            retries: env.specRetries,
            grep: env.tags || undefined,
        },

        onPrepare: function () {
            ensureDirectories();
            AllureHelper.writeMetadataFiles(ALLURE_RESULTS_DIR, platformConfig.capabilities);
            Logger.info(`Starting test run in [${env.name}] environment (Build #${env.buildNumber})`);
        },

        before: async function (capabilities) {
            Logger.info(
                `Session initialized on ${capabilities.platformName} (${capabilities['appium:deviceName']})`
            );
        },

        beforeTest: async function (test) {
            Logger.info(`>>> START TEST: ${test.parent} - ${test.title}`);
            await VideoHelper.startRecording();
        },

        afterTest: async function (test, context, { error, passed }) {
            await VideoHelper.stopAndAttachOnFailure(test.title, passed);

            if (!passed) {
                Logger.error(`<<< FAILED TEST: ${test.title}`, {
                    error: error ? error.message : 'Unknown error',
                });
                if (env.logging.autoScreenshotOnFail) {
                    await ScreenshotUtils.captureFailureScreenshot(test.title);
                }
                AllureHelper.attachExecutionLogs();
                if (error && error.stack) {
                    AllureHelper.attachText('Failure Stack Trace', error.stack);
                }
            } else {
                Logger.info(`<<< PASSED TEST: ${test.title}`);
            }
        },

        onComplete: function () {
            Logger.info('Test run completed. Generate Allure report with: npm run allure:generate');
        },
    };
}

module.exports = {
    createWdioConfig,
};
