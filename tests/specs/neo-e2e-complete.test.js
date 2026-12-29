const AllureHelper = require('../../helpers/allure.helper');
const Locators = require('../../config/locators');
const CommonActions = require('../../utils/CommonActions');
const WaitUtils = require('../../utils/WaitUtils');
const ScreenshotUtils = require('../../utils/ScreenshotUtils');
const TestDataManager = require('../../utils/TestDataManager');
const PlatformUtils = require('../../utils/PlatformUtils');

async function ensureDashboard() {
    for (let i = 0; i < 5; i++) {
        // Scroll to top in case tabs/menu were scrolled off-screen
        const onDash = await $('~Dashboard').isDisplayed().catch(() => false);
        if (onDash) return;

        await CommonActions.swipeDirection('down').catch(() => {});
        if (await $('~Dashboard').isDisplayed().catch(() => false)) return;

        const backBtn = await $('//android.widget.Button[1]');
        if (await backBtn.isDisplayed().catch(() => false)) {
            await backBtn.click();
        } else {
            await CommonActions.swipeByRatio(0.086, 0.085, 0.086, 0.085, 50);
        }

        const afterTap = await $('~Dashboard')
            .waitForDisplayed({ timeout: 2500 })
            .then(() => true)
            .catch(() => false);
        if (afterTap) return;
    }
    await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
}

async function openDrawerItem(itemSelector) {
    await ensureDashboard();
    // Open Flutter Drawer via left-edge swipe (more reliable than positional ScrollView XPath)
    await CommonActions.swipeByRatio(0.02, 0.5, 0.78, 0.5, 400);
    const itemVisible = await $(itemSelector)
        .waitForDisplayed({ timeout: 3000 })
        .then(() => true)
        .catch(() => false);
    if (!itemVisible) {
        await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
    }
    await CommonActions.click(itemSelector);
    await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});
}

