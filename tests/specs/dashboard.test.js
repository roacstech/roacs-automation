const allureReporter = require('@wdio/allure-reporter').default;
const LoginPage = require('../../pages/LoginPage');
const DashboardPage = require('../../pages/DashboardPage');
const ProfilePage = require('../../pages/ProfilePage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');

describe('Dashboard Flow @regression', () => {
    const standardUser = TestDataManager.getStandardUser();

    beforeEach(async () => {
        allureReporter.addFeature('Dashboard');
        allureReporter.addStory('Navigation & Session');
        await PlatformUtils.relaunchApp();
        await LoginPage.login(standardUser.email, standardUser.password);
        await DashboardPage.waitForScreenLoaded();
    });

    it('should display dashboard screen after login @smoke @critical', async () => {
        allureReporter.addSeverity('blocker');
        await DashboardPage.verifyElementDisplayed(DashboardPage.selectors.screen);
    });

    it('should navigate between dashboard tabs @regression', async () => {
        allureReporter.addSeverity('normal');
        await DashboardPage.navigateToTab('explore');
        await DashboardPage.navigateToTab('notifications');
        await DashboardPage.navigateToTab('home');
        await DashboardPage.waitForScreenLoaded();
    });

    it('should navigate from dashboard to profile screen @smoke', async () => {
        allureReporter.addSeverity('critical');
        await DashboardPage.navigateToProfile();
        await ProfilePage.waitForScreenLoaded();
    });

    it('should logout user and return to login screen @smoke @critical', async () => {
        allureReporter.addSeverity('critical');
        await DashboardPage.logout();
        await LoginPage.waitForScreenLoaded();
    });
});
