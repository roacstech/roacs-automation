const fs = require('fs');
const path = require('path');
const allureReporter = require('@wdio/allure-reporter').default;
const Logger = require('../utils/Logger');
const ScreenshotUtils = require('../utils/ScreenshotUtils');
const { getEnvironmentConfig } = require('../config/environments');

const videosDir = path.resolve(process.cwd(), 'reports', 'videos');

/**
 * Video recording helper for Appium sessions (Android & iOS).
 * Starts screen recording per test and attaches MP4 evidence on failure.
 */
class VideoHelper {
    /**
     * Starts screen recording if enabled via VIDEO_RECORDING=true.
     */
    static async startRecording() {
        const env = getEnvironmentConfig();
        if (!env.logging.videoRecording || typeof driver === 'undefined') {
            return;
        }
        try {
            await driver.startRecordingScreen({
                timeLimit: 180,
                bitRate: 4000000,
            });
        } catch (err) {
            Logger.debug(`Screen recording start skipped: ${err.message}`);
        }
    }

    /**
     * Stops screen recording. Saves and attaches MP4 to Allure only if the test failed.
     * @param {string} testTitle
     * @param {boolean} passed
     * @returns {Promise<string|null>}
     */
    static async stopAndAttachOnFailure(testTitle, passed) {
        const env = getEnvironmentConfig();
        if (!env.logging.videoRecording || typeof driver === 'undefined') {
            return null;
        }

        try {
            const base64Video = await driver.stopRecordingScreen();
            if (passed || !base64Video) {
                return null;
            }

            if (!fs.existsSync(videosDir)) {
                fs.mkdirSync(videosDir, { recursive: true });
            }

            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `${ScreenshotUtils.sanitizeName(testTitle)}_${timestamp}.mp4`;
            const filePath = path.join(videosDir, filename);

            const buffer = Buffer.from(base64Video, 'base64');
            fs.writeFileSync(filePath, buffer);

            allureReporter.addAttachment(`Failure Video - ${testTitle}`, buffer, 'video/mp4');
            Logger.info(`Failure video saved: ${filePath}`);
            return filePath;
        } catch (err) {
            Logger.debug(`Screen recording stop skipped: ${err.message}`);
            return null;
        }
    }
}

module.exports = VideoHelper;