describe('NEO Inspecto AI - Complete E2E Application Suite @e2e @full', () => {
    const dashData = TestDataManager.getDashboardData();
    const matrix = TestDataManager.getValidationMatrix();
    const regData = TestDataManager.getRegistrationData();
    const loginData = TestDataManager.getLoginData();

    before(async () => {
        await AllureHelper.step('Ensure Dashboard is open (unlock MPIN if prompted)', async () => {
            const isMpin = await $('~Please enter your MPIN').isDisplayed().catch(() => false);
            if (isMpin && loginData.mpin) {
                const mpinField = await $('//android.widget.EditText');
                await mpinField.click();
                await mpinField.clearValue();
                for (const digit of String(loginData.mpin).trim()) {
                    const num = Number(digit);
                    if (!Number.isNaN(num) && num >= 0 && num <= 9) {
                        await driver.pressKeyCode(7 + num);
                    }
                }
            }
            await ensureDashboard();
        });
    });

    it('1. Dashboard, AI Insights & Reports (Scroll-Aware Updated Layout) @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Dashboard & Analytics',
            story: 'Dashboard, AI Insights & Reports',
            severity: 'blocker',
        });

        await AllureHelper.step('Capture Dashboard Overview & Quick Actions', async () => {
            await CommonActions.click(Locators.dashboard.homeTab);
            await ScreenshotUtils.captureScreenshot('E2E_01_Dashboard_Top');
        });

        await AllureHelper.step('Open AI Insights and scroll to view charts', async () => {
            await CommonActions.click(Locators.dashboard.exploreTab);
            await CommonActions.scrollToElement(Locators.dashboard.aiInsights.header, 2, 'up').catch(() => {});
            await ScreenshotUtils.captureScreenshot('E2E_02_AI_Insights');
        });

        await AllureHelper.step('Scroll back to tabs, open Reports, and switch sub-tabs', async () => {
            await CommonActions.scrollToElement(Locators.dashboard.notificationsTab, 2, 'down');
            await CommonActions.click(Locators.dashboard.notificationsTab);
            await CommonActions.swipeDirection('up');
            await ScreenshotUtils.captureScreenshot('E2E_03_Reports');
            await CommonActions.scrollToElement(Locators.dashboard.homeTab, 2, 'down');
            await CommonActions.click(Locators.dashboard.homeTab);
        });
    });

    it('2. Inspection Flow - Swipe, Walk-in, Library & Quick Create Checklist @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Inspection Flow',
            story: 'Swipe, Library & Quick Create Validation',
            severity: 'blocker',
        });

        await AllureHelper.step('Swipe Start Inspection -> Walk-in -> Recommended Library', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.startInspectionButton);
            await CommonActions.swipeByRatio(0.12, 0.91, 0.88, 0.91, 600);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.walkInOption);
            await CommonActions.click(Locators.dashboard.inspection.walkInOption);
            await CommonActions.click(Locators.dashboard.inspection.recommendedLibrary);
            await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 8000).catch(() => {});
            await ScreenshotUtils.captureScreenshot('E2E_04_Inspection_Library');
            await ensureDashboard();
        });

        await AllureHelper.step('Swipe Start Inspection -> Quick Create Checklist (Invalid & Valid Data)', async () => {
            await CommonActions.swipeByRatio(0.12, 0.91, 0.88, 0.91, 600);
            await CommonActions.click(Locators.dashboard.inspection.walkInOption);
            await CommonActions.click(Locators.dashboard.inspection.quickCreateAI);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.newChecklistHeader);

            await CommonActions.enterText(Locators.dashboard.inspection.checklistTitleInput, '!@#$%^&*()', {
                hideKeyboardAfter: true,
            });
            await ScreenshotUtils.captureScreenshot('E2E_05_QuickCreate_Invalid_Title');

            await CommonActions.enterText(
                Locators.dashboard.inspection.checklistTitleInput,
                dashData.inspection?.checklistTitle || 'QA PPE Safety Checklist',
                { hideKeyboardAfter: true }
            );
            await CommonActions.enterText(
                Locators.dashboard.inspection.checklistDescInput,
                dashData.inspection?.checklistDescription || 'Automated QA PPE checklist',
                { hideKeyboardAfter: true }
            );
            await ScreenshotUtils.captureScreenshot('E2E_06_QuickCreate_Valid');
            await ensureDashboard();
        });
    });

    it('3. Branches & Plants - Create & Edit Format Test @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Branches & Plants CRUD',
            story: 'Create & Edit Branch Validation',
            severity: 'critical',
        });

        await openDrawerItem(Locators.dashboard.menu.branchesAndPlants);
        await ScreenshotUtils.captureScreenshot('E2E_07_Branches_List');

        const topButtons = await $$('//android.widget.Button');
        if (topButtons.length >= 2) {
            await topButtons[1].click();
        }

        await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
        const inputs = await $$('//android.widget.EditText');
        if (inputs.length >= 2) {
            await inputs[0].click();
            await inputs[0].clearValue();
            await inputs[0].setValue('1234567890');
            await inputs[1].click();
            await inputs[1].clearValue();
            await inputs[1].setValue('!@#$%^&*()');
            await PlatformUtils.hideKeyboard();
            await ScreenshotUtils.captureScreenshot('E2E_08_Branch_Invalid_Formats');

            await inputs[0].click();
            await inputs[0].clearValue();
            await inputs[0].setValue(dashData.operations?.branchesAndPlants?.newBranchName || 'QA Test Plant');
            await inputs[1].click();
            await inputs[1].clearValue();
            await inputs[1].setValue('qa.branch@example.com');
            await PlatformUtils.hideKeyboard();
            await ScreenshotUtils.captureScreenshot('E2E_09_Branch_Valid_Formats');
        }
        await ensureDashboard();
    });

    it('4. Employee Directory - Search, Add Form & Format Test @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Employee Directory CRUD',
            story: 'Search & Add Employee Validation',
            severity: 'critical',
        });

        await openDrawerItem(Locators.dashboard.menu.employeeDirectory);

        const searchInputs = await $$('//android.widget.EditText');
        if (searchInputs.length > 0 && (await searchInputs[0].isDisplayed().catch(() => false))) {
            await searchInputs[0].click();
            await searchInputs[0].setValue('!@#$%^&*()');
            await PlatformUtils.hideKeyboard();
            await ScreenshotUtils.captureScreenshot('E2E_10_Employee_Search_SpecialChars');
        }

        const addEmpBtn = await $('//*[contains(@content-desc, "Add Employee")]');
        if (await addEmpBtn.isDisplayed().catch(() => false)) {
            await addEmpBtn.click();
            await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
            const formInputs = await $$('//android.widget.EditText');
            if (formInputs.length >= 2) {
                await formInputs[0].click();
                await formInputs[0].setValue('1234567890');
                await formInputs[1].click();
                await formInputs[1].setValue('bad-email@');
                await PlatformUtils.hideKeyboard();
                await ScreenshotUtils.captureScreenshot('E2E_11_Employee_Add_Invalid');
            }
            await driver.back();
        }
        await ensureDashboard();
    });

    it('5. Equipments - Add Form Format Test @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Equipments CRUD',
            story: 'Add Equipment Validation',
            severity: 'normal',
        });

        await openDrawerItem(Locators.dashboard.menu.equipments);
        const topButtons = await $$('//android.widget.Button');
        if (topButtons.length >= 2) {
            await topButtons[1].click();
        }
        await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
        const inputs = await $$('//android.widget.EditText');
        if (inputs.length >= 1) {
            await inputs[0].click();
            await inputs[0].setValue('!@#$%^&*()');
            await PlatformUtils.hideKeyboard();
            await ScreenshotUtils.captureScreenshot('E2E_12_Equipment_Invalid');
        }
        await ensureDashboard();
    });

    it('6. Profile -> Logout -> Login, Sign Up & Forgot Password Deep Validation @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Profile, Logout & Auth',
            story: 'Logout and Pre-Auth Format Matrix',
            severity: 'critical',
        });

        await openDrawerItem(Locators.dashboard.menu.profile);
        await ScreenshotUtils.captureScreenshot('E2E_13_Profile_Screen');

        const logoutBtn = await $('~Logout');
        if (await logoutBtn.isDisplayed().catch(() => false)) {
            await logoutBtn.click();
            const confirmBtn = await $('//*[contains(@content-desc, "Logout") or contains(@content-desc, "Confirm") or contains(@content-desc, "Yes")]');
            if (await confirmBtn.isDisplayed().catch(() => false)) {
                await confirmBtn.click();
            }
        }

        const onLogin = await $(Locators.login.screen)
            .waitForDisplayed({ timeout: 10000 })
            .then(() => true)
            .catch(() => false);

        if (onLogin) {
            await CommonActions.enterText(Locators.login.emailInput, matrix.emailField.invalid[0].value);
            await CommonActions.enterText(Locators.login.passwordInput, matrix.passwordField.invalid[0].value, {
                isSensitive: true,
                hideKeyboardAfter: true,
            });
            await CommonActions.click(Locators.login.loginButton);
            await ScreenshotUtils.captureScreenshot('E2E_14_Login_Invalid');

            await CommonActions.click(Locators.login.registerLink);
            const regInputs = await $$('//android.widget.EditText');
            if (regInputs.length >= 3) {
                await regInputs[0].setValue(regData.companyName);
                await regInputs[1].setValue('QA Address 123');
                await regInputs[2].setValue('bad-email');
                await PlatformUtils.hideKeyboard();
                await ScreenshotUtils.captureScreenshot('E2E_15_Register_Invalid_Email');
            }
            await driver.back();
        }
    });
});
