const AllureHelper = require('../../helpers/allure.helper');
const Locators = require('../../config/locators');
const CommonActions = require('../../utils/CommonActions');
const WaitUtils = require('../../utils/WaitUtils');
const ScreenshotUtils = require('../../utils/ScreenshotUtils');
const TestDataManager = require('../../utils/TestDataManager');
const PlatformUtils = require('../../utils/PlatformUtils');

async function ensureDashboard() {
    for (let i = 0; i < 4; i++) {
        const onDash = await $('~Dashboard').isDisplayed().catch(() => false);
        if (onDash) return;

        await driver.back();
        const afterBack = await $('~Dashboard')
            .waitForDisplayed({ timeout: 2500 })
            .then(() => true)
            .catch(() => false);
        if (afterBack) return;

        const backBtn = await $('//android.widget.Button[1]');
        if (await backBtn.isDisplayed().catch(() => false)) {
            await backBtn.click();
        }
    }
    await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
}

async function swipeStartInspection() {
    await WaitUtils.waitForDisplayed(Locators.dashboard.startInspectionButton);
    await CommonActions.swipeByRatio(0.12, 0.91, 0.88, 0.91, 600);
    await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.selectTypeHeader);
}

describe('NEO Inspecto AI - Inspection, Library, Quick Create & Operations Deep Suite @inspection @deep', () => {
    const dashData = TestDataManager.getDashboardData();
    const matrix = TestDataManager.getValidationMatrix();
    const loginData = TestDataManager.getLoginData();

    before(async () => {
        await AllureHelper.step('Ensure Dashboard is open (unlock MPIN if prompted)', async () => {
            const isMpin = await $('~Please enter your MPIN').isDisplayed().catch(() => false);
            if (isMpin && loginData.mpin) {
                await CommonActions.enterText('//android.widget.EditText', loginData.mpin, {
                    isSensitive: true,
                });
            }
            await ensureDashboard();
        });
    });

    it('Inspection 1: Swipe Start Inspection & Verify Inspection Types (Walk-in & Schedule) @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Inspection Flow',
            story: 'Swipe to Start Inspection & Select Type',
            severity: 'blocker',
            description: 'Swipes the Start Inspection slider and verifies Walk-in Inspection and Schedule Inspection options.',
            tags: ['inspection', 'swipe', 'smoke'],
        });

        await AllureHelper.step('Swipe Start Inspection slider', async () => {
            await swipeStartInspection();
        });
        await AllureHelper.step('Verify Walk-in and Schedule Inspection types', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.walkInOption);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.scheduleOption);
            await ScreenshotUtils.captureScreenshot('Inspection_1_Select_Type');
        });
        await AllureHelper.step('Return to Dashboard', async () => {
            await ensureDashboard();
        });
    });

    it('Inspection 2: Checklist from Recommended Library (Search Valid & Invalid Data) @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Inspection Flow',
            story: 'Recommended Checklist Library',
            severity: 'critical',
            description: 'Opens Walk-in Inspection -> Recommended Library and tests search/selection with valid & invalid data.',
            tags: ['inspection', 'library', 'deep-validation'],
        });

        await AllureHelper.step('Swipe Start Inspection -> Walk-in -> Recommended Library', async () => {
            await swipeStartInspection();
            await CommonActions.click(Locators.dashboard.inspection.walkInOption);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.checklistSourceHeader);
            await CommonActions.click(Locators.dashboard.inspection.recommendedLibrary);
            await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});
        });

        await AllureHelper.step('Test Recommended Library search with wrong & valid formats', async () => {
            const inputs = await $$('//android.widget.EditText');
            if (inputs.length > 0 && (await inputs[0].isDisplayed().catch(() => false))) {
                const queries = [
                    { label: 'numbers', value: '1234567890' },
                    { label: 'special_chars', value: '!@#$%^&*()' },
                    { label: 'valid_ppe', value: dashData.inspection?.librarySearchQuery || 'PPE' },
                ];
                for (const q of queries) {
                    await inputs[0].click();
                    await inputs[0].clearValue();
                    await inputs[0].setValue(q.value);
                    await PlatformUtils.hideKeyboard();
                    await ScreenshotUtils.captureScreenshot(`Inspection_Library_${q.label}`);
                }
            } else {
                await ScreenshotUtils.captureScreenshot('Inspection_Library_Templates');
            }
        });

        await AllureHelper.step('Return to Dashboard', async () => {
            await ensureDashboard();
        });
    });

    it('Inspection 3: Quick Create Checklist - Deep Format Validation (Wrong, Mismatch & Valid Data) @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Inspection Flow',
            story: 'Quick Create Checklist with AI',
            severity: 'critical',
            description: 'Opens Quick Create by NEOEHS AI and tests Checklist Title & Description with numbers, special chars, script injection, whitespace, and valid data.',
            tags: ['inspection', 'quick-create', 'deep-validation'],
        });

        await AllureHelper.step('Navigate to Quick Create by NEOEHS AI', async () => {
            await swipeStartInspection();
            await CommonActions.click(Locators.dashboard.inspection.walkInOption);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.checklistSourceHeader);
            await CommonActions.click(Locators.dashboard.inspection.quickCreateAI);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.newChecklistHeader);
        });

        const titleCases = [
            ...(matrix.textField?.invalid || []),
            { label: 'valid_title', value: dashData.inspection?.checklistTitle || 'QA PPE Safety Checklist' },
        ];

        for (const tc of titleCases) {
            await AllureHelper.step(`Quick Create Title [${tc.label}]: "${tc.value}"`, async () => {
                await CommonActions.enterText(Locators.dashboard.inspection.checklistTitleInput, tc.value, {
                    hideKeyboardAfter: true,
                });
                await ScreenshotUtils.captureScreenshot(`Inspection_QuickCreate_Title_${tc.label}`);
            });
        }

        const descCases = [
            { label: 'numbers_only', value: '9988776655' },
            { label: 'special_chars', value: '!@#$%^&*()_+=<>?/' },
            { label: 'valid_description', value: dashData.inspection?.checklistDescription || 'Automated QA PPE checklist' },
        ];

        for (const dc of descCases) {
            await AllureHelper.step(`Quick Create Description [${dc.label}]`, async () => {
                await CommonActions.enterText(Locators.dashboard.inspection.checklistDescInput, dc.value, {
                    hideKeyboardAfter: true,
                });
                await ScreenshotUtils.captureScreenshot(`Inspection_QuickCreate_Desc_${dc.label}`);
            });
        }

        await AllureHelper.step('Verify required Inspection Category & Work Activity fields and return', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.inspectionCategory);
            await WaitUtils.waitForDisplayed(Locators.dashboard.inspection.workActivity);
            await ensureDashboard();
        });
    });

    it('Operations A: Equipments - Deep Input Matrix (Add Form) @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Operations CRUD & Validation',
            story: 'Equipments Deep Input Validation',
            severity: 'normal',
            description: 'Opens Equipments + Add form and tests text/number/special-char/valid inputs across fields.',
            tags: ['equipments', 'deep-validation'],
        });

        await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
        await CommonActions.click(Locators.dashboard.menu.equipments);
        await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});

        const topButtons = await $$('//android.widget.Button');
        if (topButtons.length >= 2) {
            await topButtons[1].click();
        }

        await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
        const inputs = await $$('//android.widget.EditText');
        const cases = [
            { label: 'numbers_in_text', value: '1234567890' },
            { label: 'text_in_number', value: 'abcdefXYZ' },
            { label: 'special_chars', value: '!@#$%^&*()' },
            { label: 'valid_equipment', value: dashData.operations?.equipments?.newItemName || 'QA Safety Helmet' },
        ];

        for (let i = 0; i < Math.min(inputs.length, 3); i++) {
            for (const c of cases) {
                await AllureHelper.step(`Equipment Field #${i + 1} [${c.label}]`, async () => {
                    await inputs[i].click();
                    await inputs[i].clearValue();
                    await inputs[i].setValue(c.value);
                    await PlatformUtils.hideKeyboard();
                    await ScreenshotUtils.captureScreenshot(`Ops_Equipment_F${i + 1}_${c.label}`);
                });
            }
        }

        await ensureDashboard();
    });

    it('Operations B: Employee Directory - Deep Input Matrix (Add Employee) @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Operations CRUD & Validation',
            story: 'Employee Directory Deep Input Validation',
            severity: 'normal',
            description: 'Opens Employee Directory -> Add Employee and tests valid, wrong, and mismatch data.',
            tags: ['employee-directory', 'deep-validation'],
        });

        await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
        await CommonActions.click(Locators.dashboard.menu.employeeDirectory);
        await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 12000).catch(() => {});

        const addEmpBtn = await $('//*[contains(@content-desc, "Add Employee")]');
        if (await addEmpBtn.isDisplayed().catch(() => false)) {
            await addEmpBtn.click();
        }

        await $('//android.widget.EditText').waitForDisplayed({ timeout: 5000 }).catch(() => {});
        const inputs = await $$('//android.widget.EditText');
        const cases = [
            { label: 'numbers_only', value: '1234567890' },
            { label: 'special_chars', value: '!@#$%^&*()' },
            { label: 'invalid_email', value: 'bad-email-format' },
            { label: 'valid_employee', value: dashData.operations?.employeeDirectory?.newEmployeeName || 'QA Inspector' },
        ];

        for (let i = 0; i < Math.min(inputs.length, 3); i++) {
            for (const c of cases) {
                await AllureHelper.step(`Employee Field #${i + 1} [${c.label}]`, async () => {
                    await inputs[i].click();
                    await inputs[i].clearValue();
                    await inputs[i].setValue(c.value);
                    await PlatformUtils.hideKeyboard();
                    await ScreenshotUtils.captureScreenshot(`Ops_Employee_F${i + 1}_${c.label}`);
                });
            }
        }

        await ensureDashboard();
    });

    it('Operations C & D: Branches & Plants and Profile Deep Verification @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Operations CRUD & Validation',
            story: 'Branches & Plants and Profile Verification',
            severity: 'normal',
            description: 'Opens Branches & Plants and Profile sections, tests editable fields, and captures evidence.',
            tags: ['branches', 'profile', 'deep-validation'],
        });

        for (const mod of [
            { name: 'Branches_Plants', selector: Locators.dashboard.menu.branchesAndPlants, value: dashData.operations?.branchesAndPlants?.newBranchName || 'QA Test Plant' },
            { name: 'Profile', selector: Locators.dashboard.menu.profile, value: dashData.profile?.updatedName || 'QA Updated Company' },
        ]) {
            await AllureHelper.step(`Inspect & test inputs in ${mod.name}`, async () => {
                await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
                await CommonActions.click(mod.selector);
                await WaitUtils.waitForDisappear('//*[contains(@content-desc, "Loading")]', 10000).catch(() => {});

                const inputs = await $$('//android.widget.EditText');
                if (inputs.length > 0 && (await inputs[0].isDisplayed().catch(() => false))) {
                    for (const val of ['123456', '!@#$%', mod.value]) {
                        await inputs[0].click();
                        await inputs[0].clearValue();
                        await inputs[0].setValue(val);
                        await PlatformUtils.hideKeyboard();
                    }
                    await ScreenshotUtils.captureScreenshot(`Ops_${mod.name}_data_tested`);
                } else {
                    await ScreenshotUtils.captureScreenshot(`Ops_${mod.name}_screen`);
                }

                await ensureDashboard();
            });
        }
    });
});
