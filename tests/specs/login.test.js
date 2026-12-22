const allureReporter = require('@wdio/allure-reporter').default;
const LoginPage = require('../../pages/LoginPage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');
const testData = require('../fixtures/testData');

describe('Login Flow @regression', () => {
    const standardUser = TestDataManager.getStandardUser();
    const invalidInputs = TestDataManager.getInvalidInputs();

    beforeEach(async () => {
        allureReporter.addFeature('Authentication');
        allureReporter.addStory('Login');
        await PlatformUtils.relaunchApp();
        await LoginPage.waitForScreenLoaded();
    });

    it('should verify login screen elements are displayed @smoke @critical', async () => {
        allureReporter.addSeverity('blocker');
        await LoginPage.verifyElementDisplayed(LoginPage.selectors.emailInput);
        await LoginPage.verifyElementDisplayed(LoginPage.selectors.passwordInput);
        await LoginPage.verifyElementDisplayed(LoginPage.selectors.loginButton);
    });

    it('should login successfully using valid credentials and navigate to dashboard @smoke @critical', async () => {
        allureReporter.addSeverity('blocker');
        await LoginPage.login(standardUser.email, standardUser.password);
        await LoginPage.verifyDashboardLoaded();
    });

    it('should show error message when logging in with invalid credentials @regression', async () => {
        allureReporter.addSeverity('critical');
        await LoginPage.login(invalidInputs.nonExistentEmail, invalidInputs.wrongPassword);
        const errorText = await LoginPage.getErrorMessage();
        expect(errorText.toLowerCase()).toContain(
            testData.expectedMessages.invalidCredentials.toLowerCase()
        );
    });

    it('should validate empty email field @regression', async () => {
        allureReporter.addSeverity('normal');
        await LoginPage.login('', standardUser.password);
        const emailError = await LoginPage.getEmailErrorMessage();
        expect(emailError.toLowerCase()).toContain(
            testData.expectedMessages.emptyEmail.toLowerCase()
        );
    });

    it('should validate empty password field @regression', async () => {
        allureReporter.addSeverity('normal');
        await LoginPage.login(standardUser.email, '');
        const passwordError = await LoginPage.getPasswordErrorMessage();
        expect(passwordError.toLowerCase()).toContain(
            testData.expectedMessages.emptyPassword.toLowerCase()
        );
    });

    it('should validate invalid email format @regression', async () => {
        allureReporter.addSeverity('normal');
        await LoginPage.login(invalidInputs.invalidEmailFormat, standardUser.password);
        const emailError = await LoginPage.getEmailErrorMessage();
        expect(emailError.toLowerCase()).toContain(
            testData.expectedMessages.invalidEmailFormat.toLowerCase()
        );
    });

    it('should toggle password visibility @regression', async () => {
        allureReporter.addSeverity('minor');
        await LoginPage.enterPassword(standardUser.password);
        const initiallyMasked = await LoginPage.isPasswordMasked();
        expect(initiallyMasked).toBe(true);

        await LoginPage.togglePasswordVisibility();
        const afterToggleMasked = await LoginPage.isPasswordMasked();
        expect(afterToggleMasked).toBe(false);
    });
});
