const AllureHelper = require('../../helpers/allure.helper');
const LoginPage = require('../../pages/LoginPage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');
const testData = require('../fixtures/testData');

describe('Authentication Suite - Login @regression', () => {
    const standardUser = TestDataManager.getStandardUser();
    const invalidInputs = TestDataManager.getInvalidInputs();

    beforeEach(async () => {
        await AllureHelper.step('Launch application and open Login screen', async () => {
            await PlatformUtils.relaunchApp();
            await LoginPage.waitForScreenLoaded();
        });
    });

    it('should verify login screen elements are displayed @smoke @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Login Screen Verification',
            severity: 'blocker',
            description: 'Verifies that email input, password input, and login button are visible on launch.',
            tags: ['smoke', 'critical', 'authentication'],
        });

        await AllureHelper.step('Verify email input field is displayed', async () => {
            await LoginPage.verifyElementDisplayed(LoginPage.selectors.emailInput);
        });
        await AllureHelper.step('Verify password input field is displayed', async () => {
            await LoginPage.verifyElementDisplayed(LoginPage.selectors.passwordInput);
        });
        await AllureHelper.step('Verify login button is displayed', async () => {
            await LoginPage.verifyElementDisplayed(LoginPage.selectors.loginButton);
        });
    });

    it('should login successfully using valid credentials and navigate to dashboard @smoke @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Valid Login',
            severity: 'blocker',
            description: 'Authenticates with valid QA credentials and verifies navigation to Dashboard.',
            tags: ['smoke', 'critical', 'authentication'],
        });

        await AllureHelper.step('Enter valid email address', async () => {
            await LoginPage.enterEmail(standardUser.email);
        });
        await AllureHelper.step('Enter valid password', async () => {
            await LoginPage.enterPassword(standardUser.password);
        });
        await AllureHelper.step('Tap Login button', async () => {
            await LoginPage.tapLoginButton();
        });
        await AllureHelper.step('Verify successful navigation to Dashboard screen', async () => {
            await LoginPage.verifyDashboardLoaded();
        });
    });

    it('should show error message when logging in with invalid credentials @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Invalid Login',
            severity: 'critical',
            description: 'Verifies error message is displayed when invalid credentials are submitted.',
            tags: ['regression', 'authentication'],
        });

        await AllureHelper.step('Submit invalid email and wrong password', async () => {
            await LoginPage.login(invalidInputs.nonExistentEmail, invalidInputs.wrongPassword);
        });
        await AllureHelper.step('Verify invalid credentials error message', async () => {
            const errorText = await LoginPage.getErrorMessage();
            expect(errorText.toLowerCase()).toContain(
                testData.expectedMessages.invalidCredentials.toLowerCase()
            );
        });
    });

    it('should validate empty email field @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Empty Credentials Validation',
            severity: 'normal',
            description: 'Verifies validation error when submitting login with an empty email field.',
            tags: ['regression', 'validation'],
        });

        await AllureHelper.step('Submit login with empty email', async () => {
            await LoginPage.login('', standardUser.password);
        });
        await AllureHelper.step('Verify email required error message', async () => {
            const emailError = await LoginPage.getEmailErrorMessage();
            expect(emailError.toLowerCase()).toContain(
                testData.expectedMessages.emptyEmail.toLowerCase()
            );
        });
    });

    it('should validate empty password field @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Empty Credentials Validation',
            severity: 'normal',
            description: 'Verifies validation error when submitting login with an empty password field.',
            tags: ['regression', 'validation'],
        });

        await AllureHelper.step('Submit login with empty password', async () => {
            await LoginPage.login(standardUser.email, '');
        });
        await AllureHelper.step('Verify password required error message', async () => {
            const passwordError = await LoginPage.getPasswordErrorMessage();
            expect(passwordError.toLowerCase()).toContain(
                testData.expectedMessages.emptyPassword.toLowerCase()
            );
        });
    });

    it('should validate invalid email format @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Input Format Validation',
            severity: 'normal',
            description: 'Verifies validation error for malformed email addresses.',
            tags: ['regression', 'validation'],
        });

        await AllureHelper.step('Submit login with malformed email', async () => {
            await LoginPage.login(invalidInputs.invalidEmailFormat, standardUser.password);
        });
        await AllureHelper.step('Verify invalid email format error message', async () => {
            const emailError = await LoginPage.getEmailErrorMessage();
            expect(emailError.toLowerCase()).toContain(
                testData.expectedMessages.invalidEmailFormat.toLowerCase()
            );
        });
    });

    it('should toggle password visibility @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'Mobile App Core',
            feature: 'Authentication',
            story: 'Password Visibility Toggle',
            severity: 'minor',
            description: 'Verifies password masking toggles on/off when tapping the visibility icon.',
            tags: ['regression', 'ui'],
        });

        await AllureHelper.step('Enter password into password field', async () => {
            await LoginPage.enterPassword(standardUser.password);
        });
        await AllureHelper.step('Verify password is initially masked', async () => {
            const initiallyMasked = await LoginPage.isPasswordMasked();
            expect(initiallyMasked).toBe(true);
        });
        await AllureHelper.step('Tap password visibility toggle icon', async () => {
            await LoginPage.togglePasswordVisibility();
        });
        await AllureHelper.step('Verify password is now visible (unmasked)', async () => {
            const afterToggleMasked = await LoginPage.isPasswordMasked();
            expect(afterToggleMasked).toBe(false);
        });
    });
});
