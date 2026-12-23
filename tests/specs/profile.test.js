const AllureHelper = require('../../helpers/allure.helper');
const LoginPage = require('../../pages/LoginPage');
const DashboardPage = require('../../pages/DashboardPage');
const ProfilePage = require('../../pages/ProfilePage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');

describe('Profile Suite @regression', () => {
    const standardUser = TestDataManager.getStandardUser();

    beforeEach(async () => {
        await AllureHelper.step('Login and navigate to Profile screen', async () => {
            await PlatformUtils.relaunchApp();
            await LoginPage.login(standardUser.email, standardUser.password);
            await DashboardPage.waitForScreenLoaded();
            await DashboardPage.navigateToProfile();
        });
    });

    it('should display user profile information @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'User Account',
            feature: 'Profile',
            story: 'View Profile',
            severity: 'critical',
            description: 'Verifies logged-in user email and profile details are displayed.',
            tags: ['smoke', 'profile'],
        });

        await AllureHelper.step('Read profile details and verify email matches QA user', async () => {
            const profileInfo = await ProfilePage.getProfileInfo();
            expect(profileInfo.email.toLowerCase()).toContain(standardUser.email.toLowerCase());
        });
    });

    it('should edit, save, and verify updated profile information @regression @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'User Account',
            feature: 'Profile',
            story: 'Update Profile',
            severity: 'critical',
            description: 'Edits user name, bio, and phone, saves changes, and verifies persistence.',
            tags: ['regression', 'critical', 'profile'],
        });

        const updateData = TestDataManager.getProfileUpdateData();

        await AllureHelper.step('Edit profile fields and save changes', async () => {
            await ProfilePage.updateProfile({
                name: updateData.updatedName,
                bio: updateData.updatedBio,
                phone: updateData.updatedPhone,
            });
        });
        await AllureHelper.step('Verify updated profile name is displayed', async () => {
            await ProfilePage.verifyProfileUpdated(updateData.updatedName);
        });
    });
});
