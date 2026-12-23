const AllureHelper = require('../../helpers/allure.helper');
const LoginPage = require('../../pages/LoginPage');
const RegisterPage = require('../../pages/RegisterPage');
const PlatformUtils = require('../../utils/PlatformUtils');
const TestDataManager = require('../../utils/TestDataManager');
const testData = require('../fixtures/testData');

describe('Registration Suite @regression', () => {
    const invalidInputs = TestDataManager.getInvalidInputs();

    beforeEach(async () => {
        await AllureHelper.step('Launch app and navigate to Registration screen', async () => {
            await PlatformUtils.relaunchApp();
            await LoginPage.waitForScreenLoaded();
            await LoginPage.navigateToRegister();
            await RegisterPage.waitForScreenLoaded();
        });
    });

    it('should register a new user successfully @smoke @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'User Onboarding',
            feature: 'Registration',
            story: 'New User Registration',
            severity: 'blocker',
            description: 'Registers a unique QA user and verifies registration succeeds.',
            tags: ['smoke', 'critical', 'registration'],
        });

        const newUser = TestDataManager.generateUniqueUser();

        await AllureHelper.step('Fill registration form with unique QA user', async () => {
            await RegisterPage.register({
                name: newUser.name,
                email: newUser.email,
                password: newUser.password,
                confirmPassword: newUser.password,
            });
        });
        await AllureHelper.step('Verify registration success', async () => {
            await RegisterPage.verifyRegistrationSuccess();
        });
    });

    it('should validate required fields when submitting empty form @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'User Onboarding',
            feature: 'Registration',
            story: 'Mandatory Field Validation',
            severity: 'normal',
            description: 'Submits empty registration form and verifies required field validation.',
            tags: ['regression', 'validation'],
        });

        await AllureHelper.step('Tap Register button with empty fields', async () => {
            await RegisterPage.tapRegisterButton();
        });
        await AllureHelper.step('Verify required field error message', async () => {
            const errorText = await RegisterPage.getErrorMessage();
            expect(errorText.toLowerCase()).toContain(
                testData.expectedMessages.requiredField.toLowerCase()
            );
        });
    });

    it('should validate invalid email format during registration @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'User Onboarding',
            feature: 'Registration',
            story: 'Invalid Email Validation',
            severity: 'normal',
            description: 'Verifies invalid email format error during registration.',
            tags: ['regression', 'validation'],
        });

        const newUser = TestDataManager.generateUniqueUser();

        await AllureHelper.step('Submit registration with invalid email format', async () => {
            await RegisterPage.register({
                name: newUser.name,
                email: invalidInputs.invalidEmailFormat,
                password: newUser.password,
                confirmPassword: newUser.password,
            });
        });
        await AllureHelper.step('Verify invalid email error message', async () => {
            const errorText = await RegisterPage.getErrorMessage();
            expect(errorText.toLowerCase()).toContain(
                testData.expectedMessages.invalidEmailFormat.toLowerCase()
            );
        });
    });

    it('should show error when password and confirm password do not match @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'User Onboarding',
            feature: 'Registration',
            story: 'Password Mismatch Validation',
            severity: 'normal',
            description: 'Verifies error when password and confirm password do not match.',
            tags: ['regression', 'validation'],
        });

        const newUser = TestDataManager.generateUniqueUser();

        await AllureHelper.step('Submit registration with mismatched passwords', async () => {
            await RegisterPage.register({
                name: newUser.name,
                email: newUser.email,
                password: newUser.password,
                confirmPassword: invalidInputs.mismatchedPassword,
            });
        });
        await AllureHelper.step('Verify password mismatch error message', async () => {
            const errorText = await RegisterPage.getErrorMessage();
            expect(errorText.toLowerCase()).toContain(
                testData.expectedMessages.passwordMismatch.toLowerCase()
            );
        });
    });

    it('should prevent registration with an already existing email @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'User Onboarding',
            feature: 'Registration',
            story: 'Duplicate Email Validation',
            severity: 'critical',
            description: 'Verifies duplicate email registration is rejected.',
            tags: ['regression', 'registration'],
        });

        const duplicateEmail = TestDataManager.getDuplicateEmail();
        const newUser = TestDataManager.generateUniqueUser();

        await AllureHelper.step('Submit registration with existing QA email', async () => {
            await RegisterPage.register({
                name: newUser.name,
                email: duplicateEmail,
                password: newUser.password,
                confirmPassword: newUser.password,
            });
        });
        await AllureHelper.step('Verify duplicate account error message', async () => {
            const errorText = await RegisterPage.getErrorMessage();
            expect(errorText.toLowerCase()).toContain(
                testData.expectedMessages.duplicateAccount.toLowerCase()
            );
        });
    });
});
