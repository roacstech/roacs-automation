const AllureHelper = require('../../helpers/allure.helper');
const LoginPage = require('../../pages/LoginPage');
const DashboardPage = require('../../pages/DashboardPage');
const ProfilePage = require('../../pages/ProfilePage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');

describe('End-to-End Smoke Suite @smoke @critical', () => {
    const standardUser = TestDataManager.getStandardUser();

    beforeEach(async () => {
        await AllureHelper.step('Launch application', async () => {
            await PlatformUtils.relaunchApp();
        });
    });

    it('should complete core user journey: login -> dashboard -> profile -> logout @smoke @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'End-to-End Journeys',
            feature: 'Smoke Suite',
            story: 'Core Authenticated User Journey',
            severity: 'blocker',
            description: 'Verifies end-to-end flow from Login through Dashboard and Profile to Logout.',
            tags: ['smoke', 'critical', 'e2e'],
        });

        await AllureHelper.step('Verify Login screen and sign in', async () => {
            await LoginPage.waitForScreenLoaded();
            await LoginPage.login(standardUser.email, standardUser.password);
        });

        await AllureHelper.step('Verify Dashboard and navigate to Profile', async () => {
            await DashboardPage.waitForScreenLoaded();
            await DashboardPage.navigateToProfile();
        });

        await AllureHelper.step('Verify user profile details', async () => {
            const profileInfo = await ProfilePage.getProfileInfo();
            expect(profileInfo.email.toLowerCase()).toContain(standardUser.email.toLowerCase());
        });

        await AllureHelper.step('Logout and verify return to Login screen', async () => {
            await DashboardPage.logout();
            await LoginPage.waitForScreenLoaded();
        });
    });
});
