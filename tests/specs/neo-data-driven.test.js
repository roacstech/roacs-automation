const AllureHelper = require('../../helpers/allure.helper');
const Locators = require('../../config/locators');
const CommonActions = require('../../utils/CommonActions');
const WaitUtils = require('../../utils/WaitUtils');
const ScreenshotUtils = require('../../utils/ScreenshotUtils');
const TestDataManager = require('../../utils/TestDataManager');
const PlatformUtils = require('../../utils/PlatformUtils');

/**
 * Helper to return from a sub-page back to Dashboard, trying UI back buttons
 * if Android system Back does not exit the sub-screen.
 */
async function returnToDashboard() {
    const isDashboard = await $('~Dashboard').isDisplayed().catch(() => false);
    if (isDashboard) return;

    await driver.back();
    const afterSystemBack = await $('~Dashboard')
        .waitForDisplayed({ timeout: 4000 })
        .then(() => true)
        .catch(() => false);

    if (afterSystemBack) return;

    // Fallback: tap top-left AppBar back button if present
    const backBtn = await $('//android.widget.Button[1]');
    if (await backBtn.isDisplayed().catch(() => false)) {
        await backBtn.click();
    }
    await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
}

/**
 * Helper to type a query into the first visible EditText on a screen (if any).
 */
async function insertIntoFirstSearchOrInput(text, label) {
    const inputs = await $$('//android.widget.EditText');
    if (inputs.length > 0 && (await inputs[0].isDisplayed().catch(() => false))) {
        await inputs[0].click();
        await inputs[0].clearValue();
        await inputs[0].setValue(text);
        await PlatformUtils.hideKeyboard();
        await ScreenshotUtils.captureScreenshot(`${label}_data_inserted`);
        return true;
    }
    await ScreenshotUtils.captureScreenshot(`${label}_screen_viewed`);
    return false;
}

