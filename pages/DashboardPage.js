const BasePage = require('./BasePage');
const Locators = require('../config/locators');

/**
 * Page Object for the Flutter Dashboard Screen & Navigation Bar.
 */
class DashboardPage extends BasePage {
    get selectors() {
        return Locators.dashboard;
    }

    async waitForScreenLoaded() {
        await this.verifyElementDisplayed(this.selectors.screen);
    }

    async getWelcomeText() {
        return this.getElementText(this.selectors.welcomeBanner);
    }

    async navigateToTab(tabName) {
        const tabMap = {
            home: this.selectors.homeTab,
            explore: this.selectors.exploreTab,
            notifications: this.selectors.notificationsTab,
            profile: this.selectors.profileTab,
        };
        const selector = tabMap[tabName.toLowerCase()];
        if (!selector) {
            throw new Error(`Unknown dashboard tab: "${tabName}"`);
        }
        await this.clickElement(selector);
    }

    async navigateToProfile() {
        const hasProfileTab = await this.isElementDisplayed(this.selectors.profileTab);
        if (hasProfileTab) {
            await this.clickElement(this.selectors.profileTab);
        } else {
            await this.clickElement(this.selectors.profileButton);
        }
        await this.verifyElementDisplayed(Locators.profile.screen);
    }

    async logout() {
        await this.scrollToElement(this.selectors.logoutButton, 3, 'up');
        await this.clickElement(this.selectors.logoutButton);

        // Handle optional confirmation dialog
        const hasConfirm = await this.isElementDisplayed(this.selectors.logoutConfirmButton);
        if (hasConfirm) {
            await this.clickElement(this.selectors.logoutConfirmButton);
        }
        await this.verifyElementDisplayed(Locators.login.screen);
    }
}

module.exports = new DashboardPage();
