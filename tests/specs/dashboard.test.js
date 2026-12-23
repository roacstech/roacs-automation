const AllureHelper = require('../../helpers/allure.helper');
const LoginPage = require('../../pages/LoginPage');
const DashboardPage = require('../../pages/DashboardPage');
const ProfilePage = require('../../pages/ProfilePage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');

describe('Dashboard Suite @regression', () => {
    const standardUser = TestDataManager.getStandardUser();

    beforeEach(async () => {
        await AllureHelper.step('Launch app and login to Dashboard', async () => {
            await PlatformUtils.relaunchApp();
            await LoginPage.login(standardUser.email, standardUser.password);
            await DashboardPage.waitForScreenLoaded();
        });
    });

    it('should display dashboard screen after login @smoke @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Dashboard',
            story: 'Dashboard Loading',
            severity: 'blocker',
            description: 'Verifies the Dashboard screen loads cleanly after login.',
            tags: ['smoke', 'critical', 'dashboard'],
        });

        await AllureHelper.step('Verify Dashboard container is displayed', async () => {
            await DashboardPage.verifyElementDisplayed(DashboardPage.selectors.screen);
        });
    });

    it('should navigate between dashboard tabs @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Dashboard',
            story: 'Tab Navigation',
            severity: 'normal',
            description: 'Switches across Explore, Notifications, and Home tabs on Dashboard.',
            tags: ['regression', 'navigation'],
        });

        await AllureHelper.step('Navigate to Explore tab', async () => {
            await DashboardPage.navigateToTab('explore');
        });
        await AllureHelper.step('Navigate to Notifications tab', async () => {
            await DashboardPage.navigateToTab('notifications');
        });
        await AllureHelper.step('Navigate back to Home tab', async () => {
            await DashboardPage.navigateToTab('home');
            await DashboardPage.waitForScreenLoaded();
        });
    });

    it('should navigate from dashboard to profile screen @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Dashboard',
            story: 'Profile Navigation',
            severity: 'critical',
            description: 'Navigates from Dashboard to Profile screen and verifies load.',
            tags: ['smoke', 'navigation'],
        });

        await AllureHelper.step('Tap Profile navigation button', async () => {
            await DashboardPage.navigateToProfile();
        });
        await AllureHelper.step('Verify Profile screen is loaded', async () => {
            await ProfilePage.waitForScreenLoaded();
        });
    });

    it('should logout user and return to login screen @smoke @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Logout',
            severity: 'critical',
            description: 'Logs out from Dashboard and verifies return to Login screen.',
            tags: ['smoke', 'critical', 'logout'],
        });

        await AllureHelper.step('Trigger logout action', async () => {
            await DashboardPage.logout();
        });
        await AllureHelper.step('Verify Login screen is displayed after logout', async () => {
            await LoginPage.waitForScreenLoaded();
        });
    });
});
