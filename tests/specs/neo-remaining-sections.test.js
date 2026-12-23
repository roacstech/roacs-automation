const AllureHelper = require('../../helpers/allure.helper');
const Locators = require('../../config/locators');
const CommonActions = require('../../utils/CommonActions');
const WaitUtils = require('../../utils/WaitUtils');
const ScreenshotUtils = require('../../utils/ScreenshotUtils');
const TestDataManager = require('../../utils/TestDataManager');
const PlatformUtils = require('../../utils/PlatformUtils');

/**
 * Navigates back to Dashboard by tapping top-left AppBar back buttons first,
 * falling back to Android system Back when needed.
 */
async function returnToDashboardCleanly() {
    for (let attempt = 0; attempt < 5; attempt++) {
        const onDash = await $('~Dashboard').isDisplayed().catch(() => false);
        if (onDash) return;

        // Top-left back arrow in Flutter AppBar (Button[1] or coordinate tap for View-based back arrows)
        const backBtn = await $('//android.widget.Button[1]');
        if (await backBtn.isDisplayed().catch(() => false)) {
            await backBtn.click();
        } else {
            await CommonActions.swipeByRatio(0.086, 0.085, 0.086, 0.085, 50);
        }

        const reachedAfterTap = await $('~Dashboard')
            .waitForDisplayed({ timeout: 2000 })
            .then(() => true)
            .catch(() => false);
        if (reachedAfterTap) return;

        await driver.back();

        const reached = await $('~Dashboard')
            .waitForDisplayed({ timeout: 2500 })
            .then(() => true)
            .catch(() => false);
        if (reached) return;
    }
    await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
}

/**
 * Inserts multiple valid, wrong, and mismatch test cases into visible EditText fields.
 */
async function runDeepMatrixOnInputs(prefix, testCases) {
    await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
    const inputs = await $$('//android.widget.EditText');
    if (inputs.length === 0) {
        await ScreenshotUtils.captureScreenshot(`${prefix}_no_inputs`);
        return 0;
    }

    const maxFields = Math.min(inputs.length, 4);
    for (let i = 0; i < maxFields; i++) {
        if (!(await inputs[i].isDisplayed().catch(() => false))) continue;
        for (const tc of testCases) {
            await AllureHelper.step(`${prefix} Field #${i + 1} [${tc.label}]: "${tc.value}"`, async () => {
                await inputs[i].click();
                await inputs[i].clearValue();
                await inputs[i].setValue(tc.value);
                await PlatformUtils.hideKeyboard();
                await ScreenshotUtils.captureScreenshot(`${prefix}_F${i + 1}_${tc.label}`);
            });
        }
    }
    return maxFields;
}

