const allureReporter = require('@wdio/allure-reporter').default;
const LoginPage = require('../../pages/LoginPage');
const DashboardPage = require('../../pages/DashboardPage');
const ProfilePage = require('../../pages/ProfilePage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');

describe('End-to-End Smoke Suite @smoke @critical', () => {
    const standardUser = TestDataManager.getStandardUser();

    beforeEach(async () => {
        allureReporter.addFeature('Smoke Suite');
        await PlatformUtils.relaunchApp();
    });

    it('should complete core user journey: login -> dashboard -> profile -> logout @smoke @critical', async () => {
        allureReporter.addSeverity('blocker');

        await LoginPage.waitForScreenLoaded();
        await LoginPage.login(standardUser.email, standardUser.password);

        await DashboardPage.waitForScreenLoaded();
        await DashboardPage.navigateToProfile();

        const profileInfo = await ProfilePage.getProfileInfo();
        expect(profileInfo.email.toLowerCase()).toContain(standardUser.email.toLowerCase());

        await DashboardPage.logout();
        await LoginPage.waitForScreenLoaded();
    });
});