describe('NEO Inspecto AI - JSON Data-Driven Full Application Suite @data @full', () => {
    const loginData = TestDataManager.getLoginData();
    const regData = TestDataManager.getRegistrationData();
    const dashData = TestDataManager.getDashboardData();

    it('Part 1: Authentication & Sign Up Data Insert (JSON-driven) @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Data-Driven Authentication',
            story: 'Sign Up & Login / MPIN Data Insert',
            severity: 'blocker',
            description: 'Inserts registration/login/MPIN data from tests/fixtures/appTestData.json depending on initial app state.',
            tags: ['data-driven', 'auth', 'smoke'],
        });

        const isLoginScreen = await $(Locators.login.screen).isDisplayed().catch(() => false);
        const isMpinScreen = await $('~Please enter your MPIN').isDisplayed().catch(() => false);

        if (isLoginScreen) {
            await AllureHelper.step('Open Sign Up screen and insert registration JSON data', async () => {
                await CommonActions.click(Locators.login.registerLink);
                const regInputs = await $$('//android.widget.EditText');
                if (regInputs.length >= 1) await regInputs[0].setValue(regData.companyName);
                if (regInputs.length >= 2) await regInputs[1].setValue(regData.email);
                if (regInputs.length >= 3) await regInputs[2].setValue(regData.password);
                if (regInputs.length >= 4) await regInputs[3].setValue(regData.confirmPassword);
                await PlatformUtils.hideKeyboard();
                await ScreenshotUtils.captureScreenshot('Data_Driven_SignUp_Filled');
                await driver.back();
                await WaitUtils.waitForDisplayed(Locators.login.screen);
            });

            await AllureHelper.step('Insert Login credentials from JSON / .env', async () => {
                await CommonActions.enterText(Locators.login.emailInput, loginData.email);
                await CommonActions.enterText(Locators.login.passwordInput, loginData.password, {
                    isSensitive: true,
                    hideKeyboardAfter: true,
                });
                await ScreenshotUtils.captureScreenshot('Data_Driven_Login_Filled');
                await CommonActions.click(Locators.login.loginButton);
            });
        } else if (isMpinScreen) {
            await AllureHelper.step('Unlock MPIN screen using TEST_USER_MPIN / JSON', async () => {
                if (!loginData.mpin) {
                    throw new Error('Set TEST_USER_MPIN in .env or login.mpin in appTestData.json');
                }
                await CommonActions.enterText('//android.widget.EditText', loginData.mpin, {
                    isSensitive: true,
                });
            });
        }

        await AllureHelper.step('Verify Dashboard is loaded', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
            await ScreenshotUtils.captureScreenshot('Data_Driven_Dashboard_Loaded');
        });
    });

    it('Part 2: AI Insights & Reports Data Filter Verification (JSON-driven) @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'AI Insights & Reports',
            story: 'JSON-Driven Filter Switching',
            severity: 'critical',
            description: 'Iterates through AI Insights date filters and Reports sub-tabs configured in appTestData.json.',
            tags: ['data-driven', 'ai-insights', 'reports'],
        });

        await AllureHelper.step('Test AI Insights filter chips from JSON', async () => {
            await CommonActions.click(Locators.dashboard.exploreTab);
            await WaitUtils.waitForDisplayed(Locators.dashboard.aiInsights.header);
            for (const dayChip of dashData.aiInsights?.filterDays || ['7 Days', '30 Days']) {
                await CommonActions.click(`~${dayChip}`);
            }
            await ScreenshotUtils.captureScreenshot('Data_Driven_AI_Insights');
        });

        await AllureHelper.step('Test Reports sub-tabs from JSON', async () => {
            await CommonActions.click(Locators.dashboard.notificationsTab);
            await WaitUtils.waitForDisplayed(Locators.dashboard.reports.header);
            for (const subTab of dashData.reports?.subTabs || ['Findings', 'CAPA', 'Inspections']) {
                await CommonActions.click(`~${subTab}`);
            }
            await ScreenshotUtils.captureScreenshot('Data_Driven_Reports');
            await CommonActions.click(Locators.dashboard.homeTab);
            await WaitUtils.waitForDisplayed(Locators.dashboard.screen);
        });
    });

    it('Part 3: Operations Sections Data Insert (Equipments, Employee Directory, Branches & Plants) @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Operations Data Insert',
            story: 'Search & Form Input Across Operations Modules',
            severity: 'critical',
            description: 'Opens Equipments, Employee Directory, and Branches & Plants and inserts JSON test data.',
            tags: ['data-driven', 'operations'],
        });

        const ops = dashData.operations || {};
        const targets = [
            {
                name: 'Equipments',
                selector: Locators.dashboard.menu.equipments,
                query: ops.equipments?.searchQuery || 'Helmet',
            },
            {
                name: 'Employee Directory',
                selector: Locators.dashboard.menu.employeeDirectory,
                query: ops.employeeDirectory?.searchQuery || 'ABC',
            },
            {
                name: 'Branches & Plants',
                selector: Locators.dashboard.menu.branchesAndPlants,
                query: ops.branchesAndPlants?.searchQuery || 'Main',
            },
        ];

        for (const target of targets) {
            await AllureHelper.step(`Open ${target.name} and insert test data "${target.query}"`, async () => {
                await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
                await CommonActions.click(target.selector);
                await WaitUtils.waitForDisappear(Locators.dashboard.menu.mpin).catch(() => {});
                await insertIntoFirstSearchOrInput(target.query, `Data_Driven_${target.name}`);
            });

            await AllureHelper.step(`Return from ${target.name} to Dashboard`, async () => {
                await returnToDashboard();
            });
        }
    });

    it('Part 4: Account Profile Data Verification & Update (JSON-driven) @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Account Profile',
            story: 'Profile Data Inspection & Update',
            severity: 'normal',
            description: 'Opens Profile from menu, inserts/checks editable profile fields from JSON, and captures evidence.',
            tags: ['data-driven', 'profile'],
        });

        const profileUpdate = TestDataManager.getProfileUpdateData();

        await AllureHelper.step('Open Profile screen and insert/verify JSON profile data', async () => {
            await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
            await CommonActions.click(Locators.dashboard.menu.profile);
            await WaitUtils.waitForDisappear(Locators.dashboard.menu.mpin).catch(() => {});
            await insertIntoFirstSearchOrInput(profileUpdate.updatedName, 'Data_Driven_Profile');
        });

        await AllureHelper.step('Return to Dashboard from Profile', async () => {
            await returnToDashboard();
        });
    });
});