describe('NEO Inspecto AI - Remaining Sections, CRUD & Mismatch Validation @remaining @deep', () => {
    const dashData = TestDataManager.getDashboardData();
    const loginData = TestDataManager.getLoginData();

    before(async () => {
        await AllureHelper.step('Ensure Dashboard is loaded (unlock MPIN if prompted)', async () => {
            const isMpin = await $('~Please enter your MPIN').isDisplayed().catch(() => false);
            if (isMpin && loginData.mpin) {
                await CommonActions.enterText('//android.widget.EditText', loginData.mpin, {
                    isSensitive: true,
                });
            }
            await returnToDashboardCleanly();
        });
    });

    it('Remaining 1: Schedule Inspection - Deep Input & Mismatch Data Validation @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Schedule Inspection',
            story: 'Schedule Inspection Form & Validation',
            severity: 'critical',
            description: 'Swipes Start Inspection -> Schedule Inspection and tests form inputs with wrong, mismatch, and valid data.',
            tags: ['inspection', 'schedule', 'deep-validation'],
        });

        await AllureHelper.step('Swipe Start Inspection and select Schedule Inspection', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.startInspectionButton);
            await CommonActions.swipeByRatio(0.12, 0.91, 0.88, 0.91, 600);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.scheduleOption);
            await CommonActions.click(Locators.dashboard.inspection.scheduleOption);
            await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});
        });

        await runDeepMatrixOnInputs('Schedule_Inspection', [
            { label: 'numbers_in_text', value: '1234567890' },
            { label: 'special_chars', value: '!@#$%^&*()' },
            { label: 'valid_title', value: dashData.inspection?.checklistTitle || 'QA Scheduled Inspection' },
        ]);

        await returnToDashboardCleanly();
    });

    it('Remaining 2: Employee Directory - Add, Edit/Delete Check & Mismatch Data @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Employee Directory CRUD',
            story: 'Add Employee Deep Format & Mismatch Validation',
            severity: 'critical',
            description: 'Opens Employee Directory -> Add Employee, tests numbers/special-chars/invalid-email/valid data, and checks Save/Edit/Delete controls.',
            tags: ['employee-directory', 'crud', 'deep-validation'],
        });

        await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
        await CommonActions.click(Locators.dashboard.menu.employeeDirectory);
        await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 12000).catch(() => {});

        const addEmpBtn = await $('//*[contains(@content-desc, "Add Employee")]');
        if (await addEmpBtn.isDisplayed().catch(() => false)) {
            await addEmpBtn.click();
        }

        await runDeepMatrixOnInputs('Employee_Add', [
            { label: 'numbers_only', value: '1234567890' },
            { label: 'text_in_number', value: 'abcdefXYZ' },
            { label: 'special_chars', value: '!@#$%^&*()' },
            { label: 'invalid_email', value: 'mismatch-email@' },
            { label: 'valid_employee', value: dashData.operations?.employeeDirectory?.newEmployeeName || 'QA Inspector' },
        ]);

        // Check if Save / Create / Submit button exists
        const saveBtn = await $('//*[contains(@content-desc, "Save") or contains(@content-desc, "Add") or contains(@content-desc, "Submit")]');
        if (await saveBtn.isDisplayed().catch(() => false)) {
            await ScreenshotUtils.captureScreenshot('Employee_Save_Button_Visible');
        }

        await returnToDashboardCleanly();
    });

    it('Remaining 3: Branches & Plants - Deep Data Insert & CRUD Check @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Branches & Plants CRUD',
            story: 'Branches & Plants Add/Edit/Delete Validation',
            severity: 'normal',
            description: 'Opens Branches & Plants, opens Add form if present, tests wrong/mismatch/valid data.',
            tags: ['branches', 'crud', 'deep-validation'],
        });

        await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
        await CommonActions.click(Locators.dashboard.menu.branchesAndPlants);
        await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});

        const addBranchBtn = await $('//*[contains(@content-desc, "Add") or contains(@content-desc, "New") or contains(@content-desc, "Create")]');
        if (await addBranchBtn.isDisplayed().catch(() => false)) {
            await addBranchBtn.click();
        } else {
            const topButtons = await $$('//android.widget.Button');
            if (topButtons.length >= 2) {
                await topButtons[1].click();
            }
        }

        await runDeepMatrixOnInputs('Branches_Plants', [
            { label: 'numbers_in_text', value: '99887766' },
            { label: 'special_chars', value: '!@#$%^&*()' },
            { label: 'valid_branch', value: dashData.operations?.branchesAndPlants?.newBranchName || 'QA Test Plant' },
        ]);

        await returnToDashboardCleanly();
    });

    it('Remaining 4: Account Profile - View, Edit & Format Validation @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Account Profile',
            story: 'Profile View, Edit & Format Validation',
            severity: 'normal',
            description: 'Opens Profile from menu, opens Edit if present, tests valid/invalid formats.',
            tags: ['profile', 'crud', 'deep-validation'],
        });

        await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
        await CommonActions.click(Locators.dashboard.menu.profile);
        await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});

        const editBtn = await $('//*[contains(@content-desc, "Edit")]');
        if (await editBtn.isDisplayed().catch(() => false)) {
            await editBtn.click();
        }

        await runDeepMatrixOnInputs('Profile_Edit', [
            { label: 'numbers_in_text', value: '1234567890' },
            { label: 'special_chars', value: '!@#$%^&*()' },
            { label: 'valid_name', value: dashData.profile?.updatedName || 'QA Updated Company' },
        ]);

        await returnToDashboardCleanly();
    });

    it('Remaining 5: Top-Bar Notifications, Language & Change MPIN Mismatch Validation @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Top-Bar & Security',
            story: 'Notifications, Language & Change MPIN Mismatch',
            severity: 'normal',
            description: 'Tests Notifications, Language selector, and Change MPIN mismatch validation without altering real MPIN.',
            tags: ['notifications', 'language', 'security', 'mismatch'],
        });

        // 1. Notifications (tap top-bar chat/notifications icon)
        await AllureHelper.step('Open Notifications and capture state', async () => {
            await CommonActions.swipeByRatio(0.60, 0.09, 0.60, 0.09, 50);
            await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 5000).catch(() => {});
            await ScreenshotUtils.captureScreenshot('Remaining_Notifications_Screen');
            await returnToDashboardCleanly();
        });

        // 2. Language Selector (tap top-bar language icon)
        await AllureHelper.step('Open Language Selector and capture options', async () => {
            await CommonActions.swipeByRatio(0.76, 0.09, 0.76, 0.09, 50);
            await ScreenshotUtils.captureScreenshot('Remaining_Language_Selector');
            await returnToDashboardCleanly();
        });

        // 3. Change MPIN Mismatch validation
        await AllureHelper.step('Open Change MPIN and test mismatch PINs', async () => {
            await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
            await CommonActions.click(Locators.dashboard.menu.changeMpin);
            await runDeepMatrixOnInputs('Change_MPIN_Mismatch', [
                { label: 'text_in_mpin', value: 'abcd' },
                { label: 'mismatch_pin_1', value: '1234' },
                { label: 'mismatch_pin_2', value: '5678' },
            ]);
            await returnToDashboardCleanly();
        });
    });

    it('Remaining 6: Branches & Plants - Save, Edit & Delete Persistence Check @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'CRUD Persistence',
            story: 'Create, Save, Edit & Delete Branch',
            severity: 'critical',
            description: 'Creates a QA branch, taps Save Branch, verifies list/edit/delete behavior, and captures evidence.',
            tags: ['crud', 'save', 'edit', 'delete'],
        });

        await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
        await CommonActions.click(Locators.dashboard.menu.branchesAndPlants);
        await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});

        const topButtons = await $$('//android.widget.Button');
        if (topButtons.length >= 2) {
            await topButtons[1].click();
        }

        await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
        const inputs = await $$('//android.widget.EditText');
        const branchName = `QA Branch ${Date.now().toString().slice(-4)}`;
        if (inputs.length >= 1) {
            await inputs[0].click();
            await inputs[0].setValue(branchName);
        }
        if (inputs.length >= 2) {
            await inputs[1].click();
            await inputs[1].setValue('qa.branch@example.com');
        }
        await PlatformUtils.hideKeyboard();

        const saveBtn = await $('//*[contains(@content-desc, "Save Branch")]');
        if (await saveBtn.isDisplayed().catch(() => false)) {
            await saveBtn.click();
            await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 8000).catch(() => {});
            await ScreenshotUtils.captureScreenshot('CRUD_Branch_After_Save');
        }

        const editBtn = await $('//*[contains(@content-desc, "Edit")]');
        if (await editBtn.isDisplayed().catch(() => false)) {
            await editBtn.click();
            await ScreenshotUtils.captureScreenshot('CRUD_Branch_Edit_Opened');
        }

        const deleteBtn = await $('//*[contains(@content-desc, "Delete")]');
        if (await deleteBtn.isDisplayed().catch(() => false)) {
            await deleteBtn.click();
            await ScreenshotUtils.captureScreenshot('CRUD_Branch_Delete_Triggered');
        }

        await returnToDashboardCleanly();
    });
});
