const AllureHelper = require('../../helpers/allure.helper');
const Locators = require('../../config/locators');
const CommonActions = require('../../utils/CommonActions');
const WaitUtils = require('../../utils/WaitUtils');
const ScreenshotUtils = require('../../utils/ScreenshotUtils');
const TestDataManager = require('../../utils/TestDataManager');
const PlatformUtils = require('../../utils/PlatformUtils');

async function returnToDashboard() {
    const isDashboard = await $('~Dashboard').isDisplayed().catch(() => false);
    if (isDashboard) return;

    await driver.back();
    const afterSystemBack = await $('~Dashboard')
        .waitForDisplayed({ timeout: 4000 })
        .then(() => true)
        .catch(() => false);

    if (afterSystemBack) return;

    const backBtn = await $('//android.widget.Button[1]');
    if (await backBtn.isDisplayed().catch(() => false)) {
        await backBtn.click();
    }
    await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
}

describe('NEO Inspecto AI - Deep Data Insert & Format Validation Suite @deep @regression', () => {
    const loginData = TestDataManager.getLoginData();
    const regData = TestDataManager.getRegistrationData();
    const dashData = TestDataManager.getDashboardData();
    const matrix = TestDataManager.getValidationMatrix();

    it('Deep Test 1: Login Screen - Invalid & Valid Email/Password Format Matrix @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Deep Format Validation',
            story: 'Login Input Format Matrix (Wrong vs Correct)',
            severity: 'critical',
            description: 'Tests numbers, special characters, malformed emails, and weak/whitespace passwords on Login.',
            tags: ['deep-validation', 'login', 'negative', 'positive'],
        });

        const onLogin = await $(Locators.login.screen).isDisplayed().catch(() => false);
        if (!onLogin) {
            AllureHelper.attachText('Skipped Reason', 'App is currently logged in / on MPIN or Dashboard; log out to run Login deep matrix.');
            return;
        }

        for (const badEmail of matrix.emailField?.invalid || []) {
            await AllureHelper.step(`Login Email Negative Case [${badEmail.label}]: "${badEmail.value}"`, async () => {
                await CommonActions.enterText(Locators.login.emailInput, badEmail.value);
                await CommonActions.enterText(Locators.login.passwordInput, matrix.passwordField.valid, {
                    isSensitive: true,
                    hideKeyboardAfter: true,
                });
                await CommonActions.click(Locators.login.loginButton);
                await ScreenshotUtils.captureScreenshot(`Login_Invalid_Email_${badEmail.label}`);
                // Must remain on Login screen (not navigate to Dashboard)
                const stillOnLogin = await $(Locators.login.screen).isDisplayed().catch(() => false);
                expect(stillOnLogin).toBe(true);
            });
        }

        for (const badPass of matrix.passwordField?.invalid || []) {
            await AllureHelper.step(`Login Password Negative Case [${badPass.label}]`, async () => {
                await CommonActions.enterText(Locators.login.emailInput, matrix.emailField.valid[0]);
                await CommonActions.enterText(Locators.login.passwordInput, badPass.value, {
                    isSensitive: true,
                    hideKeyboardAfter: true,
                });
                await CommonActions.click(Locators.login.loginButton);
                await ScreenshotUtils.captureScreenshot(`Login_Invalid_Password_${badPass.label}`);
                const stillOnLogin = await $(Locators.login.screen).isDisplayed().catch(() => false);
                expect(stillOnLogin).toBe(true);
            });
        }
    });

    it('Deep Test 2: Sign Up Screen - Text/Number/Special-Char & Password Format Matrix @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Deep Format Validation',
            story: 'Registration Input Format Matrix (Wrong vs Correct)',
            severity: 'critical',
            description: 'Inserts numbers/special chars into text fields, invalid emails, and weak passwords on Sign Up.',
            tags: ['deep-validation', 'registration', 'negative', 'positive'],
        });

        const onLogin = await $(Locators.login.screen).isDisplayed().catch(() => false);
        if (!onLogin) {
            AllureHelper.attachText('Skipped Reason', 'App is not on Login screen; log out to run Sign Up deep matrix.');
            return;
        }

        await AllureHelper.step('Navigate to Sign Up screen', async () => {
            await CommonActions.click(Locators.login.registerLink);
        });

        const regInputs = await $$('//android.widget.EditText');
        if (regInputs.length < 2) {
            throw new Error(`Expected registration EditText inputs, found ${regInputs.length}`);
        }

        for (const badText of matrix.textField?.invalid || []) {
            await AllureHelper.step(`SignUp Text Field Negative [${badText.label}]: "${badText.value}"`, async () => {
                await regInputs[0].click();
                await regInputs[0].clearValue();
                await regInputs[0].setValue(badText.value);
                await PlatformUtils.hideKeyboard();
                await ScreenshotUtils.captureScreenshot(`SignUp_Invalid_Text_${badText.label}`);
            });
        }

        for (const badEmail of matrix.emailField?.invalid || []) {
            await AllureHelper.step(`SignUp Email Field Negative [${badEmail.label}]: "${badEmail.value}"`, async () => {
                await regInputs[1].click();
                await regInputs[1].clearValue();
                await regInputs[1].setValue(badEmail.value);
                await PlatformUtils.hideKeyboard();
                await ScreenshotUtils.captureScreenshot(`SignUp_Invalid_Email_${badEmail.label}`);
            });
        }

        await AllureHelper.step('Fill Sign Up with Valid Format Data', async () => {
            await regInputs[0].click();
            await regInputs[0].clearValue();
            await regInputs[0].setValue(regData.companyName);

            await regInputs[1].click();
            await regInputs[1].clearValue();
            await regInputs[1].setValue(regData.email);

            if (regInputs.length >= 3) {
                await regInputs[2].click();
                await regInputs[2].clearValue();
                await regInputs[2].setValue(regData.password);
            }
            if (regInputs.length >= 4) {
                await regInputs[3].click();
                await regInputs[3].clearValue();
                await regInputs[3].setValue(regData.confirmPassword);
            }
            await PlatformUtils.hideKeyboard();
            await ScreenshotUtils.captureScreenshot('SignUp_Valid_Format_Data');
        });

        await AllureHelper.step('Return from Sign Up to Login screen', async () => {
            await driver.back();
            await WaitUtils.waitForDisplayed(Locators.login.screen);
        });
    });

    it('Deep Test 2B: Forgot Password Screen - Invalid & Valid Email Format Matrix @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Deep Format Validation',
            story: 'Forgot Password Input Format Matrix',
            severity: 'normal',
            description: 'Opens Forgot Password from Login and tests invalid email formats vs valid email format.',
            tags: ['deep-validation', 'forgot-password', 'negative', 'positive'],
        });

        const onLogin = await $(Locators.login.screen).isDisplayed().catch(() => false);
        if (!onLogin) {
            AllureHelper.attachText('Skipped Reason', 'App is not on Login screen; log out to run Forgot Password deep matrix.');
            return;
        }

        await AllureHelper.step('Open Forgot Password screen', async () => {
            await CommonActions.click(Locators.login.forgotPasswordButton);
        });

        const emailInputs = await $$('//android.widget.EditText');
        if (emailInputs.length > 0) {
            for (const badEmail of matrix.emailField?.invalid || []) {
                await AllureHelper.step(`Forgot Password Negative [${badEmail.label}]: "${badEmail.value}"`, async () => {
                    await emailInputs[0].click();
                    await emailInputs[0].clearValue();
                    await emailInputs[0].setValue(badEmail.value);
                    await PlatformUtils.hideKeyboard();
                    await ScreenshotUtils.captureScreenshot(`ForgotPwd_Invalid_${badEmail.label}`);
                });
            }

            await AllureHelper.step('Forgot Password Valid Email Format', async () => {
                await emailInputs[0].click();
                await emailInputs[0].clearValue();
                await emailInputs[0].setValue(matrix.emailField.valid[0]);
                await PlatformUtils.hideKeyboard();
                await ScreenshotUtils.captureScreenshot('ForgotPwd_Valid_Email');
            });
        }

        await AllureHelper.step('Return from Forgot Password to Login screen', async () => {
            await driver.back();
            await WaitUtils.waitForDisplayed(Locators.login.screen);
        });
    });

    it('Deep Test 3: Dashboard & Operations - Text-in-Number, Numbers-in-Text, Special Chars & Valid Data @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Deep Format Validation',
            story: 'Dashboard & Operations Field Format Matrix',
            severity: 'critical',
            description: 'Unlocks MPIN if needed and inserts valid & invalid formats across Equipments, Employee Directory, Branches & Plants, and Profile.',
            tags: ['deep-validation', 'dashboard', 'operations', 'profile'],
        });

        const isMpinScreen = await $('~Please enter your MPIN').isDisplayed().catch(() => false);
        if (isMpinScreen) {
            await AllureHelper.step('Test invalid text/special-char in MPIN number field, then unlock with valid MPIN', async () => {
                const mpinInput = await $('//android.widget.EditText');
                for (const badNum of (matrix.numberField?.invalid || []).slice(0, 2)) {
                    await mpinInput.click();
                    await mpinInput.setValue(badNum.value);
                    await ScreenshotUtils.captureScreenshot(`MPIN_Invalid_${badNum.label}`);
                    await mpinInput.clearValue();
                }
                if (!loginData.mpin) {
                    throw new Error('Set TEST_USER_MPIN in .env or login.mpin in appTestData.json');
                }
                await mpinInput.setValue(loginData.mpin);
            });
        }

        const onDashboard = await $('~Dashboard').waitForDisplayed({ timeout: 10000 }).then(() => true).catch(() => false);
        if (!onDashboard) {
            throw new Error('Dashboard is not visible. Ensure app is logged in or TEST_USER_MPIN is set.');
        }

        const ops = dashData.operations || {};
        const modules = [
            { name: 'Equipments', selector: Locators.dashboard.menu.equipments, validQuery: ops.equipments?.searchQuery || 'Helmet' },
            { name: 'Employee Directory', selector: Locators.dashboard.menu.employeeDirectory, validQuery: ops.employeeDirectory?.searchQuery || 'ABC' },
            { name: 'Branches & Plants', selector: Locators.dashboard.menu.branchesAndPlants, validQuery: ops.branchesAndPlants?.searchQuery || 'Main' },
            { name: 'Profile', selector: Locators.dashboard.menu.profile, validQuery: dashData.profile?.updatedPhone || '+919876543210' },
        ];

        for (const mod of modules) {
            await AllureHelper.step(`Deep Format Test in ${mod.name}`, async () => {
                await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
                await CommonActions.click(mod.selector);
                await WaitUtils.waitForDisappear(Locators.dashboard.menu.mpin).catch(() => {});

                // Wait for any initial loading overlay to finish
                await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});

                // Try named Add/Edit/Create button first, or top-right '+' button on Equipments/Branches
                const addOrEditBtn = await $('//*[contains(@content-desc, "Add") or contains(@content-desc, "Edit") or contains(@content-desc, "Create") or contains(@content-desc, "New")]');
                if (await addOrEditBtn.isDisplayed().catch(() => false)) {
                    await addOrEditBtn.click();
                } else if (mod.name === 'Equipments' || mod.name === 'Branches & Plants') {
                    // Top-right '+' button
                    const topButtons = await $$('//android.widget.Button');
                    if (topButtons.length >= 2) {
                        await topButtons[1].click();
                    }
                }

                // Wait briefly for form inputs to render
                await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
                const inputs = await $$('//android.widget.EditText');

                if (inputs.length > 0) {
                    const testCases = [
                        ...(matrix.textField?.invalid || []).slice(0, 3),
                        ...(matrix.numberField?.invalid || []).slice(0, 2),
                        { label: 'valid_input', value: mod.validQuery },
                    ];

                    for (let idx = 0; idx < inputs.length; idx++) {
                        const input = inputs[idx];
                        if (!(await input.isDisplayed().catch(() => false))) continue;

                        for (const tc of testCases) {
                            await AllureHelper.step(`${mod.name} Input #${idx + 1} [${tc.label}]: "${tc.value}"`, async () => {
                                await input.click();
                                await input.clearValue();
                                await input.setValue(tc.value);
                                await PlatformUtils.hideKeyboard();
                                await ScreenshotUtils.captureScreenshot(`Deep_${mod.name}_Field${idx + 1}_${tc.label}`);
                            });
                        }
                    }
                } else {
                    await ScreenshotUtils.captureScreenshot(`Deep_${mod.name}_no_editable_inputs`);
                }

                // Return to Dashboard (pop form + module screen if needed)
                await returnToDashboard();
                const onDash = await $('~Dashboard').isDisplayed().catch(() => false);
                if (!onDash) {
                    await returnToDashboard();
                }
            });
        }
    });
});
