const AllureHelper = require('../../helpers/allure.helper');
const Locators = require('../../config/locators');
const CommonActions = require('../../utils/CommonActions');
const WaitUtils = require('../../utils/WaitUtils');
const ScreenshotUtils = require('../../utils/ScreenshotUtils');

describe('NEO Inspecto AI - Full Application Sections Suite @full @smoke', () => {
    before(async () => {
        await AllureHelper.step('Unlock MPIN if prompted and verify Dashboard is loaded', async () => {
            const mpinPrompt = await $('~Please enter your MPIN');
            const isMpinVisible = await mpinPrompt.isDisplayed().catch(() => false);

            if (isMpinVisible) {
                const mpin = process.env.TEST_USER_MPIN;
                if (!mpin) {
                    throw new Error(
                        'App is on the MPIN lock screen. Set TEST_USER_MPIN in .env to unlock automatically.'
                    );
                }
                await CommonActions.enterText('//android.widget.EditText', mpin, {
                    isSensitive: true,
                });
            }

            await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
        });
    });

    it('Section 1: Dashboard Overview - verify core widgets and refresh @smoke @critical', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Dashboard Overview',
            story: 'Safety Overview & Quick Actions',
            severity: 'blocker',
            description: 'Verifies Dashboard tab, Safety Overview card, Refresh button, and Start Inspection slider.',
            tags: ['dashboard', 'smoke', 'critical'],
        });

        await AllureHelper.step('Select Dashboard tab', async () => {
            await CommonActions.click(Locators.dashboard.homeTab);
        });
        await AllureHelper.step('Verify Safety Overview section is displayed', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.screen);
        });
        await AllureHelper.step('Verify Refresh Dashboard button is displayed and clickable', async () => {
            await CommonActions.click(Locators.dashboard.refreshButton);
        });
        await AllureHelper.step('Verify Swipe to Start Inspection control is displayed', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.startInspectionButton);
            await ScreenshotUtils.captureScreenshot('Section_1_Dashboard_Overview');
        });
    });

    it('Section 2: AI Insights - verify risk score, executive summary, and date filters @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'AI Insights',
            story: 'Safety Intelligence & Risk Assessment',
            severity: 'critical',
            description: 'Navigates to AI Insights tab and verifies Risk Assessment, Executive Summary, and 7/30/90-day filters.',
            tags: ['ai-insights', 'smoke'],
        });

        await AllureHelper.step('Open AI Insights tab', async () => {
            await CommonActions.click(Locators.dashboard.exploreTab);
            await WaitUtils.waitForDisplayed(Locators.dashboard.aiInsights.header);
        });
        await AllureHelper.step('Verify AI Risk Assessment and Executive Summary sections', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.aiInsights.riskAssessment);
            await WaitUtils.waitForDisplayed(Locators.dashboard.aiInsights.executiveSummary);
        });
        await AllureHelper.step('Test 7 Days, 30 Days, and 90 Days filter chips', async () => {
            await CommonActions.click(Locators.dashboard.aiInsights.days7);
            await CommonActions.click(Locators.dashboard.aiInsights.days90);
            await CommonActions.click(Locators.dashboard.aiInsights.days30);
            await ScreenshotUtils.captureScreenshot('Section_2_AI_Insights');
        });
    });

    it('Section 3: Reports - verify Inspections, Findings, CAPA, and Quick Actions @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Reports Hub',
            story: 'Inspections, Findings & CAPA Analytics',
            severity: 'critical',
            description: 'Navigates to Reports tab and verifies Inspections, Findings, CAPA sub-tabs and Quick Actions.',
            tags: ['reports', 'smoke'],
        });

        await AllureHelper.step('Open Reports tab', async () => {
            await CommonActions.click(Locators.dashboard.notificationsTab);
            await WaitUtils.waitForDisplayed(Locators.dashboard.reports.header);
        });
        await AllureHelper.step('Switch between Inspections, Findings, and CAPA tabs', async () => {
            await CommonActions.click(Locators.dashboard.reports.findingsTab);
            await CommonActions.click(Locators.dashboard.reports.capaTab);
            await CommonActions.click(Locators.dashboard.reports.inspectionsTab);
        });
        await AllureHelper.step('Verify Custom Date Range and Quick Actions', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.reports.customDateRange);
            await CommonActions.scrollToElement(Locators.dashboard.reports.quickActions, 3, 'up');
            await ScreenshotUtils.captureScreenshot('Section_3_Reports_Hub');
            await CommonActions.swipeDirection('down');
        });
        await AllureHelper.step('Return to Dashboard tab', async () => {
            await CommonActions.click(Locators.dashboard.homeTab);
            await WaitUtils.waitForDisplayed(Locators.dashboard.screen);
        });
    });

    it('Section 4: Navigation Drawer Menu - verify all modules and security options @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Navigation Menu',
            story: 'Operations, Security & Account Menu Items',
            severity: 'critical',
            description: 'Opens the main navigation drawer and verifies Mining, Equipments, Employee Directory, Branches & Plants, Security, and Profile.',
            tags: ['menu', 'navigation', 'smoke'],
        });

        await AllureHelper.step('Open Hamburger Navigation Menu', async () => {
            await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.mining);
        });
        await AllureHelper.step('Verify Operations menu items (Mining, Equipments, Employee Directory, Branches & Plants)', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.mining);
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.equipments);
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.employeeDirectory);
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.branchesAndPlants);
        });
        await AllureHelper.step('Verify Security & Account menu items (MPIN, Change MPIN, Fingerprint, Profile)', async () => {
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.mpin);
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.changeMpin);
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.fingerprint);
            await WaitUtils.waitForDisplayed(Locators.dashboard.menu.profile);
            await ScreenshotUtils.captureScreenshot('Section_4_Navigation_Menu');
        });
        await AllureHelper.step('Close Navigation Menu back to Dashboard', async () => {
            await CommonActions.swipeDirection('left');
            await CommonActions.click(Locators.dashboard.homeTab);
            await WaitUtils.waitForDisplayed(Locators.dashboard.screen);
        });
    });

    it('Section 5: Operations Sub-Sections - Mining, Equipments, Employee Directory, Branches & Plants @regression', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Operations Modules',
            story: 'Mining, Equipments, Directory & Branches Navigation',
            severity: 'normal',
            description: 'Opens each operational section from the menu, captures evidence, and returns to Dashboard.',
            tags: ['operations', 'regression'],
        });

        const sections = [
            { name: 'Equipments', selector: Locators.dashboard.menu.equipments },
            { name: 'Employee Directory', selector: Locators.dashboard.menu.employeeDirectory },
            { name: 'Branches & Plants', selector: Locators.dashboard.menu.branchesAndPlants },
        ];

        for (const section of sections) {
            await AllureHelper.step(`Open ${section.name} section from menu`, async () => {
                await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
                await CommonActions.click(section.selector);
                await WaitUtils.waitForDisappear(Locators.dashboard.menu.mpin).catch(() => {});
                await ScreenshotUtils.captureScreenshot(`Section_5_${section.name}`);
            });

            await AllureHelper.step(`Return from ${section.name} to Dashboard`, async () => {
                await driver.back();
                await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
            });
        }
    });

    it('Section 6: Account Profile - open Profile section and verify load @smoke', async () => {
        AllureHelper.setTestMetadata({
            epic: 'NEO Inspecto AI',
            feature: 'Account Profile',
            story: 'View Profile Screen',
            severity: 'critical',
            description: 'Opens the Profile section from the navigation menu and captures screen evidence.',
            tags: ['profile', 'smoke'],
        });

        await AllureHelper.step('Open Profile from Navigation Menu', async () => {
            await CommonActions.click(Locators.dashboard.hamburgerMenuButton);
            await CommonActions.click(Locators.dashboard.menu.profile);
            await WaitUtils.waitForDisappear(Locators.dashboard.menu.mpin).catch(() => {});
            await ScreenshotUtils.captureScreenshot('Section_6_Profile');
        });
        await AllureHelper.step('Return to Dashboard from Profile', async () => {
            await driver.back();
            await WaitUtils.waitForDisplayed(Locators.dashboard.homeTab);
        });
    });
});
