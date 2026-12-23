const fs = require('fs');
const path = require('path');
const allureReporter = require('@wdio/allure-reporter').default;
const Logger = require('../utils/Logger');
const PlatformUtils = require('../utils/PlatformUtils');
const ScreenshotUtils = require('../utils/ScreenshotUtils');
const { getEnvironmentConfig } = require('../config/environments');

/**
 * Centralized Allure Reporting helper for step tracking, labels,
 * metadata files (categories, executor, environment), and log attachments.
 */
class AllureHelper {
    /**
     * Executes an async action inside a tracked Allure step with duration & status.
     * Optionally captures a checkpoint screenshot when SCREENSHOT_ON_STEP=true.
     * @param {string} title - Human-readable step name
     * @param {Function} actionFn - Async function representing the step
     * @returns {Promise<*>}
     */
    static async step(title, actionFn) {
        const env = getEnvironmentConfig();
        allureReporter.startStep(title);
        try {
            const result = await actionFn();
            if (env.logging.screenshotOnStep && typeof driver !== 'undefined') {
                await ScreenshotUtils.captureScreenshot(`STEP_${title}`);
            }
            allureReporter.endStep('passed');
            return result;
        } catch (err) {
            if (typeof driver !== 'undefined') {
                await ScreenshotUtils.captureScreenshot(`STEP_FAILED_${title}`);
            }
            allureReporter.endStep('failed');
            throw err;
        }
    }

    /**
     * Attaches standard Allure labels and platform parameters to the current test.
     * @param {object} meta
     */
    static setTestMetadata({ epic, feature, story, severity, description, tags = [] } = {}) {
        if (epic) allureReporter.addEpic(epic);
        if (feature) allureReporter.addFeature(feature);
        if (story) allureReporter.addStory(story);
        if (severity) allureReporter.addSeverity(severity);
        if (description) allureReporter.addDescription(description, 'text');
        for (const tag of tags) {
            allureReporter.addTag(tag);
        }

        if (typeof driver !== 'undefined' && driver.capabilities) {
            const info = PlatformUtils.getDeviceInfo();
            allureReporter.addArgument('Platform', info.platform);
            allureReporter.addArgument('Device', info.deviceName);
            allureReporter.addArgument('OS Version', String(info.platformVersion));
        }
    }

    /**
     * Attaches plain text content to the active Allure test.
     * @param {string} name
     * @param {string} content
     */
    static attachText(name, content) {
        if (!content) return;
        allureReporter.addAttachment(name, String(content), 'text/plain');
    }

    /**
     * Attaches JSON object to the active Allure test.
     * @param {string} name
     * @param {object} data
     */
    static attachJson(name, data) {
        if (!data) return;
        allureReporter.addAttachment(name, JSON.stringify(data, null, 2), 'application/json');
    }

    /**
     * Attaches the tail of the sanitized execution log to the failed test.
     * @param {number} [maxLines=80]
     */
    static attachExecutionLogs(maxLines = 80) {
        try {
            const logPath = path.resolve(process.cwd(), 'logs', 'execution.log');
            if (!fs.existsSync(logPath)) return;
            const lines = fs.readFileSync(logPath, 'utf8').trim().split(/\r?\n/);
            const tail = lines.slice(-maxLines).join('\n');
            this.attachText('Execution Logs (tail)', tail);
        } catch (err) {
            Logger.debug(`Could not attach execution logs: ${err.message}`);
        }
    }

    /**
     * Writes categories.json, executor.json, and environment.properties
     * into the Allure results directory before report generation.
     * @param {string} resultsDir
     * @param {object} [capabilities]
     */
    static writeMetadataFiles(resultsDir, capabilities = {}) {
        const env = getEnvironmentConfig();
        if (!fs.existsSync(resultsDir)) {
            fs.mkdirSync(resultsDir, { recursive: true });
        }

        // 1. Copy categories.json
        const categoriesSrc = path.resolve(process.cwd(), 'config', 'categories.json');
        if (fs.existsSync(categoriesSrc)) {
            fs.copyFileSync(categoriesSrc, path.join(resultsDir, 'categories.json'));
        }

        // 2. Write environment.properties
        const envProps = [
            `Environment=${env.name}`,
            `App.Version=${env.appVersion}`,
            `Platform=${capabilities.platformName || process.env.PLATFORM || 'Android'}`,
            `Device=${capabilities['appium:deviceName'] || process.env.ANDROID_DEVICE_NAME || 'Unknown'}`,
            `OS.Version=${capabilities['appium:platformVersion'] || process.env.ANDROID_PLATFORM_VERSION || 'Unknown'}`,
            `Automation.Driver=${capabilities['appium:automationName'] || 'UiAutomator2'}`,
            `Appium.Version=${env.appiumVersion}`,
            `Framework.Version=${env.frameworkVersion}`,
            `Node.Version=${process.version}`,
        ].join('\n');
        fs.writeFileSync(path.join(resultsDir, 'environment.properties'), envProps, 'utf8');

        // 3. Write executor.json for build-wise trend comparison
        const executor = {
            name: env.isCI ? 'CI/CD Pipeline' : 'Local Runner',
            type: process.env.GITHUB_ACTIONS ? 'github' : process.env.JENKINS_URL ? 'jenkins' : 'local',
            buildName: `Build #${env.buildNumber}`,
            buildOrder: Number(env.buildNumber) || Date.now(),
            buildUrl: env.buildUrl || undefined,
            reportName: 'Roacs Flutter Mobile Automation Report',
        };
        fs.writeFileSync(
            path.join(resultsDir, 'executor.json'),
            JSON.stringify(executor, null, 2),
            'utf8'
        );
    }
}

module.exports = AllureHelper;
