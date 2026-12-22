const allureReporter = require('@wdio/allure-reporter').default;
const LoginPage = require('../../pages/LoginPage');
const DashboardPage = require('../../pages/DashboardPage');
const ProfilePage = require('../../pages/ProfilePage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');

describe('Profile Flow @regression', () => {
    const standardUser = TestDataManager.getStandardUser();

    beforeEach(async () => {
        allureReporter.addFeature('Profile');
        allureReporter.addStory('View & Edit Profile');
        await PlatformUtils.relaunchApp();
        await LoginPage.login(standardUser.email, standardUser.password);
        await DashboardPage.waitForScreenLoaded();
        await DashboardPage.navigateToProfile();
    });

    it('should display user profile information @smoke', async () => {
        allureReporter.addSeverity('critical');
        const profileInfo = await ProfilePage.getProfileInfo();
        expect(profileInfo.email.toLowerCase()).toContain(standardUser.email.toLowerCase());
    });

    it('should edit, save, and verify updated profile information @regression @critical', async () => {
        allureReporter.addSeverity('critical');
        const updateData = TestDataManager.getProfileUpdateData();

        await ProfilePage.updateProfile({
            name: updateData.updatedName,
            bio: updateData.updatedBio,
            phone: updateData.updatedPhone,
        });

        await ProfilePage.verifyProfileUpdated(updateData.updatedName);
    });
});
