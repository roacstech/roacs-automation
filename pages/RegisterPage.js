const BasePage = require('./BasePage');
const Locators = require('../config/locators');

/**
 * Page Object for the Flutter Registration Screen.
 */
class RegisterPage extends BasePage {
    get selectors() {
        return Locators.register;
    }

    async waitForScreenLoaded() {
        await this.verifyElementDisplayed(this.selectors.screen);
    }

    async enterName(name) {
        await this.enterText(this.selectors.nameInput, name);
    }

    async enterEmail(email) {
        await this.enterText(this.selectors.emailInput, email);
    }

    async enterPassword(password) {
        await this.enterText(this.selectors.passwordInput, password, { isSensitive: true });
    }

    async enterConfirmPassword(confirmPassword) {
        await this.enterText(this.selectors.confirmPasswordInput, confirmPassword, {
            isSensitive: true,
            hideKeyboardAfter: true,
        });
    }

    async tapRegisterButton() {
        await this.scrollToElement(this.selectors.registerButton, 3, 'up');
        await this.clickElement(this.selectors.registerButton);
    }

    async navigateToLogin() {
        await this.clickElement(this.selectors.loginLink);
    }

    /**
     * Completes the registration form and submits.
     * @param {{ name?: string, email?: string, password?: string, confirmPassword?: string }} userData
     */
    async register({ name, email, password, confirmPassword }) {
        await this.waitForScreenLoaded();
        if (name) await this.enterName(name);
        if (email) await this.enterEmail(email);
        if (password) await this.enterPassword(password);
        if (confirmPassword) await this.enterConfirmPassword(confirmPassword);
        await this.tapRegisterButton();
    }

    async getErrorMessage() {
        return this.getElementText(this.selectors.errorMessage);
    }

    async verifyRegistrationSuccess() {
        const hasSuccessBanner = await this.isElementDisplayed(this.selectors.successMessage);
        if (hasSuccessBanner) {
            await this.verifyElementDisplayed(this.selectors.successMessage);
            return;
        }
        // Some apps auto-navigate directly to Dashboard upon registration
        await this.verifyElementDisplayed(Locators.dashboard.screen);
    }
}

module.exports = new RegisterPage();
