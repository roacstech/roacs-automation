const allureReporter = require('@wdio/allure-reporter').default;
const LoginPage = require('../../pages/LoginPage');
const RegisterPage = require('../../pages/RegisterPage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');
const testData = require('../fixtures/testData');

describe('Registration Flow @regression', () => {
    const invalidInputs = TestDataManager.getInvalidInputs();

    beforeEach(async () => {
        allureReporter.addFeature('Authentication');
        allureReporter.addStory('Registration');
        await PlatformUtils.relaunchApp();
        await LoginPage.waitForScreenLoaded();
        await LoginPage.navigateToRegister();
        await RegisterPage.waitForScreenLoaded();
    });

    it('should register a new user successfully @smoke @critical', async () => {
        allureReporter.addSeverity('blocker');
        const newUser = TestDataManager.generateUniqueUser();

        await RegisterPage.register({
            name: newUser.name,
            email: newUser.email,
            password: newUser.password,
            confirmPassword: newUser.password,
        });

        await RegisterPage.verifyRegistrationSuccess();
    });

    it('should validate required fields when submitting empty form @regression', async () => {
        allureReporter.addSeverity('normal');
        await RegisterPage.tapRegisterButton();
        const errorText = await RegisterPage.getErrorMessage();
        expect(errorText.toLowerCase()).toContain(
            testData.expectedMessages.requiredField.toLowerCase()
        );
    });

    it('should validate invalid email format during registration @regression', async () => {
        allureReporter.addSeverity('normal');
        const newUser = TestDataManager.generateUniqueUser();

        await RegisterPage.register({
            name: newUser.name,
            email: invalidInputs.invalidEmailFormat,
            password: newUser.password,
            confirmPassword: newUser.password,
        });

        const errorText = await RegisterPage.getErrorMessage();
        expect(errorText.toLowerCase()).toContain(
            testData.expectedMessages.invalidEmailFormat.toLowerCase()
        );
    });

    it('should show error when password and confirm password do not match @regression', async () => {
        allureReporter.addSeverity('normal');
        const newUser = TestDataManager.generateUniqueUser();

        await RegisterPage.register({
            name: newUser.name,
            email: newUser.email,
            password: newUser.password,
            confirmPassword: invalidInputs.mismatchedPassword,
        });

        const errorText = await RegisterPage.getErrorMessage();
        expect(errorText.toLowerCase()).toContain(
            testData.expectedMessages.passwordMismatch.toLowerCase()
        );
    });

    it('should prevent registration with an already existing email @regression', async () => {
        allureReporter.addSeverity('critical');
        const duplicateEmail = TestDataManager.getDuplicateEmail();
        const newUser = TestDataManager.generateUniqueUser();

        await RegisterPage.register({
            name: newUser.name,
            email: duplicateEmail,
            password: newUser.password,
            confirmPassword: newUser.password,
        });

        const errorText = await RegisterPage.getErrorMessage();
        expect(errorText.toLowerCase()).toContain(
            testData.expectedMessages.duplicateAccount.toLowerCase()
        );
    });
});
