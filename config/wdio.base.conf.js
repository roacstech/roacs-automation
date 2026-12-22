const fs = require('fs');
const path = require('path');
const { getEnvironmentConfig } = require('./environments');
const Logger = require('../utils/Logger');
const ScreenshotUtils = require('../utils/ScreenshotUtils');

const env = getEnvironmentConfig();

/**
 * Ensures required output directories exist before test execution.
 */
function ensureDirectories() {
    const dirs = ['reports/allure-results', 'screenshots', 'logs'];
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
        specs: [path.resolve(process.cwd(), 'tests/specs/**/*.test.js')],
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
                        Platform: platformConfig.capabilities.platformName,
                        Device: platformConfig.capabilities['appium:deviceName'],
                        'OS Version': platformConfig.capabilities['appium:platformVersion'],
                        Automation: platformConfig.capabilities['appium:automationName'],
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
            Logger.info(`Starting test run in [${env.name}] environment`);
        },

        before: async function (capabilities) {
            Logger.info(
                `Session initialized on ${capabilities.platformName} (${capabilities['appium:deviceName']})`
            );
        },

        beforeTest: async function (test) {
            Logger.info(`>>> START TEST: ${test.parent} - ${test.title}`);
        },

        afterTest: async function (test, context, { error, passed }) {
            if (!passed) {
                Logger.error(`<<< FAILED TEST: ${test.title}`, {
                    error: error ? error.message : 'Unknown error',
                });
                if (env.logging.autoScreenshotOnFail) {
                    await ScreenshotUtils.captureFailureScreenshot(test.title);
                }
            } else {
                Logger.info(`<<< PASSED TEST: ${test.title}`);
            }
        },

        onComplete: function () {
            Logger.info('Test run completed. Generate Allure report with: npm run report:generate');
        },
    };
}

module.exports = {
    createWdioConfig,
};
