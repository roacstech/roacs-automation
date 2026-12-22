const BasePage = require('./BasePage');
const Locators = require('../config/locators');

/**
 * Page Object for the Flutter Profile Screen.
 */
class ProfilePage extends BasePage {
    get selectors() {
        return Locators.profile;
    }

    async waitForScreenLoaded() {
        await this.verifyElementDisplayed(this.selectors.screen);
    }

    async getProfileInfo() {
        await this.waitForScreenLoaded();
        const name = await this.getElementText(this.selectors.userNameText);
        const email = await this.getElementText(this.selectors.userEmailText);
        const bio = (await this.isElementDisplayed(this.selectors.userBioText))
            ? await this.getElementText(this.selectors.userBioText)
            : '';
        return { name, email, bio };
    }

    async tapEditProfile() {
        await this.clickElement(this.selectors.editButton);
    }

    async updateProfile({ name, bio, phone }) {
        await this.waitForScreenLoaded();
        await this.tapEditProfile();

        if (name) {
            await this.enterText(this.selectors.nameInput, name);
        }
        if (bio) {
            await this.enterText(this.selectors.bioInput, bio);
        }
        if (phone) {
            await this.enterText(this.selectors.phoneInput, phone, { hideKeyboardAfter: true });
        }

        await this.scrollToElement(this.selectors.saveButton, 3, 'up');
        await this.clickElement(this.selectors.saveButton);
    }

    async verifyProfileUpdated(expectedName) {
        const hasSuccess = await this.isElementDisplayed(this.selectors.updateSuccessMessage);
        if (hasSuccess) {
            await this.verifyElementDisplayed(this.selectors.updateSuccessMessage);
        }
        if (expectedName) {
            const actualName = await this.getElementText(this.selectors.userNameText);
            expect(actualName).toContain(expectedName);
        }
    }
}

module.exports = new ProfilePage();
